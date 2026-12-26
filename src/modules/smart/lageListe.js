// ============================================================
//  S5-LAGE · 23.12.2026 — LA LAGE, LA BANDE ET LE BOUTON J SUR LA LISTE COMMUNE.
//  (V5 §2.2 et §2.3 ; ordre du Chef du 23.12. : même chose, même ordre, même chiffre partout ;
//   une chose réglée à un endroit disparaît partout.)
//
//  LA LISTE N'EST PAS CALCULÉE ICI : c'est `wasLiegtBei` (zwillingNeu/kern/liste.js, Z0). Ce fichier la range
//  pour trois vues : les horizons et les sept dimensions de la Lage, les phrases de la bande sur un écran, le
//  nombre du bouton J. PUR : ni lecture, ni écriture, ni horloge.
//
//  Clé josan:zwilling_eins_1223 ; éteinte, rien d'ici n'est appelé.
// ============================================================
import { wasLiegtBei, zielVon } from "../zwillingNeu/kern/liste.js"; import { zahlenVon } from "../zwillingNeu/kern/bestand.js";
import { teileAusApp } from "../zwillingNeu/kern/teile.js"; import { wortVon } from "../zwillingNeu/kern/worte.js"; import { ansichtenVon } from "../../lib/roles.js";
import { gruppeVon } from "../zwillingNeu/kern/info.js"; import { woText } from "../zwillingNeu/kern/gruppe.js";
import { berlinJetzt } from "../zwillingNeu/kern/zeit.js";
import { GRUPPEN } from "../gemeinsam/info/info.js";
import { zustandStand } from "../zwillingZustand/zustand.js";
import { orteZahl, wocheMitTag } from "../../lib/smart/startTag.js";
import { DIMENSION, DIMENSIONEN, dimensionVonRegel, dimensionZiel } from "../../lib/smart/dimensionen.js";
import { BEIFAHRER_GRUND, BEIFAHRER_MAX, fremderSatz, gleicheZusammen } from "../../lib/smart/beifahrer.js";
import { erfahrungSaetze, lehreOrte } from "../../lib/smart/erfahrungSaetze.js"; import { tagWort } from "../zwillingNeu/kern/zeit.js";
import { HORIZONT, horizontVon } from "../../lib/smart/lage.js";
import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js"; import { schalterAn } from "../../lib/schalterKarte.js"; import { VORWARNUNG } from "../zwillingNeu/kern/worte.js";

export const lageNeuAn = () => zwillingEinsAn();
const L = (x) => (Array.isArray(x) ? x : []);
const s = (x) => String(x ?? "").trim();

/**
 *  LA LISTE D'UN PROFIL, telle que l'app la tient déjà (kern/teile.js, aucune lecture de plus).
 *  `speicher` : le stockage du compte (« Später » y est rangé par compte, pas sous la clé nue de l'appareil).
 *  `dazu` : les Teile du direct que l'écran a lus ({ DRAN, FAELLE }) ; absents, la liste les dit « nicht gelesen ».
 */
export function lageListe({ drole, jetzt = Date.now(), speicher, dazu = {}, stand = zustandStand() }) {
  const l = wasLiegtBei({ profil: drole, teile: teileAusApp(drole, { jetzt, dazu, stand, speicher }), jetzt });
  return { ...l, profil: drole, gelesen: l.zahlen.offen !== null };
}

/** Un Leistungsnachweis s'ouvre dans l'onglet de sa règle (« Fehlend » pour « LN fehlt »), sur la semaine de la chose quand l'app la tient ; null = la porte ordinaire. */
export function lnZielVon(ziel, e, weeks) {
  if (!ziel || ziel.view !== "ln" || !ziel.unteransicht) return null;
  const w = e && e.tag ? wocheMitTag(weeks, e.tag) : null;
  return { view: "ln", unteransicht: ziel.unteransicht, ...(w ? { weekTag: w.tag } : {}) };
}

