'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Phone, User, Baby, CheckCircle2, Loader, Star } from 'lucide-react';

export default function CheckinPage() {
    const [step, setStep] = useState<'form' | 'success'>('form');
    const [mobile, setMobile] = useState('');
    const [name, setName] = useState('');
    const [babyAge, setBabyAge] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [isExisting, setIsExisting] = useState(false);
    const [loyaltyPoints, setLoyaltyPoints] = useState(0);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (mobile.length < 10) return setError('Please enter a valid 10-digit mobile number');
        if (!name.trim()) return setError('Please enter your name');

        setError('');
        setLoading(true);

        try {
            const res = await fetch('/api/checkin/direct', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mobile, name, babyAge })
            });
            const data = await res.json();

            if (data.success) {
                setIsExisting(data.existing);
                setLoyaltyPoints(data.customer?.loyalty_points || 0);
                setStep('success');
            } else {
                setError(data.error || 'Something went wrong. Please try again.');
            }
        } catch {
            setError('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setStep('form');
        setMobile('');
        setName('');
        setBabyAge('');
        setError('');
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-start" style={{
            background: 'linear-gradient(160deg, #e0f4ff 0%, #fff9e6 50%, #ffe8f0 100%)'
        }}>
            {/* Header Banner */}
            <div className="w-full text-center py-4 px-4" style={{ background: 'linear-gradient(90deg, #4facfe 0%, #00f2c3 100%)' }}>
                <p className="text-white text-sm font-bold tracking-wide">🍼 Welcome! Register to earn Loyalty Points on every purchase!</p>
            </div>

            <div className="w-full max-w-md px-4 pb-8 flex flex-col items-center">
                {/* Hero Image */}
                <div className="relative w-48 h-48 mt-4 mb-2 rounded-full overflow-hidden shadow-xl border-4 border-white"
                    style={{ boxShadow: '0 8px 32px rgba(79, 172, 254, 0.3)' }}>
                    <Image
                        src="/baby-hero.png"
                        alt="Happy baby with diapers"
                        fill
                        className="object-cover"
                        priority
                    />
                </div>

                <h1 className="text-2xl font-extrabold text-center mt-2" style={{ color: '#2563eb' }}>
                    Baby Care Loyalty Club 🌟
                </h1>
                <p className="text-center text-gray-500 text-sm mt-1 mb-4">
                    Join free! Earn points, get reminders & exclusive offers on WhatsApp
                </p>

                {step === 'form' && (
                    <div className="w-full bg-white rounded-3xl shadow-xl overflow-hidden" style={{ boxShadow: '0 8px 40px rgba(79, 172, 254, 0.2)' }}>
                        <div className="px-6 py-5">
                            {error && (
                                <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-xl text-center border border-red-100">
                                    {error}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-4">
                                {/* Mobile Number */}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                                        Your Mobile Number *
                                    </label>
                                    <div className="relative">
                                        <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-blue-400">
                                            <Phone size={18} />
                                        </span>
                                        <input
                                            type="tel"
                                            required
                                            maxLength={10}
                                            value={mobile}
                                            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                                            className="w-full pl-12 pr-4 py-3.5 text-lg border-2 border-blue-100 rounded-2xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none transition-all bg-blue-50/30"
                                            placeholder="98765 43210"
                                            inputMode="numeric"
                                        />
                                    </div>
                                </div>

                                {/* Name */}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                                        Your Name *
                                    </label>
                                    <div className="relative">
                                        <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-blue-400">
                                            <User size={18} />
                                        </span>
                                        <input
                                            type="text"
                                            required
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3.5 border-2 border-blue-100 rounded-2xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none transition-all bg-blue-50/30"
                                            placeholder="Priya Sharma"
                                        />
                                    </div>
                                </div>

                                {/* Baby Age */}
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                                        Baby's Age (Required for smart reminders)
                                    </label>
                                    <div className="relative">
                                        <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-pink-400">
                                            <Baby size={18} />
                                        </span>
                                        <select
                                            value={babyAge}
                                            onChange={(e) => setBabyAge(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3.5 border-2 border-blue-100 rounded-2xl focus:ring-2 focus:ring-blue-400 focus:border-blue-400 outline-none transition-all bg-blue-50/30 appearance-none"
                                        >
                                            <option value="">Select Baby's Age</option>
                                            <option value="Newborn (0-3 months)">Newborn (0-3 months)</option>
                                            <option value="Infant (3-6 months)">Infant (3-6 months)</option>
                                            <option value="6-12 months">6-12 months</option>
                                            <option value="1-1.5 years">1-1.5 years</option>
                                            <option value="1.5-2 years">1.5-2 years</option>
                                            <option value="2-3 years">2-3 years</option>
                                            <option value="3+ years">3+ years</option>
                                        </select>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-4 rounded-2xl font-extrabold text-lg text-white shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-60"
                                    style={{ background: 'linear-gradient(90deg, #4facfe 0%, #00f2c3 100%)', boxShadow: '0 4px 20px rgba(79, 172, 254, 0.5)' }}
                                >
                                    {loading ? <Loader className="animate-spin" size={22} /> : null}
                                    {loading ? 'Registering...' : '✅ Register & Earn Points'}
                                </button>
                            </form>

                            {/* Benefits */}
                            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                                {[
                                    { emoji: '🎁', text: 'Earn Points' },
                                    { emoji: '📱', text: 'WhatsApp Alerts' },
                                    { emoji: '💰', text: 'Exclusive Offers' },
                                ].map((b) => (
                                    <div key={b.text} className="p-2 rounded-xl" style={{ background: '#f0f9ff' }}>
                                        <div className="text-xl">{b.emoji}</div>
                                        <div className="text-[10px] font-bold text-gray-500 mt-0.5">{b.text}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {step === 'success' && (
                    <div className="w-full bg-white rounded-3xl shadow-xl overflow-hidden text-center" style={{ boxShadow: '0 8px 40px rgba(79, 172, 254, 0.2)' }}>
                        <div className="p-8">
                            <div
                                className="inline-flex items-center justify-center w-24 h-24 rounded-full mb-6"
                                style={{ background: 'linear-gradient(135deg, #e0f4ff, #dcfce7)' }}
                            >
                                <CheckCircle2 size={48} style={{ color: '#16a34a' }} />
                            </div>

                            <h2 className="text-3xl font-extrabold mb-2" style={{ color: '#1e40af' }}>
                                {isExisting ? '👋 Welcome Back!' : '🎉 You\'re Registered!'}
                            </h2>

                            <p className="text-gray-500 mb-6">
                                {isExisting
                                    ? "Great to see you again! Your visit has been recorded."
                                    : "You've joined our Baby Care Loyalty Club!"}
                            </p>

                            <div className="rounded-2xl p-4 mb-6" style={{ background: 'linear-gradient(135deg, #eff6ff, #fefce8)' }}>
                                <div className="flex items-center justify-center gap-2 mb-1">
                                    <Star size={18} style={{ color: '#f59e0b' }} fill="#f59e0b" />
                                    <span className="font-bold text-gray-700">Your Loyalty Points</span>
                                    <Star size={18} style={{ color: '#f59e0b' }} fill="#f59e0b" />
                                </div>
                                <div className="text-5xl font-black" style={{ color: '#2563eb' }}>{loyaltyPoints}</div>
                                <div className="text-xs text-gray-400 mt-1">Earn more with every purchase!</div>
                            </div>

                            <div className="p-4 rounded-xl border-2 border-dashed text-sm font-semibold text-gray-600 mb-6" style={{ borderColor: '#93c5fd', background: '#eff6ff' }}>
                                📢 Please tell the shopkeeper your mobile number at the billing counter to earn points!
                            </div>

                            <button
                                onClick={handleReset}
                                className="text-sm font-bold py-2 px-6 rounded-full border-2 transition-all hover:bg-blue-50"
                                style={{ color: '#2563eb', borderColor: '#bfdbfe' }}
                            >
                                Register Another Person
                            </button>
                        </div>
                    </div>
                )}

                <p className="text-center text-xs text-gray-400 mt-6">
                    🔒 Your information is safe and will only be used for purchase reminders and offers.
                </p>
            </div>
        </div>
    );
}
