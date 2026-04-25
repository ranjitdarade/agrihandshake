import React, { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useWallet } from "./context/WalletContext";
import Footer from "./Footer";
import Navbar from "./Navbar";
import { 
  Sprout, 
  ShoppingBag, 
  Tractor, 
  Scale, 
  Handshake, 
  Lock, 
  MapPin, 
  Package, 
  CircleDollarSign, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  FileText, 
  ExternalLink, 
  ChevronRight,
  User
} from 'lucide-react';

const CONTRACT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

const CONTRACT_ABI = [
  "function listingCount() view returns (uint256)",
  "function escrowCount() view returns (uint256)",
  "function getListing(uint256) view returns (tuple(address farmer, string crop, uint256 quantity, uint256 pricePerKg, string location, bool active))",
  "function getOffers(uint256) view returns (address[], uint256[], uint256[], bool[])",
  "function getEscrow(uint256) view returns (tuple(tuple(uint256 id, uint256 listingId, uint256 offerId, address buyer, address farmer, uint256 amount, bool deposited, string ipfsProof) details, tuple(uint256 proofUploadedAt, uint256 deliveryConfirmedAt, bool released, uint256 autoReleaseTime, bool proofViewedByBuyer, bool disputed, string disputeReason, string buyerDisputeProof, bool resolved) state))",
  "function depositFunds(uint256) payable",
  "function uploadDeliveryProof(uint256,string)",
  "function confirmDelivery(uint256)",
  "function releasePayment(uint256)",
  "function forceReleaseAfterTimeout(uint256)",
  "function disputeDelivery(uint256,string,string)",
  "function markProofViewed(uint256)",
  "function getEscrowStatus(uint256) view returns (string,uint256,bool,bool,bool,string,string,bool)",
  "function resolveDispute(uint256,uint256,uint256)",
  "function arbitrator() view returns (address)",
  "function setArbitrator(address)",
  "event ProofUploaded(uint256 indexed escrowId, string ipfsHash, address indexed farmer, uint256 timestamp)",
  "event ListingCreated(uint256 indexed id, address indexed farmer, string crop)",
  "event OfferAccepted(uint256 indexed listingId, uint256 indexed offerId, uint256 escrowId)",
  "event DisputeResolved(uint256 indexed escrowId, address indexed winner, uint256 amount)"
];

