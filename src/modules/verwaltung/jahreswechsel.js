// ============================================================
//  P1 P37 (train 41, couloir LU) — LE PASSAGE D'ANNÉE DES COMPTES DE CONGÉS
//  (audit 18-H1/H4, QCM du propriétaire U1/U2 du 30.10.2026), réécrit le
//  14.11.2026 sur la base du train 39 (source fix/k1-urlaub-jahreswechsel
//  @b621430c68). TOUT est derrière `urlaub:jahreswechsel_18h` (AUS) :
//  `logic.js` n'appelle ces règles que clé AN ; AUS = le calcul d'aujourd'hui.
//
//  Ce que la base a déjà et qui reste la règle :
//   · AD-2 (11.11) : un report porte SON année (`uebertragJahr`) ; échu le
//     01.04, il reste perdu au changement d'année ;
//   · R5 = U3 (10.11) : au 01.04, seule la part NON consommée meurt
//     (`uebertragWirksam`).
//  Ce que P37 ajoute (clé AN) :
//   · 18-H1/H4 : au passage vers une année PLUS TARDIVE — même sans poche —
//     le nouveau report = max(0, reste de l'année quittée au 31.12) (même
//     droit du contrat `standard`, mêmes jours réellement pris `belegtDurch`
//     que l'écran) ; l'ancien report reste dans `uebertragJahre[an]`
//     (Rückweg) ; le `genommen` de l'année quittée va dans sa poche ; le
//     nouveau report appartient à l'année du compte (marque AD-2 retirée).
//   · U2 : à partir du report 2027, la déchéance du 01.04 ne joue que si un
//     avertissement est inscrit au compte AVANT le 01.04
//     (`uebertragHinweise[jahr]`) ; sans avertissement, le report vit et
//     entre au 31.12 dans le reste de l'année. Avant 2027 : comme aujourd'hui.
//  Fichier NEUF : `logic.js` et `repository.js` sont cités par numéro de ligne.
// ============================================================

import { urlaubAnspruchStandardFest } from "./urlaubSaisieFest.js"; import { volleMonate } from "./urlaubAnteilig.js"; import { ohneMonatZuFest } from "./urlaubMonatZu.js"; import { urlaubGenommenEffektiv, urlaubRest } from "./logic.js"; import { luAn, LU_SCHALTER } from "../abwesenheit/luSchalter.js";   // C2 23.12 : das Recht JEDES Jahres, wenn die Person bekannt ist

export const UEBERTRAG_HINWEIS_AB = 2027;
const ISO_TAG = /^\d{4}-\d{2}-\d{2}$/;

/** Fonction PURE (clé AN). `restAm(konto, now, standard, belegtDurch)` =
 *  `urlaubRest` de logic.js (passé en paramètre : pas d'import circulaire).
 *  Rend `{ konto, uebernommen, vonJahr, gewechselt }`. Sans poche et sans
 *  changement d'année, `konto` est l'objet reçu, inchangé. */
export function jahresUebergangRechnen(konto, jahr, { standard = null, belegtDurch = null, ma = null } = {}, restAm) {
  const k = konto || {};
  const ziel = +jahr || +k.jahr || new Date().getFullYear();
  const vonJahr = +k.jahr || null;
  if (vonJahr && ziel > vonJahr) return vorwaerts(k, vonJahr, ziel, standard, belegtDurch, restAm, ma);
  const poche = { ...(k.genommenJahre || {}) };
  const uebernommen = +poche[String(ziel)] || 0;
  const hist = { ...(k.uebertragJahre || {}) };
  const uebertragFrueher = vonJahr && ziel < vonJahr ? hist[String(ziel)] : undefined;
  if (!(uebernommen > 0) && uebertragFrueher == null) return { konto: k, uebernommen: 0, vonJahr, gewechselt: false };
  poche[String(ziel)] = 0;
  // Même année : la poche se replie SUR le compteur.
  if (!vonJahr || vonJahr === ziel) {
    return { konto: { ...k, jahr: ziel, genommen: (+k.genommen || 0) + uebernommen, genommenJahre: poche },
      uebernommen, vonJahr, gewechselt: false };
  }
  // Retour vers une année ANTÉRIEURE (le Rückweg d'un passage) : l'année
  // quittée range ses jours dans sa poche, l'année retrouvée reprend les
  // siens et, si le passage l'avait rangé, son report d'origine (de son année).
  poche[String(vonJahr)] = (+poche[String(vonJahr)] || 0) + (+k.genommen || 0);
  const neu = { ...k, jahr: ziel, genommen: uebernommen, genommenJahre: poche };
  const altesRecht = (k.anspruchJahre || {})[String(ziel)];   // das getippte Recht des unvollständigen Jahres kommt mit zurück
  if (altesRecht != null) { neu.anspruch = altesRecht; neu.anspruchJahre = { ...k.anspruchJahre }; delete neu.anspruchJahre[String(ziel)]; }
  if (uebertragFrueher != null) {
    delete hist[String(ziel)];
    neu.uebertrag = +uebertragFrueher || 0;
    neu.uebertragJahre = hist;
    neu.uebertragJahr = null;
  }
  return { konto: neu, uebernommen, vonJahr, gewechselt: true };
}

