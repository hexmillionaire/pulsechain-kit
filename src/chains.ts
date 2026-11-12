/**
 * Chain definitions as plain objects. They are structurally compatible with
 * viem's `Chain` type, so you can pass them straight to `createPublicClient`
 * without this package importing viem.
 */

/** Public, keyless RPC endpoints, official first, then community-run. */
export const PULSECHAIN_RPC_URLS = [
  'https://rpc.pulsechain.com',
  'https://pulsechain-rpc.publicnode.com',
  'https://rpc-pulsechain.g4mm4.io',
] as const

export const PULSECHAIN_WS_URLS = [
  'wss://ws.pulsechain.com',
  'wss://pulsechain-rpc.publicnode.com',
] as const

export const PULSECHAIN_TESTNET_V4_RPC_URLS = [
  'https://rpc.v4.testnet.pulsechain.com',
  'https://pulsechain-testnet-rpc.publicnode.com',
  'https://rpc-testnet-pulsechain.g4mm4.io',
] as const

export const PULSECHAIN_TESTNET_V4_WS_URLS = [
  'wss://ws.v4.testnet.pulsechain.com',
  'wss://pulsechain-testnet-rpc.publicnode.com',
] as const

const sharedContracts = {
  ensRegistry: { address: '0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e' },
  multicall3: {
    address: '0xcA11bde05977b3631167028862bE2a173976CA11',
    blockCreated: 14353601,
  },
} as const

export const pulsechain = {
  id: 369,
  name: 'PulseChain',
  nativeCurrency: { name: 'Pulse', symbol: 'PLS', decimals: 18 },
  testnet: false,
  blockTime: 10_000,
  rpcUrls: {
    default: { http: PULSECHAIN_RPC_URLS, webSocket: PULSECHAIN_WS_URLS },
  },
  blockExplorers: {
    default: { name: 'Otterscan', url: 'https://otter.pulsechain.com' },
    pulsescan: {
      name: 'PulseScan',
      url: 'https://ipfs.scan.pulsechain.com',
      apiUrl: 'https://api.scan.pulsechain.com/api',
    },
  },
  contracts: sharedContracts,
} as const

export const pulsechainTestnetV4 = {
  id: 943,
  name: 'PulseChain Testnet v4',
  nativeCurrency: { name: 'Test Pulse', symbol: 'tPLS', decimals: 18 },
  testnet: true,
  blockTime: 10_000,
  rpcUrls: {
    default: {
      http: PULSECHAIN_TESTNET_V4_RPC_URLS,
      webSocket: PULSECHAIN_TESTNET_V4_WS_URLS,
    },
  },
  blockExplorers: {
    default: {
      name: 'PulseScan',
      url: 'https://scan.v4.testnet.pulsechain.com',
      apiUrl: 'https://scan.v4.testnet.pulsechain.com/api',
    },
  },
  contracts: sharedContracts,
} as const

export type PulseChain = typeof pulsechain | typeof pulsechainTestnetV4
export type PulseChainId = PulseChain['id']

export const PULSECHAIN_ID = 369
export const PULSECHAIN_TESTNET_V4_ID = 943

/** Last Ethereum block before the PulseChain fork. State up to here is shared with Ethereum. */
export const ETHEREUM_FORK_BLOCK = 17232999

export const chains = [pulsechain, pulsechainTestnetV4] as const

/** True for PulseChain mainnet (369) or Testnet v4 (943). Accepts number, bigint, decimal or 0x hex string. */
export function isPulseChain(chainId: number | bigint | string): boolean {
  const id = normalizeChainId(chainId)
  return id === PULSECHAIN_ID || id === PULSECHAIN_TESTNET_V4_ID
}

export function getChain(chainId: number | bigint | string): PulseChain | undefined {
  const id = normalizeChainId(chainId)
  return chains.find((c) => c.id === id)
}

function normalizeChainId(chainId: number | bigint | string): number {
  if (typeof chainId === 'string') return Number(chainId.trim())
  return Number(chainId)
}
