// ============================================================
//  R29A-1 (11.11.2026) — UNE PASSE D'ÉCHÉANCE QUI TRÉBUCHE SE REJOUE.
//
//  La porte (`dokumentAblaufMelden`) le promet : « une passe qui a trébuché
//  n'est pas jouée : elle se rejoue au prochain appel ». Mais l'écran retenait
//  la signature de ce qu'il regarde AVANT la passe (`ablaufEingabeNeu`) et
//  avalait l'échec (`.catch(() => {})`) : il n'y avait plus de prochain appel
//  dans l'onglet tant que les pièces ne changeaient pas.
//
//  Attendu : pas de boucle (le rafraîchissement que la passe déclenche
//  elle-même ne la relance pas), mais après ABLAUF_NEUVERSUCH_MS le prochain
//  rafraîchissement de l'écran la rejoue ; une passe jouée ne se rejoue pas.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import * as bestand from "../../modules/verwaltung/ablaufBestand.js";

const MA = [{ id: "r29a-a", name: "R29A, Anna" }, { id: "r29a-b", name: "R29A, Bert" }];
const JOUR = new Date("2026-10-20T08:00:00");
const plus = (ms) => new Date(JOUR.getTime() + ms);
const porte = (a) => verwaltungRepository.dokumentAblaufMelden(a);

async function decor() {
  const t = await verwaltungRepository.dokumentTypSpeichern({
    name: "R29A-Schein", kategorie: "qualifikation", pflicht: true, warnungTage: [30, 7] });
  for (const m of MA)
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: m.id, typId: t.id, ablaufAm: "2026-11-01",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
  setVerlaufAkteur({ name: "Petra", rolle: "verwaltung", drole: "verwaltung" });
  return verwaltungRepository.uebersicht();
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  bestand._ablaufDrosselZuruecksetzen();
  setVerlaufAkteur(null);
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); });

describe("R29A-1 · la passe d'échéance qui trébuche se rejoue, sans boucle", () => {
  it("lecture du bestand tombée : pas rejouée tout de suite, rejouée au rafraîchissement après le délai", async () => {
    const u = await decor();
    expect(bestand.ablaufEingabeNeu(u.maDokumente, u.dokumentTypen, MA, JOUR)).toBe(true);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(notificationsRepository, "meldungenVomTyp").mockRejectedValueOnce(new Error("offline"));
    const gespielt = await bestand.ablaufPasseSpielen(porte, u.maDokumente, u.dokumentTypen, MA, JOUR);
    expect(gespielt, "la passe a trébuché").toBe(false);
    // Le rafraîchissement déclenché par la passe elle-même : pas de boucle.
    expect(bestand.ablaufEingabeNeu(u.maDokumente, u.dokumentTypen, MA, plus(2000))).toBe(false);
    // Plus tard, même Datenstand : la passe repart.
    expect(bestand.ablaufEingabeNeu(u.maDokumente, u.dokumentTypen, MA, plus(bestand.ABLAUF_NEUVERSUCH_MS + 1000)),
      "une passe trébuchée se rejoue").toBe(true);
    const encore = await bestand.ablaufPasseSpielen(porte, u.maDokumente, u.dokumentTypen, MA, plus(bestand.ABLAUF_NEUVERSUCH_MS + 1000));
    expect(encore, "cette fois la passe est jouée").toBe(true);
    expect(bestand.ablaufEingabeNeu(u.maDokumente, u.dokumentTypen, MA, plus(10 * bestand.ABLAUF_NEUVERSUCH_MS)),
      "une passe jouée ne se rejoue pas").toBe(false);
  });

  it("la porte qui jette : même règle", async () => {
    const u = await decor();
    expect(bestand.ablaufEingabeNeu(u.maDokumente, u.dokumentTypen, MA, JOUR)).toBe(true);
    const gespielt = await bestand.ablaufPasseSpielen(() => Promise.reject(new Error("x")), u.maDokumente, u.dokumentTypen, MA, JOUR);
    expect(gespielt).toBe(false);
    expect(bestand.ablaufEingabeNeu(u.maDokumente, u.dokumentTypen, MA, plus(1000))).toBe(false);
    expect(bestand.ablaufEingabeNeu(u.maDokumente, u.dokumentTypen, MA, plus(bestand.ABLAUF_NEUVERSUCH_MS))).toBe(true);
  });

  it("une passe jouée du premier coup : rien ne change (contenu identique → non)", async () => {
    const u = await decor();
    expect(bestand.ablaufEingabeNeu(u.maDokumente, u.dokumentTypen, MA, JOUR)).toBe(true);
    expect(await bestand.ablaufPasseSpielen(porte, u.maDokumente, u.dokumentTypen, MA, JOUR)).toBe(true);
    expect(bestand.ablaufEingabeNeu(u.maDokumente, u.dokumentTypen, MA, plus(5 * bestand.ABLAUF_NEUVERSUCH_MS))).toBe(false);
  });

  it("l'écran passe par ablaufPasseSpielen et n'avale plus l'échec", () => {
    const SRC = readFileSync(new URL("../../modules/verwaltung/components/VerwaltungBereich.jsx", import.meta.url), "utf8");
    expect(SRC).toContain("ablaufPasseSpielen(() => vw.dokumentAblaufMelden({ mitarbeiter: ma, now: new Date() }), vw.maDokumente, vw.dokumentTypen, ma)");
    expect(SRC).not.toMatch(/vw\.dokumentAblaufMelden\(\{ mitarbeiter: ma, now: new Date\(\) \}\)\.catch\(\(\) => \{\}\)/);
  });
});
