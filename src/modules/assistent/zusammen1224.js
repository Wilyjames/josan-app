// ============================================================
//  S2, 24.12.2026 (COORD d'après le Chef) — ZWEI AUFTRÄGE IN EINEM SATZ, EINE KARTE, EIN « JA ».
//  « Tausche … und sag Enno Bescheid », « Weise … zu. Dann schreib … ». Chaque ordre garde sa lecture, ses contrôles et sa porte ; la carte les montre
//  l'un sous l'autre. Le « Ja » les fait dans l'ordre dit (lib/assistent/auftragLauf.js) : si l'un échoue, la carte le nomme et les suivants ne partent pas.
//  Un ordre qui ouvre un écran, qui reste à préparer ou à qui il manque un mot ne se réunit pas : `null`, et chacun garde sa carte, comme avant.
// ============================================================
import { txt, nachrichten, VERLAUF } from "./handelnBueroHilfe.js";
import { planNach } from "./voll1224/planOrdres.js";
import { BESCHEID } from "./korrektur1224.js";
import { bueroLesen } from "./handelnBuero.js";
import { empfaengerLesen, personenImSatz, leuteVon } from "./handelnEmpfaenger.js";
import { handelnBefehl } from "./handeln.js";
import { STUFE } from "../../lib/assistent/auftraege.js";

const WORT = ["", "", "Zwei", "Drei", "Vier"], NACHHER = { art: "zusammen", stand: "offen", laeuft: true, text: "Wily liest nach …" };

function werBescheid(s, vorher, welt) {
  const m = BESCHEID.exec(txt(s)); if (!m || !vorher) return null; const r = personenImSatz(m[1] ? vorher : m[2], leuteVon(welt));
  return r.mehrdeutig.length || !r.personen.length || (!m[1] && r.personen.length !== 1) ? null : r.personen.map((p) => ({ name: p.name, maId: p.maId || null }));
}
/** teile : les phrases dans l'ordre dit · einzeln(phrase) → l'ordre seul, ou null. */
export function zusammenBefehl(teile, einzeln, { satz = "", welt = null } = {}) {
  if (!Array.isArray(teile) || teile.length < 2 || teile.length > 4) return null; const l = [];
  for (const [i, s] of teile.entries()) {
    const wem = werBescheid(s, teile[i - 1], welt); if (wem) { l.push({ satz: s, bescheid: wem }); continue; }
    const b = einzeln(s), a = b && b.auftrag; if (!a || a.stufe !== STUFE.AUSFUEHREN || /:vorbereitet$/u.test(txt(a.id)) || (b.fehlt || []).length || b.zusammen) return null; l.push({ satz: s, befehl: b });
  }
  const erst = l.find((x) => x.befehl); if (!erst) return null; const titel = `${WORT[l.length]} Aufträge`;
  return { titel, fehlt: [], lesart: { roh: txt(satz) || teile.join(". Dann ") }, zusammen: l, wartetAufJa: true, blockiert: true, entwurf: { art: "buero", zeilen: [] }, pruefungen: [NACHHER], auftrag: { ...erst.befehl.auftrag, titel, schritte: [{ porte: "", args: {}, text: titel }], vorschau: [titel] } };
}