function History() {
  const navigate = useNavigate();
  const [myEscrows, setMyEscrows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [proofInput, setProofInput] = useState("");
  const [proofId, setProofId] = useState(null);
  const [isArbitrator, setIsArbitrator] = useState(false);
  const { account, signer, loading: walletLoading, ethToInr, formatInr, connectWallet, disconnectWallet, isDarkMode } = useWallet();
  const [contract, setContract] = useState(null);

  useEffect(() => {
    if (signer) {
      setContract(new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer));
    }
  }, [signer]);

  const loadData = useCallback(async () => {
    if (!contract || !account) return;
    try {
      // 1. Check if arbitrator first
      const arb = await contract.arbitrator();
      const currentIsArb = arb.toLowerCase() === account.toLowerCase();
      setIsArbitrator(currentIsArb);

      const count = Number(await contract.escrowCount());
      const all = [];

      for (let i = 1; i <= count; i++) {
        try {
          const e = await contract.getEscrow(i);
          const buyer = e.details.buyer;
          const farmer = e.details.farmer;

          // If arbitrator, we see EVERYTHING. If not, restricted to our own trades.
          const isPartlyToTrade = buyer.toLowerCase() === account.toLowerCase() || farmer.toLowerCase() === account.toLowerCase();

          if (currentIsArb || isPartlyToTrade) {
            const [l, offersRes, statusInfo] = await Promise.all([
              contract.getListing(e.details.listingId),
              contract.getOffers(e.details.listingId),
              contract.getEscrowStatus(i)
            ]);

            const offerQuantities = offersRes[2];
            const offerId = Number(e.details.offerId);
            const quantity = ethers.formatEther(offerQuantities[offerId]);

            all.push({
              id: Number(e.details.id),
              listingId: Number(e.details.listingId),
              role: buyer.toLowerCase() === account.toLowerCase() ? "Buyer" : "Farmer",
              roleIcon: buyer.toLowerCase() === account.toLowerCase() ? <ShoppingBag className="w-4 h-4 mr-1" /> : <Tractor className="w-4 h-4 mr-1" />,
              isBuyer: buyer.toLowerCase() === account.toLowerCase(),
              buyer: buyer,
              farmer: farmer,
              crop: l.crop,
              location: l.location,
              quantity: quantity,
              amount: ethers.formatEther(e.details.amount),
              deposited: e.details.deposited,
              ipfsProof: e.details.ipfsProof,
              proofUploadedAt: Number(e.state.proofUploadedAt),
              deliveryConfirmedAt: Number(e.state.deliveryConfirmedAt),
              released: e.state.released,
              autoReleaseTime: Number(e.state.autoReleaseTime),
              liveStatus: statusInfo[0],
              hoursLeft: Number(statusInfo[1]),
              canForceRelease: statusInfo[2],
              vendorViewed: statusInfo[3],
              isDisputed: statusInfo[4],
              serverDisputeReason: statusInfo[5],
              buyerDisputeProof: statusInfo[6],
              isResolved: statusInfo[7]
            });
          }
        } catch (err) {
          console.error("Error loading escrow", i, err);
        }
      }

      all.sort((a, b) => b.id - a.id);
      setMyEscrows(all);

    } catch (e) {
      console.error("loadData", e);
    }
  }, [contract, account]);


  const handleDeposit = async (id, amount) => {
    try {
      setLoading(true);
      const tx = await contract.depositFunds(id, { value: ethers.parseEther(amount) });

      await tx.wait();

      await fetch(`http://localhost:5000/api/db/escrows/chain/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'DEPOSITED' })
      });

      alert("✅ Deposited successfully");
      loadData();
    } catch (e) {
      console.error(e);
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadProof = async (id) => {
    if (!proofInput) return alert("Enter proof text/hash");
    if (loading) return;

    try {
      setLoading(true);

      if (!signer) throw new Error("Wallet not connected. Please connect first.");

      const tx = await contract.uploadDeliveryProof(id, proofInput.trim());

      await tx.wait();

      await fetch(`http://localhost:5000/api/db/escrows/chain/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ipfsProof: proofInput, status: 'PROOF_UPLOADED' })
      });

      alert("✅ Proof uploaded successfully. Vendor has 24hrs to confirm.");
      setProofId(null);
      setProofInput("");
      loadData();
    } catch (e) {
      console.error("Upload Error:", e);
      alert("❌ Error: " + (e.reason || e.message || "Upload failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (id) => {
    try {
      setLoading(true);
      const tx = await contract.confirmDelivery(id);

      await tx.wait();

      const releaseTime = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000);
      await fetch(`http://localhost:5000/api/db/escrows/chain/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CONFIRMED', autoReleaseTime: releaseTime })
      });

      alert("✅ Delivery Confirmed. 1-day release window started.");
      loadData();
    } catch (e) {
      console.error(e);
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDispute = async (id) => {
    const reason = prompt("Enter reason for dispute:");
    if (!reason) return;
    const proof = prompt("Enter IPFS hash for your proof (optional):") || "";
    try {
      setLoading(true);
      const tx = await contract.disputeDelivery(id, reason, proof);
      await tx.wait();

      await fetch(`http://localhost:5000/api/db/escrows/chain/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'DISPUTED',
          disputeReason: reason,
          buyerDisputeProof: proof,
          disputed: true
        })
      });

      alert("⚠️ Dispute filed. Support will contact you.");
      loadData();
    } catch (e) {
      console.error(e);
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForceRelease = async (id) => {
    try {
      setLoading(true);
      const tx = await contract.forceReleaseAfterTimeout(id);
      await tx.wait();

      await fetch(`http://localhost:5000/api/db/escrows/chain/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'RELEASEED' })
      });

      alert("⚡ Force Release Successful! Funds sent to your wallet.");
      loadData();
    } catch (e) {
      console.error(e);
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkViewed = async (id) => {
    try {
      const tx = await contract.markProofViewed(id);
      await tx.wait();
      loadData();
    } catch (e) {
      console.error("Error marking viewed", e);
    }
  };

  const handleRelease = async (id) => {
    try {
      setLoading(true);
      const tx = await contract.releasePayment(id);

      await tx.wait();

      await fetch(`http://localhost:5000/api/db/escrows/chain/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'RELEASED' })
      });

      alert("✅ Payment Released!");
      loadData();
    } catch (e) {
      console.error(e);
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (id, farmerSplit, buyerSplit) => {
    try {
      setLoading(true);
      const tx = await contract.resolveDispute(
        id,
        ethers.parseEther(farmerSplit.toString()),
        ethers.parseEther(buyerSplit.toString())
      );
      await tx.wait();

      await fetch(`http://localhost:5000/api/db/escrows/chain/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'RESOLVED' })
      });

      alert("⚖️ Dispute Resolved! Funds distributed.");
      loadData();
    } catch (e) {
      console.error(e);
      alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  const getTimerDisplay = (item) => {
    if (item.released) return "PAID";
    if (item.isDisputed) return "DISPUTED";
    if (item.deliveryConfirmedAt > 0) {
      const now = Math.floor(Date.now() / 1000);
      const left = item.autoReleaseTime - now;
      if (left <= 0) return "Ready to Release";
      const h = Math.floor(left / 3600);
      const m = Math.floor((left % 3600) / 60);
      return `${h}h ${m}m to Release`;
    }
    if (item.proofUploadedAt > 0) {
      return `${item.hoursLeft}h left for Vendor`;
    }
    return "Waiting for Proof";
  };

  useEffect(() => {
    if (!contract || !account) return;

    const onProofUploaded = (escrowId, ipfsHash, farmer, timestamp) => {
      console.log("Proof Uploaded Event:", escrowId, ipfsHash);
      loadData();
    };

    contract.on("ProofUploaded", onProofUploaded);

    loadData();
    const id = setInterval(loadData, 30000);

    return () => {
      contract.off("ProofUploaded", onProofUploaded);
      clearInterval(id);
    };
  }, [contract, account, loadData]);




  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50'} font-inter transition-colors duration-500`}>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-emerald-600 to-amber-600 bg-clip-text text-transparent font-playfair mb-4 flex items-center justify-center gap-3">
            {isArbitrator ? <><Scale className="w-10 h-10 text-amber-600" /> Dispute Resolution Center</> : "Transaction History"}
          </h1>
          <p className="text-lg text-gray-600">
            {isArbitrator
              ? "Confidential Court of Arbitration - Settle Marketplace Disputes"
              : "Live Escrow Dashboard - 24hr Guaranteed Payouts"}
          </p>
        </motion.div>

        {/* action buttons */}
        <div className="flex justify-center space-x-4 mb-12">
          <button onClick={() => navigate('/listings')} className="bg-white border-2 border-emerald-100 px-6 py-3 rounded-xl font-bold text-emerald-600 hover:bg-emerald-50 transition-all shadow-sm">
            View All Listings
          </button>
        </div>

        {!account ? (
          <div className="text-center py-20 bg-white/50 backdrop-blur-sm rounded-3xl border border-gray-200 shadow-xl">
            <Lock className="w-20 h-20 mx-auto mb-6 text-gray-400" />
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Connect Wallet</h3>
            <p className="text-gray-600 mb-8">Access your personalized agricultural trade dashboard</p>
            <button onClick={connectWallet} className="bg-emerald-600 hover:bg-emerald-700 text-white px-10 py-4 rounded-full font-bold shadow-lg transition-all">
              Connect MetaMask
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {myEscrows
              .filter(item => isArbitrator ? item.isDisputed : true)
              .map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-[2rem] shadow-2xl border border-gray-100 overflow-hidden"
                >
                  <div className="p-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-6">
                      <div>
                        <div className="flex items-center gap-4 mb-3">
                          <span className="bg-emerald-600 text-white px-4 py-1.5 rounded-full font-bold text-xs tracking-wider">ESCROW #{item.id}</span>
                          <span className={`px-4 py-1.5 rounded-full font-bold text-xs tracking-wider flex items-center ${item.isBuyer ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                            {item.roleIcon} {item.role}
                          </span>
                          {item.isDisputed && <span className="bg-red-100 text-red-600 px-4 py-1.5 rounded-full font-bold text-xs flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> DISPUTED</span>}
                        </div>
                        <h3 className="text-3xl font-black text-gray-900 mb-2 font-inter tracking-tight">{item.crop}</h3>
                        <div className="flex flex-wrap items-center gap-4 text-gray-500 font-medium">
                          <div className="flex items-center gap-2 bg-gray-50 px-3 py-1 rounded-lg"><MapPin className="w-4 h-4" /> {item.location}</div>
                          <div className="flex items-center gap-2 bg-gray-50 px-3 py-1 rounded-lg"><Package className="w-4 h-4" /> {item.quantity} KG</div>
                          <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1 rounded-lg text-emerald-700 font-bold"><CircleDollarSign className="w-4 h-4" /> {formatInr(item.amount)}</div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-3">
                        <div className="text-sm font-bold text-gray-400 uppercase tracking-widest">LIVE STATUS</div>
                        <div className={`px-8 py-4 rounded-2xl text-xl font-black shadow-inner flex items-center gap-3 ${item.released ? 'bg-emerald-50 text-emerald-600' :
                          item.isDisputed ? 'bg-red-50 text-red-600' :
                            item.liveStatus === "FORCE_RELEASE_READY" ? 'bg-amber-100 text-amber-700 border-2 border-amber-300 animate-pulse' :
                              'bg-blue-50 text-blue-600'
                          }`}>
                          {item.released ? 'PAID' : item.isDisputed ? 'DISPUTED' : item.liveStatus}
                          {!item.released && !item.isDisputed && <span className="text-sm font-mono bg-white/50 px-3 py-1 rounded-lg flex items-center gap-1"><Clock className="w-4 h-4" /> {getTimerDisplay(item)}</span>}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                      {/* Activity Tracker */}
                      <div className="lg:col-span-8 space-y-4">
                        <div className="bg-gray-50/50 p-6 rounded-3xl border border-gray-100 h-full">
                          <h4 className="font-bold text-gray-400 text-sm mb-6 uppercase tracking-widest flex items-center gap-2">
                            <span className="w-2 h-2 bg-gray-300 rounded-full"></span> Delivery Progress
                          </h4>

                          <div className="space-y-6">
                            {/* Step: Deposit */}
                            <div className="flex items-center gap-6 group">
                              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-lg transition-all ${item.deposited ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                                {item.deposited ? <CheckCircle2 className="w-6 h-6" /> : '1'}
                              </div>
                              <div className="flex-1">
                                <div className="flex justify-between items-center">
                                  <span className={`font-bold text-lg ${item.deposited ? 'text-gray-900' : 'text-gray-400'}`}>Buyer Deposit Locked</span>
                                  {item.isBuyer && !item.deposited && (
                                    <button onClick={() => handleDeposit(item.id, item.amount)} disabled={loading} className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold text-sm shadow-lg hover:bg-emerald-700 transition-all">
                                      Deposit {formatInr(item.amount)}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Step: Proof */}
                            <div className="flex items-center gap-6">
                              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-lg transition-all ${item.ipfsProof ? 'bg-emerald-500 text-white' : item.deposited ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                                {item.ipfsProof ? <CheckCircle2 className="w-6 h-6" /> : '2'}
                              </div>
                              <div className="flex-1">
                                <div className="flex justify-between items-center">
                                  <span className={`font-bold text-lg ${item.ipfsProof ? 'text-gray-900' : item.deposited ? 'text-blue-600' : 'text-gray-400'}`}>
                                    Farmer Upload Proof
                                    {item.vendorViewed && <span className="ml-3 text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded">Viewed by Vendor</span>}
                                  </span>
                                  {!item.ipfsProof && !item.isBuyer && item.deposited && (
                                    <div className="flex gap-2">
                                      <input
                                        type="text"
                                        placeholder="IPFS CID..."
                                        className="px-4 py-2 bg-white border-2 border-blue-200 rounded-xl text-sm font-mono outline-none focus:border-blue-500"
                                        value={proofId === item.id ? proofInput : ""}
                                        onChange={(e) => { setProofId(item.id); setProofInput(e.target.value); }}
                                      />
                                      <button onClick={() => handleUploadProof(item.id)} className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold text-sm">Upload</button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Step: Payout */}
                            <div className="flex items-center gap-6">
                              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-lg transition-all ${item.released ? 'bg-emerald-500 text-white' : item.deliveryConfirmedAt > 0 ? 'bg-purple-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                                {item.released ? <CheckCircle2 className="w-6 h-6" /> : '3'}
                              </div>
                              <div className="flex-1">
                                <div className="flex justify-between items-center">
                                  <span className={`font-bold text-lg ${item.released ? 'text-gray-900' : item.deliveryConfirmedAt > 0 ? 'text-purple-600' : 'text-gray-400'}`}>Final Payout Release</span>
                                  {!item.released && item.deliveryConfirmedAt > 0 && (
                                    <button onClick={() => handleRelease(item.id)} className="bg-emerald-600 text-white px-8 py-2 rounded-xl font-bold text-sm shadow-xl">
                                      Claim Payment
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Cards */}
                      <div className="lg:col-span-4 space-y-4">
                        {item.ipfsProof && (
                          <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100">
                            <h5 className="font-black text-emerald-800 mb-4">DELIVERY EVIDENCE</h5>
                            <a
                              href={`https://coral-selective-pinniped-457.mypinata.cloud/ipfs/${item.ipfsProof}`}
                              target="_blank" rel="noreferrer"
                              onClick={() => !item.isBuyer && handleMarkViewed(item.id)}
                              className="block text-center bg-white border-2 border-emerald-200 py-3 rounded-2xl font-bold text-emerald-700 hover:bg-emerald-100 transition-all shadow-sm mb-4"
                            >
                              OPEN PROOF FOLDER ↗
                            </a>

                            {item.isBuyer && !item.deliveryConfirmedAt && !item.isDisputed && (
                              <div className="space-y-3">
                                <button onClick={() => handleConfirm(item.id)} className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-lg shadow-xl hover:bg-emerald-700 flex items-center justify-center gap-2">
                                  CONFIRM DELIVERY <CheckCircle2 className="w-6 h-6" />
                                </button>
                                <button onClick={() => handleDispute(item.id)} className="w-full bg-white border-2 border-red-200 text-red-600 py-3 rounded-2xl font-bold hover:bg-red-50 flex items-center justify-center gap-2">
                                  DISPUTE QUALITY <AlertTriangle className="w-5 h-5" />
                                </button>
                              </div>
                            )}
                          </div>
                        )}

                        {!item.released && !item.isBuyer && item.liveStatus === "FORCE_RELEASE_READY" && !item.isDisputed && (
                          <div className="bg-amber-50 p-6 rounded-3xl border border-amber-200">
                            <h5 className="font-black text-amber-800 mb-2">TIMEOUT PROTECTED</h5>
                            <p className="text-sm text-amber-700 mb-4 font-medium">Vendor has ignored your delivery for 24 hours. You can now force the release of funds.</p>
                            <button onClick={() => handleForceRelease(item.id)} className="w-full bg-amber-600 text-white py-5 rounded-2xl font-black text-lg shadow-2xl hover:bg-amber-700 animate-bounce">
                              FORCE RELEASE ⚡
                            </button>
                          </div>
                        )}

                        {item.isDisputed && (
                          <div className="bg-red-50 p-6 rounded-3xl border border-red-200">
                            <h5 className="font-black text-red-800 mb-2 underline italic">DISPUTE UNDER REVIEW</h5>
                            <div className="bg-white/50 p-4 rounded-xl mb-4 text-sm text-red-700 font-medium italic border border-red-100">
                              " {item.serverDisputeReason} "
                            </div>

                            {item.buyerDisputeProof && (
                              <div className="mb-4">
                                <p className="text-xs font-bold text-red-400 mb-1 uppercase tracking-widest">Buyer Evidence:</p>
                                <a
                                  href={`https://coral-selective-pinniped-457.mypinata.cloud/ipfs/${item.buyerDisputeProof}`}
                                  target="_blank" rel="noreferrer"
                                  className="inline-block bg-white text-red-600 px-4 py-2 rounded-xl text-xs font-bold border border-red-200 hover:bg-red-50"
                                >
                                  View Buyer Proof ↗
                                </a>
                              </div>
                            )}

                            {isArbitrator && !item.isResolved && (
                              <div className="space-y-3">
                                <p className="text-xs font-bold text-red-500 uppercase tracking-widest mb-2 text-center">Arbitrator Resolution Tool</p>
                                <button
                                  onClick={() => handleResolve(item.id, item.amount, 0)}
                                  className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 shadow-lg"
                                >
                                  Release to Farmer (100%)
                                </button>
                                <button
                                  onClick={() => handleResolve(item.id, 0, item.amount)}
                                  className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 shadow-lg"
                                >
                                  Refund to Buyer (100%)
                                </button>
                                <button
                                  onClick={() => {
                                    const split = Number(item.amount) / 2;
                                    handleResolve(item.id, split, split);
                                  }}
                                  className="w-full bg-gray-800 text-white py-3 rounded-xl font-bold hover:bg-black shadow-lg"
                                >
                                  Split 50/50
                                </button>
                              </div>
                            )}

                            {item.isResolved && (
                              <div className="bg-emerald-100 p-4 rounded-xl text-emerald-800 font-bold text-center flex items-center justify-center gap-2">
                                <Scale className="w-5 h-5" /> CASE RESOLVED BY ARBITRATOR
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            {isArbitrator && myEscrows.filter(e => e.isDisputed).length === 0 && (
              <div className="text-center py-20 bg-emerald-50/50 rounded-3xl border border-emerald-100">
                <Scale className="w-20 h-20 mx-auto mb-6 text-emerald-200" />
                <h3 className="text-2xl font-bold text-emerald-800 mb-2">Docket is Clear</h3>
                <p className="text-emerald-600">No active disputes require your attention at this time.</p>
              </div>
            )}
            {!isArbitrator && myEscrows.length === 0 && (
              <div className="text-center py-20 bg-gray-50/50 rounded-3xl border border-gray-100">
                <Sprout className="w-20 h-20 mx-auto mb-6 text-gray-300" />
                <h3 className="text-2xl font-bold text-gray-800 mb-2">No Transactions</h3>
                <p className="text-gray-600">Start trading to see your escrow history here.</p>
              </div>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

export default History;
