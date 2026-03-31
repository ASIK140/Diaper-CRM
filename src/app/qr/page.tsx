'use client';

import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Gift, MessageSquare, Star } from 'lucide-react';

export default function QRCodePage() {
    const [url, setUrl] = useState('');

    useEffect(() => {
        setUrl(`${window.location.origin}/checkin`);
    }, []);

    if (!url) return (
        <div className="min-h-screen flex items-center justify-center"
            style={{ background: 'linear-gradient(160deg, #1a0b2e 0%, #130b21 100%)' }}>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: '#4facfe' }}></div>
        </div>
    );

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center relative"
            style={{ background: 'linear-gradient(160deg, #1a0b2e 0%, #130b21 100%)' }}>

            {/* Back Button */}
            <div className="absolute top-4 left-4 md:top-8 md:left-8 print:hidden z-10">
                <Link href="/admin" className="flex items-center gap-2 text-cyan/70 hover:text-cyan transition-colors font-medium">
                    <ArrowLeft size={16} /> <span className="tracking-wider uppercase text-xs">Admin Panel</span>
                </Link>
            </div>

            {/* Main QR Card */}
            <div className="max-w-[90vw] md:max-w-md w-full rounded-3xl overflow-hidden shadow-2xl"
                style={{ border: '1px solid rgba(255,255,255,0.1)' }}>

                {/* Header */}
                <div className="py-6 px-6 text-center print:bg-white"
                    style={{ background: 'linear-gradient(90deg, #4facfe 0%, #00f2c3 100%)' }}>
                    <div className="text-4xl mb-2">🍼</div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                        Baby Care Loyalty Club
                    </h1>
                    <p className="text-white/80 text-sm mt-1">
                        Scan to Register & Earn Rewards!
                    </p>
                </div>

                {/* QR Code area */}
                <div className="bg-white p-6 md:p-8 flex flex-col items-center print:p-4">
                    <div className="bg-white p-3 rounded-3xl shadow-lg border-4 inline-block mb-4"
                        style={{ borderColor: '#4facfe' }}>
                        <QRCodeSVG
                            value={url}
                            size={220}
                            level="H"
                            includeMargin={true}
                        />
                    </div>

                    <p className="text-gray-400 text-xs font-mono mb-5 break-all px-2">{url}</p>

                    {/* Benefits row */}
                    <div className="grid grid-cols-3 gap-3 w-full mb-5">
                        {[
                            { icon: <Star size={18} style={{ color: '#f59e0b' }} />, title: 'Earn Points', desc: 'Every purchase' },
                            { icon: <MessageSquare size={18} style={{ color: '#22c55e' }} />, title: 'WhatsApp', desc: 'Refill reminders' },
                            { icon: <Gift size={18} style={{ color: '#ec4899' }} />, title: 'Offers', desc: 'Exclusive deals' },
                        ].map((b) => (
                            <div key={b.title} className="p-3 rounded-2xl text-center" style={{ background: '#f0f9ff' }}>
                                <div className="flex justify-center mb-1">{b.icon}</div>
                                <div className="text-xs font-bold text-gray-700">{b.title}</div>
                                <div className="text-[10px] text-gray-400">{b.desc}</div>
                            </div>
                        ))}
                    </div>

                    <p className="font-bold tracking-wide text-sm mb-2" style={{ color: '#4facfe' }}>
                        ⏱️ Takes less than 15 seconds!
                    </p>
                    <p className="text-xs text-gray-400 mb-5">
                        Scan with your phone camera, no app needed
                    </p>

                    <button
                        onClick={() => window.print()}
                        className="print:hidden w-full py-3.5 rounded-2xl font-extrabold text-white text-base transition-all active:scale-95"
                        style={{ background: 'linear-gradient(90deg, #4facfe 0%, #00f2c3 100%)', boxShadow: '0 4px 20px rgba(79, 172, 254, 0.4)' }}
                    >
                        🖨️ Print This QR Code
                    </button>
                </div>
            </div>

            <p className="text-white/30 text-xs mt-6 print:hidden">
                Display this at your billing counter for customers to scan
            </p>
        </div>
    );
}