/** Le passage EN AVANT, une année après l'autre : un compte resté deux ans en
 *  arrière passe par l'année intermédiaire, avec son propre report. */
function vorwaerts(k, vonJahr, ziel, standard, belegtDurch, restAm, ma) {
  const poche = { ...(k.genommenJahre || {}) };
  const hist = { ...(k.uebertragJahre || {}) };
  let cur = { ...k };
  let restVorjahr = 0;
  const rechte = { ...(k.anspruchJahre || {}) }, verdraengt = { ...(k.verdraengtJahre || {}) };
  let uebernommen = 0;
  for (let y = vonJahr; y < ziel; y++) {
    // le reste de l'année y au 31.12 : un report d'une année antérieure y est
    // déjà jugé sur SON année (AD-2) et sa part consommée (R5).
    restVorjahr = restAm({ ...cur, jahr: y }, new Date(`${y}-12-31T12:00:00`), rechtImJahr(ma, y, standard), y === vonJahr ? belegtDurch : null);
    if (leer(cur.anspruch) && rechtImJahr(ma, y, standard) == null) restVorjahr = Math.max(0, restVorjahr);   // kein Recht erfasst : ein Minus wäre erfunden
    poche[String(y)] = (+poche[String(y)] || 0) + (+cur.genommen || 0);
    hist[String(y)] = +cur.uebertrag || 0;
    const neu = +poche[String(y + 1)] || 0;
    if (String(y + 1) in poche) poche[String(y + 1)] = 0;
    if (y + 1 === ziel) uebernommen = neu;
    // Ein Minus geht mit (Entscheid vom 30.11. und 23.12.2026 : « ein im Voraus genommener Urlaub wird übertragen »).
    cur = { ...cur, jahr: y + 1, genommen: neu, uebertrag: restVorjahr, uebertragJahr: null };
    if (belegtDurch && y === vonJahr) verdraengt[String(y)] = verdraengtImJahr(k, belegtDurch, y);
    if (eintrittsjahrGekuerzt(cur.anspruch, ma, y)) { rechte[String(y)] = cur.anspruch; cur.anspruch = ""; }
  }
  return { konto: { ...cur, genommenJahre: poche, uebertragJahre: hist, ...(Object.keys(rechte).length ? { anspruchJahre: rechte } : {}), ...(Object.keys(verdraengt).length ? { verdraengtJahre: verdraengt } : {}) }, uebernommen, vonJahr,
    gewechselt: true, uebertragAlt: +k.uebertrag || 0, uebertragNeu: cur.uebertrag, restVorjahr };
}

/** La ligne de Verlauf du passage d'année (clé AN) : l'ANCIEN report et le
 *  nouveau, à côté des jours déplacés — le Rückweg se lit. */
export function jahreswechselSpur(maId, wer, bisher, k, ueb) {
  return { aktion: "urlaub_jahreswechsel", akteur: wer, ref: { mitarbeiterId: maId, jahr: k.jahr },
    vorher: `${ueb.vonJahr || "?"}: genommen ${+bisher.genommen || 0} · Übertrag ${+bisher.uebertrag || 0}`,
    nachher: `${k.jahr}: genommen ${k.genommen} · Übertrag ${+k.uebertrag || 0}`,
    details: { mitarbeiterId: maId, vonJahr: ueb.vonJahr, jahr: k.jahr, uebernommen: ueb.uebernommen,
      genommenJahre: k.genommenJahre, uebertragAlt: +bisher.uebertrag || 0, uebertragNeu: +k.uebertrag || 0,
      ...(ueb.restVorjahr != null ? { restVorjahr: ueb.restVorjahr } : {}) } };
}

