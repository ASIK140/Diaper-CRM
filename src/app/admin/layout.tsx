'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { Home, Users, ShoppingCart, Send, QrCode, LogOut, Search, Settings, Mail, MessageSquare, Menu } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const profileRef = useRef<HTMLDivElement>(null);
    const messagesRef = useRef<HTMLDivElement>(null);
    const mailRef = useRef<HTMLDivElement>(null);

    // Close dropdowns when clicking outside — no fixed overlay needed
    useEffect(() => {
        const handleOutsideClick = (e: MouseEvent) => {
            const target = e.target as Node;
            const clickedProfile = profileRef.current?.contains(target);
            const clickedMessages = messagesRef.current?.contains(target);
            const clickedMail = mailRef.current?.contains(target);
            if (!clickedProfile && !clickedMessages && !clickedMail) {
                setActiveDropdown(null);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
        router.refresh(); // forces middleware to run again
    };

    const navLinks = [
        { name: 'Dashboard', href: '/admin', icon: Home },
        { name: 'POS & Billing', href: '/admin/pos', icon: ShoppingCart },
        { name: 'Customers', href: '/admin/customers', icon: Users },
        { name: 'Campaigns', href: '/admin/campaigns', icon: Send },
        { name: 'Settings', href: '/admin/settings', icon: Settings },
        { name: 'Shop QR Code', href: '/qr', icon: QrCode },
    ];

    return (
        <div className="min-h-screen bg-background text-foreground flex font-sans">
            {/* Sidebar */}
            <aside className={`bg-sidebar flex flex-col border-r border-border transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
                <div className={`h-20 flex items-center pt-4 ${isSidebarOpen ? 'px-4 gap-3' : 'justify-center'}`}>
                    <div className="w-8 h-8 rounded bg-cyan/20 flex items-center justify-center cursor-pointer shrink-0" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
                        <Menu className="text-cyan drop-shadow-[0_0_8px_rgba(0,242,254,0.5)]" size={18} />
                    </div>
                    {isSidebarOpen && (
                        <div className="flex items-center gap-2 overflow-hidden">
                            <span className="text-2xl leading-none">🍼</span>
                            <div className="flex flex-col leading-tight overflow-hidden">
                                <span className="font-extrabold text-lg text-cyan tracking-widest drop-shadow-[0_0_10px_rgba(0,242,254,0.7)] uppercase truncate">A1 Diaper</span>
                                <span className="text-[9px] text-muted tracking-widest uppercase font-medium truncate">Baby Care CRM</span>
                            </div>
                        </div>
                    )}
                </div>
                <nav className={`flex-1 py-8 flex flex-col gap-1 ${isSidebarOpen ? 'px-4' : 'px-2 items-center'}`}>
                    {navLinks.map((link) => {
                        const Icon = link.icon;
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.name}
                                href={link.href}
                                className={`flex items-center rounded-xl transition-all duration-300 relative ${isSidebarOpen ? 'gap-4 px-4 py-3' : 'justify-center w-12 h-12 mb-2'
                                    } ${isActive
                                        ? 'text-foreground bg-white/5'
                                        : 'text-muted hover:text-foreground hover:bg-white/5'
                                    }`}
                                title={!isSidebarOpen ? link.name : undefined}
                            >
                                {isActive && (
                                    <div className={`absolute top-1/2 -translate-y-1/2 w-1 h-8 bg-cyan rounded-r shadow-[0_0_8px_var(--color-cyan)] ${isSidebarOpen ? 'left-0' : 'left-0'}`}></div>
                                )}
                                <Icon size={20} className={`shrink-0 ${isActive ? 'text-cyan drop-shadow-[0_0_8px_rgba(0,242,254,0.5)]' : ''}`} />
                                {isSidebarOpen && (
                                    <span className={`font-medium text-sm tracking-wide truncate ${isActive ? 'text-cyan drop-shadow-[0_0_8px_rgba(0,242,254,0.5)]' : ''}`}>{link.name.toUpperCase()}</span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
                <div className={`p-4 border-t border-border ${!isSidebarOpen && 'flex justify-center flex-col items-center'}`}>
                    <button
                        onClick={handleLogout}
                        className={`flex items-center text-muted hover:text-pink hover:bg-pink/10 transition-all duration-300 rounded-xl group ${isSidebarOpen ? 'gap-4 px-4 py-3 w-full' : 'justify-center w-12 h-12'
                            }`}
                        title={!isSidebarOpen ? 'Logout' : undefined}
                    >
                        <LogOut size={20} className="shrink-0 group-hover:drop-shadow-[0_0_8px_rgba(255,8,68,0.5)]" />
                        {isSidebarOpen && (
                            <span className="font-medium text-sm tracking-wide">LOGOUT</span>
                        )}
                    </button>
                    {!isSidebarOpen && (
                        <div className="w-10 h-10 rounded-full border-2 border-cyan/40 p-0.5 relative mt-4 cursor-pointer overflow-hidden" title="A1 Diaper Admin">
                            <Image src="/baby-avatar.png" alt="Admin" width={40} height={40} className="w-full h-full object-cover rounded-full" />
                            <span className="absolute bottom-0 right-0 w-3 h-3 border-2 border-background bg-green rounded-full shadow-[0_0_8px_var(--color-green)]"></span>
                        </div>
                    )}
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-h-screen bg-background">
                <header className="h-16 flex items-center justify-between px-6 sticky top-0 z-10 bg-background border-b border-border/30 shrink-0">
                    {/* Search bar */}
                    <div className="flex-1 max-w-2xl">
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-muted group-focus-within:text-cyan transition-colors">
                                <Search size={18} />
                            </div>
                            <input
                                type="text"
                                placeholder="SEARCH"
                                className="w-full bg-[#0a0515] border border-cyan/60 text-foreground text-sm rounded-full py-3 pl-14 pr-6 focus:outline-none focus:border-cyan focus:shadow-[0_0_15px_rgba(0,242,254,0.3)] transition-all tracking-wider placeholder:text-muted/50"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-6 ml-auto relative">
                        <div className="flex gap-4">
                            {/* Messages */}
                            <div className="relative" ref={messagesRef}>
                                <button onClick={() => setActiveDropdown(activeDropdown === 'messages' ? null : 'messages')} className={`w-10 h-10 rounded-full bg-[#0a0515] flex items-center justify-center relative hover:text-cyan hover:scale-110 active:scale-95 transition-all shadow-sm ${activeDropdown === 'messages' ? 'text-cyan shadow-[0_0_15px_rgba(0,242,254,0.3)]' : 'text-muted'}`}>
                                    <MessageSquare size={18} />
                                    <span className="absolute top-[8px] right-[8px] w-2.5 h-2.5 bg-pink rounded-full shadow-[0_0_8px_var(--color-pink)]"></span>
                                </button>
                                {activeDropdown === 'messages' && (
                                    <div className="absolute right-0 top-full mt-4 w-72 bg-card border border-border shadow-[0_4px_20px_rgba(0,0,0,0.5)] rounded-xl z-50 p-4 animate-in fade-in slide-in-from-top-4 duration-200">
                                        <h4 className="text-pink font-bold text-xs tracking-wider uppercase mb-3 border-b border-border/50 pb-2">Messages</h4>
                                        <div className="flex flex-col gap-3">
                                            <div className="flex items-start gap-3 p-2 hover:bg-white/5 rounded-lg cursor-pointer transition-colors">
                                                <div className="w-8 h-8 rounded-full bg-cyan/20 flex items-center justify-center text-cyan shrink-0"><Users size={14} /></div>
                                                <div>
                                                    <p className="text-sm font-medium text-foreground">New customer registered</p>
                                                    <p className="text-[10px] text-muted">2 mins ago</p>
                                                </div>
                                            </div>
                                            <div className="text-center text-xs text-cyan mt-2 cursor-pointer hover:underline">View All Messages</div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Settings */}
                            <div className="relative">
                                <Link href="/admin/settings" className="w-10 h-10 rounded-full bg-[#0a0515] flex items-center justify-center hover:text-cyan hover:scale-110 active:scale-95 transition-all shadow-sm text-muted">
                                    <Settings size={18} />
                                </Link>
                            </div>

                            {/* Mail */}
                            <div className="relative" ref={mailRef}>
                                <button onClick={() => setActiveDropdown(activeDropdown === 'mail' ? null : 'mail')} className={`w-10 h-10 rounded-full bg-[#0a0515] flex items-center justify-center relative hover:text-cyan hover:scale-110 active:scale-95 transition-all shadow-sm ${activeDropdown === 'mail' ? 'text-cyan shadow-[0_0_15px_rgba(0,242,254,0.3)]' : 'text-muted'}`}>
                                    <Mail size={18} />
                                    <span className="absolute top-[8px] right-[8px] w-2.5 h-2.5 bg-green rounded-full shadow-[0_0_8px_var(--color-green)]"></span>
                                </button>
                                {activeDropdown === 'mail' && (
                                    <div className="absolute right-0 top-full mt-4 w-72 bg-card border border-border shadow-[0_4px_20px_rgba(0,0,0,0.5)] rounded-xl z-50 p-4 animate-in fade-in slide-in-from-top-4 duration-200">
                                        <h4 className="text-green font-bold text-xs tracking-wider uppercase mb-3 border-b border-border/50 pb-2">Campaign Logs</h4>
                                        <div className="flex flex-col gap-3">
                                            <div className="flex items-start gap-3 p-2 hover:bg-white/5 rounded-lg cursor-pointer transition-colors">
                                                <div className="w-8 h-8 rounded-full bg-green/20 flex items-center justify-center text-green shrink-0"><Send size={14} /></div>
                                                <div>
                                                    <p className="text-sm font-medium text-foreground">Diaper Promo Sent</p>
                                                    <p className="text-[10px] text-muted">To 120 customers</p>
                                                </div>
                                            </div>
                                            <Link href="/admin/campaigns" className="text-center text-xs text-green mt-2 hover:underline block">Manage Campaigns</Link>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Profile/Login */}
                        <div className="relative" ref={profileRef}>
                            <div className="flex items-center gap-4 pl-6 border-l border-border/50 cursor-pointer group" onClick={() => setActiveDropdown(activeDropdown === 'profile' ? null : 'profile')}>
                                <div className="flex flex-col items-end">
                                    <span className="text-xs tracking-widest text-muted font-medium uppercase group-hover:text-cyan transition-colors">ADMIN</span>
                                    <span className="text-[10px] text-cyan/60 font-medium tracking-wide">A1 Diaper</span>
                                </div>
                                <button className={`w-12 h-12 rounded-full relative hover:scale-105 active:scale-95 transition-all ${activeDropdown === 'profile' ? 'shadow-[0_0_20px_rgba(0,242,254,0.5)]' : 'shadow-[0_0_15px_rgba(0,242,254,0.2)]'}`}>
                                    <div className="w-full h-full rounded-full p-[2px] bg-gradient-to-tr from-cyan to-pink">
                                        <div className="w-full h-full rounded-full overflow-hidden">
                                            <Image
                                                src="/baby-avatar.png"
                                                alt="Admin - A1 Diaper"
                                                width={48}
                                                height={48}
                                                className="w-full h-full object-cover rounded-full"
                                            />
                                        </div>
                                    </div>
                                    <span className="absolute bottom-0 right-0 w-4 h-4 border-[3px] border-[#0a0515] bg-green rounded-full shadow-[0_0_8px_var(--color-green)]"></span>
                                </button>
                            </div>

                            {activeDropdown === 'profile' && (
                                <div className="absolute right-0 top-full mt-4 w-56 bg-card border border-border shadow-[0_4px_20px_rgba(0,0,0,0.5)] rounded-xl z-50 p-2 animate-in fade-in slide-in-from-top-4 duration-200">
                                    <div className="px-3 py-2 mb-2 border-b border-border/50 flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-cyan/40 shrink-0">
                                            <Image src="/baby-avatar.png" alt="Admin" width={36} height={36} className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-foreground">A1 Diaper Admin</p>
                                            <p className="text-[10px] text-muted">admin@diapercrm.com</p>
                                        </div>
                                    </div>
                                    <Link
                                        href="/admin/settings"
                                        onClick={() => setActiveDropdown(null)}
                                        className="w-full flex items-center gap-3 text-left px-3 py-2 text-sm text-foreground hover:bg-white/5 hover:text-cyan rounded-lg transition-colors mb-1"
                                    >
                                        <Settings size={16} /> System Settings
                                    </Link>
                                    <Link
                                        href="/admin/settings?tab=users"
                                        onClick={() => setActiveDropdown(null)}
                                        className="w-full flex items-center gap-3 text-left px-3 py-2 text-sm text-foreground hover:bg-white/5 hover:text-cyan rounded-lg transition-colors"
                                    >
                                        <Users size={16} /> My Team
                                    </Link>
                                    <button onClick={handleLogout} className="w-full flex items-center gap-3 text-left px-3 py-2 mt-1 text-sm text-pink hover:bg-pink/10 rounded-lg transition-colors">
                                        <LogOut size={16} /> Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                {/* Outside click handled by document mousedown listener — no overlay needed */}

                <div className="flex-1 overflow-y-auto p-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
