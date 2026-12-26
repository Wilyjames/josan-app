// JOSAN HANDELN 12 (24.12.2026) — Unterkunft : loger des personnes, clore un séjour. Clé `josan:zwilling_eins_1223`.
// Les portes sont celles de l'écran « Unterkunft » (unterkunftZuordnen, freigeben, belegungWiederOeffnen, aufenthaltEntfernen) : elles jugent le droit et le mois clos.
// Un lit pris ou une maison pleine est un avertissement, comme à l'écran (règle 15), jamais un refus.
import { urteil, ANTWORT_FEHLT } from "../../../lib/assistent/antwortFehlt.js"; import { spurJetzt } from "../../../lib/antwortSpur.js";
import { anzeigeTag, berlinTag } from "../../../lib/dates.js";
import { txt, klein, rufNeu, nein, RUECKNAHME, stand, orteImSatz, maVon } from "../handelnBueroHilfe.js";
import { kurz, spanne, profil, leuteIm, fremdesWort, naechteLesen, naechteZahl, tagAuchVorbei } from "./haus-hilfe.js";

export const UK_TUER = Object.freeze({ BUCHEN: "unterkunftBelegen", AUSZUG: "unterkunftAuszug" });
const NICHT = "Die Unterkünfte sind nicht gelesen. Es wird nichts geändert.";
const lebend = (l) => l.filter((u) => u && txt(u.name) && !u.deletedAt && !u.archiviert);
const ALLGEMEIN = /^(?:pension|hotel|haus|wohnung|unterkunft|zimmer|container|straße|strasse|am|an|der|die|das|in|im|und|gasthof|\d+)$/iu;
/** La maison nommée : son nom entier, sinon un mot qu'une seule maison porte. */
export function hausIm(satz, haeuser) {
  const s = ` ${klein(satz).replace(/[^\p{L}\d]+/gu, " ")} `; const w = (u) => klein(u.name).replace(/[^\p{L}\d]+/gu, " ").trim(); const l = lebend(haeuser);
  const ganz = l.filter((u) => s.includes(` ${w(u)} `)).sort((a, b) => w(b).length - w(a).length); const eng = ganz.filter((u) => w(u) === w(ganz[0]));
  if (ganz.length) return ganz.some((u) => !w(ganz[0]).includes(w(u))) ? { viele: ganz } : eng.length > 1 ? { viele: eng } : { haus: eng[0], wort: eng[0].name };
  const eins = ` ${klein(txt(satz).replace(/\p{L}+(?:-\p{L}+)+/gu, " ")).replace(/[^\p{L}\d]+/gu, " ")} `;   // S5 26.12 : « Bruno Probst-Probe » ist kein Wort für die Pension Probe
  const teil = l.filter((u) => w(u).split(" ").some((x) => x.length >= 4 && !ALLGEMEIN.test(x) && eins.includes(` ${x} `)));
  return teil.length > 1 ? { viele: teil } : teil.length ? { haus: teil[0], wort: w(teil[0]).split(" ").find((x) => x.length >= 4 && !ALLGEMEIN.test(x) && eins.includes(` ${x} `)) } : fastHaus(eins, l, w);
}
/** A4 26.12 : kein Haus genannt, aber der Ort (« die Miete der Unterkunft in Testdorf ») oder wer dort wohnt (« Piet wohnt weiter »). Nur, wenn genau eines passt ; die Karte zeigt es. */
export function hausSonst(o, haeuser) {
  const l = lebend(haeuser).filter((u) => txt(u.status) !== "Beendet"), s = klein(o.satz), heute = berlinTag(o.jetzt), orte = orteImSatz(o.satz, o.welt).map(klein), kurzOrt = orte.map((x) => x.split(/\s+/u)[0]).filter((x) => x.length > 3);
  const da = l.filter((u) => orte.includes(klein(u.baustelle)) || kurzOrt.some((x) => klein(u.adresse).includes(x))), wer = l.filter((u) => (u.belegungen || []).some((b) => b && !b.deletedAt && txt(b.name) && s.includes(klein(b.name)) && txt(b.von).slice(0, 10) <= heute && (!txt(b.bis) || txt(b.bis).slice(0, 10) >= heute)));
  return da.length === 1 ? { haus: da[0], wort: "" } : !orte.length && wer.length === 1 ? { haus: wer[0], wort: "" } : {};
}
/** A5 25.12 : « in Pension », und nur ein Haus ist eine Pension. */
function einzige(s, l, w) { const m = / (?:in|im|aus|von|der|dem|die|das) (pension|hotel|gasthof|ferienhaus) (?=$|(?:ab|und|bis|vom|von|am|ein|aus|raus|heute|morgen|für) )/u.exec(s), t = m ? l.filter((u) => w(u).split(" ").includes(m[1])) : []; return t.length === 1 ? { haus: t[0], wort: m[1] } : null; }
/** S5 25.12 : « wohnung model », « übungs blick » : ein Buchstabe daneben oder getrennt gesprochen, und nur ein Haus passt. */
function fastHaus(s, l, w) {
  const teile = s.trim().split(" "), worte = [...teile.map((x) => [x, x]), ...teile.slice(1).map((x, i) => [teile[i] + x, `${teile[i]} ${x}`])];
  const treffer = l.flatMap((u) => { const eigen = w(u).split(" ").filter((x) => x.length >= 5 && !ALLGEMEIN.test(x)), t = worte.find(([x]) => eigen.some((y) => einDaneben(x, y))); return t ? [{ haus: u, wort: t[1] }] : []; });
  return treffer.length === 1 ? treffer[0] : einzige(s, l, w) || {};
}
/** S1 26.12 : « Bruno Probst-Probe nach Testdorf » meint nicht die Pension Probe : ein ganzer Name nennt kein Haus. */
const ohneNamen = (satz, welt) => maVon(welt).map((m) => txt(m && m.name)).filter((n) => /\s/u.test(n)).sort((x, y) => y.length - x.length).reduce((t, n) => t.split(n).join(" "), txt(satz));
function einDaneben(a, b) { if (a === b) return true; if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 5) return false; let i = 0; while (i < a.length && a[i] === b[i]) i += 1; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i); }
const mehrere = (l) => ({ halt: "Mehrere Unterkünfte passen. Nenn bitte den ganzen Namen.", zeilen: [["Passen", kurz(l.map((u) => txt(u.name)))]] });
const gleiche = (b, p) => (txt(b.maId) && txt(p.maId) ? txt(b.maId) === txt(p.maId) : klein(b.name) === klein(p.name));

