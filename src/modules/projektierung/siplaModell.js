// ============================================================
//  PROJEKTIERUNG · DES LIGNES → UN SIPLA (calcul pur)
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, section 6.
//  Entrée : les pages rendues par siplaLesen.js (lignes, morceaux, cases
//  « [X] » / « [ ] »). Sortie : ce que la Projektierung doit savoir.
//
//  Ce que la lecture des plans réels a imposé :
//    · il peut y avoir DEUX Abschnitt 1 ;
//    · les voies se comptent dans l'ordre d'apparition (le titre « 2.2.1 »
//      manque quand il n'y a qu'une voie voisine) ;
//    · un bloc de voie peut enjamber un saut de page : les en-têtes et pieds
//      de page sont donc ôtés AVANT de découper ;
//    · les colonnes de 2.8, 2.9 et 3.1 ne sont pas dans le même ordre : on
//      lit l'en-tête de colonne (« Nachbargleis 2 »), jamais la position ;
//    · von km peut être supérieur à bis km, et suivi d'un texte libre ;
//    · un champ attendu en nombre peut porter du texte (« 2 Ma / 1 Trupp »,
//      « gesperrt ») : le texte est gardé, le nombre reste `null`.
//
//  Rien n'est deviné : ce qui manque vaut `null` et s'ajoute aux `hinweise`.
//
//  17.11.2026 · LECTURE ÉLARGIE (`wahl.erweitert`, clé `projektierung:lesung_erweitert`).
//  Sans elle, le modèle est celui d'avant, octet pour octet. Avec elle :
//    · le tableau 2.9 se lit en entier (Gleisabstand, seitlicher Gleisbereich,
//      Arbeitsbreite, Lü, Ablegen, Sicherheitsraum), et la suite d'une cellule
//      « 1,50 m in Richtung / Nachbargleis 1 » n'est plus prise pour un en-tête ;
//    · « [ ] mit / [X] ohne Reduzierung » de la Feste Absperrung ;
//    · le numéro de chaque Abschnitt 1 (en-tête de page) et le Betra-Antrag de 1.4 ;
//    · un km vide est « fehlt », plus « unsicher » ; le critère d'exclusion est
//      lu en entier ; « Anlagen » de l'Abschnitt 3 s'arrête avant la signature ;
//    · un Hinweis quand la durée de 1.4 dépasse « Außer Kraft ab ».
// ============================================================
import { KASTEN_AN } from "./siplaLesen.js";
import { kmLesen, kmWerte, pegelLesen, raeumzeitLesen } from "./leseWerte.js";
import { abschnitt1Weitere, formularWeitere } from "./siplaWeitere.js";

const AN = KASTEN_AN.replace(/[[\]]/g, "\\$&");
const an = (muster) => new RegExp(`${AN} ${muster}`);

/** « 1.234,50 » ou « 15,00 » → nombre ; sinon null. */
export function zahl(wert) {
  if (wert == null) return null;
  const t = String(wert).trim().replace(/\.(?=\d{3}\b)/g, "").replace(",", ".");
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

/** Morceaux voisins → cellules (deux morceaux à plus de 25 points se séparent). */
export function zellen(zeile) {
  const aus = [];
  for (const t of zeile.teile || []) {
    const letzte = aus[aus.length - 1];
    if (letzte && t.x0 - letzte.x1 <= 25) {
      letzte.text += (t.x0 - letzte.x1 > 0.8 ? " " : "") + t.text;
      letzte.x1 = Math.max(letzte.x1, t.x1);
    } else aus.push({ x0: t.x0, x1: t.x1, text: t.text });
  }
  return aus;
}

const KOPF_FUSS = [/^Eingangsdatum:/, /^Sicherungsplan Nr\. \S+.*zu Betra Nr\./, /^Seite \d+\b/, /^Fachautor:/, /^132\.0118V10 Sicherungsplan/, /^Gültig ab: \d\d\.\d\d\.\d{4}$/];

function kopfLesen(seiten, { erweitert = false } = {}) {
  const kopf = { nummer: null, betra: null, inKraft: null, ausserKraft: null, eingang: null, ausgabe: null };
  const erste = seiten[0] ? seiten[0].zeilen.map((z) => z.text) : [];
  for (const t of erste) {
    let m = t.match(/^Sicherungsplan Nr\.\s*(\S+)\s*(?:\|\s*)?zu Betra Nr\.\s*(.*)$/);
    // Lecture élargie (19.11.2026) : un numéro de plan porte des chiffres ; « Sicherungsplan Nr.  |  zu Betra Nr. »
    // (le document de prolongation 132.0118V18, numéro à la ligne suivante) n'en donne pas : le séparateur « | » n'est pas un numéro.
    if (m && erweitert && !/\d/.test(m[1])) m = null;
    if (m) { kopf.nummer = m[1]; kopf.betra = m[2].trim() || null; }
    m = t.match(/^In Kraft ab\s*(\d\d\.\d\d\.\d{4}).*?(\d\d:\d\d)/);
    if (m) kopf.inKraft = { datum: m[1], uhrzeit: m[2] };
    m = t.match(/^Außer Kraft ab\s*(\d\d\.\d\d\.\d{4}).*?(\d\d:\d\d)/);
    if (m) kopf.ausserKraft = { datum: m[1], uhrzeit: m[2] };
    m = t.match(/^Eingangsdatum:\s*(\d\d\.\d\d\.\d{4})/);
    if (m) kopf.eingang = m[1];
    if (/Version 2\.0/.test(t)) kopf.ausgabe = "2.0";
    else if (!kopf.ausgabe && /Gültig ab: 16\.01\.2023/.test(t)) kopf.ausgabe = "2023";
  }
  // Le document de prolongation (132.0118V18) : il n'est pas un Sicherungsplan ; il dit lequel il prolonge et jusqu'à quand.
  if (erweitert && erste.some((t) => /^Dokument zur Verlängerung der Gültigkeitsdauer/i.test(t))) {
    const nr = erste.map((t) => /^([A-Z]{2,3}\d{0,2}-\d{2}-\d{4,6})(\(\d+\))?$/.exec(t.trim())).find(Boolean);
    const neu = erste.map((t) => /^Neu Außer Kraft ab\s*(\d\d\.\d\d\.\d{4})(?:.*?(\d\d:\d\d))?/.exec(t)).find(Boolean);
    kopf.nummer = null;
    kopf.verlaengerung = { plan: nr ? nr[1] : null, dokument: nr ? nr[0] : null, ausserKraft: neu ? { datum: neu[1], uhrzeit: neu[2] || null } : null };
  }
  return kopf;
}

/**
 * Les numéros d'Abschnitt 1 de l'en-tête de page (« Abschnitt 1 Nr.: AAA; BBB »).
 * Les pages d'un Abschnitt 1 ne portent que le sien ; les suivantes les portent
 * tous, parfois coupés au bord : un morceau qui n'est que le début d'un autre
 * numéro est écarté.
 * @returns {{alle:string[], jeSeite:Object<number,string[]>}}
 */
export function abschnitt1Nummern(seiten) {
  const jeSeite = {};
  const roh = [];
  for (const s of seiten || []) {
    for (const z of s.zeilen || []) {
      const m = String(z.text || "").match(/(?:^|\|\s*)Abschnitt 1 Nr\.:\s*(.+)$/);
      if (!m) continue;
      const teile = m[1].split(";").map((x) => x.trim()).filter((x) => /^[A-Za-z0-9-]{4,}$/.test(x));
      jeSeite[s.nr] = teile;
      for (const x of teile) if (!roh.includes(x)) roh.push(x);
      break;
    }
  }
  const ganz = (x) => !roh.some((y) => y !== x && y.startsWith(x));
  for (const k of Object.keys(jeSeite)) jeSeite[k] = jeSeite[k].filter(ganz);
  return { alle: roh.filter(ganz), jeSeite };
}

/** Le texte après un libellé, prolongé par les lignes suivantes jusqu'à `ende`. */
function feld(zeilen, start, ende) {
  const i = zeilen.findIndex((z) => start.test(z.text));
  if (i < 0) return null;
  const teile = [zeilen[i].text.replace(start, "").replace(/^\s*\|\s*/, "").trim()];
  for (let k = i + 1; k < zeilen.length && !ende.test(zeilen[k].text); k += 1) teile.push(zeilen[k].text);
  return teile.filter(Boolean).join(" ").trim() || null;
}

/** Un nom lu (Betriebsstelle, voie) : la virgule de liste laissée en fin de nom tombe, rien d'autre. */
const ohneSchlusskomma = (text) => (text == null ? text : text.replace(/\s*,\s*$/, "") || null);

// (le reste du formulaire — 1.1, 1.5.1, 1.9, 2.4 à 2.7, 3.3, 3.7, 5.3 — se lit dans siplaWeitere.js, sous la même clé)
/** Numéro de Sicherungsplan du SiPla-Workflow (la même forme que wochenplan.js) : AB1-26-00001. */
const PLAN_NUMMER = /(?:^|[^A-Za-z0-9])([A-Za-z]{2}\d)-(\d{2})-(\d{5})(?!\d)/g;   // HF-IOS 30.11 : sans lookbehind (iOS < 16.4), mêmes groupes
export const planNummernIn = (text) => [...new Set([...String(text || "").matchAll(PLAN_NUMMER)].map((m) => `${m[1].toUpperCase()}-${m[2]}-${m[3]}`))];

/**
 * 1.7 « Weitere Angaben » : ce que le plan écrit sous le libellé imprimé, sans le libellé.
 * C'est là qu'un plan « Auf- und Abbau Feste Absperrung » cite le plan des travaux qu'il sert.
 */
export function weitereAngabenLesen(zeilen) {
  const roh = feld(zeilen, /^1\.7 Weitere Angaben/, /^1\.8 /);
  if (!roh) return null;
  const text = roh.replace(/^.*?Auf- und Abrüsten von Maschinen\):\s*/, "").replace(/^\(z\. B\..*?\):\s*/, "").trim();
  return text || null;
}

