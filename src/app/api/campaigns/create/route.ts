import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { dispatchMessage, MessageType } from '@/lib/messaging';

export async function POST(req: Request) {
    try {
        const { name, channel, audience, message } = await req.json();

        if (!name || !channel || !audience || !message) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // 1. Create the overarching Campaign Record
        const campaign = await prisma.campaign.create({
            data: {
                name,
                type: 'BROADCAST',
                status: 'ACTIVE',
                message_template: message,
            }
        });

        // 2. Fetch target audience
        let customers: any[] = [];
        const now = new Date();

        if (audience === 'ALL') {
            customers = await prisma.customer.findMany();
        } else if (audience === 'INACTIVE_30') {
            const date30DaysAgo = new Date(now.setDate(now.getDate() - 30));
            customers = await prisma.customer.findMany({
                where: {
                    last_purchase_date: {
                        lte: date30DaysAgo
                    }
                }
            });
        } else if (audience === 'INACTIVE_60') {
            const date60DaysAgo = new Date(now.setDate(now.getDate() - 60));
            customers = await prisma.customer.findMany({
                where: {
                    last_purchase_date: {
                        lte: date60DaysAgo
                    }
                }
            });
        }

        // 3. Dispatch messages and log
        let successCount = 0;
        let failCount = 0;

        for (const customer of customers) {
            const payload = {
                mobile: customer.mobile_number,
                template: message,
                data: {
                    name: customer.name || 'Customer',
                    loyalty_points: customer.loyalty_points,
                    baby_age: customer.baby_age || ''
                }
            };

            const isSuccess = await dispatchMessage(channel as MessageType, payload);
            if (isSuccess) successCount++;
            else failCount++;

            // Create individual log
            await prisma.campaignLog.create({
                data: {
                    campaign_id: campaign.campaign_id,
                    customer_id: customer.customer_id,
                    delivery_status: isSuccess ? 'DELIVERED' : 'FAILED',
                }
            });
        }

        return NextResponse.json({
            success: true,
            message: `Campaign dispatched. ${successCount} successful, ${failCount} failed.`,
            targetsHit: customers.length
        });

    } catch (error) {
        console.error('Failed to dispatch broadcast campaign:', error);
        return NextResponse.json({ error: 'Internal server error while dispatching campaign.' }, { status: 500 });
    }
}
