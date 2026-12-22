// ============================================================
//  PLANSPIEL 1222 · ville-passation (K5) — LES PREUVES PROPRES À UN MÉTIER, PUR (concept V2 §14.7, tableau) : échange de vacation,
//  covoiturage, Leistungsnachweis, justificatif carburant. Moteurs de la V2, inchangés : tauschVerlauf, fgStand / fgZeilen,
//  belegStand, tankTransferStand. Une ligne = { id, titel, stufe 0..4, text, fehlt, eng } ; jamais un nom, jamais un montant.
// ============================================================
import { tauschVerlauf } from "../../../../v2/ausfuehrung/tauschVerlauf.js";
import { belegStand, tankTransferStand } from "../../../../v2/ausfuehrung/nachweis.js";
import { fgStand } from "../../../../v2/ausfuehrung/wirkung.js";
import { fahrerAmTag, fgZeilen } from "../../../../v2/ansicht/fahrgemeinschaft/fgEcht.js";
import { tagText } from "../../../../v2/ansicht/tausch/tauschEcht.js";
import { berlinTagPlus } from "../../../../../lib/dates.js";
import { datumText } from "./modell.js";

const txt = (v) => (v == null ? "" : String(v)).trim(), liste = (v) => (Array.isArray(v) ? v : []);
/** `nie` : les marches qu'aucune source ne donne aujourd'hui : « nicht gelesen », jamais 0. */
export const FACH = Object.freeze({
  tausch: { titel: "Schichttausch", stufen: ["Zugesagt", "Im Plan", "Bestätigt", "Geleistet"], nie: [2, 3], warum: "„Bestätigt“ und „Geleistet“ fehlen hier: die App hält beim Tausch nicht fest, ob beide den neuen Plan gesehen haben und ob die getauschte Schicht gearbeitet wurde." },
  fahrt: { titel: "Fahrgemeinschaft", stufen: ["Berechnet", "Vorschlag", "Bestätigt", "Gefahren"], nie: [] },
  ln: { titel: "Leistungsnachweis", stufen: ["Eingegangen", "Zugeordnet", "Freigegeben", "Abgedeckt"], nie: [3], warum: "„Abgedeckt“ fehlt hier: auf dem Nachweis ist nicht gespeichert, welche einzelnen Schichten er abdeckt." },
  tank: { titel: "Tankbeleg", stufen: ["Beleg da", "Freigegeben", "Gesendet", "Abgeglichen"], nie: [3], warum: "„Abgeglichen“ fehlt hier: Lexoffice meldet der App nicht zurück, ob der Beleg dort verbucht ist." },
});
/** Le métier d'un bâtiment, et qui peut lire sa source (les mêmes profils que les écrans existants). */
export const FACH_JE_PROFIL = Object.freeze({
  einsatzleiter: { art: "tausch", leser: ["einsatzleiter", "teamleiter", "chefin"] }, teamleiter: { art: "tausch", leser: ["einsatzleiter", "teamleiter", "chefin"] },
  fahrgemeinschaft: { art: "fahrt", leser: ["fuhrpark", "fahrgemeinschaft", "einsatzleiter", "chefin"] }, lnb: { art: "ln", leser: null }, kraftstoff: { art: "tank", leser: ["kraftstoff", "chefin", "master"] },
});

