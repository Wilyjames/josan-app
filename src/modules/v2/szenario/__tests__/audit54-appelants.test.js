// ============================================================
//  C2-A54-APPELANTS — la fermeture 7.5 n° 2 branchée sur le lecteur c2 de la demande : la porte anfrageTor (concept 7.2,
//  étape 3 « Bedarfe entwickeln »). Le moteur anfrage.js reste pur, il ne lit aucune clé.
//  Clé concept:v2_audit54_1219 AUS : empreinte sha256 du texte de la réponse = celle de la base c4adee9a59 (porte sans
//  appel A54) : à l'octet. AN : les postes rangés par priorité contractuelle.
//  5.3, A06-5, A06-6 : aucun lecteur c2 ne peut appeler la porte (moteurs purs, écrans du compte 1) → patchs
//  docs/plan-1217/compte2/besoins/a54/.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import * as tor from "../anfrageTor.js";
import { machbarkeitAnfrage } from "../anfrage.js";
import { NACHT, Q, person } from "./_welt09.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const sha = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 16);
const KLAR = (an54) => schalterLeserSetzen(() => ({ "concept:v2_faisable_1219": "an", ...(an54 ? { "concept:v2_audit54_1219": "an" } : {}) }));

const N = { engagementId: "N", baustelle: "N", segment: NACHT, posten: [{ funktion: "R", anzahl: 1, pflicht: true, prioritaet: 2 }, { funktion: "SI", anzahl: 1, pflicht: true, prioritaet: 1 }] };
const M = { engagementId: "M", baustelle: "M", segment: NACHT, posten: [{ funktion: "SAK", anzahl: 1, pflicht: true }] };
const REFERENZ = { engagements: [], personal: { ressourcen: [person("X", ["R"]), person("Y", ["SI"]), person("Z", ["SAK"])], zuteilungen: [], quellen: Q } };
const A = { referenz: REFERENZ, neu: [N, M], periode: { von: NACHT.von, bis: NACHT.bis } };
const schritt3 = (r) => r.schritte.find((s) => s.nr === 3);

// empreinte relevée sur la base c4adee9a59 (anfrageTor sans appel A54), même demande, UTC et Europe/Berlin
const BASIS = "1c0d9ea2d2d3837d";

describe("A54 · 7.5 n° 2 · porte anfrageTor", () => {
  afterEach(() => schalterLeserSetzen(null));
  it("clé A54 AUS : la réponse est celle de la base, à l'octet (empreinte), sans priorité", () => {
    KLAR(false);
    const r = tor.anfrage(A);
    expect(sha(r)).toBe(BASIS);
    expect(r).toEqual(machbarkeitAnfrage(A));
    expect(schritt3(r).ergebnis).not.toHaveProperty("prioritaet");
  });
  it("clé faisable AUS : null, quelle que soit la clé A54", () => {
    schalterLeserSetzen(() => ({ "concept:v2_audit54_1219": "an" }));
    expect(tor.anfrage(A)).toBeNull();
  });
  it("clé A54 AN : l'étape 3 range les postes par priorité contractuelle ; sans priorité → à la fin, dit ; le reste ne change pas", () => {
    KLAR(false);
    const aus = tor.anfrage(A);
    KLAR(true);
    const r = tor.anfrage(A);
    expect(schritt3(r).ergebnis.prioritaet.map((x) => `${x.engagementId}/${x.funktion} · ${x.regel}`)).toEqual([
      "N/SI · vertragliche Priorität 1", "N/R · vertragliche Priorität 2", "M/SAK · vertragliche Priorität nicht gelesen",
    ]);
    const ohne = { ...r, schritte: r.schritte.map((s) => (s.nr === 3 ? { ...s, ergebnis: { bedarf: s.ergebnis.bedarf } } : s)) };
    expect(ohne).toEqual(aus);
  });
});
