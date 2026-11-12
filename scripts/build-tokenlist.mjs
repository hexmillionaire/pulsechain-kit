// Writes tokenlist.json (Uniswap token-list format) from the built package.
import { writeFileSync, readFileSync } from 'node:fs'
import { tokens } from '../dist/index.js'

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
const [major, minor, patch] = version.split('.').map((n) => parseInt(n, 10))
const list = {
  name: 'pulsechain-kit core',
  timestamp: new Date().toISOString(),
  version: { major, minor, patch },
  keywords: ['pulsechain', 'core'],
  tokens: tokens.map(({ chainId, address, symbol, name, decimals, origin, ethereumAddress }) => ({
    chainId, address, symbol, name, decimals,
    extensions: { origin, ...(ethereumAddress ? { ethereumAddress } : {}) },
  })),
}
writeFileSync(new URL('../tokenlist.json', import.meta.url), JSON.stringify(list, null, 2) + '\n')
console.log(`tokenlist.json: ${list.tokens.length} tokens`)