export function tauschNachweise(antraege) {
  if (!Array.isArray(antraege)) return null;
  return antraege.filter((a) => a && a.typ === "tausch" && !a.geloescht && ["beantragt", "kollege", "pruefung", "rueckfrage", "genehmigt", "umgesetzt"].includes(txt(a.status))).map((a, i) => {
    const im = txt(a.status) === "umgesetzt", v = tauschVerlauf({ akzeptiert: im || txt(a.status) === "genehmigt", imPlan: im });
    return { id: txt(a.id) || `t${i}`, titel: `Tausch ${tagText(a.schichtRef)}`, stufe: v.erreicht.length, text: v.text, eng: v.schritt === "zustimmung",
      fehlt: v.offen === "zustimmung" ? "Es fehlt: die Zusage." : v.offen === "eingetragen" ? "Zugesagt ist noch nicht eingetragen. Vorher beide Schichten im Plan prüfen." : "Ob die Bestätigung bei beiden angekommen ist: nicht gelesen." };
  });
}
const BESTAETIGT = new Set(["Bestätigt", "Beendet", "bestaetigt", "durchgefuehrt"]);
export function fahrtNachweise({ vorschlaege = null, fahrten = null, fuhrpark = null, heute } = {}) {
  if (!vorschlaege && !Array.isArray(fahrten)) return null;
  const v = (fgZeilen(vorschlaege, { fuhrpark, heute }) || []).map((z, i) => ({ id: `v${i}`, titel: `${z.baustelle}, ${z.tag}`, stufe: z.stand === "neu_berechnen" ? 1 : 2, text: z.stand === "neu_berechnen" ? "Der Fahrer hat gewechselt: neu berechnen." : "Vorschlag berechnet, nichts bestätigt.", eng: z.stand === "neu_berechnen",
    fehlt: "Ein Vorschlag ist keine Bestätigung. Wechseln Team, Fahrer, Fahrzeug, Zeit oder Plätze, muss neu gerechnet werden." }));
  const ab = berlinTagPlus(heute, -1), bis = berlinTagPlus(heute, 3);
  const f = liste(fahrten).filter((x) => x && txt(x.datum) >= ab && txt(x.datum) <= bis && BESTAETIGT.has(txt(x.status))).map((x, i) => {
    const tag = txt(x.datum).slice(0, 10), jetzt = x.fahrzeugId ? fahrerAmTag(fuhrpark, x.fahrzeugId, tag) : undefined, da = txt(x.fahrer && x.fahrer.maId) || txt(x.fahrerId) || null, gefahren = txt(x.status) === "durchgefuehrt" || x.durchgefuehrt === true || !!txt(x.durchgefuehrtAm);
    const s = fgStand({ analyse: { basis: { fahrer: da } }, basisJetzt: jetzt === undefined || gefahren ? null : { fahrer: jetzt }, bestaetigt: true, gefahren });
    return { id: `f${txt(x.id) || i}`, titel: `${txt(x.baustelle)}, ${datumText(tag)}`, stufe: s.stand === "gefahren" ? 4 : s.stand === "besatzung_bestaetigt" ? 3 : 1, text: s.stand === "neu_berechnen" ? "Der Fahrer hat gewechselt: neu berechnen." : s.text, eng: s.stand === "neu_berechnen",
      fehlt: s.stand === "gefahren" ? "Nichts fehlt. Die Fahrt ist gefahren." : s.stand === "neu_berechnen" ? "Die alte Bestätigung gilt nicht mehr." : "Es fehlt: die Fahrt selbst." };
  });
  return [...v, ...f];
}
/** lnState « Woche|Block|Tag » + les semaines lues : seulement ce qui n'est pas clos, plus ce qui a été libéré cette semaine. */
export function lnNachweise(lnState, weeks, { heute } = {}) {
  if (!lnState || typeof lnState !== "object" || !Array.isArray(weeks)) return null;
  const out = [];
  for (const w of weeks) {
    const mo = Number(w && w.monday instanceof Date ? w.monday : Date.parse(w && w.monday)); if (!Number.isFinite(mo)) continue;
    const erster = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(mo);
    for (const [k, r] of Object.entries(lnState)) {
      const [tag, b, d] = k.split("|"); if (tag !== w.tag || !r || typeof r !== "object") continue;
      const datum = berlinTagPlus(erster, Number(d)); if (datum < berlinTagPlus(heute, -14) || datum > heute) continue;
      const st = txt(r.st), block = liste(w.blocks)[Number(b)], ort = txt(block && liste(block.titles)[Number(d)]) || "Baustelle nicht gelesen", ab = st === "abgelehnt", frei = st === "geprueft";
      if (!["hochgeladen", "digital", "geprueft", "abgelehnt"].includes(st)) continue;
      const s = belegStand({ dokument: { id: txt(r.fileId) || "digital", version: r.version ?? null, validiert: frei ? true : ab ? false : null, korrektur: ab ? txt(r.motiv || r.grund) || "Grund nicht gelesen" : "" }, schichtenAbgedeckt: null });
      out.push({ id: k, datum, titel: `${ort}, ${datumText(datum)}`, stufe: frei ? 3 : 2, eng: s.stand === "zu_korrigieren", text: frei ? "Freigegeben." : ab ? `Eingegangen, zu korrigieren: ${txt(r.motiv || r.grund) || "Grund nicht gelesen"}` : "Eingegangen, noch nicht geprüft.",
        fehlt: frei ? "Welche Schichten der Nachweis wirklich abdeckt: nicht gelesen." : ab ? "Eingegangen heißt nicht in Ordnung. Es fehlt: ein neuer Nachweis." : "Es fehlt: die Prüfung im LN-Management.", version: r.version ?? null });
    }
  }
  return out.sort((a, b) => a.stufe - b.stufe || (a.eng === b.eng ? (a.datum < b.datum ? 1 : -1) : a.eng ? -1 : 1));
}
const TANK = { kein_beleg: [0, "Beleg fehlt."], zur_pruefung: [1, "Beleg da, bereit zur Prüfung."], freigegeben: [2, "Von Hand freigegeben."], fehler: [2, "Übertragung fehlgeschlagen."], uebermittelt: [3, "An Lexoffice gesendet."], abgeglichen: [4, "Gesendet und abgeglichen."] };
const TANK_FEHLT = { kein_beleg: "Es fehlt: der Beleg.", zur_pruefung: "Es fehlt: die Freigabe durch einen Menschen.", freigegeben: "Es fehlt: die Antwort von Lexoffice.", fehler: "Erst prüfen, dann noch einmal freigeben.", uebermittelt: "Abgleich mit Lexoffice: nicht gelesen.", abgeglichen: "Nichts fehlt." };
/** `lex` : Map(belegId → [unités]) de lexofficeZeilenLaden, ou null (pas lu). */
export function tankNachweise(fuelreq, lex = null) {
  if (!fuelreq || !Array.isArray(fuelreq.belege)) return null;
  return fuelreq.belege.filter((b) => b && !b.deletedAt && !["abgelehnt", "papierkorb", "verloren"].includes(txt(b.status))).map((b) => {
    const z = lex && typeof lex.get === "function" ? liste(lex.get(b.id)) : null, eins = z && z[0], st = txt(eins && eins.status), frei = ["wartet", "gesendet", "fehler", "aufgegeben"].includes(st);
    const s = tankTransferStand({ beleg: txt(b.status) === "fehlt" ? null : { id: b.id }, freigabe: frei ? { wer: "Mensch", zeit: eins.freigegeben_am || eins.eingereiht_am || b.createdAt } : null, modulAntwort: st === "gesendet" ? "ok" : st === "fehler" || st === "aufgegeben" ? "fehler" : null, abgleich: eins && eins.abgeglichen_am ? true : null });
    const [stufe, text] = TANK[s.stand] || [1, "nicht gelesen"];
    return { id: txt(b.id), titel: `Tankbeleg vom ${datumText(txt(b.createdAt)) || "Datum nicht gelesen"}`, stufe, text: lex || stufe < 1 ? text : `${text} Lexoffice: nicht gelesen.`, eng: s.stand === "kein_beleg" || s.stand === "fehler", fehlt: TANK_FEHLT[s.stand] || "" };
  }).sort((a, b) => a.stufe - b.stufe);
}
/** La lecture, à l'ouverture de l'étage seulement. `ich` sans droit → { recht: false } et rien n'est lu. */
export async function fachLesen(profil, { ich, heute, q = null, lesen = null, lexLaden = null } = {}) {
  const f = FACH_JE_PROFIL[profil]; if (!f) return null;
  if (f.leser && !f.leser.includes(ich)) return { art: f.art, recht: false, zeilen: null };
  const get = async (k) => { try { if (lesen) return await lesen(k); const [{ sGet }, { leseFehlerFuer }] = await Promise.all([import("../../../../../lib/storage.js"), import("../../../../../lib/leseFehler.js")]); const v = await sGet(k, null); return leseFehlerFuer([k]) ? null : v; } catch { return null; } };
  let zeilen;
  if (f.art === "tausch") zeilen = tauschNachweise(await get("state:antraege"));
  else if (f.art === "ln") { const L = q && q.leitstand; zeilen = L ? lnNachweise(L.lnState, L.weeks, { heute }) : null; }
  else if (f.art === "fahrt") { const [v, g, fp] = await Promise.all(["state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaften", "state:fuhrpark"].map(get)); zeilen = fahrtNachweise({ vorschlaege: v, fahrten: g && g.fahrgemeinschaften, fuhrpark: fp, heute }); }
  else { const [r, lex] = await Promise.all([get("state:fuelreq"), (lexLaden || (async () => { const m = await import("../../../../kraftstoff/lexofficeStatus.js"); return m.lexofficeStatusAn() ? m.lexofficeZeilenLaden().then(() => m.lexofficeKarte()) : null; }))().catch(() => null)]); zeilen = tankNachweise(r, lex); }
  return { art: f.art, recht: true, zeilen };
}