/** Ce que la personne lit : le jour, le lieu et la chose de l'ordre d'avant, jamais plus que sa carte. */
const ZEIGT = /^(?:Wann|Tag|Zeitraum|Einsatztag|Baustelle|Fahrzeug|Kennzeichen|Haus|Unterkunft|Artikel|Aufgabe|Bis|Treffpunkt|Abfahrt)$/u;
function bescheidText(vor) {
  const z = Object.fromEntries(((vor && vor.entwurf && vor.entwurf.zeilen) || []).filter((x) => Array.isArray(x) && ZEIGT.test(txt(x[0]))).map(([k, w]) => [txt(k), txt(w)])), wann = z.Wann || z.Tag || z.Einsatztag || "", id = txt(vor && vor.auftrag && vor.auftrag.id);
  if (id === "plan-schreiben" && vor.gruppe && vor.gruppe.art === "tausch") return `Deine Schicht${wann ? ` am ${wann}` : ""} ist getauscht. Sieh bitte in deinen Plan.`;
  if (id === "plan-schreiben" && z.Baustelle && wann) return `Du bist am ${wann} in ${z.Baustelle} eingeplant.`;
  return `Für dich gibt es etwas Neues: ${txt(vor && vor.titel) || "eine Änderung"}${Object.keys(z).length ? `, ${Object.entries(z).map(([k, w]) => `${k} ${w}`).join(", ")}` : ""}.`;
}
const haltVon = (b) => txt(((b.pruefungen || []).filter((p) => p && p.stand === "verweigert").at(-1) || (b.pruefungen || []).filter((p) => p && p.art !== "autonomie" && !p.laeuft).at(-1) || {}).text) || (b.antwort ? (b.antwort.saetze || []).map((x) => txt(x && x.text)).filter(Boolean).join(" ") : "") || "Das ist nicht gelesen.";

/** Deuxième passe : chaque ordre se lit comme s'il était seul, puis les cartes n'en font qu'une. Rien n'est écrit. */
export async function zusammenLesen(befehl, o = {}) {
  const l = []; let vor = null, welt = o.welt;
  for (const t of (befehl && befehl.zusammen) || []) {
    let b;
    if (t.bescheid) { const text = bescheidText(vor), r = nachrichten(t.bescheid.map((p) => ({ ...p, text })), { kontext: o.kontext || {}, welt: o.welt, zeilen: [] }); b = { titel: "Bescheid sagen", entwurf: { zeilen: r.zeilen || [] }, blockiert: !r.schritte, pruefungen: [...(r.offen || []).map((x) => ({ art: "offen", stand: "offen", text: x })), ...(r.halt ? [{ art: "halt", stand: "verweigert", text: r.halt }] : [])], auftrag: { schritte: r.schritte || [] } }; }
    else { const e = t.befehl; b = e.buero ? await bueroLesen(e, { ...o, welt }) : e.gruppe ? await empfaengerLesen(e, { ...o, welt }) : await handelnBefehl(e, { tueren: o.tueren }); b = b || e; if (!b.antwort) vor = b; if (!b.blockiert && !b.antwort && ((b.auftrag || {}).schritte || []).some((x) => x && x.porte === "planSchreiben")) welt = await planNach(b.auftrag.schritte, { ...o, welt }); }   // A1 25.12 : der nächste Auftrag liest den Plan, wie ihn dieser hinterlässt
    l.push({ ...t, gelesen: b });
  }
  const zu = l.findIndex((x) => x.gelesen.blockiert || x.gelesen.antwort || !(x.gelesen.auftrag && (x.gelesen.auftrag.schritte || []).length)), schritte = l.flatMap((x) => (x.gelesen.auftrag && x.gelesen.auftrag.schritte) || []);
  const zeilen = l.flatMap((x, i) => [[`${i + 1}. Auftrag`, txt(x.gelesen.titel)], ...((x.gelesen.entwurf && x.gelesen.entwurf.zeilen) || [])]);
  const pruefungen = [...l.flatMap((x, i) => (i === zu ? [] : (x.gelesen.pruefungen || []).filter((p) => p && !p.laeuft && p.stand !== "verweigert"))), ...(zu < 0 ? [] : [{ art: "halt", stand: "verweigert", text: `Beim ${zu + 1}. Auftrag: ${haltVon(l[zu].gelesen)}` }])].filter((p, i, a) => a.findIndex((q) => q.text === p.text) === i);
  return { ...befehl, zusammen: l, frageTeil: zu, blockiert: zu >= 0, entwurf: { art: "buero", zeilen }, pruefungen, auftrag: { ...befehl.auftrag, schritte: zu < 0 ? schritte : befehl.auftrag.schritte, vorschau: [...(zu < 0 ? schritte.map((s) => s.text) : [befehl.titel]), VERLAUF] } };
}
