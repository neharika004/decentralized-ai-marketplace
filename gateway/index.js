require("dotenv").config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");
const { ethers } = require("ethers");
const ABI = require("./MarketplaceABI.json");

const app = express();
app.use(cors());
app.use(express.json());

const RPC_URL = process.env.RPC_URL || "http://127.0.0.1:8545"; // hardhat node
const MARKETPLACE_ADDRESS = process.env.MARKETPLACE_ADDRESS;
if (!MARKETPLACE_ADDRESS) {
  console.error("Set MARKETPLACE_ADDRESS in .env");
  process.exit(1);
}

const provider = new ethers.providers.JsonRpcProvider(RPC_URL);
const marketplace = new ethers.Contract(MARKETPLACE_ADDRESS, ABI, provider);

// POST /runModel
// body: { modelId, txHash, endpoint, prompt }
app.post("/runModel", async (req, res) => {
  try {
    const { modelId, txHash, endpoint, prompt } = req.body;
    if (!modelId || !txHash || !endpoint || !prompt) return res.status(400).send("missing fields");

    // Get tx receipt to find logs
    const receipt = await provider.getTransactionReceipt(txHash);
    if (!receipt) return res.status(400).send("tx receipt not found yet");

    // Filter ModelRun events and find one matching modelId
    const iface = new ethers.utils.Interface(ABI);
    const modelRunEventSig = iface.getEventTopic("ModelRun");

    // find ModelRun log
    const logs = receipt.logs.filter(l => l.topics[0] === modelRunEventSig);
    let found = false;
    for (const log of logs) {
      const parsed = iface.parseLog(log);
      const eventModelId = parsed.args.id.toNumber();
      const clientTxHash = parsed.args.clientTxHash;
      if (eventModelId === Number(modelId)) {
        found = true;
        break;
      }
    }
    if (!found) return res.status(400).send("ModelRun event not present for this tx/modelId");

    // forward to worker endpoint
    const resp = await axios.post(endpoint, { prompt });
    return res.json({ ok: true, result: resp.data });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message || String(e) });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Gateway running on ${PORT}`));
