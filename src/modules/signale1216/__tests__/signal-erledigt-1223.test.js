// C2-STUFE4 (23.12.2026) — une seule règle pour « réglé », les mêmes mots dans la Lage et la cloche. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { nurNochAuskunft, unbestaetigtVon, absageVon, notfallVon, erledigt, schichtVorbei, einsatzTag, vonSelbstSatz, SCHICHT_VORBEI, OHNE_SCHLUSS } from "../signalErledigt.js";
import { bekannterName, istAuskunft, signalName } from "../signalName.js";
import { einNameAn, lageText, regelName, glockeOffen, signalZeile, EIN_NAME_SCHALTER } from "../einName1223.js";
import { entscheidungen, ENTSCHEIDUNG_REGELN } from "../../../lib/entscheidungen.js";
import { gruppiere } from "../../notifications/logic.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const T = "2026-12-23", L = "2026-12-22T08:00:00Z", m = (typ, o = {}) => ({ id: "x", typ, prioritaet: "wichtig", created_at: "2026-12-10T08:00:00Z", ...o });
const woche = (tag) => ({ weekTag: "21.12-27.12.26", block: 0, tag });
describe("réglé", () => {
  it("lire n'est pas régler : une Störung lue reste ; une Auskunft ou une info lue est finie", () => {
    expect(erledigt(m("antrag_neu"), { tag: T })).toBe(false); expect(erledigt(m("antrag_neu", { gelesen_am: L }), { tag: T })).toBe(false);
    expect(istAuskunft("kraftstoff_freigabe")).toBe(true); expect(erledigt(m("kraftstoff_freigabe"), { tag: T })).toBe(false); expect(erledigt(m("kraftstoff_freigabe", { gelesen_am: L }), { tag: T })).toBe(true);
    expect(erledigt(m("antrag_neu", { gelesen_am: L, prioritaet: "info" }), { tag: T })).toBe(true);
  });
  it("l'accusé et le retrait règlent ; « kritisch » lu ne suffit pas", () => {
    for (const k of ["bestaetigt_am", "zurueckgezogen_am"]) expect(erledigt(m("ma_notfall", { prioritaet: "kritisch", [k]: L }), { tag: T })).toBe(true);
    for (const t of ["ma_notfall", "schicht_problem", "kraftstoff_freigabe"]) expect(erledigt(m(t, { prioritaet: "kritisch", gelesen_am: L }), { tag: T })).toBe(false);
  });
  it("la Schicht passée règle ce qui la préparait, jamais un Notfall ni une date illisible", () => {
    expect(einsatzTag(woche(1))).toBe("2026-12-22"); expect(schichtVorbei(m("schicht_zuweisung", { ziel: woche(1) }), T)).toBe(true); expect(schichtVorbei(m("schicht_zuweisung", { ziel: woche(2) }), T)).toBe(false);
    expect(schichtVorbei(m("ma_notfall", { ziel: woche(1) }), T)).toBe(false); expect(schichtVorbei(m("schicht_zuweisung", { ziel: { weekTag: "quatsch" } }), T)).toBe(false); expect(schichtVorbei(m("schicht_zuweisung"), T)).toBe(false);
  });
  it("une Absage dit son chantier et son jour, jamais sa raison ; le jour passé, elle est réglée ; un message lu l'est aussi", () => {
    const a = (text, o = {}) => m("ma_absage", { text, created_at: "2026-12-20T08:00:00Z", ...o });
    expect(absageVon(a("✋ ABSAGE · Banc Nord · Di 22.12.: bin krank seit 01.12."))).toEqual({ baustelle: "Banc Nord", tag: "2026-12-22" }); expect(absageVon(a("✋ ABSAGE · Banc · Mo 04.01.: x")).tag).toBe("2027-01-04"); expect(absageVon(a("✋ ABSAGE · Banc · Mo 04.01.27: x")).tag).toBe("2027-01-04");
    for (const t of ["Hallo 22.12.", "✋ ABSAGE · Banc · Montag: x", ""]) expect(absageVon(a(t))).toBe(null); expect(absageVon(m("schicht_problem", { text: "✋ ABSAGE · Banc · Di 22.12.: x" }))).toBe(null);
    expect(erledigt(a("✋ ABSAGE · Banc · Di 22.12.: x"), { tag: T })).toBe(true); expect(erledigt(a("✋ ABSAGE · Banc · Mi 23.12.: x", { gelesen_am: L }), { tag: T })).toBe(false);
    expect(notfallVon(m("ma_notfall", { text: "🚨 NOTFALL-STANDORT von Muster A: https://x" }))).toBe("Muster A"); expect(notfallVon(m("ma_notfall", { text: "Hilfe" }))).toBe(null);
    expect(erledigt(m("chat_nachricht"), { tag: T })).toBe(false); expect(erledigt(m("chat_nachricht", { gelesen_am: L }), { tag: T })).toBe(true);
  });
  it("après 30 jours, un Ziel gemeldet n'est plus une tâche ; des Schichten non confirmées se comptent", () => {
    const z = (d) => m("ziel_rueckmeldung", { created_at: `${d}T08:00:00Z` }); expect(nurNochAuskunft(z("2026-11-22"), T)).toBe(true); expect(nurNochAuskunft(z("2026-11-23"), T)).toBe(false); expect(nurNochAuskunft(m("antrag_neu", { created_at: "2026-01-01T08:00:00Z" }), T)).toBe(false);
    expect(unbestaetigtVon(m("statistik_daten_unvollstaendig", { text: "[2026-11] Banc: Datenqualität 40 % — 5 Schichten nicht bestätigt — Lohn vorläufig." }))).toEqual({ zahl: 5, baustelle: "Banc" }); expect(unbestaetigtVon(m("statistik_daten_unvollstaendig", { text: "[2026-11] Banc: Datenqualität 40 % — Angaben fehlen." }))).toBe(null);
  });
  it("24.12 : « entfernt », « geändert », « storniert » und die Antwort gehen mit ihrer Schicht, vorher nicht", () => {
    for (const typ of ["schicht_entfernt", "schicht_aenderung", "baustelle_storniert", "zuweisung_status"]) for (const [tag, zu] of [[1, true], [2, false], [6, false]])
      expect(erledigt(m(typ, { prioritaet: "kritisch", ziel: { weekTag: "21.12-27.12.26", tag } }), { tag: "2026-12-23" }), `${typ} ${tag}`).toBe(zu);
  });
  it("les listes : des sortes connues, à faire, sans doublon", () => {
    const l = [...SCHICHT_VORBEI, ...OHNE_SCHLUSS]; expect(new Set(l).size).toBe(l.length);
    for (const t of l) { expect(bekannterName(t), t).toBeTruthy(); if (OHNE_SCHLUSS.includes(t)) expect(istAuskunft(t), t).toBe(false); /* eine vorbeigegangene Schicht beendet auch eine Auskunft (« Aus Schicht entfernt ») */ expect(t).not.toMatch(/lohn|unfall|notfall|sicherheit/); }
  });
  it("la trace dit l'heure de Berlin et la raison ; un geste d'une personne ou un rangement n'en a pas", () => {
    const z = "2026-12-23T13:27:00Z";
    expect(vonSelbstSatz(m("schicht_zuweisung", { zurueckgezogen_am: z, daten: { zurueck_grund: "vorbei", zurueck_weil: "die Schicht vorbei ist" } }))).toBe("Erledigt, von selbst, um 14:27 Uhr, weil die Schicht vorbei ist");
    expect(vonSelbstSatz(m("nachweis_eingereicht", { zurueckgezogen_am: z, daten: { zurueck_grund: "erledigt" } }))).toBe("Erledigt, von selbst, um 14:27 Uhr, weil der Nachweis in der Akte liegt");
    for (const d of [undefined, { zurueck_grund: "info_abgelegt" }]) expect(vonSelbstSatz(m("antrag_neu", { zurueckgezogen_am: z, daten: d }))).toBe(null);
  });
});

