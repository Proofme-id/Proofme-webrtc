# Proofme-webrtc (`@proofme-id/webrtc`)

> Repo-specific guide. System-wide context: `../CLAUDE.md`.

## Purpose

The **WebRTC transport + signaling server** and the shared credential/smart-contract utility
layer for the whole platform. It is the peer-to-peer channel over which the wallet app and
verifiers/issuers exchange identity data, plus the helpers that check credential validity.
Published as two npm packages: **`@proofme-id/webrtc-web`** (Angular/browser) and
**`@proofme-id/webrtc-node`** (backend), on the private registry `packages.didux.network`
(from 0.2.0). Up to 0.1.3 they were published **publicly on npmjs.org** as
`@proofmeid/webrtc-web`/`-node` — existing consumers still import those names; moving a
consumer to 0.2.0+ means changing its dependency *and* its import paths to `@proofme-id/…`.

## Tech stack

TypeScript, `web3`, `@koush/wrtc` (Node WebRTC), `websocket`, `uuid`, `rxjs`. Built with
Webpack; native worker code compiled via separate tsconfigs.

## Structure

- `signalServer/signalServerV2.ts` — the WebRTC **signaling server** (session brokering).
- `utils/` incl. `utils/smartContracts` — credential checks and web3/contract helpers.
- `smartcontracts/` — contract ABIs/definitions (ClaimHolder / identity, ERC-725/735-style).
- `types`, `enums`, `interfaces`, `helpers` — shared contracts used across consuming repos.
- Build produces `dist/web` and `dist/node`, each with its own `package.json`.

## External dependencies

An Ethereum node via `web3` (for on-chain claim checks). Consumed by almost everything:
mobile apps and Angular frontends use `-web`; Node backends use `-node`.

## Development commands

- Build: `npm run build` (clean + tsc worker prod + webpack production, copies `package.json`
  into `dist`).
- Watch build: `npm run build:watch`; TS watch: `npm run watch`.
- Publish both packages: `npm run publish-package` (builds, then publishes `dist/node` and
  `dist/web`).
- Lint: `npm run lint` / `lint:fix`.

There is no test script configured here.

## Chain source: web3 URL or provenance adapter (since 0.2.0)

Every function that reads identity data from the chain (`isValidCredentials`,
`checkCredentials`, `correctDidContractKey`, `getClaim`/`getClaims`,
`isValidRequestedCredentials`, `getLicenseClaim`, `isValidLicenseCredentials`,
`checkKeyForDid`, and the `ProofmeUtilsProvider` wrappers) takes a `ChainSource`
(`string | IProvenanceReader`) where it used to take `web3Url: string`:
- **a string** → the original direct-web3 code path, byte-for-byte unchanged (production on
  the Didux chain keeps working without any consumer change);
- **an `IProvenanceReader`** → reads go through it. `IProvenanceReader`
  (`src/interfaces/provenanceReader.interface.ts`) is a *structural* subset of
  `@proofme-id/provenance-adapter`'s `ProvenanceAdapter` (`hasKeyPurpose`, `getClaim`), so
  any adapter (`MockchainAdapter`, `Web3Adapter`, a future chain) can be passed directly —
  deliberately **not** a dependency on the adapter package, so the browser `-web` bundle
  doesn't pull it in.

Semantics kept identical to the web3 path: a holder key is valid for a DID if it has
purpose 1, 2 or 3 (`correctDidContractKey`); requested-credentials/license checks need
purpose 1 or 2. Bare addresses (credential `issuer.id.split(":")[2]`, `trustedDids`) are
turned into `did:didux:<address>` for the adapter (`addressToDid`). Trust claims are read
with **the issuer's address as claim type** — the adapter/Mockchain support uint256 claim
types for exactly this (see `Proofme-provenance-adapter`'s `CLAUDE.md`).

Verified end-to-end (2026-12-02) by running the built `dist/node` bundle against a live
local Mockchain through `MockchainAdapter`: valid credential, missing trust claim (13),
attribute not allowed by the trust claim (12), user key not on DID (6), issuer CLAIM_SIGNER
key accepted / ENCRYPTION key rejected (5), `checkKeyForDid`, and the license /
requested-credentials flow. There is still no test script in this repo; that check lived in
a throwaway script, not committed.

## Configuration

i18n assets copied from `src/assets/i18n` into the web build. Signaling host / web3 endpoint
are provided by consumers at runtime.

## Coding conventions

This package defines **shared contracts** (message shapes, enums, interfaces) relied on by
independently-deployed clients — treat exported types as a public API.

## Common change patterns

Changing a credential/WebRTC message or contract interaction:
1. Update `types` / `interfaces` / `enums` and the relevant `utils` / `smartcontracts`.
2. Keep `-web` and `-node` behaviour aligned.
3. Build and **publish both packages**, bump version.
4. Update every consumer (mobile apps, IPSP-Api, other backends) to the new version.

## Important constraints / pitfalls

- **Backwards compatibility is critical**: multiple app/backend versions talk over these
  message formats simultaneously. Breaking a shape breaks live identity exchanges.
- `-web` and `-node` share source but ship separately — verify both build outputs.

## Instructions for Claude

This is the most widely-consumed shared library in the system. Never change a message format,
enum value, or contract ABI without checking (and, if needed, updating) all consumers, and
prefer additive, backwards-compatible changes.
