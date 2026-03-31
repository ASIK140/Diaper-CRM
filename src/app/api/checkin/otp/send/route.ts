import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { mobile } = await req.json();

        if (!mobile || mobile.length < 10) {
            return NextResponse.json({ error: 'Valid mobile number is required' }, { status: 400 });
        }

        // MOCK OTP generation
        const otp = '1234';

        // In production, integrate with SMS Provider or WhatsApp API here
        console.log(`[MOCK SMS] Sending OTP ${otp} to ${mobile}`);

        return NextResponse.json({ success: true, message: 'OTP sent successfully' });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to send OTP' }, { status: 500 });
    }
}
