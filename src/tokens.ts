import { PULSECHAIN_ID } from './chains.js'

export type Address = `0x${string}`

/**
 * Where a token on PulseChain comes from. This is the thing people get wrong:
 *
 * - `native`     deployed on (or the canonical asset of) PulseChain, e.g. WPLS, PLSX, INC.
 * - `fork-copy`  existed on Ethereum at the fork, so a copy lives on PulseChain at the
 *                SAME address. Not redeemable for the Ethereum asset (pDAI is not DAI).
 * - `bridged`    the Ethereum asset bridged over the official PulseChain bridge,
 *                at a DIFFERENT address ("... from Ethereum", e.g. eHEX).
 */
export type TokenOrigin = 'native' | 'fork-copy' | 'bridged'

export interface Token {
  readonly chainId: 369
  readonly address: Address
  readonly symbol: string
  readonly name: string
  readonly decimals: number
  readonly origin: TokenOrigin
  /** For `bridged` tokens: the address of the underlying asset on Ethereum mainnet. */
  readonly ethereumAddress?: Address
}

const t = (
  symbol: string,
  name: string,
  address: Address,
  decimals: number,
  origin: TokenOrigin,
  ethereumAddress?: Address,
): Token => ({
  chainId: PULSECHAIN_ID,
  address,
  symbol,
  name,
  decimals,
  origin,
  ...(ethereumAddress ? { ethereumAddress } : {}),
})

export const WPLS = t('WPLS', 'Wrapped Pulse', '0xA1077a294dDE1B09bB078844df40758a5D0f9a27', 18, 'native')
export const PLSX = t('PLSX', 'PulseX', '0x95B303987A60C71504D99Aa1b13B4DA07b0790ab', 18, 'native')
export const INC = t('INC', 'Incentive', '0x2fa878Ab3F87CC1C9737Fc071108F904c0B0C95d', 18, 'native')

/** HEX on PulseChain. Same address as HEX on Ethereum, but a separate asset. */
export const HEX = t('HEX', 'HEX', '0x2b591e99afE9f32eAA6214f7B7629768c40Eeb39', 8, 'fork-copy')
export const HDRN = t('HDRN', 'Hedron', '0x3819f64f282bf135d62168C1e513280dAF905e06', 9, 'fork-copy')
export const pDAI = t('pDAI', 'Dai Stablecoin (PulseChain copy)', '0x6B175474E89094C44Da98b954EedeAC495271d0F', 18, 'fork-copy')
export const pUSDC = t('pUSDC', 'USD Coin (PulseChain copy)', '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', 6, 'fork-copy')
export const pUSDT = t('pUSDT', 'Tether USD (PulseChain copy)', '0xdAC17F958D2ee523a2206206994597C13D831ec7', 6, 'fork-copy')
export const pWBTC = t('pWBTC', 'Wrapped BTC (PulseChain copy)', '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599', 8, 'fork-copy')

/** HEX bridged from Ethereum. NOT the same token as `HEX`. */
export const eHEX = t('eHEX', 'HEX from Ethereum', '0x57fde0a71132198BBeC939B98976993d8D89D225', 8, 'bridged', '0x2b591e99afE9f32eAA6214f7B7629768c40Eeb39')
export const DAI = t('DAI', 'Dai from Ethereum', '0xefD766cCb38EaF1dfd701853BFCe31359239F305', 18, 'bridged', '0x6B175474E89094C44Da98b954EedeAC495271d0F')
export const USDC = t('USDC', 'USD Coin from Ethereum', '0x15D38573d2feeb82e7ad5187aB8c1D52810B1f07', 6, 'bridged', '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48')
export const USDT = t('USDT', 'Tether USD from Ethereum', '0x0Cb6F5a34ad42ec934882A05265A7d5F59b51A2f', 6, 'bridged', '0xdAC17F958D2ee523a2206206994597C13D831ec7')
export const WETH = t('WETH', 'Wrapped Ether from Ethereum', '0x02DcdD04e3F455D838cd1249292C58f3B79e3C3C', 18, 'bridged', '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2')
export const WBTC = t('WBTC', 'Wrapped BTC from Ethereum', '0xb17D901469B9208B17d916112988A3FeD19b5cA1', 8, 'bridged', '0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599')
export const eHDRN = t('eHDRN', 'Hedron from Ethereum', '0xAbF663531FA10ab8116cbf7d5c6229B018A26Ff9', 9, 'bridged', '0x3819f64f282bf135d62168C1e513280dAF905e06')

/** Curated core tokens on PulseChain mainnet. Small on purpose: every entry is checked by hand. */
export const tokens: readonly Token[] = [
  WPLS, PLSX, INC, HEX, HDRN,
  eHEX, DAI, USDC, USDT, WETH, WBTC, eHDRN,
  pDAI, pUSDC, pUSDT, pWBTC,
]

const bySymbol = new Map(tokens.map((x) => [x.symbol.toLowerCase(), x]))
const byAddress = new Map(tokens.map((x) => [x.address.toLowerCase(), x]))

/** Case-insensitive symbol lookup, e.g. `getToken('ehex')`. */
export function getToken(symbol: string): Token | undefined {
  return bySymbol.get(symbol.toLowerCase())
}

/** Case-insensitive address lookup. */
export function getTokenByAddress(address: string): Token | undefined {
  return byAddress.get(address.toLowerCase())
}

export function tokensByOrigin(origin: TokenOrigin): Token[] {
  return tokens.filter((x) => x.origin === origin)
}

/**
 * Given a token address on Ethereum, return its two PulseChain counterparts:
 * the fork copy (same address) and the bridged version (different address), where known.
 */
export function fromEthereum(ethereumAddress: string): { forkCopy?: Token; bridged?: Token } {
  const a = ethereumAddress.toLowerCase()
  const forkCopy = tokens.find((x) => x.origin === 'fork-copy' && x.address.toLowerCase() === a)
  const bridged = tokens.find((x) => x.origin === 'bridged' && x.ethereumAddress?.toLowerCase() === a)
  return { ...(forkCopy ? { forkCopy } : {}), ...(bridged ? { bridged } : {}) }
}
