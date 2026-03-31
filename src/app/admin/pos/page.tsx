'use client';

import { useState, useEffect } from 'react';
import { Search, Plus, ShoppingCart, User, Check, Loader } from 'lucide-react';

export default function POSPage() {
    const [mobileQuery, setMobileQuery] = useState('');
    const [customers, setCustomers] = useState<any[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
    const [isNewCustomer, setIsNewCustomer] = useState(false);
    const [newCustomerName, setNewCustomerName] = useState('');

    const [products, setProducts] = useState<any[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
    const [quantity, setQuantity] = useState(1);

    const [loading, setLoading] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetch('/api/products').then(r => r.json()).then(d => {
            if (d.products) setProducts(d.products);
        });
    }, []);

    useEffect(() => {
        if (mobileQuery.length > 3 && !selectedCustomer && !isNewCustomer) {
            setLoading(true);
            const timer = setTimeout(() => {
                fetch(`/api/customers/search?q=${mobileQuery}`)
                    .then(r => r.json())
                    .then(d => setCustomers(d.customers || []))
                    .finally(() => setLoading(false));
            }, 500);
            return () => clearTimeout(timer);
        } else {
            setCustomers([]);
        }
    }, [mobileQuery, selectedCustomer, isNewCustomer]);

    const totalAmount = (selectedProduct?.price || 0) * quantity;

    const handleCheckout = async () => {
        if (!selectedProduct) return setMessage('Please select a product');
        if (!selectedCustomer && !isNewCustomer) return setMessage('Please select or add customer');
        if (isNewCustomer && mobileQuery.length < 10) return setMessage('Valid mobile required for new cust');

        setProcessing(true);
        setMessage('');

        try {
            const payload = {
                customerId: selectedCustomer?.customer_id,
                newCustomerMobile: isNewCustomer ? mobileQuery : undefined,
                newCustomerName: isNewCustomer ? newCustomerName : undefined,
                productId: selectedProduct.product_id,
                quantity,
                totalAmount
            };

            const res = await fetch('/api/purchases', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.success) {
                setMessage('Purchase successful! 🎉 Points added.');
                // Reset
                setTimeout(() => {
                    setSelectedCustomer(null);
                    setIsNewCustomer(false);
                    setMobileQuery('');
                    setSelectedProduct(null);
                    setQuantity(1);
                    setMessage('');
                }, 3000);
            } else {
                setMessage(data.error);
            }
        } catch {
            setMessage('Network error');
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Left Panel: Customer & Cart */}
            <div className="lg:col-span-2 space-y-6">
                <div className="bg-card p-6 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.5)] border border-border">
                    <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-foreground">
                        <User className="text-cyan drop-shadow-[0_0_8px_rgba(0,242,254,0.5)]" /> Customer Details
                    </h2>

                    <div className="space-y-4">
                        {!selectedCustomer && !isNewCustomer ? (
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <Search className="text-muted" size={18} />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search mobile number..."
                                    className="pl-10 w-full p-3 bg-sidebar border border-border text-foreground rounded-lg focus:ring-1 focus:ring-cyan focus:border-cyan outline-none transition-all placeholder:text-muted"
                                    value={mobileQuery}
                                    onChange={(e) => setMobileQuery(e.target.value)}
                                />
                                {loading && <Loader className="absolute right-3 top-3 animate-spin text-cyan" size={18} />}

                                {customers.length > 0 && (
                                    <div className="absolute top-14 w-full bg-sidebar border border-border rounded-lg shadow-lg z-10 overflow-hidden">
                                        {customers.map(c => (
                                            <button
                                                key={c.customer_id}
                                                onClick={() => { setSelectedCustomer(c); setMobileQuery(c.mobile_number); }}
                                                className="w-full text-left p-3 hover:bg-white/5 border-b border-border last:border-0 flex justify-between items-center transition-colors"
                                            >
                                                <div>
                                                    <p className="font-semibold text-foreground">{c.name || 'Unknown'}</p>
                                                    <p className="text-sm text-muted">{c.mobile_number}</p>
                                                </div>
                                                <div className="text-xs bg-cyan/10 text-cyan border border-cyan/20 px-2 py-1 rounded-full">
                                                    {c.loyalty_points} Pts
                                                </div>
                                            </button>
                                        ))}
                                        <button
                                            onClick={() => { setIsNewCustomer(true); setCustomers([]); }}
                                            className="w-full text-left p-3 bg-cyan/5 hover:bg-cyan/10 text-cyan font-medium flex items-center gap-2 transition-colors border-t border-border"
                                        >
                                            <Plus size={16} /> Register as New Customer
                                        </button>
                                    </div>
                                )}
                                {mobileQuery.length > 4 && customers.length === 0 && !loading && (
                                    <div className="absolute top-14 w-full bg-sidebar border border-border rounded-lg shadow-lg z-10 p-3 text-center">
                                        <p className="text-muted mb-2">No customer found</p>
                                        <button
                                            onClick={() => setIsNewCustomer(true)}
                                            className="bg-cyan text-background px-4 py-2 rounded-lg text-sm font-semibold hover:bg-cyan/80 transition-colors shadow-[0_0_8px_rgba(0,242,254,0.3)]"
                                        >
                                            Register New Customer
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : selectedCustomer ? (
                            <div className="p-4 bg-cyan/5 border border-cyan/20 rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-bold text-cyan drop-shadow-[0_0_8px_rgba(0,242,254,0.2)]">{selectedCustomer.name || 'No Name'}</p>
                                    <p className="text-muted">{selectedCustomer.mobile_number}</p>
                                    <p className="text-sm text-cyan/70 mt-1">Loyalty Points: {selectedCustomer.loyalty_points}</p>
                                </div>
                                <button onClick={() => { setSelectedCustomer(null); setMobileQuery(''); }} className="text-pink text-sm underline hover:text-pink/80 transition-colors cursor-pointer">Change</button>
                            </div>
                        ) : (
                            <div className="p-4 bg-sidebar border border-border rounded-lg space-y-4">
                                <div className="flex justify-between items-center mb-2">
                                    <p className="font-semibold text-foreground">New Customer Registration</p>
                                    <button onClick={() => { setIsNewCustomer(false); }} className="text-pink text-sm underline hover:text-pink/80 transition-colors cursor-pointer">Cancel</button>
                                </div>
                                <div>
                                    <label className="text-sm text-muted">Mobile</label>
                                    <input type="text" value={mobileQuery} onChange={e => setMobileQuery(e.target.value)} className="w-full p-2 bg-background border border-border text-foreground rounded focus:ring-1 focus:ring-cyan focus:border-cyan outline-none mt-1 transition-all" placeholder="Mobile" />
                                </div>
                                <div>
                                    <label className="text-sm text-muted">Name (Optional)</label>
                                    <input type="text" value={newCustomerName} onChange={e => setNewCustomerName(e.target.value)} className="w-full p-2 bg-background border border-border text-foreground rounded focus:ring-1 focus:ring-cyan focus:border-cyan outline-none mt-1 transition-all" placeholder="Name" />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-card p-6 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.5)] border border-border">
                    <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-foreground">
                        <ShoppingCart className="text-pink drop-shadow-[0_0_8px_rgba(255,8,68,0.5)]" /> Products
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {products.map(p => (
                            <button
                                key={p.product_id}
                                onClick={() => setSelectedProduct(p)}
                                className={`p-4 border rounded-xl text-left transition-all relative overflow-hidden group ${selectedProduct?.product_id === p.product_id ? 'border-cyan bg-cyan/5 shadow-[0_0_15px_rgba(0,242,254,0.1)]' : 'border-border hover:border-cyan/50 bg-sidebar/50'}`}
                            >
                                <p className="font-medium text-foreground line-clamp-2 min-h-12 relative z-10">{p.name}</p>
                                <p className="text-cyan font-bold mt-2 relative z-10 text-lg">₹{p.price}</p>
                                <p className="text-xs text-muted mt-1 relative z-10">Stock: <span className="text-pink font-semibold">{p.stock_quantity}</span></p>
                                {selectedProduct?.product_id === p.product_id && (
                                    <div className="absolute -right-4 -bottom-4 w-16 h-16 bg-cyan/20 blur-xl rounded-full pointer-events-none"></div>
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Panel: Checkout */}
            <div className="bg-card rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.5)] border border-border p-6 flex flex-col text-foreground h-fit sticky top-6">
                <h2 className="text-xl font-bold mb-6 border-b border-border pb-4 text-cyan drop-shadow-[0_0_8px_rgba(0,242,254,0.3)]">Checkout Summary</h2>

                {selectedProduct ? (
                    <div className="space-y-6 flex-1">
                        <div>
                            <p className="text-muted text-sm uppercase tracking-wider mb-1">Product</p>
                            <p className="font-semibold text-lg">{selectedProduct.name}</p>
                        </div>
                        <div className="flex justify-between items-center">
                            <p className="text-muted text-sm uppercase tracking-wider">Price unit</p>
                            <p className="text-lg">₹{selectedProduct.price}</p>
                        </div>
                        <div className="flex justify-between items-center border-b border-border pb-6">
                            <p className="text-muted text-sm uppercase tracking-wider">Quantity</p>
                            <div className="flex items-center gap-4 bg-sidebar border border-border rounded-lg px-2 py-1">
                                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-1 text-xl hover:text-pink transition-colors cursor-pointer">-</button>
                                <span className="font-bold text-lg w-4 text-center">{quantity}</span>
                                <button onClick={() => setQuantity(quantity + 1)} className="px-3 py-1 text-xl hover:text-cyan transition-colors cursor-pointer">+</button>
                            </div>
                        </div>
                        <div className="flex justify-between items-center pt-2 text-2xl">
                            <p className="font-bold tracking-wider">TOTAL</p>
                            <p className="font-black text-cyan drop-shadow-[0_0_8px_rgba(0,242,254,0.5)]">₹{totalAmount}</p>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-muted py-12 gap-4">
                        <div className="w-16 h-16 rounded-full border border-dashed border-border flex items-center justify-center">
                            <ShoppingCart className="text-muted opacity-50" size={24} />
                        </div>
                        <p className="text-sm">Select a product to view summary</p>
                    </div>
                )}

                {message && (
                    <div className={`mt-6 p-4 rounded-xl text-sm text-center font-medium border ${message.includes('error') || message.includes('required') ? 'bg-pink/10 text-pink border-pink/30' : 'bg-green/10 text-green border-green/30'} `}>
                        {message}
                    </div>
                )}

                <button
                    onClick={handleCheckout}
                    disabled={processing || !selectedProduct}
                    className="w-full mt-8 bg-cyan text-background py-4 rounded-xl font-bold text-lg hover:bg-cyan/90 disabled:opacity-50 disabled:hover:bg-cyan shadow-[0_0_15px_rgba(0,242,254,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                >
                    {processing ? <Loader className="animate-spin" /> : <Check />} COMPLETE PURCHASE
                </button>
            </div>

        </div>
    );
}
