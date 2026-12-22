// ============================================================
//  PLANSPIEL · nachweisBlatt1222.js (C2-KONZEPT-RECHTE, audit du Chef AU-6.2 et AU-6.22, 22.12.2026) — LE justificatif horodaté d'un
//  « Neuer Auftrag » : périmètre, version du plan, contraintes vérifiées et non vérifiées, hypothèses, confirmations attendues, durée,
//  responsable, et chaque ligne du résultat. Clé planspiel:wenn_neues_projekt_1222.
//  UN enregistrement, UN affichage : l'auteur et la Disposition lisent les mêmes lignes parce que c'est le même objet. Il voyage dans la
//  Mitteilung (`ziel.nachweis`, jsonb gardé tel quel par le serveur ; lu par ses seuls destinataires).
//  Il ne porte que des ids : ni nom de personne, ni Baustelle, ni montant. Chaque lecteur les résout avec SES droits (namenFuer, sichtbar).
//  Aucun calcul neuf : tout vient du résultat de wennEinsModell1222.js.
// ============================================================
import * as M from "../../wennEinsModell1222.js";
import { textFuer } from "../../../../v2/anschluss/sicht.js";
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { fnv64 } from "../../../../v2/kern/verdikt.js";
import { schichtSegment, stundenText, plusTage } from "../../../../v2/kern/zeit.js";
import { mitJahr, funktionText } from "../../../../v2/ansicht/szenarienEcht/modell.js";

const liste = (x) => (Array.isArray(x) ? x : []);
export const FORM = 1;
/** L'empreinte du plan lu (Schichten, besoins, affectations) : la même semaine lue deux fois a la même ; un seul changement la change. */
export function planKennung(b) {
  const e = b.l.a.eingabe;
  const s = liste(e.bedarfe).map((x) => [x.engagementId, x.segment.von, x.segment.bis, liste(x.posten).map((p) => [p.funktion, p.anzahl])]).map((x) => JSON.stringify(x)).sort();
  const z = liste(e.zuteilungen).map((x) => JSON.stringify([x.engagementId, x.ressourceId, x.rolle, x.segment.von, x.segment.bis])).sort();
  const h = fnv64(JSON.stringify([s, z])).replace(/[^0-9a-z]/gi, "").toUpperCase().padStart(8, "0").slice(-8);
  return `${h.slice(0, 4)}-${h.slice(4)}`;
}

const DOMAENEN = Object.freeze([["fahrzeug", "Fahrzeug, Fahrer mit Führerschein, Plätze"], ["bett", "Unterkunft"], ["material", "Material"]]);
export const IMMER_GEPRUEFT = Object.freeze(["Qualifikation für jeden Posten am Tag des Einsatzes", "Abwesenheiten und Sperren", "11 Std. Ruhe vor und nach der Schicht", "Niemand doppelt eingeteilt, auch nicht auf einer anderen Baustelle"]);

