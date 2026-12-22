// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/kreise.js — les 15 boucles de profil (concept §10, ch. 11) et « Mein Zwilling ».
//  PUR. Lit l'état commun de PLAN-STUNDE (`stand.profile`, `stand.summe`, `stand.engpass`) : aucun écart n'est recalculé ici.
//  `ziele` = les objectifs du profil déjà mesurés par l'app (profilZieleVoll) ; absents → « nicht gelesen », jamais « erreicht ».
//   · poids dans la boucle générale = heures du profil / somme des heures lues ; si des profils ne sont pas lus, c'est dit ;
//   · « Alles erledigt » : seulement si TOUT est lu, tous les objectifs atteints, rien d'ouvert, aucun écart.
// ============================================================
import { PROFILE, NICHT_GELESEN, OHNE_GLIED, haeltVon, nameVon, liste, txt, istZahl, stdText, zahlText, R1 } from "./daten.js";
import { MODULE } from "./module.js";
import { stufeVon } from "./zeilen.js";

const f = Object.freeze;
/** Où l'Ist de chaque boucle est mesuré (ch. 11 « Ist, mesuré dans ») : modules du plan, cliquables. */
export const IST_MODULE = f({
  chefin: ["antraege", "abwesenheit", "projekte", "zeitbefund", "koordination", "tagesbericht"],
  teamleiter: ["koordination", "todo", "ketten", "tagesbericht"],
  master: ["rechte", "konto", "datencenter", "papierkorb", "rueckgaengig", "diagnose"],
  einsatzleiter: ["einsatzsteuerung", "bestaetigung", "durchfuehrung", "abwesenheit", "zeitbefund"],
  lohn: ["lohn", "zeitbefund", "abwesenheit", "antraege", "abschluss"],
  verwaltung: ["verwaltung", "stammdaten", "dateien", "pflichten", "arbeitsunfall"],
  lnb: ["ln", "postfachDomaenen", "zeitbefund"],
  projektmanager: ["projekte", "projektierung", "anschlaege"],
  kraftstoff: ["kraftstoff"], fuhrpark: ["fuhrpark", "arbeitsunfall"], material: ["material", "einsatzsteuerung", "ln"], unterkunft: ["unterkunft"],
  fahrgemeinschaft: ["fahrgemeinschaft", "maDesign2"], qm: ["audit", "koordination", "arbeitsunfall"], statistiker: ["statistik"],
});

/** La mesure du profil dans l'état commun ; accepte { profil, …Mesure } ou { profil, mesure }. */
export function messungVon(stand, profil) {
  const e = liste(stand && stand.profile).find((x) => [x.profil, x.key, x.id].includes(profil));
  if (!e) return null;
  return e.mesure || e.messung || e;
}
const gelesenM = (m) => !!m && !m.nichtGelesen && (istZahl(m.ist) || istZahl(m.abstandStunden));

const STAND_WORT = f({ erreicht: "erreicht", abweichung: "Abweichung", nicht_gemessen: NICHT_GELESEN, nicht_messbar: "keine Quelle" });
export const ZUSTAND_WORT = f({ gruen: "im Ziel", orange: "Abweichung", rot: "bremst das Ganze", nicht_gelesen: NICHT_GELESEN });

function zieleVon(definition, gemessen) {
  const m = new Map(liste(gemessen && gemessen.ziele).map((z) => [z.id, z]));
  const def = liste(definition && definition.ziele);
  const l = m.size ? [...m.values()] : def;
  return l.map((z) => {
    const g = m.get(z.id), stand = g && STAND_WORT[g.stand] ? g.stand : "nicht_gemessen";
    const n = g && istZahl(g.spaet) ? g.spaet : g && istZahl(g.faelle) ? g.faelle : null;
    return { id: z.id, text: txt(z.text), stand, standText: stand === "abweichung" && n != null ? `${zahlText(n)} ${n === 1 ? "Fall" : "Fälle"}` : STAND_WORT[stand],
      stunden: g && istZahl(g.stunden) ? g.stunden : null, geschaetzt: !!g && (g.stundenArt === "geschaetzt" || g.geschaetzt === true), grund: (g && g.grund) || null };
  });
}

