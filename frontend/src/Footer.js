import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Handshake } from 'lucide-react';

const Footer = () => {
    const navigate = useNavigate();

    return (
        <footer className="bg-gray-900 text-white py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                    <div>
                        <div className="flex items-center space-x-2 mb-4">
                            <Handshake className="w-8 h-8 text-emerald-500" />
                            <h3 className="text-2xl font-bold">AgriHandshake</h3>
                        </div>
                        <p className="text-gray-400">Trustless farm-to-table trading powered by blockchain</p>
                    </div>

                    <div>
                        <h4 className="text-lg font-bold mb-4">Quick Links</h4>
                        <ul className="space-y-2 text-gray-400">
                            <li><button onClick={() => navigate('/')} className="hover:text-emerald-500 transition-colors">Home</button></li>
                            <li><button onClick={() => navigate('/listings')} className="hover:text-emerald-500 transition-colors">Marketplace</button></li>
                            <li><button onClick={() => navigate('/history')} className="hover:text-emerald-500 transition-colors">History</button></li>
                            <li><button onClick={() => { navigate('/'); setTimeout(() => document.getElementById('about')?.scrollIntoView({behavior: 'smooth'}), 100); }} className="hover:text-emerald-500 transition-colors">About Us</button></li>
                            <li><button onClick={() => { navigate('/'); setTimeout(() => document.getElementById('contact')?.scrollIntoView({behavior: 'smooth'}), 100); }} className="hover:text-emerald-500 transition-colors">Contact</button></li>
                            <li><button onClick={() => navigate('/database')} className="text-left hover:text-emerald-500 transition-colors opacity-50 hover:opacity-100 text-xs mt-4">Admin: Database View</button></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-lg font-bold mb-4">Community</h4>
                        <ul className="space-y-2 text-gray-400">
                            <li><a href="https://discord.gg/agrihandshake" className="hover:text-emerald-500 transition-colors">Discord</a></li>
                            <li><a href="https://twitter.com/agrihandshake" className="hover:text-emerald-500 transition-colors">Twitter</a></li>
                            <li><a href="https://github.com/agrihandshake" className="hover:text-emerald-500 transition-colors">GitHub</a></li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-gray-800 pt-8 text-center">
                    <p className="text-gray-400 mb-2 font-mono text-xs">Powered by Ethereum + IPFS</p>
                    <p className="text-gray-500 text-xs">© 2026 AgriHandshake. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