/**
 *  RADAR (Z4, 26.12.2026, Schlüssel smart:radar_1226) — « was ein Prüfer morgen finden würde ». Bisher nur Abweichungen und Dokumente ; ein Arbeitsunfall ohne Entscheidung über die
 *  Unfallanzeige (§ 193 SGB VII), ein gemeldetes Sicherheitsrisiko, eine fehlende Einweisung und eine nicht fertige Kontrolle standen nur in « Deine ganze Liste ».
 *  Was schon abgelaufen ist, « fehlt » nicht erst « in den nächsten Tagen » : es ist ein Befund. Ein Vorlauf (« Frist morgen ») gehört zu seiner Sache.
 */
export const RADAR_NEU = "smart:radar_1226";
export const radarNeuAn = () => { try { return schalterAn(RADAR_NEU) === true; } catch { return false; } };
const PRUEFUNG = new Set(["bg_anzeige_frist", "arbeitsunfall", "sicherheitsrisiko", "einweisung_fehlt", "kontrolle_offen", "nk_massnahme_fehlt"]), ABGELAUFEN = new Set(["nachweis_laeuft_ab", "nachweis_ablauf", "fahrzeug_tuev_laeuft_ab", "fuehrerschein_laeuft_ab"]);
function fuerPruefung(e) {
  const r = e.regel === VORWARNUNG && e.vor ? s(e.vor).replace(/^kompass:/, "").split(":")[0] : s(e.regel);
  return PRUEFUNG.has(r) || (ABGELAUFEN.has(r) && e.zustand === "ab") || dimensionVonRegel(r).id === DIMENSION.RADAR;
}
/** Die Worte des Radars, die gerade nicht gelesen sind : sein Kopf sagt es, statt still weniger zu zeigen. */
const RADAR_WORTE = new Set([...PRUEFUNG, "nk_bewertung_offen", "nk_frist_ueberschritten", "nk_wirksamkeit_offen", "dokument_auffaelligkeit"].flatMap((r) => [r, wortVon(r).thema]).filter(Boolean));
export const radarFehlt = (liste) => [...new Set(L(liste && liste.nichtGelesen).filter((x) => RADAR_WORTE.has(s(x))))];

/** La dimension d'une chose : ce que la règle dit ; un cas que seul le Planspiel calcule est du Zwilling. */
export function dimensionVon(e, radarNeu = radarNeuAn()) {
  if (e.art === "ablauf") return DIMENSION.KETTE;
  if (radarNeu && fuerPruefung(e)) return DIMENSION.RADAR;
  const d = dimensionVonRegel(e.regel);
  return e.art === "fall" && d.id === DIMENSION.KOMPASS ? DIMENSION.ZWILLING : d.id;
}

/**
 *  LA PREMIÈRE VUE (INFO-STANDARD § 2) : la même liste, rangée par urgence ; une cause = une ligne.
 *  Même cause : la même règle, la même phrase, la même raison, le même porteur. La ligne porte le nombre et s'ouvre sur chaque chose.
 *  `vorn` : trois à cinq lignes, celles qui portent les cinq choses choisies par la liste commune (`liste.vorn`), puis les suivantes. Ce que la personne porte elle-même d'abord, dans l'ordre de la liste.
 *  Rend [{ k, titel, anzahl, ursachen: [{ id, eintraege, vorn }] }], sans groupe vide ; la somme des `anzahl` = `liste.eintraege.length`.
 */
