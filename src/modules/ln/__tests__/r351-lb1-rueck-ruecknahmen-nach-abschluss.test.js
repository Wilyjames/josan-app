// ============================================================
//  R3.5.1 · L-B1-rück (28.10.2026) — UNE REPRISE APRÈS LA CLÔTURE PASSE,
//  SANS LOHNWIRKUNG, ET SE NOTE « NACH ABSCHLUSS ».
//
//  Inhaber-Entscheid 28.10 14:5xZ (Wortlaut, PR #20, commentaire
//  6472256730, point 3) : « auch die Rücknahmen (Akzeptanz zurücknehmen,
//  entkoppeln, neu zuordnen, Box-Zuordnung aufheben, MA „entfernen“) sind im
//  geschlossenen Monat erlaubt, ohne Lohnwirkung (Lohn bleibt zu, keine
//  Neuberechnung), sichtbarer Vermerk „nach Abschluss“ + Verlauf. Bank:
//  Rücknahme im geschlossenen Monat → ok, Lohn bytegleich. »
//
//  MESURÉ sur 7ad87f96b (3.5.1, prod) : les cinq portes refusaient
//  (« Der Monat 2026-10 ist geschlossen. Monat wieder öffnen »), et
//  « entfernen » sur la carte du Mitarbeiter disait « Monat abgeschlossen:
//  keine Änderung mehr möglich. ». Un LN accepté après la clôture (permis
//  depuis a8b53314e) ne se reprenait donc plus.
//
//  `lnDossier.phaseSetzen` n'est PAS une de ces reprises (il pose une phase
//  de dossier : Entwurf, Rücklauf, Korrektur, archiviert) : il reste fermé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { BUERO_KEY } from "../../lohn/buero.js";
import { lnManagementRepository } from "../managementRepository.js";
import { LN_KEY } from "../repository.js";
import { lnNachAbschlussText } from "../lnMonatSperre.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();
const HOOKS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/hooks.js"), "utf8");

// KW 40/2026 : lundi 28.09 → dimanche 04.10 ; jour 3 = jeudi 01.10.2026.
const TAG = "28.09-04.10.26";
const KEY = `${TAG}|0|3`;
const VERMERK = "nach Abschluss — Lohnmonat 10/2026 geschlossen — keine Lohnwirkung";
const ROLLE = { rolle: "lnb" };

const lohnFoto = () => JSON.stringify(Object.keys(MEM)
  .filter((k) => /lohn|buero|abschluss/i.test(k)).sort().map((k) => [k, MEM[k]]));
const letzte = async (aktion) => (await verlaufListe()).find((e) => e.aktion === aktion);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
  MEM[ABSCHLUSS_KEY] = { "2026-10": { monat: "2026-10", status: "geschlossen",
    geschlossen_am: "2026-11-03T08:00:00.000Z", akteur: "Lohn",
    schnappschuss: { personen: [{ maId: "m01", brutto: "2412.50", stunden: 160 }] } } };
  MEM[BUERO_KEY] = [{ id: "b1", maId: "m01", datum: "2026-10-01", stunden: 8,
    geprueft: { von: "Lohnbüro", ts: "2026-10-31T10:00:00.000Z" } }];
  MEM["state:lohnfreigabe"] = { "2026-10": { m01: { frei: true } } };
  MEM[LN_KEY] = {
    [KEY]: { st: "geprueft", fileId: "f1", wer: "m01", pruefer: "LN-Management", pruefTs: "2026-11-04T09:00:00.000Z" },
    [`${TAG}|1|3`]: { st: "geprueft", fileId: "f2", wer: "m02", pruefer: "LN-Management" },
    [`${TAG}|2|3`]: { st: "hochgeladen", fileId: "f3", wer: "m03" },
    [`${TAG}|0|box`]: { typ: "vorschlag", bestaetigt: true, von: "2026-10-01", bis: "2026-10-02", tage: [3, 4] },
    [`${TAG}|1|box`]: { typ: "manuell", bestaetigt: true, von: "2026-10-01", bis: "2026-10-01", tage: [3] },
  };
});