// ---- unt-a1 : loger ------------------------------------------------------------------
const BSP_BUCHEN = "Zum Beispiel: Buche Max Muster und Erika Beispiel in die Pension Linde, vom 12.01.2027 bis 15.01.2027";
/** Ce que la carte a vu : les séjours qui touchent ces nuits. Changé avant le oui → rien ne s'écrit. */
export function bild(haeuser, hausId, leute, v, L, ohne = []) {
  const quer = (b) => b && !ohne.includes(b.clientRequestId) && L.zeitraumUeberlappt(b.von, b.bis, v.von, v.bis || "");
  return haeuser.flatMap((u) => (u.belegungen || []).filter((b) => quer(b) && (u.id === hausId || leute.some((p) => gleiche(b, p)))).map((b) => [u.id, b.id, b.von, b.bis || "", txt(b.bett)].join("|"))).sort().join(";");
}
async function buchenLesen(o) {
  const q = await o.lesen.unterkuenfte(); if (!q) return { halt: NICHT }; const L = await import("../../unterkunft/logic.js"); const heute = berlinTag(o.jetzt);
  const h = hausIm(ohneNamen(o.satz, o.welt), q); if (h.viele) return mehrere(h.viele); const orte = h.haus ? [] : orteImSatz(o.satz, o.welt), ohneOrt = orte.reduce((t, x) => txt(x).split(/\s+/u).reduce((y, w) => (w.length > 1 ? y.split(w).join(" ") : y), t), o.satz); const { personen, halt, rest } = leuteIm(ohneOrt, o, h.haus ? [h.haus.name, h.wort] : []); if (halt) return { halt };
  const v = naechteLesen(o.satz, o.jetzt); const bettM = /\bbett\s+([\p{L}]?\d+[\p{L}]?)\b/iu.exec(o.satz); const frei = (u, zeit) => (Number(u.plaetze) || 0) - L.platzBelegung(u, { von: zeit.von, bis: zeit.bis || "" });
  const zeilen = [["Personen", personen.length ? personen.map((p) => p.name).join(", ") : "fehlen"], ["Unterkunft", h.haus ? txt(h.haus.name) : "fehlt"], ["Zeitraum", v && v.bis !== null ? spanne(v) : v ? `ab ${anzeigeTag(v.von)}, das Ende fehlt` : "fehlt"]];
  const fremd = fremdesWort(rest, personen); if (fremd) return { halt: `Wily findet „${fremd}“ weder bei den Personen noch bei den Unterkünften. Schreib den Namen bitte so wie in der App.`, zeilen };
  // A5 25.12 : kein Haus gesagt, und genau eines hat in diesen Nächten Platz für alle : es steht auf der Karte, das Ja entscheidet
  if (!h.haus && personen.length && v && v.bis !== null && !/\b(?:in|im|ins)\s+(?:die|das|der|dem|den)?\s*(?:pension|hotel|haus|wohnung)\b/iu.test(o.satz)) { const l = lebend(q).filter((u) => !["Beendet", "Nicht verfügbar"].includes(u.status) && frei(u, v) >= personen.length && (!orte.length || orte.some((x) => klein(x) === klein(u.baustelle)))); if (l.length === 1) { h.haus = l[0]; zeilen[1][1] = `${txt(l[0].name)} (hat als einziges Haus Platz)`; } }
  if (!h.haus || !personen.length || !v || v.bis === null) {
    const zeit = v && v.bis !== null ? v : null; const platz = lebend(q).filter((u) => !["Beendet", "Nicht verfügbar"].includes(u.status) && (zeit ? frei(u, zeit) > 0 : true)).map((u) => (zeit ? `${txt(u.name)} (${frei(u, zeit)} frei)` : txt(u.name)));
    return { halt: `${orte.length && zeit && personen.length ? `Bei ${orte.join(", ")} ist kein Haus mit Platz für ${personen.length === 1 ? "eine Person" : `${personen.length} Personen`} eingetragen. ` : ""}Wily braucht die Personen, die Unterkunft und die Nächte. ${BSP_BUCHEN}`, zeilen: [...zeilen, ...(h.haus ? [] : [[zeit ? "Mit freien Plätzen" : "Deine Unterkünfte", platz.length ? kurz(platz) : "keine"]])] };
  }
  const u = h.haus; if (["Beendet", "Nicht verfügbar"].includes(u.status)) return { halt: `${txt(u.name)} steht auf „${u.status}“.`, zeilen };
  if (bettM && personen.length > 1) return { halt: "Ein Bett kannst du nur für eine Person nennen. Ohne Bett bleibt die Wahl im Haus frei.", zeilen }; const bett = bettM ? bettM[1].toUpperCase() : "";
  if (bett && !L.bettenNamen(u).some((x) => klein(x) === klein(bett))) return { halt: `Das Bett ${bett} gibt es in ${txt(u.name)} nicht.`, zeilen };
  const hier = personen.filter((p) => (u.belegungen || []).some((b) => b && gleiche(b, p) && L.zeitraumUeberlappt(b.von, b.bis, v.von, v.bis))); if (hier.length) {   // A5 25.12 : « bis Freitag » gesagt, eingetragen bis Dienstag : das Ende steht da, und der Satz, der verlängert
    const p = hier[0], b = (u.belegungen || []).filter((x) => x && gleiche(x, p) && L.zeitraumUeberlappt(x.von, x.bis, v.von, v.bis)).sort((x, y) => txt(y.bis || "9999").localeCompare(txt(x.bis || "9999")))[0], ende = txt(b && b.bis).slice(0, 10), kurzer = hier.length === 1 && ende && v.bis && ende < v.bis;
    if (kurzer) { const kopf = `${p.name} wohnt dort schon, aber nur bis ${anzeigeTag(ende)}.`, satz = `Verlängere die Unterkunft von ${p.name} bis ${anzeigeTag(v.bis)}`; return { zeilen, halt: `${kopf} Soll der Aufenthalt länger gehen, sag: ${satz}`, weiter: { sprache: "de", art: "praezisierung", kurz: true, saetze: [{ text: kopf, kopf: true }, { text: "Soll ich verlängern?" }], gesten: [], vorschlaege: [{ text: `Bis ${anzeigeTag(v.bis)} verlängern`, frage: satz }] } }; }
    return { halt: `In diesem Zeitraum schon dort eingetragen: ${hier.map((x) => x.name).join(", ")}. Es wird nichts doppelt gebucht.`, zeilen };
  }
  const da = L.platzBelegung(u, { von: v.von, bis: v.bis }); const plaetze = Number(u.plaetze) || 0; zeilen.push(...(bett ? [["Bett", bett]] : []), ...(v.bis ? [["Nächte", `${naechteZahl(v)}, mit dem letzten Tag`]] : []), ["Belegt", plaetze ? `${da} von ${plaetze}, danach ${da + personen.length} von ${plaetze}` : `${da}, Plätze nicht eingetragen`]);
  const offen = []; if (plaetze && da + personen.length > plaetze) offen.push(`Das Haus ist dann überbelegt: ${da + personen.length} Personen auf ${plaetze} Plätzen.`);
  for (const p of personen) { const k = L.hausKonflikte(q, { maId: p.maId, name: p.name, von: v.von, bis: v.bis }, { ausserHaus: u.id }); if (k.length) offen.push(`${p.name} ist in dieser Zeit auch hier eingetragen: ${k.map((x) => `${x.haus} (${spanne({ von: x.von, bis: x.bis })})`).join(", ")}. Das kostet zweimal Miete.`); }
  if (bett) { const k = L.bettKonflikte(u, { bett, von: v.von, bis: v.bis }); if (k.length) offen.push(`Bett ${bett} ist dann doppelt belegt, mit ${k.map((x) => x.wer).join(", ")}.`); }
  offen.push(v.von > heute ? "Zurücknehmen geht, bis der Aufenthalt beginnt." : "Der Aufenthalt beginnt heute: Zurücknehmen geht dann nicht mehr, nur ein Auszug."); const ruf = rufNeu();
  return { zeilen, offen, schritt: { porte: UK_TUER.BUCHEN, args: { unterkunftId: u.id, haus: txt(u.name), leute: personen.map((p) => ({ maId: p.maId, name: p.name })), zeit: { von: v.von, bis: v.bis }, bett, ruf, bild: bild(q, u.id, personen, v, L), ...profil(o) }, text: personen.length === 1 ? "Eintragen; die Person bekommt eine Nachricht mit der Adresse" : `${personen.length} Personen eintragen; jede bekommt eine Nachricht mit der Adresse` } };
}

