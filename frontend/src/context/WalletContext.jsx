import { createContext, useContext, useCallback, useState, useEffect } from "react";
import { ethers } from "ethers";
import {
  GANACHE_CHAIN_ID,
  GANACHE_RPC,
  DID_REGISTRY_ADDRESS,
  didABI
} from "../utils/contracts";

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [did, setDid] = useState(null);
  const [error, setError] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const isGanache = chainId === "0x539" || chainId === "0x1691" || chainId === "1337" || chainId === "5777";

  const connect = useCallback(async () => {
    if (typeof window.ethereum === "undefined") {
      setError("MetaMask is not installed");
      return;
    }
    setError(null);
    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const prov = new ethers.BrowserProvider(window.ethereum);
      const net = await prov.getNetwork();
      const chId = "0x" + net.chainId.toString(16);
      setChainId(chId);
      setProvider(prov);
      setSigner(await prov.getSigner());
      setAccount(accounts[0] || null);
      setDid(null);

      // Check for DID if registry is deployed
      if (DID_REGISTRY_ADDRESS && DID_REGISTRY_ADDRESS !== "0x0000000000000000000000000000000000000000") {
        try {
          // Use a read-only provider for checking DID to avoid signer issues if locked? 
          // Actually existing code used signer, sticking to it.
          const didContract = new ethers.Contract(DID_REGISTRY_ADDRESS, didABI, await prov.getSigner());
          const d = await didContract.getDID(accounts[0]);
          if (d && d.length > 0) setDid(d);
        } catch (err) {
            console.warn("Failed to fetch DID:", err);
        }
      }
    } catch (e) {
      if (e.code === 4001) setError("Connection rejected");
      else setError(e.message || "Failed to connect");
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAccount(null);
    setChainId(null);
    setProvider(null);
    setSigner(null);
    setDid(null);
    setError(null);
  }, []);

  const switchToGanache = useCallback(async () => {
    if (typeof window.ethereum === "undefined") return;
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: GANACHE_CHAIN_ID }]
      });
    } catch (e) {
      if (e.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: GANACHE_CHAIN_ID,
            chainName: "Ganache Local",
            nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
            rpcUrls: [GANACHE_RPC]
          }]
        });
      } else {
        setError(e.message || "Failed to switch network");
      }
    }
  }, []);

  useEffect(() => {
    if (!window.ethereum) return;
    const onAccountsChanged = (accounts) => {
      if (!accounts.length) disconnect();
      else connect();
    };
    const onChainChanged = () => window.location.reload();

    window.ethereum.on("accountsChanged", onAccountsChanged);
    window.ethereum.on("chainChanged", onChainChanged);
    return () => {
      window.ethereum?.removeListener?.("accountsChanged", onAccountsChanged);
      window.ethereum?.removeListener?.("chainChanged", onChainChanged);
    };
  }, [connect, disconnect]);

  const value = {
    account,
    chainId,
    provider,
    signer,
    did,
    setDid,
    error,
    setError,
    isConnecting,
    isGanache,
    connect,
    disconnect,
    switchToGanache
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}
