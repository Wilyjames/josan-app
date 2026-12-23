// ============================================================
//  PLANSPIEL 1222 · K12 ville-modi · mein.js — « Mein digitaler Zwilling » du bureau (concept 10.4), dans « Mein Platz » de la ville.
//  Aucune règle ici : le rôle, la suppléance, les actions et « Im Blick » viennent de v2/ansicht/mz/modell.js ; les trois en tête
//  et le Tagesziel de v2/audit104/erster.js ; les alertes obligatoires de v2/audit104/pflichtAlarm.js. La part de la personne est
//  celle que la ville a déjà lue (app._q.meinZwilling) ; les verdicts passent par la porte filtrée (anschluss/lageTor.js).
//  Seule lecture en plus : les objectifs du jour, par la porte de l'écran d'aujourd'hui (tagesbericht/zieleQuelle.js).
// ============================================================
import { modiNetzAn } from "./tor.js";
import { KNOTEN, NICHT_GELESEN, stdText } from "./modell.js";

const liste = (x) => (Array.isArray(x) ? x : []);
/** Où l'action se règle dans la ville : la porte de la confirmation, sinon le bâtiment du profil qui agit. */
export const ortDer = (a) => (a.verb === "Besetzung bestätigen" || a.verb === "Bestätigung nachfassen" ? KNOTEN["Bestätigungen"].ort : `prof.${a.profil}`);

/** Le service de la ville qui porte ce cas : même Baustelle, même début. */
export const dienstZu = (a, dienste) => liste(dienste).find((d) => d.baustelle === a.baustelle && d.beginn != null && d.beginn === a.frist) || null;
/** « 16 Std. betroffen, weitere Bedingung offen » : les heures en jeu, jamais un gain annoncé. */
export function betroffen(d) {
  if (!d || d.stunden == null || d.stufe === "bereit") return null;
  return `${stdText(d.stunden)} betroffen${d.offen.length > 1 ? ", weitere Bedingung offen" : d.ungeprueft.length ? ", weitere Bedingung nicht geprüft" : ""}`;
}

/** AU-5.15 : l'urgence critique, puis les heures en jeu, puis l'échéance (l'ordre reçu). */
const nachWert = (l) => { const std = (x) => (x.dienst && x.gewinn ? x.dienst.stunden || 0 : 0), rang = (x) => (x.art === "alarm" && x.dringend ? 2 : x.dringend ? 1 : 0); return l.map((x, i) => [x, i]).sort(([a, i], [b, j]) => rang(b) - rang(a) || std(b) - std(a) || i - j).map(([x]) => x); };
/**
 * Le bloc « Mein Platz ». `mz` : mzModell ; `schirm` : ersterSchirm (+ alertes) ; `ziel` : tagesziel ; `daten` : la part de la personne.
 * Les actions gardent leur ordre ; la liste entière reste consultable ; un zéro dit son périmètre ; une lecture incomplète n'est jamais un zéro.
 */
