import { ethers } from "ethers";
import MarketplaceABI from "./MarketplaceABI.json";

export async function connectWallet() {
  if (!window.ethereum) throw new Error("MetaMask not found");
  await window.ethereum.request({ method: "eth_requestAccounts" });
  const provider = new ethers.providers.Web3Provider(window.ethereum);
  const signer = provider.getSigner();
  const address = await signer.getAddress();
  return { provider, signer, address };
}

export function getMarketplace(address, signerOrProvider) {
  return new ethers.Contract(address, MarketplaceABI, signerOrProvider);
}
