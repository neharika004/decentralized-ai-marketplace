import React, { useState, useEffect } from "react";
import { connectWallet, getMarketplace } from "./utils/contract";
import ModelCard from "./components/ModelCard";
import axios from "axios";
import { ethers } from "ethers";

const MARKETPLACE_ADDRESS = process.env.REACT_APP_MARKETPLACE_ADDRESS || ""; // set in .env.local
const TOKEN_ADDRESS = process.env.REACT_APP_TOKEN_ADDRESS || ""; // set after deploy
const GATEWAY_URL = process.env.REACT_APP_GATEWAY_URL || "http://localhost:3001";

const demoModelsLocal = [
  { id: 1, name: "Summarizer", price: "1", metadata: "Summarize long text", endpoint: "http://localhost:8001/summarize" },
  { id: 2, name: "Sentiment", price: "1", metadata: "Sentiment analysis", endpoint: "http://localhost:8001/sentiment" }
];

export default function App() {
  const [account, setAccount] = useState(null);
  const [signer, setSigner] = useState(null);
  const [message, setMessage] = useState("");
  const [models, setModels] = useState(demoModelsLocal);

  useEffect(() => {
    // optionally we can fetch on-chain models if available
  }, []);

  const handleConnect = async () => {
    try {
      const { provider, signer, address } = await connectWallet();
      setSigner(signer);
      setAccount(address);
      setMessage("Connected: " + address);
    } catch (e) {
      alert(e.message || e);
    }
  };

  const approveToken = async (amountUnits) => {
    if (!signer) throw new Error("Connect wallet first");
    if (!TOKEN_ADDRESS || !MARKETPLACE_ADDRESS) throw new Error("TOKEN_ADDRESS or MARKETPLACE_ADDRESS not set in env");
    const erc20Abi = [
      "function approve(address spender, uint256 amount) external returns (bool)",
      "function allowance(address owner, address spender) view returns (uint256)"
    ];
    const token = new ethers.Contract(TOKEN_ADDRESS, erc20Abi, signer);
    const amount = ethers.utils.parseUnits(String(amountUnits), 18);
    const tx = await token.approve(MARKETPLACE_ADDRESS, amount);
    setMessage("Approving token...");
    await tx.wait();
    setMessage("Approved.");
  };

  const onRun = async (model) => {
    try {
      setMessage("Starting run flow...");
      if (!signer) throw new Error("Connect wallet");

      // Approve if needed (fast path: approve 10 tokens)
      await approveToken(10);

      const marketplace = getMarketplace(MARKETPLACE_ADDRESS, signer);

      // clientTxHash can be something unique, we'll use timestamp
      const clientTxHash = "frontend-" + Date.now();

      setMessage("Sending payAndRun transaction...");
      const tx = await marketplace.payAndRun(model.id, clientTxHash);
      setMessage("Transaction sent, waiting for confirmation...");
      const receipt = await tx.wait();
      setMessage("Tx confirmed: " + tx.hash + ". Verifying and calling model...");

      // call gateway with tx.hash and model endpoint & prompt
      const promptText = window.prompt(`Enter text for ${model.name}:`, "This is a sample article text to summarize.");
      const resp = await axios.post(`${GATEWAY_URL}/runModel`, {
        modelId: model.id,
        txHash: tx.hash,
        endpoint: model.endpoint,
        prompt: promptText
      }, { timeout: 120000 });

      // Use a template literal to avoid unterminated-string issues
      setMessage(`Model result:\n${JSON.stringify(resp.data.result, null, 2)}`);
    } catch (e) {
      console.error(e);
      alert(e.message || e);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h1>Decentralized AI Marketplace — PoC</h1>
      {!account ? <button onClick={handleConnect}>Connect MetaMask</button> : <div>Connected: {account}</div>}
      <hr />
      <div>
        {models.map(m => <ModelCard key={m.id} model={m} onRun={onRun} />)}
      </div>
      <hr />
      <pre style={{ whiteSpace: 'pre-wrap' }}>{message}</pre>
    </div>
  );
}
