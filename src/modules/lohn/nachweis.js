// ============================================================
//  LE NACHWEIS MENSUEL — cahier §6 (Bloc 2.4), Wortlaut 38
//
//  « Josan GmbH — Stundenzettel · Zusammenstellung » : le template vide
//  (docs/vorlagen/Vorlage_Nachweis_leer.pdf, décodé cellule par cellule dans
//  docs/VORLAGE-NACHWEIS.md) devient un CALCUL. Un exemplaire par Mitarbeiter
//  et par mois, rempli de SES valeurs — jamais un chiffre recopié d'ailleurs.
//
//  Ce module est PUR : il reçoit les Einsätze déjà flattenés (la porte de
//  confirmation et les statuts sont DÉJÀ dans e.wirk — rien de non confirmé,
//  de storniert ou de gelöscht n'arrive jusqu'ici avec zaehlt=true).
//
//  Les taux imprimés sur le template — ÜZ 25 % · NZ 25 % · SZ 50 % ·
//  FZ 100 % — sont les taux OFFICIELS de la maison ; ils restent réglables
//  (sd.nachweisSaetze) parce qu'aucun montant ne vit en dur (Wortlaut 37).
//
//  ÜZ (Überzeit) — TRANCHÉ le 04.08 (Wortlaut 46) : RÉGLABLE PAR
//  MITARBEITER. « azk » (défaut) : l'excédent au-delà du contrat est versé
//  au compte (Aufbau), pas payé en plus. « zuschlag » : il est PAYÉ avec la
//  majoration ÜZ et ne va PAS au compte — jamais les deux à la fois.
// ============================================================
import { dayDate, isoDay } from "../../lib/dates.js";
import { rateFor, zuschlaegeFuer, maByName, zusatzFuer, kategorienLohn, ueberzeitZuschlagFuer, geldLinie, zuschlagPflicht, istEinsatz, ZUSCHLAG_DEF } from "../../lib/lohn.js";
import { funktionsCode, funktionsLabel, FUNKTIONS_KATALOG, ZEIT_KATEGORIEN, zeitKategorie } from "../../lib/funktionen.js";
import { vertragMitVolumen, vertragsart, zuschlaegeErlaubt, azkMonat, ueberzeitRegel } from "../../lib/vertrag.js";

export const NACHWEIS_SAETZE_STANDARD = { uez: 25, nz: 25, sz: 50, fz: 100 };

// ============================================================
//  DÉCISION WILFRID 07.08 (JOSAN-P0-005) — « je dois pouvoir einstellen cela
//  dans l'app » : UNE SEULE SOURCE pour les pourcentages, réglable.
//
//  L'écart historique : le gabarit imprimait FZ 100 %, la paie appliquait la
//  règle `z-fei` à 125 % — 36 € d'écart sur une journée de 8 h à 18 €/h, deux
//  documents officiels en désaccord. Wilfrid a tranché : le taux se règle dans
//  l'app, et il gouverne LES DEUX documents.
//
//  Concrètement : NZ, SZ et FZ du Nachweis sont DÉRIVÉS des règles de
//  Zuschlag actives (`sd.zuschlaege.regeln`) — celles que la paie applique et
//  que le panneau Konditionen édite. Le champ du panneau écrit la règle ; la
//  règle nourrit la paie ET le Nachweis. Plus deux tables, plus d'écart
//  possible. `NACHWEIS_SAETZE_STANDARD` ne sert plus que de filet quand une
//  règle est absente ou désactivée. ÜZ n'est pas une règle horaire (c'est le
//  régime AZK/zuschlag) : il reste réglé par `sd.nachweisSaetze.uez`.
// ============================================================
/** Le pourcentage que la PAIE applique pour un type de règle, ou `null`.
 *
 *  CONSTAT G10 — TRANCHÉ PAR WILFRID LE 08.08 : ON NE CHANGE RIEN.
 *  Une règle DÉSACTIVÉE (et non pas absente) rend `null`, et le repli
 *  réinstalle le taux du gabarit — FZ 100 % — sur le Nachweis, pendant que
 *  la paie, elle, ne verse rien. Le Stundenzettel annonce donc une
 *  majoration que la fiche de paie ignore.
 *
 *  Question posée : le Nachweis doit-il afficher 0 % quand la règle est
 *  éteinte ? Réponse : NON. Le gabarit reste la référence du document
 *  client ; éteindre une règle de PAIE ne réécrit pas le taux imprimé.
 *  Le comportement ci-dessous est donc voulu, et non une omission. */
function prozAusRegeln(sd, typ, tag = null) {
  const Z = (sd && sd.zuschlaege) || ZUSCHLAG_DEF;
  const r = (Z.regeln || []).find((x) => x && x.aktiv !== false && x.typ === typ
    && (tag == null || (Array.isArray(x.tage) && x.tage.includes(tag))));
  return r && r.proz != null && r.proz !== "" ? Number(r.proz) : null;
}

export const nachweisSaetze = (sd) => {
  const nz = prozAusRegeln(sd, "nacht");
  const sz = prozAusRegeln(sd, "tag", 6);       // 6 = dimanche dans ce catalogue
  const fz = prozAusRegeln(sd, "feiertag");
  return {
    uez: (sd && sd.nachweisSaetze && sd.nachweisSaetze.uez != null && sd.nachweisSaetze.uez !== "")
      ? +sd.nachweisSaetze.uez : NACHWEIS_SAETZE_STANDARD.uez,
    nz: nz != null ? nz : NACHWEIS_SAETZE_STANDARD.nz,
    sz: sz != null ? sz : NACHWEIS_SAETZE_STANDARD.sz,
    fz: fz != null ? fz : NACHWEIS_SAETZE_STANDARD.fz,
  };
};

/** VMA (Verpflegungsmehraufwand) : dû à partir de `vmaAbStunden` nettes par
 *  jour (règle allemande des 8 h), au taux réglé — rien en dur. */
export const VMA_STANDARD = { satz: 14, abStunden: 8 };
export const vmaRegel = (sd) => ({ ...VMA_STANDARD, ...((sd && sd.vma) || {}) });

const H = (min) => Math.round((min / 60) * 100) / 100; // minutes → heures (2 déc.)
const R2 = (x) => Math.round(x * 100) / 100;

/** Test final 11.08 · DÉFAUT n°66 — L'EN-TÊTE ANNONÇAIT UN CONTRAT QUE LA
 *  PAGE CONTREDISAIT.
 *
 *  Le libellé du catalogue porte un NOMBRE : « Vollzeit 168 h ». Bloc 12 dit
 *  que ce nombre n'est qu'un défaut (« Tous les volumes doivent rester
 *  configurables », `sd.vertragStunden`) — mais `vertragMitVolumen` ne
 *  remplace que `stunden`, jamais le `label`. Mesuré à l'écran le 11.08 avec
 *  un Vollzeit réglé à 60 h : l'en-tête écrivait **Vollzeit 168 h** pendant
 *  que le panneau AZK, sur la MÊME page, comptait **Sollstunden 60**.
 *
 *  Sur un document remis au Mitarbeiter, deux nombres qui se contredisent
 *  sous les yeux du lecteur. L'écran Stundenlöhne avait déjà tranché la
 *  bonne forme : « Vollzeit 168 h → 60 h ». On l'adopte.
 *
 *  Le Soll du bureau garde son libellé nu (« Büro-Soll ») : il ne porte aucun
 *  nombre, donc il n'en contredit aucun — n°63 vaut toujours. */
const vertragStand = (v) => {
  const katalog = vertragsart(v && v.id);
  const soll = +(v && v.stunden);
  return (katalog && katalog.label === v.label
    && Number.isFinite(soll) && soll !== katalog.stunden)
    ? `${v.label} → ${soll} h`
    : v.label;
};

