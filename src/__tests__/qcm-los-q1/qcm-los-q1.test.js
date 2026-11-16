// ============================================================
//  QCM LOS-Q1 (Inhaber, 30.10.2026, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md
//  auf origin/docs/inhaber-entscheide) — QM.
//
//   D8    « Contrôle QM par visite ou par chantier ? » → a) « Par visite »
//         (Audit 14-M3, LUECKEN-STAND E17 : Kette nach Besuchsdatum).
//   E4    « Liste de travail QM pour les écarts » → a) « Oui » (Audit 24-5 :
//         Regel nk_bewertung_offen, Besitzer qm).
//   E4.b  « Cloche QM pour chaque écart nouveau » → a) « Oui, règle propre ».
//
//  ROT AUF DER BASIS (r363 `ad11ace5f`) : der Kontrollbogen bekommt den
//  Einsatzzeitraum (`art: "einsatzzeitraum"`) — ein zweiter Besuch wird
//  v2 derselben Kette ; keine Regel und keine Quelle für unbewertete
//  Abweichungen ; die QM-Glocke hängt nur an der gemeinsamen Liste.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const S = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const K = await import("../../lib/kontrolle.js");
const { zeitraumKetteGleich } = await import("../../lib/dokument/zeitraumKette.js");
const { dokumentAblage } = await import("../../lib/dokument/ablage.js");
const NK = await import("../../lib/audit/nichtkonformitaeten.js");
const { regelVon, SCHALTER_REGELN, NK_BEWERTUNG_OFFEN_SCHALTER } = await import("../../lib/entscheidungen.js");   // P84 (T41) : la règle vit dans SCHALTER_REGELN (interrupteur)
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const KOMPASS = await import("../../lib/kompass.js");
const { notificationsRepository, _resetDemo } = await import("../../modules/notifications/repository.js");

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

// P84 (T41) : ce banc joue les trois Schalter EIN ; les cas AUS sont dans src/__tests__/m5-t41-p84/p84-schalter-aus.test.js
beforeEach(() => { S.setDemo(true); for (const k of Object.keys(S.MEM)) delete S.MEM[k]; _resetDemo(); _readFromFuerBank({ "qm:kontrolle_je_besuch": "an", "qm:nk_bewertung_offen": "an", "qm:nk_eigene_glocke": "an" }); });
afterEach(() => { setVerlaufAkteur(null); vi.restoreAllMocks(); });

const einsatz = { von: "2026-10-01", bis: "2026-11-30", monate: ["10/2026", "11/2026"] };
const besuch = (tag) => ({ von: tag, bis: tag, woche: "2026-W44", tage: [1], umfang: "schicht" });

describe("QCM D8 · eine Kontrolle je Besuch", () => {
  it("der Zeitraum des Bogens ist der Besuch (gewählter Zeitraum), der Einsatzzeitraum reist daneben", () => {
    expect(typeof K.kontrolleBesuchZeitraum).toBe("function");
    const z = K.kontrolleBesuchZeitraum(besuch("2026-10-27"), einsatz);
    expect(z).toMatchObject({ von: "2026-10-27", bis: "2026-10-27", art: "gewaehlt", tage: [1], einsatzVon: "2026-10-01", einsatzBis: "2026-11-30" });
    expect(z.label).toMatch(/^Besuch /);
  });
  it("zwei Besuche sind zwei Ketten, derselbe Besuch bleibt eine", () => {
    const a = K.kontrolleBesuchZeitraum(besuch("2026-10-27"), einsatz);
    const b = K.kontrolleBesuchZeitraum(besuch("2026-11-03"), einsatz);
    expect(zeitraumKetteGleich(a, b)).toBe(false);
    expect(zeitraumKetteGleich(a, K.kontrolleBesuchZeitraum(besuch("2026-10-27"), einsatz))).toBe(true);
  });
  it("die Ablage legt für den zweiten Besuch einen eigenen Bogen an, keine v2 des ersten", async () => {
    const auftrag = (id, tag) => ({ vorlage: K.KONTROLLE_VORLAGE_ID, vorlageVersion: 1, akte: "A-Q1", baustelle: "2026-W44|0",
      zeitraum: K.kontrolleBesuchZeitraum(besuch(tag), einsatz), felder: { besuch: tag }, von: "TEST-QM", id });
    const r1 = await dokumentAblage.nachfuehren(auftrag("dok-k1", "2026-10-27"));
    const r2 = await dokumentAblage.nachfuehren(auftrag("dok-k2", "2026-11-03"));
    expect([r1.art, r2.art]).toEqual(["angelegt", "angelegt"]);
    expect(r2.dokument.wurzel || r2.dokument.id).toBe("dok-k2");
  });
  it("die Vorbereitung im Schirm benutzt den Besuch", () => {
    const s = lies("src/modules/phasec/PhaseCSchirme.jsx");
    // P84 (T41) : sous Schalter EIN le Besuch ; sous AUS la forme d'hier reste (voir p84-schalter-aus).
    expect(s).toContain("const zeitraum = jeBesuch ? kontrolleBesuchZeitraum(entwurf.zeitraum || null, kontrollZeitraum) :");
    expect(s).toContain("try { return schalterAn(KONTROLLE_JE_BESUCH_SCHALTER); } catch { return false; }");
  });
});

