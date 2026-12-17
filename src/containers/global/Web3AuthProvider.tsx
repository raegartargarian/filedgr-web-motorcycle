// The Web3Auth session lifecycle (init, rehydration, redirect-return handling,
// user normalisation, logout) lives in @filedgr/web-core/auth. This file keeps
// only the dealership demo's env/chain/login-method configuration and hands it
// to the shared provider via `buildOptions`. Consumers keep importing
// `useWeb3Auth` and `<Web3AuthProvider>` from here.
import { isProduction } from "@/shared/constants/env";
import {
  FILEDGR_MODAL_CONFIG,
  Web3AuthProvider as CoreWeb3AuthProvider,
  useWeb3Auth,
} from "@filedgr/web-core/auth";
import {
  CHAIN_NAMESPACES,
  WEB3AUTH_NETWORK,
  Web3AuthOptions,
} from "@web3auth/modal";
import React from "react";

export { useWeb3Auth };
export type { Web3AuthContextType } from "@filedgr/web-core/auth";

// Web3Auth v11 sends this logo to its server when an email code is requested,
// and the server rejects anything that is not a public https URL. A local dev
// server (http://localhost) therefore uses the copy on the Filedgr web app.
const LOGO_URL = `${
  window.location.protocol === "https:"
    ? window.location.origin
    : "https://app.filedgr.network"
}/filedgr-owl.png`;

const clientId = import.meta.env.VITE_AUTH_CLIENT_ID;

const buildOptions = (): Web3AuthOptions => {
  const chainConfig = {
    chainNamespace: CHAIN_NAMESPACES.EIP155,
    chainId: isProduction
      ? "0x89" // hex of 137, mainnet
      : "0x13882", // hex of 80002, polygon amoy testnet
    rpcTarget: isProduction
      ? import.meta.env.VITE_POLYGON_MAINNET_RPC
      : import.meta.env.VITE_POLYGON_AMOY_RPC,
    displayName: isProduction ? "Polygon" : "Polygon Amoy Testnet",
    blockExplorerUrl: isProduction
      ? "https://polygonscan.com/"
      : "https://amoy.polygonscan.com/",
    ticker: "POL",
    tickerName: "Polygon Ecosystem Token",
    logo: "https://cryptologos.cc/logos/polygon-matic-logo.png",
  };

  return {
    clientId,
    web3AuthNetwork: isProduction
      ? WEB3AUTH_NETWORK.SAPPHIRE_MAINNET
      : WEB3AUTH_NETWORK.SAPPHIRE_DEVNET,
    chains: [chainConfig],
    defaultChainId: chainConfig.chainId,
    uiConfig: {
      // Without these the modal shows the old owl set in the Web3Auth dashboard.
      logoLight: LOGO_URL,
      logoDark: LOGO_URL,
      theme: {
        primary: "#1B9A85",
        onPrimary: "#FFFFFF",
      },
    },
    // Google + Email, shared with the other Filedgr apps.
    modalConfig: FILEDGR_MODAL_CONFIG,
  };
};

// HashRouter: the route is the hash, not the pathname.
const getReturnPath = () => window.location.hash.slice(1) || "/";

export const Web3AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <CoreWeb3AuthProvider
    buildOptions={buildOptions}
    // Sign-in navigates this tab instead of opening a popup, as in
    // filedgr-web-app. `login()` therefore never resolves for Google/email:
    // web-core stashes the current route before leaving and
    // <PostLoginRedirect> returns to it.
    loginMode="redirect"
    getReturnPath={getReturnPath}
  >
    {children}
  </CoreWeb3AuthProvider>
);
