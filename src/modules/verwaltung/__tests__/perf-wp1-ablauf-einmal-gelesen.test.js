// ============================================================
//  26.10.2026 (perf WP1) — LA PASSE D'ÉCHÉANCE LIT UNE FOIS, NE SE REJOUE PAS,
//  ET NE PART PAS D'UNE SESSION MITARBEITER.
//
//  Mesure staging (240 s de repos, Admin) : 168 `list()` venus de
//  `dokumentAblaufMelden` (un par homme), 36 `glocke_senden` ; chez un
//  Mitarbeiter, 25 `glocke_senden` à chaque démarrage.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { ablaufBootErlaubt, ablaufEingabeNeu, _ablaufDrosselZuruecksetzen } from "../ablaufBestand.js";

const MA = [{ id: "wp1-a", name: "WP1, Anna" }, { id: "wp1-b", name: "WP1, Bert" }, { id: "wp1-c", name: "WP1, Cem" }];
const VERW = { art: "dispo", drole: "verwaltung" };
const JOUR = new Date("2026-10-20T08:00:00");

async function decor() {
  const t = await verwaltungRepository.dokumentTypSpeichern({
    name: "WP1-Bahnarzt", kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] });
  for (const m of MA)
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: m.id, typId: t.id, ablaufAm: "2026-11-01",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
  return t;
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  _ablaufDrosselZuruecksetzen();
  setVerlaufAkteur(null);
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); });

describe("WP1 · le bestand des cloches se lit UNE fois par passe", () => {
  it("trois porteurs : aucun list() par homme, une seule lecture d'émetteur", async () => {
    await decor();
    const list = vi.spyOn(notificationsRepository, "list");
    const vomTyp = vi.spyOn(notificationsRepository, "meldungenVomTyp");
    const r = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: JOUR });
    expect(r.geprueft).toBe(3);
    expect(r.gesendet, "le bureau est prévenu pour chaque pièce").toBe(3);
    expect(list, "plus de list() dans la passe").not.toHaveBeenCalled();
    expect(vomTyp, "une lecture pour le bureau ET les trois porteurs").toHaveBeenCalledTimes(1);
    // Idempotence inchangée : la seconde passe trouve tout posé.
    const encore = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: JOUR });
    expect([encore.gesendet, encore.anMitarbeiter]).toEqual([0, 0]);
    const g = (await notificationsRepository.list(VERW)).filter((m) => String(m.id).startsWith("dok-ablauf:"));
    expect(g).toHaveLength(3);
  });

  it("drossel : même compte, même jour, même Datenstand → la passe ne relit rien", async () => {
    const t = await decor();
    setVerlaufAkteur({ name: "Petra", rolle: "verwaltung", drole: "verwaltung" });
    const vomTyp = vi.spyOn(notificationsRepository, "meldungenVomTyp");
    const r1 = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: JOUR });
    expect(r1.gesendet).toBe(3);
    const r2 = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-10-20T15:00:00") });
    expect(r2.gedrosselt).toBe(true);
    expect(r2.gesendet).toBe(0);
    expect(vomTyp).toHaveBeenCalledTimes(1);
    // Le Datenstand change (une nouvelle pièce) : la passe se rejoue.
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "wp1-a", typId: t.id, ablaufAm: "2026-10-25",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const r3 = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: JOUR });
    expect(r3.gedrosselt).toBeUndefined();
    expect(vomTyp).toHaveBeenCalledTimes(2);
    // Le jour change : la passe se rejoue aussi.
    const r4 = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-10-21T08:00:00") });
    expect(r4.gedrosselt).toBeUndefined();
  });

  it("hors session, aucune drossel : la porte se comporte comme avant", async () => {
    await decor();
    const vomTyp = vi.spyOn(notificationsRepository, "meldungenVomTyp");
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: JOUR });
    const r = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: JOUR });
    expect(r.gedrosselt).toBeUndefined();
    expect(vomTyp).toHaveBeenCalledTimes(2);
  });
});

