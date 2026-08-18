# Proofme-webrtc (`@proofmeid/webrtc`)

> Repo-specific guide. System-wide context: `../CLAUDE.md`.

## Purpose

The **WebRTC transport + signaling server** and the shared credential/smart-contract utility
layer for the whole platform. It is the peer-to-peer channel over which the wallet app and
verifiers/issuers exchange identity data, plus the helpers that check credential validity.
Published as two npm packages: **`@proofmeid/webrtc-web`** (Angular/browser) and
**`@proofmeid/webrtc-node`** (backend).

## Tech stack

TypeScript, `web3`, `@koush/wrtc` (Node WebRTC), `websocket`, `uuid`, `rxjs`. Built with
Webpack; native worker code compiled via separate tsconfigs. Distributed through the private
registry `packages.didux.network`.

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