/** L'enregistrement complet pour UN Auftrag `e` de la combinaison E. `um` : minute du contrôle ; `rolle` : le profil qui l'a fait (son code). */
export function blattAus(b, E, r, e, { um, rolle = "" }) {
  const z = liste(r && r.zeilen).find((x) => x.auftrag === e.id); if (!z || !r.roh) return null;
  const je = r.roh.je.get(z.id) || {}, pruef = (r.roh.k && r.roh.k.pruef && r.roh.k.pruef[z.id]) || {};
  const beginn = schichtSegment(e.tag, e.uhr.von, e.uhr.bis).von;
  const zeile = (x) => { const g = r.roh.je.get(x.id) || {};
    return { id: x.auftrag ? null : x.id, auftrag: x.auftrag || null, von: g.segment ? g.segment.von : x.von, bis: g.segment ? g.segment.bis : null, min: x.minuten, vorher: x.vorher, nachher: x.nachher, team: liste(g.ersatz), weg: liste(g.weg), fehlt: liste(x.fehlt) }; };
  const teile = liste(r.zeilen).filter((x) => x.auftrag || x.nachher !== x.vorher || liste((r.roh.je.get(x.id) || {}).ersatz).length || liste((r.roh.je.get(x.id) || {}).weg).length);
  return {
    form: FORM, id: e.id, um, rolle, woche: b.von, ab: b.ab, kennung: planKennung(b), beginn,
    auftrag: { tag: e.tag, uhr: { ...e.uhr }, posten: e.posten.map((p) => ({ ...p })), fahrzeug: !!e.fahrzeug },
    ereignisse: liste(E).map((x) => ({ ...x })),
    umfang: { schichten: b.offeneBedarfe.length, baustellen: new Set(b.offeneBedarfe.map((x) => x.baustelle)).size },
    ungeprueft: DOMAENEN.filter(([k]) => pruef[k] && !pruef[k].geprueft).map(([k]) => [k, String(pruef[k].grund || "")]),
    nichtGelesen: [...liste(r.nichtGelesen)], abgebrochen: !(r.roh.g && r.roh.g.personal && r.roh.g.personal.suche && r.roh.g.personal.suche.vollstaendig),
    team: liste(je.ersatz), reserve: z.reserve ?? null, vorbehalt: liste(je.vorbehalt).map((x) => ({ rid: x.rid, text: x.text })),
    zeilen: teile.map(zeile),
  };
}

/** Une forme inconnue ou abîmée n'est jamais affichée à moitié. */
export const blattGueltig = (n) => !!n && n.form === FORM && !!n.auftrag && Array.isArray(n.auftrag.posten) && !!n.auftrag.uhr && Array.isArray(n.zeilen) && Array.isArray(n.ereignisse) && Number.isFinite(n.um) && Number.isFinite(n.beginn);

/** Les justificatifs des Mitteilungen reçues, le plus récent d'abord : [{ m, n, nein }]. */
export const blaetterAus = (l) => (Array.isArray(l) ? l : []).filter((m) => m && m.ziel && blattGueltig(m.ziel.nachweis))
  .map((m) => ({ m: m.id, n: m.ziel.nachweis, nein: m.abgelehnt_am ? String(m.ablehnung_grund || "ohne Grund") : null })).sort((a, b) => b.n.um - a.n.um);

/** Ce qui compte : si cela change, le justificatif est à revoir. L'heure et l'auteur n'en font pas partie. */
export const blattKern = (n) => JSON.stringify([n.zeilen, n.team, n.reserve, n.vorbehalt, n.ungeprueft, n.nichtGelesen]);

/** Les ids d'une personne ou d'une Schicht, dits avec les droits de `b.leser`. */
const ort = (b, x, viele) => { if (x.auftrag) return `Neuer Auftrag${viele ? ` ${viele.indexOf(x.auftrag) + 1}` : ""}`;
  const s = b.bedarfe.find((y) => y.engagementId === x.id);
  return !s ? "Schicht nicht mehr im Plan" : b.sichtbar(s.baustelle) ? s.baustelle : "Baustelle ohne Berechtigung"; };
