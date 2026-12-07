import { describe, expect, it } from 'vitest'
import { FallbackProvider, JsonRpcProvider } from 'ethers'
import { createPulseProvider } from '../src/ethers.js'

describe('ethers provider', () => {
  it('is a FallbackProvider over the public RPCs by default', async () => {
    const p = createPulseProvider()
    expect(p).toBeInstanceOf(FallbackProvider)
    expect((p as FallbackProvider).providerConfigs.length).toBe(2)
    p.destroy()
  })
  it('is a plain JsonRpcProvider with a static network for a single URL', async () => {
    const p = createPulseProvider({ chainId: 943, rpcUrls: ['https://example.invalid'] })
    expect(p).toBeInstanceOf(JsonRpcProvider)
    expect((await p.getNetwork()).chainId).toBe(943n) // resolves without any network request
    p.destroy()
  })
  it('rejects an empty RPC list', () => {
    expect(() => createPulseProvider({ rpcUrls: [] })).toThrow(/RPC URL/)
  })
})
