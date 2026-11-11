// ============================================================
//  PR-gf-c-14 (M2.p-gf-c, 11.11.2026, passage 2) — ROUGE VOULU. PORTE DE PAIE, PRIORITÉ HAUTE.
//  Bestätigungen › Rückmeldung « validieren » pendant qu'un autre Einsatzleiter
//  (ou la Geschäftsführung) écrit `state:warueck` (une autre Rückmeldung).
//  `validieren` écrit DEUX clés : d'abord `state:conf2` (la confirmation posée
//  « stellvertretend »), puis `state:warueck` (le retour passe « validiert », avec
//  `vorher` = l'état d'avant, que « Rückgängig » remettra). Si le second `sSet`
//  tombe en collision, la file (`seriellesRepository` → rejeu) REJOUE toute la
//  fonction : au rejeu, `state:conf2` porte déjà l'entrée posée au premier tour,
//  et `vorher` l'enregistre comme « état d'avant ».
//  Suite : « Entscheidung zurücknehmen » annonce « 1 Schicht(en) zurückgesetzt » et
//  remet… la même confirmation. La Schicht reste « bestätigt (stellvertretend) »,
//  donc comptée, alors que l'Einsatzleitung l'a reprise.
//
//  Cause : src/modules/bestaetigung/repository.js:806-816 (`basis` relu APRÈS le
//  premier `sSet` au rejeu ; `vorher = … basis[sk] || null`) ; src/modules/bestaetigung/rueck.js:175-178
//  (`wendeRueckAn` ne reconnaît pas sa propre entrée) et :242-244 (`nimmRueckZurueck` remet `vorher[k]`).
//  À verdir : une entrée qui porte déjà `rueck_id === rueck.id` n'est pas un « avant » —
//  dans `validieren` : `basis[sk] && basis[sk].rueck_id === id ? (basis[sk].davor ?? null) : (basis[sk] || null)`,
//  `wendeRueckAn` gardant `davor` dans l'entrée ; ou écrire `state:warueck` AVANT `state:conf2`.
//  Ici la collision est simulée UNE fois sur le second `sSet`, comme la lève `sSet`
//  (storage.js:809 : `k.kollision = true`).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const falle = vi.hoisted(() => ({ scharf: false, ausgeloest: 0 }));
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  const w = {
    sSet: async (...a) => {
      if (falle.scharf && a[0] === "state:warueck") { falle.scharf = false; falle.ausgeloest += 1; throw Object.assign(new Error("Kollision (veraltet): state:warueck"), { kollision: true }); }
      return echt.sSet(...a);
    },
  };
  return new Proxy(echt, { get: (t, k) => (k in w ? w[k] : t[k]) });
});
const { MEM, setDemo, sGet } = await import("../../lib/storage.js");
const { emptyBlock, weekEinsaetze } = await import("../../lib/woche.js");
const { bestaetigungRepository, rueckRepository, RUECK_KEY } = await import("../../modules/bestaetigung/repository.js");
const { sKey, wochenStatus } = await import("../../modules/bestaetigung/logic.js");
const { neueRueckmeldung } = await import("../../modules/bestaetigung/rueck.js");

const NAME = "P-GFC14 ERFUNDEN";
function woche() {
  const b = emptyBlock();
  b.titles[1] = "Baustelle (erfunden)";
  b.days[1] = { ...b.days[1], uhrzeit: "06:00-16:00", kunde: "K", status: "", tp: "" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[1] = { funktion: "200 ARB", gemeldet: NAME, abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}
const stand = async (w) => { const d = await bestaetigungRepository.list(w.tag); const e = weekEinsaetze(w).find((x) => x.name === NAME); return (wochenStatus(w, d.conf, d.conf2).get(e.id) || {}).st || "offen"; };
async function ablauf({ kollision }) {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); falle.scharf = false; falle.ausgeloest = 0;
  const w = woche();
  const vorher = await stand(w);
  const r = await rueckRepository.erfassen(neueRueckmeldung({ tag: w.tag, name: NAME, umfang: "woche", antwort: "bestaetigt",
    grund: "telefonisch (erfunden)", quelle: "telefon", erfasstVon: "EL (erfunden)" }), { week: w });
  falle.scharf = kollision;
  await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "EL (erfunden)" });
  const validiert = await stand(w);
  await rueckRepository.zuruecknehmen({ id: r.id, week: w, entschiedenVon: "EL (erfunden)", grund: "zu früh festgehalten (erfunden)" });
  const rueck = (await sGet(RUECK_KEY, [])).find((x) => x.id === r.id);
  const sk = sKey(weekEinsaetze(w).find((x) => x.name === NAME));
  return { vorher, validiert, nachRuecknahme: await stand(w), vorherImDossier: (rueck.vorher || {})[sk] ?? null, kollisionen: falle.ausgeloest };
}
beforeEach(() => { falle.scharf = false; });

describe("PR-gf-c-14 · « Rückgängig » défait la validation, même si elle a été rejouée après une collision", () => {
  it("témoin : sans collision, la Schicht revient à son état d'avant", async () => {
    const r = await ablauf({ kollision: false });
    expect(r.validiert).toBe("bestaetigt");
    expect(r.nachRuecknahme).toBe(r.vorher);
  });
  it("avec UNE collision sur le second sSet : même résultat", async () => {
    const r = await ablauf({ kollision: true });
    expect(r.kollisionen, "la collision a bien été levée une fois").toBe(1);
    expect(r.validiert).toBe("bestaetigt");
    expect({ nachRuecknahme: r.nachRuecknahme, vorherImDossier: r.vorherImDossier }).toEqual({ nachRuecknahme: r.vorher, vorherImDossier: null });
  });
});
