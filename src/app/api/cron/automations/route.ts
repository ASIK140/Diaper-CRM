import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { dispatchMessage } from '@/lib/messaging';

export async function GET(req: Request) {
    // Basic security header check (In production, use standard cron auth headers like VERCEL_CRON_SECRET)
    const authHeader = req.headers.get('authorization');
    if (process.env.NODE_ENV === 'production' && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        console.log('[CRON Engine] Starting automation evaluation...');

        // Fetch active rules
        const activeRules = await prisma.automationRule.findMany({
            where: { is_active: true }
        });

        if (activeRules.length === 0) {
            return NextResponse.json({ message: 'No active automation rules found.', logs: [] });
        }

        const runLog: string[] = [];
        let totalSent = 0;

        for (const rule of activeRules) {
            runLog.push(`Evaluating Rule: [${rule.rule_type}] Trigger: ${rule.trigger_days} Days.`);

            if (rule.rule_type === 'Refill' || rule.rule_type === 'Inactive') {
                // Calculate target date (e.g. 25 days ago exactly, or 25+ days ago for inactive)
                const targetDateStart = new Date();
                targetDateStart.setUTCDate(targetDateStart.getUTCDate() - rule.trigger_days);
                targetDateStart.setUTCHours(0, 0, 0, 0);

                const targetDateEnd = new Date(targetDateStart);
                targetDateEnd.setUTCHours(23, 59, 59, 999);

                // Find customers whose last purchase was between start and end of target day
                const eligibleCustomers = await prisma.customer.findMany({
                    where: {
                        last_purchase_date: {
                            gte: targetDateStart,
                            lte: targetDateEnd,
                        }
                    }
                });

                runLog.push(`Found ${eligibleCustomers.length} eligible customers for rule ${rule.rule_id}`);

                for (const customer of eligibleCustomers) {
                    // Send message via WhatsApp
                    const success = await dispatchMessage('WHATSAPP', {
                        mobile: customer.mobile_number,
                        template: rule.message_template,
                        data: {
                            name: customer.name || 'Valued Customer',
                            loyalty_points: customer.loyalty_points
                        }
                    });

                    if (success) {
                        // Log the campaign send to database
                        // Since this is a system automation, we simulate a system Campaign
                        totalSent++;

                        // Check if a System "Automation" Campaign exists, if not create a dummy header for logging
                        let systemCampaign = await prisma.campaign.findFirst({
                            where: { type: 'System_Automation', name: rule.rule_type }
                        });

                        if (!systemCampaign) {
                            systemCampaign = await prisma.campaign.create({
                                data: {
                                    name: rule.rule_type,
                                    message_template: rule.message_template,
                                    type: 'System_Automation',
                                    status: 'ACTIVE'
                                }
                            });
                        }

                        await prisma.campaignLog.create({
                            data: {
                                campaign_id: systemCampaign.campaign_id,
                                customer_id: customer.customer_id,
                                delivery_status: 'DELIVERED'
                            }
                        });
                    }
                }
            }
        }

        console.log(`[CRON Engine] Automation run complete. Sent ${totalSent} messages.`);
        return NextResponse.json({
            success: true,
            message: 'Automation execution complete',
            messages_sent: totalSent,
            logs: runLog
        });

    } catch (error) {
        console.error('[CRON Engine] Error:', error);
        return NextResponse.json({ error: 'Internal server error during automation engine run' }, { status: 500 });
    }
}