/** U2 — la date de l'avertissement inscrit pour le report de `jahr` (défaut :
 *  l'année du compte), ou `null`. */
export function uebertragHinweisAm(konto, jahr) {
  const k = konto || {};
  const v = (k.uebertragHinweise || {})[String(+jahr || +k.jahr || "")];
  return typeof v === "string" && ISO_TAG.test(v) ? v : null;
}

/** U1/U2 (clé AN) — l'expiration du report joue-t-elle à `now` ? `jahr` = l'année
 *  sur laquelle se juge le report (AD-2 : `uebertragJahrVon`), `verfaelltAm(jahr)`
 *  = le 01.04 (`logic.js#uebertragVerfaelltAm`). */
export function uebertragVerfallWirkt(konto, now, jahr, verfaelltAm) {
  const d = new Date(now);
  const am = verfaelltAm(jahr);
  if (d < new Date(`${am}T00:00:00`)) return false;
  if (jahr < UEBERTRAG_HINWEIS_AB) return true;
  const h = uebertragHinweisAm(konto, jahr);
  return !!h && h < am;
}

/** U2 — ce que le formulaire fait de l'avertissement saisi pour `jahr` :
 *  `undefined`/`null` = champ absent, rien ne change ; "" = retiré ;
 *  "AAAA-MM-JJ" = inscrit. Rend la nouvelle table `uebertragHinweise`, ou
 *  `null` si rien ne change. */
export function uebertragHinweisSetzen(bisher, jahr, am) {
  if (am === undefined || am === null) return null;
  const v = String(am).trim();
  if (v && !ISO_TAG.test(v)) throw new Error("Hinweisdatum ungültig (TT.MM.JJJJ)");
  const j = String(+jahr || "");
  const alt = { ...((bisher && bisher.uebertragHinweise) || {}) };
  if ((alt[j] || "") === v) return null;
  if (v) alt[j] = v; else delete alt[j];
  return alt;
}

/** Les faits d'abord : vrai SEULEMENT quand toutes les lectures ont réussi.
 *  Une lecture échouée rend `false` : aucun report ne s'écrit sur des faits absents. */
export function faktenSperre(lesungen) {
  return Promise.all(lesungen || []).then(() => true, () => false);
}

// ============================================================
//  C2-JAHRESWECHSEL (23.12.2026) — entschieden (DECISIONS-1223) :
//   · das Jahr nach einem unvollständigen Jahr beginnt mit dem GANZEN Jahresurlaub ;
//   · ein Dezember-Urlaub, der im Januar gebucht, gekürzt oder storniert wird, ändert auch den Übertrag ;
//   · ein negativer Übertrag bleibt möglich und zählt.
//  Bank : src/__tests__/jahreswechsel-1223/urlaub-ueber-neujahr.test.js
// ============================================================
const leer = (v) => v == null || String(v).trim() === "";
/** Das Recht des Jahres `jahr` : aus der Person, wenn sie bekannt ist, sonst der übergebene Standard. */
export function rechtImJahr(ma, jahr, standard = null) { return ma ? urlaubAnspruchStandardFest(ma, jahr) : standard; }
/** Ein GETIPPTES Recht, das nur für das Eintrittsjahr galt : Eintritt mitten im Jahr, und weniger als das Recht des Folgejahres.
 *  Ohne bekanntes ganzes Recht bleibt die getippte Zahl stehen — nichts wird erfunden. */
function eintrittsjahrGekuerzt(anspruch, ma, jahr) {
  if (leer(anspruch) || !ma) return false;
  const monate = volleMonate(ma.eintritt, null, jahr), ganz = rechtImJahr(ma, jahr + 1);
  return monate != null && monate < 12 && ganz != null && +anspruch < +ganz;
}
/** Buchung oder Storno im Jahr VOR dem Kontojahr : wie viel der Übertrag sich ändert (negativ = weniger Übertrag). Nur wenn der
 *  Wechsel dieses Jahres hier gebucht wurde (`uebertragJahre`) ; sonst ist der Übertrag von Hand gesetzt und bleibt. */