export const START_MIN = 3, START_MAX = 5;
export function lageStart(liste, jetzt) {
  const heute = berlinJetzt(jetzt).tag, alle = L(liste.eintraege), gewaehlt = new Set(L(liste.vorn).flatMap((e) => (L(e.ids).length ? e.ids : [e.id]))), m = new Map();
  for (const e of [...alle.filter((x) => x.meins !== false), ...alle.filter((x) => x.meins === false)]) {
    const k = gruppeVon(e, heute), id = [k, e.regel, e.zustand, e.was, e.warum, e.warumDu].map(s).join("|"), u = m.get(id);
    if (u) u.eintraege.push(e); else m.set(id, { id, k, eintraege: [e], vorn: false });
  }
  const gruppen = GRUPPEN.map(([k, titel]) => { const ursachen = [...m.values()].filter((u) => u.k === k); return { k, titel, anzahl: ursachen.reduce((n, u) => n + u.eintraege.length, 0), ursachen }; }).filter((g) => g.anzahl);
  const reihe = gruppen.flatMap((g) => g.ursachen), an = (l, max) => { for (const u of l) if (!u.vorn && reihe.filter((x) => x.vorn).length < max) u.vorn = true; };
  an(reihe.filter((u) => u.eintraege.some((e) => L(e.ids).concat(e.id).some((x) => gewaehlt.has(x)))), START_MAX); an(reihe, START_MIN);
  return gruppen;
}
/** Les lieux (ou personnes) d'une cause, chacun une fois : « A, B und 3 weitere Baustellen ». */
export function orteText(eintraege, max = 2) {
  return woText(eintraege, { max, sicht: max }) || "";
}
/** Quarante lignes « Musterstadt Gbf, Mi 23.12. » ne se distinguent pas : même lieu, même personne, même jour, même geste = une ligne avec son nombre. Rend [{ e, n }] ; la somme des n = le nombre de la cause. */
export function stellenVon(eintraege) {
  const m = new Map();
  for (const e of eintraege) { const k = s(e.wo) || s(e.person) ? [e.wo, e.person, e.wann, e.bis, e.geste, e.ziel && e.ziel.view].map(s).join("|") : e.id, x = m.get(k); if (x) x.n += 1; else m.set(k, { e, n: 1 }); }
  return [...m.values()];
}
/** La situation en une ou deux phrases : la journée d'après le plan (`tag` = dispoHeute ; null = pas lue : cela se tait, la liste dit ce qui manque), puis ce qui presse. */
export function lageSatz(gruppen, tag = null) {
  const n = (k) => (gruppen.find((g) => g.k === k) || { anzahl: 0 }).anzahl, jetzt = n("jetzt"), heute = n("heute"), aus = [];
  if (tag && tag.plan) {
    if (!tag.schichten) aus.push("Heute ist niemand eingeplant.");
    else { const b = orteZahl(tag.baustellen); aus.push(`Heute ${tag.leute === 1 ? "arbeitet 1 Person" : `arbeiten ${tag.leute} Personen`} auf ${b === 1 ? "einer Baustelle" : `${b} Baustellen`}${tag.unbestaetigt ? `, ${tag.unbestaetigt === 1 ? "eine Schicht ist" : `${tag.unbestaetigt} Schichten sind`} noch nicht bestätigt.` : ", alle Schichten sind bestätigt."}`); }
  }
  if (jetzt) aus.push(`${jetzt === 1 ? "Eine Sache ist" : `${jetzt} Sachen sind`} schon überfällig.`);
  if (heute) aus.push(`${heute === 1 ? "Eine Sache ist" : `${heute} Sachen sind`} heute noch zu retten.`);
  if (!jetzt && !heute && gruppen.length) aus.push("Heute muss nichts mehr gerettet werden.");
  return aus.join(" ");
}

/**
 *  CSS-BUERO, 26.12 : LES CHOSES (« Sachen »), une par ligne du Kompass, comme la phrase du haut les compte (« Bei dir liegen 34 Sachen »).
 *  Avant, les blocs d'en bas comptaient chaque fait : 107 sous 34, et quatre fois la même ligne. Rend [{ id, eintraege, n, dazu }] :
 *  `n` = lignes du Kompass qu'elle porte ; `dazu` = le Kompass ne la connaît pas (Aufgabe, cas calculé) ; `danach` = seulement pour plus tard. Sans file du Kompass : chaque entrée est une chose.
 */