/** Les paniers d'heures Zuschlag d'un Einsatz — on réutilise le MÊME moteur
 *  de fenêtres que la paie (zuschlaegeFuer), pour que le Nachweis et le Lohn
 *  ne racontent jamais deux histoires. rate=1 : seuls les h nous servent.
 *
 *  Test final 11.08 · DÉFAUT n°65 — LE MOTEUR ÉTAIT COMMUN, LE RÉSULTAT NON.
 *
 *  Cette fonction rendait `R2(out.nz)` : les heures étaient ARRONDIES ICI,
 *  et l'argent calculé ensuite SUR L'ARRONDI (`zuschlagBasis += z.nz * satz`).
 *  Mesuré à l'écran sur une seule Schicht — So 09.08, 18:00-02:00 :
 *
 *      SZ   5,625 h → arrondi 5,63 → 5,63 × 18 × 50 % = 50,67 €
 *                     exact  5,625 → 5,625 × 18 × 50 % = 50,63 €   (Lohn-Monat)
 *      NZ   2,8125 h → arrondi 2,81 → 12,65 €   ·   exact → 12,66 €
 *
 *  Le Nachweis est le document REMIS au Mitarbeiter ; le Lohn-Monat est ce
 *  qui est PAYÉ. Les deux ne pouvaient plus se réconcilier, et l'écart
 *  grandit avec chaque Schicht majorée du mois.
 *
 *  L'arrondi n'a rien à faire dans la donnée : il appartient à l'AFFICHAGE.
 *  On rend donc les heures EXACTES — `fh()` (écran) et le gabarit PDF
 *  arrondissent chacun au moment de peindre, et l'argent, lui, se calcule
 *  une seule fois, sur la vraie durée. */
function zuschlagStunden(sd, e, date) {
  const zu = zuschlaegeFuer(sd, e, date, 1);
  const out = { nz: 0, sz: 0, fz: 0 };
  for (const r of zu.list || []) {
    // Les règles configurables portent un TYP : nacht → NZ ; tag(dimanche)
    // → SZ ; feiertag → FZ. Une règle Samstag n'a pas de colonne au template.
    if (r.name === "Nachtzuschlag") out.nz += r.h;
    else if (r.name === "Sonntagszuschlag") out.sz += r.h;
    else if (r.name === "Feiertagszuschlag") out.fz += r.h;
  }
  return out;
}

const TAGE_KURZ = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

/** LE GÉNÉRATEUR. Entrées :
 *   monat        — "YYYY-MM"
 *   name         — le Mitarbeiter (nom du plan)
 *   sd           — normSd (loehne, funktionsZusaetze, zuschlaege, vma, nachweisSaetze)
 *   einsaetze    — allEinsaetze(data) : flatten complet, wirk inclus
 *   kategorien   — [{datum:"YYYY-MM-DD", kuerzel:"UP|Krank|Urlaub|Feiertag", stunden}]
 *                  (saisies Verwaltung : Schulungen, Krankmeldungen, Urlaube…)
 *   azkVormonat  — le solde AZK du mois précédent (chaîne du template)
 *
 *  Sortie : { kopf, zeilen, zaehler, lohnkosten, azk, kontrollen } — chaque
 *  section du template, prête à imprimer. */
/** `sollStunden` — Wortlaut n°143 (09.08) : « l azk doit etre independant .. c
 *  est deux procedures differentes ». Le Nachweis Büro ne se juge PAS contre le
 *  volume du contrat de chantier : sans cette bascule, 32 h de bureau comparées
 *  à 168 h affichaient une sous-couverture de 136 h et un AZK massivement
 *  négatif — un compte-temps faux sur un document officiel. Le Soll du bureau
 *  vient de ses propres Konditionen (`bueroSoll().monat`). `null` = le contrat
 *  décide, comme avant. */
/** `ohneEigenenSoll` — Test final 11.08 · DÉFAUT n°63. Le repli « null = le
 *  contrat décide » est juste pour le Nachweis Baustelle, et FAUX pour celui du
 *  bureau : tant que les Konditionen Büro ne sont pas saisies, 7,5 h de bureau
 *  se jugeaient contre les 168 h du contrat de CHANTIER — Unterdeckung de
 *  160,5 h et AZK NEU −160,5 sur un document officiel. Mesuré en production.
 *  Mettre le Soll à 0 ne vaut pas mieux : l'écart deviendrait un Aufbau de
 *  +7,5 h, un crédit d'heures tout aussi imaginaire.
 *  Sans Soll propre, il n'y a pas d'AZK — on le DIT au lieu de l'inventer. */
/** `ist` — RETEST P0 · DÉFAUT n°275 (19.08). Le constat de Durchführung
 *  (`state:ist`, `{ [einsatzId]: { st, von, bis } }`) : quand une Ist-Zeit est
 *  TRANCHÉE, elle remplace le plan — c'est déjà ce que fait la porte de paie
 *  depuis toujours (`lohnEinsatz` → `lohnVoll`). Ce document ne le savait pas
 *  et imprimait 7,5 h · 165,00 € là où l'homme était payé 4 h · 88,00 €.
 *  L'autorité de la substitution est UNE : `lib/lohn.js#istEinsatz`. */
