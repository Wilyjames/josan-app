// ============================================================
//  R34 · 27.10.2026 — DIE ABZEICHNUNG STEHT AUF DEM CHECKLISTE-PDF.
//  Note 29 (amendiert 22.10.2026) : « la personne qui a contrôlé peut cocher
//  elle-même dans l'app avec son nom et l'heure ». Entscheid 27.10.2026
//  (Koordinator, Inhaber-Delegation) : das PDF zeigt abgezeichnete Punkte mit
//  Name, Rolle und Zeit, ebenso eine Rücknahme. Vorher blieb die OK-Spalte des
//  Originals IMMER leer, auch wenn in der App abgezeichnet war.
//  Fixture: die des Bancs u3 (erfundene Daten).
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../woche.js";
import { neuesDokument, neueVersion, zustandSetzen, offenePflicht, offeneErgaenzungen, Z_GESENDET }
  from "../dokument/objekt.js";
import { messeDokumentPdf, dokumentPdfBytes, dokumentPdfAusgabe, dokumentDateiName } from "../dokument/pdf.js";
import { akteKonsolidieren, normAktenRegister } from "../akte.js";
import {
  postfachDerGruppe, checklisteEntwurf, checklisteGrappen, checklisteGabarit,
  CHECKLISTE_VORLAGE_VERSION, okKaestenAnzahl,
} from "../checkliste.js";

await import("jspdf");
// Wortlaut 451 : les zones de signature que la maison aurait écrites d'elle-même.
const a451 = (a) => a.protokoll.geschrieben.filter((g) => /^unterschrift\./.test(g.ort));
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

/** Relit des octets de PDF comme la sonde de la maison le fait — même build
 *  « legacy », mêmes options que le banc F4 de C1. Un second lecteur
 *  divergerait au premier correctif. */
async function pdfLesen(bytes) {
  const kopf = String.fromCharCode(...Array.from(bytes.slice(0, 5)));
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
  }).promise;
  const seiten = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const tc = await (await doc.getPage(i)).getTextContent();
    seiten.push(tc.items.map((x) => String(x.str || "")));
  }
  return {
    kopf, seitenZahl: doc.numPages, seiten, items: seiten.flat(),
    text: seiten.map((s) => s.join(" ")).join("\n").replace(/[ \t]+/g, " "),
  };
}

// ------------------------------------------------------------
//  LE MONDE : chantier externe, trois semaines discontinues, trois salariés
//  JOSAN, un FA d'une autre société et un Sh2 de la maison.
// ------------------------------------------------------------
const NAME = "Musterstrecke Nord";
const KUNDE = "Muster Infra AG";
const ANR = "A-MUSTER-1";
const FREMDFIRMA = "Fremdbau Muster GmbH";
const LEUTE = [
  { name: "Anna Muster", funktion: "150 SA", zweit: "" },
  { name: "Bodo Muster", funktion: "200 ARB", zweit: "250 BAE" },
  { name: "Cem Muster", funktion: "200 ARB", zweit: "" },
];
const EIGENTUM = { massnahme: "fremd", material: "fremd", personal: "josan", firma: FREMDFIRMA };