const ZIEL = { art: "akte", id: "AKTE-Q1", bezeichnung: "TEST-Baustelle" };
const erfassen = (extra = {}) => NK.nichtkonformitaetenRepository.erfassen({
  herkunft: "kontrolle", herkunftRef: "KON-Q1", ziel: ZIEL, titel: "TEST Abweichung", beschreibung: "TEST", jetzt: "2026-10-30T08:00:00.000Z", ...extra,
});

describe("QCM E4 · Arbeitsliste des QM für neue Abweichungen", () => {
  it("ein Fall ohne Bewertung steht in `bewertungOffen`, ein bewerteter oder geschlossener nicht", () => {
    const s = NK.nkOffeneSchritte([
      { id: "NK-1", titel: "neu" },
      { id: "NK-2", titel: "bewertet", bewertung: { schwere: "gering" } },
      { id: "NK-3", titel: "zu", abschluss: { am: "2026-10-29" } },
    ], { jetzt: "2026-10-30T08:00:00.000Z" });
    expect((s.bewertungOffen || []).map((x) => x.id)).toEqual(["NK-1"]);
    expect(NK.nkQuellen([{ id: "NK-1", titel: "neu" }], { jetzt: "2026-10-30T08:00:00.000Z" }).nkBewertungOffen).toHaveLength(1);
  });
  it("die Regel nk_bewertung_offen gehört dem QM und führt ins Abweichungsregister", () => {
    const r = regelVon("nk_bewertung_offen");
    expect(SCHALTER_REGELN.find((x) => x.regel === "nk_bewertung_offen").schalter).toBe(NK_BEWERTUNG_OFFEN_SCHALTER);
    expect(r).toMatchObject({ besitzer: "qm", ziel: "abweichungen", quellen: ["nkBewertungOffen"] });
    expect(KOMPASS.abschlussBedingung("nk_bewertung_offen")).toBeTruthy();   // P84 : règle à interrupteur → sa condition est sur elle-même (SMART CH7)
  });
  it("die Cockpits geben die Quelle in die Welt", () => {
    for (const f of ["src/modules/koordination/components/GfCockpit.jsx", "src/modules/koordination/components/TeamleiterBereich.jsx"]) {
      expect(lies(f)).toContain("nkBewertungOffen: nkOffen ? nkOffen.bewertungOffen : undefined");
    }
    expect(lies("src/modules/audit/qmLage.js")).toContain('regeln: ["nk_bewertung_offen", "nk_wirksamkeit_offen", "nk_frist_ueberschritten"]');
  });
});

describe("QCM E4.b · eigene Glocke des QM für jede neue Abweichung", () => {
  it("der Teamleiter erfasst : das QM bekommt seine eigene Glocke, und nur einmal", async () => {
    setVerlaufAkteur({ name: "TEST-TL", drole: "teamleiter" });
    const spy = vi.spyOn(notificationsRepository, "sende"); const spyAlle = vi.spyOn(notificationsRepository, "sendeAlle");   // P84 : le gel envoie la liste commune en un lot (AUD-D15-008)
    const r = await erfassen();
    expect(r.art).toBe("erfasst");
    const an = [...spy.mock.calls.map(([n]) => n), ...spyAlle.mock.calls.flatMap(([l]) => l)].map((n) => [n.an, n.typ, n.id]);
    const qm = an.filter(([a]) => a === "dispo:qm");
    expect(qm).toEqual([["dispo:qm", "nichtkonformitaet_qm_neu", `nk-qm-neu:${r.nichtkonformitaet.id}`]]);
    expect(an.map(([a]) => a).sort()).toEqual(["dispo:chefin", "dispo:einsatzleiter", "dispo:qm"]);
  });
  it("das QM erfasst selbst : keine Glocke an sich selbst", async () => {
    setVerlaufAkteur({ name: "TEST-QM", drole: "qm" });
    const spy = vi.spyOn(notificationsRepository, "sende"); const spyAlle = vi.spyOn(notificationsRepository, "sendeAlle");   // P84 : le gel envoie la liste commune en un lot (AUD-D15-008)
    await erfassen({ titel: "TEST Abweichung QM" });
    expect([...spy.mock.calls.map(([n]) => n), ...spyAlle.mock.calls.flatMap(([l]) => l)].map((n) => n.an)).not.toContain("dispo:qm");
  });
});