export function sachenVon(liste) {
  const jetzt = L(liste.eintraege), spaeter = new Set(L(liste.danach)), alle = [...jetzt, ...spaeter], zeilen = L(liste.zeilen).filter((z) => L(z).length), jeFall = new Map(), m = new Map();
  zeilen.forEach((z, i) => z.forEach((f) => jeFall.set(s(f).toLowerCase(), i)));
  const kopf = zeilen.map((_, i) => i), wurzel = (i) => { while (kopf[i] !== i) i = kopf[i]; return i; };
  const ihre = alle.map((e) => [...new Set([e.id, ...L(e.ids)].map((x) => jeFall.get(s(x).toLowerCase())).filter((x) => x !== undefined))]);
  for (const z of ihre) for (const i of z.slice(1)) kopf[wurzel(i)] = wurzel(z[0]);   // une carte qui réunit quatre lignes : une seule chose, comptée quatre
  alle.forEach((e, i) => { const w = ihre[i].length ? wurzel(ihre[i][0]) : null, k = w === null ? e.id : `z${w}`, x = m.get(k); if (x) { x.eintraege.push(e); if (!spaeter.has(e)) x.danach = false; } else m.set(k, { id: e.id, eintraege: [e], n: w === null ? 1 : zeilen.filter((_, j) => wurzel(j) === w).length, dazu: w === null && !!L(liste.zeilen).length, danach: spaeter.has(e) }); });
  return [...m.values()];
}
const summe = (l) => l.reduce((n, x) => n + x.n, 0);
/** La même ligne, mot pour mot, une seule fois : ses faits s'ouvrent dessous, son nombre reste entier (A6, 26.12). */
export function gleicheEinmal(sachen) {
  const m = new Map();
  for (const x of sachen) { const e = x.eintraege[0], k = x.eintraege.length > 1 || e.art === "lehre" ? x : [e.regel, e.was, e.person, e.wo, e.wann].join("\u0000"), y = m.get(k); m.set(k, y ? { ...y, eintraege: [...y.eintraege, e], n: y.n + x.n, dazu: y.dazu && x.dazu, danach: y.danach && x.danach } : x); }
  return [...m.values()];
}
/** Heute, diese Woche, dieser Monat : chaque chose une fois, à son premier jour, dans l'ordre de la liste ; sans date, à part. */
export function horizonteVon(liste, jetzt) {
  const aus = { [HORIZONT.HEUTE]: [], [HORIZONT.WOCHE]: [], [HORIZONT.MONAT]: [], [HORIZONT.SPAETER]: [], [HORIZONT.OHNE]: [] }, um = new Date(jetzt).toISOString();
  for (const x of sachenVon(liste)) aus[horizontVon({ tag: x.eintraege.map((e) => s(e.tag)).filter(Boolean).sort()[0] || null }, um)].push(x);
  for (const h of Object.keys(aus)) aus[h] = gleicheEinmal(aus[h]);
  return aus;
}
/** Le nombre d'une liste de choses, compté comme la phrase du haut. */
export const sachenZahl = (sachen) => summe(L(sachen));
/** Die Fälle in diesen Sachen (« 7 × … », « Fehlende Rechnungen: 73 ») ; eine Vorwarnung zur selben Sache zählt nicht doppelt. */
export const faelleIn = (l) => L(l).reduce((n, x) => n + x.eintraege.reduce((m, e) => m + ((Number(e.anzahl) || 1) - (e.vorab || 0)), 0), 0);

