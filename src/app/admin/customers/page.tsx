'use client';

import { useEffect, useState } from 'react';
import { Users, Search, ShoppingCart, UserPlus, Baby, X, Phone, User, Loader, Calendar } from 'lucide-react';

export default function CustomersPage() {
    const [customers, setCustomers] = useState<any[]>([]);
    const [filtered, setFiltered] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    // Add Customer Modal
    const [showAddModal, setShowAddModal] = useState(false);
    const [addName, setAddName] = useState('');
    const [addMobile, setAddMobile] = useState('');
    const [addBabyAge, setAddBabyAge] = useState('');
    const [addLoading, setAddLoading] = useState(false);
    const [addError, setAddError] = useState('');

    const fetchCustomers = () => {
        setLoading(true);
        fetch('/api/customers')
            .then(r => r.json())
            .then(d => {
                const data = d.customers || [];
                setCustomers(data);
                setFiltered(data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    useEffect(() => {
        if (!search) {
            setFiltered(customers);
            return;
        }
        const lower = search.toLowerCase();
        setFiltered(customers.filter(c =>
            c.mobile_number.includes(lower) ||
            (c.name && c.name.toLowerCase().includes(lower))
        ));
    }, [search, customers]);

    const handleAddCustomer = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!addName.trim()) return setAddError('Name is required');
        if (addMobile.length < 10) return setAddError('Valid 10-digit mobile number is required');

        setAddError('');
        setAddLoading(true);
        try {
            const res = await fetch('/api/checkin/direct', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mobile: addMobile, name: addName, babyAge: addBabyAge })
            });
            const data = await res.json();
            if (data.success) {
                setShowAddModal(false);
                setAddName('');
                setAddMobile('');
                setAddBabyAge('');
                fetchCustomers(); // Refresh list
            } else {
                setAddError(data.error || 'Failed to add customer');
            }
        } catch {
            setAddError('Network error. Please try again.');
        } finally {
            setAddLoading(false);
        }
    };

    const getDaysSince = (date: string | null) => {
        if (!date) return null;
        const diff = Date.now() - new Date(date).getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        return days;
    };

    const getStatusColor = (days: number | null) => {
        if (days === null) return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
        if (days <= 20) return 'bg-green/10 text-green border-green/20';
        if (days <= 40) return 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20';
        return 'bg-pink/10 text-pink border-pink/20';
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-cyan drop-shadow-[0_0_8px_rgba(0,242,254,0.5)] tracking-tight uppercase">Customers</h1>
                    <p className="text-muted mt-1 uppercase tracking-widest text-sm">Manage your customer database</p>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted">
                            <Search size={16} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search mobile/name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-sidebar border border-border text-foreground text-sm rounded-lg py-2.5 pl-10 pr-4 focus:outline-none focus:border-cyan focus:ring-1 focus:ring-cyan transition-all"
                        />
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 bg-cyan text-background px-4 py-2.5 rounded-lg font-bold text-sm shadow-[0_0_15px_rgba(0,242,254,0.3)] hover:bg-cyan/90 transition-all whitespace-nowrap"
                    >
                        <UserPlus size={16} /> Add Customer
                    </button>
                </div>
            </div>

            <div className="bg-card rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.5)] border border-border overflow-hidden">
                <div className="p-6 border-b border-border flex justify-between items-center bg-sidebar/50">
                    <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                        <Users className="text-pink drop-shadow-[0_0_8px_rgba(255,8,68,0.5)]" size={24} />
                        <span className="tracking-widest uppercase">Customer List</span>
                        <span className="ml-2 bg-cyan/10 text-cyan text-xs font-mono px-2 py-0.5 rounded-full border border-cyan/20">
                            {filtered.length}
                        </span>
                    </h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-sidebar text-muted text-xs font-bold uppercase tracking-wider border-b border-border">
                                <th className="p-4 pl-6">Customer</th>
                                <th className="p-4">Contact</th>
                                <th className="p-4">Baby Age</th>
                                <th className="p-4">Loyalty Points</th>
                                <th className="p-4">Purchases</th>
                                <th className="p-4">Last Purchase</th>
                                <th className="p-4">Joined</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan mx-auto"></div>
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-12 text-center text-muted">
                                        <div className="flex flex-col items-center gap-4">
                                            <UserPlus size={32} className="opacity-50" />
                                            <div className="font-mono">{search ? `No customers found matching "${search}"` : 'No customers yet. Add one!'}</div>
                                        </div>
                                    </td>
                                </tr>
                            ) : filtered.map(c => {
                                const daysSince = getDaysSince(c.last_purchase_date);
                                return (
                                    <tr key={c.customer_id} className="border-b border-border hover:bg-white/5 transition-colors group">
                                        <td className="p-4 pl-6">
                                            <div className="font-bold text-foreground group-hover:text-cyan transition-colors">
                                                {c.name || 'Unnamed Customer'}
                                            </div>
                                        </td>
                                        <td className="p-4 text-muted font-mono text-sm">{c.mobile_number}</td>
                                        <td className="p-4">
                                            {c.baby_age ? (
                                                <span className="inline-flex items-center gap-1 bg-pink/10 border border-pink/20 text-pink px-2.5 py-1 rounded-full text-xs font-bold">
                                                    <Baby size={12} /> {c.baby_age}
                                                </span>
                                            ) : (
                                                <span className="text-muted text-xs">—</span>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <span className="inline-flex items-center gap-1 bg-green/10 border border-green/20 text-green px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide">
                                                {c.loyalty_points} <span className="text-[10px] opacity-70">PTS</span>
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2 text-muted">
                                                <ShoppingCart size={14} className="opacity-70" />
                                                <span className="font-mono">{c._count?.purchases || 0}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            {c.last_purchase_date ? (
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusColor(daysSince)}`}>
                                                    <Calendar size={11} />
                                                    {daysSince === 0 ? 'Today' : `${daysSince}d ago`}
                                                </span>
                                            ) : (
                                                <span className="text-muted text-xs">No purchase yet</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-muted font-mono text-sm">
                                            {new Date(c.created_at).toLocaleDateString()}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Customer Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                    <div className="bg-card border border-border rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] w-full max-w-md p-6 relative animate-in zoom-in-95 duration-200">
                        <button
                            onClick={() => { setShowAddModal(false); setAddError(''); }}
                            className="absolute top-4 right-4 text-muted hover:text-foreground transition-colors"
                        >
                            <X size={20} />
                        </button>

                        <h2 className="text-xl font-bold text-cyan flex items-center gap-2 mb-2">
                            <UserPlus size={20} /> Add New Customer
                        </h2>
                        <p className="text-sm text-muted mb-6">Manually register a customer into the CRM database.</p>

                        {addError && (
                            <div className="mb-4 p-3 bg-pink/10 border border-pink/30 text-pink text-sm rounded-xl text-center">
                                {addError}
                            </div>
                        )}

                        <form onSubmit={handleAddCustomer} className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-muted uppercase tracking-wider block mb-1.5">
                                    Customer Name *
                                </label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
                                    <input
                                        type="text"
                                        required
                                        value={addName}
                                        onChange={(e) => setAddName(e.target.value)}
                                        placeholder="Priya Sharma"
                                        className="w-full bg-sidebar border border-border text-foreground p-3 pl-11 rounded-xl focus:border-cyan focus:shadow-[0_0_10px_rgba(0,242,254,0.1)] outline-none transition-all"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-muted uppercase tracking-wider block mb-1.5">
                                    Mobile Number *
                                </label>
                                <div className="relative">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
                                    <input
                                        type="tel"
                                        required
                                        maxLength={10}
                                        value={addMobile}
                                        onChange={(e) => setAddMobile(e.target.value.replace(/\D/g, ''))}
                                        placeholder="9876543210"
                                        className="w-full bg-sidebar border border-border text-foreground p-3 pl-11 rounded-xl focus:border-cyan focus:shadow-[0_0_10px_rgba(0,242,254,0.1)] outline-none transition-all font-mono"
                                        inputMode="numeric"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-muted uppercase tracking-wider block mb-1.5">
                                    Baby's Age (Optional)
                                </label>
                                <div className="relative">
                                    <Baby className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
                                    <select
                                        value={addBabyAge}
                                        onChange={(e) => setAddBabyAge(e.target.value)}
                                        className="w-full bg-sidebar border border-border text-foreground p-3 pl-11 rounded-xl focus:border-cyan outline-none transition-all appearance-none"
                                    >
                                        <option value="">Select Age</option>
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
                                disabled={addLoading}
                                className="w-full mt-2 bg-cyan text-background py-3 rounded-xl font-bold hover:bg-cyan/90 transition-all shadow-[0_0_15px_rgba(0,242,254,0.3)] disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {addLoading ? <Loader className="animate-spin" size={18} /> : <UserPlus size={18} />}
                                {addLoading ? 'ADDING...' : 'ADD CUSTOMER'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
