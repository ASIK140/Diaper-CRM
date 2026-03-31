import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { dispatchMessage } from '@/lib/messaging';

export async function POST(req: Request) {
    try {
        const { mobile, name, babyAge } = await req.json();

        if (!mobile || mobile.length < 10) {
            return NextResponse.json({ error: 'Valid mobile number is required' }, { status: 400 });
        }
        if (!name || !name.trim()) {
            return NextResponse.json({ error: 'Name is required' }, { status: 400 });
        }

        // Check if customer already exists
        let customer = await prisma.customer.findUnique({
            where: { mobile_number: mobile },
        });

        if (customer) {
            // Returning Customer — update last check-in date
            customer = await prisma.customer.update({
                where: { customer_id: customer.customer_id },
                data: {
                    name: name || customer.name, // Update name if provided
                    baby_age: babyAge || customer.baby_age, // Update baby age if provided
                    last_purchase_date: new Date(),
                },
            });

            // Dispatch Welcome Back WhatsApp Message (non-blocking)
            dispatchMessage('WHATSAPP', {
                mobile: customer.mobile_number,
                template: "Welcome back, {{name}}! 👋 Your check-in has been recorded at our Baby Care Shop. You have {{loyalty_points}} loyalty points. Thank you for shopping with us! 🍼",
                data: {
                    name: customer.name || 'Valued Customer',
                    loyalty_points: customer.loyalty_points
                }
            }).catch(e => console.error("Message error:", e));

            return NextResponse.json({ success: true, existing: true, customer });
        } else {
            // New Customer — Create record
            customer = await prisma.customer.create({
                data: {
                    mobile_number: mobile,
                    name: name.trim(),
                    baby_age: babyAge || null,
                    loyalty_points: 0,
                    total_purchases: 0,
                },
            });

            // Dispatch Welcome WhatsApp Message (non-blocking)
            dispatchMessage('WHATSAPP', {
                mobile: customer.mobile_number,
                template: "🎉 Welcome to our Baby Care Loyalty Club, {{name}}! You're now registered. Earn loyalty points on every diaper purchase and get exclusive WhatsApp reminders. See you soon! 🍼",
                data: {
                    name: customer.name || 'there',
                }
            }).catch(e => console.error("Message error:", e));

            return NextResponse.json({ success: true, existing: false, customer });
        }

    } catch (error) {
        console.error('Direct Checkin Error:', error);
        return NextResponse.json({ error: 'Internal Server Error. Please try again.' }, { status: 500 });
    }
}
