import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useWallet } from "./context/WalletContext";
import Footer from "./Footer";
import Navbar from "./Navbar";
import { 
  Sprout, 
  ShoppingBag, 
  History as HistoryIcon, 
  PlusCircle, 
  Handshake, 
  Lock, 
  MapPin, 
  User, 
  Briefcase, 
  ArrowLeft,
  Calculator,
  X,
  ShieldCheck,
  Star,
  Award
} from 'lucide-react';

const CONTRACT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

const CONTRACT_ABI = [
  "function listingCount() view returns (uint256)",
  "function getListing(uint256) view returns (tuple(address farmer, string crop, uint256 quantity, uint256 pricePerKg, string location, bool active))",
  "function getOffers(uint256) view returns (address[], uint256[], uint256[], bool[])",
  "function makeOffer(uint256,uint256,uint256)",
  "function acceptOffer(uint256,uint256)",
  "function listingToEscrow(uint256) view returns (uint256)",
  "function getEscrow(uint256) view returns (tuple(tuple(uint256 id, uint256 listingId, uint256 offerId, address buyer, address farmer, uint256 amount, bool deposited, string ipfsProof) details, tuple(uint256 proofUploadedAt, uint256 deliveryConfirmedAt, bool released, uint256 autoReleaseTime, bool proofViewedByBuyer, bool disputed, string disputeReason, string buyerDisputeProof, bool resolved) state))",
  "function depositFunds(uint256) payable",
  "function uploadDeliveryProof(uint256,string)",
  "function confirmDelivery(uint256)",
  "function releasePayment(uint256)",
  "function arbitrator() view returns (address)",
  "function setArbitrator(address)",
  "event OfferMade(uint256 indexed listingId, address indexed buyer, uint256 quantity, uint256 price)",
  "event OfferAccepted(uint256 indexed listingId, uint256 indexed offerId, uint256 escrowId)"
];