export function platzBild({ mz, schirm, ziel, daten = null, dienste = [], profil }) {
  const v2 = new Map([...liste(mz.prioritaer), ...liste(mz.weitere)].map((a) => [`v2:${a.key}`, a]));
  const mit = (x) => { const a = v2.get(x.key) || null, d = a ? dienstZu(a, dienste) : null;
    return { key: x.key, titel: a ? `${a.verb} · ${a.baustelle}` : x.titel, was: a ? a.was : null, frist: x.fristText, rest: a ? a.restText : null, ergebnis: x.ergebnis, dringend: !!x.dringend,
      verb: x.verb, fuer: x.funktion && a ? x.funktion : null, fall: a, bau: d ? d.bau : null, dienst: d, gewinn: betroffen(d), unsicher: a ? a.unsicher : null, ort: a ? ortDer(a) : `prof.${profil}`, art: x.art }; };
  // trois actions au plus ; seule une alerte obligatoire urgente passe outre (10.4). Le reste, urgent compris, suit dans « Alle anzeigen »
  const alleKopf = schirm.prioritaer.map(mit), kopf = modiNetzAn() ? nachWert(alleKopf) : alleKopf, oben = kopf.filter((x, i) => i < 3 || (x.art === "alarm" && x.dringend)), schon = new Set(kopf.map((x) => x.key));
  const rest = [...kopf.filter((x) => !oben.includes(x)), ...[...v2.entries()].filter(([k]) => !schon.has(k)).map(([key, a]) => mit({ key, fristText: a.fristText, ergebnis: a.ergebnis, dringend: a.dringend, verb: a.verb, funktion: a.fuer, art: "v2" }))];
  const fremd = Math.max(0, schirm.eigene - oben.length - rest.length);
  const gelesen = !!daten && !daten.fehler, offen = !schirm.vollstaendig || !!mz.unvollstaendig || schirm.pflichtGelesen === false;
  return {
    rolle: mz.profile.map((p) => p.name).join(" · ") || NICHT_GELESEN,
    ziel: ziel.text, ziele: ziel.ziele,
    vertretung: { gelesen, da: mz.vertretungen.map((v) => ({ key: v.key, funktion: v.funktion, dauer: v.dauer, fuer: v.titular || null, umfang: v.umfang, rueckgabe: v.rueckgabe ? v.rueckgabe.text : null, ort: v.profil ? `prof.${v.profil}` : null })), mich: !!mz.michVertreten },
    satz: schirm.eigene ? schirm.satz : offen ? "Noch nicht vollständig geprüft" : "Keine eigene Aufgabe offen",
    oben, rest, fremd, restDringend: rest.filter((x) => x.dringend).length,
    leer: schirm.eigene || offen || !mz.leer ? null : mz.leer.umfang,
    unvollstaendig: offen ? [mz.unvollstaendig ? mz.unvollstaendig.grund : null, schirm.unvollstaendigText, schirm.pflichtGelesen === false ? schirm.pflichtText : null].filter(Boolean).filter((t, i, l) => l.indexOf(t) === i) : null,
    blick: mz.imBlick.map((b) => ({ key: b.key, baustelle: b.baustelle, tag: b.tag, was: b.was, wer: b.wer })),
  };
}

const MODULE = () => Promise.all([import("../../../../v2/ansicht/mz/modell.js"), import("../../../../v2/audit104/erster.js"), import("../../../../v2/audit104/pflichtAlarm.js"), import("../../../../v2/audit104/suite.js"),
  import("../../../../v2/anschluss/lageTor.js"), import("../../../../v2/anschluss/sicht.js"), import("../../../../v2/anschluss/heuteDatiert.js"), import("../../../../v2/anschluss/appStand.js"), import("../../../../tagesbericht/zieleQuelle.js")]);
/** Tout ce que `platzBild` demande ; une source qui manque reste « nicht gelesen ». */
export async function meinLesen({ profil, heute, jetzt, daten }, { module = MODULE } = {}) {
  const [M, E, P, U, L, S, H, A, Q] = await module();
  const ziele = await Q.zieleQuelleLesen(profil).catch(() => ({ leseFehler: true }));
  const stand = A.appStand(), leser = S.aktuellerLeser();
  let w; try { w = stand ? H.heuteVerdikte(stand, heute, leser, (s) => (L.v2LageFuerLeser(s, { heute, leser }) || {}).verdikte || [], { am: A.appStandZeiten().weeks }) : null; } catch (e) { console.error(e); w = null; }
  const mz = M.mzModell({ profile: [profil], verdikte: w ? w.daten : [], jetzt, vertretung: daten && daten.vertretung, heute, echt: true, grund: w ? w.grund : null, gelesen: !!w });
  const schirm = P.pflichtEinordnen(E.ersterSchirm({ mz: U.mitFristTag(mz), daten, heute }), P.pflichtAlarme(daten, heute));
  return { mz, schirm, daten, ziel: E.tagesziel({ ziele: ziele && ziele.ziele, drole: profil, heute, leseFehler: !!(ziele && ziele.leseFehler) }) };
}