describe("clé signale:ein_name_1223", () => {
  let vorher; beforeEach(() => { vorher = _readFromFuerBank({}); }); afterEach(() => { _readFromFuerBank({}); });
  const an = () => _readFromFuerBank({ [EIN_NAME_SCHALTER]: "an" });
  const welt = { schichtProblem: [{ id: "a", name: "Banc" }] };
  it("AUS : la Lage et la cloche d'hier", () => {
    void vorher; expect(einNameAn()).toBe(false); expect(signalZeile(m("antrag_neu", { titel: "Neu: Banc" }))).toBe(null);
    const r = ENTSCHEIDUNG_REGELN.find((x) => x.regel === "schicht_problem"), e = entscheidungen({ ...welt, [r.quellen[0]]: [{ id: "a", name: "Banc" }] }).find((x) => x.regel === "schicht_problem"); expect(e.text).toBe(r.text);
    expect(gruppiere([m("antrag_neu", { gelesen_am: L })]).zuErledigen).toHaveLength(0); expect(gruppiere([m("kraftstoff_freigabe")]).zuErledigen).toHaveLength(1);
  });
  it("AN, Lage : chaque règle dit d'abord le nom du signal ; la paie garde ses mots", () => {
    an();
    for (const r of ENTSCHEIDUNG_REGELN) {
      const e = entscheidungen({ [r.quellen[0]]: [{ id: "a", name: "Banc" }] }).find((x) => x.regel === r.regel), name = regelName(r.regel); if (!e) continue;
      if (/^(nachweis|fahrzeug_tuev|fuehrerschein)_laeuft_ab$/.test(r.regel)) { expect(e.text).toBe(r.text); continue; }   // deux états : la Lage a déjà une phrase pour chacun
      if (name) expect(e.text.startsWith(name), `${r.regel}: ${e.text}`).toBe(true); else { expect(r.regel).toMatch(/lohn|monat/); expect(e.text).toBe(r.text); }
    }
    expect(lageText("schicht_problem", "Schicht auf Problem-Status — Ursache klären")).toBe("Problem auf der Baustelle — Ursache klären");
  });
  it("AN, cloche : une Störung lue reste à faire, une Auskunft est à part, un nom sous le titre", () => {
    an();
    const g = gruppiere([m("antrag_neu", { id: "1", gelesen_am: L }), m("kraftstoff_freigabe", { id: "2" }), m("ma_notfall", { id: "3", prioritaet: "kritisch", gelesen_am: L }), m("schicht_zuweisung", { id: "4", ziel: { weekTag: "07.12-13.12.26", tag: 1 } })]);
    expect(g.zuErledigen.map((x) => x.id).sort()).toEqual(["1", "3"]); expect(g.infos.map((x) => x.id).sort()).toEqual(["2", "4"]);
    expect(glockeOffen(m("antrag_neu", { bestaetigt_am: L }), "wichtig")).toBe(false);
    expect(signalZeile(m("antrag_neu", { titel: "Neu: Banc" }))).toBe(signalName("antrag_neu")); expect(signalZeile(m("antrag_neu", { titel: signalName("antrag_neu") }))).toBe(null); expect(signalZeile(m("lohn_klaerung", { titel: "Banc" }))).toBe(null);
  });
});
