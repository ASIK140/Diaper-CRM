import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const today = new Date();

        // Ensure Campaigns exist
        const ensureCampaign = async (id: string, name: string, type: string) => {
            let camp = await prisma.campaign.findUnique({ where: { campaign_id: id } });
            if (!camp) {
                camp = await prisma.campaign.create({
                    data: { campaign_id: id, name, type, message_template: 'Automated Msg', status: 'ACTIVE' }
                });
            }
            return camp;
        };

        const cRefill = await ensureCampaign('auto-refill-campaign', 'Refill Reminder (25 Days)', 'Automation');
        const cInactive = await ensureCampaign('auto-inactive-campaign', 'Inactive Customer (45 Days)', 'Automation');

        // 1. Refill Reminder (25 days since last purchase)
        const refillDaysAgo = new Date(today);
        refillDaysAgo.setDate(refillDaysAgo.getDate() - 25);

        const refillCustomers = await prisma.customer.findMany({
            where: {
                last_purchase_date: {
                    lte: refillDaysAgo,
                    gt: new Date(refillDaysAgo.getTime() - 24 * 60 * 60 * 1000)
                }
            }
        });

        // 2. Inactive Customer (45 days)
        const inactiveDaysAgo = new Date(today);
        inactiveDaysAgo.setDate(inactiveDaysAgo.getDate() - 45);

        const inactiveCustomers = await prisma.customer.findMany({
            where: {
                last_purchase_date: {
                    lte: inactiveDaysAgo,
                    gt: new Date(inactiveDaysAgo.getTime() - 24 * 60 * 60 * 1000)
                }
            }
        });

        let logsAdded = 0;

        // Process Refills
        for (const customer of refillCustomers) {
            console.log(`[WhatsApp API MOCK] Sending 'Refill Reminder' to ${customer.mobile_number}`);
            await prisma.campaignLog.create({
                data: {
                    campaign_id: cRefill.campaign_id,
                    customer_id: customer.customer_id,
                    delivery_status: 'SENT'
                }
            });
            logsAdded++;
        }

        // Process Inactives
        for (const customer of inactiveCustomers) {
            console.log(`[WhatsApp API MOCK] Sending 'We Miss You' offer to ${customer.mobile_number}`);
            await prisma.campaignLog.create({
                data: {
                    campaign_id: cInactive.campaign_id,
                    customer_id: customer.customer_id,
                    delivery_status: 'SENT'
                }
            });
            logsAdded++;
        }

        return NextResponse.json({
            success: true,
            processedRefills: refillCustomers.length,
            processedInactives: inactiveCustomers.length,
            logsAdded
        });

    } catch (error) {
        console.error('Cron Error', error);
        return NextResponse.json({ error: 'Automation failed' }, { status: 500 });
    }
}