// ---- unt-a2 : l'Auszug ------------------------------------------------------------------
const BSP_AUSZUG = "Zum Beispiel: Beende die Unterkunft von Max Muster am 15.01.2027";
async function auszugLesen(o) {
  const q = await o.lesen.unterkuenfte(); if (!q) return { halt: NICHT }; const L = await import("../../unterkunft/logic.js"); const h = hausIm(ohneNamen(o.satz, o.welt), q); if (h.viele) return mehrere(h.viele);
  const { personen, halt, rest } = leuteIm(o.satz, o, h.haus ? [h.haus.name, h.wort] : []); if (halt) return { halt }; const fremd = fremdesWort(rest, personen); if (fremd) return { halt: `Wily findet „${fremd}“ weder bei den Personen noch bei den Unterkünften. Schreib den Namen bitte so wie in der App.` };
  if (personen.length > 1) return { halt: "Bitte nur eine Person nennen." }; const p = personen[0]; const t = tagAuchVorbei(o.satz, o.jetzt); const zeilen = [["Person", p ? p.name : "fehlt"], ["Auszug am", t.tag ? anzeigeTag(t.tag) : "fehlt"]];
  if (t.unklar) return { halt: "Nenn bitte auch das Jahr.", zeilen }; const heute = berlinTag(o.jetzt);
  const alle = p ? lebend(q).filter((u) => !h.haus || u.id === h.haus.id).flatMap((u) => (u.belegungen || []).filter((b) => b && gleiche(b, p) && (!b.bis || txt(b.bis).slice(0, 10) >= (t.tag && t.tag < heute ? t.tag : heute))).map((b) => ({ u, b }))) : [];
  const nenn = ({ u, b }) => `${txt(u.name)}, ${spanne({ von: txt(b.von).slice(0, 10), bis: txt(b.bis).slice(0, 10) })}`;
  if (!p || !t.tag) return { halt: `Wily braucht die Person und den Tag. ${BSP_AUSZUG}`, zeilen: [...zeilen, ...(alle.length ? [["Wohnt in", kurz(alle.map(nenn))]] : [])] };
  const sonst = p && h.haus && !alle.length ? lebend(q).flatMap((u) => (u.belegungen || []).filter((b) => b && gleiche(b, p) && (!b.bis || txt(b.bis).slice(0, 10) >= heute)).map((b) => ({ u, b }))) : []; if (sonst.length) return { halt: `${p.name} wohnt nicht in ${txt(h.haus.name)}. Eingetragen ist: ${kurz(sonst.map(nenn))}. Nenn bitte das richtige Haus.`, zeilen };   // A4 25.12 (Z0)
  if (!alle.length) return { halt: h.haus ? `${p.name} wohnt an diesem Tag nicht in ${txt(h.haus.name)}.` : `${p.name} ist an diesem Tag in keiner Unterkunft eingetragen.`, zeilen };
  const l = alle.filter(({ b }) => txt(b.von).slice(0, 10) <= t.tag); if (!l.length) return { halt: `Der Aufenthalt beginnt erst nach diesem Tag: ${kurz(alle.map(nenn))}.`, zeilen };
  if (l.length > 1) return { halt: "Diese Person ist mehrfach eingetragen. Nenn bitte auch die Unterkunft.", zeilen: [...zeilen, ["Eingetragen", kurz(l.map(nenn))]] };
  const { u, b } = l[0]; const bis = txt(b.bis).slice(0, 10); zeilen.push(["Unterkunft", txt(u.name)], ["Bisher", spanne({ von: txt(b.von).slice(0, 10), bis })]);
  if (bis === t.tag) return { halt: "Dieser Auszug steht schon so.", zeilen }; if (bis && bis < t.tag) return { halt: "Der Aufenthalt endet schon vorher. Verlängern kannst du ihn in der Unterkunft.", zeilen };
  const spaeter = lebend(q).some((x) => (x.belegungen || []).some((y) => y && y.id !== b.id && gleiche(y, p) && L.zeitraumUeberlappt(y.von, y.bis, t.tag, ""))); const offen = [spaeter ? "" : `Danach ist ${p.name} in keiner Unterkunft eingetragen.`, "Vertrag und Miete der Unterkunft ändern sich nicht."].filter(Boolean);
  return { zeilen, offen, schritt: { porte: UK_TUER.AUSZUG, args: { unterkunftId: u.id, belegungId: b.id, tag: t.tag, vorher: { von: b.von, bis: b.bis || "" }, ...profil(o) }, text: `Den Auszug eintragen${txt(b.maId) ? "; die Person bekommt eine Nachricht" : ""}` } };
}

