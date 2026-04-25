import React, { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';

const WalletContext = createContext();

export const WalletProvider = ({ children }) => {
    const [account, setAccount] = useState(null);
    const [signer, setSigner] = useState(null);
    const [provider, setProvider] = useState(null);
    const [loading, setLoading] = useState(false);

    const checkConnection = async () => {
        if (!window.ethereum) return;

        try {
            const providerInstance = window.ethereum.providers?.length
                ? (window.ethereum.providers.find(p => p.isMetaMask) || window.ethereum.providers[0])
                : window.ethereum;

            const accounts = await providerInstance.request({ method: 'eth_accounts' });

            if (accounts && accounts.length > 0) {
                const browserProvider = new ethers.BrowserProvider(providerInstance);
                const signer = await browserProvider.getSigner();
                const addr = await signer.getAddress();

                setAccount(addr);
                setSigner(signer);
                setProvider(browserProvider);
            }
        } catch (e) {
            console.warn("Auto-connection check skipped:", e.message);
        }
    };

    const connectWallet = async (forceSelect = false) => {
        if (!window.ethereum) {
            alert("No crypto wallet found. Please install MetaMask.");
            return;
        }

        try {
            setLoading(true);

            // Basic provider detection
            let providerInstance = window.ethereum;
            if (window.ethereum.providers?.length) {
                providerInstance = window.ethereum.providers.find(p => p.isMetaMask) || window.ethereum.providers[0];
            }

            // If forceSelect is true, request permissions to show account selection modal
            if (forceSelect) {
                await providerInstance.request({
                    method: 'wallet_requestPermissions',
                    params: [{ eth_accounts: {} }]
                });
            }

            // Standard eth_requestAccounts
            const accounts = await providerInstance.request({
                method: "eth_requestAccounts"
            });

            if (!accounts || accounts.length === 0) {
                throw new Error("No accounts returned from MetaMask.");
            }

            const browserProvider = new ethers.BrowserProvider(providerInstance);
            const signer = await browserProvider.getSigner();
            const addr = await signer.getAddress();

            setAccount(addr);
            setSigner(signer);
            setProvider(browserProvider);

            console.log("Connected:", addr);
        } catch (e) {
            console.error("MetaMask Connection Error:", e);

            let message = "Failed to connect to MetaMask.";
            if (e.code === 4001) {
                message = "Connection rejected. Please approve the request in MetaMask.";
            } else if (e.code === -32002) {
                message = "A connection request is already pending. Please open your MetaMask extension.";
            } else if (e.message) {
                message = e.message;
            }

            alert(message);
        } finally {
            setLoading(false);
        }
    };

    const [ethToInr, setEthToInr] = useState(218000); // Fallback price

    const fetchPrice = async () => {
        try {
            const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=inr');
            const data = await res.json();
            if (data.ethereum?.inr) {
                setEthToInr(data.ethereum.inr);
                console.log("Updated ETH Price:", data.ethereum.inr);
            }
        } catch (e) {
            console.error("Price fetch failed", e);
        }
    };

    const disconnectWallet = () => {
        setAccount(null);
        setSigner(null);
        setProvider(null);
    };

    useEffect(() => {
        fetchPrice();
        const interval = setInterval(fetchPrice, 60000); // Update every minute

        const handleAccountsChanged = (accounts) => {
            if (accounts.length > 0) {
                checkConnection();
            } else {
                disconnectWallet();
            }
        };

        const handleChainChanged = () => {
            window.location.reload();
        };

        checkConnection();

        if (window.ethereum) {
            window.ethereum.on('accountsChanged', handleAccountsChanged);
            window.ethereum.on('chainChanged', handleChainChanged);
        }

        return () => {
            clearInterval(interval);
            if (window.ethereum) {
                window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
                window.ethereum.removeListener('chainChanged', handleChainChanged);
            }
        };
    }, []);

    const formatInr = (ethAmount) => {
        const inr = Number(ethAmount) * ethToInr;
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(inr);
    };

    const [isDarkMode, setIsDarkMode] = useState(() => {
        const saved = localStorage.getItem('theme');
        return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    });

    const toggleDarkMode = () => {
        setIsDarkMode(!isDarkMode);
    };

    useEffect(() => {
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [isDarkMode]);

    return (
        <WalletContext.Provider value={{ 
            account, 
            signer, 
            provider, 
            loading, 
            ethToInr, 
            formatInr, 
            connectWallet, 
            disconnectWallet,
            isDarkMode,
            toggleDarkMode 
        }}>
            {children}
        </WalletContext.Provider>
    );
};

export const useWallet = () => {
    const context = useContext(WalletContext);
    if (!context) {
        throw new Error('useWallet must be used within a WalletProvider');
    }
    return context;
};