describe("WP1 · le démarrage ne sonne que pour une session Dispo qui écrit « meldungen »", () => {
  it("Mitarbeiter : non ; Dispo au profil réel : oui ; surcharge qui retire le droit : non", () => {
    expect(ablaufBootErlaubt({ role: "ma", name: "WP1, Anna" }, {})).toBe(false);
    expect(ablaufBootErlaubt(null, {})).toBe(false);
    expect(ablaufBootErlaubt({ role: "dispo", drole: "" }, {})).toBe(false);
    expect(ablaufBootErlaubt({ role: "dispo", drole: "erfunden" }, {})).toBe(false);
    expect(ablaufBootErlaubt({ role: "dispo", drole: "verwaltung" }, {})).toBe(true);
    expect(ablaufBootErlaubt({ role: "dispo", drole: "verwaltung" }, { schreibrechte: { meldungen: ["master"] } })).toBe(false);
  });

  // 23.12 (83d8378b484, C4-ABNAHME-3) : `!automatik` devant — tant que les réglages ne sont pas lus, aucun automate n'écrit.
  it("l'effet de démarrage d'App.jsx passe par cette garde (et App.jsx garde son nombre de lignes)", () => {
    const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).toMatch(/if\(!automatik\|\|ablaufGemeldetRef\.current\|\|!session\|\|!data\|\|!ablaufBootErlaubt\(session,data\.stammdaten\)\)return;/);
    expect(APP).toMatch(/ablaufGemeldetRef\.current=true;\s*\n\s*ablaufAmBootMelden\(data\.stammdaten\)/);
  });
});

describe("WP1 · l'écran ne relance la passe que sur un contenu changé", () => {
  it("nouvelle identité, même contenu → non ; contenu changé → oui", () => {
    const docs = [{ id: "d1", mitarbeiterId: "wp1-a", typId: "t1", ablaufAm: "2026-11-01" }];
    const typen = [{ id: "t1", name: "T", pflicht: true, warnungTage: [30] }];
    expect(ablaufEingabeNeu(docs, typen, MA, JOUR)).toBe(true);
    expect(ablaufEingabeNeu(docs.map((d) => ({ ...d })), typen.map((t) => ({ ...t })), [...MA], JOUR)).toBe(false);
    expect(ablaufEingabeNeu([{ ...docs[0], ablaufAm: "2026-11-05" }], typen, MA, JOUR)).toBe(true);
  });
});

// 26.10.2026 (perf WP1c) — mesuré : 61 `sende` en série au démarrage Admin.
describe("WP1c · les cloches d'une passe partent en UN lot", () => {
  it("61 cloches (bureau + porteurs) : un seul sendeAlle, aucun sende", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "WP1c-Schein", kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] });
    const viele = Array.from({ length: 61 }, (_, i) => ({ id: "wp1c-" + i, name: "WP1c, " + i }));
    for (const m of viele)
      await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: m.id, typId: t.id, ablaufAm: "2026-11-01",
        pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    const sende = vi.spyOn(notificationsRepository, "sende");
    const alle = vi.spyOn(notificationsRepository, "sendeAlle");
    const r = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: viele, now: JOUR });
    expect(r.gesendet).toBe(61);
    expect(sende, "plus un seul envoi unitaire").not.toHaveBeenCalled();
    expect(alle, "un lot").toHaveBeenCalledTimes(1);
    expect(alle.mock.calls[0][0].length).toBe(61 + r.anMitarbeiter);
    const g = (await notificationsRepository.list(VERW)).filter((m) => String(m.id).startsWith("dok-ablauf:"));
    expect(g, "les 61 cloches du bureau sont posées").toHaveLength(61);
    // Idempotence inchangée.
    const encore = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: viele, now: JOUR });
    expect(encore.gesendet).toBe(0);
    expect(alle).toHaveBeenCalledTimes(1);
  });
  it("un lot qui échoue : la passe n'est pas « jouée » (la drossel ne la retient pas)", async () => {
    await decor();
    setVerlaufAkteur({ name: "Petra", rolle: "verwaltung", drole: "verwaltung" });
    vi.spyOn(notificationsRepository, "sendeAlle").mockRejectedValueOnce(new Error("offline"));
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: JOUR });
    const r = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: JOUR });
    expect(r.gedrosselt).toBeUndefined();
    expect(r.gesendet).toBe(3);
  });
  // 26.10.2026 (fix) — l'envoi hors de ce fichier (`ablaufLotSenden`) rendait la porte « Nur Lesen »
  // au Gate Sweep : 7 contrôles verts tombaient en « ohne ». Le lot part par `melde` de la porte.
  it("le lot part par la cloche du fichier (`melde`), que le Gate Sweep lit dans la porte", () => {
    const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    const koerper = REPO.slice(REPO.indexOf("async dokumentAblaufMelden({"), REPO.indexOf("async einsatzFreigaben()"));
    expect(koerper).toMatch(/await melde\(lot\.slice\(i, i \+ ABLAUF_LOT_MAX\)\)/);
    expect(koerper).not.toMatch(/ablaufLotSenden/);
  });
});
