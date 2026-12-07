import { createPulseClient, getSpotPrice, getPairReserves } from './dist/viem.js'
import { createPulseProvider } from './dist/ethers.js'
import { tokens, WPLS, DAI, HEX, eHEX, PLSX, INC, USDC, pulsex, erc20Abi, pulsexRouterAbi, PULSECHAIN_RPC_URLS } from './dist/index.js'
import { createPublicClient, http } from 'viem'
import { pulsechain } from './dist/index.js'

// each RPC individually
for (const url of PULSECHAIN_RPC_URLS) {
  try {
    const c = createPublicClient({ chain: pulsechain, transport: http(url, { timeout: 15000 }) })
    console.log('rpc', url, 'chainId', await c.getChainId(), 'block', await c.getBlockNumber())
  } catch (e) { console.log('rpc', url, 'FAILED', e.shortMessage ?? e.message) }
}
const client = createPulseClient()
// every token: on-chain symbol + decimals vs ours
for (const t of tokens) {
  try {
    const [sym, dec] = await Promise.all([
      client.readContract({ address: t.address, abi: erc20Abi, functionName: 'symbol' }),
      client.readContract({ address: t.address, abi: erc20Abi, functionName: 'decimals' }),
    ])
    console.log(dec === t.decimals ? 'OK  ' : 'DIFF', t.symbol.padEnd(6), 'onchain:', sym, dec)
  } catch (e) { console.log('ERR ', t.symbol, e.shortMessage ?? e.message) }
}
// routers -> factory / WPLS
for (const v of ['v1', 'v2']) {
  const f = await client.readContract({ address: pulsex[v].router, abi: pulsexRouterAbi, functionName: 'factory' })
  const w = await client.readContract({ address: pulsex[v].router, abi: pulsexRouterAbi, functionName: 'WPLS' })
  console.log(v, 'factory match', f === pulsex[v].factory, 'wpls match', w === WPLS.address)
}
console.log('PLS in DAI v1', await getSpotPrice(client, WPLS, DAI, 'v1'), 'v2', await getSpotPrice(client, WPLS, DAI, 'v2'))
console.log('HEX in DAI v1', await getSpotPrice(client, HEX, DAI, 'v1'), ' HEX in PLS v1', await getSpotPrice(client, HEX, WPLS, 'v1'))
console.log('eHEX in PLS v1', await getSpotPrice(client, eHEX, WPLS, 'v1'), ' PLSX in PLS v1', await getSpotPrice(client, PLSX, WPLS, 'v1'), ' INC in PLS v1', await getSpotPrice(client, INC, WPLS, 'v1'))
console.log('USDC in DAI v1', await getSpotPrice(client, USDC, DAI, 'v1'))
console.log('reserves WPLS/DAI v1', await getPairReserves(client, WPLS.address, DAI.address, 'v1'))
const p = createPulseProvider()
console.log('ethers block', await p.getBlockNumber()); p.destroy()
