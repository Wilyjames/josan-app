// ============================================================
//  I167c (COMPTE 2, 19.12.2026) — R45 sous le surveillant de paie. Le banc de la tête
//  src/__tests__/c2-echt-r-serie-1219/echt-repli-kopie-1219.test.jsx (REPLI KOPIE R10, R44, R45 : vraies données → « nicht gemessen »,
//  jamais la copie ; contre-épreuve Kopie forcée) monte _buehne.jsx, qui charge transitivement la paie : sous wache il lève.
//  Ce relais coupe ce chargement (recette BUEHNE-KERN.md, noms relevés chez les importeurs, fichiers de paie jamais ouverts)
//  puis rejoue le banc tel quel, sans le modifier.
// ============================================================
import { vi } from "vitest";
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
vi.mock("../../components/LohnAusgleichHinweis.jsx", () => ({ default: () => null }));   // legacy/App.jsx:288 (import par défaut)
await import("../c2-echt-r-serie-1219/echt-repli-kopie-1219.test.jsx");
