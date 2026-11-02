// ============================================================
//  LOT G · 02.10.2026 — LE MATIN, PROFIL PAR PROFIL (concept v4 §6 ;
//  clause 340).
//
//  CE QUE CE FICHIER EST. Une TABLE : pour chacun des seize postes, ce que
//  l'assistant lit le matin, et la RÈGLE de la file unique qui le lui donne.
//  Il ne lit aucune source lui-même et n'en invente aucune : il range ce que
//  `entscheidungenFuer` rend déjà pour ce profil, exactement comme l'Übersicht
//  du Qualitätsmanagement range la même file dans les six espaces du §8.
//
//  CE QU'IL NE FAIT PAS, ET C'EST LE CŒUR DU LOT. Le concept §6 promet un
//  matin à chaque profil. Toutes ces promesses n'ont pas de source lisible
//  aujourd'hui. Une lecture sans règle est donc DÉCLARÉE sans source, avec le
//  mot de ce qui lui manque, et l'écran écrit « nicht gemessen » : un chiffre
//  inventé pour tenir une promesse serait pire que la promesse non tenue.
//  `morgenOhneQuelle()` rend cette dette, profil par profil, pour qu'elle se
//  lise sans ouvrir un écran.
//
//  TROIS ÉTATS, comme partout : `null` = le monde n'a pas été lu, `[]` = lu et
//  rien à dire, une liste = lu. Et par lecture : `gemessen: false` quand
//  TOUTES ses règles se taisent.
// ============================================================
import { entscheidungenFuer } from "../entscheidungen.js";
import { istProfil } from "../roles.js";

const txt = (v) => String(v == null ? "" : v).trim();

/**
 *  LE MATIN DE CHAQUE POSTE, mot pour mot celui du §6 du concept.
 *
 *  `liest` : les règles de la file unique qui portent cette lecture. Vide =
 *  aucune source aujourd'hui, et `fehlt` dit alors ce qu'il faudrait.
 */