export function nachweisMonat({ monat, name, sd, einsaetze = [], kategorien = [],
  azkVormonat = 0, sollStunden = null, ohneEigenenSoll = false, ist = {} }) {
  const ma = maByName(sd, name) || { name };
  // Bloc 12 : le Soll vient du contrat, mais son VOLUME reste réglable
  // (sd.vertragStunden) — le catalogue ne fournit que les défauts.
  const vertragRoh = vertragMitVolumen(ma, sd);
  // n°143 : un Soll imposé remplace le volume du contrat — c'est ainsi que le
  // document Büro se juge contre SON propre Soll, sans toucher au reste.
  const vertrag = (+sollStunden > 0)
    ? { ...(vertragRoh || { label: "Büro" }), stunden: +sollStunden, label: "Büro-Soll" }
    // n°63 : un document sans Soll propre n'emprunte PAS celui du chantier.
    : ohneEigenenSoll ? null : vertragRoh;
  const saetze = nachweisSaetze(sd);
  const vma = vmaRegel(sd);
  const mitZuschlag = zuschlaegeErlaubt(ma);

  // ---------- 1. Les lignes journalières : les Einsätze du mois ----------
  const zeilen = [];
  for (const e of einsaetze) {
    if (e.name !== name || !e.monday) continue;
    const d = dayDate(e.monday, e.tag);
    if (!d || isoDay(d).slice(0, 7) !== monat) continue;
    if (!e.wirk || !e.wirk.zaehlt) continue; // storniert / gelöscht / non confirmé : dehors
    // n°275 : à partir d'ici, `eff` — le réel constaté quand il est tranché,
    // le plan sinon. Toute la ligne (plage, pause, heures, Zuschläge, VMA) se
    // bâtit sur LUI : une heure qui n'a pas été travaillée ne s'imprime pas,
    // et une fenêtre de nuit qu'on n'a pas atteinte ne se majore pas.
    const { e: eff } = istEinsatz(e, (ist || {})[e.id]);
    const code = funktionsCode(e.funktion);
    // n°233 : le Stundenzettel lisait `e.wirk.zuschl` — toujours faux pour un
    // Ausfall bezahlt. Il documentait donc NZ/SZ/FZ à « — » pendant que la
    // ligne de paie et le DATEV les versaient (mesuré : 558,00 € contre
    // 621,29 €, le même mois, le même homme). Une seule question, posée par
    // `zuschlagPflicht`, qui connaît la case des Konditionen.
    const zs = zuschlagPflicht(e.wirk) ? zuschlagStunden(sd, eff, d) : { nz: 0, sz: 0, fz: 0 };
    const std = H(eff.net);
    zeilen.push({
      art: "einsatz", datum: isoDay(d), tagKurz: TAGE_KURZ[d.getDay() === 0 ? 6 : d.getDay() - 1],
      als: code ? funktionsLabel(code) : "", code,
      von: eff.von || "", bis: eff.bis || "", pause: eff.net && eff.von && eff.bis ? R2(H((parseHMdiff(eff.von, eff.bis)) - eff.net)) : 0,
      std, uez: 0, ...zs,
      baustelle: e.baustelle || "", anr: e.anr || "",
      vma: std >= vma.abStunden ? vma.satz : 0,
      ausfall: /Ausfall/.test(e.wirk.label || ""), // documentée comme telle, jamais comme prestation
    });
  }
  // ---------- …plus les catégories sans code (UP, Krank, Urlaub, Feiertag) ----------
  for (const k of kategorien) {
    const z = zeitKategorie(k.kuerzel);
    if (!z || String(k.datum || "").slice(0, 7) !== monat) continue;
    const d = new Date(k.datum + "T00:00:00");
    zeilen.push({
      art: "kategorie", datum: k.datum, tagKurz: isNaN(d) ? "" : TAGE_KURZ[d.getDay() === 0 ? 6 : d.getDay() - 1],
      als: z.kuerzel, code: null, kategorie: z.id,
      // n°71 : le suivi Büro est JOUR APRÈS JOUR — von/bis voyagent
      // jusqu'à la ligne du template quand la saisie les porte.
      von: k.von || "", bis: k.bis || "", pause: 0,
      std: R2(+k.stunden || 0), uez: 0, nz: 0, sz: 0, fz: 0,
      baustelle: z.name, vma: 0, // une catégorie n'ouvre jamais un VMA
      // n°111 : quand deux catégories se disputaient le jour, on en payait
      // DEUX. Une seule compte désormais — et la ligne dit laquelle a cédé,
      // sinon le lecteur croit que l'autre n'a jamais existé.
      verdraengt: k.verdraengt || null,
    });
  }
  zeilen.sort((a, b) => a.datum.localeCompare(b.datum));

  // ---------- 2. Le damier des compteurs ----------
  const zaehler = { funktionen: {}, kategorien: {} };
  for (const f of FUNKTIONS_KATALOG) zaehler.funktionen[f.code] = 0;
  for (const z of ZEIT_KATEGORIEN) zaehler.kategorien[z.id] = 0;
  for (const z of zeilen) {
    if (z.art === "einsatz" && z.code) zaehler.funktionen[z.code] = R2(zaehler.funktionen[z.code] + z.std);
    else if (z.art === "kategorie") zaehler.kategorien[z.kategorie] = R2(zaehler.kategorien[z.kategorie] + z.std);
  }

  // ---------- 3. Le panneau Lohnkosten ----------
  // JOSAN-P0-004 : le barème du Zusatz se résout comme dans la PAIE — individuel
  // d'abord (`lohnRec.zusaetze[code]`), global ensuite. Auparavant le Nachweis
  // ne lisait que le global, et le Stundenzettel contredisait la fiche de paie.
  const lohnRec = (sd.loehne || {})[ma.id] || {};
  const grundsatz = Number(lohnRec.std || 0);
  const einsatzStd = R2(zeilen.filter((z) => z.art === "einsatz").reduce((s, z) => s + z.std, 0));
  // n°64 (standard) + n°104 (réglable) : le Krank n'est PAYÉ qu'en Vollzeit,
  // sauf réglage contraire dans le panneau Vertragsart × catégorie
  // (sd.absenzRegeln). zk.bezahlt reste le verrou dur : AZK Auf/Ab ne se
  // paient JAMAIS, quel que soit le réglage.
  // n°224 : la règle vit dans lib/lohn.js#kategorienLohn — UNE autorité que
  // le Lohn-Monat lit aussi. Deux documents, un moteur.
  const katLohn = kategorienLohn(sd, ma, zeilen
    .filter((z) => z.art === "kategorie").map((z) => ({ kuerzel: z.als, stunden: z.std })));
  const kategorieBezahlt = katLohn.stunden;

  // Grundlohn : TOUTES les heures payées (Einsätze + catégories payées) au taux nu.
  const grundStunden = R2(einsatzStd + kategorieBezahlt);
  // AUDIT 06.08 (JOSAN-P1-014) — L'AZK-IST COMPTE LES HEURES, PAS LES EUROS.
  // n°104, mot pour mot : « Une catégorie non payée reste DOCUMENTÉE (lignes,
  // damier, AZK-Ist) — seul l'argent ne suit pas. » L'écran le répète
  // (LohnBereich : « Unbezahlt bleibt trotzdem dokumentiert »).
  // Or l'AZK-Ist valait `grundStunden`, qui n'additionne que les catégories
  // PAYÉES. Conséquence : Lili en Teilzeit 80 h travaille 72 h et est malade
  // 8 h ; le Krank n'étant pas payé en Teilzeit (n°64), l'Ist tombait à 72 et
  // `azkMonat` prélevait **8 h de son compte temps parce qu'elle a été
  // malade**. Un jour d'arrêt lui coûtait des heures.
  // AZK Auf/Ab sont exclus : ce sont les MOUVEMENTS du compte, les compter
  // dans l'Ist serait circulaire.
  const azkKategorien = R2(zeilen
    .filter((z) => z.art === "kategorie" && !["azk_auf", "azk_ab"].includes(z.kategorie))
    .reduce((s, z) => s + z.std, 0));
  const azkIstStunden = R2(einsatzStd + azkKategorien);
  // n°230 : chaque `summe` ci-dessous est une LIGNE D'ARGENT (une Lohnart du
  // mois). Son arrondi ne s'écrit plus ici : il vit dans
  // `lib/lohn.js#geldLinie`, la même autorité que lit la porte de la paie.
  // Le résultat est identique au centime près — c'était déjà le bon niveau
  // d'arrondi — mais la garantie n'est plus une coïncidence : si la règle
  // change, les deux documents bougent ensemble.
  const lohnkosten = {
    grundlohn: { stunden: grundStunden, satz: grundsatz, summe: geldLinie(grundStunden * grundsatz) },
    funktionen: {},   // par code : la ligne ne porte que le ZUSATZ (le Grundlohn est déjà compté)
    kategorien: {},   // UP/Krank/Urlaub/Feiertag : mémo des heures (déjà dans grundlohn)
    zuschlaege: {},   // ÜZ/NZ/SZ/FZ : heures × (Grundlohn+Zusatz moyen) × %
    vma: geldLinie(zeilen.reduce((s, z) => s + (z.vma || 0), 0)),
  };
  for (const f of FUNKTIONS_KATALOG) {
    const std = zaehler.funktionen[f.code];
    const zusatz = zusatzFuer(f.code, lohnRec, sd);
    if (std || zusatz) lohnkosten.funktionen[f.code] = { stunden: std, zusatz, summe: geldLinie(std * zusatz) };
  }
  // n°224 : les lignes par catégorie viennent du MÊME moteur (`katLohn.je`) —
  // heures documentées même quand la catégorie n'est pas payée (n°104).
  lohnkosten.kategorien = katLohn.je;
  // Zuschläge : le taux horaire de référence d'une heure majorée est celui de
  // la ligne qui l'a produite (Grundlohn + Zusatz du code exercé ce jour-là).
  const zuschlagBasis = { uez: 0, nz: 0, sz: 0, fz: 0 }; // € de base cumulés (h × satz)
  for (const z of zeilen) {
    if (z.art !== "einsatz") continue;
    const satz = ma.id ? rateFor(sd, ma.id, z.als) : grundsatz;
    zuschlagBasis.nz += z.nz * satz; zuschlagBasis.sz += z.sz * satz; zuschlagBasis.fz += z.fz * satz;
  }
  for (const key of ["uez", "nz", "sz", "fz"]) {
    const stunden = R2(zeilen.reduce((s, z) => s + (z[key] || 0), 0));
    const summe = mitZuschlag ? geldLinie(zuschlagBasis[key] * saetze[key] / 100) : 0;
    lohnkosten.zuschlaege[key] = { stunden, prozent: saetze[key], summe };
  }
  const zulagenSumme = geldLinie(Object.values(lohnkosten.funktionen).reduce((s, x) => s + x.summe, 0)
    + Object.values(lohnkosten.zuschlaege).reduce((s, x) => s + x.summe, 0));
  lohnkosten.stdUndZulagen = geldLinie(lohnkosten.grundlohn.summe + zulagenSumme);
  lohnkosten.gesamt = geldLinie(lohnkosten.stdUndZulagen + lohnkosten.vma);

  // ---------- 4. Überzeit & la chaîne AZK (Wortlaut 46) ----------
  // Régime « zuschlag » : l'excédent au-delà du contrat est PAYÉ majoré et ne
  // va PAS au compte — l'AZK ne voit que les heures jusqu'au Soll. Régime
  // « azk » (défaut) : l'excédent part en Aufbau, la ligne ÜZ reste à zéro.
  const regel = ueberzeitRegel(ma);
  // n°229 : LE calcul « l'excédent est payé à l'ÜZ » vit dans
  // lib/lohn.js#ueberzeitZuschlagFuer — la porte de la paie (berechneLohnMonat
  // et l'écran legacy) lit la MÊME fonction avec les MÊMES entrées. Avant, ce
  // document annonçait 22,50 € que le Lohn-Monat/DATEV ne connaissait pas.
  const uezRec = ueberzeitZuschlagFuer({ vertrag, regel, erlaubt: mitZuschlag,
    grundStunden, satz: grundsatz, prozent: saetze.uez });
  if (uezRec) {
    lohnkosten.zuschlaege.uez = { stunden: uezRec.stunden, prozent: saetze.uez,
      summe: uezRec.summe };
    // …et les totaux suivent la ligne qui vient de naître.
    const zulagenNeu = geldLinie(Object.values(lohnkosten.funktionen).reduce((s, x) => s + x.summe, 0)
      + Object.values(lohnkosten.zuschlaege).reduce((s, x) => s + x.summe, 0));
    lohnkosten.stdUndZulagen = geldLinie(lohnkosten.grundlohn.summe + zulagenNeu);
    lohnkosten.gesamt = geldLinie(lohnkosten.stdUndZulagen + lohnkosten.vma);
  }
  // n°227 : un mois sans la moindre saisie sur CE Mitarbeiter (sa seule
  // « ligne » est un férié auto-généré du calendrier) ne meut PAS le compte —
  // le solde traverse, et il le dit. La règle vit ICI, une fois : le panneau,
  // la chaîne, le journal et la série PDF lisent tous le même azk.
  const gefuehrt = zeilen.some((z) =>
    z.art === "einsatz" || (z.art === "kategorie" && z.kategorie !== "feiertag"));
  const azk = vertrag && gefuehrt
    ? azkMonat({ soll: vertrag.stunden,
        ist: regel === "zuschlag" ? Math.min(azkIstStunden, vertrag.stunden) : azkIstStunden,
        vormonat: azkVormonat })
    : vertrag
    ? { soll: vertrag.stunden, ist: azkIstStunden, vormonat: +azkVormonat || 0,
      aufbau: 0, abbau: 0, neu: +azkVormonat || 0,
      unterdeckung: (+azkVormonat || 0) < 0, nichtGefuehrt: true }
    // n°63 : deux silences différents — « aucun contrat » et « pas de Soll
    // pour CE document ». Le compte ne bouge ni dans un cas ni dans l'autre,
    // mais l'écran doit pouvoir nommer la bonne cause.
    : { soll: 0, ist: azkIstStunden, vormonat: +azkVormonat || 0, aufbau: 0, abbau: 0,
      neu: +azkVormonat || 0, unterdeckung: false,
      ohneVertrag: !ohneEigenenSoll, ohneBueroSoll: !!ohneEigenenSoll };

  // ---------- 5. L'en-tête + les contrôles du template ----------
  const zusatzStunden = R2(Object.values(lohnkosten.funktionen).filter((x) => x.zusatz).reduce((s, x) => s + x.stunden, 0));
  const kopf = {
    firma: "Josan GmbH", titel: "Stundenzettel – Zusammenstellung",
    mitarbeiter: ma.name, monat, jahr: monat.slice(0, 4),
    // n°63 : le document Büro imprimait « Vollzeit 168 h » — le contrat de
    // CHANTIER — en tête d'un relevé de bureau. Il dit maintenant ce qui manque.
    standArbeitsvertrag: vertrag ? vertragStand(vertrag) : (ohneEigenenSoll ? "Büro-Soll nicht hinterlegt" : "—"),
    grundlohnStunden: grundStunden, zusLohnkStunden: zusatzStunden, gesLohnStunden: grundStunden,
  };
  const summeZeilen = R2(zeilen.reduce((s, z) => s + z.std, 0));
  const summeZaehler = R2(Object.values(zaehler.funktionen).reduce((a, b) => a + b, 0)
    + Object.values(zaehler.kategorien).reduce((a, b) => a + b, 0));
  const kontrollen = {
    zeilenGleichZaehler: summeZeilen === summeZaehler,   // contrôle n° 1 du décodage
    azkKette: azk.neu === R2(azk.vormonat + azk.aufbau - azk.abbau), // n° 3
    keinZusatzAufKategorien: !Object.values(lohnkosten.kategorien).some((k) => k.zusatz), // n° 4
  };
  return { kopf, zeilen, zaehler, lohnkosten, azk, kontrollen };
}

