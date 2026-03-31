'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Settings, Users, Store, Key, Save, ShieldAlert, MonitorPlay, MessageSquare, Plus, X, Loader, Trash2 } from 'lucide-react';

type TabType = 'automation' | 'shop' | 'users' | 'integrations';

function SettingsPageInner() {
    const searchParams = useSearchParams();
    const tabParam = searchParams.get('tab') as TabType | null;
    const [activeTab, setActiveTab] = useState<TabType>(tabParam || 'automation');
    const [isSaving, setIsSaving] = useState(false);

    // Mock state for forms
    const [refillDays, setRefillDays] = useState('25');
    const [loyaltyRate, setLoyaltyRate] = useState('100');
    const [shopName, setShopName] = useState('Diaper Dealership Shop');

    // Users State
    const [usersList, setUsersList] = useState<any[]>([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(false);

    // Add User Modal State
    const [showAddUserModal, setShowAddUserModal] = useState(false);
    const [newEmail, setNewEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newRole, setNewRole] = useState('STAFF');
    const [isAddingUser, setIsAddingUser] = useState(false);
    const [userError, setUserError] = useState('');

    const fetchUsers = async () => {
        setIsLoadingUsers(true);
        try {
            const res = await fetch('/api/users');
            const data = await res.json();
            if (data.success) {
                setUsersList(data.users);
            }
        } catch (error) {
            console.error('Failed to fetch users', error);
        } finally {
            setIsLoadingUsers(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'users' && usersList.length === 0) {
            fetchUsers();
        }
    }, [activeTab]);

    const handleSave = () => {
        setIsSaving(true);
        setTimeout(() => setIsSaving(false), 1000);
    };

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setUserError('');
        setIsAddingUser(true);
        try {
            const res = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: newEmail, password: newPassword, role: newRole })
            });
            const data = await res.json();
            if (data.success) {
                setUsersList([data.user, ...usersList]);
                setShowAddUserModal(false);
                setNewEmail('');
                setNewPassword('');
                setNewRole('STAFF');
            } else {
                setUserError(data.error);
            }
        } catch {
            setUserError('Network error');
        } finally {
            setIsAddingUser(false);
        }
    };

    const handleRevokeUser = async (id: string, role: string) => {
        if (role === 'SUPER ADMIN' || role === 'ADMIN') {
            if (!confirm('Warning: You are about to revoke an ADMIN. Proceed?')) return;
        } else {
            if (!confirm('Are you sure you want to revoke access for this staff member?')) return;
        }

        try {
            const res = await fetch('/api/users', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id })
            });
            if (res.ok) {
                setUsersList(usersList.filter(u => u.id !== id));
            }
        } catch (error) {
            console.error('Failed to revoke user', error);
        }
    };

    return (
        <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-black tracking-tighter text-cyan drop-shadow-[0_0_15px_rgba(0,242,254,0.3)] flex items-center gap-3">
                        <Settings className="w-8 h-8" /> SYSTEM SETTINGS
                    </h1>
                    <p className="text-muted mt-1 tracking-wide">Manage admin configurations, rules, and access control.</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-cyan text-background px-6 py-2.5 rounded-xl font-bold hover:bg-cyan/90 transition-all shadow-[0_0_15px_rgba(0,242,254,0.3)] flex items-center gap-2 disabled:opacity-50"
                >
                    <Save size={18} /> {isSaving ? 'SAVING...' : 'SAVE CHANGES'}
                </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 flex-1">
                {/* Vertical Tab Navigation */}
                <div className="w-full lg:w-64 flex flex-col gap-2 shrink-0">
                    <TabButton
                        active={activeTab === 'automation'}
                        icon={<MonitorPlay size={18} />}
                        label="CRM & Automation"
                        onClick={() => setActiveTab('automation')}
                    />
                    <TabButton
                        active={activeTab === 'shop'}
                        icon={<Store size={18} />}
                        label="Shop & POS"
                        onClick={() => setActiveTab('shop')}
                    />
                    <TabButton
                        active={activeTab === 'users'}
                        icon={<Users size={18} />}
                        label="Staff & Roles"
                        onClick={() => setActiveTab('users')}
                    />
                    <TabButton
                        active={activeTab === 'integrations'}
                        icon={<Key size={18} />}
                        label="API Integrations"
                        onClick={() => setActiveTab('integrations')}
                    />
                </div>

                {/* Tab Content Area */}
                <div className="flex-1 bg-card rounded-3xl shadow-[0_4px_30px_rgba(0,0,0,0.5)] border border-border p-6 lg:p-8 relative overflow-hidden">

                    {/* Automation & CRM Tab */}
                    {activeTab === 'automation' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-8 relative z-10">
                            <div className="flex items-center gap-3 border-b border-border/50 pb-4">
                                <MonitorPlay className="text-cyan" />
                                <h2 className="text-xl font-bold text-foreground tracking-wide">Automation Engine Rules</h2>
                            </div>

                            <div className="space-y-6 max-w-2xl">
                                <div className="bg-sidebar p-5 rounded-2xl border border-border">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-semibold text-foreground flex items-center gap-2">
                                                <MessageSquare size={16} className="text-pink" /> Refill Reminder Setup
                                            </h3>
                                            <p className="text-sm text-muted mt-1">Automatically send WhatsApp/SMS reminders when customers are due for a diaper refill.</p>
                                        </div>
                                        <div className="relative inline-block w-12 mr-2 align-middle select-none transition duration-200 ease-in">
                                            <input type="checkbox" name="toggle" id="toggle1" className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 border-sidebar appearance-none cursor-pointer checked:right-0 checked:border-green checked:bg-green" defaultChecked />
                                            <label htmlFor="toggle1" className="toggle-label block overflow-hidden h-6 rounded-full bg-border cursor-pointer"></label>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2 block">Trigger Days (Since last purchase)</label>
                                            <input type="number" value={refillDays} onChange={(e) => setRefillDays(e.target.value)} className="w-full bg-background border border-cyan/30 text-foreground p-3 rounded-lg focus:outline-none focus:border-cyan transition-colors" />
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <label className="text-xs font-bold text-muted uppercase tracking-wider mb-2 block">Message Template</label>
                                        <textarea rows={3} className="w-full bg-background border border-border text-foreground p-3 rounded-lg focus:outline-none focus:border-cyan text-sm transition-colors" defaultValue="Hi {{name}}, it's been {{trigger_days}} days! Time for a Diaper refill. Visit us today and use your {{loyalty_points}} points!"></textarea>
                                    </div>
                                </div>

                                <div className="bg-sidebar p-5 rounded-2xl border border-border">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-semibold text-foreground flex items-center gap-2">
                                                <ShieldAlert size={16} className="text-cyan" /> Idle Customer Win-back
                                            </h3>
                                            <p className="text-sm text-muted mt-1">Send a discount code if a customer hasn't purchased in 60 days.</p>
                                        </div>
                                        <div className="relative inline-block w-12 mr-2 align-middle select-none transition duration-200 ease-in">
                                            <input type="checkbox" name="toggle2" id="toggle2" className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 border-sidebar appearance-none cursor-pointer checked:right-0 checked:border-green checked:bg-green" />
                                            <label htmlFor="toggle2" className="toggle-label block overflow-hidden h-6 rounded-full bg-border cursor-pointer"></label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Shop & POS Tab */}
                    {activeTab === 'shop' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-8 relative z-10">
                            <div className="flex items-center gap-3 border-b border-border/50 pb-4">
                                <Store className="text-pink" />
                                <h2 className="text-xl font-bold text-foreground tracking-wide">Shop & POS Configuration</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
                                <div className="space-y-4">
                                    <h3 className="text-sm font-bold text-muted uppercase tracking-widest border-l-2 border-cyan pl-3">General Details</h3>
                                    <div>
                                        <label className="text-xs font-medium text-muted mb-1 block">Shop Name (Prints on Invoice)</label>
                                        <input type="text" value={shopName} onChange={(e) => setShopName(e.target.value)} className="w-full bg-sidebar border border-border text-foreground p-3 rounded-lg focus:border-cyan outline-none transition-colors" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-medium text-muted mb-1 block">Support Contact Number</label>
                                        <input type="text" defaultValue="+91 9876543210" className="w-full bg-sidebar border border-border text-foreground p-3 rounded-lg focus:border-cyan outline-none transition-colors" />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-sm font-bold text-muted uppercase tracking-widest border-l-2 border-pink pl-3">Loyalty Program</h3>
                                    <div className="bg-sidebar border border-cyan/20 p-5 rounded-2xl relative overflow-hidden group">
                                        <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-cyan/10 blur-2xl rounded-full"></div>
                                        <label className="text-xs font-medium text-muted mb-2 block relative z-10">Spend required for 1 Loyalty Point (₹)</label>
                                        <div className="flex items-center gap-4 relative z-10">
                                            <input type="number" value={loyaltyRate} onChange={(e) => setLoyaltyRate(e.target.value)} className="w-32 bg-background border border-cyan/50 text-cyan font-bold text-xl p-3 rounded-lg focus:border-cyan outline-none transition-colors text-center shadow-[0_0_15px_rgba(0,242,254,0.1)]" />
                                            <span className="text-sm text-muted">e.g., ₹100 spend = 1 point</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Staff & Roles Tab */}
                    {activeTab === 'users' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-6 relative z-10 h-full flex flex-col">
                            <div className="flex items-center justify-between border-b border-border/50 pb-4">
                                <div className="flex items-center gap-3">
                                    <Users className="text-cyan" />
                                    <h2 className="text-xl font-bold text-foreground tracking-wide">Staff & Role Management</h2>
                                </div>
                                <button
                                    onClick={() => setShowAddUserModal(true)}
                                    className="text-xs bg-cyan/10 text-cyan hover:bg-cyan/20 px-4 py-2 rounded-lg font-bold transition-colors border border-cyan/20 flex items-center gap-2"
                                >
                                    <Plus size={14} /> ADD STAFF MEMBER
                                </button>
                            </div>

                            <div className="border border-border rounded-2xl overflow-hidden bg-sidebar flex-1 overflow-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-background/50 text-xs uppercase tracking-wider text-muted font-bold border-b border-border sticky top-0 z-10">
                                        <tr>
                                            <th className="p-4">Staff Member</th>
                                            <th className="p-4">Added On</th>
                                            <th className="p-4">Role</th>
                                            <th className="p-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {isLoadingUsers ? (
                                            <tr>
                                                <td colSpan={4} className="p-8 text-center text-muted">
                                                    <Loader className="animate-spin mx-auto mb-2 text-cyan" />
                                                    Loading users...
                                                </td>
                                            </tr>
                                        ) : usersList.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="p-8 text-center text-muted">No users found.</td>
                                            </tr>
                                        ) : (
                                            usersList.map((u) => (
                                                <tr key={u.id} className="hover:bg-white/5 transition-colors">
                                                    <td className="p-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs uppercase ${u.role === 'ADMIN' ? 'bg-cyan/20 text-cyan' : 'bg-pink/20 text-pink'}`}>
                                                                {u.email.substring(0, 2)}
                                                            </div>
                                                            <span className="font-semibold text-foreground">{u.email}</span>
                                                        </div>
                                                    </td>
                                                    <td className="p-4 text-sm text-muted">
                                                        {new Date(u.created_at).toLocaleDateString()}
                                                    </td>
                                                    <td className="p-4">
                                                        <span className={`text-xs px-2 py-1 rounded border font-bold tracking-wider ${u.role === 'ADMIN' ? 'bg-cyan/20 text-cyan border-cyan/30' : 'bg-sidebar text-muted border-border'}`}>
                                                            {u.role}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-right">
                                                        <button
                                                            onClick={() => handleRevokeUser(u.id, u.role)}
                                                            className="text-xs text-pink hover:text-pink/80 transition-colors flex items-center gap-1 ml-auto"
                                                        >
                                                            <Trash2 size={14} /> Revoke
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* API Integrations Tab */}
                    {activeTab === 'integrations' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-8 relative z-10">
                            <div className="flex items-center gap-3 border-b border-border/50 pb-4">
                                <Key className="text-green" />
                                <h2 className="text-xl font-bold text-foreground tracking-wide">API Keys & Integrations</h2>
                            </div>

                            <div className="max-w-2xl space-y-6">
                                {/* WhatsApp Business API */}
                                <div className="bg-sidebar p-6 rounded-2xl border border-yellow-500/30 relative group overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/5 blur-3xl rounded-full"></div>
                                    <div className="flex justify-between items-start mb-4 relative z-10">
                                        <div>
                                            <h3 className="font-bold text-green flex items-center gap-2 tracking-wide">
                                                <MessageSquare size={18} /> WhatsApp Business API
                                            </h3>
                                            <p className="text-xs text-muted mt-1">Connect your Meta Business App to send automated reminders.</p>
                                        </div>
                                        <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-[10px] font-bold rounded uppercase tracking-widest border border-yellow-500/30">Setup Required</span>
                                    </div>

                                    <div className="p-4 rounded-xl mb-4 relative z-10" style={{ background: 'rgba(234, 179, 8, 0.08)', border: '1px solid rgba(234,179,8,0.2)' }}>
                                        <p className="text-xs font-bold text-yellow-400 mb-2 uppercase tracking-wide">📋 How to Connect WhatsApp</p>
                                        <ol className="text-xs text-muted space-y-1 list-decimal list-inside">
                                            <li>Go to <span className="text-cyan">developers.facebook.com</span> and create a Meta App</li>
                                            <li>Enable WhatsApp Business API product</li>
                                            <li>Get your <strong className="text-foreground">Access Token</strong> and <strong className="text-foreground">Phone Number ID</strong></li>
                                            <li>Paste them below and update <code className="bg-sidebar px-1 rounded text-cyan">messaging.ts</code></li>
                                        </ol>
                                    </div>

                                    <div className="space-y-3 relative z-10">
                                        <div>
                                            <label className="text-xs text-muted mb-1 block">Access Token (from Meta Developer Portal)</label>
                                            <input type="password" placeholder="Paste your access token here..." className="w-full bg-background border border-border text-foreground p-3 rounded-lg focus:border-green outline-none text-sm font-mono" />
                                        </div>
                                        <div>
                                            <label className="text-xs text-muted mb-1 block">Phone Number ID</label>
                                            <input type="text" placeholder="e.g. 123456789012345" className="w-full bg-background border border-border text-foreground p-3 rounded-lg focus:border-green outline-none text-sm font-mono" />
                                        </div>
                                        <button className="bg-green/10 text-green border border-green/30 px-4 py-2 rounded-lg text-sm font-bold hover:bg-green/20 transition-colors">
                                            Save & Test Connection
                                        </button>
                                    </div>
                                </div>

                                {/* SMS Fallback */}
                                <div className="bg-sidebar p-6 rounded-2xl border border-border relative overflow-hidden">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-bold text-cyan flex items-center gap-2 tracking-wide">
                                                SMS Gateway (Fallback)
                                            </h3>
                                            <p className="text-xs text-muted mt-1">Use Twilio or MSG91 for SMS when WhatsApp is unavailable.</p>
                                        </div>
                                        <span className="px-2 py-1 bg-muted/10 text-muted text-[10px] font-bold rounded uppercase tracking-widest border border-muted/20">Not Connected</span>
                                    </div>
                                    <input type="text" placeholder="SMS API Key..." className="w-full bg-background border border-border text-foreground p-3 rounded-lg focus:border-cyan outline-none text-sm font-mono" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Add Staff Modal Overlay */}
                    {showAddUserModal && (
                        <div
                            className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
                            style={{ background: 'rgba(10,5,21,0.85)', backdropFilter: 'blur(6px)' }}
                            onClick={(e) => { if (e.target === e.currentTarget) setShowAddUserModal(false); }}
                        >
                            <div className="bg-card border border-border rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] w-full max-w-md p-6 relative animate-in zoom-in-95 duration-200">
                                <button
                                    onClick={() => setShowAddUserModal(false)}
                                    className="absolute top-4 right-4 text-muted hover:text-foreground transition-colors"
                                >
                                    <X size={20} />
                                </button>

                                <h2 className="text-xl font-bold text-cyan flex items-center gap-2 mb-6">
                                    <Users size={20} /> Add Staff Member
                                </h2>

                                <form onSubmit={handleAddUser} className="space-y-4">
                                    {userError && (
                                        <div className="p-3 bg-pink/10 border border-pink/30 text-pink text-sm rounded-xl font-medium text-center">
                                            {userError}
                                        </div>
                                    )}

                                    <div>
                                        <label className="text-xs font-bold text-muted uppercase tracking-wider block mb-1">Email / Login ID</label>
                                        <input
                                            type="email"
                                            required
                                            value={newEmail}
                                            onChange={(e) => setNewEmail(e.target.value)}
                                            placeholder="staff@shop.com"
                                            className="w-full bg-sidebar border border-border text-foreground p-3 rounded-xl focus:border-cyan focus:shadow-[0_0_10px_rgba(0,242,254,0.1)] outline-none transition-all"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-muted uppercase tracking-wider block mb-1">Password</label>
                                        <input
                                            type="password"
                                            required
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full bg-sidebar border border-border text-foreground p-3 rounded-xl focus:border-cyan focus:shadow-[0_0_10px_rgba(0,242,254,0.1)] outline-none transition-all"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-muted uppercase tracking-wider block mb-1">Role</label>
                                        <select
                                            value={newRole}
                                            onChange={(e) => setNewRole(e.target.value)}
                                            className="w-full bg-sidebar border border-border text-foreground p-3 rounded-xl focus:border-cyan focus:shadow-[0_0_10px_rgba(0,242,254,0.1)] outline-none transition-all appearance-none"
                                        >
                                            <option value="STAFF">STAFF (Billing Only)</option>
                                            <option value="ADMIN">ADMIN (Full Access)</option>
                                        </select>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isAddingUser}
                                        className="w-full mt-2 bg-cyan text-background py-3 rounded-xl font-bold hover:bg-cyan/90 transition-all shadow-[0_0_15px_rgba(0,242,254,0.3)] disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {isAddingUser ? <Loader className="animate-spin" size={18} /> : null}
                                        {isAddingUser ? 'CREATING...' : 'CREATE USER'}
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Decorative element for the settings container */}
                    <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-cyan/5 blur-3xl rounded-full pointer-events-none"></div>
                </div>
            </div>
        </div>
    );
}

export default function SettingsPage() {
    return (
        <Suspense fallback={<div className="flex h-full items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan" /></div>}>
            <SettingsPageInner />
        </Suspense>
    );
}

// Helper component for tabs
function TabButton({ active, icon, label, onClick }: { active: boolean, icon: React.ReactNode, label: string, onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all duration-300 font-medium text-sm text-left
                ${active
                    ? 'bg-cyan text-background shadow-[0_0_15px_rgba(0,242,254,0.4)] tracking-wide font-bold scale-[1.02]'
                    : 'text-muted hover:bg-white/5 hover:text-foreground'
                }`}
        >
            <span className={`${active ? 'text-background' : 'text-cyan'}`}>{icon}</span>
            {label}
        </button>
    );
}