describe("R3.5.1 · L-B1-rück — les cinq reprises du LN-Management passent après la clôture", () => {
  it("la phrase : « nach Abschluss — Lohnmonat MM/JJJJ geschlossen — keine Lohnwirkung »", () => {
    expect(lnNachAbschlussText("2026-10")).toBe(VERMERK);
    expect(lnNachAbschlussText("")).toBe("");
  });

  it("Akzeptanz zurücknehmen, entkoppeln, neu zuordnen, Box aufheben, Box neu zuordnen : ok, Lohn bytegleich", async () => {
    const vorher = lohnFoto();

    const a = await lnManagementRepository.akzeptanzZuruecknehmen({ key: KEY, rec: MEM[LN_KEY][KEY],
      grund: "falsche Seite", akteur: "LN-Management", ...ROLLE, monat: "2026-10", baustelle: "KL Nord", wer: "m01" });
    expect(MEM[LN_KEY][KEY].st).toBe("hochgeladen");
    expect(a.lohnMonatZu).toBe("2026-10");
    expect(a.nachAbschluss).toBe(true);

    const e = await lnManagementRepository.entkoppeln({ key: `${TAG}|1|3`, rec: MEM[LN_KEY][`${TAG}|1|3`],
      grund: "Baustelle entfallen", akteur: "LN-Management", ...ROLLE, monat: "2026-10", baustelle: "KL Süd", wer: "m02" });
    expect(MEM[LN_KEY][`${TAG}|1|3`].entkoppelt).toBeTruthy();
    expect(e.lohnMonatZu).toBe("2026-10");

    const n = await lnManagementRepository.neuZuordnen({ vonKey: `${TAG}|2|3`, zielKey: `${TAG}|3|3`,
      rec: MEM[LN_KEY][`${TAG}|2|3`], akteur: "LN-Management", vonBaustelle: "KL West", zielBaustelle: "KL Ost",
      monat: "2026-10", zielMonat: "2026-10" });
    expect(MEM[LN_KEY][`${TAG}|3|3`].umgehaengtVon).toBe(`${TAG}|2|3`);
    expect(n.lohnMonatZu).toBe("2026-10");

    const h = await lnManagementRepository.boxZuordnungAufheben({ tag: TAG, bi: 0, grund: "falscher Zeitraum",
      akteur: "LN-Management", ...ROLLE, monat: "2026-10", baustelle: "KL Nord" });
    expect(MEM[LN_KEY][`${TAG}|0|box`].bestaetigt).toBe(false);
    expect(h.lohnMonatZu).toBe("2026-10");

    const b = await lnManagementRepository.boxNeuZuordnen({ vonBoxKey: `${TAG}|1|box`, zielBoxKey: `${TAG}|4|box`,
      rec: MEM[LN_KEY][`${TAG}|1|box`], akteur: "LN-Management", vonBaustelle: "KL Süd", zielBaustelle: "KL Ost",
      monat: "2026-10", zielMonat: "2026-10" });
    expect(MEM[LN_KEY][`${TAG}|4|box`].bestaetigt).toBe(true);
    expect(b.lohnMonatZu).toBe("2026-10");

    expect(lohnFoto(), "un Lohn fermé est fermé").toBe(vorher);
    expect(MEM[ABSCHLUSS_KEY]["2026-10"].status).toBe("geschlossen");

    // Le Verlauf porte le Vermerk « nach Abschluss » sur chacune.
    for (const aktion of ["ln_akzeptanz_zurueckgenommen", "ln_entkoppelt", "ln_zeitraum_aufgehoben"]) {
      const ev = await letzte(aktion);
      expect(ev && ev.details && ev.details.nachAbschluss, aktion).toBe("2026-10");
      expect(ev.details.vermerk, aktion).toBe(VERMERK);
    }
    const umz = (await verlaufListe()).filter((x) => x.aktion === "ln_neu_zugeordnet");
    expect(umz).toHaveLength(2);
    for (const ev of umz) expect(ev.details.vermerk).toBe(VERMERK);
  });

  it("un mois ouvert : aucune note", async () => {
    MEM[ABSCHLUSS_KEY] = {};
    const a = await lnManagementRepository.akzeptanzZuruecknehmen({ key: KEY, rec: MEM[LN_KEY][KEY],
      grund: "x", akteur: "LN-Management", ...ROLLE, monat: "2026-10" });
    expect(a.lohnMonatZu).toBe(null);
    expect(a.nachAbschluss).toBe(false);
    expect((await letzte("ln_akzeptanz_zurueckgenommen")).details.nachAbschluss).toBeUndefined();
  });

  it("le rôle et le motif tiennent toujours : la clôture n'ouvre rien d'autre", async () => {
    await expect(lnManagementRepository.akzeptanzZuruecknehmen({ key: KEY, rec: MEM[LN_KEY][KEY],
      grund: "x", akteur: "Sakra", rolle: "mitarbeiter", monat: "2026-10" })).rejects.toThrow(/Nur /);
    await expect(lnManagementRepository.boxZuordnungAufheben({ tag: TAG, bi: 0, grund: " ",
      akteur: "LN-Management", ...ROLLE, monat: "2026-10" })).rejects.toThrow(/Grund ist Pflicht/);
  });

  // 28.10.2026 · ROT d'EXT-14 (Zug 3.5.4, gate-sweep DOUBLE CLICK) : le refus
  // du mois clos était, par accident, la seule garde de second clic de
  // `neuZuordnen`. Sans lui, un double clic dans un mois clos écrivait deux
  // fois et loggait deux `ln_neu_zugeordnet`. La garde interroge maintenant ce
  // que le premier clic a changé (la source partie, la cible `umgehaengtVon`).
  it("neu zuordnen : le second clic ne réécrit rien et ne logge qu'une fois", async () => {
    const args = { vonKey: `${TAG}|2|3`, zielKey: `${TAG}|3|3`, rec: MEM[LN_KEY][`${TAG}|2|3`],
      akteur: "LN-Management", vonBaustelle: "KL West", zielBaustelle: "KL Ost", monat: "2026-10", zielMonat: "2026-10" };
    await lnManagementRepository.neuZuordnen(args);
    const nachErstem = JSON.stringify(MEM[LN_KEY]);
    const zweiter = await lnManagementRepository.neuZuordnen(args);
    expect(zweiter.unveraendert).toBe(true);
    expect(JSON.stringify(MEM[LN_KEY])).toBe(nachErstem);
    expect((await verlaufListe()).filter((x) => x.aktion === "ln_neu_zugeordnet")).toHaveLength(1);
  });
});