// ============================================================
//  LA CHAÎNE AZK AUTOMATIQUE (Wortlaut 47.5) : « le NEU d'un mois EST le
//  Vormonat du suivant » — sans que le Lohn-Manager recopie quoi que ce
//  soit. Une valeur SAISIE à la main garde toujours la priorité (elle
//  arrête la remontée) ; un mois VIDE (ni Einsatz ni catégorie) laisse
//  passer le solde sans le toucher — un compte ne se vide pas parce
//  qu'un mois n'a pas été tenu dans l'app.
// ============================================================
const monatDavor = (m) => {
  let [j, mo] = String(m).split("-").map(Number);
  mo--; if (mo < 1) { mo = 12; j--; }
  return `${j}-${String(mo).padStart(2, "0")}`;
};

/** TEST 47 · DÉFAUT n°227 — LE COMPTE BOUGEAIT SUR DES MOIS QUE PERSONNE
 *  N'AVAIT TENUS, ET SON JOURNAL NE LES VOYAIT PAS.
 *
 *  Mesuré en production (T14-MA-B, 17.08) : Vormonat août **−192 h** — soit,
 *  à l'heure près, les Feiertage AUTO-GÉNÉRÉS d'avril (16 h → Abbau 64),
 *  mai (24 h → 56) et juin (8 h → 72). Trois mois où cet homme n'a NI
 *  Einsatz NI la moindre saisie humaine : la seule « donnée » est la liste
 *  🎌 du calendrier, qui vaut pour tout le monde. La règle écrite ici même —
 *  « un compte ne se vide pas parce qu'un mois n'a pas été tenu dans
 *  l'app » — était morte : dès qu'un férié tombe dans le mois (la plupart
 *  des mois allemands), le mois passait pour « tenu ».
 *
 *  Et le journal du MÊME écran racontait une autre histoire : il ne
 *  parcourait que les mois à Einsätze + corrections — panneau
 *  « −192 → −224,5 », journal « 0 → −32,5 », et le mouvement du mois
 *  AFFICHÉ (déc., Abbau 72 du seul 25.12) manquait entièrement. Bloc 12
 *  (« jede Bewegung ») violé. Famille (ii) : chaque consommateur
 *  refabriquait SA liste des mois du compte au lieu de lire la même.
 *
 *  UNE définition, à UN endroit : `nachweisMonat` décide si le mois est
 *  gefuehrt (au moins un fait saisi sur CE Mitarbeiter — un Einsatz, ou une
 *  catégorie d'origine humaine : Krank/Urlaub genehmigt, Schulung, Büro
 *  validé) et rend sinon un azk IMMOBILE marqué `nichtGefuehrt`. La chaîne,
 *  le journal, le panneau et la série PDF lisent tous ce même azk — aucun
 *  ne refait le tri. Dans un mois réellement tenu, le férié compte comme
 *  avant (n°104 : documenté dans l'Ist). */

