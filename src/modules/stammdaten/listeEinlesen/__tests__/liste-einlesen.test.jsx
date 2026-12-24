// C2-EINSTELLEN (23.12.2026) — la liste du Chef revient remplie. Fichier d'essai fabriqué ici (noms inventés), écrit en .xlsx puis relu ;
//  les portes sont les VRAIES (verwaltung, fuhrpark) sur un magasin en mémoire ; seules les Stammdaten ont une file de banc.
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import * as XLSX from "xlsx";

import { buendeln, chromiumOeffnen } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { setDemo, sGet, sSet } from "../../../../lib/storage.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { verwaltungRepository } from "../../../verwaltung/repository.js";
import { unterkunftEntscheidungRegelnRepository } from "../../../unterkunft/repository.js";
import { materialRepository } from "../../../material/repository.js";
import { statistikRepository } from "../../../statistik/repository.js";
import { kostenmodell } from "../../../statistik/logic.js";
import { fuhrparkRepository } from "../../../fuhrpark/repository.js";
import { standardSatz } from "../../../standardwerte/katalog.js";
import { heuteIso } from "../../../../lib/dates.js";
import { listeLesen, mappeAusDatei, tagLesen, zahlLesen } from "../lesen.js";
import { listePruefen } from "../pruefen.js";
import { blattSchreiben, INZWISCHEN, NICHT_ANGENOMMEN, umkehren } from "../schreiben.js"; import { portale as echtePortale } from "../tueren.js";
import { darfBlatt, listeEinlesenAn, LISTE_SCHALTER } from "../schalter.js";
import ListeEinlesen from "../ListeEinlesen.jsx";

