'use client';

import { useEffect, useState } from 'react';
import { Send, Clock, CheckCircle2, MessageSquare, Users, Smartphone, Mail, Plus, X, Loader } from 'lucide-react';

export default function CampaignsPage() {
    const [logs, setLogs] = useState<any[]>([]);
    const [triggering, setTriggering] = useState(false);

    // Create Campaign Modal State
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [campaignName, setCampaignName] = useState('');
    const [channel, setChannel] = useState('WHATSAPP');
    const [audience, setAudience] = useState('ALL');
    const [message, setMessage] = useState('Hi {{name}}, grab your exclusive Diaper deal today! You have {{loyalty_points}} points.');
    const [isCreating, setIsCreating] = useState(false);

    const fetchLogs = () => {
        fetch('/api/campaigns/logs').then(r => r.json()).then(d => {
            if (d.logs) setLogs(d.logs);
        });
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const triggerCron = async () => {
        setTriggering(true);
        await fetch('/api/cron/automations');
        setTimeout(() => {
            fetchLogs();
            setTriggering(false);
        }, 1000);
    };

    const handleCreateCampaign = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCreating(true);

        try {
            const res = await fetch('/api/campaigns/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: campaignName,
                    channel,
                    audience,
                    message
                })
            });

            const data = await res.json();

            if (data.success) {
                // Success - close modal and refresh
                setShowCreateModal(false);
                setCampaignName('');
                setMessage('Hi {{name}}, grab your exclusive Diaper deal today! You have {{loyalty_points}} points.');
                setChannel('WHATSAPP');
                setAudience('ALL');
                fetchLogs(); // Reload logs to show new broadcasts
            } else {
                alert(data.error || 'Failed to dispatch campaign');
            }
        } catch (error) {
            console.error('Campaign creation failed:', error);
            alert('A network error occurred.');
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-cyan drop-shadow-[0_0_8px_rgba(0,242,254,0.5)] tracking-tight">Campaigns & Automations</h1>
                    <p className="text-muted mt-1">Manage rules, create broadcasts, and view delivery logs.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-cyan text-background px-6 py-3 rounded-lg font-bold shadow-[0_0_15px_rgba(0,242,254,0.4)] hover:bg-cyan/90 hover:shadow-[0_0_25px_rgba(0,242,254,0.6)] transition-all tracking-wider uppercase flex items-center gap-2"
                    >
                        <Plus size={18} /> CREATE NEW CAMPAIGN
                    </button>
                    <button
                        onClick={triggerCron}
                        disabled={triggering}
                        className="text-white px-6 py-3 rounded-lg font-bold disabled:opacity-50 transition-all tracking-wider uppercase flex items-center gap-2"
                        style={{ background: 'linear-gradient(90deg, #9d50bb, #6e48aa)', boxShadow: '0 0 15px rgba(157,80,187,0.4)' }}
                    >
                        {triggering ? <Loader className="animate-spin" size={18} /> : <Clock size={18} />}
                        {triggering ? 'RUNNING...' : 'FORCE RUN CRON'}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <div className="bg-card p-6 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.5)] border border-border group hover:border-cyan/50 transition-colors">
                    <h3 className="font-bold text-foreground flex items-center gap-2">
                        <Clock className="text-cyan drop-shadow-[0_0_8px_rgba(0,242,254,0.5)] group-hover:animate-pulse" size={20} />
                        <span className="tracking-widest uppercase">Refill Reminders</span>
                    </h3>
                    <p className="text-sm text-muted mt-2">Triggers 25 days after last purchase.</p>
                    <div className="mt-4 flex items-center gap-2 text-sm font-bold text-green bg-green/10 border border-green/20 w-fit px-3 py-1 rounded-full uppercase tracking-widest shadow-[inset_0_0_8px_rgba(0,255,135,0.2)]">
                        <span className="w-2 h-2 rounded-full bg-green shadow-[0_0_5px_var(--color-green)]"></span> Active
                    </div>
                </div>
                <div className="bg-card p-6 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.5)] border border-border group hover:border-pink/50 transition-colors">
                    <h3 className="font-bold text-foreground flex items-center gap-2">
                        <Send className="text-pink drop-shadow-[0_0_8px_rgba(255,8,68,0.5)] group-hover:animate-pulse" size={20} />
                        <span className="tracking-widest uppercase">Inactive Trigger</span>
                    </h3>
                    <p className="text-sm text-muted mt-2">Triggers 60 days after last purchase.</p>
                    <div className="mt-4 flex items-center gap-2 text-sm font-bold text-green bg-green/10 border border-green/20 w-fit px-3 py-1 rounded-full uppercase tracking-widest shadow-[inset_0_0_8px_rgba(0,255,135,0.2)]">
                        <span className="w-2 h-2 rounded-full bg-green shadow-[0_0_5px_var(--color-green)]"></span> Active
                    </div>
                </div>
            </div>

            <div className="bg-card rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.5)] border border-border overflow-hidden">
                <div className="p-6 border-b border-border flex justify-between items-center bg-sidebar/50">
                    <h2 className="text-xl font-bold text-cyan drop-shadow-[0_0_8px_rgba(0,242,254,0.3)] tracking-wider uppercase">Recent Delivery Logs</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-sidebar text-muted text-xs font-bold uppercase tracking-wider border-b border-border">
                                <th className="p-4">Customer</th>
                                <th className="p-4">Campaign</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Sent At</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.length === 0 ? (
                                <tr><td colSpan={4} className="p-8 text-center text-muted font-mono">No logs found yet. Create a campaign to generate some!</td></tr>
                            ) : logs.map(l => (
                                <tr key={l.log_id} className="border-b border-border hover:bg-white/5 transition-colors">
                                    <td className="p-4 text-foreground font-medium">{l.customer?.name || l.customer?.mobile_number || 'Unknown'}</td>
                                    <td className="p-4 text-pink font-semibold tracking-wide drop-shadow-[0_0_8px_rgba(255,8,68,0.1)]">{l.campaign?.name || 'Broadcast'}</td>
                                    <td className="p-4">
                                        <span className={`inline-flex items-center gap-1 border px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                                            ${l.delivery_status === 'DELIVERED' ? 'bg-green/10 border-green/20 text-green' : 'bg-pink/10 border-pink/20 text-pink'}`}>
                                            <CheckCircle2 size={12} className={l.delivery_status === 'DELIVERED' ? "drop-shadow-[0_0_5px_var(--color-green)]" : ""} /> {l.delivery_status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-muted font-mono text-sm">{new Date(l.sent_at).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* CREATE CAMPAIGN MODAL OVERLAY */}
            {showCreateModal && (
                <div
                    className="fixed inset-0 z-[9999] overflow-y-auto"
                    style={{ background: 'rgba(10,5,21,0.85)', backdropFilter: 'blur(6px)' }}
                    onClick={(e) => { if (e.target === e.currentTarget) setShowCreateModal(false); }}
                >
                    <div className="flex min-h-full items-center justify-center p-4 py-8">
                        <div className="bg-card border border-border rounded-3xl shadow-[0_10px_60px_rgba(0,0,0,0.9)] w-full max-w-2xl relative" style={{ animation: 'modalIn 0.2s ease-out' }}>
                            {/* Modal Header */}
                            <div className="flex items-center justify-between p-6 md:p-8 border-b border-border">
                                <h2 className="text-xl font-bold text-cyan flex items-center gap-3 tracking-wide">
                                    <Send size={22} className="drop-shadow-[0_0_10px_rgba(0,242,254,0.5)]" /> CREATE BROADCAST CAMPAIGN
                                </h2>
                                <button
                                    onClick={() => setShowCreateModal(false)}
                                    className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-muted hover:text-foreground transition-all"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="p-6 md:p-8">
                            <form onSubmit={handleCreateCampaign} className="space-y-6">

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-muted uppercase tracking-wider block">Campaign Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={campaignName}
                                        onChange={(e) => setCampaignName(e.target.value)}
                                        placeholder="e.g. Diaper Mega Discount Weekend"
                                        className="w-full bg-sidebar border border-border text-foreground p-3.5 rounded-xl focus:border-cyan focus:shadow-[0_0_15px_rgba(0,242,254,0.1)] outline-none transition-all"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-muted uppercase tracking-wider block">Delivery Channel</label>
                                    <div className="grid grid-cols-3 gap-4">
                                        <label className={`cursor-pointer border p-4 rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${channel === 'WHATSAPP' ? 'bg-green/10 border-green text-green shadow-[0_0_15px_rgba(0,255,135,0.2)]' : 'bg-sidebar border-border text-muted hover:bg-white/5'}`}>
                                            <input type="radio" name="channel" value="WHATSAPP" checked={channel === 'WHATSAPP'} onChange={(e) => setChannel(e.target.value)} className="hidden" />
                                            <MessageSquare size={24} />
                                            <span className="font-bold tracking-wide text-sm">WhatsApp</span>
                                        </label>
                                        <label className={`cursor-pointer border p-4 rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${channel === 'SMS' ? 'bg-cyan/10 border-cyan text-cyan shadow-[0_0_15px_rgba(0,242,254,0.2)]' : 'bg-sidebar border-border text-muted hover:bg-white/5'}`}>
                                            <input type="radio" name="channel" value="SMS" checked={channel === 'SMS'} onChange={(e) => setChannel(e.target.value)} className="hidden" />
                                            <Smartphone size={24} />
                                            <span className="font-bold tracking-wide text-sm">SMS</span>
                                        </label>
                                        <label className={`cursor-pointer border p-4 rounded-xl flex flex-col items-center justify-center gap-2 transition-all ${channel === 'EMAIL' ? 'bg-pink/10 border-pink text-pink shadow-[0_0_15px_rgba(255,8,68,0.2)]' : 'bg-sidebar border-border text-muted hover:bg-white/5'}`}>
                                            <input type="radio" name="channel" value="EMAIL" checked={channel === 'EMAIL'} onChange={(e) => setChannel(e.target.value)} className="hidden" />
                                            <Mail size={24} />
                                            <span className="font-bold tracking-wide text-sm">Email</span>
                                        </label>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-muted uppercase tracking-wider block">Target Audience</label>
                                    <div className="relative">
                                        <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
                                        <select
                                            value={audience}
                                            onChange={(e) => setAudience(e.target.value)}
                                            className="w-full bg-sidebar border border-border text-foreground p-3.5 pl-12 rounded-xl focus:border-cyan focus:shadow-[0_0_15px_rgba(0,242,254,0.1)] outline-none transition-all appearance-none"
                                        >
                                            <option value="ALL">All Customers (Entire Database)</option>
                                            <option value="INACTIVE_30">Inactive (No purchases for 30+ days)</option>
                                            <option value="INACTIVE_60">Danger Zone (No purchases for 60+ days)</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-muted uppercase tracking-wider block">Message Template</label>
                                    <textarea
                                        required
                                        rows={4}
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        className="w-full bg-sidebar border border-border text-foreground p-3.5 rounded-xl focus:border-cyan focus:shadow-[0_0_15px_rgba(0,242,254,0.1)] outline-none transition-all text-sm leading-relaxed"
                                    ></textarea>
                                    <p className="text-xs text-muted mt-1 px-1">
                                        Variables you can use: <code className="text-cyan px-1 bg-cyan/10 rounded">{"{{ name }}"}</code> <code className="text-cyan px-1 bg-cyan/10 rounded">{"{{ loyalty_points }}"}</code> <code className="text-cyan px-1 bg-cyan/10 rounded">{"{{ baby_age }}"}</code>
                                    </p>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isCreating}
                                    className="w-full mt-4 bg-cyan text-background py-4 rounded-xl font-extrabold text-lg hover:bg-cyan/90 transition-all shadow-[0_0_20px_rgba(0,242,254,0.4)] disabled:opacity-50 flex items-center justify-center gap-3 tracking-widest uppercase"
                                >
                                    {isCreating ? <Loader className="animate-spin" size={20} /> : <Send size={20} />}
                                    {isCreating ? 'DISPATCHING CAMPAIGN...' : 'SEND BROADCAST NOW'}
                                </button>
                            </form>
                            </div>{/* end modal body */}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
