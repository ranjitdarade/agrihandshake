import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useWallet } from '../context/WalletContext';
import { ArrowRightLeft, CircleDollarSign, Coins } from 'lucide-react';

const CurrencyConverter = () => {
    const { ethToInr } = useWallet();
    const [eth, setEth] = useState('1');
    const [inr, setInr] = useState('');

    useEffect(() => {
        if (ethToInr) {
            setInr((parseFloat(eth) * ethToInr).toFixed(2));
        }
    }, [eth, ethToInr]);

    const handleEthChange = (e) => {
        const val = e.target.value;
        setEth(val);
        if (val && !isNaN(val)) {
            setInr((parseFloat(val) * ethToInr).toFixed(2));
        } else {
            setInr('');
        }
    };

    const handleInrChange = (e) => {
        const val = e.target.value;
        setInr(val);
        if (val && !isNaN(val)) {
            setEth((parseFloat(val) / ethToInr).toFixed(6));
        } else {
            setEth('');
        }
    };

    return (
        <section className="py-24 bg-white dark:bg-gray-900 relative overflow-hidden">
            {/* Abstract Background Decor */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -ml-32 -mb-32"></div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-12"
                >
                    <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-amber-600 bg-clip-text text-transparent font-playfair mb-4">
                        Price Calculator
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">Convert between Ethereum and Indian Rupees instantly</p>
                </motion.div>

                <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-2xl p-8 sm:p-12 border border-gray-100 dark:border-gray-700 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-11 gap-8 items-center">
                        {/* ETH Input */}
                        <div className="md:col-span-5">
                            <label className="block text-sm font-bold text-gray-500 uppercase tracking-widest mb-3 ml-2">Ethereum (ETH)</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Coins className="h-6 w-6 text-emerald-500" />
                                </div>
                                <input
                                    type="number"
                                    value={eth}
                                    onChange={handleEthChange}
                                    className="block w-full pl-12 pr-4 py-5 bg-gray-50 dark:bg-gray-900 border-2 border-transparent focus:border-emerald-500 rounded-2xl text-2xl font-bold transition-all outline-none"
                                    placeholder="0.00"
                                />
                            </div>
                        </div>

                        {/* Switch Icon */}
                        <div className="md:col-span-1 flex justify-center pt-6">
                            <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-full shadow-lg">
                                <ArrowRightLeft className="h-6 w-6 text-gray-400" />
                            </div>
                        </div>

                        {/* INR Input */}
                        <div className="md:col-span-5">
                            <label className="block text-sm font-bold text-gray-500 uppercase tracking-widest mb-3 ml-2">Indian Rupee (INR)</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <span className="text-2xl font-bold text-amber-500">₹</span>
                                </div>
                                <input
                                    type="number"
                                    value={inr}
                                    onChange={handleInrChange}
                                    className="block w-full pl-12 pr-4 py-5 bg-gray-50 dark:bg-gray-900 border-2 border-transparent focus:border-amber-500 rounded-2xl text-2xl font-bold transition-all outline-none"
                                    placeholder="0.00"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 p-6 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-800/30">
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                                    <CircleDollarSign className="w-5 h-5 text-emerald-600" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Current Market Rate</p>
                                    <p className="text-lg font-black text-gray-800 dark:text-white">1 ETH = ₹{ethToInr?.toLocaleString('en-IN')}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Live from CoinGecko</p>
                                <p className="text-emerald-600 font-bold flex items-center gap-1">
                                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span> Connected
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CurrencyConverter;
