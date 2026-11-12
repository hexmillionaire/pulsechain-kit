import { describe, expect, it } from 'vitest'
import { getAddress, isAddress } from 'viem'
import {
  addChainParams, chains, contracts, explorer, fromEthereum, getChain, getToken,
  getTokenByAddress, isPulseChain, pulsechain, pulsex, tokens, tokensByOrigin, watchAssetParams,
  eHEX, HEX, DAI, pDAI,
} from '../src/index.js'

const flatten = (o: unknown): string[] =>
  typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(flatten) : []

describe('addresses', () => {
  it('every token address is a valid EIP-55 checksum', () => {
    for (const t of tokens) {
      expect(isAddress(t.address), t.symbol).toBe(true)
      expect(getAddress(t.address), t.symbol).toBe(t.address)
      if (t.ethereumAddress) expect(getAddress(t.ethereumAddress), t.symbol).toBe(t.ethereumAddress)
    }
  })
  it('every contract address is a valid EIP-55 checksum', () => {
    for (const a of flatten(contracts)) expect(getAddress(a)).toBe(a)
    for (const c of chains) for (const a of [c.contracts.multicall3.address, c.contracts.ensRegistry.address]) expect(getAddress(a)).toBe(a)
  })
  it('has no duplicate symbols or addresses', () => {
    expect(new Set(tokens.map((t) => t.symbol.toLowerCase())).size).toBe(tokens.length)
    expect(new Set(tokens.map((t) => t.address.toLowerCase())).size).toBe(tokens.length)
  })
})

describe('token origins', () => {
  it('bridged tokens carry an Ethereum address that differs from their PulseChain address', () => {
    for (const t of tokensByOrigin('bridged')) {
      expect(t.ethereumAddress, t.symbol).toBeDefined()
      expect(t.ethereumAddress!.toLowerCase()).not.toBe(t.address.toLowerCase())
    }
  })
  it('HEX and eHEX are different tokens, linked through the Ethereum address', () => {
    expect(HEX.address).not.toBe(eHEX.address)
    expect(eHEX.ethereumAddress).toBe(HEX.address)
    expect(fromEthereum(HEX.address)).toEqual({ forkCopy: HEX, bridged: eHEX })
    expect(fromEthereum(pDAI.address.toLowerCase())).toEqual({ forkCopy: pDAI, bridged: DAI })
    expect(fromEthereum('0x0000000000000000000000000000000000000001')).toEqual({})
  })
  it('looks tokens up case-insensitively', () => {
    expect(getToken('EHEX')).toBe(eHEX)
    expect(getToken('nope')).toBeUndefined()
    expect(getTokenByAddress(eHEX.address.toUpperCase().replace('0X', '0x'))).toBe(eHEX)
  })
})

describe('chains', () => {
  it('recognises chain ids in every common shape', () => {
    for (const id of [369, 369n, '369', '0x171', 943, '0x3af']) expect(isPulseChain(id)).toBe(true)
    for (const id of [1, '0x1', 'abc', 0]) expect(isPulseChain(id)).toBe(false)
    expect(getChain('0x171')).toBe(pulsechain)
  })
  it('uses https/wss RPC URLs only', () => {
    for (const c of chains) {
      for (const u of c.rpcUrls.default.http) expect(u).toMatch(/^https:\/\//)
      for (const u of c.rpcUrls.default.webSocket) expect(u).toMatch(/^wss:\/\//)
    }
  })
  it('builds wallet params', () => {
    const p = addChainParams()
    expect(p.chainId).toBe('0x171')
    expect(p.nativeCurrency.symbol).toBe('PLS')
    expect(p.rpcUrls.length).toBeGreaterThan(1)
    expect(addChainParams(943).chainId).toBe('0x3af')
    expect(watchAssetParams(eHEX).options).toEqual({ address: eHEX.address, symbol: 'eHEX', decimals: 8 })
  })
  it('builds explorer links', () => {
    expect(explorer.tx('0xabc')).toBe('https://otter.pulsechain.com/tx/0xabc')
    expect(explorer.address('0x1', { chainId: 943 })).toBe('https://scan.v4.testnet.pulsechain.com/address/0x1')
    expect(explorer.block(5n, { baseUrl: 'https://x.io/' })).toBe('https://x.io/block/5')
  })
  it('PulseX routers and factories differ per version', () => {
    expect(pulsex.v1.router).not.toBe(pulsex.v2.router)
    expect(pulsex.v1.factory).not.toBe(pulsex.v2.factory)
  })
})