/** Le bouton « entfernen » de la carte du Mitarbeiter (sa ligne d'action). */
function entfernenKnopf() {
  const a = APP.indexOf("tt(\"Leistungsnachweis entfernen?\")");
  if (a < 0) return "";
  return APP.slice(a, APP.indexOf("{tt(\"entfernen\")}</button>", a));
}

// App.jsx ne se monte pas ici : la mesure lit la source, comme S158-4.
describe("R3.5.1 · L-B1-rück — « entfernen » du Mitarbeiter passe après la clôture, et le dit", () => {
  it("plus de refus « Monat abgeschlossen » : le mois se demande, se note, se dit", () => {
    const k = entfernenKnopf();
    expect(k).not.toBe("");
    expect(k).not.toContain("Monat abgeschlossen: keine Änderung mehr möglich.");
    expect(k).toContain("const zuE=mkL&&await abschlussRepository.istGeschlossen(mkL)");
    expect(k).toMatch(/if\(zuE\)logEreignis\(\{domaene:"ln",aktion:"ln_entfernt"[^;]*nachAbschluss:mkL,vermerk:lnNachAbschlussText\(mkL\)/);
    expect(k).toContain("toast(zuE?`${tt(\"LN entfernt\")} · ${tt(lnNachAbschlussText(mkL))}`:tt(\"LN entfernt\"))");
  });

  it("les toasts du LN-Management disent « nach Abschluss » après une reprise", () => {
    expect(HOOKS).toContain("(r.nachAbschluss ? lnNachAbschlussText : lnLohnWirkungText)(r.lohnMonatZu)");
    expect(HOOKS).toContain('toast(tt("Entscheidung zurückgenommen") + ohneLohn(r));');
    expect(HOOKS).toContain('toast(tt("Baustelle entfallen — Nachweis wird neu zugeordnet") + ohneLohn(r));');
    expect(HOOKS).toContain("toast(`${tt(\"LN neu zugeordnet\")} → ${zielBox.title}${ohneLohn(r)}${bleibtAbgelehnt(abZiel.length)}`);");   // 24.12.2026 : + « 1 Tag bleibt abgelehnt » (karte-abgelehnt-1224)
  });
});