/** n°143 : deux Nachweise = DEUX chaînes AZK, chacune avec sa mémoire.
 *  Sans clé distincte, le Vormonat saisi pour le chantier aurait servi de
 *  départ au compte du bureau — deux procédures différentes partageant un
 *  seul solde. La clé historique (`maId|monat`) reste celle du chantier, pour
 *  ne pas déplacer les valeurs déjà saisies. */
export const azkMerkKey = (maId, monat, bereich) =>
  bereich === "buero" ? `${maId}|buero|${monat}` : `${maId}|${monat}`;

/** n°276 (19.08) — LA DÉCISION DU n°63 N'AVAIT PAS VOYAGÉ.
 *
 *  L'écran calculait « ce document a-t-il sa propre référence ? » et ne
 *  remettait la réponse qu'à UN de ses trois appels de `nachweisMonat`. Le
 *  panneau du Nachweis Büro disait donc « AZK NEU 0 · Der Baustellen-Vertrag
 *  gilt hier NICHT », et le journal, deux lignes plus bas, écrivait
 *  « −76 · Ist 4 h unter Soll 80 h (Vertrag) » — deux soldes pour un compte,
 *  le second mesuré contre le contrat que le premier venait d'écarter.
 *  Mesuré en production sur T4-MA-STORNO, août 2026, donnée native.
 *
 *  La question ne se repose donc plus à chaque porte : elle vit ICI, et les
 *  trois portes la lisent. `bereich` et `sollStunden` voyagent déjà — c'est
 *  tout ce qu'il faut pour y répondre, et aucun appelant ne peut plus
 *  l'oublier en chemin. */
export const ohneEigenenSollFuer = (bereich, sollStunden) =>
  bereich === "buero" && !(+sollStunden > 0);

/** n°277 (19.08) — LA RÉPARTITION DU n°143 VIVAIT DANS L'ÉCRAN.
 *
 *  Wortlaut, mot à mot : « mais un mitarbeiter qui trabaille au bureau peu
 *  aussi aller au baustelle..mais dans ce cas il a DEUX NACHWEIS INDEPENDANT
 *  L UN DE L AUTRE » — « Pas un document fusionné, pas un total commun qui
 *  les additionne ». L'écran le tient depuis le n°143 ; la SÉRIE du
 *  Mitarbeiter-Verlauf, elle, ne connaissait qu'un document par mois et y
 *  versait tout. Mesuré en production sur T4-MA-STORNO, août 2026 : le PDF
 *  remis au Mitarbeiter portait les DEUX natures sur une page — 148,00 €
 *  là où l'écran tient 88,00 € (Baustelle) et 60,00 € (Büro) séparés, et
 *  un AZK à −72 là où le compte du chantier est à −76, l'écart courant
 *  ensuite sur tous les mois suivants du document.
 *
 *  Le prédicat et la coupe sortent donc de l'écran et prennent un nom, au
 *  même rang que `ohneEigenenSollFuer` (n°276) et `istEinsatz` (n°275) : une
 *  seule autorité, lue par l'écran ET par la série. */
export const istBueroKategorie = (k) => !!k && (k.kuerzel === "Büro" || k.buero === true);

/** Le mois d'un Einsatz — `date` côté application, `monday`+`tag` côté
 *  fixtures et générateur. Même lecture que le journal AZK. */
const einsatzMonat = (e) => {
  if (!e) return null;
  const d = e.date || dayDate(e.monday, e.tag);
  if (!d) return null;
  const iso = d instanceof Date ? (isNaN(d) ? null : isoDay(d)) : String(d);
  return iso ? iso.slice(0, 7) : null;
};

/** LA COUPE DU n°143 POUR UN MOIS — ce que l'écran calculait en privé.
 *
 *  · `baustelle` : les Einsätze + les absences, SANS les jours Büro ;
 *  · `buero`     : les jours Büro seuls, sans aucun Einsatz.
 *  Les absences restent au document Baustelle — « ein Urlaubstag ist EIN Tag,
 *  er darf nicht in beiden Dokumenten zählen ». Pour qui ne fait QUE du
 *  bureau ce mois-là il n'y a pas de document Baustelle du tout, et ses
 *  absences reviennent alors au document Büro (`nurBuero`). */
export function nachweisAufteilung({ monat, name, kategorien = [], einsaetze = [] } = {}) {
  const bueroTage = (kategorien || []).filter(istBueroKategorie);
  const eigene = (einsaetze || []).filter((e) => e && e.name === name && einsatzMonat(e) === monat);
  const nurBuero = bueroTage.length > 0 && eigene.length === 0;
  return {
    nurBuero, hatBuero: bueroTage.length > 0, hatBeides: bueroTage.length > 0 && eigene.length > 0,
    baustelleKategorien: (kategorien || []).filter((k) => !istBueroKategorie(k)),
    bueroKategorien: nurBuero ? (kategorien || []) : bueroTage,
  };
}

/** TEST 47 · DÉFAUT n°228 — LA CORRECTION ÉTAIT UNE PORTE SANS RETOUR.
 *
 *  Mesuré en production (17.08) : effacer le champ « AZK Vormonat » écrivait
 *  un **0 MANUEL** (`v === "" ? 0 : +v`). L'écran affichait « — », la ligne
 *  Korrektur disparaissait du journal (0 == saldo courant → muette), et la
 *  chaîne automatique (−72) était irrécupérable — AUCUN chemin de l'écran
 *  n'y ramenait. Wortlaut 47.5 dit « rien d'automatique n'est définitif » ;
 *  ici c'était le MANUEL qui devenait définitif. Famille (iii) : le geste
 *  métier « champ vidé = je retire ma correction » existait à l'écran,
 *  aucun code ne l'implémentait.
 *
 *  La règle, en un endroit : champ vidé → le mémo PART, la chaîne reprend la
 *  main ; un 0 TAPÉ reste un 0 voulu, mémorisé et tracé. Rend le nouveau
 *  magasin + la forme vorher/nachher à tracer (« automatisch » nomme l'état
 *  chaîne, comme le Verlauf l'écrivait déjà en sens inverse). */
export function azkMerkSchreiben({ merk = {}, key, eingabe, autoWert = null,
  akteur = "Lohnbüro", datum = null, grund = "AZK Vormonat von Hand gesetzt" } = {}) {
  const alt = merk[key];
  const davor = alt && alt.azkVormonat != null ? String(+alt.azkVormonat || 0)
    : autoWert != null ? `${autoWert} (automatisch)` : "automatisch";
  if (String(eingabe ?? "") === "") {
    const rest = { ...merk };
    delete rest[key];
    return { merk: rest, zurueck: true,
      ereignis: { vorher: davor, nachher: "automatisch (Kette)" } };
  }
  const wert = +eingabe || 0;
  return { zurueck: false,
    merk: { ...merk, [key]: { azkVormonat: wert, autor: akteur, datum, grund } },
    ereignis: { vorher: davor, nachher: String(wert) } };
}

export function azkVormonatAuto({ monat, name, sd, einsaetze = [], kategorienVon = () => [],
  merk = {}, maId = null, tiefe = 12, bereich = null, sollStunden = null, ist = {} } = {}) {
  const vormonatVon = (m, rest) => {
    const gespeichert = merk[azkMerkKey(maId, m, bereich)];
    if (gespeichert && gespeichert.azkVormonat != null) return +gespeichert.azkVormonat || 0;
    if (rest <= 0) return 0;
    const davor = monatDavor(m);
    const vm = vormonatVon(davor, rest - 1);
    const n = nachweisMonat({ monat: davor, name, sd,
      // Le compte du bureau ne connaît aucun Einsatz — c'est ce qui le rend
      // indépendant, mois après mois et pas seulement sur le mois affiché.
      einsaetze: bereich === "buero" ? [] : einsaetze,
      // n°275 : le compte remonte le temps sur les heures RÉELLES, comme le
      // mois affiché — sinon le Vormonat contredirait le solde qu'il nourrit.
      // n°276 : …et contre la MÊME référence. Sans cette ligne, la chaîne
      // jugeait les heures de bureau contre le contrat de chantier et servait
      // au panneau un solde d'ouverture que le panneau déclarait impossible.
      kategorien: kategorienVon(davor), azkVormonat: vm, sollStunden, ist,
      ohneEigenenSoll: ohneEigenenSollFuer(bereich, sollStunden) });
    // Mois non tenu : le solde traverse, immobile — `nachweisMonat` rend
    // alors neu = vormonat (n°227), il n'y a rien à re-trier ici.
    return n.azk.neu;
  };
  return vormonatVon(monat, tiefe);
}