/**
 * Les 15 boucles. eingabe : { stand, ziele:{ [profil]: profilZieleVoll }, regelkreise: PROFIL_REGELKREISE, hebel: HEBEL, katalog:Map, autonomie:Map }
 * → { kreise:[15], gelesen:n, summe:{ stunden, gesamt, rest, stimmt }, engpass }
 */
export function profilKreise({ stand = null, ziele = {}, regelkreise = {}, hebel = {}, katalog = null, autonomie = null } = {}) {
  const engpass = engpassVon(stand);
  const roh = PROFILE.map((p) => {
    const m = messungVon(stand, p), gelesen = gelesenM(m), haelt = haeltVon(p);
    const abstand = gelesen && istZahl(m.abstandStunden) ? m.abstandStunden : null;
    const zl = zieleVon(regelkreise[p], ziele[p]);
    const abw = zl.some((z) => z.stand === "abweichung"), bremst = !!engpass && haelt.some((h) => h.key === engpass);
    const zieleOk = zl.length > 0 && zl.every((z) => z.stand === "erreicht");
    const zustand = !gelesen && !abw ? "nicht_gelesen" : abw || (abstand != null && abstand > 0) ? (bremst ? "rot" : "orange") : abstand === 0 || zieleOk ? "gruen" : "nicht_gelesen";
    return {
      profil: p, name: nameVon(p), rolle: txt(regelkreise[p] && regelkreise[p].rolle) || null, haelt, haeltText: haelt.length ? haelt.map((h) => h.label).join(" · ") : OHNE_GLIED[p],
      soll: { wert: gelesen && istZahl(m.soll) ? m.soll : null, herkunft: (m && m.sollHerkunft) || null }, einheit: (m && m.einheit) || null,
      ist: { wert: gelesen && istZahl(m.ist) ? m.ist : null, quelle: (m && m.istQuelle) || null, zeit: (m && m.istZeit) || null, geschaetzt: !!(m && m.geschaetzt), nichtGelesen: gelesen ? null : (m && m.nichtGelesen) || "Stand dieses Profils" },
      abstand, abstandText: abstand != null ? stdText(abstand) : gelesen && m.einheit && m.einheit !== "Std." ? "zählt nicht in Stunden" : NICHT_GELESEN,
      ziele: zl, bremst, zustand, zustandText: ZUSTAND_WORT[zustand],
      module: IST_MODULE[p].map((id) => MODULE.find((x) => x.id === id)).map((x) => ({ id: x.id, label: x.label, ansicht: x.ansicht })),
      hebel: liste(hebel[p]).map((h) => { const z = katalog && h.katalog ? katalog.get(h.katalog) : null;
        return { text: h.text, zeile: h.katalog || null, imKatalog: katalog ? !!z : null, stufe: z ? stufeVon(z, autonomie) : { stufe: null, text: NICHT_GELESEN } }; }),
    };
  });
  const mitH = roh.filter((k) => k.abstand != null && k.abstand > 0), summe = R1(mitH.reduce((s, k) => s + k.abstand, 0));
  const nGelesen = roh.filter((k) => k.abstand != null).length, gesamt = stand && stand.summe && istZahl(stand.summe.abstandStunden) ? stand.summe.abstandStunden : null;
  const kreise = roh.map((k) => {
    const anteil = k.abstand == null || !(summe > 0) ? null : Math.max(0, k.abstand) / summe;
    const text = k.profil === "chefin" && k.abstand == null ? "Regelt das Ganze" : k.abstand == null ? NICHT_GELESEN : !(summe > 0) ? "keine Stunde fehlt"
      : `${zahlText(R1(anteil * 100))} % der fehlenden Stunden${nGelesen < PROFILE.length ? ` (${nGelesen} von ${PROFILE.length} Profilen gelesen)` : ""}`;
    return { ...k, gewicht: { anteil, text } };
  });
  return { kreise, gelesen: nGelesen, engpass, summe: { stunden: nGelesen ? summe : null, gesamt, rest: nGelesen && gesamt != null ? R1(gesamt - summe) : null, stimmt: nGelesen && gesamt != null ? Math.abs(gesamt - summe) < 0.05 : null } };
}
/** Le goulot de l'état commun : sa clé (accepte un numéro, une clé, ou { key|nr }). */
export function engpassVon(stand) {
  const e = stand && stand.engpass; if (e == null) return null;
  const k = typeof e === "object" ? e.key ?? e.glied ?? e.nr : e;
  if (typeof k === "string" && !/^\d+$/.test(k)) return k;
  return [null, "beauftragt", "geplant", "bestaetigt", "durchgefuehrt", "nachgewiesen", "freigegeben", "bilanz"][Number(k)] || null;
}

