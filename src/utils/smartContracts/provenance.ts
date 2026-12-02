import { EDIDAccessLevel } from "../../enums/didAccessLevel.enum";
import { ChainSource, IProvenanceReader } from "../../interfaces/provenanceReader.interface";

export function isProvenanceReader(source: ChainSource): source is IProvenanceReader {
    return typeof source === "object" && source !== null
        && typeof (source as IProvenanceReader).hasKeyPurpose === "function"
        && typeof (source as IProvenanceReader).getClaim === "function";
}

/** The web3 provider URL for a chain source, or undefined (offline Web3, for utils/crypto only). */
export function web3ProviderOf(source: ChainSource): string | undefined {
    return isProvenanceReader(source) ? undefined : source;
}

/**
 * Credential code mostly carries bare contract addresses (`issuer.id.split(":")[2]`, trusted
 * DIDs from config); adapters address identities by DID.
 */
export function addressToDid(addressOrDid: string): string {
    return addressOrDid.startsWith("did:") ? addressOrDid : `did:didux:${addressOrDid}`;
}

/** True if `key` holds at least one of `purposes` on the identity at `didAddress`. */
export async function readerHasAnyPurpose(reader: IProvenanceReader, didAddress: string, key: string, purposes: EDIDAccessLevel[]): Promise<boolean> {
    const did = addressToDid(didAddress);
    for (const purpose of purposes) {
        if (await reader.hasKeyPurpose({ did, key, purpose: Number(purpose) })) {
            return true;
        }
    }
    return false;
}

/** Data of the latest claim of `claimType` on the identity at `contractAddress`, or null. */
export async function readerGetClaimData(reader: IProvenanceReader, contractAddress: string, claimType: number | string): Promise<unknown> {
    const claim = await reader.getClaim({ did: addressToDid(contractAddress), claimType });
    return claim?.data ?? null;
}
