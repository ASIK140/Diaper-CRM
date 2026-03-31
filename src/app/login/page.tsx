'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            if (res.ok) {
                router.push('/admin');
                router.refresh();
            } else {
                const data = await res.json();
                setError(data.error || 'Login failed');
            }
        } catch (err) {
            setError('Network error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center mb-6">
                    <div className="w-16 h-16 rounded bg-cyan/20 flex items-center justify-center">
                        <div className="w-10 h-[3px] bg-cyan shadow-[0_0_12px_var(--color-cyan)] relative before:absolute before:w-10 before:h-[3px] before:bg-cyan before:-top-2 after:absolute after:w-10 after:h-[3px] after:bg-cyan after:top-2"></div>
                    </div>
                </div>
                <h2 className="mt-6 text-center text-4xl font-extrabold text-cyan drop-shadow-[0_0_8px_rgba(0,242,254,0.5)] tracking-tighter uppercase">
                    🍼 A1 Diaper
                </h2>
                <p className="mt-2 text-center text-sm text-muted tracking-widest uppercase">
                    Baby Care Loyalty CRM
                </p>
            </div>

            <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-md relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-cyan to-pink blur-lg opacity-30 rounded-2xl"></div>
                <div className="bg-card py-10 px-6 shadow-2xl sm:rounded-2xl sm:px-10 border border-border relative">
                    <form className="space-y-8" onSubmit={handleLogin}>
                        <div>
                            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Email address</label>
                            <div className="mt-1">
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="appearance-none block w-full px-5 py-4 bg-sidebar border border-border text-foreground rounded-xl shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)] placeholder-muted/50 focus:outline-none focus:ring-1 focus:ring-cyan focus:border-cyan sm:text-sm transition-all"
                                    placeholder="admin@diapercrm.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-2">Password</label>
                            <div className="mt-1">
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="appearance-none block w-full px-5 py-4 bg-sidebar border border-border text-foreground rounded-xl shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)] placeholder-muted/50 focus:outline-none focus:ring-1 focus:ring-cyan focus:border-cyan sm:text-sm transition-all"
                                    placeholder="********"
                                />
                            </div>
                        </div>

                        {error && <div className="text-pink text-sm mt-2 text-center p-3 bg-pink/10 border border-pink/20 rounded-xl font-bold uppercase tracking-wide">{error}</div>}

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-[0_0_15px_rgba(0,242,254,0.3)] text-sm font-black tracking-widest uppercase text-background ${loading ? 'bg-cyan/50 cursor-not-allowed shadow-none' : 'bg-cyan hover:bg-cyan/90 hover:shadow-[0_0_25px_rgba(0,242,254,0.5)]'} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan focus:ring-offset-background transition-all`}
                            >
                                {loading ? 'Signing in...' : 'Sign in'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
