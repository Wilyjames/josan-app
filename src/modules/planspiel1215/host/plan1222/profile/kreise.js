// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/kreise.js — les 15 boucles de profil (concept §10, ch. 11) et « Mein Zwilling ».
//  PUR. Lit l'état commun de PLAN-STUNDE (`stand.profile`, `stand.summe`, `stand.engpass`) : aucun écart n'est recalculé ici.
//  `ziele` = les objectifs du profil déjà mesurés par l'app (profilZieleVoll) ; absents → « nicht gelesen », jamais « erreicht ».
//   · poids dans la boucle générale = `gewicht` du contrat (part des heures perdues) ; heures = `summe.organisation.je`, le reste
//     est nommé par ses raisons ; rien n'est additionné à nouveau ici ;
//   · « Alles erledigt » : seulement si TOUT est lu, tous les objectifs atteints, rien d'ouvert, aucun écart.
// ============================================================
import { PROFILE, NICHT_GELESEN, OHNE_GLIED, haeltVon, nameVon, liste, txt, istZahl, stdText, zahlText, R1 } from "./daten.js";
import { MODULE } from "./module.js";
import { stufeVon } from "./zeilen.js";
import { ortVon, grundVon, SCHIRM_REGEL, offeneSchichten } from "./schirme.js";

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

/** Le profil dans l'état commun (stunde/_vertrag.js) : { key, messung, faelle, gewicht, ziele, totzeit } ou null. */
export const standProfil = (stand, profil) => liste(stand && stand.profile).find((x) => x.key === profil) || null;
/** Les heures perdues chez ce profil (summe.organisation.je) ; organisation pas lue → null ; lue et absent de la liste → 0. */
export function verlustVon(stand, profil) {
  const o = stand && stand.summe && stand.summe.organisation;
  if (!o || !Array.isArray(o.je) || !istZahl(stand.summe.verlust)) return null;
  const e = o.je.find((x) => x && x.profil === profil);
  return e && istZahl(e.stunden) ? e.stunden : 0;
}
const liste1 = (x) => (Array.isArray(x) ? x : []);
const gelesenM = (m) => !!m && !m.nichtGelesen && istZahl(m.ist);
const inEinheit = (x, einheit) => (!istZahl(x) ? NICHT_GELESEN : !einheit || einheit === "h" ? stdText(x) : `${zahlText(x)} ${einheit === "Fälle" && x === 1 ? "Fall" : einheit}`);

const STAND_WORT = f({ erreicht: "erreicht", still: "noch nicht geprüft", abweichung: "Abweichung", nicht_gemessen: NICHT_GELESEN, nicht_messbar: "keine Quelle" });
export const ZUSTAND_WORT = f({ gruen: "im Ziel", teils: "nicht ganz gemessen", orange: "Abweichung", rot: "bremst das Ganze", nicht_gelesen: NICHT_GELESEN });

