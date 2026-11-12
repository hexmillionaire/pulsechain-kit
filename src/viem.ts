import {
  createPublicClient,
  fallback,
  http,
  zeroAddress,
  type Chain,
  type PublicClient,
} from 'viem'
import { erc20Abi, pulsexFactoryAbi, pulsexPairAbi } from './abis.js'
import { pulsechain, pulsechainTestnetV4 } from './chains.js'
import { pulsex, type PulseXVersion } from './contracts.js'
import type { Address, Token } from './tokens.js'

export { pulsechain, pulsechainTestnetV4 }

/** Anything with viem's read actions: a PublicClient, or a wallet client extended with publicActions. */
export type ReadClient = Pick<PublicClient, 'readContract' | 'getBalance'>

export interface PulseClientOptions {
  /** Defaults to PulseChain mainnet. */
  chain?: Chain
  /** Override the RPC list. Defaults to the chain's public, keyless endpoints, tried in order. */
  rpcUrls?: readonly string[]
  /** Batch reads through Multicall3. Default true. */
  multicall?: boolean
}

/**
 * A viem public client for PulseChain that falls back across several public RPCs,
 * so one endpoint going down does not take your app with it.
 */
export function createPulseClient(options: PulseClientOptions = {}): PublicClient {
  const chain = options.chain ?? (pulsechain as Chain)
  const urls = options.rpcUrls ?? chain.rpcUrls.default.http
  if (urls.length === 0) throw new Error('pulsechain-kit: at least one RPC URL is required')
  return createPublicClient({
    chain,
    transport: fallback(urls.map((url) => http(url))),
    batch: { multicall: options.multicall ?? true },
  })
}

/** Raw ERC-20 balances for `owner`, in the order given. */
export async function getTokenBalances(
  client: ReadClient,
  owner: Address,
  tokenAddresses: readonly Address[],
): Promise<bigint[]> {
  return Promise.all(
    tokenAddresses.map((address) =>
      client.readContract({ address, abi: erc20Abi, functionName: 'balanceOf', args: [owner] }),
    ),
  )
}

export interface PairReserves {
  pair: Address
  /** Reserve of `tokenA`, raw units. */
  reserveA: bigint
  /** Reserve of `tokenB`, raw units. */
  reserveB: bigint
}

/** Reserves of the PulseX pair for two tokens, or `null` when no pair exists. */
export async function getPairReserves(
  client: ReadClient,
  tokenA: Address,
  tokenB: Address,
  version: PulseXVersion = 'v2',
): Promise<PairReserves | null> {
  const pair = await client.readContract({
    address: pulsex[version].factory,
    abi: pulsexFactoryAbi,
    functionName: 'getPair',
    args: [tokenA, tokenB],
  })
  if (pair === zeroAddress) return null
  const [reserve0, reserve1] = await client.readContract({
    address: pair,
    abi: pulsexPairAbi,
    functionName: 'getReserves',
  })
  // Pairs sort tokens by address: token0 is the numerically lower one.
  const aIsToken0 = BigInt(tokenA) < BigInt(tokenB)
  return {
    pair,
    reserveA: aIsToken0 ? reserve0 : reserve1,
    reserveB: aIsToken0 ? reserve1 : reserve0,
  }
}

/**
 * Spot price of one whole `base` token in `quote` tokens, from PulseX pool reserves.
 * Returns `null` when the pair does not exist or is empty.
 *
 * This is a display price from a single pool. It can be moved within a block,
 * so do not use it as an oracle for anything that holds value.
 */
export async function getSpotPrice(
  client: ReadClient,
  base: Pick<Token, 'address' | 'decimals'>,
  quote: Pick<Token, 'address' | 'decimals'>,
  version: PulseXVersion = 'v2',
): Promise<number | null> {
  const r = await getPairReserves(client, base.address, quote.address, version)
  if (!r || r.reserveA === 0n || r.reserveB === 0n) return null
  // Scale to 18 extra digits before dividing so small prices keep precision.
  const scaled = (r.reserveB * 10n ** BigInt(base.decimals) * 10n ** 18n) / (r.reserveA * 10n ** BigInt(quote.decimals))
  return Number(scaled) / 1e18
}
