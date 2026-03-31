import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
    try {
        const { customerId, newCustomerMobile, newCustomerName, productId, quantity, totalAmount } = await req.json();

        if (!productId || !quantity || !totalAmount) {
            return NextResponse.json({ error: 'Product, quantity and total are required' }, { status: 400 });
        }

        let finalCustomerId = customerId;

        // Fast-track creation from POS if new customer hasn't registered yet
        if (!finalCustomerId && newCustomerMobile) {
            const newCust = await prisma.customer.create({
                data: {
                    mobile_number: newCustomerMobile,
                    name: newCustomerName || null,
                }
            });
            finalCustomerId = newCust.customer_id;
        }

        if (!finalCustomerId) {
            return NextResponse.json({ error: 'Customer selection required' }, { status: 400 });
        }

        // Wrap in transaction
        const result = await prisma.$transaction(async (tx) => {
            // 1. Create Purchase
            const purchase = await tx.purchase.create({
                data: {
                    customer_id: finalCustomerId,
                    product_id: productId,
                    quantity: Number(quantity),
                    total_amount: Number(totalAmount),
                }
            });

            // 2. Update Product Stock
            await tx.product.update({
                where: { product_id: productId },
                data: { stock_quantity: { decrement: Number(quantity) } }
            });

            // 3. Update Customer Stats
            await tx.customer.update({
                where: { customer_id: finalCustomerId },
                data: {
                    last_purchase_date: new Date(),
                    total_purchases: { increment: 1 },
                    loyalty_points: { increment: Math.floor(totalAmount / 100) }, // 1 point per 100 spent
                }
            });

            return purchase;
        });

        return NextResponse.json({ success: true, purchase: result });
    } catch (error) {
        console.error('Purchase error:', error);
        return NextResponse.json({ error: 'Failed to process purchase' }, { status: 500 });
    }
}
