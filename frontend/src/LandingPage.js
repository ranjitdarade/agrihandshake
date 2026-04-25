import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    ShieldCheckIcon,
    CameraIcon,
    ClockIcon,
    GlobeAltIcon,
    CurrencyDollarIcon,
    CheckCircleIcon,
    LockClosedIcon
} from '@heroicons/react/24/outline';
import { 
    Sprout, 
    ShoppingBag, 
    CheckCircle2, 
    CircleDollarSign, 
    Camera, 
    Rocket, 
    Handshake, 
    Tractor, 
    Scale, 
    Sun, 
    Moon,
    Wheat,
    Leaf,
    Grape,
    Globe,
    Mail,
    Phone,
    MapPin,
    Target,
    Users,
    MessageSquare,
    Send
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';


import { useWallet } from './context/WalletContext';
import Footer from './Footer';
import Navbar from './Navbar';
import CurrencyConverter from './components/CurrencyConverter';
import { ethers } from 'ethers';

const CONTRACT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
const CONTRACT_ABI = ["function setArbitrator(address)"];

const LandingPage = () => {

    const navigate = useNavigate();
    const [stats, setStats] = useState({ farmers: 0, listings: 0, traded: 0 });
    const [activeStep, setActiveStep] = useState(0);
    const { account, signer, loading, ethToInr, formatInr, connectWallet, disconnectWallet, isDarkMode, toggleDarkMode } = useWallet();

    // Animate stats on mount
    useEffect(() => {
        const animateStats = () => {
            let farmerCount = 0;
            let listingCount = 0;
            let tradedCount = 0;

            const interval = setInterval(() => {
                if (farmerCount < 50) farmerCount += 2;
                if (listingCount < 200) listingCount += 8;
                if (tradedCount < 10000) tradedCount += 400;

                setStats({ farmers: farmerCount, listings: listingCount, traded: tradedCount });

                if (farmerCount >= 50 && listingCount >= 200 && tradedCount >= 10000) {
                    clearInterval(interval);
                }
            }, 30);
        };

        animateStats();
    }, []);

    // Auto-cycle through workflow steps
    useEffect(() => {
        const interval = setInterval(() => {
            setActiveStep((prev) => (prev + 1) % 7);
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    const workflowSteps = [
        { icon: <Sprout className="w-12 h-12 text-emerald-500" />, title: 'Farmer creates listing', description: 'List your crops with details' },
        { icon: <ShoppingBag className="w-12 h-12 text-amber-500" />, title: 'Buyer makes offer', description: 'Browse and make offers' },
        { icon: <CheckCircle2 className="w-12 h-12 text-emerald-600" />, title: 'Farmer accepts offer', description: 'Accept the best deal' },
        { icon: <CircleDollarSign className="w-12 h-12 text-amber-600" />, title: 'Buyer deposits to escrow', description: 'Funds locked safely' },
        { icon: <Camera className="w-12 h-12 text-purple-500" />, title: 'Farmer uploads delivery proof', description: 'IPFS-backed verification' },
        { icon: <CheckCircle2 className="w-12 h-12 text-emerald-500" />, title: 'Buyer confirms delivery', description: 'Verify and approve' },
        { icon: <Rocket className="w-12 h-12 text-purple-600" />, title: 'Payment auto-releases', description: 'Instant settlement in 3 days' }
    ];

    const features = [
        { icon: LockClosedIcon, title: 'Smart Escrow', description: 'Blockchain-secured payments' },
        { icon: CameraIcon, title: 'Delivery Proof (IPFS)', description: 'Immutable proof storage' },
        { icon: ClockIcon, title: '3-Day Auto Release', description: 'Automatic payment settlement' },
        { icon: GlobeAltIcon, title: 'Global Farmers', description: 'Connect worldwide' },
        { icon: CurrencyDollarIcon, title: 'Zero Middlemen Fees', description: 'Direct peer-to-peer' },
        { icon: ShieldCheckIcon, title: 'Web3 Wallet Connect', description: 'MetaMask integration' }
    ];

    const farmerBenefits = [
        'Instant payments after delivery',
        'No payment disputes ever',
        'Global buyer network',
        'Delivery proof protection'
    ];

    const buyerBenefits = [
        'Money safe in escrow',
        'Proof before payment',
        'Auto-release protection',
        'Verified farmers only'
    ];

    return (
        <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gradient-to-br from-emerald-50 via-amber-50 to-purple-50'} transition-colors duration-500`}>
            <Navbar />

            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
                {/* Animated Background */}
                <div className="absolute inset-0 overflow-hidden">
                    <motion.div
                        animate={{
                            background: [
                                'linear-gradient(135deg, #10B981 0%, #F59E0B 50%, #8B5CF6 100%)',
                                'linear-gradient(135deg, #F59E0B 0%, #8B5CF6 50%, #10B981 100%)',
                                'linear-gradient(135deg, #8B5CF6 0%, #10B981 50%, #F59E0B 100%)',
                                'linear-gradient(135deg, #10B981 0%, #F59E0B 50%, #8B5CF6 100%)'
                            ]
                        }}
                        transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                        className="absolute inset-0 opacity-20"
                    />

                    {/* Floating Crops */}
                    {[...Array(6)].map((_, i) => (
                        <motion.div
                            key={i}
                            animate={{
                                y: [0, -30, 0],
                                rotate: [0, 10, -10, 0],
                                x: [0, 20, -20, 0]
                            }}
                            transition={{
                                duration: 4 + i,
                                repeat: Infinity,
                                ease: 'easeInOut',
                                delay: i * 0.5
                            }}
                            className="absolute text-6xl opacity-30"
                            style={{
                                left: `${15 + i * 15}%`,
                                top: `${20 + (i % 3) * 20}%`
                            }}
                        >
                            {[
                                <Wheat className="w-16 h-16 text-amber-500" />,
                                <Sprout className="w-16 h-16 text-emerald-500" />,
                                <Leaf className="w-16 h-16 text-green-500" />,
                                <Grape className="w-16 h-16 text-purple-500" />,
                                <Sprout className="w-16 h-16 text-lime-500" />,
                                <Leaf className="w-16 h-16 text-emerald-400" />
                            ][i]}
                        </motion.div>
                    ))}
                </div>

                {/* Hero Content */}
                <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="text-5xl sm:text-6xl lg:text-8xl font-bold mb-6 font-playfair"
                    >
                        <span className="bg-gradient-to-r from-emerald-600 via-amber-600 to-purple-600 bg-clip-text text-transparent">
                            AgriHandshake
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 dark:text-white mb-4"
                    >
                        Trustless Farm-to-Table Trading
                    </motion.p>

                    <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                        className="text-lg sm:text-xl lg:text-2xl text-gray-600 dark:text-gray-300 mb-12 font-light font-inter"
                    >
                        Smart escrow • Delivery proof • Auto-release payments • Zero middlemen
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.6 }}
                        className="flex flex-col sm:flex-row gap-6 justify-center mb-8"
                    >
                        <motion.button
                            whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(16, 185, 129, 0.4)' }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/create')}
                            className="px-10 py-5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-xl font-bold rounded-2xl shadow-2xl hover:shadow-emerald-500/50 transition-all"
                        >
                            <div className="flex items-center space-x-3">
                                <Tractor className="w-8 h-8" />
                                <span>Start as Farmer</span>
                            </div>
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(245, 158, 11, 0.4)' }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigate('/listings')}
                            className="px-10 py-5 bg-gradient-to-r from-amber-500 to-amber-600 text-white text-xl font-bold rounded-2xl shadow-2xl hover:shadow-amber-500/50 transition-all"
                        >
                            <div className="flex items-center space-x-3">
                                <ShoppingBag className="w-8 h-8" />
                                <span>Start as Buyer</span>
                            </div>
                        </motion.button>
                    </motion.div>

                    {/* Arbitrator Portal CTA */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.7 }}
                        className="flex justify-center mb-12"
                    >
                        <motion.button
                            whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(31, 41, 55, 0.3)' }}
                            whileTap={{ scale: 0.95 }}
                            onClick={async () => {
                                try {
                                    // 1. Force account selection modal
                                    await connectWallet(true);

                                    // 2. We need to handle the case where the context hasn't updated immediately
                                    // But since we await connectWallet, we can try to get the provider again
                                    const provider = new ethers.BrowserProvider(window.ethereum);
                                    const signer = await provider.getSigner();
                                    const addr = await signer.getAddress();

                                    // 3. Claim the Arbitrator role on-chain for this specific account
                                    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
                                    const tx = await contract.setArbitrator(addr);
                                    await tx.wait();

                                    navigate('/history');
                                } catch (err) {
                                    console.error("Arbitrator claim failed", err);
                                    alert("Could not claim Arbitrator role: " + err.message);
                                }
                            }}
                            className="px-8 py-3 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-sm font-black rounded-xl shadow-xl flex items-center space-x-2 border-2 border-amber-500/30 hover:border-amber-500 transition-all"
                        >
                            <Scale className="w-5 h-5 text-amber-500" />
                            <span>ARBITRATOR PORTAL</span>
                        </motion.button>
                    </motion.div>

                    {/* Live Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.8 }}
                        className="flex flex-wrap justify-center gap-8 text-center"
                    >
                        <motion.div
                            animate={{ scale: [1, 1.05, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg rounded-2xl px-8 py-4 shadow-xl"
                        >
                            <div className="text-3xl font-bold text-emerald-600">{stats.farmers}+</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Farmers</div>
                        </motion.div>

                        <motion.div
                            animate={{ scale: [1, 1.05, 1] }}
                            transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
                            className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg rounded-2xl px-8 py-4 shadow-xl"
                        >
                            <div className="text-3xl font-bold text-amber-600">{stats.listings}+</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Listings</div>
                        </motion.div>

                        <motion.div
                            animate={{ scale: [1, 1.05, 1] }}
                            transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}
                            className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg rounded-2xl px-8 py-4 shadow-xl"
                        >
                            <div className="text-3xl font-bold text-purple-600">₹{(stats.traded * ethToInr / 10000000).toFixed(1)}Cr+</div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">Total Volume</div>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* Currency Converter Feature */}
            <CurrencyConverter />

            {/* 7-Step Workflow Timeline */}
            <section className="py-24 bg-white dark:bg-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 bg-gradient-to-r from-emerald-600 to-amber-600 bg-clip-text text-transparent font-playfair">
                            How It Works
                        </h2>
                        <p className="text-xl text-gray-600 dark:text-gray-400">Your crops, secured in 7 simple steps</p>
                    </motion.div>

                    {/* Desktop Timeline */}
                    <div className="hidden lg:block">
                        <div className="relative">
                            {/* Timeline Line */}
                            <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-amber-500 to-purple-500 transform -translate-y-1/2" />

                            <div className="grid grid-cols-7 gap-4">
                                {workflowSteps.map((step, index) => (
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, y: 50 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1 }}
                                        whileHover={{ scale: 1.05, y: -10 }}
                                        className={`relative cursor-pointer ${activeStep === index ? 'z-10' : ''}`}
                                    >
                                        <div className={`bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border-4 transition-all ${activeStep === index
                                            ? 'border-emerald-500 shadow-2xl shadow-emerald-500/50'
                                            : 'border-gray-200 dark:border-gray-700'
                                            }`}>
                                            <div className="flex justify-center mb-4">{step.icon}</div>
                                            <div className="text-center">
                                                <div className="text-sm font-bold text-emerald-600 mb-2">Step {index + 1}</div>
                                                <div className="text-sm font-semibold text-gray-800 dark:text-white mb-2">{step.title}</div>
                                                <div className="text-xs text-gray-600 dark:text-gray-400">{step.description}</div>
                                            </div>
                                        </div>

                                        {/* Step Indicator */}
                                        <motion.div
                                            animate={activeStep === index ? { scale: [1, 1.2, 1] } : {}}
                                            transition={{ duration: 0.5 }}
                                            className={`absolute -bottom-8 left-1/2 transform -translate-x-1/2 w-4 h-4 rounded-full ${activeStep === index ? 'bg-emerald-500' : 'bg-gray-300'
                                                }`}
                                        />
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Mobile Timeline */}
                    <div className="lg:hidden space-y-6">
                        {workflowSteps.map((step, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, x: -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className={`bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border-l-8 ${activeStep === index ? 'border-emerald-500' : 'border-gray-300'
                                    }`}
                            >
                                <div className="flex items-start space-x-4">
                                    <div className="mt-1">{step.icon}</div>
                                    <div className="flex-1">
                                        <div className="text-sm font-bold text-emerald-600 mb-1">Step {index + 1}</div>
                                        <div className="text-lg font-semibold text-gray-800 dark:text-white mb-2">{step.title}</div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">{step.description}</div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-24 bg-gradient-to-br from-emerald-50 via-amber-50 to-purple-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 bg-gradient-to-r from-emerald-600 to-amber-600 bg-clip-text text-transparent font-playfair">
                            Powerful Features
                        </h2>
                        <p className="text-xl text-gray-600 dark:text-gray-400">Built for trust, security, and efficiency</p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ scale: 1.05, y: -10 }}
                                className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all cursor-pointer border border-gray-200 dark:border-gray-700"
                            >
                                <div className="bg-gradient-to-br from-emerald-500 to-amber-500 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
                                    <feature.icon className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-3">{feature.title}</h3>
                                <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Trust Section */}
            <section className="py-24 bg-white dark:bg-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4 bg-gradient-to-r from-emerald-600 to-amber-600 bg-clip-text text-transparent font-playfair">
                            Built for Everyone
                        </h2>
                        <p className="text-xl text-gray-600 dark:text-gray-400">Benefits for farmers and buyers</p>
                    </motion.div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Farmer Benefits */}
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-3xl p-10 shadow-2xl text-white"
                        >
                            <Tractor className="w-16 h-16 mb-6 opacity-80" />
                            <h3 className="text-3xl font-bold mb-8 font-playfair">Farmer Benefits</h3>
                            <ul className="space-y-4">
                                {farmerBenefits.map((benefit, index) => (
                                    <motion.li
                                        key={index}
                                        initial={{ opacity: 0, x: -20 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1 }}
                                        className="flex items-start space-x-3"
                                    >
                                        <CheckCircleIcon className="w-6 h-6 flex-shrink-0 mt-1" />
                                        <span className="text-lg">{benefit}</span>
                                    </motion.li>
                                ))}
                            </ul>
                        </motion.div>

                        {/* Buyer Benefits */}
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-3xl p-10 shadow-2xl text-white"
                        >
                            <ShoppingBag className="w-16 h-16 mb-6 opacity-80" />
                            <h3 className="text-3xl font-bold mb-8 font-playfair">Buyer Benefits</h3>
                            <ul className="space-y-4">
                                {buyerBenefits.map((benefit, index) => (
                                    <motion.li
                                        key={index}
                                        initial={{ opacity: 0, x: 20 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: index * 0.1 }}
                                        className="flex items-start space-x-3"
                                    >
                                        <CheckCircleIcon className="w-6 h-6 flex-shrink-0 mt-1" />
                                        <span className="text-lg">{benefit}</span>
                                    </motion.li>
                                ))}
                            </ul>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            {/* About Us Section */}
            <section id="about" className="py-24 bg-white dark:bg-gray-900 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <div className="inline-flex items-center space-x-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 px-4 py-2 rounded-full text-sm font-bold mb-6">
                                <Target className="w-4 h-4" />
                                <span>Our Mission</span>
                            </div>
                            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-8 font-playfair leading-tight">
                                Empowering Farmers through <span className="text-emerald-600">Blockchain Technology</span>
                            </h2>
                            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
                                AgriHandshake was founded on the belief that farmers deserve the full value of their hard work. By eliminating predatory middlemen and complex payment delays, we've created a ecosystem where trust is guaranteed by code, not by handshakes alone.
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                                <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                                    <Users className="w-8 h-8 text-amber-500 mb-4" />
                                    <h4 className="font-bold text-gray-900 dark:text-white mb-2">Community First</h4>
                                    <p className="text-sm text-gray-500">Built by a global team of agronomists and blockchain engineers.</p>
                                </div>
                                <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
                                    <Globe className="w-8 h-8 text-emerald-500 mb-4" />
                                    <h4 className="font-bold text-gray-900 dark:text-white mb-2">Global Impact</h4>
                                    <p className="text-sm text-gray-500">Operating across 12 countries with 50,000+ verified farmers.</p>
                                </div>
                            </div>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="relative"
                        >
                            <div className="aspect-square bg-gradient-to-br from-emerald-100 to-amber-100 dark:from-emerald-900/20 dark:to-amber-900/20 rounded-[3rem] rotate-3 absolute inset-0" />
                            <div className="relative bg-white dark:bg-gray-800 p-8 rounded-[3rem] shadow-2xl border border-gray-100 dark:border-gray-700">
                                <img 
                                    src="https://images.unsplash.com/photo-1595009552535-be753447727e?auto=format&fit=crop&q=80&w=800" 
                                    alt="Sustainable Farming" 
                                    className="rounded-2xl mb-8 shadow-lg"
                                />
                                <div className="flex items-center space-x-4">
                                    <div className="flex -space-x-4">
                                        {[1,2,3,4].map(i => (
                                            <img key={i} src={`https://i.pravatar.cc/100?u=${i}`} className="w-12 h-12 rounded-full border-4 border-white dark:border-gray-800" alt="Team member" />
                                        ))}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900 dark:text-white">Join 5,000+ Buyers</p>
                                        <p className="text-sm text-gray-500">Trusted by top supply chains</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Contact Section */}
            <section id="contact" className="py-24 bg-gray-50 dark:bg-gray-800/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-4 font-playfair">Get in Touch</h2>
                        <p className="text-xl text-gray-600 dark:text-gray-400 font-light">Have questions? Our support team is here to help.</p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Contact Info */}
                        <div className="space-y-6">
                            <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800">
                                <div className="flex items-center space-x-4 mb-6">
                                    <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl">
                                        <Mail className="w-6 h-6 text-emerald-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email Us</p>
                                        <p className="font-bold text-gray-900 dark:text-white">support@agrihandshake.com</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4 mb-6">
                                    <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-2xl">
                                        <Phone className="w-6 h-6 text-amber-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Call Us</p>
                                        <p className="font-bold text-gray-900 dark:text-white">+91 98765 43210</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-4">
                                    <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-2xl">
                                        <MapPin className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Our Office</p>
                                        <p className="font-bold text-gray-900 dark:text-white">Cyber City, Pune, India</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Contact Form */}
                        <div className="lg:col-span-2">
                            <div className="bg-white dark:bg-gray-900 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800">
                                <form className="space-y-6">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Full Name</label>
                                            <input type="text" placeholder="John Doe" className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-emerald-500 outline-none transition-all" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Email Address</label>
                                            <input type="email" placeholder="john@example.com" className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-emerald-500 outline-none transition-all" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Message</label>
                                        <textarea rows="4" placeholder="How can we help you?" className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-emerald-500 outline-none transition-all"></textarea>
                                    </div>
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="w-full py-4 bg-emerald-600 text-white font-bold rounded-xl shadow-lg flex items-center justify-center space-x-2"
                                    >
                                        <Send className="w-5 h-5" />
                                        <span>Send Message</span>
                                    </motion.button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-24 bg-gradient-to-r from-emerald-600 via-amber-600 to-purple-600">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 font-playfair">
                            Ready to Transform Agriculture?
                        </h2>
                        <p className="text-xl text-white/90 mb-12">
                            Join the future of trustless farm-to-table trading today
                        </p>
                        <div className="flex flex-col sm:flex-row gap-6 justify-center">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/create')}
                                className="px-10 py-5 bg-white text-emerald-600 text-xl font-bold rounded-2xl shadow-2xl hover:shadow-white/50 transition-all"
                            >
                                <div className="flex items-center space-x-3">
                                    <Tractor className="w-6 h-6" />
                                    <span>Start Selling</span>
                                </div>
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => navigate('/listings')}
                                className="px-10 py-5 bg-gray-900 text-white text-xl font-bold rounded-2xl shadow-2xl hover:shadow-gray-900/50 transition-all"
                            >
                                <div className="flex items-center space-x-3">
                                    <ShoppingBag className="w-6 h-6" />
                                    <span>Start Buying</span>
                                </div>
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default LandingPage;