function abschnitt1Lesen(zeilen, melden = () => {}) {
  const hat = (re) => zeilen.some((z) => re.test(z.text));
  const erstes = (re) => { for (const z of zeilen) { const m = z.text.match(re); if (m) return m; } return null; };
  const a = {
    arbeiten: feld(zeilen, /^1\.2 Art der Arbeiten/, /^1\.3 /),
    ort: hat(an("Bahnhof")) ? "bahnhof" : hat(an("Freie Strecke")) ? "freie_strecke" : null,
    nebenDemGleis: hat(an("Arbeiten neben dem Gleis")),
    betriebsstelle: ohneSchlusskomma(feld(zeilen, /^Betriebsstelle:/, /^Gleis/)),
    strecke: feld(zeilen, /^VzG-Strecken Nr\.:/, /^Gleis/),
    gleis: feld(zeilen, /^Gleis\(e\)\/Weiche\(n\)\/Signal\(e\) Nr\./, /^von km/)
      || feld(zeilen, /^Gleis \(v\.\/n\. Bf\.\) \/ Weiche \/ Signal/, /^von km/),
    kmVon: null, kmBis: null,
    art: null, laengeM: null, fortschrittMProStd: null, punkte: [],
    dauer: feld(zeilen, /^Maschinen\/Geräten innerhalb der Arbeitsstelle.*$/, /^1\.5 /),
    beschaeftigte: null, raeumzeitText: null, raeumzeitS: null, maschinen: [],
  };
  const km = erstes(/^von km:?\s*([\d.,+ ]*?)\s*\|?\s*bis km:?\s*([\d.,+ ]*)/);
  if (km) { a.kmVon = kmLesen(km[1]); a.kmBis = kmLesen(km[2]); }
  // Deux types cochés : la lecture garde le premier, et le dit.
  if ([an("feste Arbeitsstelle"), an("kontinuierlich wandernde"), an("punktuelle Arbeitsstelle")].filter(hat).length > 1) melden({ code: "arbeitsstelle_art_mehrere" });
  // Un texte qui n'est pas un nombre (« ca. 60 ») n'est pas un champ laissé vide : il est gardé et dit.
  const laenge = (re) => { const m = erstes(re); const t = m ? m[1].trim() : ""; if (t && zahl(t) == null) a.laengeText = t; return m ? zahl(t) : null; };
  if (hat(an("feste Arbeitsstelle"))) {
    a.art = "fest";
    a.laengeM = laenge(/Länge der Arbeitsstelle \(optional\):\s*(.*?)\s*m\b/);
  } else if (hat(an("kontinuierlich wandernde"))) {
    a.art = "wandernd";
    const f = erstes(/Arbeitsfortschritt:\s*([\d.,]+)\s*m pro Std/);
    a.fortschrittMProStd = f ? zahl(f[1]) : null;
    a.laengeM = laenge(/Länge des wandernden Arbeitsbereiches\s*(.*?)\s*m\b/);
  } else if (hat(an("punktuelle Arbeitsstelle"))) {
    a.art = "punktuell";
    for (const z of zeilen) {
      const m = z.text.match(/^(\d+[.,]\d+(?:\+\d+)?)\s*\|\s*([^|]*?)\s*(?:\|\s*([^|]*?)\s*)?(?:\|\s*(.*))?$/);
      if (!m || kmLesen(m[1]) == null) continue;
      // Un point dont la longueur ou la durée ne se lit pas reste un point : l'oublier raccourcirait la feuille.
      a.punkte.push({ km: kmLesen(m[1]), laengeM: zahl(m[2]), dauerMin: zahl(m[3]), weg: m[4] || null });
      if (zahl(m[2]) == null || zahl(m[3]) == null) melden({ code: "arbeitsort_unvollstaendig", km: kmLesen(m[1]) });
    }
    const laengen = [...new Set(a.punkte.map((p) => p.laengeM))];
    a.laengeM = laengen.length === 1 ? laengen[0] : null;
  }
  const b = erstes(/anwesende Beschäftigte:\s*(.*)$/);
  if (b) a.beschaeftigte = b[1].trim() || null;
  const r = erstes(/^Räumzeit \(Arbeitsgleis\):\s*(.*)$/);
  if (r) { a.raeumzeitText = r[1].trim() || null; const z = raeumzeitLesen(r[1]); a.raeumzeitS = z.s; if (z.unlesbar) melden({ code: "raeumzeit_nicht_lesbar", text: a.raeumzeitText }); }
  const kopf = zeilen.findIndex((z) => /^Anzahl\s*\|\s*Maschine\s*\|\s*Störschallpegel/.test(z.text));
  for (let k = kopf + 1; kopf >= 0 && k < zeilen.length; k += 1) {
    const t = String(zeilen[k].text || "");
    if (/^\d+\.\d/.test(t)) break;                       // « 1.6 … » : la rubrique suivante
    const m = t.match(/^(\d+)\s*x?\s+(.*?)\s*(?:\|\s*(.*))?$/i);
    // Une ligne sans nombre en tête : la suite du nom, ou la fin du tableau. Elle n'arrête pas la lecture des machines suivantes.
    if (!m || (m[3] === undefined && k !== kopf + 1 + a.maschinen.length)) continue;
    const pegel = pegelLesen(m[3]);
    a.maschinen.push({ anzahl: Number(m[1]), maschine: m[2], dbA: pegel.dbA });
    // Un Pegel absent ou écrit autrement : la machine compte quand même, et le doute se dit.
    if (!pegel.genau) melden({ code: "maschine_pegel_pruefen", maschine: m[2], dbA: pegel.dbA, text: m[3] || "" });
  }
  return a;
}

export { kmWerte };

/** « [ ] mit / [X] ohne Reduzierung des seitlichen Gleisbereichs » → true (mit), false (ohne), null (rien ou les deux), "unklar". */
export function faReduzierungLesen(zeilen) {
  for (const z of zeilen || []) {
    const m = String(z.text || "").match(/\[(X| |\?)\] mit \/ \[(X| |\?)\] ohne Reduzierung/);
    if (!m) continue;
    if (m[1] === "?" || m[2] === "?") return { wert: "unklar", seite: z.seite ?? null };
    if (m[1] === "X" && m[2] === " ") return { wert: true, seite: z.seite ?? null };
    if (m[1] === " " && m[2] === "X") return { wert: false, seite: z.seite ?? null };
    return { wert: m[1] === "X" ? "unklar" : null, seite: z.seite ?? null };
  }
  return null;
}