export const MORGEN_JE_PROFIL = Object.freeze({
  mitarbeiter: [
    { wort: "Deine Schicht und was davor noch offen ist", liest: ["einweisung_fehlt", "schicht_unbestaetigt", "material_nicht_bereit", "unterkunft_fehlt"] },
    { wort: "Was noch zu unterschreiben ist", liest: ["ln_unterschrift_fehlt", "ln_fehlt"] },
    { wort: "Dein Treffpunkt", liest: [], fehlt: "Der Treffpunkt steht in der Schicht, aber keine Regel der Warteschlange meldet ihn: er fehlt oder er ist gesetzt, und das ist kein Fakt der Datei." },
  ],
  einsatzleiter: [
    { wort: "Nicht bestätigte Schichten", liest: ["schicht_unbestaetigt"] },
    { wort: "Schichten auf Problem-Status", liest: ["schicht_problem"] },
    { wort: "Löcher im Plan", liest: [], fehlt: "Eine Regel « Schicht ohne Besetzung » gibt es nicht; der Plan kennt die Lücke, die Warteschlange nicht." },
    { wort: "Zu kurze Ruhezeiten", liest: [], fehlt: "Die Ruhezeit wird beim Einplanen geprüft (arbzg.js), sie erzeugt aber keinen Fakt der Warteschlange." },
  ],
  teamleiter: [
    { wort: "Entscheidungen, die auf dich warten", liest: ["schicht_problem", "kontrolle_offen", "bericht_kritisch", "aufgabe_blockiert"] },
    { wort: "Abwesenheiten, die ungeklärt sind", liest: ["abwesenheit_offen"] },
    { wort: "Offene Durchführung", liest: [], fehlt: "Die Durchführung hat keinen Fakt in der Warteschlange: der Befund lebt im Zeitbefund, nicht in einer Regel." },
  ],
  chefin: [
    { wort: "Was zu entscheiden ist", liest: ["bericht_kritisch", "nk_wirksamkeit_offen", "nk_frist_ueberschritten", "ln_abgelehnt"] },
    { wort: "Das Haus in fünf Zahlen", liest: [], fehlt: "Die fünf Zahlen des Hauses kommen aus der Statistik (wirtschaft.js), nicht aus der Warteschlange: sie sind kein Fakt, sondern eine Rechnung." },
  ],
  lohn: [
    // 02.10.2026 · SMART v1 §5 : l écart réel avant le décompte, puis le décompte non vu.
    { wort: "Ist-Stunden, die vom Plan abweichen", liest: ["lohn_ist_abweichung"] },
    { wort: "Abgerechnete Stunden, die niemand angesehen hat", liest: ["lohn_abrechnung_ungesehen"] },
    { wort: "Fertige Monate und offene Ist-Stunden", liest: [], fehlt: "Der Monatsabschluss kennt seinen Stand (abschluss.js), aber keine Regel der Warteschlange meldet « Monat bereit »." },
  ],
  verwaltung: [
    { wort: "Nachweise, die vor einer Schicht ablaufen", liest: ["nachweis_laeuft_ab"] },
    { wort: "Nicht planbare Mitarbeiter", liest: ["ma_nicht_planbar"] },
    { wort: "Pflichten, die vor dem Einsatz nicht gedeckt sind", liest: ["pflicht_vor_einsatz"] },
    { wort: "Auffällige Dokumente", liest: ["dokument_auffaelligkeit"] },
  ],
  lnb: [
    { wort: "Fehlende Leistungsnachweise", liest: ["ln_fehlt"] },
    { wort: "Abgelehnte und zurückgelaufene Nachweise", liest: ["ln_abgelehnt", "ln_ruecklauf_zu_pruefen", "ln_korrektur_angefordert"] },
    { wort: "Scans ohne Zuordnung", liest: ["ln_scan_ohne_zuordnung", "ln_zuordnung_abweichung", "ln_freigabe_ohne_empfaenger"] },
  ],
  qm: [
    { wort: "Offene Abweichungen", liest: ["nk_wirksamkeit_offen", "nk_frist_ueberschritten"] },
    { wort: "Kontrollen, die zu vervollständigen sind", liest: ["kontrolle_offen"] },
    { wort: "Qualifikationen, die vor einer Schicht fehlen", liest: ["ma_nicht_planbar", "nachweis_laeuft_ab", "pflicht_vor_einsatz"] },
  ],
  material: [
    { wort: "Material, das für eine Schicht nicht bereit ist", liest: ["material_nicht_bereit"] },
    { wort: "Was heute hinausgeht und was überfällig zurückkommt", liest: [], fehlt: "Ausgabe und Rücklauf leben im Materialmodul; keine Regel der Warteschlange meldet sie." },
  ],
  kraftstoff: [
    { wort: "Offene Kraftstoff-Anfragen", liest: ["kraftstoff_offen"] },
    { wort: "Fehlende Tankbelege", liest: ["beleg_fehlt"] },
    { wort: "Offene Salden", liest: [], fehlt: "Der Saldo wird gerechnet (kraftstoff/logic.js), er ist kein Fakt der Warteschlange." },
  ],
  unterkunft: [
    { wort: "Schichten ohne gebuchte Unterkunft", liest: ["unterkunft_fehlt"] },
    { wort: "Freie Häuser", liest: [], fehlt: "Die freien Betten stehen im Unterkunftsmodul; keine Regel meldet sie." },
  ],
  fuhrpark: [
    { wort: "Nichts aus der Warteschlange", liest: [], fehlt: "Freie Fahrzeuge, fehlende Protokolle und ablaufende Führerscheine haben keine Regel: der Fuhrpark meldet sie an seinen eigenen Schirmen." },
  ],
  fahrgemeinschaft: [
    // 02.10.2026 · SMART v1 §5 : la ligne du compas de ce profil a sa règle.
    { wort: "Fahrgemeinschaften nach Planänderung", liest: ["fahrt_nach_planaenderung"] },
    { wort: "Abfahrten von morgen und Personen ohne Platz", liest: [], fehlt: "Abfahrten von morgen und Personen ohne Platz leben im Fahrgemeinschaftsmodul; keine Regel meldet sie." },
  ],
  statistiker: [
    { wort: "Nichts aus der Warteschlange", liest: [], fehlt: "Nicht zugeordnete Kosten und Plan-gegen-Ist sind Rechnungen der Statistik, keine Fakten." },
  ],
  projektmanager: [
    { wort: "Nichts aus der Warteschlange", liest: [], fehlt: "Soll gegen Ist und fällige Nachträge leben im Projektmodul; keine Regel meldet sie." },
  ],
  master: [
    { wort: "Was im ganzen Haus offen ist", liest: ["schicht_problem", "bericht_kritisch", "nk_frist_ueberschritten", "ln_fehlt", "ma_nicht_planbar"] },
    { wort: "Die Gesundheit des Systems", liest: [], fehlt: "System-Health hat seinen eigenen Schirm; keine Regel der Warteschlange trägt seinen Befund." },
  ],
});

