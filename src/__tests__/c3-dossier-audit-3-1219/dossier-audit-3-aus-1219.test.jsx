// ============================================================
//  fix:dossier_audit_3_1219 (compte 3, K-DOSSIER-AUDIT-3, 19.12) — clé AUS = les écrans d'hier, À L'OCTET.
//  Pas de fixture figée (ce serait une BASIS déguisée) : l'état « avant » est CALCULÉ AU MOMENT DU TEST, dans un graphe de
//  modules neuf où `src/lib/dossierAudit3_1219.js` est une IDENTITÉ (vi.doMock : leerText rend le texte d'hier,
//  auditQuellen → null, dossierAudit3An → false) — comme si la clé n'existait pas. Le rendu réel, avec la clé absente /
//  « aus » / « AN » / « ja » / « true » / vide, doit être identique, caractère pour caractère, sans panne ET avec les pannes
//  que le lot sait lire (registre Lesefehler). Écrans : Datencenter · Dossiers, Disposition · Posteingang, un fil Dispo
//  (Abteilung et Baustelle), LnDossier, KommTeam.
//  Contre-épreuve : clé « an » + panne → les rendus Datencenter et Posteingang changent ; une mutation du rendu AUS
//  (leerText qui ignore la clé) rend le banc ROUGE (test « mutation »). Données inventées.
//  Paie : jamais lue (wache stricte locale, sans attrape).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
vi.setConfig({ testTimeout: 60000 });   // 23.12 : le premier import des cinq écrans dure 17 s seul (mesuré) ; à côté de la suite, 20 s ne suffisaient plus. Le délai, pas la mesure

const KEY = "fix:dossier_audit_3_1219";
const LIB = "../../lib/dossierAudit3_1219.js";
const PANNE = ["state:chatindex", "chat:konv:a_dispo_banc", "chat:konv:a_verwaltung_banc", "chat:konv:b_banc_1", "state:ln", "state:dispoprofiles"];
const tt = (x) => x;

/** Charge un graphe de modules NEUF. `libModus` : "echt" (la vraie lib), "identitaet" (clé absente par construction), "mutation" (rendu AUS cassé). */
async function laden(libModus) {
  vi.resetModules();
  vi.doUnmock(LIB);
  if (libModus === "identitaet") {
    vi.doMock(LIB, async (orig) => ({ ...(await orig()), dossierAudit3An: () => false, auditQuellen: () => null, leerText: (_g, _n, leer) => leer }));
  } else if (libModus === "mutation") {
    vi.doMock(LIB, async (orig) => ({ ...(await orig()), leerText: (g, n, leer) => (g ? n : leer) }));   // ignore la clé : AUS ≠ hier
  }
  const [{ createElement: h }, { renderToStaticMarkup: r }, rq, sk, lf, DC, PE, FA, LN, KT] = await Promise.all([
    import("react"), import("react-dom/server"), import("@tanstack/react-query"), import("../../lib/schalterKarte.js"), import("../../lib/leseFehler.js"),
    import("../../modules/datencenter/components/DatencenterDossiers.jsx"), import("../../modules/chat/components/DispoPosteingang.jsx"),
    import("../../modules/chat/components/DispoChatFaeden.jsx"), import("../../modules/ln/components/LnDossier.jsx"), import("../../modules/dispoteam/komm/KommTeam.jsx"),
  ]);
  const qc = () => new rq.QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
  const R = (el) => r(h(rq.QueryClientProvider, { client: qc() }, el));
  return {
    sk, lf,
    releve(karte = {}) {
      const out = {};
      for (const panne of [false, true]) {
        lf._leseFehlerVergessen();
        sk.schalterLeserSetzen(() => karte);
        if (panne) for (const k of PANNE) lf.leseFehlerMelden(k, Object.assign(new Error("banc : 503"), { status: 503 }));
        const p = panne ? "panne" : "ok";
        out[`dc-leer-${p}`] = R(h(DC.default, { dossiers: { gruppen: [], ohneZeiger: [], systemErzeugt: [], deckungGemessen: true, fehlendeQuellen: null }, onFiche: () => {}, nichtGelesen: panne }));
        out[`dc-null-${p}`] = R(h(DC.default, { dossiers: null, onFiche: () => {}, nichtGelesen: panne }));
        for (const drole of ["einsatzleiter", "geschaeftsfuehrung", "verwaltung"]) out[`post-${drole}-${p}`] = R(h(PE.default, { drole, michId: "m-banc", michName: "Banc" }));
        out[`faden-abt-${p}`] = R(h(FA.DispoFaden, { faden: { id: "a_dispo_banc", abteilungId: "dispo" }, me: { id: "m-banc", name: "Banc" }, tt, drole: "einsatzleiter" }));
        out[`faden-bs-${p}`] = R(h(FA.DispoFaden, { faden: { id: "b_banc_1" }, me: { id: "m-banc", name: "Banc" }, tt, drole: "einsatzleiter" }));
        out[`ln-null-${p}`] = R(h(LN.default, {}));
        out[`ln-leer-${p}`] = R(h(LN.default, { weeks: [], lnState: {} }));
        out[`komm-${p}`] = R(h(KT.default, { ich: { email: "banc@invalid.de", name: "Banc" }, dispoProfiles: {}, dispoMsgs: [], praesenz: {} }));
      }
      sk.schalterLeserSetzen(null); lf._leseFehlerVergessen();
      return out;
    },
  };
}