const HEUTE = heuteIso(), plus = (n) => new Date(Date.parse(`${HEUTE}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10), IN1 = plus(400), IN2 = plus(700), VORBEI = plus(-20);
const excel = (iso) => Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.UTC(1899, 11, 30)) / 864e5), de = (iso) => `${iso.slice(8)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

const U = (n) => `0a1b2c3d-1111-4222-8333-00000000000${n}`;
const KOPF = {
  Nachweise: ["", "Nr.", "Sperre", "Mitarbeiter", "Nachweis", "Gültig bis", "Antwort", "Neu gültig bis", "Bemerkung, freiwillig", "Noch offen", "", "", "", "", "", "", "Kennung der App", "", "Felder"],
  Baustellen: ["", "Nr.", "Wie eilig", "Baustelle", "Letzter Tag im Plan", "Läuft sie im Januar weiter?", "Straße und Hausnummer", "PLZ", "Ort", "Bundesland", "Bemerkung", "Noch offen", "Treffpunkt aus dem Wochenplan", "", "", "", "", "", "Kennung der App", "", "Felder"],
  Fahrzeuge: ["", "Nr.", "Wie eilig", "Kennzeichen", "Fahrzeug", "Fahrer", "TÜV gültig bis", "Versicherungsnummer", "Versicherung läuft wirklich bis", "Bemerkung", "Noch offen", "Was fehlt", "", "", "Kennung der App", "", "Felder"],
  Mitarbeiter: ["", "Nr.", "Wie eilig", "Mitarbeiter", "Zuletzt eingeplant", "Noch bei uns?", "Funktion", "Eintritt am", "Vertragsart oder Stunden", "Stunden je Woche", "DATEV-Nummer", "Bemerkung", "Noch offen", "Was auffällt", "Sperre, nur zur Info", "Kennung der App", "", "Felder"],
  "Preise und Regeln": ["", "Nr.", "Wie eilig", "Worum es geht", "Bereich", "Einheit", "Heute in der App", "Vorschlag", "Euer Wert", "Bemerkung", "Stand", "Was dann geht", "Woher der Vorschlag kommt", "Kennung der App", "", "Felder"],
};
/** Une feuille comme celle du Chef : titre, vide, en-têtes ligne 6, « Bsp. » ligne 7, données dès la ligne 8. */
const blatt = (name, zeilen) => { const k = KOPF[name], z = (o, nr) => { const a = k.map(() => null); a[1] = nr; for (const [t, v] of Object.entries(o)) a[k.indexOf(t)] = v; return a; };
  return [["", name], [], [], [], [], [...k], z({ "Kennung der App": "beispiel", ...Object.fromEntries(k.filter((t) => ["Antwort", "Euer Wert"].includes(t)).map((t) => [t, "Beispiel"])) }, "Bsp."), ...zeilen.map((o, i) => z(o, i + 1))]; };
const BLAETTER = () => ({
  "Übersicht": [["JOSAN"]],
  Nachweise: blatt("Nachweise", [
    { Mitarbeiter: "FALSCHER NAME", "Kennung der App": "m1|t-sipo|d1", Antwort: "neuer Nachweis liegt vor", "Neu gültig bis": excel(IN1), "Bemerkung, freiwillig": "Papier liegt im Büro" },
    { "Kennung der App": "m1|t-sipo|d2", "Neu gültig bis": de(plus(-5)) }, { "Kennung der App": "m1|t-sipo|gibtsnicht", "Neu gültig bis": de(IN1) }, { "Kennung der App": "m2|t-sipo|d3", Antwort: "Person ist nicht mehr bei uns" },
    { "Kennung der App": "m4|t-sipo|", Antwort: "neuer Nachweis liegt vor", "Neu gültig bis": de(IN2) }, { "Kennung der App": "m3|t-sipo|d4", Antwort: "unbekannt" }, { "Kennung der App": "m3|t-sipo|d5", Antwort: "neuer Nachweis liegt vor" }]),
  Baustellen: blatt("Baustellen", [
    { "Kennung der App": U(1), "Läuft sie im Januar weiter?": "ja", "Straße und Hausnummer": "Musterweg 1", PLZ: 4109, Ort: "Teststadt", Bundesland: "Sachsen" },
    { "Kennung der App": U(2), PLZ: "1234" }, { "Kennung der App": U(3), "Läuft sie im Januar weiter?": "nein" }]),
  Fahrzeuge: blatt("Fahrzeuge", [
    { "Kennung der App": "f1", "TÜV gültig bis": excel(IN1), Versicherungsnummer: "V-1", "Versicherung läuft wirklich bis": de(IN2) }, { "Kennung der App": "f2", "TÜV gültig bis": "bald" }, { "Kennung der App": "f2x", "TÜV gültig bis": de(IN1) }]),
  Mitarbeiter: blatt("Mitarbeiter", [
    { "Kennung der App": "m1", "Noch bei uns?": "ja", Funktion: "100 SI", "Eintritt am": "01.03.2024", "Vertragsart oder Stunden": "Vollzeit 168 h", "Stunden je Woche": "38,5", "DATEV-Nummer": 712 },
    { "Kennung der App": "m2", "Noch bei uns?": "nein", Funktion: "100 SI" }, { "Kennung der App": "m3", "Vertragsart oder Stunden": "Vollzeit 168 h", "DATEV-Nummer": "712", Funktion: "999 XY" }]),
  "Preise und Regeln": blatt("Preise und Regeln", [{ "Kennung der App": "probe.bett", "Euer Wert": "42,50" }, { "Kennung der App": "uk.auswahlGruende.kosten", "Euer Wert": "aus" }, { "Kennung der App": "uk.kandidatAbKm", Vorschlag: 400, Stand: "Vorschlag gilt" },
    { "Kennung der App": "uk.kandidatAbMinuten", Vorschlag: 180, Stand: "noch offen" }, { "Kennung der App": "kraftstoff.preis", "Euer Wert": "1,79 €" }, { "Kennung der App": "material.preis:Eimer", "Euer Wert": 12 }, { "Kennung der App": "kostenmodell:leasing", "Euer Wert": "Nicht umlegen (Gemeinkosten, keine Baustelle)" },
    { "Kennung der App": "soll.gesamt", "Euer Wert": 0.95 }, { "Kennung der App": "frist.schritt.a.b#2", "Euer Wert": 900 }, { "Kennung der App": "gibt.es.nicht", "Euer Wert": 3 }, { "Kennung der App": "probe.wechsel", "Euer Wert": "viel" }]),
});
const alsDatei = (b = BLAETTER()) => { const wb = XLSX.utils.book_new(); for (const [n, z] of Object.entries(b)) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(z), n); const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" }); return { name: "liste.xlsx", arrayBuffer: async () => buf }; };

let sd, standard, spuren;
const MA = () => [{ id: "m1", name: "Anton Beispiel" }, { id: "m2", name: "Berta Probe" }, { id: "m3", name: "Cem Muster", vertrag: "teilzeit_80", datevPersonalnr: "" }, { id: "m4", name: "Dora Test", datevPersonalnr: "5" }];
// le Regler : la vraie porte serveur a ses bancs (einstellung-wirkt-zwilling) ; ici, un double au même contrat
let ziel;
const regler = { laden: async () => ({ nach: (id) => ({ "soll.gesamt": { id, name: "Gesamtziel des Betriebs", heute: { wert: ziel, text: `${ziel} %` }, darf: { ja: true }, grenzen: { einheitText: "%" } }, "frist.schritt.a.b#2": { id, name: "Frist: Probe", heute: { wert: 2, text: "2 Werktage" }, darf: { ja: true }, grenzen: { einheitText: "Werktage" } } })[id] || null, pruefen: (r, n) => (n > 100 ? "Bitte einen Wert von 0 bis 100 wählen." : "") }),
  setzen: async (t) => { const v = ziel; ziel = t.neu; return { ok: true, beleg: { vorher: v } }; }, zurueck: async (b) => { ziel = b.vorher; return { ok: true }; } };
const portale = async () => ({ verwaltung: verwaltungRepository, fuhrpark: fuhrparkRepository, unterkunft: unterkunftEntscheidungRegelnRepository, material: materialRepository, statistik: statistikRepository, regler, baustellen: async () => BST, standardLaden: async () => standard, standardSpeichern: async (k, w) => { standard = { ...standard, [k]: w == null ? standardSatz(null)[k] : { wert: w, eigen: true } }; } });
const mutiere = async (fn) => { fn(sd); sd = JSON.parse(JSON.stringify(fn(sd))); return sd; };
const P = async () => ({ ...(await portale()), mutiereStammdaten: mutiere, akteur: "Leitung", drole: "chefin", schreibRechte: null, logEreignis: (x) => spuren.push(x) });
const BST = ["Teststadt Nord", "Teststadt Süd", "Teststadt West"].map((name, i) => ({ id: U(i + 1), name }));
const pruefe = async (b) => { const p = await portale(); return listePruefen(listeLesen(await mappeAusDatei(alsDatei(b))), { sd, verwaltung: await p.verwaltung.uebersicht(), fuhrpark: await p.fuhrpark.uebersicht(), standard, unterkunft: await p.unterkunft.lesen(), material: await p.material.uebersicht(), statistik: await p.statistik.uebersicht(), regler: await regler.laden(), baustellen: BST, heute: HEUTE }); };
const je = (l, id) => l.find((b) => b.id === id).aenderungen, kurz = (l) => l.map((a) => [a.nr, a.feld, a.stand]);

beforeAll(() => { setDemo(true); });
beforeEach(async () => {
  _readFromFuerBank({}); spuren = []; ziel = 90; standard = standardSatz(null); sd = { mitarbeiter: MA(), baustellenAdr: {}, baustellenAdrFelder: {} };
  const d = (id, mitarbeiterId, ablaufAm) => ({ id, mitarbeiterId, typId: "t-sipo", ablaufAm, pruefung: { status: "geprueft", wer: "Verwaltung", am: "2025-01-01T08:00:00.000Z" }, deletedAt: null });
  await sSet("state:verwaltung", { dokumentTypen: [{ id: "t-sipo", name: "Testschein", kategorie: "qualifikation", ablaufPflicht: true }], maDokumente: [d("d1", "m1", VORBEI), d("d2", "m1", VORBEI), d("d3", "m2", VORBEI), d("d4", "m3", VORBEI), d("d5", "m3", VORBEI)], maFunktionen: { m1: ["150 SA"] } });
  await sSet("state:unterkunft_entscheidung_regeln", { kandidatAbKm: 1500 }); await sSet("state:material", { inventar: [{ id: "a1", name: "Eimer", bestand: 2 }] }); await sSet("state:statistik", {}); await sSet("state:personalakte", { dokumente: { d1: { dateiId: "datei-1", fname: "schein.pdf", notiz: "Ordner 3" } } });
  await sSet("state:fuhrpark", { fahrzeuge: [{ id: "f1", kennzeichen: "DA-AB 1", name: "Bus", typ: "bus", status: "verfuegbar", tuevBis: null }, { id: "f2", kennzeichen: "DA-AB 2", typ: "auto", status: "verfuegbar" }], versicherungen: [] });
});

it("Datum und Zahl, wie man sie in Excel tippt", () => {
  expect([46022, "31.12.2025", "31.12.25", "2025-12-31", "31.02.2026", "bald", 0].map(tagLesen)).toEqual(["2025-12-31", "2025-12-31", "2025-12-31", "2025-12-31", null, null, null]);
  expect(["1.234,5", "38,5 h", "12 €", 7, "viel", "1,2,3"].map(zahlLesen)).toEqual([1234.5, 38.5, 12, 7, null, null]);
});

it("jede Zeile sagt: ändert sich, stimmt nicht oder von Hand ; das Beispiel und leere Zeilen zählen nicht", async () => {
  const l = await pruefe();
  expect(l.map((b) => b.fehler)).toEqual([null, null, null, null, null]);
  expect(kurz(je(l, "nachweise"))).toEqual([[8, "Gültig bis", "aendern"], [9, "Gültig bis", "fehler"], [10, "Gültig bis", "fehler"], [11, "Austritt", "hinweis"], [12, "Gültig bis", "aendern"], [14, "Gültig bis", "fehler"]]);
  expect(je(l, "nachweise")[0].wer).toBe("Anton Beispiel, Testschein");   // la Kennung décide, pas le nom écrit dans la liste
  expect(kurz(je(l, "baustellen"))).toEqual([[8, "Adresse", "aendern"], [8, "Bundesland", "aendern"], [9, "Adresse", "fehler"], [10, "Läuft weiter", "hinweis"]]);
  expect(je(l, "baustellen")[0].neu).toBe("Musterweg 1, 04109 Teststadt");
  expect(kurz(je(l, "fahrzeuge"))).toEqual([[8, "TÜV gültig bis", "aendern"], [8, "Versicherung", "aendern"], [9, "TÜV gültig bis", "fehler"], [10, "Fahrzeug", "fehler"]]);
  expect(kurz(je(l, "mitarbeiter"))).toEqual([[8, "Funktion", "aendern"], [8, "Eintritt", "aendern"], [8, "Vertragsart", "aendern"], [8, "Stunden je Woche", "aendern"], [8, "DATEV-Nummer", "aendern"], [9, "Austritt", "hinweis"], [10, "Funktion", "fehler"], [10, "Vertragsart", "hinweis"], [10, "DATEV-Nummer", "fehler"]]);
  expect(kurz(je(l, "preise"))).toEqual([[8, "Wert", "aendern"], [9, "Auswahlgrund", "aendern"], [10, "Wert", "aendern"], [12, "Wert", "aendern"], [13, "Preis im Lager", "aendern"], [14, "Verteilung der Kosten", "aendern"], [15, "Ziel", "aendern"], [16, "Frist", "fehler"], [17, "Wert", "fehler"], [18, "Wert", "fehler"]]);
  expect(je(l, "preise").slice(0, 7).map((a) => `${a.alt} → ${a.neu}`)).toEqual(["leer → 42,50 €", "an → aus", "1.500 km → 400 km", "leer → 1,79 € je Liter", "leer → 12,00 €", "Pauschal auf alle Baustellen (nach Einsatztagen) → Nicht umlegen (Gemeinkosten, keine Baustelle)", "90 % → 95 %"]);
  expect([je(l, "preise")[2].satz, je(l, "nachweise")[0].bemerkung]).toEqual(["Das ist der Vorschlag, ihr habt nichts Eigenes eingetragen.", "Papier liegt im Büro"]);
});

it("ein Blatt ohne Kennung oder mit fehlender Spalte wird abgelehnt ; eine verschobene Spalte schadet nicht ; doppelte Zeile zählt einmal", async () => {
  const b = BLAETTER(); b.Nachweise[5][16] = "Etwas"; b.Baustellen[5][7] = "Postleitz."; delete b["Preise und Regeln"];
  b.Fahrzeuge = b.Fahrzeuge.map((z) => (z.length > 6 ? [...z.slice(0, 6), "neue Spalte", ...z.slice(6)] : z)); b.Mitarbeiter.push([...b.Mitarbeiter[7]]);
  const l = await pruefe(b);
  expect(l.map((x) => !!x.fehler)).toEqual([true, true, false, false, true]);
  expect(kurz(je(l, "fahrzeuge")).slice(0, 2)).toEqual([[8, "TÜV gültig bis", "aendern"], [8, "Versicherung", "aendern"]]);
  expect(je(l, "mitarbeiter").filter((a) => a.nr === 11).map((a) => a.stand)).toEqual(["fehler"]);
});

it("Ja schreibt durch die echten Türen, Rückgängig stellt alles zurück", async () => {
  const vorSd = JSON.stringify(sd), l = await pruefe(), p = await P(), erg = {};
  for (const b of l) { const t = b.aenderungen.filter((a) => a.tat); erg[b.id] = { t, r: await blattSchreiben(t, p) }; }
  expect(Object.values(erg).flatMap((e) => e.r.filter((x) => !x.ok).map((x) => [x.id, x.grund]))).toEqual([]);
  const v = await verwaltungRepository.uebersicht(), d1 = v.maDokumente.find((d) => d.id === "d1");
  expect([d1.ablaufAm, d1.dateiId, d1.fname, d1.notiz, d1.pruefung]).toEqual([IN1, "datei-1", "schein.pdf", "Ordner 3", undefined]);   // le fichier reste, le contrôle tombe
  expect([v.maDokumente.find((d) => d.mitarbeiterId === "m4").ablaufAm, v.maFunktionen.m1, v.maFunktionen.m2]).toEqual([IN2, ["100 SI", "150 SA"], undefined]);
  const f = await fuhrparkRepository.uebersicht(); expect([f.fahrzeuge[0].tuevBis, f.fahrzeuge[1].tuevBis ?? null, f.versicherungen.map((x) => [x.versicherungsnummer, x.bis])]).toEqual([IN1, null, [["V-1", IN2]]]);
  expect(sd.mitarbeiter[0]).toMatchObject({ eintritt: "2024-03-01", vertrag: "vollzeit_168", datevPersonalnr: "712" }); expect(sd.mitarbeiter[2].vertrag).toBe("teilzeit_80");
  expect([sd.vertragsWochenstunden.m1[0].stunden, sd.baustellenAdr["Teststadt Nord"], standard.nacht.wert]).toEqual([38.5, expect.stringContaining("04109 Teststadt"), 42.5]);
  const preise = async () => { const R = await unterkunftEntscheidungRegelnRepository.lesen(); return [R.kandidatAbKm, R.auswahlGruende.kosten, sd.preis || null, (await materialRepository.uebersicht()).inventar[0].preis || null, kostenmodell((await statistikRepository.uebersicht()).einstellungen).leasing, ziel]; };
  expect(await preise()).toEqual([400, false, 1.79, 12, "nicht_umlegen", 95]);
  expect(spuren.map((x) => x.aktion)).toEqual(expect.arrayContaining(["vertragsart_geaendert", "datev_personalnr_geaendert", "mitarbeiter_geaendert", "baustelle_liste_eingetragen"]));

  for (const b of l) { const um = umkehren(erg[b.id].t, erg[b.id].r), r = await blattSchreiben(um, p, { zurueck: true }); expect(r.filter((x) => !x.ok)).toEqual([]); }
  const v2 = await verwaltungRepository.uebersicht(), f2 = await fuhrparkRepository.uebersicht();
  expect([v2.maDokumente.find((d) => d.id === "d1").ablaufAm, v2.maFunktionen.m1, f2.fahrzeuge[0].tuevBis, f2.versicherungen, standard.nacht.eigen]).toEqual([VORBEI, ["150 SA"], null, [], false]);
  expect(await preise()).toEqual([1500, true, null, null, "pauschal_tage", 90]); expect(v2.maDokumente.filter((d) => d.mitarbeiterId === "m4" && !d.deletedAt)).toEqual([]);
  expect(sd.mitarbeiter).toEqual(JSON.parse(vorSd).mitarbeiter); expect(sd.vertragsWochenstunden).toEqual({}); expect(sd.baustellenAdr["Teststadt Nord"] || "").toBe("");
});

it("wer inzwischen geändert hat, behält recht ; was der Server still weglässt, heißt nicht übernommen", async () => {
  const l = await pruefe(), p = await P();
  sd = { ...sd, mitarbeiter: sd.mitarbeiter.map((m) => (m.id === "m1" ? { ...m, eintritt: "2020-01-01" } : m)) }; const S = await sGet("state:fuhrpark"); await sSet("state:fuhrpark", { ...S, fahrzeuge: S.fahrzeuge.map((x) => ({ ...x, tuevBis: IN2 })) });
  const ma = await blattSchreiben(je(l, "mitarbeiter").filter((a) => a.tat), p), fz = await blattSchreiben(je(l, "fahrzeuge").filter((a) => a.tat), p);
  expect(ma.find((x) => x.id.endsWith("Eintritt")).grund).toBe(INZWISCHEN); expect(sd.mitarbeiter[0].eintritt).toBe("2020-01-01"); expect(fz[0].grund).toBe(INZWISCHEN); expect(fz[1].ok).toBe(true);
  const taub = { ...p, mutiereStammdaten: async (fn) => { fn(sd); return sd; } }, bs = await blattSchreiben(je(l, "baustellen").filter((a) => a.tat), taub);
  expect(bs.map((x) => x.ok)).toEqual([false, false]);
});

it("die echte Tür liest nach dem Ja neu : Vertrag und Stunden, die der Server für dieses Profil weglässt, heißen nicht übernommen und stehen nicht im Verlauf", async () => {
  const l = await pruefe(), echt = await echtePortale({ drole: "verwaltung", heute: HEUTE });
  const p = { ...(await P()), stammdatenLesen: echt.stammdatenLesen, mutiereStammdaten: async (fn) => { const alles = fn(sd), { vertragsWochenstunden, ...rest } = alles; void vertragsWochenstunden; await sSet("app:stammdaten", { ...rest, mitarbeiter: rest.mitarbeiter.map(({ vertrag, ...m }) => (void vertrag, m)) }); return alles; } };   // comme l'app : la mutation rend ce qu'elle a envoyé
  const r = await blattSchreiben(je(l, "mitarbeiter").filter((a) => a.tat && a.feld !== "Funktion"), p);
  expect(r.map((x) => [x.id.split(".").pop(), x.ok])).toEqual([["Eintritt", true], ["Vertragsart", false], ["Stunden je Woche", false], ["DATEV-Nummer", true]]); expect(r[1].grund).toBe(NICHT_ANGENOMMEN);
  expect(spuren.map((x) => x.aktion).sort()).toEqual(["datev_personalnr_geaendert", "mitarbeiter_geaendert"]);
});

it("wer Ja sagen darf, je Blatt ; die Schalter-Fiche: AUS = nicht da", () => {
  const wer = (b) => ["master", "chefin", "verwaltung", "fuhrpark", "teamleiter", "lohn", null].filter((d) => darfBlatt(b, d));
  expect([wer("nachweise"), wer("mitarbeiter"), wer("fahrzeuge")]).toEqual([["master", "chefin"], ["master", "chefin", "verwaltung"], ["master", "chefin", "fuhrpark"]]);
  expect(listeEinlesenAn()).toBe(false); _readFromFuerBank({ [LISTE_SCHALTER]: "an" }); expect(listeEinlesenAn()).toBe(true);
});

// ---- der echte Bildschirm in Chromium, Türen im Speicher, dieselbe Datei ----
const EINGANG = `
import { createRoot } from "react-dom/client"; import { createElement as h } from "react";
import { css } from "src/styles.js";
import FrageHost from "src/components/FrageHost.jsx";
import ListeEinlesen from "src/modules/stammdaten/listeEinlesen/ListeEinlesen.jsx";
import { mappeAusDatei } from "src/modules/stammdaten/listeEinlesen/lesen.js"; import { setVerlaufAkteur } from "src/lib/verlauf.js";
const q = new URLSearchParams(location.hash.slice(1)); document.documentElement.dataset.theme = q.get("theme") || "light";
let F = { fahrzeuge: [{ id: "f1", kennzeichen: "DA-AB 1", name: "Bus", typ: "bus", tuevBis: null }, { id: "f2", kennzeichen: "DA-AB 2" }], versicherungen: [] };
window.F = () => F; window.wer = []; setVerlaufAkteur({ name: "Lea Leitung", drole: "chefin" }); window.toasts = []; window.ziele = [];
const portale = async () => ({ verwaltung: { uebersicht: async () => window.V }, standardLaden: async () => ({}), standardSpeichern: async () => {}, unterkunft: { lesen: async () => ({ kandidatAbKm: 1500, auswahlGruende: {} }) }, material: { uebersicht: async () => ({ inventar: [] }) }, statistik: { uebersicht: async () => ({ einstellungen: {} }), kostenmodellSetzen: async (x) => { window.wer.push(x.akteur); } }, regler: { laden: async () => null }, baustellen: async () => window.B,
  fuhrpark: { uebersicht: async () => F, speichern: async (f) => { F = { ...F, fahrzeuge: F.fahrzeuge.map((x) => (x.id === f.id ? { ...x, tuevBis: f.tuevBis } : x)) }; },
    versicherungSpeichern: async (v) => { const n = { ...v, id: v.id || "v1" }; F = { ...F, versicherungen: [n] }; return n; }, versicherungLoeschen: async () => { F = { ...F, versicherungen: [] }; } } });
window.zeigen = (sd, v, drole, b) => { window.V = v; window.B = b; createRoot(document.getElementById("wurzel")).render(h("div", { className: "app", style: { padding: 12 } }, h("style", null, css), h(FrageHost),
  h("section", { className: "sec" }, h("div", { className: "sec-b" }, h(ListeEinlesen, { sd, drole, mutiereStammdaten: async (f) => f(sd), onZiel: (z) => window.ziele.push(z), toast: (t) => window.toasts.push(t), tueren: { mappe: mappeAusDatei, portale } }))))); };
window.bereit = true;
`;
let C, skript; beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(EINGANG); }, 120000); afterAll(async () => { if (C && C.browser) await C.browser.close(); });
const puffer = async (b) => ({ name: "liste.xlsx", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", buffer: Buffer.from(await alsDatei(b).arrayBuffer()) });

it("der Bildschirm: Datei, Das ändert sich, Ja je Blatt, Rückgängig ; kein Entwicklerwort ; passt aufs Telefon", async (ctx) => {
  if (C.grund) return ctx.skip();
  const p = await C.seite(skript); await p.waitForFunction(() => window.bereit);
    await p.evaluate(([a, v, b]) => window.zeigen(a, v, "chefin", b), [sd, await verwaltungRepository.uebersicht(), BST]);
  await p.setInputFiles('input[type="file"]', await puffer({ Tabelle1: [["x"]] })); await p.waitForSelector('[role="alert"]'); expect(await p.textContent('[role="alert"]')).toContain("Das ist nicht die Liste");
  await p.setInputFiles('input[type="file"]', await puffer()); const FZ = '[data-blatt="fahrzeuge"]'; await p.waitForSelector(FZ);
  expect(await p.locator("section[data-blatt]").count()).toBe(5); expect(await p.textContent(FZ)).toContain("2 ändern sich · 2 stimmen nicht");
  expect(await p.locator("body").innerText()).not.toMatch(/undefined|NaN|(?<!als )\bnull\b|\bRPC\b|state:/);
  if (process.env.BILDER) for (const [b, t] of [[1440, "light"], [390, "light"], [1440, "dark"], [390, "dark"]]) { await p.setViewportSize({ width: b, height: 900 }); await p.evaluate((x) => { document.documentElement.dataset.theme = x; }, t); await p.screenshot({ path: `${process.env.BILDER}/liste-${b}-${t}.png`, fullPage: true }); }
  await p.setViewportSize({ width: 390, height: 800 }); expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await p.click(`${FZ} [data-anker="stammdaten.liste.ja"]`); await p.getByRole("button", { name: "Ja, übernehmen", exact: true }).click(); await p.waitForSelector(`${FZ} [data-stand="ok"]`);
  expect(await p.evaluate(() => [window.F().fahrzeuge[0].tuevBis, window.F().versicherungen.length])).toEqual([IN1, 1]); expect(await p.locator(`${FZ} [data-stand="ok"]`).count()).toBe(2);
  await p.click(`${FZ} [data-anker="stammdaten.liste.zurueck"]`); await p.waitForFunction(() => window.F().versicherungen.length === 0 && window.toasts.length === 2);
  expect(await p.evaluate(() => window.F().fahrzeuge[0].tuevBis)).toBe(null); expect(await p.locator(`${FZ} [data-anker="stammdaten.liste.ja"]`).count()).toBe(0); expect(await p.textContent(FZ)).toContain("Zurückgenommen.");
  const PR = '[data-blatt="preise"]'; await p.click(`${PR} [data-anker="stammdaten.liste.ja"]`); await p.getByRole("button", { name: "Ja, übernehmen", exact: true }).click(); await p.waitForFunction(() => window.wer.length === 1);
  expect(await p.evaluate(() => window.wer)).toEqual(["Lea Leitung"]);   // la porte reçoit le NOM : l'objet entier se rangeait « [object Object] » dans la Statistik
  await p.click('[data-blatt="mitarbeiter"] .linkbtn'); expect(await p.evaluate(() => window.ziele)).toEqual([{ view: "stamm", name: "Berta Probe", id: "m2" }]);
  expect(p.fehler).toEqual([]);
}, 90000);

it("vor der Datei: ein Knopf und ein Satz", () => {
  expect(renderToStaticMarkup(<ListeEinlesen sd={sd} drole="chefin" />)).toContain("Erst siehst du, was sich ändert");
});

it("eine Formel ohne berechneten Wert ist keine Antwort ; ihr berechneter Wert zählt", async () => {
  const mit = async (zelle) => { const wb = XLSX.utils.book_new(), b = BLAETTER(); for (const [n, z] of Object.entries(b)) { const ws = XLSX.utils.aoa_to_sheet(z); if (n === "Fahrzeuge") ws.G8 = zelle; XLSX.utils.book_append_sheet(wb, ws, n); } const buf = XLSX.write(wb, { type: "array", bookType: "xlsx" }); return listeLesen(await mappeAusDatei({ arrayBuffer: async () => buf })).find((x) => x.id === "fahrzeuge").zeilen[0].werte.tuevBis; };
  expect(await mit({ t: "n", f: "HEUTE()+400", v: excel(IN1) })).toBe(excel(IN1)); expect(await mit({ t: "z", f: "A1" })).toBe(undefined);
});