/** Les postes dont le matin est entièrement servi par la file. */
export const MORGEN_PROFILE = Object.freeze(Object.keys(MORGEN_JE_PROFIL));

/**
 *  LA DETTE, CALCULÉE ET NON RECOPIÉE : les lectures qu'aucune règle ne sert,
 *  profil par profil, avec le mot de ce qui leur manque. Elle se lit sans
 *  ouvrir un écran, et elle rétrécit toute seule le jour où une règle naît.
 */
export function morgenOhneQuelle() {
  const aus = [];
  for (const [profil, lesungen] of Object.entries(MORGEN_JE_PROFIL)) {
    const ohne = lesungen.filter((l) => !l.liest || !l.liest.length);
    if (!ohne.length) continue;
    aus.push({
      profil,
      ganz: ohne.length === lesungen.length,
      lesungen: ohne.map((l) => ({ wort: l.wort, fehlt: txt(l.fehlt) || null })),
    });
  }
  return aus;
}

/**
 *  LE MATIN DE CE PROFIL, à partir du monde que l'hôte tient déjà.
 *
 *  @returns `null` si le profil est inconnu ou si le monde n'a pas été lu.
 *    Sinon `{ profil, lesungen: [{ wort, gemessen, zahl, fakten, fehlt }],
 *             offen, stumm }` — `gemessen: false` quand toutes les règles de
 *    la lecture se taisent, et `zahl: null` avec elle : un inconnu ne vaut
 *    jamais zéro.
 */
export function morgenLage(profil, welt) {
  const p = txt(profil);
  if (!istProfil(p) && p !== "mitarbeiter") return null;
  if (!welt || typeof welt !== "object") return null;
  const lesungen0 = MORGEN_JE_PROFIL[p];
  if (!lesungen0) return null;

  // UNE SEULE LECTURE DE LA FILE, et c'est celle de la maison. Le Mitarbeiter
  // n'est pas un profil de la matrice : sa file est vide, et ses lectures se
  // disent alors « non mesurées », ce qui est exact — son matin vient de sa
  // Mappe, pas de la file.
  const alle = istProfil(p) ? entscheidungenFuer(p, welt) : [];
  const parRegel = new Map();
  for (const e of alle) {
    if (!e || !e.regel) continue;
    if (!parRegel.has(e.regel)) parRegel.set(e.regel, []);
    parRegel.get(e.regel).push(e);
  }

  const lesungen = lesungen0.map((l) => {
    const regeln = Array.isArray(l.liest) ? l.liest : [];
    if (!regeln.length) {
      return { wort: l.wort, gemessen: false, zahl: null, fakten: [], fehlt: txt(l.fehlt) || null, ohneQuelle: true };
    }
    const fakten = regeln.flatMap((r) => parRegel.get(r) || []);
    const gemessene = fakten.filter((e) => !e.nichtGemessen);
    const gelesen = fakten.some((e) => !e.nichtGemessen) || !fakten.length;
    // AUCUN FAIT DU TOUT veut dire que la file n'a rien rendu pour ces
    // règles : ni ouvert, ni muet. C'est « lu et vide », donc zéro — et c'est
    // un vrai zéro, le seul que ce fichier écrive.
    return {
      wort: l.wort,
      gemessen: gelesen,
      zahl: gelesen ? gemessene.length : null,
      fakten: gemessene,
      fehlt: null,
      ohneQuelle: false,
    };
  });

  return {
    profil: p,
    lesungen,
    offen: lesungen.reduce((n, l) => n + (l.zahl || 0), 0),
    stumm: lesungen.filter((l) => !l.gemessen).length,
  };
}
