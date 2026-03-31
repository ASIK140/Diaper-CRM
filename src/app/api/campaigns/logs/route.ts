import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const logs = await prisma.campaignLog.findMany({
            orderBy: { sent_at: 'desc' },
            take: 20,
            include: {
                customer: true,
                campaign: true
            }
        });
        return NextResponse.json({ logs });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch logs' }, { status: 500 });
    }
}