/** S5, 24.12 : un titre replié dit ce qu'il contient (« Zwilling 3 », « Kette 2 » ne disaient rien au téléphone). La phrase dessous reste. */
export const DIMENSION_TITEL = Object.freeze({ zwilling: "Berechnete Fälle", vorschau: "Fehlt in den nächsten Tagen", assistent: "Deine offenen Aufträge an Wily", erfahrung: "Aus früheren Fehlern", kompass: "Deine ganze Liste", kette: "Laufende Abläufe", radar: "Für die nächste Prüfung" });
/** Une leçon, dans la forme d'une ligne de la Lage : la phrase entière de la personne (`roh`, jamais traduite), ses chantiers, le jour où l'un d'eux revient. Le domaine du profil d'abord. 26.12 : hier un nombre, sans une seule phrase à lire. */
const EIGEN = Object.freeze({ lnb: "ln", unterkunft: "unterkunft", material: "material", einsatzleiter: "plan" });
export function lehrenZeilen(lektionen, profil = "") {
  const mein = (x) => [x.bereich, ...L(x.bereiche)].includes(EIGEN[profil]);
  const l = L(lektionen).filter((x) => x && x.stand === "treffen" && s(x.text));
  return [...l.filter(mein), ...l.filter((x) => !mein(x))].map((x) => ({ id: `lehre:${x.id}`, art: "lehre", was: x.text, roh: true, wo: lehreOrte(x), wann: x.tag ? tagWort(x.tag) : null, schwere: "info", ids: [], anzahl: 1, ziel: x.ziel || { view: null }, geste: "Zur Lehre" }));
}
/** 26.12 : sous « Fehlt in den nächsten Tagen » se trouve aussi ce qui est déjà périmé ; une seconde phrase le dit (sous smart:radar_1226 il est au Radar : elle se tait). */
const DIMENSION_SATZ = Object.freeze({ vorschau: "Auch was schon abgelaufen ist, steht hier." });
/**
 *  LES SEPT DIMENSIONS, chacune avec son compte : tiré de la même liste, jamais d'un second calcul.
 *  `zahl` null = nicht gelesen. Le Kompass porte le nombre de la phrase du haut (`offen`, kern/bestand.js) ; `dazu` = ce que ce nombre ne compte pas, dit à part.
 */
export function dimensionenVon(liste, { auftraege, lektionen, offen = null, vorschau = null } = {}) {
  const alle = sachenVon(liste), ohne = (w) => L(liste.nichtGelesen).some((x) => s(x) === w);
  const nur = (f) => alle.map((x) => ({ ...x, eintraege: x.eintraege.filter(f) })).filter((x) => x.eintraege.length).map((x) => ({ ...x, id: x.eintraege[0].id }));
  const je = (id) => nur((e) => dimensionVon(e) === id), faelle = nur((e) => e.art === "fall"), kette = je(DIMENSION.KETTE), vor = vorschau || je(DIMENSION.VORSCHAU), radar = je(DIMENSION.RADAR);
  const auf = Array.isArray(auftraege) ? auftraege.filter((a) => a && s(a.stand) === "offen") : null, lehren = Array.isArray(lektionen) ? lehrenZeilen(lektionen, liste.profil).map((e) => ({ id: e.id, eintraege: [e], n: 1, dazu: false, danach: false })) : null;
  const eigen = alle.filter((x) => !x.dazu && !x.danach);
  // A6 26.12 : une règle que personne n'a lue n'est pas un 0. Ce qui manque se nomme, avec le geste qui le fait lire.
  const ungelesen = (id) => L(liste.themenOffen).filter((t) => t && !L(liste.laedt).includes(t.thema) && dimensionVon(t) === id).map((t) => ({ regel: t.regel, thema: t.thema, geste: wortVon(t.regel).geste, ziel: zielVon({ regel: t.regel }, liste.profil) }));
  const zahlVon = (id, l) => (!liste.gelesen || (!l.length && ungelesen(id).length) ? null : l.length);
  const zahl = {
    [DIMENSION.KOMPASS]: [liste.gelesen ? offen ?? zahlenVon(liste).offen : null, alle],
    [DIMENSION.VORSCHAU]: [zahlVon(DIMENSION.VORSCHAU, vor), vor],
    [DIMENSION.RADAR]: [zahlVon(DIMENSION.RADAR, radar), radar],
    [DIMENSION.KETTE]: [ohne("Laufende Abläufe") && !kette.length ? null : kette.length, kette],
    [DIMENSION.ZWILLING]: [ohne("Berechnete Fälle der Woche") ? null : faelle.length, faelle],
    [DIMENSION.ASSISTENT]: [auf ? auf.length : null, []],   // seine Zeilen stehen in `auftraege` : kein Fall der Liste, sondern ein Entwurf, der auf das Ja wartet (SMART-1)
    [DIMENSION.ERFAHRUNG]: [lehren ? lehren.length : null, lehren || []],
  };
  return DIMENSIONEN.map((d) => ({ id: d.id, wort: DIMENSION_TITEL[d.id] || d.wort, name: d.wort, ic: d.ic, satz: d.satz, zusatz: (d.id === DIMENSION.VORSCHAU && (vorschau || radarNeuAn()) ? null : DIMENSION_SATZ[d.id]) || null, zahl: zahl[d.id][0], sachen: gleicheEinmal(zahl[d.id][1]), eintraege: zahl[d.id][1].flatMap((x) => x.eintraege),
    dazu: d.id === DIMENSION.KOMPASS ? alle.length - eigen.length : 0, auftraege: d.id === DIMENSION.ASSISTENT ? auf || [] : [],
    ungelesen: d.id === DIMENSION.KOMPASS ? [] : ungelesen(d.id), schirm: d.id === DIMENSION.KOMPASS || d.id === DIMENSION.ASSISTENT ? null : dimensionZiel(d.id, ansichtenVon(liste.profil)) }));
}

