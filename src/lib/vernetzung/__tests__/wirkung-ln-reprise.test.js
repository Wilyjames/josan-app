// ============================================================
//  VERNETZUNG V6.reprise · ln (17.12.2026) — recadrage de la Chefin : le plafond d'un pas = ce que le code permet.
//   ① paires inverses ≤ 4 : Erwartung, Ausnahme, KW, Box, Rechnung bestätigen ↔ aufheben, Kanal anheften, Dossier-Phase
//   ② ≤ 3 : Klärung (question obligatoire), LN anfordern (Empfänger en liste), Zeitraum zuordnen, Nachtrag abrechnen
//     (numéro obligatoire), Erlös entfernen (au moins une Schicht)
//   ③ raisons nommées ; les Tankbelege suivent toujours l'autopilote Geld (inchangé) ; la paie n'est pas touchée
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const { R, porte } = vi.hoisted(() => { const R = { rufe: [] };
  const porte = (praefix, namen) => Object.fromEntries(namen.map((n) => [n, async (...a) => { if (!/^liste?$/.test(n)) R.rufe.push([`${praefix}.${n}`, ...a]); return n === "list" && praefix === "anf" || n === "liste" ? [] : {}; }]));
  return { R, porte }; });
vi.mock("../../../modules/ln/postfachRepository.js", async (orig) => ({ ...(await orig()), lnPostfachRepository: porte("pf", ["erwartungBestaetigen", "erwartungZuruecknehmen", "ausnahmeSetzen", "ausnahmeZuruecknehmen", "kwSchliessen", "kwOeffnen"]) }));
vi.mock("../../../modules/ln/anfrageRepository.js", async (orig) => ({ ...(await orig()), lnAnfrageRepository: porte("anf", ["anfordern", "erledigen", "list"]) }));
vi.mock("../../../modules/ln/dossierRepository.js", async (orig) => ({ ...(await orig()), lnDossierRepository: porte("dos", ["phaseSetzen", "phaseZuruecknehmen"]) }));
vi.mock("../../../modules/ln/erloesSchichtRepository.js", async (orig) => ({ ...(await orig()), erloesSchichtRepository: porte("erl", ["entfernen", "list"]) }));
vi.mock("../../../modules/ln/kanalRepository.js", async (orig) => ({ ...(await orig()), kanalRepository: porte("kanal", ["pinnen"]) }));
vi.mock("../../../modules/ln/klaerung.js", async (orig) => ({ ...(await orig()), klaerungRepository: porte("kl", ["fragen", "abschliessen", "liste"]) }));
vi.mock("../../../modules/ln/managementRepository.js", async (orig) => ({ ...(await orig()), lnManagementRepository: porte("mg", ["boxAkzeptieren", "boxZuordnungAufheben"]) }));
vi.mock("../../../modules/ln/rechnungRepository.js", async (orig) => ({ ...(await orig()), rechnungRepository: porte("re", ["bestaetigen", "aufheben", "zeitraumZuordnen", "list"]) }));
vi.mock("../../../modules/projekte/repository.js", async (orig) => ({ ...(await orig()), projekteRepository: porte("pj", ["nachtragAbrechnen"]) }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren, LN_GESTEN, LN_NACHTRAG_GRUND } from "../wirkung/ln.js";
import { LN_REPRISE, LN_GRUENDE } from "../wirkung/lnReprise.js";

const g = (id) => gesteVon(id);
async function lauf(id, ctx) { const x = g(id); const e = x.entwurf(ctx); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
const letzter = () => R.rufe.at(-1);
beforeEach(() => { R.rufe = []; _bancGestenLeeren(); registrieren(); });

describe("V6.reprise · ln · ① paires inverses ≤ 4", () => {
  it("chaque exécution est défaite par la porte inverse", async () => {
    const faelle = [
      ["ln.ln.postfachWoche.postfachErwartungBestaetigen", { sid: "s1" }, "pf.erwartungBestaetigen", "pf.erwartungZuruecknehmen"],
      ["ln.ln.postfachWoche.postfachAusnahmeSetzen", { sid: "s1" }, "pf.ausnahmeSetzen", "pf.ausnahmeZuruecknehmen"],
      ["ln.ln.postfachWoche.postfachKwSchliessen", { kw: "2026-W51" }, "pf.kwSchliessen", "pf.kwOeffnen"],
      ["ln.ln.zeitraum.boxAkzeptieren", { tag: "2026-12-14", bi: "2", von: "2026-12-14", bis: "2026-12-18", tage: "5" }, "mg.boxAkzeptieren", "mg.boxZuordnungAufheben"],
      ["ln.ln.rechnungBestaetigen.rechnungBestaetigenMitPlan", { key: "k1", nr: "R-12", betrag: "1.200" }, "re.bestaetigen", "re.aufheben"],
      ["ln.ln.kanal.kanalPinnen", { id: "m1" }, "kanal.pinnen", "kanal.pinnen"],
      ["ln.ln.dossierPhase.phaseSetzen", { key: "d1", phase: "geprueft" }, "dos.phaseSetzen", "dos.phaseZuruecknehmen"],
    ];
    for (const [id, ctx, hin, zurueck] of faelle) {
      const r = await lauf(id, ctx); expect(letzter()[0], id).toBe(hin);
      await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()[0], id).toBe(zurueck);
      expect(gesteDeckel(r.x), id).toBe(4);
    }
    await lauf("ln.ln.zeitraum.boxAkzeptieren", { tag: "2026-12-14", bi: "2", vonD: "0", bisD: "4" }); expect(R.rufe.at(-1)[1]).toMatchObject({ bi: 2, tage: [0, 1, 2, 3, 4], akteur: "Zwilling" });
  });
});

describe("V6.reprise · ln · ② ≤ 3", () => {
  it("champs obligatoires ; listes ; tous les 3 sans Rückgängig", async () => {
    await expect(lauf("ln.ln.klaerung.klaerungFragen", { ref: "r1", frage: "" })).rejects.toThrow(/Frage/);
    await lauf("ln.ln.anfordern.lnAnfordern", { key: "k1", tag: "2026-12-14", bi: "1", empfaenger: "m1, m2" }); expect(letzter()[1].empfaenger).toEqual([{ id: "m1" }, { id: "m2" }]);   // 24.12 : la porte ne sonne que chez un destinataire { id }
    await expect(lauf("ln.ln.nachtragAbrechnen.nachtragAbrechnen", { id: "n1" })).rejects.toThrow(/Rechnungsnummer/);
    await lauf("ln.ln.nachtragAbrechnen.nachtragAbrechnen", { id: "n1", rechnungNr: "R-9" }); expect(letzter()).toEqual(["pj.nachtragAbrechnen", "n1", "R-9", "Zwilling"]);
    await expect(lauf("ln.ln.erloes.erloesEntfernen", { keys: "" })).rejects.toThrow(/Keine/);
    expect(LN_GESTEN.filter((x) => gesteDeckel(x, {}) === 3).every((x) => typeof x.ausfuehren === "function" && !x.rueckgaengig)).toBe(true);
  });
});

describe("V6.reprise · ln · ③ raisons", () => {
  it("chaque plafond sans exécuteur a sa raison nommée ; plus aucune raison de prudence", () => {
    for (const [id, r] of Object.entries(LN_REPRISE)) { const x = g(id); expect(x, id).toBeTruthy(); if (!r.ausfuehren) expect(Object.values(LN_GRUENDE)).toContain(x.deckelGrund); }
    const erlaubt = new Set([...Object.values(LN_GRUENDE), LN_NACHTRAG_GRUND, "Ohne Rückweg in der Porte: nur nach Ja", "Handlung des Mitarbeiters selbst", "Folgt schon dem Geld-Autopiloten (Freigabe ab Stufe 4, unverändert)"]);
    expect(LN_GESTEN.filter((x) => gesteDeckel(x, {}) < 4 && !erlaubt.has(x.deckelGrund)).map((x) => [x.id, x.deckelGrund])).toEqual([]);
  });
});
