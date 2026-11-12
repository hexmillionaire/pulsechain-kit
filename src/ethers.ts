import { FallbackProvider, JsonRpcProvider, Network, type AbstractProvider } from 'ethers'
import { getChain, type PulseChainId } from './chains.js'

export interface PulseProviderOptions {
  /** Defaults to PulseChain mainnet (369). */
  chainId?: PulseChainId
  /** Override the RPC list. Defaults to the chain's public, keyless endpoints. */
  rpcUrls?: readonly string[]
}

/**
 * An ethers v6 provider for PulseChain. With more than one RPC URL it is a
 * FallbackProvider (quorum 1, tried in priority order); with one it is a plain
 * JsonRpcProvider. The network is static, so no extra `eth_chainId` round trips.
 */
export function createPulseProvider(options: PulseProviderOptions = {}): AbstractProvider {
  const chain = getChain(options.chainId ?? 369)
  if (!chain) throw new Error(`pulsechain-kit: unknown chain id ${options.chainId}`)
  const urls = options.rpcUrls ?? chain.rpcUrls.default.http
  if (urls.length === 0) throw new Error('pulsechain-kit: at least one RPC URL is required')
  const network = Network.from({ chainId: chain.id, name: chain.name })
  const providers = urls.map((url) => new JsonRpcProvider(url, network, { staticNetwork: network }))
  if (providers.length === 1) return providers[0]!
  return new FallbackProvider(
    providers.map((provider, i) => ({ provider, priority: i + 1, weight: 1 })),
    network,
    { quorum: 1 },
  )
}