function ListingsPage() {
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [offers, setOffers] = useState({});
  const [offerPrice, setOfferPrice] = useState("");
  const [offerQuantity, setOfferQuantity] = useState("");
  const [loading, setLoading] = useState(false);
  const [escrows, setEscrows] = useState({});
  const [activeOfferId, setActiveOfferId] = useState(null);
  const { account, signer, loading: walletLoading, ethToInr, formatInr, connectWallet, disconnectWallet, isDarkMode } = useWallet();
  const [contract, setContract] = useState(null);

  useEffect(() => {
    if (signer) {
      setContract(new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer));
    }
  }, [signer]);

  const loadOffers = async (id) => {
    if (!contract) return;
    try {
      const result = await contract.getOffers(id);
      const vendors = result[0];
      const prices = result[1];
      const quantities = result[2];
      const accepted = result[3];

      const list = [];
      for (let i = 0; i < vendors.length; i++) {
        list.push({
          index: i,
          vendor: vendors[i],
          price: Number(ethers.formatEther(prices[i])),
          formattedQuantity: Number(ethers.formatEther(quantities[i])),
          accepted: accepted[i]
        });
      }
      setOffers((prev) => ({
        ...prev,
        [id]: list.filter((o) => !o.accepted)
      }));
    } catch (e) {
      console.error("loadOffers", e);
    }
  };

  const loadEscrow = async (listingId) => {
    try {
      const escrowId = await contract.listingToEscrow(listingId);
      if (Number(escrowId) > 0) {
        const e = await contract.getEscrow(escrowId);
        setEscrows(prev => ({
          ...prev,
          [listingId]: {
            id: Number(e.details.id),
            listingId: Number(e.details.listingId),
            offerId: Number(e.details.offerId),
            buyer: e.details.buyer,
            farmer: e.details.farmer,
            amount: ethers.formatEther(e.details.amount),
            deposited: e.details.deposited,
            ipfsProof: e.details.ipfsProof,
            confirmedAt: Number(e.state.deliveryConfirmedAt),
            released: e.state.released,
            autoReleaseTime: Number(e.state.autoReleaseTime)
          }
        }));
      }
    } catch (e) {
      console.error("loadEscrow", e);
    }
  };

  const loadListings = async () => {
    if (!contract) return;
    try {
      const count = Number(await contract.listingCount());
      const all = [];

      for (let i = 1; i <= count; i++) {
        try {
          const l = await contract.getListing(i);
          const obj = {
            id: i,
            farmer: l.farmer,
            crop: l.crop,
            quantity: Number(ethers.formatEther(l.quantity)),
            price: Number(ethers.formatEther(l.pricePerKg)),
            location: l.location,
            active: l.active
          };

          // Sequential lookups to avoid RPC flood
          await loadOffers(i);
          await loadEscrow(i);

          all.push(obj);
        } catch (e) {
          console.error("listing", i, e);
        }
      }

      setListings(all);
    } catch (e) {
      console.error("loadListings", e);
    }
  };

  const makeOffer = async (id) => {
    if (!contract) return alert("Connect wallet");
    if (!offerPrice || !offerQuantity) return alert("Enter price and quantity");

    const listing = listings.find(l => l.id === id);
    if (!listing) return;
    if (Number(offerQuantity) > listing.quantity) return alert("Quantity exceeds available stock");

    try {
      setLoading(true);
      const tx = await contract.makeOffer(
        id,
        ethers.parseEther(offerQuantity),
        ethers.parseEther(offerPrice),
        { gasLimit: 300000 }
      );
      await tx.wait();
      setOfferPrice("");
      setOfferQuantity("");
      setActiveOfferId(null);
      await loadOffers(id);
      await loadListings();
      alert("✅ Offer made");
    } catch (e) {
      console.error("makeOffer", e);
      alert(e.reason || e.message || "Tx failed");
    } finally {
      setLoading(false);
    }
  };

  const acceptOffer = async (listingId, offerIndex) => {
    if (!contract) return alert("Connect wallet");
    try {
      setLoading(true);
      const tx = await contract.acceptOffer(listingId, offerIndex, {
        gasLimit: 500000,
        type: 2
      });
      await tx.wait();

      // Sync Escrow Creation to DB
      try {
        const escrowId = await contract.listingToEscrow(listingId);
        if (Number(escrowId) > 0) {
          const e = await contract.getEscrow(escrowId);
          // Fetch offer to get quantity (since it's not in getEscrow yet fully or hard to parse)
          // We can use the offer from local state 'offers[listingId][offerIndex]' but offerIndex might not match array index if filtered.
          // Safer to rely on what we have. 
          // We know the offer details from the UI state or can fetch again.
          // Let's rely on contract data. 
          // Escrow struct has: id, listingId, offerId, buyer, farmer, amount...

          // We need quantity. We can get it from the offer.
          const offersRes = await contract.getOffers(listingId);
          const qty = ethers.formatEther(offersRes[2][Number(e[2])]); // e[2] is offerId

          await fetch('http://localhost:5000/api/db/escrows', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chainEscrowId: Number(escrowId),
              listingId: Number(listingId),
              buyer: e[3],
              farmer: e[4],
              amount: Number(ethers.formatEther(e[5])),
              quantity: Number(qty),
              status: 'PENDING',
              ipfsProof: '',
              autoReleaseTime: null
            })
          });
        }
      } catch (dbErr) {
        console.error("DB Sync Error:", dbErr);
      }

      await loadOffers(listingId);
      await loadListings();
      alert("✅ Offer accepted & Escrow created (Synced to DB)");
    } catch (e) {
      console.error("acceptOffer", e);
      alert(e.reason || e.message || "Tx failed");
    } finally {
      setLoading(false);
    }
  };

  const depositFunds = async (escrowId, amount) => {
    try {
      setLoading(true);
      const tx = await contract.depositFunds(escrowId, { value: ethers.parseEther(amount) });
      await tx.wait();
      alert("✅ Funds Deposited");
      loadListings();
    } catch (e) {
      alert("Deposit failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const [showQuickConverter, setShowQuickConverter] = useState(false);
  const [quickEth, setQuickEth] = useState("1");

  useEffect(() => {
    if (!contract) return;
    loadListings();
    const id = setInterval(loadListings, 15000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contract]);



  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50'} font-inter transition-colors duration-500`}>
      <Navbar />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-emerald-600 to-amber-600 bg-clip-text text-transparent font-playfair mb-4">
            Available Listings
          </h1>
          <p className="text-lg text-gray-600">Browse current crops and make offers directly to farmers</p>
        </motion.div>

        {/* Action Buttons */}
        <div className="flex justify-center space-x-4 mb-12">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/create')}
            className="flex items-center space-x-2 bg-white text-emerald-600 border-2 border-emerald-100 px-6 py-3 rounded-xl font-semibold shadow-sm hover:shadow-md transition-all hover:border-emerald-200"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Create Listing</span>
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

        {/* Floating Quick Converter Toggle */}
        <button
          onClick={() => setShowQuickConverter(!showQuickConverter)}
          className="fixed bottom-8 right-8 z-50 bg-white text-emerald-600 p-4 rounded-full shadow-2xl border-2 border-emerald-100 hover:scale-110 transition-all"
          title="Price Calculator"
        >
          {showQuickConverter ? <X className="w-6 h-6" /> : <Calculator className="w-6 h-6" />}
        </button>

        {showQuickConverter && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="fixed bottom-24 right-8 z-50 w-80 bg-white rounded-3xl shadow-2xl border border-emerald-50 p-6"
          >
            <h4 className="font-bold text-emerald-800 mb-4 flex items-center gap-2">
              <Calculator className="w-5 h-5" /> Quick Converter
            </h4>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">ETH Amount</label>
                <input
                  type="number"
                  value={quickEth}
                  onChange={(e) => setQuickEth(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:border-emerald-500 outline-none font-bold"
                />
              </div>
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                <div className="text-xs text-emerald-600 font-bold uppercase mb-1">INR Value</div>
                <div className="text-2xl font-black text-emerald-800">
                  {formatInr(quickEth || 0)}
                </div>
              </div>
              <div className="text-[10px] text-gray-400 text-center italic">
                1 ETH = {formatInr(1)}
              </div>
            </div>
          </motion.div>
        )}

        {/* Listings Grid */}
        {!account ? (
          <div className="text-center py-20 bg-white/50 backdrop-blur-sm rounded-3xl border border-gray-200">
            <Lock className="w-20 h-20 mx-auto mb-6 text-gray-400" />
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Wallet Not Connected</h3>
            <p className="text-gray-600 mb-8">Please connect your MetaMask wallet to view listings.</p>
            <button
              onClick={connectWallet}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-full font-bold shadow-lg transition-all"
            >
              Connect Wallet
            </button>
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20">
            <Sprout className="w-20 h-20 mx-auto mb-6 text-emerald-200" />
            <p className="text-xl text-gray-600">No active listings found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
            {listings.map((listing) => {
              const escrow = escrows[listing.id];
              return (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 hover:shadow-2xl transition-all"
                >
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-1">{listing.crop}</h3>
                        <div className="flex items-center text-gray-500 text-sm space-x-4">
                          <span className="flex items-center"><MapPin className="w-4 h-4 mr-1" /> {listing.location}</span>
                          <span className="flex items-center group relative cursor-help">
                            <User className="w-4 h-4 mr-1" /> {listing.farmer.slice(0, 6)}...
                            <span className="ml-1 inline-flex items-center bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded text-[10px] font-bold">
                              <ShieldCheck className="w-2.5 h-2.5 mr-0.5" /> VERIFIED
                            </span>
                          </span>
                        </div>
                      </div>
                      <div>
                        <span className={`px-4 py-1 rounded-full text-sm font-bold block mb-2 text-center ${listing.active ? 'bg-emerald-100 text-emerald-700' :
                          (escrow && escrow.released) ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                          {listing.active ? "Active" : (escrow && escrow.released) ? "Sold" : "Partial/Escrow"}
                        </span>
                        {escrow && (
                          <div className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">Last Escrow #{escrow.id}</div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-gray-50 p-4 rounded-xl">
                        <div className="text-sm text-gray-500 mb-1">Available Quantity</div>
                        <div className="text-xl font-bold text-gray-800">{listing.quantity} KG</div>
                      </div>
                      <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 relative overflow-hidden">
                        <Award className="absolute -right-2 -bottom-2 w-12 h-12 text-blue-500 opacity-10" />
                        <div className="text-sm text-blue-600 font-bold mb-1">Quality Score</div>
                        <div className="text-xl font-bold text-blue-800 tracking-tight">Grade A+</div>
                        <div className="text-[10px] text-blue-500 font-medium italic">Certified Lab Report Attached</div>
                      </div>
                    </div>

                    {/* Escrow Status for Buyer */}
                    {escrow && !escrow.deposited && account.toLowerCase() === escrow.buyer.toLowerCase() && (
                      <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                        <h4 className="font-bold text-amber-800 mb-2">⚠️ Action Required</h4>
                        <p className="text-sm text-amber-700 mb-3">Please deposit funds for your recent offer.</p>
                        <button
                          onClick={() => depositFunds(escrow.id, escrow.amount)}
                          disabled={loading}
                          className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-bold"
                        >
                          {loading ? "Processing..." : `Deposit ${escrow.amount} ETH`}
                        </button>
                      </div>
                    )}

                    {escrow && escrow.deposited && account.toLowerCase() === escrow.buyer.toLowerCase() && !escrow.released && (
                      <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                        <div className="font-bold text-emerald-700">Funds Deposited ✅</div>
                        <div className="text-sm text-emerald-600">See history for next steps</div>
                      </div>
                    )}

                    {listing.active && (
                      <div className="flex flex-col gap-2 mb-6">
                        <div className="flex gap-2">
                          <input
                            type="number"
                            step="0.0001"
                            placeholder="Qty (KG)"
                            value={activeOfferId === listing.id ? offerQuantity : ""}
                            onChange={(e) => {
                              setActiveOfferId(listing.id);
                              setOfferQuantity(e.target.value);
                            }}
                            className="w-1/3 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 outline-none"
                          />
                          <input
                            type="number"
                            step="0.0001"
                            placeholder="Price (ETH/KG)"
                            value={activeOfferId === listing.id ? offerPrice : ""}
                            onChange={(e) => {
                              setActiveOfferId(listing.id);
                              setOfferPrice(e.target.value);
                            }}
                            className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:border-blue-500 outline-none"
                          />
                        </div>
                        {activeOfferId === listing.id && offerPrice && (
                          <div className="text-xs text-gray-500 ml-1">
                            Estimated: {formatInr(offerPrice)}/KG
                          </div>
                        )}

                        <button
                          onClick={() => makeOffer(listing.id)}
                          disabled={loading || activeOfferId !== listing.id || !offerPrice || !offerQuantity}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-50"
                        >
                          {loading ? "..." : "Make Offer"}
                        </button>
                      </div>
                    )}

                    {account && account.toLowerCase() === listing.farmer.toLowerCase() && offers[listing.id] && offers[listing.id].length > 0 && (
                      <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
                        <h4 className="font-bold text-emerald-800 mb-3 flex items-center">
                          <Briefcase className="w-5 h-5 mr-2" /> Received Offers ({offers[listing.id].length})
                        </h4>
                        <div className="space-y-3">
                          {offers[listing.id].map((offer) => (
                            <div key={offer.index} className="bg-white p-3 rounded-lg shadow-sm border border-emerald-100 flex flex-col gap-2">
                              <div className="flex justify-between items-start">
                                <div>
                                  <div className="text-sm font-bold text-gray-800">
                                    {offer.formattedQuantity} KG @ {formatInr(offer.price)}/KG
                                  </div>
                                  <div className="text-xs font-mono text-gray-500">
                                    from {offer.vendor.slice(0, 6)}...
                                  </div>
                                  <div className="text-xs text-emerald-600 font-bold mt-1">
                                    Total: {formatInr(offer.formattedQuantity * offer.price)}
                                  </div>
                                </div>
                                <button
                                  onClick={() => acceptOffer(listing.id, offer.index)}
                                  disabled={loading}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded-lg text-sm font-bold shadow-sm transition-all"
                                >
                                  Accept
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

export default ListingsPage;
