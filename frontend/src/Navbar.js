import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Handshake, 
    Menu, 
    X, 
    Sun, 
    Moon, 
    Wallet, 
    ChevronDown,
    Home,
    Info,
    Briefcase,
    Mail,
    LogOut
} from 'lucide-react';
import { useWallet } from './context/WalletContext';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { account, loading, connectWallet, disconnectWallet, isDarkMode, toggleDarkMode } = useWallet();
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { name: 'Home', path: '/', icon: <Home className="w-4 h-4" /> },
        { name: 'Services', path: '/listings', icon: <Briefcase className="w-4 h-4" /> },
        { name: 'About Us', path: '#about', icon: <Info className="w-4 h-4" /> },
        { name: 'Contact', path: '#contact', icon: <Mail className="w-4 h-4" /> },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${
            scrolled 
            ? 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl shadow-lg border-b border-gray-200/50 dark:border-gray-800/50 py-3' 
            : 'bg-transparent py-5'
        }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center">
                    {/* Logo */}
                    <motion.div 
                        whileHover={{ scale: 1.02 }}
                        onClick={() => navigate('/')}
                        className="flex items-center space-x-3 cursor-pointer group"
                    >
                        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-2 rounded-xl shadow-lg group-hover:shadow-emerald-500/30 transition-all">
                            <Handshake className="w-7 h-7 text-white" />
                        </div>
                        <span className="text-2xl font-black bg-gradient-to-r from-emerald-600 to-amber-600 bg-clip-text text-transparent font-playfair tracking-tight">
                            AgriHandshake
                        </span>
                    </motion.div>

                    {/* Desktop Nav Links */}
                    <div className="hidden lg:flex items-center space-x-8">
                        {navLinks.map((link) => (
                            <button
                                key={link.name}
                                onClick={() => {
                                    if (link.path.startsWith('#')) {
                                        if (location.pathname !== '/') {
                                            navigate('/' + link.path);
                                        } else {
                                            document.getElementById(link.path.substring(1))?.scrollIntoView({ behavior: 'smooth' });
                                        }
                                    } else {
                                        navigate(link.path);
                                    }
                                }}
                                className={`flex items-center space-x-2 text-sm font-bold tracking-wide transition-all hover:text-emerald-600 relative py-2 ${
                                    isActive(link.path) 
                                    ? 'text-emerald-600' 
                                    : 'text-gray-600 dark:text-gray-300'
                                }`}
                            >
                                {link.icon}
                                <span>{link.name}</span>
                                {isActive(link.path) && (
                                    <motion.div 
                                        layoutId="nav-underline"
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 rounded-full"
                                    />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Action Buttons */}
                    <div className="hidden lg:flex items-center space-x-4">
                        <button
                            onClick={toggleDarkMode}
                            className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-500 dark:text-gray-400"
                        >
                            {isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
                        </button>

                        {account ? (
                            <div className="flex items-center space-x-2">
                                <div className="flex items-center space-x-3 bg-emerald-50 dark:bg-emerald-900/20 px-4 py-2 rounded-2xl border border-emerald-100 dark:border-emerald-800/30">
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                    <span className="text-sm font-black text-emerald-700 dark:text-emerald-400 font-mono">
                                        {account.slice(0, 6)}...{account.slice(-4)}
                                    </span>
                                </div>
                                <button
                                    onClick={disconnectWallet}
                                    className="p-2.5 bg-white dark:bg-gray-800 text-gray-400 hover:text-red-500 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-red-100 transition-all"
                                >
                                    <LogOut className="w-5 h-5" />
                                </button>
                            </div>
                        ) : (
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={connectWallet}
                                disabled={loading}
                                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-2xl font-bold shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/40 transition-all"
                            >
                                <Wallet className="w-5 h-5" />
                                <span>{loading ? 'Connecting...' : 'Connect Wallet'}</span>
                            </motion.button>
                        )}
                    </div>

                    {/* Mobile Menu Toggle */}
                    <div className="lg:hidden flex items-center space-x-4">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="p-2 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-300"
                        >
                            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="lg:hidden bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 overflow-hidden"
                    >
                        <div className="px-4 pt-2 pb-6 space-y-2">
                            {navLinks.map((link) => (
                                <button
                                    key={link.name}
                                    onClick={() => {
                                        if (link.path.startsWith('#')) {
                                            if (location.pathname !== '/') {
                                                navigate('/' + link.path);
                                            } else {
                                                document.getElementById(link.path.substring(1))?.scrollIntoView({ behavior: 'smooth' });
                                            }
                                        } else {
                                            navigate(link.path);
                                        }
                                        setIsOpen(false);
                                    }}
                                    className="flex items-center space-x-3 w-full p-4 rounded-2xl text-left font-bold text-gray-600 dark:text-gray-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-600 transition-all"
                                >
                                    {link.icon}
                                    <span>{link.name}</span>
                                </button>
                            ))}
                            <div className="pt-4 flex flex-col space-y-4">
                                {!account ? (
                                    <button
                                        onClick={connectWallet}
                                        className="flex items-center justify-center space-x-2 w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg"
                                    >
                                        <Wallet className="w-5 h-5" />
                                        <span>Connect Wallet</span>
                                    </button>
                                ) : (
                                    <button
                                        onClick={disconnectWallet}
                                        className="flex items-center justify-center space-x-2 w-full py-4 bg-red-50 text-red-600 rounded-2xl font-bold border border-red-100"
                                    >
                                        <LogOut className="w-5 h-5" />
                                        <span>Disconnect</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
