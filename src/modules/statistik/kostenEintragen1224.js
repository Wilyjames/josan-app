// ============================================================
//  STATISTIK · DIE FEHLENDEN KOSTEN IN EINER LISTE EINTRAGEN (FONCTIONS-1, 24.12.2026)
//
//  Unter der Zeile « In diesen Kosten fehlt … » : je Eintrag ein Feld, Enter speichert und geht zum nächsten. Geschrieben wird nur durch die Türen der
//  Bereiche (inventarFeld, mieteSpeichern, kfzKostenSpeichern …) : ihre Rechte, ihr abgeschlossener Monat, ihre Spur. Hier entsteht keine eigene Ablage.
//  Nichts erfunden : ein leeres Feld schreibt nichts, ein fehlender Tag wird verlangt und nicht mit heute gefüllt.
//  Jedes Speichern gibt sein « Rückgängig » zurück ; hat inzwischen jemand anderes den Wert geändert, bleibt dessen Wert stehen.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js"; import { sGetStand } from "../../lib/storage.js"; import { clean, uid } from "../../lib/format.js";

export const KOSTEN_EINTRAGEN_SCHALTER = "statistik:kosten_eintragen_1224";
export function kostenEintragenAn() { try { return schalterAn(KOSTEN_EINTRAGEN_SCHALTER) === true; } catch { return false; } }

/** Ein anderer Schirm (die Lage) will diese Liste offen sehen : `kostenListeZeigen("material")`, dann goto(KOSTEN_LISTE_VIEW). Nur im Speicher, einmal gelesen, nach einer Minute vergessen. */
export const KOSTEN_LISTE_VIEW = "rentab"; let ziel = null;
export const kostenListeZeigen = (key) => { ziel = key ? { key: String(key), ts: Date.now() } : null; };
export const kostenListeNehmen = () => { const z = ziel; ziel = null; return z && Date.now() - z.ts < 60000 ? z.key : null; };

/** « 1.234,50 », « 12,5 », « 12.50 €» → Zahl ; leer → null ; alles andere → NaN. Nichts wird geraten. */
export function betragLesen(v) {
  const s = String(v == null ? "" : v).replace(/€|\s/g, ""); if (!s) return null;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) return Number(s.replace(/\./g, "").replace(",", "."));
  return /^\d+([.,]\d{1,2})?$/.test(s) ? Number(s.replace(",", ".")) : NaN;
}

const BETRAG = (label) => ({ k: "betrag", label, art: "geld" }), TAG = (label) => ({ k: "datum", label, art: "tag" });
export const KFZ_WOFUER = Object.freeze([["reparatur", "Reparatur"], ["kfz_steuer", "Kfz-Steuer"], ["leasing", "Leasing"], ["versicherung", "Versicherung"], ["sonstiges", "Sonstiges"]]);
const WOFUER = { k: "wofuer", label: "Wofür", art: "wahl", wahl: KFZ_WOFUER };
/** Die Felder einer Zeile, in der Reihenfolge des Schreibens ; der Betrag steht zuletzt, dort speichert Enter. */
const FELDER = Object.freeze({
  preis: [BETRAG("Preis")], miete: [BETRAG("Mietpreis")], versicherung: [BETRAG("Beitrag")], panne: [BETRAG("Kosten")], schulung: [BETRAG("Kosten")], psa: [BETRAG("Betrag")],
  fahrzeug: [WOFUER, TAG("Datum der Rechnung"), BETRAG("Betrag")],
  "neu:fuhrpark": [{ k: "fahrzeugId", label: "Fahrzeug", art: "wahl" }, WOFUER, TAG("Datum der Rechnung"), BETRAG("Betrag")],
  "neu:unterkunft": [{ k: "name", label: "Name der Unterkunft", art: "text" }, TAG("Miete ab"), BETRAG("Miete im Monat")],
  "neu:schulungen": [{ k: "name", label: "Thema", art: "text" }, TAG("Datum"), BETRAG("Kosten")],
  "neu:psa": [{ k: "name", label: "Artikel", art: "text" }, { k: "menge", label: "Menge", art: "zahl" }, TAG("Datum der Bestellung"), BETRAG("Betrag")],
});
export const felderVon = (e) => (e.art === "unterkunft" ? [...(e.ohneBeginn ? [TAG("Miete ab")] : []), BETRAG("Miete im Monat")] : FELDER[e.art] || []);
/** Module, in denen eine neue Zeile möglich ist ; ihr Wort auf dem Schirm. */
export const NEU_WORT = Object.freeze({ fuhrpark: "Neue Fahrzeugrechnung", unterkunft: "Neue Unterkunft", schulungen: "Neue Schulung", psa: "Neue PSA-Bestellung" });
/** Nur was hier wirklich gespeichert werden kann ; eine gelieferte PSA-Bestellung ohne Betrag seit dem 25.12. auch (psaBetragNachtragen). */
export const hatFeld = (e) => felderVon(e).length > 0 && !e.nurSchirm;

