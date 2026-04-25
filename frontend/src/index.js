import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./LandingPage";  // New landing page
import App from "./App";                  // Create listing page
import ListingsPage from "./ListingsPage";
import History from "./History";
import DatabaseView from "./DatabaseView";
import { WalletProvider } from "./context/WalletContext";
import "./index.css";

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <BrowserRouter>
    <WalletProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />           {/* Landing page */}
        <Route path="/create" element={<App />} />             {/* Create listing */}
        <Route path="/listings" element={<ListingsPage />} />  {/* Browse listings */}
        <Route path="/history" element={<History />} />        {/* Transaction history */}
        <Route path="/database" element={<DatabaseView />} />  {/* Database View */}
      </Routes>
    </WalletProvider>
  </BrowserRouter>
);