/** [motif, le mot du Vordruck] des cases d'une voie qui pilotent un calcul, hors du numéro de la mesure. */
const UNTER_KASTEN = Object.freeze([
  ["Fahren mit höchstens 20 km\\/h", "Fahren mit höchstens 20 km/h"], ["Warnung mittels ATWS\\/Sipo", "Warnung mittels ATWS/Sipo"],
  ["bei wandernden Arbeitsstellen", "bei wandernden Arbeitsstellen"], ["zusätzlich Überwachungsposten", "zusätzlich Überwachungsposten"],
  ["zusätzliche Warnsignalgeber auf den", "zusätzliche Warnsignalgeber auf den Fahrzeugen"], ["Signalabhängige Arbeitsstellen-Sicherungsanlage", "Signalabhängige Arbeitsstellen-Sicherungsanlage"],
  ["siehe Abschnitt 2\\.13", "siehe Abschnitt 2.13"], ["Erhöhung der Sicherheitsfrist", "Erhöhung der Sicherheitsfrist"],
]);

function gleisLesen(art, nr, zeilen, hinweise, erweitert = false) {
  const kopfRe = art === "agl" ? /^Arbeitsgleis \(Freie Strecke[^:]*:\s*/ : /^Nachbargleis \(Freie Strecke[^:]*:\s*/;
  const g = {
    art, nr,
    name: ohneSchlusskomma(feld(zeilen, kopfRe, /^(Lage der Arbeitsstelle|Betroffener Bereich des Nachbargleises)/)),
    kmVon: null, kmBis: null, kmText: null,
    massnahme: null, angekreuzt: [], unter: {},
    vZulKmh: null, vArbeitKmh: null, fahrten: null,
  };
  const ab = zeilen.findIndex((z) => /^(Lage der Arbeitsstelle|Betroffener Bereich des Nachbargleises)/.test(z.text));
  const bis = zeilen.findIndex((z) => /^(Dauer der Arbeiten|Die Arbeiten werden durchgeführt)/.test(z.text));
  const lage = zeilen.slice(ab < 0 ? 0 : ab + 1, bis < 0 ? Math.min(zeilen.length, 8) : bis);
  // Tous les « km 12,345 » du bloc, dans l'ordre : le plus souvent deux
  // (von/bis) ; parfois quatre, quand la voie est décrite en deux tronçons
  // (gare puis ligne) — la zone va alors du premier au dernier, s'ils en
  // sont bien les extrêmes, et le planificateur est prévenu.
  g.kmText = lage.map((z) => z.text).join(" ") || null;
  const kms = kmWerte(g.kmText);
  if (kms.length >= 2) {
    const klein = Math.min(...kms);
    const gross = Math.max(...kms);
    const erster = kms[0];
    const letzter = kms[kms.length - 1];
    const aussen = (erster === klein && letzter === gross) || (erster === gross && letzter === klein);
    g.kmVon = aussen ? erster : klein;
    g.kmBis = aussen ? letzter : gross;
    if (kms.length > 2) hinweise.push({ code: "km_mehrere_abschnitte", gleis: `${art}${nr}` });
  }

  const unklareMassnahmen = [];
  zeilen.forEach((z, i) => {
    const m = z.text.match(/^([1-7]) \[(X| |\?)\]/);
    if (m && m[2] === "X") g.angekreuzt.push(Number(m[1]));
    if (m && m[2] === "?") unklareMassnahmen.push(Number(m[1]));
    if (/^8 Absperrposten oder Sicherungsposten/.test(z.text)) {
      const w = (zeilen[i + 1] || {}).text || "";
      const p = w.match(/^\[(X| |\?)\] Absperrposten\b.*?\[(X| |\?)\] Sicherungsposten/);
      if (p && (p[1] === "?" || p[2] === "?")) unklareMassnahmen.push(8);
      // Deux mesures de même rang sous le numéro 8 : l'une ou l'autre.
      if (p && (p[1] === "X" || p[2] === "X")) g.angekreuzt.push(8);
      if (p && p[1] === "X") g.unter.absperrposten = true;
      if (p && p[2] === "X") g.unter.sicherungspostenOhneWarnsystem = true;
    }
  });
  // Une case douteuse n'est pas une case vide : la mesure lue se montre, mais bloque jusqu'à ce qu'une personne la fixe.
  if (unklareMassnahmen.length) hinweise.push({ code: "massnahme_kaestchen_unklar", gleis: `${art}${nr}`, massnahmen: unklareMassnahmen });
  if (g.angekreuzt.length === 1) [g.massnahme] = g.angekreuzt;
  else hinweise.push({ code: g.angekreuzt.length ? "mehrere_massnahmen_angekreuzt" : "keine_massnahme_angekreuzt", gleis: `${art}${nr}` });

  const hat = (re) => zeilen.some((z) => re.test(z.text));
  // Les sous-cases qui changent le calcul (20 km/h, Warnung, Erhöhung …) : douteuses, elles bloquent aussi.
  const unklar = UNTER_KASTEN.filter(([muster]) => zeilen.some((z) => new RegExp(`\\[\\?\\] ${muster}`).test(z.text))).map(([, wort]) => wort);
  if (unklar.length) hinweise.push({ code: "kaestchen_unklar", gleis: `${art}${nr}`, kaestchen: unklar });
  if (hat(an("Fahren mit höchstens 20 km/h"))) g.unter.hoechstens20 = true;
  if (hat(an("Warnung mittels ATWS/Sipo"))) g.unter.warnungAtwsSipo = true;
  if (hat(an("bei wandernden Arbeitsstellen"))) g.unter.wandernd = true;
  if (hat(an("zusätzlich Überwachungsposten"))) g.unter.ueberwachungsposten = true;
  if (hat(an("zusätzliche Warnsignalgeber auf den"))) g.unter.warngeberAufMaschinen = true;
  // Au-dessus du catalogue : l'installation de la ligne, ou une mesure
  // particulière décrite en 2.13.
  if (hat(an("Signalabhängige Arbeitsstellen-Sicherungsanlage"))) g.unter.asa = true;
  if (hat(an("siehe Abschnitt 2\\.13"))) g.unter.besondere = true;
  if (art === "ngl") {
    g.lage = hat(an("im gesperrten Arbeitsgleis oder im Baugleis")) ? "im_gesperrten_agl"
      : hat(an("im nicht gesperrten Arbeitsgleis")) ? "im_nicht_gesperrten_agl"
        : hat(an("neben dem Gleis")) ? "neben_dem_gleis" : null;
    g.gelegentlich = {
      uvSperrung: hat(an("UV - Sperrung")),
      benachrichtigung: hat(an("Benachrichtigung von Arbeitsstellen\\s*(\\||$)")),
      erhoehungSicherheitsfrist: hat(an("Erhöhung der Sicherheitsfrist")),
    };
    g.zusatzIn214 = hat(an("im Abschnitt 2\\.14 sind zusätzliche"));
  }
  if (erweitert) {
    const r = faReduzierungLesen(zeilen);
    if (r && typeof r.wert === "boolean") g.faMitReduzierung = r.wert;
  }
  return g;
}

const SPALTE = /^(Arbeitsgleis|Nachbargleis) (\d+)$/;
/** « 1,50 m in Richtung », la voie visée sur la même ligne ou sur la suivante. */
const RICHTUNG_ZELLE = /^([\d.,]+)\s*m in Richtung(?:\s+(Arbeitsgleis|Nachbargleis) (\d+))?$/;
/** Les rangées du tableau 2.9 que la lecture élargie ajoute (le libellé tient sur plusieurs lignes : la valeur peut être sur chacune). */
const REIHEN_29_MEHR = Object.freeze({
  lue: /^(Ausschluss von Lü-Sendungen|\(Berta, Cäsar, Dora\))/,
  arbeitsbreite: /^Arbeitsbreite \(Agl\)/,
  nebenGleis: /^(Bei Arbeiten neben dem Gleis|geringster Abstand zwischen|Arbeitsstelle und Gleismitte des|Ngl \[m\])/,
  seitlich: /^Seitlicher Gleisbereich/,
  gleisabstand: /^minimaler Gleisabstand/i,
  sicherheitsraum: /^(Mindestabstand des|Sicherheitsraumes zur Gleismitte|\[m\] \(nur für Agl\))/,
  ablegen: /^(Mindestabstand für das Ablegen|von Geräten, Baustoffen und|Bauteilen \[m\])/,
});
/** Rangée du tableau 2.9 → champ de la voie (un nombre de mètres). */
export const FELDER_29 = Object.freeze({ gleisabstandM: "gleisabstand", seitlicherGleisbereichM: "seitlich", sicherheitsraumAbstandM: "sicherheitsraum", ablegenAbstandM: "ablegen", abstandNebenGleisM: "nebenGleis" });
const meterZahl = (text) => (text == null ? null : zahl(String(text).replace(/\s*m$/, "")));

/**
 * Un tableau à colonnes de voies (2.8, 2.9, 3.1) : pour chaque ligne dont le
 * libellé est connu, la valeur de chaque voie. L'en-tête de colonne peut se
 * répéter (suite du tableau sur la page suivante) : il fait foi à chaque fois.
 */
function tabelleLesen(zeilen, reihen, mehr = null) {
  const werte = {};
  let spalten = null;
  // Lecture élargie : les cellules « 1,50 m in Richtung » de la ligne d'avant, qui attendent leur voie.
  let offen = [];
  const grenzeVon = () => (spalten && spalten.length > 1 ? Math.abs(spalten[1].xm - spalten[0].xm) / 2 : 90);
  const naechste = (liste, xm) => liste.reduce((b, s) => (Math.abs(s.xm - xm) < Math.abs(b.xm - xm) ? s : b), liste[0]);
  for (const z of zeilen) {
    const zz = zellen(z);
    const kopf = zz.filter((c) => SPALTE.test(c.text));
    if (mehr && kopf.length && kopf.length === zz.length && offen.length) {
      // « 1,50 m in Richtung » puis « Nachbargleis 1 » : la suite de la cellule « Arbeitsbreite », pas un en-tête.
      for (const c of kopf) {
        const xm = (c.x0 + c.x1) / 2;
        const o = naechste(offen, xm);
        if (o.nach || Math.abs(o.xm - xm) > grenzeVon()) continue;
        const m = c.text.match(SPALTE);
        o.nach = (m[1] === "Arbeitsgleis" ? "agl" : "ngl") + m[2];
        mehr.breiten.push({ von: o.von, nach: o.nach, m: o.m, seite: z.seite ?? null });
      }
      offen = [];
      continue;
    }
    offen = [];
    if (mehr && spalten) {
      for (const c of zz) {
        const m = c.text.match(RICHTUNG_ZELLE);
        if (!m) continue;
        const xm = (c.x0 + c.x1) / 2;
        const von = naechste(spalten, xm);
        if (Math.abs(von.xm - xm) > grenzeVon()) continue;
        if (m[2]) mehr.breiten.push({ von: von.schluessel, nach: (m[2] === "Arbeitsgleis" ? "agl" : "ngl") + m[3], m: zahl(m[1]), seite: z.seite ?? null });
        else offen.push({ von: von.schluessel, m: zahl(m[1]), xm });
      }
    }
    if (kopf.length && kopf.length === zz.length) {
      spalten = kopf.map((c) => { const m = c.text.match(SPALTE); return { schluessel: (m[1] === "Arbeitsgleis" ? "agl" : "ngl") + m[2], xm: (c.x0 + c.x1) / 2 }; });
      continue;
    }
    if (!spalten || !zz.length) continue;
    const reihe = Object.keys(reihen).find((k) => reihen[k].test(zz[0].text));
    if (!reihe) continue;
    const grenze = spalten.length > 1 ? Math.abs(spalten[1].xm - spalten[0].xm) / 2 : 90;
    for (const c of zz.slice(1)) {
      const xm = (c.x0 + c.x1) / 2;
      const ziel = spalten.reduce((b, s) => (Math.abs(s.xm - xm) < Math.abs(b.xm - xm) ? s : b), spalten[0]);
      if (Math.abs(ziel.xm - xm) > grenze) continue;
      werte[ziel.schluessel] = werte[ziel.schluessel] || {};
      if (werte[ziel.schluessel][reihe] == null) werte[ziel.schluessel][reihe] = c.text;
    }
  }
  return werte;
}

/** Ce qui suit « Anlagen: » de l'Abschnitt 3 sur le formulaire : la signature du responsable, puis l'Abschnitt 4. */
const ANLAGEN_ENDE = /^(Für die Angaben im Abschnitt 3 verantwortlich|Angaben des für die Sicherungsplanung Verantwortlichen|\(OE\/Sicherungsunternehmen|\(\*\*\) elektronisch|gez\. |4\. )|U-ID:|\(Unterschrift\)/;
const TEXT_KOPF = /^2\.(1[0-6]) /;
const TEXT_FORTSETZUNG = [/^Gleisbereich werden angeordnet/, /^zusätzliche Warnsignalgeber auf Fahrzeugen/];

function texteLesen(zeilen) {
  const texte = {};
  let nr = null;
  for (const z of zeilen) {
    const m = z.text.match(TEXT_KOPF);
    if (m) { nr = `2.${m[1]}`; texte[nr] = []; continue; }
    if (/^(Nur bei Fristunterschreitung|Für die sachliche Richtigkeit)/.test(z.text)) break;
    if (!nr || TEXT_FORTSETZUNG.some((re) => re.test(z.text))) continue;
    texte[nr].push(z.text);
  }
  for (const k of Object.keys(texte)) texte[k] = texte[k].join("\n");
  return texte;
}

/**
 * @param {Array} seiten  ce que rend siplaSeiten()
 * @param {{mitLesung?:boolean, erweitert?:boolean}} [wahl]  `erweitert` (17.11.2026) : la lecture élargie
 *   décrite en tête de fichier ; sans lui, rien ne change. `mitLesung` (16.11.2026) : ajoute le
 *   champ NEUF `lesung` (où chaque rubrique a été lue, avec quelle certitude,
 *   et la lecture plus profonde). Sans lui, le modèle est exactement celui
 *   d'avant — la saisie à la main (siplaManuell.js) refait ce modèle-là.
 * @returns {{kopf:object, abschnitte1:Array, gleise:Array, keinArbeitsgleis:boolean, keinNachbargleis:boolean,
 *            sicherungsunternehmen:string|null, texte:object, tabelle31:object|null, abschnitt3:object|null,
 *            anlagen:Array, hinweise:Array, lesung?:object}}
 */
export function siplaModell(seiten, wahl = {}) {
  const hinweise = [];
  const erweitert = Boolean(wahl && wahl.erweitert);
  const kopf = kopfLesen(seiten, { erweitert });
  if (!kopf.nummer) hinweise.push({ code: "kein_sicherungsplan" });
  if (kopf.verlaengerung) hinweise.push({ code: "sipla_verlaengerung", plan: kopf.verlaengerung.plan, bis: kopf.verlaengerung.ausserKraft ? kopf.verlaengerung.ausserKraft.datum : null });
  if (kopf.nummer && !kopf.ausgabe) hinweise.push({ code: "ausgabe_unbekannt" });

  // Le formulaire s'arrête à la première page d'annexe.
  const anlagen = [];
  const zeilen = [];
  for (const s of seiten) {
    const erste = s.zeilen.slice(0, 2).map((z) => z.text).join(" ");
    if (/Anlage zu /.test(erste)) {
      const m = erste.match(/Anlage zu (Abschnitt \d)/);
      anlagen.push({ seite: s.nr, zu: m ? m[1] : "Sicherungsplan", bilder: (s.bilder || []).length, pfade: s.pfade || 0, drehung: s.drehung || 0, ...(s.inhaltDrehung ? { inhaltDrehung: s.inhaltDrehung } : {}), ...(s.inhaltKasten ? { inhaltKasten: s.inhaltKasten } : {}), ...(s.bildKasten ? { bildKasten: s.bildKasten } : {}) });
      continue;
    }
    if (anlagen.length) continue;
    for (const z of s.zeilen) if (!KOPF_FUSS.some((re) => re.test(z.text))) zeilen.push({ ...z, seite: s.nr });
  }

  // Découpe : une marque ouvre un morceau, la suivante le ferme.
  const marken = [
    ["a1", /^1\. Angaben des ausführenden Unternehmens/],
    ["agl", /^Arbeitsgleis \(Freie Strecke/],
    ["ngl", /^Nachbargleis \(Freie Strecke/],
    ["k22", /^2\.2 Sicherungsmaßnahmen vor Fahrten im Nachbargleis/],
    ["k23", /^2\.3 Durchführung der Sicherungsmaßnahme/],
    ["t28", /^2\.8 Zulässige Geschwindigkeit/],
    ["t29", /^2\.9 Für die Dauer der Arbeiten/],
    ["txt", /^2\.10 /],
    ["a3", /^3\. Sicherungsplanung gemäß/],
    ["t31", /^Angaben des für die Sicherungsplanung Verantwortlichen zu Punkt 3\.1/],
    ["a4", /^4\. Durchführung der Sicherungsmaßnahmen/],
  ];
  const stuecke = [];
  zeilen.forEach((z, i) => {
    const m = marken.find(([, re]) => re.test(z.text));
    if (m) stuecke.push({ art: m[0], ab: i });
  });
  stuecke.forEach((s, i) => { s.zeilen = zeilen.slice(s.ab, i + 1 < stuecke.length ? stuecke[i + 1].ab : zeilen.length); });

  const abschnitte1 = stuecke.filter((s) => s.art === "a1").map((s, i) => abschnitt1Lesen(s.zeilen, (h) => hinweise.push({ ...h, abschnitt: i + 1 })));
  const a1Weitere = [];
  if (erweitert) {
    // Le numéro de chaque Abschnitt 1 : celui de l'en-tête de la page où il commence, s'il y est seul.
    const nummern = abschnitt1Nummern(seiten);
    if (nummern.alle.length) kopf.abschnitt1Nummern = nummern.alle;
    stuecke.filter((s) => s.art === "a1").forEach((s, i) => {
      const hier = nummern.jeSeite[s.zeilen[0].seite] || [];
      if (hier.length === 1) abschnitte1[i].nr = hier[0];
    });
    // « Betra-Antrag 123456 » en 1.4 : la demande, pas la Betra — un champ à part, si toutes les citations s'accordent.
    const antraege = [...new Set(abschnitte1.flatMap((a) => [...String((a && a.dauer) || "").matchAll(/Betra-?\s*[Aa]ntrag\s*(?:-?\s*Nr\.?)?\s*:?\s*(\d{5,})/g)].map((m) => m[1])))];
    if (antraege.length === 1) [kopf.betraAntrag] = antraege;
    // 1.7 : les indications libres, et les AUTRES plans qu'elles citent (le plan des travaux d'une Feste Absperrung).
    stuecke.filter((s) => s.art === "a1").forEach((s, i) => { const w = weitereAngabenLesen(s.zeilen); if (w) abschnitte1[i].weitereAngaben = w; });
    // 1.1, 1.5.1, 1.9 : des indications lues, qui ne pilotent aucun calcul (siplaWeitere.js).
    stuecke.filter((s) => s.art === "a1").forEach((s, i) => {
      const w = abschnitt1Weitere(s.zeilen);
      Object.assign(abschnitte1[i], w.werte);
      a1Weitere[i] = w.felder;
      if (abschnitte1[i].weitereAngaben) { const z17 = s.zeilen.find((z) => /^1\.7 Weitere Angaben/.test(z.text)); a1Weitere[i].weitereAngaben = { seite: z17 ? z17.seite ?? null : null, sicherheit: SICHERHEIT.SICHER }; }
    });
    const bezug = [...new Set(abschnitte1.flatMap((a) => planNummernIn(a && a.weitereAngaben)))].filter((n) => n !== String(kopf.nummer || "").toUpperCase());
    if (bezug.length) kopf.bezugPlaene = bezug;
  }
  // L'en-tête « zu Betra Nr. » reste souvent vide alors que l'Abschnitt 1.4
  // nomme la Betra (« …, Betra F75 1332 26, Arbeiten an einzelnen Tagen ») :
  // elle est reprise de là si toutes les citations désignent le même numéro.
  if (!kopf.betra) {
    const funde = abschnitte1.flatMap((a) => [...String((a && a.dauer) || "").matchAll(/\bBetra\s*(?:-?\s*Nr\.?)?\s*:?\s*([A-Z]{1,2}\s?\d[\d\s-]{5,12}\d)/g)].map((m) => m[1].trim()));
    const glatt = [...new Set(funde.map((f) => f.replace(/[^A-Za-z0-9]/g, "")))];
    if (glatt.length === 1) {
      kopf.betra = /^[A-Z]\d{8}$/.test(glatt[0]) ? `${glatt[0][0]} ${glatt[0].slice(1, 7)}-${glatt[0].slice(7)}` : funde[0];
      kopf.betraQuelle = "abschnitt_1_4";
    }
  }
  const gleise = [];
  const zaehler = { agl: 0, ngl: 0 };
  for (const s of stuecke) {
    if (s.art !== "agl" && s.art !== "ngl") continue;
    zaehler[s.art] += 1;
    gleise.push(gleisLesen(s.art, zaehler[s.art], s.zeilen, hinweise, erweitert));
  }
  const ganz = zeilen.map((z) => z.text);
  const keinArbeitsgleis = ganz.some((t) => /^Es ist kein Arbeitsgleis vorhanden/.test(t));
  const keinNachbargleis = ganz.some((t) => /^Es ist kein Nachbargleis vorhanden/.test(t));

  const von = (art) => stuecke.filter((s) => s.art === art).flatMap((s) => s.zeilen);
  const mehr29 = erweitert ? { breiten: [] } : null;
  const t28 = tabelleLesen(von("t28"), { vzul: /^v\s*zul/i }, erweitert ? { breiten: [] } : null);
  const t29 = tabelleLesen(von("t29"), { fahrten: /^Fahrten$/, v: /^Geschwindigkeit \[km\/h\]/, ...(erweitert ? REIHEN_29_MEHR : {}) }, mehr29);
  // Les km de l'Arbeitsstelle, s'ils sont les mêmes dans tous les Abschnitte 1 qui en portent.
  const a1Alle = (abschnitte1 || []).filter((a) => a && a.kmVon != null && a.kmBis != null);
  const a1Km = a1Alle.length && a1Alle.every((a) => a.kmVon === a1Alle[0].kmVon && a.kmBis === a1Alle[0].kmBis) ? a1Alle[0] : null;
  for (const g of gleise) {
    const k = `${g.art}${g.nr}`;
    g.vZulKmh = zahl(t28[k] && t28[k].vzul);
    g.vArbeitKmh = zahl(t29[k] && t29[k].v);
    const f = t29[k] && t29[k].fahrten;
    g.fahrten = f == null ? null : /^Ja/.test(f) ? true : /^Nein/.test(f) ? false : null;
    if (erweitert) {
      // Le reste du tableau 2.9 : un champ ne naît que si un nombre a été lu.
      const r = t29[k] || {};
      for (const [feldName, reihe] of Object.entries(FELDER_29)) {
        const w = meterZahl(r[reihe]);
        if (w != null) g[feldName] = w;
      }
      if (r.lue != null && /^(Ja|Nein)\b/.test(r.lue)) g.lueAusgeschlossen = /^Ja\b/.test(r.lue);
      // L'Arbeitsbreite : écrite dans la colonne de l'Arbeitsgleis, « en direction » d'une autre voie.
      const breiten = mehr29.breiten.filter((b) => b.von === k && b.m != null);
      if (breiten.length) g.arbeitsbreiten = breiten.map((b) => ({ m: b.m, richtung: b.nach }));
      else if (r.arbeitsbreite != null && String(r.arbeitsbreite).trim()) g.arbeitsbreiteText = String(r.arbeitsbreite).trim();
      const hin = mehr29.breiten.filter((b) => b.nach === k && b.m != null).map((b) => b.m);
      if (hin.length) g.arbeitsbreiteM = Math.max(...hin);
    }
    if (g.massnahme === 5 && g.vArbeitKmh == null) hinweise.push({ code: "geschwindigkeit_2_9_fehlt", gleis: k });
    // Un ARBEITSGLEIS circulé dont le bloc décrit la « Lage der Arbeitsstelle »
    // par une aiguille ou des signaux (« Weiche 702 »), sans km : l'Arbeitsstelle
    // EST dans cette voie. Ses km (Abschnitt 1, s'il n'y en a qu'UN jeu) sont
    // PROPOSÉS, marqués douteux et à quittancer. Un Nachbargleis n'en reçoit
    // pas : son « betroffener Bereich » peut dépasser l'Arbeitsstelle (« gesamter
    // Bahnhof ») ; une voie fermée non plus : sa fermeture va d'un signal à l'autre.
    if (g.art === "agl" && g.kmVon == null && g.kmBis == null && g.fahrten !== false && a1Km) {
      g.kmVon = a1Km.kmVon; g.kmBis = a1Km.kmBis; g.kmAus = "abschnitt_1";
      hinweise.push({ code: "km_aus_abschnitt_1", gleis: k, kmVon: a1Km.kmVon, kmBis: a1Km.kmBis });
    }
    if (g.massnahme === 5 && g.kmVon == null) hinweise.push({ code: "km_fehlt", gleis: k });
  }

  const k23 = von("k23");
  const texte = texteLesen(von("txt"));

  const t31 = von("t31");
  const tabelle31 = t31.length ? tabelleLesen(t31, {
    sperrung: /^Sperrung$/, festeAbsperrung: /^Feste Absperrung$/, raeumzeit: /^Räumzeit \[s\]/,
    zuschlag: /^Sicherheitszuschlag \[s\]/, frist: /^Sicherheitsfrist \[s\]/, annaeherungsstrecke: /^Annäherungsstrecke \[m\]/,
    signal: /^(Ro 5|Wa 2)\b/, arbeitsunterbrechung: /^Arbeitsunterbrechung$/,
  }, erweitert ? { breiten: [] } : null) : null;

  const a3 = von("a3");
  const abschnitt3 = a3.length ? {
    nebenDemGleis: a3.some((z) => an("Arbeiten finden neben dem Gleis statt").test(z.text)),
    "3.2": feld(a3, /^3\.2 Folgende Fahrzeuge werden mit Warnsignalgeber ausgestattet:/, /^3\.3 /),
    "3.4": feld(a3, /^3\.4 Festlegen des Sicherheitsraums \(Austrittseite\):/, /^3\.5 /),
    "3.5": feld(a3, /^der ATWS-Signalgeber \(Planung beifügen\):/, /^3\.6 /),
    // « Anlagen » s'arrête avant le bloc de signature (société, nom, téléphone) qui suit sur le formulaire.
    anlagen: feld(a3, /^Anlagen:/, erweitert ? ANLAGEN_ENDE : /^$/),
  } : null;

  // Le reste du formulaire (2.4 à 2.7, Fristunterschreitung, 3.3, 3.7, 5.3) : seulement en lecture élargie, seulement ce qui est lu.
  const weitere = erweitert ? formularWeitere(zeilen) : null;
  if (weitere && abschnitt3) Object.assign(abschnitt3, weitere.abschnitt3);
  const ergebnis = {
    kopf, abschnitte1, gleise, keinArbeitsgleis, keinNachbargleis,
    sicherungsunternehmen: k23.length > 1 ? k23[1].text : null,
    texte, tabelle31, abschnitt3, anlagen, hinweise,
    ...(weitere && Object.keys(weitere.abschnitt2).length ? { abschnitt2: weitere.abschnitt2 } : {}),
    ...(weitere && Object.keys(weitere.abschnitt5).length ? { abschnitt5: weitere.abschnitt5 } : {}),
  };
  if (wahl && wahl.mitLesung) {
    ergebnis.lesung = lesungBauen({ seiten, zeilen, stuecke, t28, t29, ergebnis, erweitert, mehr29 });
    if (weitere) {
      a1Weitere.forEach((felder, i) => { for (const [feld, f] of Object.entries(felder || {})) ergebnis.lesung.felder[`abschnitte1.${i}.${feld}`] = f; });
      for (const [pfad, f] of Object.entries(weitere.felder)) if (abschnitt3 || !pfad.startsWith("abschnitt3.")) ergebnis.lesung.felder[pfad] = f;
      ergebnis.lesung.hinweise.push(...weitere.hinweise);
    }
  }
  return ergebnis;
}

// ============================================================
//  16.11.2026 · LA LECTURE RENDUE ÉVIDENTE (`modell.lesung`)
//
//  Pour chaque rubrique que le lecteur connaît : la page où elle a été lue
//  et la certitude (« sicher » / « unsicher » / « fehlt »). Puis ce que la
//  lecture plus profonde sait dire en plus, chaque fois en champ NEUF :
//    · le sens des circulations (tableau 2.9 « Ja, aus beiden … ») ;
//    · les cases « Ausschlusskriterium » des blocs 2.1 / 2.2 ;
//    · la durée des travaux par voie (« Dauer der Arbeiten ») et en 1.4 ;
//    · les deux Betriebsstellen qui bornent la voie (« von … nach … »).
//  Rien de ce qui précède n'est changé ; les Hinweise de cette lecture vont
//  dans `lesung.hinweise` (textes : hinweisTextLesung.js), pas dans
//  `modell.hinweise`, que tout le module lit déjà.
// ============================================================
export const SICHERHEIT = Object.freeze({ SICHER: "sicher", UNSICHER: "unsicher", FEHLT: "fehlt" });
const UNKLAR_TEXT = /\[\?\]/;
const ZEITRAUM = /(\d\d\.\d\d\.\d{4})\s*\/?\s*(\d\d:\d\d)\s*Uhr\s*[-–]\s*(\d\d\.\d\d\.\d{4})\s*\/?\s*(\d\d:\d\d)\s*Uhr/g;

/** « 09.03.2026 / 08:00 Uhr - 20.03.2026 / 17:00 Uhr, Nachtschicht » → les intervalles et le reste. */
export function zeitraeumeLesen(text) {
  if (text == null || !String(text).trim()) return null;
  const t = String(text);
  const zeiten = [...t.matchAll(ZEITRAUM)].map((m) => ({ von: { datum: m[1], uhrzeit: m[2] }, bis: { datum: m[3], uhrzeit: m[4] } }));
  const zusatz = t.replace(ZEITRAUM, " ").replace(/^[\s,;]+|[\s,;]+$/g, "").replace(/\s+/g, " ") || null;
  return { text: t.trim(), zeiten, zusatz };
}

/** Les cases d'une ligne, avec leur abscisse (une case peut être un morceau
 *  à elle seule, ou noyée dans un morceau de texte) et le texte qui la suit. */
export function kaestchenDerZeile(zeile) {
  const stuecke = [];
  for (const t of (zeile && zeile.teile) || []) {
    const s = String(t.text || "");
    const breite = s.length ? (t.x1 - t.x0) / s.length : 0;
    const re = /\[(X| |\?)\]/g;
    let m;
    let ab = 0;
    while ((m = re.exec(s))) {
      const vor = s.slice(ab, m.index).trim();
      if (vor) stuecke.push({ x: t.x0 + ab * breite, text: vor });
      stuecke.push({ x: t.x0 + m.index * breite, kasten: m[1] === "X" ? true : m[1] === " " ? false : null });
      ab = m.index + 3;
    }
    const rest = s.slice(ab).trim();
    if (rest) stuecke.push({ x: t.x0 + ab * breite, text: rest });
  }
  const aus = [];
  stuecke.forEach((st, i) => {
    if (!("kasten" in st)) return;
    const text = [];
    for (let k = i + 1; k < stuecke.length && !("kasten" in stuecke[k]); k += 1) text.push(stuecke[k].text);
    aus.push({ x: st.x, an: st.kasten, text: text.join(" ").trim() });
  });
  return aus;
}

const GELEGENTLICH = /^(UV - Sperrung|Benachrichtigung von Arbeitsstellen\s*$|Erhöhung der Sicherheitsfrist)/;
const KOPF_AUSSCHLUSS = /^Sicherungsmaßnahme\s*\|\s*Ausschlusskriterium/;
/** Les deux titres sont centrés sur leur colonne : la frontière est à mi-chemin
 *  (mesuré sur le formulaire : titres à x ≈ 137 et 403, cases à 61–105 et 317). */
function spaltenGrenze(kopf) {
  const links = kopf && (kopf.teile || []).find((t) => /^Sicherungsmaßnahme/.test(t.text));
  const rechts = kopf && (kopf.teile || []).find((t) => /^Ausschlusskriterium/.test(t.text));
  return links && rechts ? (links.x0 + rechts.x0) / 2 : null;
}

/** La colonne « Ausschlusskriterium » d'un bloc de voie : chaque case de la
 *  colonne de droite appartient à la dernière mesure numérotée au-dessus. */
function ausschlussLesen(zeilen, erweitert = false) {
  const kopf = zeilen.find((z) => KOPF_AUSSCHLUSS.test(z.text));
  const grenze = spaltenGrenze(kopf);
  if (grenze == null) return { gelesen: false, angekreuzt: [], unklar: [] };
  const a = { gelesen: true, angekreuzt: [], unklar: [] };
  let massnahme = null;
  // Lecture élargie : le critère tient sur plusieurs lignes ; les lignes sans case de la colonne de
  // droite prolongent le dernier critère, jusqu'à la case suivante ou la mesure suivante.
  let letzter = null;
  for (const z of zeilen.slice(zeilen.indexOf(kopf) + 1)) {
    const m = z.text.match(/^([1-8]) (\[|Absperrposten|Sicherungsposten)/);
    if (m) massnahme = Number(m[1]);
    if (massnahme == null) continue;
    const kaesten = kaestchenDerZeile(z);
    if (erweitert) {
      if (kaesten.some((k) => k.x >= grenze)) letzter = null;
      else if (m) letzter = null;
      else if (letzter) {
        const mehr = (z.teile || []).filter((t) => t.x0 >= grenze).map((t) => String(t.text || "").trim()).filter(Boolean).join(" ");
        if (mehr) letzter.kriterium = `${letzter.kriterium || ""} ${mehr}`.trim();
      }
    }
    for (const k of kaesten) {
      if (k.x < grenze) continue;
      // Les cases « gelegentlich » (2.2) partagent la colonne : ce ne sont pas des critères.
      if (GELEGENTLICH.test(k.text)) { letzter = null; continue; }
      const eintrag = { massnahme, kriterium: k.text || null, seite: z.seite ?? null };
      if (erweitert) letzter = eintrag;
      // « persönliche Warnung (derzeit nicht zugelassen) » : cochée sur tous les plans lus (53 sur 53).
      if (/persönliche Warnung/.test(k.text)) eintrag.immer = true;
      if (k.an === true) a.angekreuzt.push(eintrag);
      else if (k.an == null) a.unklar.push(eintrag);
    }
  }
  return a;
}

/** « 9999-1, von Musterstadt nach Beispielheim » → { streckeNr, von, nach } ; sinon null. */
export function betriebsstellenLesen(name) {
  const m = String(name || "").match(/^\s*([\d-]+)?\s*,?\s*von\s+(.+?)\s+nach\s+(.+?)\s*$/);
  return m ? { streckeNr: m[1] || null, von: m[2], nach: m[3] } : null;
}

const zeitWert = (z) => { const m = z && String(z.datum || "").match(/^(\d\d)\.(\d\d)\.(\d{4})$/); return m ? `${m[3]}${m[2]}${m[1]}${String(z.uhrzeit || "00:00").replace(":", "")}` : null; };
const zeitWort = (z) => `${z.datum}${z.uhrzeit ? ` ${z.uhrzeit} Uhr` : ""}`;
/** La dernière fin d'une « Dauer der Arbeiten » qui dépasse « Außer Kraft ab » ; sinon null. */
function nachAusserKraft(dauer, ausserKraft) {
  const grenze = zeitWert(ausserKraft);
  if (!grenze || !dauer || !dauer.zeiten) return null;
  const spaet = dauer.zeiten.map((x) => x.bis).filter((b) => zeitWert(b) != null && zeitWert(b) > grenze).sort((x, y) => (zeitWert(x) < zeitWert(y) ? 1 : -1));
  return spaet.length ? { bis: zeitWort(spaet[0]), ausserKraft: zeitWort(ausserKraft) } : null;
}

function lesungBauen({ seiten, zeilen, stuecke, t28, t29, ergebnis, erweitert = false, mehr29 = null }) {
  const felder = {};
  const hinweise = [];
  const seiteVon = (liste, re) => { const z = (liste || []).find((x) => re.test(x.text)); return z ? z.seite ?? null : null; };
  const setze = (pfad, wert, seite, unsicher = false) => {
    felder[pfad] = { seite: seite ?? null, sicherheit: wert == null ? (unsicher ? SICHERHEIT.UNSICHER : SICHERHEIT.FEHLT) : unsicher ? SICHERHEIT.UNSICHER : SICHERHEIT.SICHER };
  };
  const { kopf } = ergebnis;
  const erste = (seiten[0] ? seiten[0].zeilen : []).map((z) => ({ ...z, seite: seiten[0].nr }));
  setze("kopf.nummer", kopf.nummer, seiteVon(erste, /^Sicherungsplan Nr\./));
  setze("kopf.betra", kopf.betra, seiteVon(erste, /zu Betra Nr\./));
  setze("kopf.inKraft", kopf.inKraft, seiteVon(erste, /^In Kraft ab/), seiteVon(erste, /^In Kraft ab/) != null && !kopf.inKraft);
  setze("kopf.ausserKraft", kopf.ausserKraft, seiteVon(erste, /^Außer Kraft ab/), seiteVon(erste, /^Außer Kraft ab/) != null && !kopf.ausserKraft);
  setze("kopf.ausgabe", kopf.ausgabe, kopf.ausgabe ? 1 : null);
  if (erweitert && kopf.betraAntrag) setze("kopf.betraAntrag", kopf.betraAntrag, seiteVon(zeilen, /Betra-?\s*[Aa]ntrag/));
  if (erweitert && kopf.bezugPlaene) setze("kopf.bezugPlaene", kopf.bezugPlaene, seiteVon(zeilen, /^1\.7 Weitere Angaben/));

  const abschnitte1 = [];
  stuecke.filter((s) => s.art === "a1").forEach((s, i) => {
    const a = ergebnis.abschnitte1[i];
    const p = `abschnitte1.${i}`;
    const hatKm = seiteVon(s.zeilen, /^von km/);
    if (erweitert) {
      // Un km vide manque (« fehlt ») ; il n'est douteux que si la case porte un texte qui n'est pas un nombre.
      const kmZeile = s.zeilen.find((z) => /^von km/.test(z.text));
      const roh = kmZeile ? kmZeile.text.match(/^von km:?\s*(.*?)\s*\|?\s*bis km:?\s*(.*)$/) : null;
      const text = (i2) => (roh ? roh[i2].replace(/^\|\s*/, "").trim() : "");
      setze(`${p}.kmVon`, a.kmVon, hatKm, a.kmVon == null && text(1) !== "");
      setze(`${p}.kmBis`, a.kmBis, hatKm, a.kmBis == null && text(2) !== "");
      if (a.nr) setze(`${p}.nr`, a.nr, s.zeilen[0].seite);
    } else {
      setze(`${p}.kmVon`, a.kmVon, hatKm, hatKm != null && a.kmVon == null);
      setze(`${p}.kmBis`, a.kmBis, hatKm, hatKm != null && a.kmBis == null);
    }
    const artZeile = seiteVon(s.zeilen, /^Art der Arbeitsstelle/);
    setze(`${p}.art`, a.art, artZeile, s.zeilen.some((z) => /^Art der Arbeitsstelle/.test(z.text)) && s.zeilen.some((z) => UNKLAR_TEXT.test(z.text) && /Arbeitsstelle/.test(z.text)));
    setze(`${p}.laengeM`, a.laengeM, seiteVon(s.zeilen, /Länge (der Arbeitsstelle|des wandernden)/) ?? artZeile, (a.art === "punktuell" && a.laengeM == null && a.punkte.length > 1) || a.laengeText != null);
    const rz = seiteVon(s.zeilen, /^Räumzeit \(Arbeitsgleis\)/);
    const rzText = a.raeumzeitText || "";
    // « gesperrt » / « entfällt » : lu sûrement, sans nombre ; tout autre texte sans nombre : douteux.
    setze(`${p}.raeumzeitS`, a.raeumzeitS ?? (rzText && /^(gesperrt|entfällt|-)/i.test(rzText) ? rzText : null), rz, rzText !== "" && a.raeumzeitS == null && !/^(gesperrt|entfällt|-)/i.test(rzText));
    setze(`${p}.arbeiten`, a.arbeiten, seiteVon(s.zeilen, /^1\.2 Art der Arbeiten/));
    setze(`${p}.betriebsstelle`, a.betriebsstelle, seiteVon(s.zeilen, /^Betriebsstelle:/));
    setze(`${p}.strecke`, a.strecke, seiteVon(s.zeilen, /^VzG-Strecken Nr\./));
    const dauerSeite = seiteVon(s.zeilen, /^1\.4 Dauer der Arbeiten/);
    const dauer = zeitraeumeLesen(a.dauer);
    setze(`${p}.dauer`, a.dauer, dauerSeite, dauerSeite != null && (!dauer || !dauer.zeiten.length));
    if (dauerSeite != null && (!dauer || !dauer.zeiten.length)) hinweise.push({ code: dauer ? "lesung_dauer_nicht_lesbar" : "lesung_dauer_leer", abschnitt: i + 1 });
    const zuSpaet = erweitert ? nachAusserKraft(dauer, kopf.ausserKraft) : null;
    if (zuSpaet) hinweise.push({ code: "lesung_dauer_nach_ausserkraft", abschnitt: i + 1, ...zuSpaet });
    abschnitte1.push({ dauer });
  });

  const gleise = {};
  const zaehler = { agl: 0, ngl: 0 };
  const tabSeite = (art, re) => { const z = stuecke.filter((x) => x.art === art).flatMap((x) => x.zeilen).find((y) => re.test(y.text)); return z ? z.seite ?? null : null; };
  for (const s of stuecke) {
    if (s.art !== "agl" && s.art !== "ngl") continue;
    zaehler[s.art] += 1;
    const k = `${s.art}${zaehler[s.art]}`;
    const g = ergebnis.gleise.find((x) => `${x.art}${x.nr}` === k);
    if (!g) continue;
    const p = `gleise.${k}`;
    const ausschluss = ausschlussLesen(s.zeilen, erweitert);
    // Une case douteuse dans la colonne des mesures rend la mesure douteuse.
    const grenze = spaltenGrenze(s.zeilen.find((z) => KOPF_AUSSCHLUSS.test(z.text))) ?? Infinity;
    const massnahmeUnklar = s.zeilen.some((z) => /^[1-8] /.test(z.text) || /Absperrposten/.test(z.text) ? kaestchenDerZeile(z).some((kk) => kk.an == null && kk.x < grenze) : false);
    const angekreuzt = s.zeilen.find((z) => new RegExp(`^${g.massnahme} \\[X\\]`).test(z.text) || (g.massnahme === 8 && /^\[X\] Absperrposten|\[X\] Sicherungsposten/.test(z.text)));
    setze(`${p}.massnahme`, g.massnahme, angekreuzt ? angekreuzt.seite : s.zeilen[0].seite, massnahmeUnklar || g.angekreuzt.length > 1);
    const lageSeite = seiteVon(s.zeilen, /^(Lage der Arbeitsstelle|Betroffener Bereich des Nachbargleises)/);
    const mehrere = kmWerte(g.kmText).length > 2;
    setze(`${p}.kmVon`, g.kmVon, lageSeite, mehrere || g.kmAus === "abschnitt_1");
    setze(`${p}.kmBis`, g.kmBis, lageSeite, mehrere || g.kmAus === "abschnitt_1");
    setze(`${p}.name`, g.name, s.zeilen[0].seite);
    const roh28 = t28[k] && t28[k].vzul;
    const roh29 = t29[k] || {};
    setze(`${p}.vZulKmh`, g.vZulKmh, tabSeite("t28", /^v\s*zul/i), roh28 != null && g.vZulKmh == null);
    setze(`${p}.vArbeitKmh`, g.vArbeitKmh, tabSeite("t29", /^Geschwindigkeit \[km\/h\]/), roh29.v != null && g.vArbeitKmh == null);
    setze(`${p}.fahrten`, g.fahrten, tabSeite("t29", /^Fahrten(?!\s+entgegen)\b/), roh29.fahrten != null && g.fahrten == null);
    // Le sens : le formulaire écrit « Ja, aus beiden (Richtungen) » ; tout autre « Ja … » n'est pas lu.
    const ft = roh29.fahrten == null ? null : String(roh29.fahrten);
    let richtung = null;
    if (ft != null && /^Ja\b/.test(ft)) {
      if (/beiden/i.test(ft)) richtung = "beide";
      else hinweise.push({ code: "lesung_fahrtrichtung_nicht_lesbar", gleis: k, text: ft });
    }
    if (ft != null && /^Ja\b/.test(ft)) setze(`${p}.richtung`, richtung, tabSeite("t29", /^Fahrten(?!\s+entgegen)\b/), /^Ja\b/.test(ft) && richtung == null);
    let dauer = null;
    const di = s.zeilen.findIndex((z) => /^Dauer der Arbeiten/.test(z.text));
    if (di >= 0) {
      const teile = [s.zeilen[di].text.replace(/^Dauer der Arbeiten[^:]*:?\s*/, "")];
      for (let i = di + 1; i < s.zeilen.length && !/^(Sicherungsmaßnahme|Die Arbeiten werden|Beachte:|[1-8] \[|\[)/.test(s.zeilen[i].text); i += 1) teile.push(s.zeilen[i].text);
      dauer = zeitraeumeLesen(teile.filter(Boolean).join(" "));
      setze(`${p}.dauer`, dauer && dauer.zeiten.length ? dauer.text : null, s.zeilen[di].seite, Boolean(dauer) && !dauer.zeiten.length);
      if (!dauer || !dauer.zeiten.length) hinweise.push({ code: dauer ? "lesung_dauer_nicht_lesbar" : "lesung_dauer_leer", gleis: k });
      const zuSpaet = erweitert ? nachAusserKraft(dauer, kopf.ausserKraft) : null;
      if (zuSpaet) hinweise.push({ code: "lesung_dauer_nach_ausserkraft", gleis: k, ...zuSpaet });
    }
    if (erweitert) {
      // Le reste du tableau 2.9 : la page de la rangée ; « entfällt » est lu sûrement, tout autre texte sans nombre est douteux.
      for (const [feldName, reihe] of Object.entries(FELDER_29)) {
        const roh = roh29[reihe];
        const seite = tabSeite("t29", REIHEN_29_MEHR[reihe]);
        // Une case vide ne compte que là où le formulaire l'attend : Gleisabstand et Gleisbereich d'un Nachbargleis.
        const erwartet = g.art === "ngl" && (feldName === "gleisabstandM" || feldName === "seitlicherGleisbereichM");
        if (seite == null || (roh == null && !erwartet)) continue;
        if (roh != null && g[feldName] == null && /^(entfällt|-|–|—)$/i.test(String(roh).trim())) continue;
        setze(`${p}.${feldName}`, g[feldName] ?? null, seite, roh != null && g[feldName] == null);
      }
      if (roh29.lue != null) setze(`${p}.lueAusgeschlossen`, g.lueAusgeschlossen ?? null, tabSeite("t29", REIHEN_29_MEHR.lue), g.lueAusgeschlossen == null);
      if (g.arbeitsbreiteM != null) {
        const b = ((mehr29 && mehr29.breiten) || []).find((x) => x.nach === k);
        setze(`${p}.arbeitsbreiteM`, g.arbeitsbreiteM, (b && b.seite) ?? tabSeite("t29", REIHEN_29_MEHR.arbeitsbreite));
      }
      // « mit / ohne Reduzierung » : ne compte que si la Feste Absperrung est la mesure de la voie.
      const red = faReduzierungLesen(s.zeilen);
      if (red && s.art === "ngl" && (g.massnahme === 2 || g.massnahme === 3)) setze(`${p}.faMitReduzierung`, typeof red.wert === "boolean" ? red.wert : null, red.seite, red.wert === "unklar");
    }
    if (ausschluss.unklar.length) hinweise.push({ code: "lesung_ausschluss_unklar", gleis: k, anzahl: ausschluss.unklar.length });
    // La hiérarchie du Vordruck : une mesure de rang plus bas ne se choisit
    // qu'avec un Ausschlusskriterium coché pour chaque mesure au-dessus.
    if (ausschluss.gelesen && g.massnahme > 1) {
      const begruendet = new Set(ausschluss.angekreuzt.filter((e) => !e.immer).map((e) => e.massnahme));
      const offen = [];
      for (let n = 1; n < g.massnahme; n += 1) if (!begruendet.has(n)) offen.push(n);
      if (offen.length) hinweise.push({ code: "lesung_ausschluss_begruendung_fehlt", gleis: k, massnahme: g.massnahme, ohne: offen });
    }
    const stellen = betriebsstellenLesen(g.name);
    gleise[k] = { richtung, fahrtenText: ft, ausschluss, dauer, betriebsstellen: stellen };
  }

  // Ce qui a été vu des cases douteuses : la ligne, et la part d'encre si
  // le lecteur l'a gardée (siplaLesen.js, champ de page `unklareKaestchen`).
  const unklar = [];
  for (const z of zeilen) {
    if (!UNKLAR_TEXT.test(z.text)) continue;
    const stueck = [...stuecke].reverse().find((x) => x.zeilen.includes(z));
    const seite = seiten.find((x) => x.nr === z.seite);
    const roh = seite && seite.unklareKaestchen ? seite.unklareKaestchen.filter((b) => Math.abs((b.ym ?? b.y) - z.y) <= 6) : [];
    let bereich = stueck ? stueck.art : null;
    if (stueck && (stueck.art === "agl" || stueck.art === "ngl")) bereich = `${stueck.art}${stuecke.filter((x) => x.art === stueck.art && x.ab <= stueck.ab).length}`;
    unklar.push({ seite: z.seite ?? null, zeile: z.text, bereich, anteile: roh.map((b) => b.anteil) });
  }

  return { version: 1, felder, abschnitte1, gleise, unklar, hinweise };
}
