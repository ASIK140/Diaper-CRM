import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { dispatchMessage } from '@/lib/messaging';

export async function POST(req: Request) {
    try {
        const { mobile, otp, name, babyAge } = await req.json();

        if (!mobile || !otp) {
            return NextResponse.json({ error: 'Mobile and OTP are required' }, { status: 400 });
        }

        // MOCK OTP Verification
        if (otp !== '1234') {
            return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 });
        }

        // Check if customer exists
        let customer = await prisma.customer.findUnique({
            where: { mobile_number: mobile },
        });

        if (customer) {
            // Returning Customer
            await prisma.customer.update({
                where: { customer_id: customer.customer_id },
                data: {
                    last_purchase_date: new Date(),
                },
            });

            // Dispatch Welcome Back Message asynchronously (don't await to block response)
            dispatchMessage('WHATSAPP', {
                mobile: customer.mobile_number,
                template: "Welcome back to Diaper CRM, {{name}}! We've updated your check-in date. Show your mobile number at billing to earn more points.",
                data: { name: customer.name || 'Valued Customer' }
            }).catch(e => console.error("Message error:", e));
            return NextResponse.json({ success: true, existing: true, customer });
        } else {
            // New Customer
            if (!name) {
                // Just verified OTP, need name
                return NextResponse.json({ success: true, existing: false, requiresInfo: true });
            }

            customer = await prisma.customer.create({
                data: {
                    mobile_number: mobile,
                    name: name,
                    baby_age: babyAge || null,
                },
            });

            // Dispatch New Registration Welcome Message asynchronously
            dispatchMessage('WHATSAPP', {
                mobile: customer.mobile_number,
                template: "Hi {{name}}! Welcome to Diaper CRM. Your registration is complete. Earn loyalty points with every purchase for your {{baby_age}} baby!",
                data: {
                    name: customer.name || 'there',
                    baby_age: customer.baby_age ? `${customer.baby_age} old` : ''
                }
            }).catch(e => console.error("Message error:", e));

            return NextResponse.json({ success: true, existing: false, requiresInfo: false, customer });
        }

    } catch (error) {
        console.error('OTP Verify Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