/** Was vor der Tür gesagt wird : "" = kann gespeichert werden ; { k, text } = dieses Feld ; null = alles leer, nichts zu tun. */
export function zeilePruefen(e, w = {}) {
  const F = felderVon(e); if (F.every((f) => !clean(w[f.k]))) return null;
  for (const f of F) {
    if (f.art === "geld") { const b = betragLesen(w[f.k]); if (b === null) return { k: f.k, text: `${f.label} fehlt noch.` }; if (Number.isNaN(b)) return { k: f.k, text: "Bitte nur eine Zahl, zum Beispiel 12,50." }; if (!(b > 0)) return { k: f.k, text: "Der Betrag muss größer als 0 sein." }; }
    else if (f.art === "zahl") { const n = betragLesen(w[f.k]); if (!(n > 0)) return { k: f.k, text: `${f.label} fehlt noch.` }; }
    else if (!clean(w[f.k])) return { k: f.k, text: `${f.label} fehlt noch.` };
  }
  return "";
}

const GRUND = "In der Statistik zurückgenommen", ANDERS = "Der Betrag ist inzwischen ein anderer. Er bleibt stehen.", WEG = "Diesen Eintrag gibt es nicht mehr.";
const matR = async () => (await import("../material/repository.js")).materialRepository, fuR = async () => (await import("../fuhrpark/repository.js")).fuhrparkRepository, veR = async () => (await import("../verwaltung/repository.js")).verwaltungRepository, ukR = () => import("../unterkunft/repository.js");
/** Der heutige Eintrag, frisch gelesen. Eine gefallene Lesung ist kein leerer Bereich : dann wird nichts geschrieben. */
async function frisch(key, feld, id) {
  const { wert, gefallen } = await sGetStand(key, null); if (gefallen) throw new Error("Die Daten sind gerade nicht zu lesen. Es wurde nichts gespeichert.");
  const x = ((wert && wert[feld]) || []).find((y) => y && y.id === id && !y.deletedAt); if (!x) throw new Error(WEG); return x;
}
const lagerFeld = (key, feld, id, betragFeld, schreiben) => async (betrag) => {
  const alt = await frisch(key, feld, id); if (Number(alt[betragFeld]) > 0) throw new Error("Hier steht inzwischen schon ein Betrag. Er bleibt stehen.");
  const vorher = alt[betragFeld] ?? 0; await schreiben(alt, betrag, false);
  if (Number((await frisch(key, feld, id))[betragFeld]) !== betrag) throw new Error("Der Betrag wurde nicht angenommen.");   // eine Tür, die den Betrag still behält (Miete ohne Geldrecht)
  return async () => { const jetzt = await frisch(key, feld, id); if (Number(jetzt[betragFeld]) !== betrag) throw new Error(ANDERS); await schreiben(jetzt, vorher, true); };
};