/** L'enregistrement → le texte affiché, pour l'auteur comme pour la Disposition. */
export function blattText(b, n) {
  const name = (id) => M.nameVon(b, id), lesbar = (t) => textFuer(t, b.leser), personen = n.auftrag.posten.reduce((s, p) => s + (Number(p.anzahl) || 0), 0), auftraege = n.ereignisse.filter((e) => e.art === "auftrag").map((e) => e.id), viele = auftraege.length > 1 ? auftraege : null;
  const andere = n.ereignisse.filter((e) => e.id !== n.id), geprueft = [...IMMER_GEPRUEFT, ...DOMAENEN.filter(([k]) => !n.ungeprueft.some(([u]) => u === k)).map(([, t]) => t)];
  return {
    titel: `${M.tagText(n.auftrag.tag)}, ${n.auftrag.uhr.von}–${n.auftrag.uhr.bis} Uhr · ${n.auftrag.posten.map((p) => `${p.anzahl} × ${funktionText(p.funktion)}`).join(", ")}${n.auftrag.fahrzeug ? ", mit Fahrzeug" : ""}`,
    teile: [
      ["Umfang", [`Woche ${M.tagText(n.woche)} – ${M.tagText(plusTage(n.woche, 6))}, ab ${M.uhrText(n.ab)}: ${n.umfang.schichten} ${n.umfang.schichten === 1 ? "Schicht" : "Schichten"} auf ${n.umfang.baustellen} ${n.umfang.baustellen === 1 ? "Baustelle" : "Baustellen"}, zusammen gerechnet.`]],
      ["Version", [`Geprüft am ${M.uhrText(n.um)}. Kennung des Plans: ${n.kennung}.`]],
      ["Geprüft", geprueft],
      ["Nicht geprüft", [...n.ungeprueft.map(([k, g]) => `${(DOMAENEN.find(([d]) => d === k) || [k, k])[1]}${g ? `: ${g}` : ""}. Bitte klären.`), ...n.nichtGelesen.map((t) => `${t}: nicht gelesen.`)]],
      ["Annahmen", [...andere.map((e) => { const t = M.ereignisText(b, e); return t.startsWith(M.NG) ? "Ein weiteres Ereignis, das es in dieser Woche nicht mehr gibt" : t; }), "Wer im Plan frei ist, gilt als frei.", ...(n.abgebrochen ? ["Die Suche wurde wegen der Größe abgebrochen: Es kann noch bessere Lösungen geben."] : [])]],
      ["Es fehlt noch", [...n.team.map((id) => { const v = n.vorbehalt.find((x) => x.rid === id); const g = v ? lesbar(v.text) : ""; return `Zusage von ${name(id)}${g ? ` (${g})` : ""}`; }), ...(personen > n.team.length ? [`${personen - n.team.length} von ${personen} Personen sind nicht gefunden.`] : []), ...(n.auftrag.fahrzeug ? ["Fahrzeug und Fahrer bestätigen"] : [])]],
      ["Gültig", [`Solange der Plan so bleibt, längstens bis zum Beginn: ${M.uhrText(n.beginn)}.`]],
      ["Verantwortlich", [`Einsatzleitung${DROLE_LABEL[n.rolle] ? `. Durchgespielt von: ${DROLE_LABEL[n.rolle]}` : ""}.`]],
    ].filter(([, l]) => l.length),
    zeilen: n.zeilen.map((x) => ({ wo: ort(b, x, viele), wann: Number.isFinite(x.bis) ? mitJahr({ von: x.von, bis: x.bis }) : M.uhrText(x.von), stunden: stundenText(x.min), vorher: x.vorher, nachher: x.nachher,
      weg: x.weg.map(name), team: x.team.map(name), fehlt: x.fehlt.map(lesbar).filter(Boolean) })),
  };
}

/** La Disposition relit : même demande, plan d'aujourd'hui. → { neu, gleich, anders:[index] } ou null (plus jouable). */
export async function nachpruefen(b, n, rechnen, { um }) {
  const E = n.ereignisse, e = E.find((x) => x.id === n.id);
  if (!e || !b || !b.gelesen || b.von !== n.woche || !M.auftragMoeglich(b, e)) return null;
  const r = await M.durchspielenAsync(b, E, rechnen), neu = r && !r.fehler ? blattAus(b, E, r, e, { um, rolle: n.rolle }) : null;
  if (!neu) return null;
  const k = (z) => z.auftrag || z.id, alt = new Map(n.zeilen.map((z) => [k(z), JSON.stringify(z)])), jetzt = new Map(neu.zeilen.map((z) => [k(z), JSON.stringify(z)]));
  const anders = [...new Set([...alt.keys(), ...jetzt.keys()])].filter((i) => alt.get(i) !== jetzt.get(i));
  return { neu, gleich: blattKern(neu) === blattKern(n), anders: anders.length };
}
