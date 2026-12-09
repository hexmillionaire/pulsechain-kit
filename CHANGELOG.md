# Changelog

## 0.1.2

- Releases publish from `.github/workflows/publish.yml` on a version tag, using npm trusted publishing (OIDC, no stored token) with a provenance attestation.
- README shows npm version, downloads and license badges.

## 0.1.1

- Removed the g4mm4 RPC endpoints for mainnet and Testnet v4, which were shut down. Each network now lists the official RPC and PublicNode.

## 0.1.0

- First release: chain definitions for PulseChain (369) and Testnet v4 (943), a curated 16-token list with fork-copy and bridged origins, PulseX v1 and v2 addresses, minimal ABIs, explorer and wallet helpers, and viem and ethers entry points.
