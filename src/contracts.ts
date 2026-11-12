import type { Address } from './tokens.js'

/** PulseX (Uniswap V2 style) deployments on PulseChain mainnet. */
export const pulsex = {
  v1: {
    router: '0x98bf93ebf5c380C0e6Ae8e192A7e2AE08edAcc02',
    factory: '0x1715a3E4A142d8b698131108995174F37aEBA10D',
  },
  v2: {
    router: '0x165C3410fC91EF562C50559f7d2289fEbed552d9',
    factory: '0x29eA7545DEf87022BAdc76323F373EA1e707C523',
  },
} as const satisfies Record<string, { router: Address; factory: Address }>

export type PulseXVersion = keyof typeof pulsex

export const contracts = {
  pulsex,
  wpls: '0xA1077a294dDE1B09bB078844df40758a5D0f9a27',
  multicall3: '0xcA11bde05977b3631167028862bE2a173976CA11',
  ensRegistry: '0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e',
  /** Validator staking deposit contract. */
  depositContract: '0x3693693693693693693693693693693693693693',
} as const
