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

/** Un nom (Baustelle, personne sans id, clé d'un événement) → une empreinte ; déjà une empreinte → elle-même. Le lecteur la retrouve dans SON plan. */
export const kuerzel = (s) => (String(s).startsWith("#") ? String(s) : `#${String(fnv64(String(s))).replace(/[^0-9a-z]/gi, "")}`);
const ohneName = (id) => String(id).replace(/name:[^|]+/g, (f) => kuerzel(f));
const mitName = (b, id) => String(id).replace(/#[0-9a-z]+/gi, (h) => [...b.ressource.keys()].find((k) => kuerzel(k) === h) || h);
const ortNamen = (b) => new Set([...b.bedarfe.map((x) => x.baustelle), ...M.auswahl(b, "baustelle").eintraege.map((x) => x.id)]);
/** Un événement sans aucun nom, et retour (null : la chose n'est plus dans ce plan). */
const ereignisZu = (e) => ({ ...e, id: kuerzel(e.id), ...(e.art === "baustelle" ? { ref: kuerzel(e.ref) } : e.art === "auftrag" ? { ref: "" } : typeof e.ref === "string" ? { ref: ohneName(e.ref) } : {}), ...(e.ort ? { ort: kuerzel(e.ort) } : {}) });
function ereignisAuf(b, e) {
  const ort = (h) => [...ortNamen(b)].find((o) => kuerzel(o) === h) || null, aus = { ...e };
  if (e.art === "baustelle" && !(aus.ref = ort(e.ref))) return null;
  if (e.ort && !(aus.ort = ort(e.ort))) return null;
  if (typeof aus.ref === "string" && e.art !== "baustelle") aus.ref = mitName(b, aus.ref);
  return aus;
}

const DOMAENEN = Object.freeze([["fahrzeug", "Fahrzeug, Fahrer mit Führerschein, Plätze"], ["bett", "Unterkunft"], ["material", "Material"]]);
export const IMMER_GEPRUEFT = Object.freeze(["Qualifikation für jeden Posten am Tag des Einsatzes", "Abwesenheiten und Sperren", "11 Std. Ruhe vor und nach der Schicht", "Niemand doppelt eingeteilt, auch nicht auf einer anderen Baustelle"]);

/** L'enregistrement complet pour UN Auftrag `e` de la combinaison E. `um` : minute du contrôle ; `rolle` : le profil qui l'a fait (son code). */
export function blattAus(b, E, r, e, { um, rolle = "" }) {
  const Z = liste(r && r.zeilen).filter((x) => x.auftrag === e.id); if (!Z.length || !r.roh) return null;   // un Auftrag de plusieurs jours : une ligne par jour
  const jeZ = Z.map((z) => r.roh.je.get(z.id) || {}), pruefZ = Z.map((z) => (r.roh.k && r.roh.k.pruef && r.roh.k.pruef[z.id]) || {}), tage = M.auftragTage(e);
  const pruef = Object.fromEntries(DOMAENEN.map(([k]) => [k, pruefZ.map((p) => p[k]).find((p) => p && !p.geprueft) || null]));   // un seul jour non vérifié suffit
  const beginn = Math.min(...tage.map((t) => schichtSegment(t, e.uhr.von, e.uhr.bis).von)), reserven = Z.map((z) => z.reserve ?? null);
  const vorbehalt = new Map(jeZ.flatMap((je) => liste(je.vorbehalt)).map((x) => [x.rid, x.text]));
  const zeile = (x) => { const g = r.roh.je.get(x.id) || {};
    return { id: x.auftrag ? null : x.id, auftrag: x.auftrag ? kuerzel(x.auftrag) : null, von: g.segment ? g.segment.von : x.von, bis: g.segment ? g.segment.bis : null, min: x.minuten, vorher: x.vorher, nachher: x.nachher, team: liste(g.ersatz).map(ohneName), weg: liste(g.weg).map(ohneName), fehlt: liste(x.fehlt) }; };
  const teile = liste(r.zeilen).filter((x) => x.auftrag || x.nachher !== x.vorher || liste((r.roh.je.get(x.id) || {}).ersatz).length || liste((r.roh.je.get(x.id) || {}).weg).length);
  return {
    form: FORM, id: kuerzel(e.id), um, rolle, woche: b.von, ab: b.ab, teilbar: !!b.teilbar, netto: !!b.netto,   // les hypothèses de calcul de l'auteur : sans elles, le relire compterait autrement (8 Std. au lieu de 7,5)
    kennung: planKennung(b), beginn,
    auftrag: { tag: e.tag, tage: [...tage], ...(e.ort ? { ort: kuerzel(e.ort) } : {}), uhr: { ...e.uhr }, posten: e.posten.map((p) => ({ ...p })), fahrzeug: !!e.fahrzeug },
    ereignisse: liste(E).map(ereignisZu),
    umfang: { schichten: b.offeneBedarfe.length, baustellen: new Set(b.offeneBedarfe.map((x) => x.baustelle)).size },
    ungeprueft: DOMAENEN.filter(([k]) => pruef[k] && !pruef[k].geprueft).map(([k]) => [k, String(pruef[k].grund || "")]),
    nichtGelesen: [...liste(r.nichtGelesen)], abgebrochen: !(r.roh.g && r.roh.g.personal && r.roh.g.personal.suche && r.roh.g.personal.suche.vollstaendig),
    team: [...new Set(jeZ.flatMap((je) => liste(je.ersatz)))].map(ohneName), offen: jeZ.reduce((s, je) => s + Math.max(0, e.posten.reduce((k, p) => k + (Number(p.anzahl) || 0), 0) - liste(je.ersatz).length), 0),
    reserve: reserven.some((x) => x == null) ? null : Math.min(...reserven), vorbehalt: [...vorbehalt].map(([rid, text]) => ({ rid: ohneName(rid), text })),
    zeilen: teile.map(zeile),
  };
}

/** Une forme inconnue ou abîmée n'est jamais affichée à moitié. */
export const blattGueltig = (n) => !!n && n.form === FORM && !!n.auftrag && Array.isArray(n.auftrag.posten) && Array.isArray(n.auftrag.tage) && !!n.auftrag.uhr && Array.isArray(n.zeilen) && Array.isArray(n.ereignisse) && Number.isFinite(n.um) && Number.isFinite(n.beginn);

/** Les justificatifs des Mitteilungen reçues, le plus récent d'abord : [{ m, n, nein }]. */
export const blaetterAus = (l) => (Array.isArray(l) ? l : []).filter((m) => m && m.ziel && blattGueltig(m.ziel.nachweis))
  .map((m) => ({ m: m.id, n: m.ziel.nachweis, nein: m.abgelehnt_am || m.ablehnung_grund ? String(m.ablehnung_grund || "ohne Grund") : null })).sort((a, b) => b.n.um - a.n.um);

/** Un texte qui ne dépend pas de l'ordre des champs : la base (jsonb) les range autrement que le navigateur. */
const fest = (v) => JSON.stringify(v, (k, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((y) => [y, x[y]])) : x));
/** Ce qui compte : si cela change, le justificatif est à revoir. L'heure et l'auteur n'en font pas partie ; ce que CE lecteur n'a pas le droit
 *  de lire non plus (`nichtGelesen`, dit à part) : une lecture en moins n'est pas un autre plan. */
