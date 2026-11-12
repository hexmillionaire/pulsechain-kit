import { defineConfig } from 'tsup'
export default defineConfig({
  entry: { index: 'src/index.ts', viem: 'src/viem.ts', ethers: 'src/ethers.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  external: ['viem', 'ethers'],
})