afterEach(() => { vi.doUnmock(LIB); vi.resetModules(); });

describe("fix:dossier_audit_3_1219 AUS : les écrans d'hier, à l'octet (« avant » calculé au moment du test)", () => {
  it("le relevé couvre 5 écrans × (sans panne, avec panne) ; les vides d'hier y sont", async () => {
    const avant = (await laden("identitaet")).releve({});
    expect(Object.keys(avant)).toHaveLength(20);
    expect(avant["dc-leer-panne"]).toContain("Noch keine Dokumente einem Objekt zugeordnet.");
    expect(avant["post-einsatzleiter-panne"]).toContain("Noch keine Nachricht von einem Mitarbeiter an deine Abteilung.");
    expect(avant["faden-abt-panne"]).toContain("Noch keine Nachricht");
  });
  it("l'identité est bien l'identité : même avec la clé « an » + panne, le rendu « avant » ne bouge pas", async () => {
    const m = await laden("identitaet");
    expect(m.releve({ [KEY]: "an" })).toEqual(m.releve({}));
  });
  for (const [name, w] of [["absente", undefined], ["aus", "aus"], ["AN", "AN"], ["ja", "ja"], ["true", "true"], ["vide", ""]]) {
    it(`clé ${name} → rendu identique à « avant »`, async () => {
      const avant = (await laden("identitaet")).releve({});
      const echt = (await laden("echt")).releve(w === undefined ? {} : { [KEY]: w });
      expect(echt).toEqual(avant);
    });
  }
  it("contre-épreuve : clé « an » + panne → Datencenter et Posteingang changent ; sans panne, rien ne change", async () => {
    const avant = (await laden("identitaet")).releve({});
    const an = (await laden("echt")).releve({ [KEY]: "an" });
    for (const k of ["dc-leer-panne", "post-einsatzleiter-panne"]) expect(an[k], k).not.toEqual(avant[k]);
    for (const k of Object.keys(avant).filter((x) => x.endsWith("-ok"))) expect(an[k], k).toEqual(avant[k]);
  });
  it("mutation : un rendu AUS cassé (la clé est ignorée) est DÉTECTÉ — l'égalité avec « avant » tombe", async () => {
    const avant = (await laden("identitaet")).releve({});
    const mut = (await laden("mutation")).releve({});   // clé absente
    expect(mut).not.toEqual(avant);
    expect(mut["dc-leer-panne"]).not.toEqual(avant["dc-leer-panne"]);
  });
});