export const blattKern = (n) => fest([n.zeilen, n.team, n.reserve, n.vorbehalt, n.ungeprueft]);

/** Les ids d'une personne ou d'une Schicht, dits avec les droits de `b.leser`. */
const VERDECKT = "Baustelle ohne Berechtigung";
const ortSagen = (b, h) => { const o = [...ortNamen(b)].find((x) => kuerzel(x) === h); return !o ? "Baustelle nicht mehr im Plan" : b.sichtbar(o) ? o : VERDECKT; };
const ort = (b, x, viele, E) => { if (x.auftrag) { const e = E.find((y) => y.id === x.auftrag); return `Neuer Auftrag${viele ? ` ${viele.indexOf(x.auftrag) + 1}` : ""}${e && e.ort ? ` · ${ortSagen(b, e.ort)}` : ""}`; }
  const s = b.bedarfe.find((y) => y.engagementId === x.id);
  return !s ? "Schicht nicht mehr im Plan" : b.sichtbar(s.baustelle) ? s.baustelle : VERDECKT; };
/** L'enregistrement → le texte affiché, pour l'auteur comme pour la Disposition. */
export function blattText(b, n) {
  const name = (id) => M.nameVon(b, mitName(b, id)), lesbar = (t) => textFuer(t, b.leser), personen = n.auftrag.posten.reduce((s, p) => s + (Number(p.anzahl) || 0), 0), auftraege = n.ereignisse.filter((e) => e.art === "auftrag").map((e) => e.id), viele = auftraege.length > 1 ? auftraege : null;
  const andere = n.ereignisse.filter((e) => e.id !== n.id), geprueft = [...IMMER_GEPRUEFT, ...DOMAENEN.filter(([k]) => !n.ungeprueft.some(([u]) => u === k)).map(([, t]) => t)];
  return {
    titel: `${n.auftrag.tage.map(M.tagText).join(", ")}, ${n.auftrag.uhr.von}–${n.auftrag.uhr.bis} Uhr · ${n.auftrag.posten.map((p) => `${p.anzahl} × ${funktionText(p.funktion)}`).join(", ")}${n.auftrag.fahrzeug ? ", mit Fahrzeug" : ""}${n.auftrag.ort ? ` · ${ortSagen(b, n.auftrag.ort)}` : ""}`,
    teile: [
      ["Umfang", [`Woche ${M.tagText(n.woche)} – ${M.tagText(plusTage(n.woche, 6))}, ab ${M.uhrText(n.ab)}: ${n.umfang.schichten} ${n.umfang.schichten === 1 ? "Schicht" : "Schichten"} auf ${n.umfang.baustellen} ${n.umfang.baustellen === 1 ? "Baustelle" : "Baustellen"}, zusammen gerechnet.`]],
      ["Version", [`Geprüft am ${M.uhrText(n.um)}. Kennung des Plans: ${n.kennung}.`]],
      ["Geprüft", geprueft],
      ["Nicht geprüft", [...n.ungeprueft.map(([k, g]) => `${(DOMAENEN.find(([d]) => d === k) || [k, k])[1]}${g ? `: ${g}` : ""}. Bitte klären.`), ...n.nichtGelesen.map((t) => `${t}: nicht gelesen.`)]],
      ["Annahmen", [...andere.map((x) => { const e = ereignisAuf(b, x), t = !e ? M.NG : M.ereignisText(b, e.ort && !b.sichtbar(e.ort) ? { ...e, ort: VERDECKT } : e); return t.startsWith(M.NG) ? "Ein weiteres Ereignis, das es in dieser Woche nicht mehr gibt" : t; }), "Wer im Plan frei ist, gilt als frei.", ...(n.teilbar ? ["Eine Schicht darf auf zwei Personen aufgeteilt werden."] : []), ...(n.netto ? ["Stunden ohne Pause gezählt."] : []), ...(n.abgebrochen ? ["Die Suche wurde wegen der Größe abgebrochen: Es kann noch bessere Lösungen geben."] : [])]],
      ["Es fehlt noch", [...n.team.map((id) => { const v = n.vorbehalt.find((x) => x.rid === id); const g = v ? lesbar(v.text) : ""; return `Zusage von ${name(id)}${g ? ` (${g})` : ""}`; }), ...(n.offen > 0 ? [n.auftrag.tage.length > 1 ? `${n.offen} von ${personen * n.auftrag.tage.length} Plätzen an ${n.auftrag.tage.length} Tagen sind nicht besetzt.` : `${n.offen} von ${personen} Personen sind nicht gefunden.`] : []), ...(n.auftrag.fahrzeug ? ["Fahrzeug und Fahrer bestätigen"] : [])]],
      ["Gültig", [`Solange der Plan so bleibt, längstens bis zum Beginn: ${M.uhrText(n.beginn)}.`]],
      ["Verantwortlich", [`Einsatzleitung${DROLE_LABEL[n.rolle] ? `. Durchgespielt von: ${DROLE_LABEL[n.rolle]}` : ""}.`]],
    ].filter(([, l]) => l.length),
    zeilen: n.zeilen.map((x) => ({ wo: ort(b, x, viele, n.ereignisse), wann: Number.isFinite(x.bis) ? mitJahr({ von: x.von, bis: x.bis }) : M.uhrText(x.von), stunden: stundenText(x.min), vorher: x.vorher, nachher: x.nachher,
      weg: x.weg.map(name), team: x.team.map(name), fehlt: x.fehlt.map(lesbar).filter(Boolean) })),
  };
}

