// NUIT-1121 (M8.projektierung) — les deux restes de la famille « dates ISO » de l'Unterkunft :
//  ① le panneau legacy « MEINE UNTERKUNFT » du Mitarbeiter (src/legacy/App.jsx, MaUnterkunftPanel)
//     écrivait « 📆 2026-12-07 → 2026-12-11 » ; la maquette du profil écrit déjà TT.MM.JJJJ ;
//  ② la cloche Disposition « Belegung ohne Mitarbeiter-Konto » portait la période en ISO
//     (P027-2, 11.11 : les avis Unterkunft écrivent « 09.11.2026 »). Les données restent ISO.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository as U, UNTERKUNFT_BELEGUNG_EMPFAENGER, unterkunftZuordnungRepository as Z, unterkunftEntscheidungRepository as E } from "../repository.js";
import { statistikRepository } from "../../statistik/repository.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); });

describe("NUIT-1121 · restes de dates ISO, Unterkunft", () => {
  it("① MaUnterkunftPanel : la période du séjour passe par anzeigeTag", () => {
    const src = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const panel = src.slice(src.indexOf("function MaUnterkunftPanel("));
    const zeile = panel.slice(0, panel.indexOf("<MaUnterkunftKommend")).split("\n").find((z) => z.includes("📆"));
    expect(zeile).toBeTruthy();
    expect(zeile).not.toMatch(/\{b\.von\|\|"\?"\}/);
    expect(zeile).toContain('{b.von?anzeigeTag(b.von):"?"}');
    expect(zeile).toContain('{b.bis?anzeigeTag(b.bis):tt("offen")}');
  });
  it("② « Belegung ohne Mitarbeiter-Konto » : 07.12.2026 → 11.12.2026, puis « → offen »", async () => {
    const u = await U.anlegen({ name: "Beispielheim", adresse: "Musterweg 1, Musterstadt", plaetze: 4 }, "Banc");
    await U.belegen(u.id, { name: "Banc Gast", von: "2026-12-07", bis: "2026-12-11" }, "Banc");
    await U.belegen(u.id, { name: "Banc Gast Zwei", von: "2026-12-08" }, "Banc");
    const l = (await notificationsRepository.list({ art: "dispo", drole: UNTERKUNFT_BELEGUNG_EMPFAENGER[0] }))
      .filter((n) => n.typ === "unterkunft_belegung_ohne_konto").map((n) => n.text);
    expect(l).toContain("Banc Gast: Beispielheim · Musterweg 1, Musterstadt — 07.12.2026 → 11.12.2026. Diese Person wurde NICHT benachrichtigt.");
    expect(l).toContain("Banc Gast Zwei: Beispielheim · Musterweg 1, Musterstadt — 08.12.2026 → offen. Diese Person wurde NICHT benachrichtigt.");
    expect((await U.liste())[0].belegungen[0].von).toBe("2026-12-07");
  });
});

// n°242 (M6 atju) — les cinq derniers sites ISO : trois messages d'erreur de l'Unterkunft (SANS clé : un texte
// qu'on lit et qui n'est écrit nulle part), et le texte de la période d'une Rechnung que la Statistik ÉCRIT au
// Verlauf et dans sa cloche (sous la clé AUS `statistik:datum_klartext` : AUS = la ligne d'aujourd'hui, en ISO).
const ISO = /\b\d{4}-\d{2}-\d{2}\b/;
const fehlerVon = async (p) => { try { await p; return ""; } catch (e) { return String((e && e.message) || e); } };

