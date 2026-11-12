import { describe, expect, it } from 'vitest'
import {
  createPublicClient, custom, decodeFunctionData, encodeFunctionResult, zeroAddress,
  type Chain, type Hex,
} from 'viem'
import { erc20Abi, pulsexFactoryAbi, pulsexPairAbi, pulsex, WPLS, DAI, HEX, PLSX } from '../src/index.js'
import {
  createPulseClient, getPairReserves, getSpotPrice, getTokenBalances, pulsechain, pulsechainTestnetV4,
} from '../src/viem.js'

// Compile-time proof that the plain objects satisfy viem's Chain type.
const _a: Chain = pulsechain
const _b: Chain = pulsechainTestnetV4
void _a; void _b

const PAIR = '0x00000000000000000000000000000000000000AA' as const

/** A fake node: answers eth_call for the factory, one pair, and ERC-20 balanceOf. */
function mockClient(opts: { pairExists?: boolean; reserve0?: bigint; reserve1?: bigint } = {}) {
  const { pairExists = true, reserve0 = 0n, reserve1 = 0n } = opts
  const calls: string[] = []
  const client = createPublicClient({
    chain: pulsechain as Chain,
    transport: custom({
      async request({ method, params }: { method: string; params: [{ to: Hex; data: Hex }] }) {
        if (method !== 'eth_call') throw new Error(`unexpected ${method}`)
        const { to, data } = params[0]
        calls.push(to.toLowerCase())
        if (to.toLowerCase() === pulsex.v2.factory.toLowerCase() || to.toLowerCase() === pulsex.v1.factory.toLowerCase()) {
          decodeFunctionData({ abi: pulsexFactoryAbi, data })
          return encodeFunctionResult({ abi: pulsexFactoryAbi, functionName: 'getPair', result: pairExists ? PAIR : zeroAddress })
        }
        if (to.toLowerCase() === PAIR.toLowerCase()) {
          return encodeFunctionResult({ abi: pulsexPairAbi, functionName: 'getReserves', result: [reserve0, reserve1, 0] })
        }
        const { args } = decodeFunctionData({ abi: erc20Abi, data })
        // balance = last byte of the token address, so each token gets a distinct value
        void args
        return encodeFunctionResult({ abi: erc20Abi, functionName: 'balanceOf', result: BigInt(parseInt(to.slice(-2), 16)) })
      },
    }),
  })
  return { client, calls }
}

describe('viem helpers', () => {
  it('creates a client on PulseChain with fallback RPCs', () => {
    const client = createPulseClient()
    expect(client.chain?.id).toBe(369)
    expect(client.transport.type).toBe('fallback')
    expect(createPulseClient({ chain: pulsechainTestnetV4 as Chain }).chain?.id).toBe(943)
    expect(() => createPulseClient({ rpcUrls: [] })).toThrow(/RPC URL/)
  })

  it('reads balances in the order given', async () => {
    const { client } = mockClient()
    const out = await getTokenBalances(client, zeroAddress, [WPLS.address, HEX.address])
    expect(out).toEqual([0x27n, 0x39n])
  })

  it('maps reserves to the caller token order regardless of pair sort order', async () => {
    // WPLS (0xA107…) < DAI (0xefD7…), so WPLS is token0.
    const { client } = mockClient({ reserve0: 1000n, reserve1: 5n })
    expect(await getPairReserves(client, WPLS.address, DAI.address)).toEqual({ pair: PAIR, reserveA: 1000n, reserveB: 5n })
    expect(await getPairReserves(client, DAI.address, WPLS.address)).toEqual({ pair: PAIR, reserveA: 5n, reserveB: 1000n })
  })

  it('uses the v1 factory when asked', async () => {
    const { client, calls } = mockClient()
    await getPairReserves(client, WPLS.address, DAI.address, 'v1')
    expect(calls[0]).toBe(pulsex.v1.factory.toLowerCase())
  })

  it('returns null when the pair is missing or empty', async () => {
    expect(await getPairReserves(mockClient({ pairExists: false }).client, WPLS.address, DAI.address)).toBeNull()
    expect(await getSpotPrice(mockClient({ pairExists: false }).client, WPLS, DAI)).toBeNull()
    expect(await getSpotPrice(mockClient().client, WPLS, DAI)).toBeNull()
  })

  it('prices with equal decimals', async () => {
    // 1,000,000 WPLS vs 50 DAI -> 0.00005 DAI per PLS
    const { client } = mockClient({ reserve0: 1_000_000n * 10n ** 18n, reserve1: 50n * 10n ** 18n })
    expect(await getSpotPrice(client, WPLS, DAI)).toBeCloseTo(0.00005, 12)
    expect(await getSpotPrice(client, DAI, WPLS)).toBeCloseTo(20_000, 6)
  })

  it('prices across different decimals (HEX has 8, PLSX has 18)', async () => {
    // HEX (0x2b59…) < PLSX (0x95B3…): reserve0 = 100 HEX, reserve1 = 40,000 PLSX -> 400 PLSX per HEX
    const { client } = mockClient({ reserve0: 100n * 10n ** 8n, reserve1: 40_000n * 10n ** 18n })
    expect(await getSpotPrice(client, HEX, PLSX)).toBeCloseTo(400, 9)
    expect(await getSpotPrice(client, PLSX, HEX)).toBeCloseTo(0.0025, 12)
  })
})