/** La Disposition relit : même demande, plan d'aujourd'hui. → { neu, gleich, anders:[index] } ou null (plus jouable). */
export async function nachpruefen(b, n, rechnen, { um }) {
  if (!b || !b.gelesen || b.von !== n.woche) return null;
  const E = n.ereignisse.map((x) => ereignisAuf(b, x)), e = E.find((x) => x && x.id === n.id);
  if (!e || E.includes(null) || !M.auftragMoeglich(b, e)) return null;
  const r = await M.durchspielenAsync(b, E, rechnen), neu = r && !r.fehler ? blattAus(b, E, r, e, { um, rolle: n.rolle }) : null;
  if (!neu) return null;
  const k = (z) => (z.auftrag ? `${z.auftrag}|${z.von}` : z.id), alt = new Map(n.zeilen.map((z) => [k(z), fest(z)])), jetzt = new Map(neu.zeilen.map((z) => [k(z), fest(z)]));
  const anders = [...new Set([...alt.keys(), ...jetzt.keys()])].filter((i) => alt.get(i) !== jetzt.get(i));
  return { neu, gleich: blattKern(neu) === blattKern(n), anders: anders.length, ungelesen: neu.nichtGelesen.filter((t) => !liste(n.nichtGelesen).includes(t)) };
}
