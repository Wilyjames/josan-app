// ============================================================
//  fix:dossier_audit_3_1219 (compte 3, K-DOSSIER-AUDIT-3, 19.12) — clé AUS = les écrans d'hier, À L'OCTET.
//  Relevé pris sur 96a863913d (PROD, AVANT le lot) par CE fichier (DOSSIER_AUDIT_3_DUMP=1), fixture
//  `dossier-audit-3-aus-1219.json` : Datencenter · Dossiers, Disposition · Posteingang, un fil Dispo (Abteilung et
//  Baustelle), LnDossier, KommTeam — chacun sans panne de lecture ET avec les pannes que le lot sait lire (registre
//  Lesefehler). Puis la clé absente, « aus », « AN », « ja », « true », vide : chaque rendu a la même empreinte.
//  Contre-épreuve : clé « an » + panne → les rendus Datencenter, Posteingang et fil changent. Données inventées.
//  Paie : jamais lue (attrape par nom de scripts/paie-attrappe ; surveillant de C).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../lib/leseFehler.js";
import DatencenterDossiers from "../../modules/datencenter/components/DatencenterDossiers.jsx";
import DispoPosteingang from "../../modules/chat/components/DispoPosteingang.jsx";
import { DispoFaden } from "../../modules/chat/components/DispoChatFaeden.jsx";
import LnDossier from "../../modules/ln/components/LnDossier.jsx";
import KommTeam from "../../modules/dispoteam/komm/KommTeam.jsx";

const FIX = new URL("./dossier-audit-3-aus-1219.json", import.meta.url);
const KEY = "fix:dossier_audit_3_1219";
const PANNE = ["state:chatindex", "chat:konv:a_dispo_banc", "chat:konv:a_verwaltung_banc", "chat:konv:b_banc_1", "state:ln", "state:dispoprofiles"];
afterEach(() => { schalterLeserSetzen(null); _leseFehlerVergessen(); });
const abdruck = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [createHash("sha256").update(v).digest("hex"), v.length]]));
const qc = () => new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
const R = (el) => r(h(QueryClientProvider, { client: qc() }, el));
const tt = (x) => x;

export function releve(karte = {}) {
  const out = {};
  for (const panne of [false, true]) {
    _leseFehlerVergessen();
    schalterLeserSetzen(() => karte);
    if (panne) for (const k of PANNE) leseFehlerMelden(k, Object.assign(new Error("banc : 503"), { status: 503 }));
    const p = panne ? "panne" : "ok";
    out[`dc-leer-${p}`] = R(h(DatencenterDossiers, { dossiers: { gruppen: [], ohneZeiger: [], systemErzeugt: [], deckungGemessen: true, fehlendeQuellen: null }, onFiche: () => {}, nichtGelesen: panne }));   // la prop que pose DatencenterView (ignorée sur la base : même HTML)
    out[`dc-null-${p}`] = R(h(DatencenterDossiers, { dossiers: null, onFiche: () => {}, nichtGelesen: panne }));
    for (const drole of ["einsatzleiter", "geschaeftsfuehrung", "verwaltung"]) out[`post-${drole}-${p}`] = R(h(DispoPosteingang, { drole, michId: "m-banc", michName: "Banc" }));
    out[`faden-abt-${p}`] = R(h(DispoFaden, { faden: { id: "a_dispo_banc", abteilungId: "dispo" }, me: { id: "m-banc", name: "Banc" }, tt, drole: "einsatzleiter" }));
    out[`faden-bs-${p}`] = R(h(DispoFaden, { faden: { id: "b_banc_1" }, me: { id: "m-banc", name: "Banc" }, tt, drole: "einsatzleiter" }));
    out[`ln-null-${p}`] = R(h(LnDossier, {}));
    out[`ln-leer-${p}`] = R(h(LnDossier, { weeks: [], lnState: {} }));
    out[`komm-${p}`] = R(h(KommTeam, { ich: { email: "banc@invalid.de", name: "Banc" }, dispoProfiles: {}, dispoMsgs: [], praesenz: {} }));
  }
  return out;
}

if (process.env.DOSSIER_AUDIT_3_DUMP) writeFileSync(FIX, `${JSON.stringify(abdruck(releve({})), null, 1)}\n`);

describe("fix:dossier_audit_3_1219 AUS : les écrans comme sur 96a863913d, à l'octet", () => {
  const REF = JSON.parse(readFileSync(FIX, "utf8"));
  it("le relevé couvre 5 écrans × (sans panne, avec panne) ; les vides d'hier y sont", () => {
    expect(Object.keys(REF)).toHaveLength(20);
    const o = releve({});
    expect(o["dc-leer-panne"]).toContain("Noch keine Dokumente einem Objekt zugeordnet.");
    expect(o["post-einsatzleiter-panne"]).toContain("Noch keine Nachricht von einem Mitarbeiter an deine Abteilung.");
    expect(o["faden-abt-panne"]).toContain("Noch keine Nachricht");
  });
  for (const [name, w] of [["absente", undefined], ["aus", "aus"], ["AN", "AN"], ["ja", "ja"], ["true", "true"], ["vide", ""]]) {
    it(`clé ${name} → empreintes identiques`, () => { expect(abdruck(releve(w === undefined ? {} : { [KEY]: w }))).toEqual(REF); });
  }
  it("contre-épreuve : clé « an » + panne → Datencenter, Posteingang et fil changent ; sans panne, rien ne change", () => {
    const an = abdruck(releve({ [KEY]: "an" }));
    for (const k of ["dc-leer-panne", "post-einsatzleiter-panne", "faden-abt-panne", "faden-bs-panne"]) expect(an[k], k).not.toEqual(REF[k]);
    for (const k of Object.keys(REF).filter((x) => x.endsWith("-ok"))) expect(an[k], k).toEqual(REF[k]);
  });
});