// ============================================================
//  LE JOURNAL AZK (Bloc 12) : « Chaque mouvement doit enregistrer :
//  date ; Aufbau ou Abbau ; nombre d'heures ; motif ; Schicht éventuelle ;
//  auteur ; solde avant ; solde après. »
//
//  Deux sortes de mouvements, dans l'ordre chronologique :
//  – le mouvement CALCULÉ du mois (Aufbau si Ist > Soll, Abbau si Ist < Soll),
//    auteur « System (berechnet) » — il agrège le mois, pas une Schicht seule ;
//  – la CORRECTION MANUELLE du Vormonat (saisie du Lohnbüro, mémorisée avec
//    auteur/date/motif), qui s'intercale AVANT le calcul de son mois.
//  Même règle que la chaîne automatique : un mois sans la moindre ligne
//  laisse passer le solde sans mouvement.
// ============================================================
export function azkJournalFuer({ name, sd, einsaetze = [], kategorienVon = () => [],
  merk = {}, maId = null, bisMonat = null, bereich = null, sollStunden = null, ist = {} } = {}) {
  const R = (x) => Math.round(x * 100) / 100;
  // n°135 : le motif est la SEULE colonne du journal que le calcul écrit en
  // toutes lettres — les autres passent par le formateur de l'écran. Il
  // annonçait donc « Ist 7.5 h » sur un document où la même heure s'affiche
  // « 7,5 » deux colonnes plus loin. Sur un Stundenzettel allemand, le point
  // décimal n'est pas une coquille : c'est un autre nombre.
  const hDe = (x) => R(+x || 0).toLocaleString("de-DE");
  // n°143 : « azk bureau pour bureau .. azk baustelle pour baustelle ». Le
  // journal raconte l'histoire d'UN compte — celui de son domaine, avec ses
  // seules sources et sa seule mémoire.
  const eig = bereich === "buero" ? [] : einsaetze;
  // Les mois à parcourir : ceux où le Mitarbeiter a des Einsätze + ceux où
  // une correction manuelle a été mémorisée pour lui.
  const set = new Set();
  for (const e of eig) {
    if (e.name !== name) continue;
    // `date` est un objet Date côté app (LohnBereich), absent côté fixtures —
    // monday+tag reste la source de vérité du générateur.
    const d = e.date || dayDate(e.monday, e.tag);
    if (!d) continue;
    const iso = d instanceof Date ? (isNaN(d) ? null : isoDay(d)) : String(d);
    if (iso) set.add(iso.slice(0, 7));
  }
  for (const k of Object.keys(merk)) {
    const t = k.split("|");
    const istBueroKey = t.length === 3 && t[1] === "buero";
    if (t[0] !== String(maId)) continue;
    if (istBueroKey !== (bereich === "buero")) continue; // chaque compte sa mémoire
    const m = istBueroKey ? t[2] : t[1];
    if (m) set.add(m);
  }
  // n°227 : le journal parcourt les MÊMES mois que la chaîne automatique —
  // toute la fenêtre remontée depuis le mois affiché, pas seulement les mois
  // à Einsätze. Sans cela, un mois porté par ses seules catégories (Krank
  // saisi, …) bougeait le compte au panneau et manquait au journal. Le tri
  // « gefuehrt » ci-dessous laisse traverser les mois vides sans mouvement.
  if (bisMonat) {
    let m = String(bisMonat);
    for (let i = 0; i <= 12; i++) { set.add(m); m = monatDavor(m); }
  }
  const monate = [...set].sort().filter((m) => !bisMonat || m <= bisMonat);
  const out = [];
  let saldo = 0;
  for (const monat of monate) {
    const hand = merk[azkMerkKey(maId, monat, bereich)];
    if (hand && hand.azkVormonat != null && R(+hand.azkVormonat || 0) !== R(saldo)) {
      const wert = +hand.azkVormonat || 0;
      out.push({ datum: hand.datum || monat, monat, art: "korrektur",
        stunden: R(Math.abs(wert - saldo)), richtung: wert > saldo ? "+" : "−",
        grund: hand.grund || "AZK Vormonat von Hand gesetzt",
        schicht: hand.schicht || null, autor: hand.autor || "Hand (Lohnbüro)",
        davor: R(saldo), danach: R(wert) });
      saldo = wert;
    }
    // n°275 : le motif du journal cite des heures (« Ist 4 h unter Soll 80 h »).
    // Sans le constat, il citait le plan et contredisait le panneau au-dessus.
    // n°276 : il citait aussi un SOLL que le panneau déclare inapplicable. Un
    // compte sans référence n'a pas de mouvement à inscrire — le journal se
    // tait comme le panneau, et pour la même raison.
    const n = nachweisMonat({ monat, name, sd, einsaetze: eig,
      kategorien: kategorienVon(monat), azkVormonat: saldo, sollStunden, ist,
      ohneEigenenSoll: ohneEigenenSollFuer(bereich, sollStunden) });
    // Mois non tenu : azk immobile (n°227) — aucun aufbau/abbau à pousser.
    if (n.azk.aufbau > 0) {
      out.push({ datum: monat, monat, art: "aufbau", stunden: n.azk.aufbau, richtung: "+",
        grund: `Ist ${hDe(n.azk.ist)} h über Soll ${hDe(n.azk.soll)} h (Vertrag)`,
        schicht: null, autor: "System (berechnet)", davor: R(saldo), danach: n.azk.neu });
    } else if (n.azk.abbau > 0) {
      out.push({ datum: monat, monat, art: "abbau", stunden: n.azk.abbau, richtung: "−",
        grund: `Ist ${hDe(n.azk.ist)} h unter Soll ${hDe(n.azk.soll)} h (Vertrag)`,
        schicht: null, autor: "System (berechnet)", davor: R(saldo), danach: n.azk.neu });
    }
    saldo = n.azk.neu;
  }
  return out;
}

// ============================================================
//  BLOC 29 (Wortlaut 50) : « quand on télécharge le PDF du Lohn d'un
//  Mitarbeiter, ce PDF doit utiliser CE template ». La série — un
//  nachweisMonat PAR MOIS tenu, la chaîne AZK courant de l'un à l'autre
//  (mêmes règles que la chaîne automatique : la main garde la priorité,
//  un mois vide laisse passer le solde et ne produit PAS de page).
// ============================================================
/*  n°277 : la série émet, pour chaque mois, LES MÊMES documents que l'écran —
 *  Baustelle puis Büro, jamais fusionnés. Chaque page porte sa marque
 *  (`bereich`) et sa PROPRE chaîne AZK : le compte du bureau ne connaît aucun
 *  Einsatz et ne se juge que contre son Soll à lui (`bueroSoll`), le compte du
 *  chantier ignore les jours Büro. Sans cela le document officiel payait un
 *  total commun et soldait le compte-temps du chantier avec des heures de
 *  bureau. */