export const UK_GESTEN = Object.freeze([
  { id: "uk_buchen", titel: "Unterkunft buchen", auftrag: "unterkunft-buchen", ansichten: ["unterkunft"], recht: ["unterkunft"], re: /^(?:bitte\s+)?(?:(?:buch|reservier)\S*\b.*(?:\bunterk|\bbett|\bn[aä]cht|\bpension|\bhotel|\bwohnung|\bhaus\b|\bin\s+(?:die|das|der|den)\b|\bim\b|\bfür\b)|(?:bring|quartier)\S*\b.*(?:\bunter|\bein)\s*[.!]*$|(?:trag|leg|bring)\S*\b.*\bin\s+(?:die\s+|das\s+|der\s+)?(?:unterkunft|pension|hotel|wohnung)\b)/iu, passt: (s) => !/\b(?:urlaub|material|ausgabe|rechnung|zahlung|kosten|auszug|termin)\b|\b(?:bus|wagen|auto|transporter|bulli|sprinter|pkw|lkw|fahrzeug|anhänger)\b|\p{L}(?:baken?|schilder?|leuchten?|westen?|gitter|helme?)\b/iu.test(s), lesen: buchenLesen },
  { id: "uk_auszug", titel: "Auszug eintragen", auftrag: "unterkunft-buchen", ansichten: ["unterkunft"], recht: ["unterkunft"], re: /^(?:bitte\s+)?(?:(?:beend|schließ)\S*\b.*\b(?:unterkunft|aufenthalt|belegung)\b|(?:trag|setz|mach|meld)\S*\b.*(?:\bauszug\b|\baus\s+(?:der|dem)\s+.*\b(?:ab|aus)\s*[.!]*$)|\p{Lu}[\p{L}'’-]+(?:\s+\p{Lu}[\p{L}'’-]+)*\s+zieht\s+.*\baus(?:\s+\p{L}+)?\s*[.!]*$)/iu, passt: (s) => !/^(?:wer|wann|wo|was|welche\S*|wie|warum)\b/iu.test(s) && !/\?\s*$/u.test(s), lesen: auszugLesen },
]);
/** La liste des maisons, fraîche. `null` : pas lue (jamais « aucune »). */
const haeuserLesen = async () => { const { UNTERKUNFT_KEY } = await import("../../unterkunft/repository.js"); const x = await stand(UNTERKUNFT_KEY, { unterkuenfte: [] }); return x ? (Array.isArray(x.unterkuenfte) ? x.unterkuenfte : []) : null; };
export const UK_LESEN = Object.freeze({ unterkuenfte: haeuserLesen });

