import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q');

    if (!query) {
        return NextResponse.json({ customers: [] });
    }

    try {
        const customers = await prisma.customer.findMany({
            where: {
                mobile_number: { contains: query },
            },
            take: 5,
        });
        return NextResponse.json({ customers });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to search' }, { status: 500 });
    }
}