const SCHWERE = (e) => (e.schwere === "rot" || e.dringend ? "rot" : e.schwere || "info");

/** Une chose de la liste, dans la forme que la bande sait montrer (JosanBand.jsx). */
export function satzAus(e, { anderswo = false } = {}) {
  return {
    id: e.id, regel: s(e.regel), dimension: dimensionVon(e), dimensionBekannt: true, ic: "", schwere: SCHWERE(e),
    text: e.was, ursache: [e.warum, e.folge].filter(Boolean).join(" ") || null, namen: [e.wo, e.wann].filter(Boolean), wochentag: null,
    anzahl: e.anzahl > 1 ? e.anzahl : null, aktion: { view: e.ziel.view, anker: e.ziel.anker || null, pfad: e.ziel.pfad || null },
    verantwortlichLabel: null, frist: null, abschluss: null, bis: e.bis, geste: e.geste, warumDu: e.warumDu, anderswo, eintrag: e,
  };
}

/**
 *  LA BANDE D'UN ÉCRAN. D'abord ce qui se règle ICI, dans l'ordre de la liste ; `zusatz` (les phrases du plan et de
 *  l'Erfahrung que seul cet écran connaît) ensuite, s'il reste une place ; elles ne sont pas dans la liste, donc dans aucun nombre. Rien ici : la chose la plus urgente d'ailleurs, avec son bouton,
 *  au lieu de « in deiner Lage wartet etwas ». Rien nulle part : elle se tait. La Lage porte déjà la liste.
 */
export function bandVon(liste, view, { zusatz = [], stumm = false } = {}) {
  const leer = { gelesen: true, grund: null, saetze: [], weitere: 0, anderswo: 0, stumm: 0, ohneFrist: 0 };
  if (!liste || !liste.gelesen) return { ...leer, gelesen: false, grund: BEIFAHRER_GRUND.NICHT_GELESEN };
  const alle = L(liste.eintraege), hier = alle.filter((e) => e.ziel && e.ziel.view === view), da = new Set(hier.map((e) => e.id));
  if (stumm) return { ...leer, grund: BEIFAHRER_GRUND.KOMPASS_HIER, anderswo: alle.length };
  // MAQUETTE 24.12. : « auf anderen Schirmen » zählt die Zeilen der Lage, von denen hier nichts steht, nicht die Fälle darin
  const nr = (e) => [e.id, ...L(e.ids)].map((i) => s(i).toLowerCase()), hierNr = new Set(hier.flatMap(nr)), woanders = L(liste.zeilen).length ? liste.zeilen.filter((z) => !L(z).some((i) => hierNr.has(i))).length : alle.length - hier.length;
  const reihe = [...hier.map((e) => satzAus(e)), ...L(zusatz).filter((x) => x && !da.has(x.id))];
  if (reihe.length) return { ...leer, saetze: reihe.slice(0, BEIFAHRER_MAX), weitere: Math.max(0, hier.length - BEIFAHRER_MAX), anderswo: woanders };
  // JUMEAU-1 24.12. : rien ici, la bande renvoie à la Lage ; elle dit donc le nombre de la Lage (« Bei dir liegen 21 Sachen »), plus les 75 cas que ces 21 lignes réunissent
  if (alle.length) return { ...leer, saetze: [satzAus(alle[0], { anderswo: true })], weitere: 0, anderswo: zahlenVon(liste).offen || alle.length };
  return { ...leer, grund: BEIFAHRER_GRUND.NICHTS };
}

