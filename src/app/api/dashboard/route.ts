import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        const totalCustomers = await prisma.customer.count();

        // New customers this month
        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const newCustomers = await prisma.customer.count({
            where: { created_at: { gte: startOfMonth } }
        });

        const purchasesAgg = await prisma.purchase.aggregate({
            _sum: { total_amount: true },
            _count: { purchase_id: true }
        });

        const totalRevenue = purchasesAgg._sum.total_amount || 0;
        const totalPurchases = purchasesAgg._count.purchase_id || 0;

        const autoTriggeredCount = await prisma.campaignLog.count();

        // Mock chart data for last 6 months revenue
        const chartData = [
            { name: 'Oct', revenue: 12000 },
            { name: 'Nov', revenue: 15000 },
            { name: 'Dec', revenue: 22000 },
            { name: 'Jan', revenue: 18000 },
            { name: 'Feb', revenue: 25000 },
            { name: 'Mar', revenue: totalRevenue > 25000 ? totalRevenue : 30000 },
        ];

        return NextResponse.json({
            totalCustomers,
            newCustomers,
            totalRevenue,
            totalPurchases,
            autoTriggeredCount,
            chartData
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed fetching stats' }, { status: 500 });
    }
}