export const MAX_AKTIONEN = 3;
/** Trois actions au plus, par heures débloquées (inconnues en dernier, dites) ; même heures : l'ordre reçu. */
export function dreiAktionen(aktionen) {
  if (!Array.isArray(aktionen)) return null;
  return liste(aktionen).map((a, i) => ({ a, i, h: istZahl(a.stunden) ? a.stunden : null }))
    .sort((x, y) => (y.h == null ? -1 : y.h) - (x.h == null ? -1 : x.h) || x.i - y.i).slice(0, MAX_AKTIONEN)
    .map(({ a, h }) => ({ id: a.id, text: txt(a.text) || NICHT_GELESEN, stunden: h, stundenText: h == null ? "Stunden nicht gemessen" : `löst ${stdText(h)}`,
      geschaetzt: a.stundenArt === "geschaetzt" || a.geschaetzt === true, anzahl: istZahl(a.anzahl) ? a.anzahl : null, aktion: a.aktion || null }));
}

/**
 * « Mein Zwilling » : le Planspiel filtré sur un profil.
 * eingabe : { profil, kreise (profilKreise), arbeit: { gelesen, aktionen, stumm, faelle } | null, last (lastJeProfil) }
 * → null (profil inconnu) | { profil, name, kreis, aktionen (null = nicht gelesen), last, uebernimmt:[…], erledigt:{ wahr, satz, offen:[raisons] } }
 */
export function meinZwilling({ profil, kreise = null, arbeit = null, last = null } = {}) {
  const k = liste(kreise && kreise.kreise).find((x) => x.profil === profil);
  if (!k) return null;
  const da = !!arbeit && arbeit.gelesen === true && Array.isArray(arbeit.aktionen);
  const offen = [];
  if (!da) offen.push("Die Liste der Aufgaben ist nicht gelesen.");
  else {
    const n = istZahl(arbeit.faelle) ? Math.max(arbeit.faelle, arbeit.aktionen.length) : arbeit.aktionen.length;
    if (n) offen.push(`${n} ${n === 1 ? "Fall ist" : "Fälle sind"} offen.`);
    if (liste(arbeit.stumm).length) offen.push(`${arbeit.stumm.length} ${arbeit.stumm.length === 1 ? "Quelle ist" : "Quellen sind"} nicht gelesen.`);
  }
  const nicht = k.ziele.filter((z) => z.stand === "nicht_gemessen" || z.stand === "nicht_messbar").length, abw = k.ziele.filter((z) => z.stand === "abweichung").length;
  if (!k.ziele.length) offen.push("Die Ziele sind nicht gelesen.");
  if (abw) offen.push(`${abw} ${abw === 1 ? "Ziel ist" : "Ziele sind"} nicht erreicht.`);
  if (nicht) offen.push(`${nicht} ${nicht === 1 ? "Ziel ist" : "Ziele sind"} nicht gemessen.`);
  if (k.abstand != null && k.abstand > 0) offen.push(`Es fehlen ${stdText(k.abstand)}`);
  if (k.ist.nichtGelesen) offen.push("Der Stand der Stunden ist nicht gelesen.");
  const l = last && last[profil];
  return { profil, name: k.name, kreis: k, aktionen: da ? dreiAktionen(arbeit.aktionen) : null, last: l || null,
    uebernimmt: l ? l.von.map((p) => ({ profil: p, name: nameVon(p), zeilen: last[p].abgegeben })) : [],
    erledigt: { wahr: offen.length === 0, satz: offen.length === 0 ? "Alles erledigt" : "Noch nicht alles erledigt", offen } };
}
