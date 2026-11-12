import { getChain, type PulseChainId } from './chains.js'
import type { Token } from './tokens.js'

/** Params for `wallet_addEthereumChain` (EIP-3085), ready to send to MetaMask, Rabby, etc. */
export function addChainParams(chainId: PulseChainId = 369) {
  const chain = getChain(chainId)
  if (!chain) throw new Error(`pulsechain-kit: unknown chain id ${chainId}`)
  return {
    chainId: `0x${chain.id.toString(16)}`,
    chainName: chain.name,
    nativeCurrency: { ...chain.nativeCurrency },
    rpcUrls: [...chain.rpcUrls.default.http],
    blockExplorerUrls: [chain.blockExplorers.default.url],
  }
}

/** Params for `wallet_watchAsset` (EIP-747) so a wallet shows the token. */
export function watchAssetParams(token: Token, image?: string) {
  return {
    type: 'ERC20' as const,
    options: {
      address: token.address,
      symbol: token.symbol,
      decimals: token.decimals,
      ...(image ? { image } : {}),
    },
  }
}
