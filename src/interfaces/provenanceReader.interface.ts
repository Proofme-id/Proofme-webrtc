/**
 * The read-only subset of `@proofme-id/provenance-adapter`'s `ProvenanceAdapter` that the
 * credential checks in this library need. Declared structurally here (not imported) so this
 * package — including the browser `-web` bundle — takes no dependency on the adapter
 * package: any `ProvenanceAdapter` (Web3Adapter, MockchainAdapter, a future chain) can be
 * passed wherever a chain source is accepted.
 *
 * `did` is a full DID (`did:didux:0x…`); `key` is the raw key/address (implementations hash
 * it themselves); `purpose` is the numeric ERC-725 key purpose (1 = management,
 * 2 = action, 3 = claim signer, 4 = encryption); `claimType` is a uint256 as a number,
 * decimal string or 0x-hex string (an issuer address, for trust claims).
 */
export interface IProvenanceReader {
    hasKeyPurpose(input: { did: string; key: string; purpose: number }): Promise<boolean>;
    getClaim(input: { did: string; claimType: number | string }): Promise<{ data: unknown } | null>;
}

/**
 * Where on-chain identity data is read from: either a web3 RPC URL (the original, direct
 * web3 code path — unchanged behaviour) or a provenance adapter.
 */
export type ChainSource = string | IProvenanceReader;
