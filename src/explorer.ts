import { getChain, type PulseChainId } from './chains.js'

export interface ExplorerOptions {
  /** Defaults to mainnet (369). */
  chainId?: PulseChainId
  /** Override the explorer base URL (any EIP-3091 explorer). */
  baseUrl?: string
}

function base(opts?: ExplorerOptions): string {
  if (opts?.baseUrl) return opts.baseUrl.replace(/\/+$/, '')
  const chain = getChain(opts?.chainId ?? 369)
  if (!chain) throw new Error(`pulsechain-kit: unknown chain id ${opts?.chainId}`)
  return chain.blockExplorers.default.url
}

/** EIP-3091 explorer links. Mainnet defaults to Otterscan (otter.pulsechain.com). */
export const explorer = {
  address: (address: string, opts?: ExplorerOptions) => `${base(opts)}/address/${address}`,
  tx: (hash: string, opts?: ExplorerOptions) => `${base(opts)}/tx/${hash}`,
  block: (block: number | bigint | string, opts?: ExplorerOptions) => `${base(opts)}/block/${block}`,
  token: (address: string, opts?: ExplorerOptions) => `${base(opts)}/token/${address}`,
}