/** Ce que seul cet écran connaît : les phrases du plan ouvert (sur le plan), puis les leçons de l'Erfahrung. */
export function zusatzVon(view, { planSaetze, lektionen, baustellen } = {}) {
  const e = erfahrungSaetze(lektionen, { view, baustellen });
  return gleicheZusammen([...(view === "plan" ? L(planSaetze) : []), ...(e.gelesen ? e.saetze : [])].map(fremderSatz).filter((x) => x.id));
}

/** Le bouton J : le compte de la liste, le même sur chaque écran que dans la Lage. `anderswo` : combien ne se règlent pas ici. Pas lu : pas de nombre. */
export function knopfVon(liste, band) {
  if (!band || !band.gelesen) return { gelesen: false, zahl: null, dringend: null, anderswo: null, beifahrer: band };
  const z = zahlenVon(liste, (e) => SCHWERE(e) === "rot");   // S5, 24.12 : les cas du Kompass, comme la pastille du menu ; le titre dit aussi les lignes, comme la Lage
  return { gelesen: true, zahl: z.faelle ?? z.offen, ...(z.faelle === undefined ? {} : { zeilen: z.offen }), dringend: z.rot, weitere: z.weitere || 0, anderswo: band.grund === BEIFAHRER_GRUND.KOMPASS_HIER ? 0 : band.anderswo, beifahrer: band };
}

/** « Später » : un report par fait que la ligne couvre (Z0, `eintrag.spaeter`) ; un fait qui change fait revenir la chose. */
export function spaeterFuer(e) {
  const f = L(e && e.spaeter).filter((x) => x && s(x.id));
  return f.length ? { ...f[0], ...(f.length > 1 ? { gleiche: f } : {}) } : null;
}

// ------------------------------------------------------------ LE MITARBEITER : la même liste (Z0), ses onglets pour écrans.
/** Sa liste, tirée de `lageMitarbeiter()` (ce que Heute tient déjà). Ici l'écran est un onglet ; ses pièces ont leur place dans Profil. */
export function lageListeMa({ lage, personId = null, jetzt = Date.now() }) {
  const l = wasLiegtBei({ profil: "mitarbeiter", personId, teile: { MA: lage || null }, jetzt }), um = (e) => ({ ...e, ziel: { ...e.ziel, view: e.ziel.reiter, anker: e.ziel.reiter === "profil" ? "ma-nachweise" : null } });
  return { ...l, eintraege: l.eintraege.map(um), vorn: l.vorn.map(um), danach: l.danach.map(um), gelesen: l.zahlen.offen !== null };
}
/** Sa bande : comme au bureau. Rien d'ouvert mais une source muette : elle le dit, elle ne fait pas croire que tout va bien. */
export function bandMa(liste, tab) {
  const b = bandVon(liste, tab), fehlt = L(liste && liste.nichtGelesen);
  if (b.grund !== BEIFAHRER_GRUND.NICHTS || !fehlt.length) return b;
  return { ...b, grund: null, saetze: [{ id: "ma-nicht-gelesen", regel: "", dimension: DIMENSION.KOMPASS, dimensionBekannt: true, ic: "", schwere: "info", text: "Wily konnte nicht alles lesen", ursache: null, namen: fehlt, wochentag: null, anzahl: null, aktion: null, verantwortlichLabel: null, frist: null, abschluss: null }] };
}