/** Un objectif contre les écrans : un constat visible l'annule ; le seul silence de la file ne le prouve pas (« noch nicht geprüft »). */
const AUCH = f({ schicht_problem: ["ausfall"] });   // « 0 unbesetzte Schichten » : l'événement du serveur « Schicht ohne Besetzung » compte aussi
/** Une ligne par personne → une par Schicht (l'id finit par la place de la personne). La plus grave parle pour la Schicht. */
export const jeSchicht = (l) => [...l.reduce((m, s) => { const k = String(s.id).replace(/_\d+$/, ""), alt = m.get(k); if (!alt || (!(alt.gezaehlt || alt.stufen[3] === "nein") && (s.gezaehlt || (s.stufen && s.stufen[3] === "nein")))) m.set(k, s); return m; }, new Map()).values()];
function zielPruefen(z, regeln, { schirm, stand, faelle }) {
  const auch = liste(faelle).filter((x) => !x.nichtGemessen && regeln.some((r) => (AUCH[r] || []).includes(x.regel))).reduce((s, x) => s + (x.anzahl > 0 ? x.anzahl : 1), 0);
  if (auch && z.stand !== "abweichung") return { ...z, stand: "abweichung", anzahl: auch, standText: `${zahlText(auch)} ${auch === 1 ? "Fall" : "Fälle"}`, grund: null };
  if (z.stand === "nicht_messbar" || !regeln.length) return z;
  // l'objectif parle de Schichten : celles du plan décident, une file vide ou pas encore lue ne vaut jamais « erreicht »
  if (z.stand === "erreicht" || z.stand === "still") { const [r, l] = regeln.map((x) => [x, jeSchicht(offeneSchichten(x, stand, schirm && schirm.schichten))]).find((x) => x[1].length) || [null, []];
    if (l.length) { const wort = r === "schicht_problem" ? "nicht besetzt oder ausgefallen" : "nicht bestätigt", text = `${zahlText(l.length)} ${l.length === 1 ? "Schicht" : "Schichten"} ${wort}`;
      return l.some((s) => s.gezaehlt || s.stufen[3] === "nein" || r === "schicht_problem") ? { ...z, stand: "abweichung", anzahl: l.length, standText: text, grund: null } : { ...z, stand: "still", standText: `${text}, Frist läuft` }; } }
  if (!schirm) return z.stand === "erreicht" && regeln.some((r) => SCHIRM_REGEL[r]) ? { ...z, stand: "still", standText: STAND_WORT.still } : z;
  const n = regeln.reduce((s, r) => s + schirm.jeRegel(r).filter((b) => b.schwere === "rot" || !b.frist).length, 0);
  if (n && z.stand !== "abweichung") return { ...z, stand: "abweichung", anzahl: n, standText: `${zahlText(n)} ${n === 1 ? "Fall" : "Fälle"}`, grund: null };
  return z.stand === "erreicht" && !regeln.every((r) => schirm.belegt(r, stand)) ? { ...z, stand: "still", standText: STAND_WORT.still } : z;
}
function zieleVon(definition, gemessen) {
  const m = new Map(liste(gemessen && gemessen.ziele).map((z) => [z.id, z]));
  const def = liste(definition && definition.ziele);
  const l = m.size ? [...m.values()] : def;
  return l.map((z) => {
    const g = m.get(z.id), stand = g && STAND_WORT[g.stand] ? g.stand : "nicht_gemessen";
    const n = g && istZahl(g.spaet) ? g.spaet : g && istZahl(g.faelle) ? g.faelle : null;
    return { id: z.id, text: txt(z.text), stand, standText: stand === "abweichung" && n != null ? `${zahlText(n)} ${n === 1 ? "Fall" : "Fälle"}` : STAND_WORT[stand],
      anzahl: stand === "abweichung" ? n : null, stunden: g && istZahl(g.stunden) ? g.stunden : null, geschaetzt: !!g && (g.stundenArt === "geschaetzt" || g.geschaetzt === true), grund: (g && g.grund) || null };
  });
}

/**
 * La mesure d'un profil. Plusieurs maillons : celui qui dévie passe avant le dernier. Une condition que la file dit libre : l'écran décide
 * (des cas comptés, ou « nicht gelesen » avec la raison) ; sa file n'a que ce qu'un compte ouvert a signalé.
 */
function messungVon({ stand, e, haelt, schirm, profil }) {
  const m = e && e.messung, h = haelt[0];
  if (!e) return { m: null, luecke: null };
  if (haelt.some((x) => x.art === "glied")) {
    const s = haelt.map((x) => liste(stand.glieder).find((g) => g.nr === x.nr)).filter((g) => g && gelesenM(g.messung) && g.messung.abstandStunden > 0).sort((a, b) => b.messung.abstandStunden - a.messung.abstandStunden)[0];
    return { m: s && !(gelesenM(m) && m.abstandStunden > 0) ? s.messung : m, luecke: null };
  }
  const q = h && schirm ? schirm.quelle(ortVon(h)) : h && h.key !== "system" ? { zustand: "nicht", fehlt: [h.label] } : null;
  const schlecht = gelesenM(m) && (m.einheit && m.einheit !== "h" ? m.abstand : m.abstandStunden) > 0;
  if (!h || !q || schlecht) return { m, luecke: null };
  const l = schirm ? schirm.faellig(profil) : [];
  if (l.length) return { m: { soll: 0, sollHerkunft: null, ist: l.length, istQuelle: q.name, istZeit: schirm.zeit, geschaetzt: false, einheit: "Fälle", abstand: l.length, abstandStunden: null }, luecke: null };
  return q.zustand === "nicht" || q.zustand === "laedt" ? { m: { ...m, ist: null, abstand: null, abstandStunden: null, nichtGelesen: grundVon(q) }, luecke: null } : { m, luecke: grundVon(q) };
}

/**
 * Les 15 boucles. eingabe : { stand, ziele:{ [profil]: profilZieleVoll }, regelkreise: PROFIL_REGELKREISE, hebel: HEBEL, katalog:Map, autonomie:Map }
 * → { kreise:[15], gelesen:n, summe:{ verlust, rest, gruende, stimmt } | null, engpass }
 */