export function uebertragNachtrag(vorher, nachher, restAm, ma = null) {
  const j = +(nachher && nachher.jahr) - 1, k = String(j);
  if (!(j > 0) || (nachher.uebertragJahre || {})[k] == null) return 0;
  const recht = (vorher.anspruchJahre || {})[k] ?? vorher.anspruch;
  if (leer(recht) && ma && rechtImJahr(ma, j) == null) return 0;   // kein Recht bekannt : ein Minus wäre erfunden
  const damals = (x) => ({ jahr: j, anspruch: 0, uebertrag: +(x.uebertragJahre || {})[k] || 0, genommen: +(x.genommenJahre || {})[k] || 0, gebuchteAntraege: x.gebuchteAntraege });
  const am = new Date(`${k}-12-31T12:00:00`);
  return Math.round((restAm(damals(nachher), am) - restAm(damals(vorher), am)) * 1e6) / 1e6;
}
/** Wie viele gebuchte Tage des Jahres `jahr` ein stärkerer Fakt (Krank, Feiertag, Arbeit) zurückgegeben hat. */
function verdraengtImJahr(konto, belegtDurch, jahr) {
  const k = konto || {}, genommen = +k.jahr === jahr ? k.genommen : (k.genommenJahre || {})[String(jahr)];
  return ohneMonatZuFest(() => urlaubGenommenEffektiv({ jahr, genommen, gebuchteAntraege: k.gebuchteAntraege }, belegtDurch).verdraengt);
}
/** Eine Krankmeldung, die im Januar für einen Dezember-Urlaub kommt, gibt die Tage in den Übertrag zurück (§9 BUrlG) :
 *  der Unterschied zum Stand, der beim Jahreswechsel schon gerechnet war. Nur Lesen ; ohne diesen Stand 0. */
export function uebertragNachgereicht(konto, belegtDurch) {
  const k = konto || {}, j = +k.jahr - 1, damals = (k.verdraengtJahre || {})[String(j)];
  if (!belegtDurch || damals == null || (k.uebertragJahre || {})[String(j)] == null) return 0;
  return verdraengtImJahr(k, belegtDurch, j) - (+damals || 0);
}
/** Buchung/Storno : das Feld `uebertrag` mit dem Nachtrag des Vorjahres, oder {} wenn nichts zu ändern ist. */
export function uebertragDazu(vorher, nachher, ma = null) {
  const plus = luAn(LU_SCHALTER.JAHRESWECHSEL) ? uebertragNachtrag(vorher, nachher, urlaubRest, ma) : 0;
  return plus ? { uebertrag: Math.round(((+vorher.uebertrag || 0) + plus) * 1e6) / 1e6 } : {};
}
/** Verlauf : alter und neuer Übertrag, nur wenn er sich bewegt hat. */
export function uebertragSpur(vorher, nachher) {
  const a = +(vorher && vorher.uebertrag) || 0, b = +(nachher && nachher.uebertrag) || 0;
  return a === b ? {} : { uebertragAlt: a, uebertragNeu: b };
}
/** Formular : der Übertrag darf unter null gehen, die Differenz zur Basis gilt wie bei den anderen Feldern. */
export function uebertragFeld(konto, frisch) {
  const z = (v) => (v == null || v === "" ? null : +v);
  const neu = z(konto.uebertrag), alt = konto.basis ? z(konto.basis.uebertrag) : null;
  if (neu == null) return 0;
  return alt == null ? neu : (+frisch || 0) + (neu - alt);
}
/** Formular beim Jahreswechsel : wer das getippte Recht des Eintrittsjahres nicht angefasst hat, bekommt das ganze Jahr. */
export function anspruchFrei(ueb, bisher, konto) {
  return !!(ueb && ueb.gewechselt && ueb.konto.anspruch === "" && !leer(bisher && bisher.anspruch) && konto.basis && +konto.anspruch === +konto.basis.anspruch);
}
/** Die Tage des Übertrags, die am 01.04. gefallen sind. Ein Minus verfällt nicht. */
export function uebertragGefallen(konto, wirksam) { return Math.max(0, (+(konto && konto.uebertrag) || 0) - Math.max(0, wirksam)); }
/** Der Satz über der Liste : mit dem Jahreswechsel verfällt ein Übertrag nur nach einem Hinweis (U2), nicht « automatisch ». */
export function verfallSatz(satz) {
  return luAn(LU_SCHALTER.JAHRESWECHSEL) ? String(satz).replace("am 01.04 verfällt er automatisch, einmal dokumentiert.", "danach verfällt er nur, wenn der Mitarbeiter vor dem 01.04. darauf hingewiesen wurde.") : satz;
}
