# pulsechain-kit

[![npm version](https://img.shields.io/npm/v/pulsechain-kit.svg)](https://www.npmjs.com/package/pulsechain-kit)
[![npm downloads](https://img.shields.io/npm/dm/pulsechain-kit.svg)](https://www.npmjs.com/package/pulsechain-kit)
[![license](https://img.shields.io/npm/l/pulsechain-kit.svg)](./LICENSE)

Chain settings, a hand-checked token list, PulseX addresses and a few small helpers for building on **PulseChain** with [viem](https://viem.sh) or [ethers](https://docs.ethers.org).

- **Zero runtime dependencies.** viem and ethers are optional peers; import only the entry you use.
- **No API keys.** Every endpoint is public. Clients fall back across the official RPC and community-run RPCs, so one endpoint going down does not take your app with it.
- **Knows the fork.** Each token says whether it is native, a fork copy (same address as Ethereum, different asset) or bridged from Ethereum (different address). No more mixing up HEX and eHEX.

```sh
npm install pulsechain-kit
```

## Quick start

### viem

```ts
import { createPulseClient, getSpotPrice, getTokenBalances } from 'pulsechain-kit/viem'
import { WPLS, DAI, HEX, PLSX } from 'pulsechain-kit'

const client = createPulseClient() // fallback RPCs + Multicall3 batching

const plsInDai = await getSpotPrice(client, WPLS, DAI) // PulseX v2 by default
const hexInPls = await getSpotPrice(client, HEX, WPLS, 'v1')

const [hex, plsx] = await getTokenBalances(client, '0xYourAddress', [HEX.address, PLSX.address])
```

The chain objects are plain data that match viem's `Chain` type, so they also work directly:

```ts
import { createPublicClient, http } from 'viem'
import { pulsechain } from 'pulsechain-kit'

const client = createPublicClient({ chain: pulsechain, transport: http() })
```

### ethers v6

```ts
import { Contract } from 'ethers'
import { createPulseProvider } from 'pulsechain-kit/ethers'
import { HEX, erc20Abi } from 'pulsechain-kit'

const provider = createPulseProvider() // FallbackProvider, static network
const hex = new Contract(HEX.address, erc20Abi, provider)
```

### No library at all

```ts
import { addChainParams, watchAssetParams, explorer, PLSX } from 'pulsechain-kit'

await window.ethereum.request({ method: 'wallet_addEthereumChain', params: [addChainParams()] })
await window.ethereum.request({ method: 'wallet_watchAsset', params: watchAssetParams(PLSX) })

explorer.tx('0x…')      // https://otter.pulsechain.com/tx/0x…
explorer.address('0x…') // https://otter.pulsechain.com/address/0x…
```

## What is inside

| Export | What it is |
|---|---|
| `pulsechain`, `pulsechainTestnetV4` | Chain definitions (369 and 943): RPCs, WebSockets, explorers, Multicall3, ENS registry |
| `PULSECHAIN_RPC_URLS` | Public keyless RPCs: official and PublicNode |
| `isPulseChain(id)`, `getChain(id)` | Accept a number, bigint, `'369'` or `'0x171'` |
| `tokens`, `WPLS`, `PLSX`, `INC`, `HEX`, `eHEX`, `DAI`, … | 16 core tokens with `decimals` and `origin` |
| `getToken('ehex')`, `getTokenByAddress()`, `tokensByOrigin()` | Lookups |
| `fromEthereum(address)` | The fork copy and the bridged version of an Ethereum token |
| `pulsex.v1`, `pulsex.v2`, `contracts` | PulseX routers and factories, WPLS, Multicall3, deposit contract |
| `erc20Abi`, `wplsAbi`, `pulsexFactoryAbi`, `pulsexPairAbi`, `pulsexRouterAbi` | Minimal typed ABIs |
| `explorer.tx/address/block/token` | Explorer links |
| `addChainParams()`, `watchAssetParams()` | Wallet request params |
| `pulsechain-kit/tokenlist.json` | The same tokens in Uniswap token-list format |

## Fork copies vs bridged tokens

PulseChain forked Ethereum's state, so every Ethereum token that existed at the fork has a copy on PulseChain **at the same address**. Assets bridged over later live at **new addresses**.

```ts
import { fromEthereum } from 'pulsechain-kit'

fromEthereum('0x6B175474E89094C44Da98b954EedeAC495271d0F') // DAI on Ethereum
// { forkCopy: pDAI (same address, not redeemable for DAI),
//   bridged:  DAI  (0xefD7…, "Dai from Ethereum") }
```

| | `HEX` | `eHEX` |
|---|---|---|
| Address | `0x2b59…eb39` (same as Ethereum) | `0x57fd…D225` |
| Origin | `fork-copy` | `bridged` |

## A note on prices

`getSpotPrice` reads one PulseX pool's reserves. It is fine for showing a price in a UI. It can be moved inside a single block, so do not use it as an oracle for anything that holds value.

## How the data was checked

- Chain settings match [ethereum-lists/chains](https://github.com/ethereum-lists/chains) and viem's built-in definitions.
- Token addresses and decimals were cross-checked against the community [Piteas token list](https://github.com/piteasio/app-tokens).
- PulseX router/factory pairs were read from the routers' constructor arguments on PulseScan.
- Tests assert every address is a valid EIP-55 checksum.

Found a mistake, or want a token added? Open an issue or PR. The core list stays small on purpose; for a long tail, load a full token list alongside it.

## License

MIT