export function profilKreise({ stand = null, ziele = {}, regelkreise = {}, hebel = {}, katalog = null, autonomie = null, schirm = null, faelle = {} } = {}) {
  const engpass = engpassVon(stand);
  const roh = PROFILE.map((p) => {
    const e = standProfil(stand, p), haelt = haeltVon(p), { m, luecke } = messungVon({ stand, e, haelt, schirm, profil: p }), gelesen = gelesenM(m), einheit = (m && m.einheit) || "h", befunde = schirm ? schirm.faellig(p) : [];
    const eigene = einheit !== "h", roh1 = gelesen ? (eigene ? m.abstand : m.abstandStunden) : null, abstand = istZahl(roh1) ? roh1 : null;
    const da = gelesenM(e && e.messung), v0 = verlustVon(stand, p), verlust = v0 === 0 && !da ? null : v0;   // 0 sans mesure lue = « nicht gelesen », jamais un faux 0
    const anteil = e && istZahl(e.gewicht) && !(e.gewicht === 0 && !da) ? e.gewicht : null;
    const g = gelesen && e ? liste(stand.glieder).find((x) => (liste1(e.glieder).includes(x.nr) || (!liste1(e.glieder).length && !e.bedingung)) && x.messung && x.messung.ist === m.ist && x.messung.soll === m.soll) : null;
    const regelnVon = new Map(liste(regelkreise[p] && regelkreise[p].ziele).map((z) => [z.id, z.regeln || []]));
    const zl = zieleVon(regelkreise[p], ziele[p] || (e && liste(e.ziele).length ? e : null)).map((z) => zielPruefen(z, regelnVon.get(z.id) || [], { schirm, stand, faelle: faelle[p] }));
    const abw = zl.some((z) => z.stand === "abweichung"), bremst = !!engpass && haelt.some((h) => h.key === engpass);
    const zieleOk = zl.length > 0 && zl.every((z) => z.stand === "erreicht");
    // jamais vert quand un objet de son domaine bloque : un constat à l'écran, un cas compté, des heures perdues chez lui
    const schlecht = abw || (abstand != null && abstand > 0) || befunde.length > 0 || (verlust != null && verlust > 0) || (e && istZahl(e.faelle) && e.faelle > 0);
    // 0 Fälle dans la liste de celui qui regarde ne prouve rien pour une condition : « im Ziel » seulement si ses objectifs sont tous mesurés et atteints
    const nurFaelle = haelt.length > 0 && haelt.every((h) => h.art === "bedingung"), zieleDa = !!ziele[p] || !!(e && liste(e.ziele).length);
    const halb = abstand != null && ((!zieleOk && (nurFaelle || zieleDa)) || !!luecke);
    const zustand = schlecht ? (bremst ? "rot" : "orange") : halb ? "teils" : abstand != null || (zieleOk && !haelt.length) ? "gruen" : "nicht_gelesen";
    return {
      profil: p, name: nameVon(p), rolle: txt(regelkreise[p] && regelkreise[p].rolle) || null, haelt, haeltText: haelt.length ? haelt.map((h) => h.label).join(" · ") : OHNE_GLIED[p],
      soll: { wert: gelesen && istZahl(m.soll) ? m.soll : null, text: !gelesen ? NICHT_GELESEN : m.soll == null ? "nicht festgelegt" : inEinheit(m.soll, einheit), herkunft: (m && m.sollHerkunft && m.sollHerkunft.text) || null }, einheit,
      ist: { wert: gelesen ? m.ist : null, text: gelesen ? inEinheit(m.ist, einheit) : NICHT_GELESEN, quelle: (m && m.istQuelle) || null, zeit: (m && m.istZeit) || null, geschaetzt: !!(m && m.geschaetzt), nichtGelesen: gelesen ? null : (m && m.nichtGelesen) || "Stand dieses Profils" },
      abstand, abstandText: abstand == null ? NICHT_GELESEN : abstand > 0 ? `${inEinheit(abstand, einheit)} ${einheit === "h" && (haelt.some((h) => h.art === "glied") || (istZahl(m.soll) && m.ist < m.soll)) ? "fehlen" : "über dem Soll"}` : istZahl(m.soll) && einheit === "h" && m.ist < m.soll && !nurFaelle ? `${stdText(R1(m.soll - m.ist))} noch unterwegs` : "im Soll",
      befunde, luecke, weichen: null,
      gemessenBei: g && (e.glieder.length !== 1) ? g.label : null,   // un profil de plusieurs maillons (ou la Leitung) : lequel ces heures mesurent
      unterwegs: g && istZahl(g.offenStunden) && g.offenStunden > 0 ? g.offenStunden : null,
      zieleText: zl.length ? `${zl.filter((z) => z.stand === "erreicht").length} von ${zl.length} Zielen erreicht` : null,
      faelle: e && istZahl(e.faelle) ? e.faelle : null, totzeit: (e && e.totzeit) || null, verlust, verlustText: verlust == null ? NICHT_GELESEN : verlust > 0 ? `${stdText(verlust)} verloren` : "keine Stunde verloren",
      gewicht: { anteil, text: p === "chefin" && !anteil ? "Regelt das Ganze" : anteil == null ? NICHT_GELESEN : anteil > 0 ? `${zahlText(R1(anteil * 100))} % der verlorenen Stunden` : "verliert keine Stunde" },
      ziele: zl, bremst, zustand, zustandText: ZUSTAND_WORT[zustand],
      module: IST_MODULE[p].map((id) => MODULE.find((x) => x.id === id)).map((x) => ({ id: x.id, label: x.label, ansicht: x.ansicht })),
      hebel: liste(hebel[p]).map((h) => { const z = katalog && h.katalog ? katalog.get(h.katalog) : null;
        return { text: h.text, zeile: h.katalog || null, imKatalog: katalog ? !!z : null, stufe: z ? stufeVon(z, autonomie) : { stufe: null, text: NICHT_GELESEN } }; }),
    };
  });
  // la Geschäftsführung tient tous les cercles : elle n'est pas « im Ziel » tant qu'un autre dévie
  const chef = roh.find((k) => k.profil === "chefin"), n = roh.filter((k) => k !== chef && (k.zustand === "orange" || k.zustand === "rot")).length;
  if (n) { chef.weichen = n; if (chef.zustand === "gruen" || chef.zustand === "teils") Object.assign(chef, { zustand: "orange", zustandText: ZUSTAND_WORT.orange }); }
  const o = stand && stand.summe && istZahl(stand.summe.verlust) ? stand.summe.organisation : null;
  return { kreise: roh, gelesen: roh.filter((k) => !k.ist.nichtGelesen).length, engpass,
    summe: o ? { verlust: stand.summe.verlust, rest: istZahl(o.rest) ? o.rest : null, gruende: liste(o.gruende), stimmt: stand.summe.stimmt === true } : null };
}
/** Le goulot de l'état commun : sa clé. */
export const engpassVon = (stand) => (stand && stand.engpass && stand.engpass.key) || null;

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
    if (n) offen.push(n === MAX_AKTIONEN && !istZahl(arbeit.faelle) ? "3 oder mehr Fälle sind offen." : `${n} ${n === 1 ? "Fall ist" : "Fälle sind"} offen.`);   // l'état commun en garde trois au plus
    if (liste(arbeit.stumm).length) offen.push(`${arbeit.stumm.length} ${arbeit.stumm.length === 1 ? "Quelle ist" : "Quellen sind"} nicht gelesen.`);
  }
  const nicht = k.ziele.filter((z) => z.stand === "nicht_gemessen" || z.stand === "nicht_messbar").length, abw = k.ziele.filter((z) => z.stand === "abweichung").length;
  if (!k.ziele.length) offen.push("Die Ziele sind nicht gelesen.");
  const still = k.ziele.filter((z) => z.stand === "still").length;
  if (still) offen.push(`${still} ${still === 1 ? "Ziel ist" : "Ziele sind"} noch nicht geprüft.`);
  if (abw) offen.push(`${abw} ${abw === 1 ? "Ziel ist" : "Ziele sind"} nicht erreicht.`);
  if (nicht) offen.push(`${nicht} ${nicht === 1 ? "Ziel ist" : "Ziele sind"} nicht gemessen.`);
  if (k.faelle > 0 && !offen.some((x) => x.endsWith(" offen."))) offen.push(`${k.faelle} ${k.faelle === 1 ? "Fall ist" : "Fälle sind"} offen.`);
  if (k.abstand != null && k.abstand > 0) offen.push(`Der Stand liegt neben dem Soll: ${k.abstandText}`);
  if (k.verlust > 0) offen.push(`Hier gehen Stunden verloren: ${stdText(k.verlust)}`);
  if (k.haelt.length && k.ist.nichtGelesen) offen.push("Der Stand der Stunden ist nicht gelesen.");   // sans maillon ni condition : les objectifs suffisent
  if (da && arbeit.alleWahr === false && !offen.length) offen.push("Noch ist nicht alles gemessen.");
  const l = last && last[profil];
  return { profil, name: k.name, kreis: k, aktionen: da ? dreiAktionen(arbeit.aktionen) : null, last: l || null,
    uebernimmt: l ? l.von.map((p) => ({ profil: p, name: nameVon(p), zeilen: last[p].abgegeben })) : [],
    erledigt: { wahr: offen.length === 0, satz: offen.length === 0 ? "Alles erledigt" : "Noch nicht alles erledigt", offen } };
}