/** Speichert eine Zeile durch die Tür ihres Bereichs → die Funktion, die genau das zurücknimmt. `ruf` : zweimal gesendet ist einmal gespeichert. */
export async function zeileSpeichern(e, w, { drole = null, schreibRechte = null, ruf = uid() } = {}) {
  const re = { rolle: drole || "", schreibRechte }, betrag = betragLesen(w.betrag);
  switch (e.art) {
    case "preis": { const R = await matR(); return lagerFeld("state:material", "inventar", e.id, "preis", (a, b, zurueck) => R.inventarFeld(e.id, "preis", b, { ...re, ...(zurueck ? { ohneEinfrieren: true } : {}) }))(betrag); }
    case "miete": { const R = await matR(); return lagerFeld("state:material", "miete", e.id, "preis", (a, b) => R.mieteSpeichern({ daten: { ...a, preis: b, ...(a.statusAuto ? { status: null } : {}) }, ...re }))(betrag); }
    case "versicherung": { const R = await fuR(); return lagerFeld("state:fuhrpark", "versicherungen", e.id, "beitrag", (a, b) => R.versicherungSpeichern({ ...a, beitrag: b, ...re }))(betrag); }
    case "panne": { const R = await fuR(); return lagerFeld("state:fuhrpark", "ereignisse", e.id, "kosten", (a, b) => R.ereignisSpeichern({ ...a, kosten: b, ...re }))(betrag); }
    case "schulung": { const R = await veR(); return lagerFeld("state:verwaltung", "schulungen", e.id, "kosten", (a, b) => R.schulungSpeichern({ ...a, kosten: b }))(betrag); }
    case "psa": { const R = await veR(); return lagerFeld("state:verwaltung", "psaBestellungen", e.id, "betrag", (a, b) => R.psaBestellungSpeichern({ ...a, betrag: b, ...(a.status === "geliefert" ? { betragNachtrag: true } : {}) }))(betrag); }
    case "fahrzeug": case "neu:fuhrpark": {
      const R = await fuR(), k = await R.kfzKostenSpeichern({ art: w.wofuer, fahrzeugId: e.art === "fahrzeug" ? e.id : w.fahrzeugId, betrag, datum: w.datum, clientRequestId: ruf, ...re });
      return async () => { if (Number((await frisch("state:fuhrpark", "kfzKosten", k.id)).betrag) !== betrag) throw new Error(ANDERS); await R.kfzKostenLoeschen({ id: k.id, grund: GRUND, ...re }); };
    }
    case "unterkunft": return mieteSetzen(e, w, betrag);
    case "neu:unterkunft": {
      const { unterkunftRepository: R } = await ukR(), name = clean(w.name); if ((await R.liste()).some((x) => clean(x.name).toLowerCase() === name.toLowerCase())) throw new Error("Eine Unterkunft mit diesem Namen gibt es schon.");
      const u = await R.anlegen({ name, kostenMonat: betrag, vertragsBeginn: w.datum });
      return async () => { const j = await frisch("state:unterkunft", "unterkuenfte", u.id); if (Number(j.kostenMonat) !== betrag || (j.belegungen || []).length) throw new Error("Die Unterkunft wird inzwischen benutzt. Sie bleibt stehen."); await R.loeschen(u.id, undefined, GRUND); };
    }
    case "neu:schulungen": { const R = await veR(), s = await R.schulungSpeichern({ thema: clean(w.name), von: w.datum, bis: w.datum, kosten: betrag, clientRequestId: ruf });
      return async () => { if (Number((await frisch("state:verwaltung", "schulungen", s.id)).kosten) !== betrag) throw new Error(ANDERS); await R.schulungLoeschen(s.id, { grund: GRUND }); }; }
    case "neu:psa": { const R = await veR(), b = await R.psaBestellungSpeichern({ artikelName: clean(w.name), menge: betragLesen(w.menge), datum: w.datum, betrag, clientRequestId: ruf });
      return async () => { const j = await frisch("state:verwaltung", "psaBestellungen", b.id); if (Number(j.betrag) !== betrag || j.status === "geliefert") throw new Error("Die Bestellung ist inzwischen geändert. Sie bleibt stehen."); await R.psaBestellungLoeschen(b.id, { grund: GRUND }); }; }
    default: throw new Error("Das lässt sich hier nicht eintragen.");
  }
}

/** Ein Haus mit laufendem Vertrag ohne Miete : die Miete steht im Vertrag. Ohne Vertrag : am Haus, ab dem genannten Tag. */
async function mieteSetzen(e, w, betrag) {
  const { unterkunftRepository: H, unterkunftVertragRepository: V } = await ukR();
  if (e.vertragId) return lagerFeld("state:unterkunft_vertraege", "vertraege", e.vertragId, "betrag", (a, b) => V.aendern(e.vertragId, { betrag: b }))(betrag);
  let beginn = null;
  return lagerFeld("state:unterkunft", "unterkuenfte", e.id, "kostenMonat", (a, b, zurueck) => { if (!zurueck) beginn = a.vertragsBeginn || ""; return H.aendern(e.id, { kostenMonat: b, ...(e.ohneBeginn ? { vertragsBeginn: zurueck ? beginn : w.datum } : {}) }); })(betrag);
}