export function nachweisReihe({ name, sd, einsaetze = [], kategorienVon = () => [],
  merk = {}, maId = null, monate = [], ist = {}, bueroSoll = null } = {}) {
  const out = [];
  // Chaque chaîne remonte le temps avec SES seules sources — même règle que
  // l'écran (`NachweisTab`), et c'est la même coupe qui la donne.
  const katsFuer = (bereich, nurBuero) => (m) => {
    const alle = kategorienVon(m) || [];
    if (bereich !== "buero") return alle.filter((k) => !istBueroKategorie(k));
    return nurBuero ? alle : alle.filter(istBueroKategorie);
  };
  for (const monat of [...monate].sort()) {
    const auf = nachweisAufteilung({ monat, name, kategorien: kategorienVon(monat) || [], einsaetze });
    const teile = [];
    if (!auf.nurBuero) {
      teile.push({ bereich: "baustelle", einsaetze, kategorien: auf.baustelleKategorien, soll: null });
    }
    if (auf.hatBuero) {
      teile.push({ bereich: "buero", einsaetze: [], kategorien: auf.bueroKategorien, soll: bueroSoll });
    }
    for (const t of teile) {
      const kats = katsFuer(t.bereich, auf.nurBuero);
      const azkVormonat = azkVormonatAuto({ monat, name, sd, einsaetze: t.einsaetze,
        kategorienVon: kats, merk, maId, ist, bereich: t.bereich, sollStunden: t.soll });
      const n = nachweisMonat({ monat, name, sd, einsaetze: t.einsaetze,
        kategorien: t.kategorien, azkVormonat, ist, sollStunden: t.soll,
        ohneEigenenSoll: ohneEigenenSollFuer(t.bereich, t.soll) });
      if (n.zeilen.length) out.push({ ...n, bereich: t.bereich });
    }
  }
  return out;
}

// ============================================================
//  LE PONT DE DONNÉES : d'où viennent les catégories sans code.
//  Urlaub/Krank — des Anträge GENEHMIGT (Verwaltung) ; UP — des Schulungen
//  (« quand un mitarbeiter va au schulung on doit pouvoir faire ce suivi »).
//  Seuls les Werktage comptent (même règle que urlaubstage() côté Verwaltung).
//
//  TEST 45 · n°223 (17.08) PUIS n°272 (19.08) — L'ÉCRIVAIN DU FEIERTAG, ET
//  CE QU'IL N'AVAIT PAS LE DROIT D'ÉCRIRE.
//  Le n°223 avait constaté un déclencheur manquant — famille (iii) : la
//  catégorie existait partout (catalogue `ZEIT_KATEGORIEN`, damier du gabarit,
//  grille n°104, liste 🎌 des dates) sans que RIEN n'en fasse une journée. Il
//  a donc posé l'écrivain ici, dans le seul pont. Mais il l'a fait payer le
//  férié CHÔMÉ à tout le monde, et c'était faux : Wilfrid a tranché le 19.08
//  (Wortlaut 152) que le férié ne se paie qu'au travail RÉELLEMENT FAIT au
//  chantier, le Büro gardant sa règle propre. Le n°272 retire donc au n°223
//  le cas qu'il n'aurait jamais dû écrire — la règle complète, avec ses trois
//  cas et ses deux discriminants, vit au-dessus de la boucle `feiertage`.
// ============================================================
/** Les jours du mois où CE Mitarbeiter a un Einsatz qui compte. */
export function einsatzTageVon(einsaetze = [], name, monat) {
  const tage = new Set();
  for (const e of einsaetze || []) {
    if (!e || e.name !== name) continue;
    if (e.wirk && !e.wirk.zaehlt) continue; // storniert/gelöscht : pas travaillé
    const d = e.date instanceof Date ? e.date : dayDate(e.monday, e.tag);
    if (!d || isNaN(d)) continue;
    const iso = isoDay(d);
    if (iso.slice(0, 7) === monat) tage.add(iso);
  }
  return tage;
}

export function kategorienAusDaten({ monat, ma, antraege = [], schulungen = [], buero = [],
  stundenProTag = 8, feiertage = [], einsaetze = [] }) {
  const out = [];
  // n°71 (04.08) : « tout doit remonter dans le Nachweis » — chaque jour
  // Büro VALIDÉ (Bloc 15 : seul le validé fait foi) devient une ligne.
  let bueroImMonat = 0;
  for (const b of buero) {
    if (!b || b.maId !== (ma && ma.id) || !b.geprueft) continue;
    if (String(b.datum || "").slice(0, 7) !== monat) continue;
    out.push({ datum: b.datum, kuerzel: "Büro", stunden: +b.stunden || 0,
      von: b.von || "", bis: b.bis || "" });
    bueroImMonat++;
  }
  const jeTag = (von, bis, f) => {
    if (!von) return;
    const ende = String(bis || von);
    for (let d = new Date(von + "T00:00:00"); !isNaN(d) && isoDay(d) <= ende; d.setDate(d.getDate() + 1)) {
      const wd = d.getDay();
      if (wd === 0 || wd === 6) continue;           // Werktage
      const iso = isoDay(d);
      if (iso.slice(0, 7) === monat) f(iso);
    }
  };
  for (const a of antraege) {
    if (a.status !== "genehmigt" || a.name !== (ma && ma.name)) continue;
    const kuerzel = a.typ === "krank" ? "Krank" : a.typ === "urlaub" ? "Urlaub" : null;
    if (!kuerzel) continue;
    jeTag(a.von, a.bis, (iso) => out.push({ datum: iso, kuerzel, stunden: stundenProTag }));
  }
  for (const s of schulungen) {
    if (s.mitarbeiterId !== (ma && ma.id)) continue;
    jeTag(s.von, s.bis, (iso) => out.push({ datum: iso, kuerzel: "UP", stunden: +s.stundenProTag || stundenProTag }));
  }
  // ── DÉFAUT n°272 (19.08) — LE FÉRIÉ NE SE PAIE QU'AU TRAVAIL RÉELLEMENT FAIT.
  //  Wortlaut 152, correction de Wilfrid, qui PRIME sur le défaut de la grille
  //  n°104 : « Un salarié à temps plein a un jour férié dans son mois, sans
  //  travailler ce jour-là N EST PAS PAYER...il est payer si et seulement si il
  //  travaille ce jour la » · « mais pour le buro c est payer ».
  //
  //  ① CHANTIER + Einsatz réel ce jour-là → ses heures effectuées + le FZ le
  //     paient déjà ; aucune journée n'est créée ici (c'est `gearbeitet`, et
  //     c'était déjà le n°111 : une journée EN PLUS serait de l'argent double).
  //  ② CHANTIER sans Einsatz ce jour-là → RIEN. Aucune journée, aucune heure,
  //     aucun euro — Vollzeit comprise, quelle qu'en soit la raison.
  //  ③ BÜRO → payé, travaillé ou non (règle propre, n°143).
  //
  //  LE n°223 FAISAIT L'INVERSE DU CAS ② : il créait `stundenProTag` heures
  //  PAYÉES par férié chômé, pour tout le monde et sans distinguer les deux
  //  côtés. Mesuré en production le 19.08 sur décembre 2026 (férié du 25.12,
  //  un vendredi) : les 71 Mitarbeiter portaient « 🎌 1 FEIERTAG », et
  //  240,00 € d'argent indu étaient payés — T14-MA-C 120,00 € sans AUCUN
  //  Einsatz du mois, T4-MA-STORNO 120,00 € en plus de ses 7,5 h d'un AUTRE
  //  jour. Le cas ③ n'était juste que par accident.
  //
  //  LE DISCRIMINANT ① / ② est l'EINSATZ RÉEL au chantier — la même autorité
  //  que les heures ordinaires. LE DISCRIMINANT ③ est la présence du côté
  //  BÜRO dans les SOURCES : les surfaces de paie chantier (Lohn-Monat,
  //  Mitarbeiter-Verlauf, Lohnabrechnung) n'envoient jamais `buero`, elles ne
  //  peuvent donc plus fabriquer un férié — ce qui EST la règle, et non un
  //  effet de bord. La journée du Büro part marquée `buero:true` pour que la
  //  répartition n°143 la range au document Büro et jamais au chantier.
  //
  //  ⚠ CE QUE LE WORTLAUT NE TRANCHE PAS, et qui n'est donc pas supposé ici :
  //  un Mitarbeiter Büro qui n'a AUCUN jour Büro validé dans le mois ne reçoit
  //  pas de journée de férié. Le seul autre discriminant possible seraient ses
  //  Büro-Konditionen ; aucune surface ne les transmet aujourd'hui, et les
  //  inventer serait poser une règle métier en silence.
  const gearbeitet = einsatzTageVon(einsaetze, ma && ma.name, monat);
  for (const f of feiertage || []) {
    const iso = String(f || "");
    if (iso.slice(0, 7) !== monat) continue;
    const d = new Date(iso + "T00:00:00");
    if (isNaN(d) || d.getDay() === 0 || d.getDay() === 6) continue; // Werktage
    if (gearbeitet.has(iso)) continue;   // ① travaillé : heures réelles + FZ
    if (!bueroImMonat) continue;         // ② chantier chômé : RIEN
    out.push({ datum: iso, kuerzel: "Feiertag", stunden: stundenProTag, buero: true }); // ③
  }
  return einTagEineKategorie(out).sort((a, b) => a.datum.localeCompare(b.datum));
}