function person(p, tage) {
  const perDay = Array(7).fill(null).map(() => ({}));
  for (const d of tage) perDay[d] = { gemeldet: p.name, funktion: p.funktion, zweitfunktion: p.zweit };
  return { perDay };
}
function woche(tag, monday, tage, mat = []) {
  const b = emptyBlock();
  b.addr = "Musterweg 1, 99999 Musterstadt";
  for (const d of tage) {
    b.titles[d] = NAME;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-19:00", kunde: KUNDE, anr: ANR,
      ap: "Muster Ansprech · 0000 000000", z: { eigentum: EIGENTUM, sipla: "SIPLA-MUSTER-7" } };
  }
  b.pers = LEUTE.map((p) => person(p, tage));
  b.mat = mat;
  return { tag, monday, blocks: [b] };
}
const WEEKS = [
  woche("03.08-09.08.26", new Date(2026, 7, 3).toISOString(), [0, 1, 2], [
    { tag: 0, name: "FA Fremdbau 600", menge: "600", einheit: "m" },
    { tag: 1, name: "SH2 Scheibe", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk" },
  ]),
  woche("10.08-16.08.26", new Date(2026, 7, 10).toISOString(), [0, 1, 2, 3, 4]),
  woche("24.08-30.08.26", new Date(2026, 7, 24).toISOString(), [0, 1]),
];

/** La chaîne complète, jouée une fois, sans horloge cachée. */
function dossier() {
  const gruppe = checklisteGrappen({ weeks: WEEKS })[0];
  const k = akteKonsolidieren(normAktenRegister(null), { gruppe, kunde: KUNDE, jahr: "2026" });
  const bund = postfachDerGruppe(WEEKS, gruppe);
  const entwurf = checklisteEntwurf(bund, { akte: k.eintrag.nummer });
  const dok = neuesDokument({
    id: "dok-u3-1", vorlage: entwurf.vorlage, vorlageVersion: entwurf.vorlageVersion,
    akte: entwurf.akte, baustelle: entwurf.baustelle, zeitraum: entwurf.zeitraum,
    felder: entwurf.felder, tabellen: entwurf.tabellen, zuErgaenzen: entwurf.zuErgaenzen,
    jetzt: "2026-09-29T08:00:00.000Z", erstelltVon: "Prüfer",
  });
  return { gruppe, register: k.register, akte: k.eintrag, bund, entwurf, dok,
    gabarit: checklisteGabarit(entwurf.jahr) };
}

// ============================================================

describe("R34 · Abzeichnungen auf dem Original der Checkliste", () => {
  it("ohne Abzeichnung bleibt die OK-Spalte leer (kein Häkchen von der App)", async () => {
    const { gabarit, dok } = dossier();
    const a = await dokumentPdfAusgabe(gabarit, dok);
    expect(a.protokoll.geschrieben.filter((g) => /\.ok\./.test(g.ort))).toEqual([]);
  });

  it("abgezeichnet: Name, Rolle und Uhrzeit (Berlin) stehen in der OK-Spalte der Zeile", async () => {
    const { gabarit, dok } = dossier();
    const zeile = dok.tabellen.a1[0];
    const schluessel = zeile.schluessel || zeile.nr;
    const pruefungen = {
      [schluessel]: { geprueft: true, geprueftVon: "Jürgen O’Brien", geprueftAm: "2026-10-27T13:05:00.000Z", rolle: "einsatzleiter" },
      [dok.tabellen.b1[0].schluessel || dok.tabellen.b1[0].nr]: { geprueft: false, geprueftVon: "Ola Łukasz", geprueftAm: "2026-10-27T12:00:00.000Z", rolle: "qm",
        zurueckVon: "Ola Lukasz", zurueckAm: "2026-10-27T14:30:00.000Z" },
    };
    const a = await dokumentPdfAusgabe(gabarit, dok, { pruefungen });
    const orte = Object.fromEntries(a.protokoll.geschrieben.filter((g) => /\.ok\./.test(g.ort)).map((g) => [g.ort, g.text]));
    expect(orte["a1.1.ok.name"]).toBe("Jürgen O’Brien");
    expect(orte["a1.1.ok.rolle"]).toBe("Einsatzleitung");
    expect(orte["a1.1.ok.zeit"]).toBe("27.10.26 14:05");
    const gekuerzt = a.protokoll.geschrieben.filter((g) => /\.ok\./.test(g.ort) && g.gekuerzt);
    expect(gekuerzt.map((g) => g.ort + "=" + g.text), "nichts in der OK-Spalte abgeschnitten").toEqual([]);
    expect(orte["b1.1.ok.zurueck"]).toBe("zurückgen.");
    expect(orte["b1.1.ok.name"]).toBe("Ola Lukasz");
    expect(orte["b1.1.ok.zeit"]).toBe("27.10.26 15:30");
    const lu = await pdfLesen(a.bytes);
    expect(lu.seiten[0].join(" ")).toContain("Jürgen O’Brien");
    expect(lu.seiten[0].join(" ")).toContain("27.10.26 14:05");
  });
});