describe("n°242 · Unterkunft : les messages d'erreur disent TT.MM.JJJJ (sans clé)", () => {
  it("③ Zuordnung anlegen en double : « (…, 01.08.2026 → 31.08.2026, …) »", async () => {
    const u = await U.anlegen({ name: "P-N242-HAUS", plaetze: 2 }, "banc");
    const z = { unterkunftId: u.id, baustelle: "P-N242-BAU", von: "2026-08-01", bis: "2026-08-31", geplant: 1 };
    await Z.anlegen(z, "banc");
    const m = await fehlerVon(Z.anlegen(z, "banc"));
    expect(m).toContain("Diese Zuordnung besteht bereits");
    expect(m).toContain("01.08.2026 → 31.08.2026");
    expect(m).not.toMatch(ISO);
  });
  it("④ Zuordnung ändern vers un double : « (…, 01.08.2026 → offen, …) »", async () => {
    const u = await U.anlegen({ name: "P-N242-HAUS2", plaetze: 2 }, "banc");
    await Z.anlegen({ unterkunftId: u.id, baustelle: "P-N242-BAU", von: "2026-08-01", geplant: 1 }, "banc");
    const b = await Z.anlegen({ unterkunftId: u.id, baustelle: "P-N242-BAU", von: "2026-09-01", geplant: 1 }, "banc");
    const m = await fehlerVon(Z.aendern(b.id, { von: "2026-08-01" }, "banc"));
    expect(m).toContain("Diese Zuordnung besteht bereits");
    expect(m).toContain("01.08.2026 → offen");
    expect(m).not.toMatch(ISO);
  });
  it("⑤ Entscheidung en double : « ab dem 05.10.2099 ist bereits eine Entscheidung festgehalten »", async () => {
    const d = { mitarbeiterName: "P-N242-MA", baustelle: "P-N242-BS", von: "2099-10-05", bis: "2099-10-09", wahl: "fahrt", entschiedenVon: "P-N242-DISPO" };
    await E.entscheidungFesthalten(d, "P-N242-DISPO");
    const m = await fehlerVon(E.entscheidungFesthalten(d, "P-N242-DISPO"));
    expect(m).toContain("ab dem 05.10.2099 ist bereits eine Entscheidung festgehalten");
    expect(m).not.toMatch(ISO);
  });
});

describe("n°242 · Statistik : la période d'une Rechnung au Verlauf (clé statistik:datum_klartext)", () => {
  afterEach(() => { _readFromFuerBank(null); });
  const lauf = async () => {
    setVerlaufAkteur({ name: "P-N242-STAT", rolle: "Statistiker", drole: "statistiker" });
    await statistikRepository.rechnungZeitraumSetzen({ nr: "RE-N242", von: "2026-11-01", bis: "2026-11-30", akteur: "P-N242-STAT", drole: "statistiker" });
    await statistikRepository.rechnungZeitraumSetzen({ nr: "RE-N242", von: "2026-11-02", bis: "2026-11-30", akteur: "P-N242-STAT", drole: "statistiker",
      grund: "Leistung ab dem Zweiten", vorher: { von: "2026-11-01", bis: "2026-11-30", akzeptiert: true } });
    await statistikRepository.rechnungZeitraumZuruecksetzen({ nr: "RE-N242", akteur: "P-N242-STAT", drole: "statistiker", grund: "Vorschlag gilt",
      vorher: { von: "2026-11-02", bis: "2026-11-30", akzeptiert: true } });
    return (await verlaufListe("statistik")).filter((e) => /rechnung_zeitraum/.test(String(e.aktion)));
  };
  it("⑥ clé « an » : vorher / nachher disent « 02.11.2026 – 30.11.2026 »", async () => {
    _readFromFuerBank({ "statistik:datum_klartext": "an" });
    const l = await lauf();
    expect(l.length).toBeGreaterThanOrEqual(3);
    const texte = l.flatMap((e) => [e.vorher, e.nachher]).filter((x) => typeof x === "string");
    expect(texte).toContain("02.11.2026 – 30.11.2026");
    for (const t of texte) expect(t, t).not.toMatch(ISO);
  });
  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé éteinte (${name}) : la ligne d'aujourd'hui, en ISO`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { "statistik:datum_klartext": wert });
      const texte = (await lauf()).flatMap((e) => [e.vorher, e.nachher]).filter((x) => typeof x === "string");
      expect(texte).toContain("2026-11-02 – 2026-11-30");
    });
});