// ============================================================
//  17.08 · DÉFAUT n°225 — LES SURFACES VERLAUF IGNORAIENT LES CATÉGORIES.
//
//  Mesuré en production (T14-MA-B, 2026-08) : le Lohn-Monat disait
//  1143,00 € — le Mitarbeiter-Verlauf du MÊME mois, 135,00 €. Les Verlauf-
//  surfaces (module et legacy) ne sommaient que les Einsätze ; les journées
//  UP/Krank/Urlaub/Feiertag payées n'y existaient pas. Même famille (ii)
//  que le n°224 : une valeur que cette porte-là ne lisait pas.
//
//  Ce helper ne DÉCOUVRE que les MOIS où ce Mitarbeiter peut porter des
//  journées de catégorie — l'ÉCRIVAIN reste le SEUL pont
//  `kategorienAusDaten` (n°223), appelé mois par mois. Les filtres de
//  découverte MIROITENT les siens (genehmigt / mitarbeiterId / geprueft) :
//  un mois exploré en trop rend une liste vide, jamais une journée fausse.
// ============================================================
/** Toutes les journées de catégorie d'UN Mitarbeiter, tous mois confondus —
 *  la base des Verlauf-surfaces. Même signature de sources que
 *  `kategorienAusDaten` ; `buero` reste ABSENT chez les appelants Lohn
 *  (n°143 : le Büro a sa propre paie). */
export function kategorienVerlauf({ ma, antraege = [], schulungen = [], buero = [],
  stundenProTag = 8, feiertage = [], einsaetze = [] }) {
  const monate = new Set();
  const span = (von, bis) => {
    let k = String(von || "").slice(0, 7);
    const ende = String(bis || von || "").slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(k)) return;
    const fin = /^\d{4}-\d{2}$/.test(ende) && ende >= k ? ende : k;
    for (let i = 0; k <= fin && i < 1200; i++) { // garde-fou : 100 ans
      monate.add(k);
      let [y, m] = k.split("-").map(Number);
      m += 1; if (m > 12) { m = 1; y += 1; }
      k = `${y}-${String(m).padStart(2, "0")}`;
    }
  };
  for (const b of buero || []) {
    if (b && b.maId === (ma && ma.id) && b.geprueft) span(b.datum, b.datum);
  }
  for (const a of antraege || []) {
    if (!a || a.status !== "genehmigt" || a.name !== (ma && ma.name)) continue;
    if (a.typ !== "krank" && a.typ !== "urlaub") continue;
    span(a.von, a.bis);
  }
  for (const s of schulungen || []) {
    if (s && s.mitarbeiterId === (ma && ma.id)) span(s.von, s.bis);
  }
  for (const f of feiertage || []) span(String(f || ""), String(f || ""));
  const out = [];
  for (const monat of [...monate].sort()) {
    out.push(...kategorienAusDaten({ monat, ma, antraege, schulungen, buero,
      stundenProTag, feiertage, einsaetze }));
  }
  return out;
}

// ============================================================
//  12.08 · DÉFAUT n°111 — UN JOUR PAYÉ DEUX FOIS.
//
//  S-017 : « Krank pendant un Urlaub déjà approuvé — quelle règle de paie
//  l'emporte ? » Mesuré sur le Stundenzettel de FINALTEST-MA-01 (Urlaub
//  genehmigt 17.–19.08, Krank genehmigt le 18.08) :
//
//      Di  18.08.  Urlaub  …  8
//      Di  18.08.  Krank   …  8
//
//      Grundlohn  79 h · 18,00 €  =  1 422,00 €
//      Krank      24 h            ·  Urlaub  24 h
//
//  Seize heures pour une journée de huit, et **144,00 € versés en trop** —
//  sur un seul jour, un seul Mitarbeiter. La boucle empilait une entrée par
//  Antrag et par jour ; rien, ensuite, ne dédoublonnait.
//
//  L'ironie est à trois lignes de là : le même écran énonce
//  « …tag ist EIN Tag, er darf nicht in beiden Dokumenten zählen ». La règle
//  était écrite, affichée — et pas appliquée ici.
//
//  QUELLE CATÉGORIE L'EMPORTE ? Le Wortlaut ne tranche pas ce cas. La
//  priorité est donc EXPORTÉE et commentée plutôt qu'enfouie dans une
//  comparaison — leçon du n°53, et du n°109 qui a montré qu'une liste enfouie
//  ne se relit jamais. Elle se discute et se change à un seul endroit.
// ============================================================
/** Du plus fort au plus faible. Le premier trouvé garde le jour.
 *
 *  · `Büro` — le Mitarbeiter a RÉELLEMENT travaillé, et la saisie est validée
 *    (`geprueft`). Un fait constaté prime sur une absence prévue.
 *  · `Feiertag` (n°223) — DÉCISION : au-dessus de Krank et d'Urlaub, parce que
 *    c'est la loi du calendrier, pas un choix : EFZG §4(2) — malade un jour
 *    férié, la paie suit la Feiertagsvergütung ; BUrlG §3(2) — un férié
 *    pendant les congés n'est PAS un jour d'Urlaub (le jour retourne au
 *    compte). MOTIF : la règle légale allemande, à un seul endroit, relisible.
 *  · `Krank` — subi, jamais choisi ; et c'est lui qui doit rendre le jour
 *    d'Urlaub, pas l'inverse. Un arrêt ne se paie pas avec ses congés.
 *  · `UP` — la Schulung est ordonnée par la maison.
 *  · `Urlaub` — le plus « rendable » des quatre : il retourne au compte.
 */
export const KATEGORIE_VORRANG = ["Büro", "Feiertag", "Krank", "UP", "Urlaub"];

/** Un jour ne porte qu'une catégorie. L'évincée n'est pas effacée : elle est
 *  NOMMÉE sur l'entrée gagnante (`verdraengt`), pour que l'écran puisse dire
 *  laquelle des deux règles l'a emporté. Choisir en silence serait remplacer
 *  un défaut par un autre. */
export function einTagEineKategorie(liste) {
  const rang = (k) => { const i = KATEGORIE_VORRANG.indexOf(k); return i < 0 ? 99 : i; };
  const proTag = new Map();
  for (const e of liste) {
    const alt = proTag.get(e.datum);
    if (!alt) { proTag.set(e.datum, e); continue; }
    if (alt.kuerzel === e.kuerzel) continue;       // deux fois la même : un seul jour
    const [gagne, perd] = rang(e.kuerzel) < rang(alt.kuerzel) ? [e, alt] : [alt, e];
    proTag.set(e.datum, { ...gagne, verdraengt: perd.kuerzel });
  }
  return [...proTag.values()];
}

// Durée brute (minutes) d'un von–bis, pour afficher la Pause de la ligne.
function parseHMdiff(von, bis) {
  const p = (s) => { const m = String(s || "").match(/^(\d{1,2}):(\d{2})$/); return m ? +m[1] * 60 + +m[2] : null; };
  const a = p(von), b = p(bis);
  if (a == null || b == null) return 0;
  let d = b - a; if (d <= 0) d += 1440;
  return d;
}
