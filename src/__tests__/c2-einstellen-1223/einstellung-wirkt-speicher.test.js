// C2-EINSTELLEN (23.12.2026) : les réglages rangés dans les magasins de l'app (Stammdaten, Dokumentation, Fuhrpark, Verwaltung, Finanzen).
//  Monde de démonstration en mémoire, aucune donnée réelle, aucun réseau. Pour chacun : lire → changer → relire → remettre → relire.
import { it, expect, vi } from "vitest";
import fs from "node:fs";
import { demoSpielen } from "../demo-welt-deckung.test.js";
import { setDemo } from "../../lib/storage.js";
import { isoDay } from "../../lib/dates.js";
import { SCHWELLEN } from "../../modules/dokumentation/regeln.js";
import { BUECHER, dokumentationRepository } from "../../modules/dokumentation/repository.js";
import { maIstHinweise } from "../../modules/zeitbefund/maIstHinweis.js";
import { effektiverVerbrauch } from "../../modules/fuhrpark/logic.js";
import { warnStufe, maPlanbar } from "../../modules/verwaltung/logic.js";
import { vorschauHorizont, ablaufVorschau } from "../../lib/vorschauAblauf.js";
import { stundenkontoSoll } from "../../modules/lohn/vertragsWochen.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { kontingentUrteil, kontingentToleranz, kontingentBasis, KONTINGENT_SPERRE_SCHALTER, KONTINGENT_TOLERANZ_SCHLUESSEL, KONTINGENT_BASIS_SCHLUESSEL, KONTINGENT_SCHALTER } from "../../lib/planung/vertragsKontingent.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { FIN_DEF } from "../../lib/geld.js";
import { tankbuch } from "../../modules/dokumentation/buecher/kraftstoff.js";
import { bestandsbuch } from "../../modules/dokumentation/buecher/material.js";
import { fahrzeugakte } from "../../modules/dokumentation/buecher/fuhrpark.js";
import { periodeSpanne } from "../../modules/dokumentation/logic.js";
vi.setConfig({ testTimeout: 600000 });
const J = (x) => JSON.stringify(x), aus = [];
async function miss({ lies, std, neu, ...z }) {
  Object.assign(z, { std, neu });
  try { z.m0 = J(await lies(std)); z.m1 = J(await lies(neu)); const m2 = J(await lies(std)); z.beweis = z.m0 !== z.m1 && z.m0 === m2 ? "gemessen" : "wirkt nicht"; } catch (e) { z.beweis = "fehler"; z.grund = String(e.message).slice(0, 300); }
  for (const k of ["m0", "m1"]) if (z[k] && z[k].length > 400) z[k] = `${z[k].length} Zeichen`;
  aus.push(z);
}
const APP = fs.readFileSync("src/legacy/App.jsx", "utf8");
it("jede Einstellung der Speicher: ändern, messen, zurück, messen", async () => {
  setDemo(true);
  await demoSpielen();
  const jetzt = new Date(), datum = isoDay(jetzt), BL = "Geschäftsführung und Administrator";
  const buecher = async () => { const o = {}; for (const b of Object.keys(BUECHER)) if (b !== "unternehmen") for (const art of ["monat", "jahr"]) { const r = await dokumentationRepository.zusammenstellen({ abteilungId: b, art, datum, drole: "master", akteur: "Banc", jetzt, fokus: BUECHER[b].brauchtFokus ? "Enno Sandmark" : "" }); const t = J(r.dok.bloecke); o[`${b}.${art}`] = t.length + ":" + [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7); } return o; };
  // trois cas que la démo n'a pas : un reçu qui manque, un retour en contrôle, une panne sans devis
  const o = (w) => ({ spanne: periodeSpanne({ art: "monat", datum: "2026-09-15" }), jetzt: new Date(2026, 8, 30, 12), schwellen: w }), T = "2026-09-10T08:00:00.000Z";
  const dreiBuecher = (w) => [tankbuch({ fuelreq: { anfragen: [{ id: "a", name: "Muster A", maId: "m", betrag: 80, betragFreigegeben: 80, status: "beleg_erhalten", createdAt: T }], transaktionen: [{ id: "t", anfrageId: "a", betrag: 80, gesendetAm: T }] }, tbZuordnung: {}, fahrzeuge: [], verlauf: [] }, o(w)),
    bestandsbuch({ material: { artikel: [{ id: "x", name: "Helm", einheit: "Stück", bestand: 5 }], ausgaben: [], rueckgaben: [{ id: "r", artikelId: "x", maName: "Muster A", menge: 1, ts: T, status: "in_pruefung" }], zugaenge: [] }, weeks: [], verlauf: [] }, o(w)),
    fahrzeugakte({ fuhrpark: { fahrzeuge: [{ id: "f", kennzeichen: "DA-AB 1", typ: "auto" }], ereignisse: [{ id: "e", fahrzeugId: "f", typ: "panne", datum: "2026-09-10", ts: T }] }, fuelreq: {}, fahrten: [], verlauf: [] }, o(w))].map((x) => x.buch.auffaelligkeiten.map((a) => a.regel));
  const DREI = ["tankbelegTage", "ausgabePruefungTage", "panneTage"];
  for (const s of SCHWELLEN) await miss({ sp: "Dokumentation: Auffälligkeiten", id: `doku.${s.id}`, name: s.label, std: s.standard, neu: 0, einheit: /Euro/.test(s.label) ? "€" : "Tage", wer: BL, auf: "Bücher der Dokumentation: Auffälligkeiten",
    lies: DREI.includes(s.id) ? (w) => dreiBuecher({ [s.id]: w === 0 ? 0 : 100000 }) : async (w) => { for (const v of [w === 0 ? 0 : 100000]) { await dokumentationRepository.regelnSpeichern({ schwellen: { [s.id]: v }, drole: "chefin", akteur: "Banc" }); } const r = await buecher(); await dokumentationRepository.regelnSpeichern({ schwellen: { [s.id]: "" }, drole: "chefin", akteur: "Banc" }); return r; } });
  const sp = "Stammdaten", KR = "Kraftstoff, Geschäftsführung, Administrator";
  await miss({ sp, id: "sd.vorschauHorizontTage", name: "Vorschau: so weit nach vorn suchen", std: 30, neu: 60, einheit: "Tage", wer: BL, auf: "Vorschau der ablaufenden Nachweise", lies: (w) => [vorschauHorizont({ vorschauHorizontTage: w }), ablaufVorschau({ jetzt: jetzt.toISOString(), sd: { vorschauHorizontTage: w }, weeks: [] }).horizont] });
  const typ = [{ id: "t1", name: "Schein", voraussetzungFuerFunktionen: ["101"], pflicht: true }];
  await miss({ sp, id: "sd.dokumentRegel", name: "Nachweise: wann darf jemand nicht eingeplant werden", std: "nur_abgelaufen", neu: "auch_fehlend", einheit: "", wer: "Verwaltung, Geschäftsführung, Administrator", auf: "Sperre im Wochenplan", lies: (w) => maPlanbar([], typ, ["101"], jetzt, { dokumentRegel: w }) });
  await miss({ sp, id: "sd.zielStunden", name: "Ziel-Stunden je Woche (ohne Vertrag)", std: 40, neu: 32, einheit: "Stunden", wer: BL, auf: "Stundenkonto in der Mitarbeiter-App, wenn kein Vertrag hinterlegt ist", lies: (w) => stundenkontoSoll({}, { id: "x" }, [{ weekTag: "KW 51 · 14.12.2026", dt: new Date("2026-12-14T12:00:00Z") }], w) });
  await miss({ sp, id: "sd.istToleranz", name: "Erlaubter Unterschied zwischen Plan und Ist", std: 15, neu: 30, einheit: "Min.", wer: "Lohn (Lohnbereich)", lohn: true, auf: "Prüfung der gemeldeten Zeiten", lies: (w) => maIstHinweise({ istToleranz: w }) });
  const liest = (re) => re.test(APP);
  const seite = (name, id, std, neu, einheit, wer, auf, f) => miss({ sp, id, name, std, neu, einheit, wer, auf, lies: f });
  await seite("Verbrauch Auto", "sd.verbrauch", 8, 10, "l je 100 km", KR, "Tankgeld und Kosten der Fahrten", (w) => [effektiverVerbrauch({ typ: "auto" }, { verbrauchAuto: w }), liest(/verbrauchL100:\+\(data\.stammdaten\.verbrauch\)/)]);
  await seite("Verbrauch Bus", "sd.verbrauchBus", 12, 14, "l je 100 km", KR, "Tankgeld und Kosten der Fahrten", (w) => [effektiverVerbrauch({ typ: "bus" }, { verbrauchBus: w }), liest(/fahrzeugTyp==="bus"\?\(\+sd\.verbrauchBus/)]);
  await miss({ sp: "Verwaltung: Dokument-Typen", id: "verwaltung.warnungTage", name: "Warnung vor Ablauf (je Dokument-Typ)", std: "30, 7", neu: "60, 14", einheit: "Tage", wer: "Verwaltung, Geschäftsführung, Administrator", auf: "Warnung bei ablaufenden Dokumenten", lies: (w) => [5, 10, 20, 45].map((n) => warnStufe(isoDay(new Date(jetzt.getTime() + n * 86400000)), w.split(",").map(Number), jetzt)) });
  await miss({ sp: "Verwaltung: Dokument-Typen", id: "verwaltung.voraussetzung", name: "Dokument nötig für diese Funktionen (je Dokument-Typ)", std: "101", neu: "102", einheit: "", wer: "Verwaltung, Geschäftsführung, Administrator", auf: "Sperre im Wochenplan", lies: (w) => maPlanbar([], [{ ...typ[0], pflicht: false, voraussetzungFuerFunktionen: [w] }], ["101"], jetzt, { dokumentRegel: "auch_fehlend" }) });
  const ziel = APP.match(/const ziel=[^;]*margeZiel[^;]*;/) || APP.match(/[^;{]*F\.margeZiel\|\|0\)\s*\/\s*100[^;]*;/);
  await miss({ sp: "Finanzen", id: "fin.margeZiel", name: "Ziel für die Marge", std: FIN_DEF.margeZiel, neu: 25, einheit: "%", wer: "Geschäftsführung", auf: "Ziel-Preis je Stunde in den Finanzen", lies: (w) => [Boolean(ziel) || liest(/F\.margeZiel\|\|0/), Math.round(30 * (1 + w / 100) * 100) / 100], leserImText: true });
  const VK = { [KONTINGENT_SCHALTER]: "an", "planung:vertrag_kontingent_durchgehend_1120": "an", "planung:vertrag_kontingent_monat_1122": "an" }, mitKarte = (k, f) => { _readFromFuerBank({ ...VK, ...k }); try { return f(); } finally { _readFromFuerBank({}); } }, PV = { sp: "Planung nach Vertrag", wer: "Geschäftsführung und Administrator, sonst nur mit dem Recht „Wochenkontingent überschreiten freigeben“", auf: "Warnung und Sperre im Wochenplan" };
  const ma40 = { id: "x", vertragsart: "vollzeit", wochenstunden: 40, vertrag: { stunden: 173 } }, sd40 = { mitarbeiter: [ma40] };
  await miss({ ...PV, id: "vertrag.toleranz", name: "Erlaubt über den Stunden im Vertrag", std: 15, neu: 5, einheit: "%", lies: (w) => mitKarte({ [KONTINGENT_TOLERANZ_SCHLUESSEL]: String(w) }, () => [kontingentToleranz(), kontingentUrteil(sd40, ma40, 44 * 60, null, kontingentToleranz())]) });
  await miss({ ...PV, id: "vertrag.sperre", name: "Darüber sperren (sonst nur warnen)", std: "aus", neu: "an", einheit: "", lies: (w) => mitKarte({ [KONTINGENT_SPERRE_SCHALTER]: w }, () => schalterAn(KONTINGENT_SPERRE_SCHALTER)) });
  await miss({ ...PV, id: "vertrag.basis", name: "Stunden im Vertrag prüfen je", std: "wie im Vertrag", neu: "woche", einheit: "", lies: (w) => mitKarte({ [KONTINGENT_BASIS_SCHLUESSEL]: w }, () => kontingentBasis()) });
  if (process.env.AUS3) fs.writeFileSync(process.env.AUS3, J(aus));
  expect(aus.filter((z) => z.beweis !== "gemessen").map((z) => [z.id, z.beweis, z.grund])).toEqual([]); expect(aus.length).toBe(22);
});
