'use client';

import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChevronRight, ChevronLeft } from 'lucide-react';

export default function AdminDashboard() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Interactive states for UI demonstration
    const [currentMonth, setCurrentMonth] = useState('January');
    const [activeDay, setActiveDay] = useState<number | null>(null);
    const [activeTimeline, setActiveTimeline] = useState<number | null>(1); // Index 1 is the 75% node

    useEffect(() => {
        fetch('/api/dashboard')
            .then(res => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then(d => {
                if (d.error) throw new Error(d.error);
                setData(d);
            })
            .catch(err => {
                console.error('Dashboard fetch error:', err);
                setError(err.message || 'Failed to load dashboard data');
            })
            .finally(() => setLoading(false));
    }, [])

    if (loading) return (
        <div className="flex h-full items-center justify-center flex-col gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan"></div>
            <p className="text-muted text-sm font-mono">Loading dashboard data...</p>
        </div>
    );

    if (error || !data) return (
        <div className="flex h-full items-center justify-center flex-col gap-4">
            <div className="text-pink text-6xl">⚠</div>
            <p className="text-pink font-bold text-xl">Dashboard Error</p>
            <p className="text-muted text-sm font-mono">{error || 'No data returned from server'}</p>
            <button onClick={() => window.location.reload()} className="mt-4 px-6 py-2 bg-cyan text-background rounded-lg font-bold text-sm">Retry</button>
        </div>
    );

    const areaChartData = data.chartData || [];

    const handleMonthChange = (dir: 'prev' | 'next') => {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        const idx = months.indexOf(currentMonth);
        if (dir === 'prev') setCurrentMonth(months[(idx - 1 + 12) % 12]);
        else setCurrentMonth(months[(idx + 1) % 12]);
        setActiveDay(null); // Reset day on month change
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto pb-10 px-4 md:px-0">
            <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-muted mb-6 uppercase">
                <span className="text-foreground">DASHBOARD</span> / <span>HOME</span>
            </div>

            {/* Top Row: Radial Charts & Progress */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                <RadialChartCard value={data.totalCustomers?.toString()} title="TOTAL CUSTOMERS" subtitle="Total unique customers registered in the CRM." color="var(--neon-blue)" percentage={100} />
                <RadialChartCard value={`₹${data.totalRevenue?.toLocaleString()}`} title="TOTAL REVENUE" subtitle="Lifetime revenue generated across all verified POS sales." color="var(--neon-purple)" percentage={80} />
                <RadialChartCard value={data.totalPurchases?.toString()} title="TOTAL ORDERS" subtitle="Total number of logged orders/receipts." color="var(--neon-green)" percentage={65} />

                <div className="bg-card p-6 rounded-xl border border-border shadow-[0_4px_20px_rgba(0,0,0,0.5)] flex flex-col justify-center transform transition hover:scale-[1.02]">
                    <h3 className="text-pink font-bold text-lg tracking-wider mb-2 uppercase leading-tight">NEW<br />MTH</h3>
                    <p className="text-xs text-muted mb-4 font-mono leading-relaxed">Customers Month-to-date</p>
                    <div className="text-6xl font-extrabold text-cyan mb-4 tracking-tighter drop-shadow-[0_0_8px_rgba(0,242,254,0.3)]">+{data.newCustomers}</div>
                    <p className="text-[10px] text-muted leading-relaxed">
                        Total customers registered since the beginning of the current calendar month.
                    </p>
                </div>

                <div className="bg-card p-6 rounded-xl border border-border shadow-[0_4px_20px_rgba(0,0,0,0.5)] flex flex-col justify-center gap-6 transform transition hover:scale-[1.02]">
                    <div>
                        <h3 className="text-pink font-bold text-lg tracking-wider mb-2 uppercase leading-tight">AUTO<br />FIRES</h3>
                        <p className="text-xs text-muted font-mono mb-4 leading-relaxed">Total Campaign Logs</p>
                    </div>

                    <div className="space-y-4">
                        <div className="group cursor-pointer">
                            <div className="flex justify-between text-[10px] text-muted mb-1 font-mono group-hover:text-cyan transition-colors">
                                <span>Dispatched Messages</span>
                                <span>{data.autoTriggeredCount}</span>
                            </div>
                            <div className="h-2 w-full bg-sidebar rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-pink to-cyan w-[80%] transition-all duration-500 ease-in-out group-hover:w-[85%]"></div>
                            </div>
                        </div>
                        <div className="group cursor-pointer">
                            <div className="flex justify-between text-[10px] text-muted mb-1 font-mono group-hover:text-pink transition-colors">
                                <span>Automated Deliverability</span>
                                <span>95%</span>
                            </div>
                            <div className="h-2 w-full bg-sidebar rounded-full overflow-hidden flex">
                                <div className="h-full bg-pink w-[95%] transition-all duration-500 group-hover:w-[100%]"></div>
                            </div>
                        </div>
                        <div className="group cursor-pointer">
                            <div className="flex justify-between text-[10px] text-muted mb-1 font-mono group-hover:text-green transition-colors">
                                <span>Campaign Conversion</span>
                                <span>Est. 22%</span>
                            </div>
                            <div className="h-2 w-full bg-sidebar rounded-full overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-blue-500 to-green-400 w-[22%] transition-all duration-500 group-hover:w-[25%]"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Middle Row: Area Chart & Bar Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 bg-card p-4 md:p-6 rounded-xl border border-border shadow-[0_4px_20px_rgba(0,0,0,0.5)] overflow-x-auto">
                    <div className="h-[250px] min-w-[500px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={areaChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorData01" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--neon-pink)" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="var(--neon-pink)" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorData02" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--neon-cyan)" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="var(--neon-cyan)" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} dx={-10} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--card-bg)', borderRadius: '8px', border: '1px solid var(--border-color)', color: 'white' }}
                                    itemStyle={{ color: 'var(--foreground)' }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="var(--neon-pink)" strokeWidth={2} fill="url(#colorData01)" activeDot={{ r: 6, fill: "var(--neon-pink)", stroke: "white", strokeWidth: 2 }} />
                                <Area type="monotone" dataKey="projected" stroke="var(--neon-cyan)" strokeWidth={2} fill="url(#colorData02)" activeDot={{ r: 6, fill: "var(--neon-cyan)", stroke: "white", strokeWidth: 2 }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="lg:col-span-2 bg-card p-6 rounded-xl border border-border shadow-[0_4px_20px_rgba(0,0,0,0.5)] flex flex-col justify-between overflow-x-auto">
                    <div className="flex gap-4 min-w-[300px] h-[120px] items-end justify-between px-4 pb-4 border-b border-border/50 transition-all">
                        {areaChartData.slice(-6).map((d: any, i: number) => (
                            <div key={i} className="flex flex-col justify-end h-full w-5 gap-1 group cursor-pointer hover:scale-110 transition-transform origin-bottom">
                                <div className="w-full bg-cyan rounded-sm transition-colors group-hover:bg-cyan group-hover:shadow-[0_0_8px_var(--color-cyan)]" style={{ height: `${Math.min(100, (d.revenue || 0) / 300)}%` }}></div>
                                <div className="w-full bg-cyan/50 rounded-sm transition-colors group-hover:bg-cyan/80" style={{ height: `${Math.min(100, (d.revenue || 0) / 400)}%` }}></div>
                                <div className="w-full bg-cyan/20 rounded-sm transition-colors group-hover:bg-cyan/40" style={{ height: `${Math.min(100, (d.revenue || 0) / 500)}%` }}></div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-8">
                        <h3 className="text-cyan font-bold text-lg tracking-wider mb-2 uppercase">REVENUE<br />FLOW</h3>
                        <p className="text-[10px] text-muted leading-relaxed max-w-full md:max-w-[80%]">
                            Visualizing trailing 6-month transaction volume and projected conversion metrics based on automated campaigns.
                        </p>
                    </div>
                </div>
            </div>

            {/* Bottom Row: Text Block, Calendar, Timeline */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="bg-card p-6 rounded-xl border border-border shadow-[0_4px_20px_rgba(0,0,0,0.5)] transform transition hover:scale-[1.02]">
                    <h3 className="text-cyan font-bold text-lg tracking-wider mb-2 uppercase">ACTIVITIES</h3>
                    <p className="text-xs text-muted mb-6 font-mono leading-relaxed">Consectetuer adipiscing</p>

                    <div className="space-y-6">
                        <div className="cursor-pointer group">
                            <h4 className="text-[11px] text-pink font-bold mb-1 uppercase group-hover:text-cyan transition-colors">CRON EVENT</h4>
                            <p className="text-[11px] text-muted leading-relaxed group-hover:text-foreground transition-colors">Evaluated customer purchase data against "Refill 25 Days" active rule. 12 items enqueued.</p>
                        </div>
                        <div className="cursor-pointer group">
                            <h4 className="text-[11px] text-pink font-bold mb-1 uppercase group-hover:text-cyan transition-colors">WEBHOOK</h4>
                            <p className="text-[11px] text-muted leading-relaxed group-hover:text-foreground transition-colors">Confirmed successful delivery of Marketing Broadcast from SMS Gateway provider.</p>
                        </div>
                    </div>
                </div>

                <div className="bg-card p-6 rounded-xl border border-border shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
                    <div className="flex items-center justify-between px-2 mb-6">
                        <button onClick={() => handleMonthChange('prev')} className="text-yellow-500 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10 active:scale-95">
                            <ChevronLeft size={18} />
                        </button>
                        <h3 className="text-foreground font-bold text-lg tracking-wide">{currentMonth}</h3>
                        <button onClick={() => handleMonthChange('next')} className="text-yellow-500 hover:text-white transition-colors p-1 rounded-full hover:bg-white/10 active:scale-95">
                            <ChevronRight size={18} />
                        </button>
                    </div>

                    <div className="grid grid-cols-7 gap-y-4 gap-x-2 text-center text-[12px] font-mono select-none">
                        <div className="text-pink font-bold">S</div>
                        <div className="text-muted font-bold">M</div>
                        <div className="text-muted font-bold">T</div>
                        <div className="text-muted font-bold">W</div>
                        <div className="text-muted font-bold">T</div>
                        <div className="text-muted font-bold">F</div>
                        <div className="text-muted font-bold">S</div>

                        {/* Empty days - Assume month starts on Tuesday like in the original mock */}
                        <div></div><div></div>

                        {/* Days */}
                        {Array.from({ length: 31 }, (_, i) => i + 1).map(day => {
                            // In this specific mock layout: Sundays fall on 6, 13, 20, 27
                            const isSunday = [6, 13, 20, 27].includes(day);
                            const isActive = activeDay === day;

                            return (
                                <div
                                    key={day}
                                    onClick={() => setActiveDay(day)}
                                    className={`
                                        py-1.5 cursor-pointer rounded-full transition-all duration-200
                                        ${isSunday && !isActive ? 'text-pink' : !isActive ? 'text-foreground' : ''}
                                        ${isActive ? 'bg-cyan text-background font-black shadow-[0_0_10px_rgba(0,242,254,0.6)] scale-110' : 'hover:bg-white/10 hover:text-white hover:font-bold hover:scale-110'}
                                    `}
                                >
                                    {day}
                                </div>
                            )
                        })}
                    </div>
                </div>

                <div className="lg:col-span-2 bg-card p-6 rounded-xl border border-border shadow-[0_4px_20px_rgba(0,0,0,0.5)] flex items-center justify-center overflow-x-auto relative min-h-[160px]">
                    <div className="w-full min-w-[500px] px-8 relative mt-10">
                        {/* Connecting Line */}
                        <div className="absolute top-[28px] left-12 right-12 h-[2px] bg-sidebar z-0 opacity-50"></div>

                        <div className="relative z-10 flex justify-between">
                            <TimelineNode idx={0} activeIdx={activeTimeline} onClick={() => setActiveTimeline(0)} percentage="12%" label="System Start" color="var(--neon-pink)" />
                            <TimelineNode idx={1} activeIdx={activeTimeline} onClick={() => setActiveTimeline(1)} percentage="55%" label="Auto-Dispatched" color="var(--neon-green)" />
                            <TimelineNode idx={2} activeIdx={activeTimeline} onClick={() => setActiveTimeline(2)} percentage="40%" label="Gateway Verify" color="var(--neon-blue)" />
                            <TimelineNode idx={3} activeIdx={activeTimeline} onClick={() => setActiveTimeline(3)} percentage="80%" label="Sync DB" color="var(--neon-purple)" />
                            <TimelineNode idx={4} activeIdx={activeTimeline} onClick={() => setActiveTimeline(4)} percentage="95%" label="Idle" color="rgba(255,255,255,0.2)" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function RadialChartCard({ title, subtitle, value, percentage, color }: { title: string, subtitle: string, value: string | number, percentage: number, color: string }) {
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    return (
        <div className="bg-card p-6 rounded-xl border border-border shadow-[0_4px_20px_rgba(0,0,0,0.5)] flex flex-col items-center group relative overflow-hidden transform transition duration-300 hover:scale-[1.03] hover:border-[#ffffff10] cursor-pointer">
            <div className="relative w-32 h-32 mb-6 flex items-center justify-center">
                {/* Dashed outer track */}
                <svg className="absolute inset-0 w-full h-full -rotate-90">
                    <circle cx="64" cy="64" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" strokeDasharray="4 4" />
                    <circle
                        cx="64"
                        cy="64"
                        r={radius}
                        fill="none"
                        stroke={color}
                        strokeWidth="8"
                        strokeDasharray={`${circumference} ${circumference}`}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out drop-shadow-[0_0_8px_rgba(255,255,255,0.3)] group-hover:drop-shadow-[0_0_12px_rgba(255,255,255,0.6)]"
                    />
                </svg>
                <div className="text-foreground font-extrabold text-2xl tracking-tighter drop-shadow-md">{value}</div>
            </div>
            <h3 className="text-cyan font-bold text-sm tracking-wider w-full text-left mb-2 uppercase">{title}</h3>
            <p className="text-[10px] text-muted leading-relaxed text-left w-full group-hover:text-foreground/80 transition-colors">
                {subtitle}
            </p>
            {/* Glow effect */}
            <div className="absolute top-10 left-1/2 -translate-x-1/2 w-24 h-24 blur-3xl opacity-20 pointer-events-none transition-opacity group-hover:opacity-40" style={{ backgroundColor: color }}></div>
        </div>
    )
}

function TimelineNode({ idx, activeIdx, onClick, percentage, label, color }: { idx: number, activeIdx: number | null, onClick: () => void, percentage: string, label: string, color: string }) {
    const isActive = idx === activeIdx;

    return (
        <div className="flex flex-col items-center relative group cursor-pointer" onClick={onClick}>
            {/* Circle container */}
            <div className={`absolute -top-[56px] w-[56px] h-[56px] rounded-full flex items-center justify-center bg-card z-10 transition-all duration-300 ${isActive ? 'scale-110 border-[3px]' : 'border-[2px] hover:scale-105'}`}
                style={{
                    borderColor: color,
                    boxShadow: isActive ? `0 0 20px ${color}60 inset, 0 0 20px ${color}40` : 'none'
                }}>
                <span className={`text-xs font-bold transition-colors ${isActive ? 'text-foreground transform scale-110' : 'text-foreground'}`}>{percentage}</span>
            </div>

            {/* Node point on line */}
            <div className={`w-3 h-3 rounded-full mt-[22px] border-[2px] border-card z-10 transition-all duration-300 relative ${isActive ? 'bg-white shadow-[0_0_10px_white] scale-125' : 'bg-muted shadow-[0_0_0_2px_rgba(255,255,255,0.1)] group-hover:bg-white/50'}`}>
                {/* Connecting vertical line */}
                <div className={`absolute bottom-full left-1/2 -translate-x-1/2 w-[1px] h-6 transition-colors ${isActive ? 'bg-white/50' : 'bg-border'}`}></div>
            </div>

            {/* Label */}
            <span className={`text-[10px] mt-4 font-mono transition-colors ${isActive ? 'text-white font-bold' : 'text-muted group-hover:text-white/70'}`}>{label}</span>
        </div>
    );
}
