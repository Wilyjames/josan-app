// Le monde commun des bancs d'émetteurs N3 A5 : la porte du poste (ereignisMelden) remplacée par un témoin, les clés.
import { vi } from "vitest";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _bruckeZuruecksetzen } from "../../modules/zwillingZustand/assistenten.js";
import { _n3EmitRpcFuerBank } from "../../modules/zwillingZustand/n3Emittenten1213.js";

export const CLE = "n3:q2_reste_1213";
export const ZUSTAND = "zwilling:ein_zustand_1213";
export const AN = { [CLE]: "an", [ZUSTAND]: "an" };
/** Le témoin de la porte RPC du poste (zwilling_ereignis_melden) : il rend un fait, comme le serveur. */
export const rpc = vi.fn(async () => ({ id: "ereignis:x" }));
export function karte(k) { F._readFromFuerBank(k); schalterLeserSetzen(() => k); _bruckeZuruecksetzen(); _n3EmitRpcFuerBank(rpc); }
export function aus() { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); _bruckeZuruecksetzen(); _n3EmitRpcFuerBank(rpc); }
/** Les événements partis vers zwilling_ereignis_melden, sous la forme du poste ({ art, objektArt, objektRef, titel, frist? }). */
export const gesendet = (spy) => spy.mock.calls.filter((c) => c[0] === "zwilling_ereignis_melden").map(([, a]) => ({
  art: a.p_art, objektArt: a.p_objekt_art, objektRef: a.p_objekt_ref, titel: a.p_titel, ...(a.p_frist != null ? { frist: a.p_frist } : null) }));
export const warten = () => new Promise((r) => setTimeout(r, 0));
export const HEX16 = /^[0-9a-f]{16}$/;
export { vi };