export function ukTueren() {
  const repo = async () => (await import("../../unterkunft/repository.js")).unterkunftRepository;
  return {
    [UK_TUER.BUCHEN]: async ({ unterkunftId, leute = [], zeit = {}, bett = "", ruf, bild: gesehen, still = false, profil: drole, von: wer } = {}) => {   // `still` : le lit est tenu, la personne l'apprend avec « Plan senden » (unterkunft/stilleBetten.js)
      const q = await haeuserLesen(); if (!q) return nein("nicht_gelesen", NICHT); if (!lebend(q).some((u) => u.id === unterkunftId)) return nein("weg", "Diese Unterkunft gibt es nicht mehr.");
      const [L, { unterkunftZuordnen }] = await Promise.all([import("../../unterkunft/logic.js"), import("../../../lib/befehle.metier.js")]); const rufe = leute.map((p) => `${ruf}:${p.maId || klein(p.name)}`); const schon = new Set(q.flatMap((u) => (u.belegungen || []).map((b) => b && b.clientRequestId)).filter((x) => rufe.includes(x)));
      if (schon.size === rufe.length) return { ok: true, neu: [], hinweis: "Das war schon eingetragen." }; if (bild(q, unterkunftId, leute, zeit, L, rufe) !== gesehen) return nein("geaendert", "In dieser Unterkunft hat sich inzwischen etwas geändert. Es wird nichts gebucht: bitte noch einmal fragen.");
      const neu = []; const weg = []; const unklar = []; let grund = null;
      for (const [i, p] of leute.entries()) { if (schon.has(rufe[i])) continue; const ab = spurJetzt(); try { const { ergebnis: b } = await unterkunftZuordnen({ unterkunftId, akteur: wer, drole, belegung: { maId: p.maId || null, name: p.name, von: zeit.von, bis: zeit.bis || "", bett, clientRequestId: rufe[i], ...(still === true ? { still: true } : {}) } }); neu.push({ unterkunftId, id: b.id, name: p.name, von: b.von, bis: b.bis || "", bett: b.bett || "" }); } catch (e) { if (urteil(e, ab).art !== "nein") { unklar.push(p.name); continue; } weg.push(p.name); grund = txt(e && e.message); } }
      if (unklar.length) return { ...nein(ANTWORT_FEHLT.code, `Nicht bestätigt: ${unklar.join(", ")}. ${ANTWORT_FEHLT.text}`), neu, teil: neu.length > 0 };
      if (weg.length) return { ...nein("nicht_gebucht", `${neu.length ? `Eingetragen: ${neu.map((x) => x.name).join(", ")}. ` : ""}Nicht eingetragen: ${weg.join(", ")}. ${grund || ""}`.trim()), neu, teil: neu.length > 0 }; return { ok: true, neu };
    },
    unterkunftBelegenZurueck: async ({ ergebnis, von: wer } = {}) => {
      const l = (ergebnis && ergebnis.neu) || []; if (!l.length) return nein("nichts", "Hier ist nichts zurückzunehmen: das war schon vorher eingetragen."); const q = await haeuserLesen(); if (!q) return nein("nicht_gelesen", NICHT); const { aufenthaltRepository, aufenthaltKuenftig, ohneNacht } = await import("../../unterkunft/aufenthaltEntfernen.js");
      const jetzt = l.map((x) => ({ x, b: ((q.find((u) => u.id === x.unterkunftId) || {}).belegungen || []).find((b) => b && b.id === x.id) })); const da = jetzt.filter((j) => j.b); if (!da.length) return nein("weg", "Diese Einträge sind nicht mehr da.");
      const anders = da.filter(({ x, b }) => b.von !== x.von || (b.bis || "") !== x.bis || (b.bett || "") !== x.bett); if (anders.length) return nein("geaendert", `Inzwischen geändert: ${anders.map(({ x }) => x.name).join(", ")}. Es wird nichts entfernt.`);
      if (da.some(({ b }) => !b.still && !aufenthaltKuenftig(b) && !ohneNacht(b))) return nein("begonnen", "Der Aufenthalt hat schon begonnen. Trag bitte einen Auszug ein."); for (const { x } of da) await aufenthaltRepository.aufenthaltEntfernen(x.unterkunftId, x.id, RUECKNAHME, wer, { rueckweg: true }); return { ok: true };
    },
    [UK_TUER.AUSZUG]: async ({ unterkunftId, belegungId, tag, vorher = {}, von: wer } = {}) => {
      const q = await haeuserLesen(); if (!q) return nein("nicht_gelesen", NICHT); const b = ((q.find((u) => u.id === unterkunftId) || {}).belegungen || []).find((x) => x && x.id === belegungId); if (!b) return nein("weg", "Diesen Aufenthalt gibt es nicht mehr.");
      if (txt(b.bis).slice(0, 10) === tag) return { ok: true, neu: false, hinweis: "Dieser Auszug stand schon so." }; if (b.von !== vorher.von || (b.bis || "") !== vorher.bis) return nein("geaendert", "Der Aufenthalt wurde inzwischen geändert. Es wird nichts überschrieben.");
      await (await repo()).freigeben(unterkunftId, belegungId, tag, wer); return { ok: true, neu: true };
    },
    unterkunftAuszugZurueck: async ({ unterkunftId, belegungId, tag, vorher = {}, ergebnis, von: wer } = {}) => {
      if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen: der Auszug stand schon vorher so."); const q = await haeuserLesen(); if (!q) return nein("nicht_gelesen", NICHT); const b = ((q.find((u) => u.id === unterkunftId) || {}).belegungen || []).find((x) => x && x.id === belegungId);
      if (!b || b.von !== vorher.von || txt(b.bis).slice(0, 10) !== tag) return nein("geaendert", "Der Aufenthalt wurde inzwischen geändert. Es wird nichts überschrieben."); const r = await repo();
      if (vorher.bis) await r.belegungAendern(unterkunftId, belegungId, { bis: vorher.bis }, wer); else await r.belegungWiederOeffnen(unterkunftId, belegungId, RUECKNAHME, wer); return { ok: true };
    },
  };
}
