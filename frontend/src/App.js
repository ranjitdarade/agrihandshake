import React, { useState } from "react";
import { ethers } from "ethers";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useWallet } from "./context/WalletContext";
import { useEffect } from "react";
import Footer from "./Footer";
import Navbar from "./Navbar";
import { 
  Handshake, 
  LayoutList, 
  History as HistoryIcon, 
  Tractor, 
  Lock, 
  Sprout 
} from 'lucide-react';

const CONTRACT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

const CONTRACT_ABI = [
  "function createListing(string _crop,uint256 _quantity,uint256 _pricePerKg,string _location)",
  "function listingCount() view returns (uint256)",
  "function getListing(uint256) view returns (tuple(address farmer, string crop, uint256 quantity, uint256 pricePerKg, string location, bool active))",
  "function arbitrator() view returns (address)",
  "function setArbitrator(address)",
  "event ListingCreated(uint256 indexed id, address indexed farmer, string crop)"
];

function App() {
  const navigate = useNavigate();
  const { account, signer, provider, loading: walletLoading, ethToInr, formatInr, connectWallet, disconnectWallet, isDarkMode } = useWallet();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(false);
  const [priceInput, setPriceInput] = useState("");

  useEffect(() => {
    if (signer) {
      setContract(new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer));
    }
  }, [signer]);

  const createListing = async (e) => {
    e.preventDefault();
    if (!contract) return alert("Connect wallet first");
    try {
      setLoading(true);
      const crop = e.target.crop.value;
      const quantity = ethers.parseEther(e.target.quantity.value);
      const price = ethers.parseEther(e.target.price.value);
      const location = e.target.location.value;

      const tx = await contract.createListing(crop, quantity, price, location, {
        gasLimit: 500000,
        type: 2
      });
      await tx.wait();

      // Sync with Database
      try {
        await fetch('http://localhost:5000/api/db/listings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            farmer: account,
            crop: crop,
            quantity: Number(e.target.quantity.value),
            price: Number(e.target.price.value),
            location: location,
            active: true
          })
        });
      } catch (err) {
        console.error("DB Sync failed", err);
      }

      alert("✅ Listing created");
      e.target.reset();
      navigate('/listings');
    } catch (e) {
      console.error(e);
      alert(e.reason || e.message || "Transaction failed");
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50'} font-inter transition-colors duration-500`}>
      <Navbar />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-emerald-600 to-amber-600 bg-clip-text text-transparent font-playfair mb-4">
            Create Listing
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            List your crops for sale securely on the blockchain. Buyers can instantly view and bid on your produce.
          </p>
        </motion.div>

        {/* Action Buttons */}
        <div className="flex justify-center space-x-4 mb-12">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/listings')}
            className="flex items-center space-x-2 bg-white text-emerald-600 border-2 border-emerald-100 px-6 py-3 rounded-xl font-semibold shadow-sm hover:shadow-md transition-all hover:border-emerald-200"
          >
            <LayoutList className="w-5 h-5" />
            <span>View Listings</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/history')}
            className="flex items-center space-x-2 bg-white text-amber-600 border-2 border-amber-100 px-6 py-3 rounded-xl font-semibold shadow-sm hover:shadow-md transition-all hover:border-amber-200"
          >
            <HistoryIcon className="w-5 h-5" />
            <span>View History</span>
          </motion.button>
        </div>

        {/* Form Container */}
        {account ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-emerald-50"
          >
            <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-6 text-center">
              <Tractor className="w-12 h-12 mx-auto mb-2 text-white" />
              <h2 className="text-2xl font-bold text-white">Enter Crop Details</h2>
            </div>

            <form onSubmit={createListing} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 ml-1">Crop Name</label>
                <input
                  name="crop"
                  placeholder="e.g. Organic Wheat"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 ml-1">Quantity (KG)</label>
                  <input
                    name="quantity"
                    type="number"
                    placeholder="e.g. 100"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 ml-1">Price per KG (ETH)</label>
                  <input
                    name="price"
                    type="number"
                    step="0.0001"
                    placeholder="e.g. 0.001"
                    required
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all outline-none"
                  />
                  {priceInput && (
                    <div className="text-xs text-emerald-600 mt-1 font-semibold">
                      Estimated: {formatInr(priceInput)}/KG
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 ml-1">Location</label>
                <input
                  name="location"
                  placeholder="e.g. Pune, India"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all outline-none"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold rounded-xl shadow-lg hover:shadow-emerald-500/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed text-lg"
              >
                {loading ? "⏳ Creating Listing..." : "List Crop for Sale"}
              </motion.button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 bg-white/50 backdrop-blur-sm rounded-3xl border border-gray-200 max-w-2xl mx-auto"
          >
            <Lock className="w-20 h-20 mx-auto mb-6 text-gray-400" />
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Wallet Not Connected</h3>
            <p className="text-gray-600 mb-8">Please connect your MetaMask wallet to create a listing.</p>
            <button
              onClick={connectWallet}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-full font-bold shadow-lg transition-all"
            >
              Connect Wallet
            </button>
          </motion.div>
        )}
      </div>
      <Footer />
    </div>
  );
}

export default App;

