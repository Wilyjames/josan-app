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
//  ÜZ (Überzeit) — RE-TRANCHÉ le 19.08 (Wortlaut 154), n°282 : il n'y a plus
//  qu'UN régime, et il ne se règle plus. « les heures supplementaire vont au
//  compteur » · « et sont considerer le moi d apres » — l'excédent au-delà du
//  contrat part TOUJOURS en Aufbau, ne se paie jamais en plus le mois même,
//  et compte le mois suivant par le report du compteur. Le régime
//  « zuschlag » du Wortlaut 46 est supprimé ; la colonne ÜZ du template reste
//  imprimée, à zéro, comme les autres majorations qu'un mois n'a pas gagnées.
// ============================================================
import { dayDate, isoDay, berlinTag, minutenSeitBasis } from "../../lib/dates.js"; import { parseHM as nwParseHM } from "../../lib/format.js";
// n°321 : le Nachweis croise TROIS sources de noms — la cellule du plan
// (`e.name`, déjà normalisée), les Stammdaten (`ma.name`, brutes) et les
// Anträge (saisis). La question « est-ce le même homme ? » passe désormais ici
// aussi par l'autorité unique : un Stundennachweis vide n'est pas un mois sans
// travail, c'est un nom qu'on n'a pas su reconnaître.
import { gleicherName, euro } from "../../lib/format.js"; import { krankVerdraengtUrlaub, urlaubUnbezahlt, abwesenheitInKraft, ausfallMotiv } from "../abwesenheit/regeln.js"; import { urlaubStundensatz, urlaubsentgelt13Wochen } from "./urlaubsentgelt.js"; import { mindestJeTag, mindestZeileIstBuero } from "./logic.js"; // 22.10 : le plancher de 8 h — la MÊME règle que la paie, jamais recopiée
import { statusWirkung, feiertageFuerJahr, prozentSatz, rateFor, zuschlaegeFuer, maByName, lohnStamm, satzHerkunft, kategorienLohn, mitUezTagesVorlauf, grundlohnAm, geldLinie, zuschlagPflicht, istEinsatz, ZUSCHLAG_DEF, zuschlagAusserKraftAm, regelStichtag, VMA_DEF, vmaRegelAm, vmaTagesSatz, vmaMonatLinie, konstatOffen, UEZ_TYP, zuschlagBasisAm } from "../../lib/lohn.js";
import { funktionsCode, funktionsLabel, funktionAnzeige, funktionenTeilen, abrechnungsCode, FUNKTIONS_KATALOG, ZEIT_KATEGORIEN, AUSFALL_MOTIVE, zeitKategorie } from "../../lib/funktionen.js";
import { kategorienQuellenJeFiche } from "./lohnGruppeKategorien.js"; import { krankTagBoden } from "./krankTagBoden1224.js"; import { vmaMinVon } from "../../lib/ausfallVorOrt1224.js"; import { krankTagAn, krankTageGearbeitet, krankRestZeile } from "../../lib/krankTagAntwort1224.js"; import { upStundenStandard } from "./upStunden.js"; import { absenzBezahlt, maVertragAm, vertragMitVolumen, vertragsart, zuschlaegeErlaubt, azkMonat, upRegelNeu, istVollzeit, zuschlagVertragGesperrt, vmaVertragErlaubt } from "../../lib/vertrag.js"; import { schalterAn as nwSchalterAn } from "../../lib/schalterKarte.js"; import { azkKorrekturTag } from "./azkJournalTag.js"; export const NACHWEIS_FEIERTAG_VERTRAG_AM_SCHALTER = "lohn:nachweis_feiertag_vertrag_am", NACHWEIS_VERLAUF_FEIERTAGE_SCHALTER = "lohn:nachweis_verlauf_feiertage_berechnet", NACHWEIS_ZUSCHLAG_VERTRAG_TAG_SCHALTER = "lohn:nachweis_zuschlag_vertrag_tag", NACHWEIS_FEIERTAG_UNBEZAHLTE_SCHICHT_SCHALTER = "lohn:nachweis_feiertag_unbezahlte_schicht", NACHWEIS_PAUSE_GELEBT_SCHALTER = "lohn:nachweis_pause_gelebt";   /* L19 (M1.ba-03) : la Pause imprimée = durée VÉCUE − net, comme netMinutes ; la nuit du changement d heure ne donne plus −0,5 h */ const nwSpanne = (von, bis, d, alt) => { const a = nwParseHM(von), b = nwParseHM(bis); const s0 = d && a != null ? minutenSeitBasis(d, 0, a) : null, e0 = d && b != null ? minutenSeitBasis(d, b <= a ? 1 : 0, b) : null; return s0 != null && e0 != null && e0 > s0 ? e0 - s0 : alt; };   /* M1.ba-03 11.11.2026 : L14 / L15 (audit M2 lohn.md), interrupteurs AUS (paie), docs/schalter/lohn-ba03-l14-l15.md */ const nwSchalter = (k) => { try { return nwSchalterAn(k) === true; } catch { return false; } };   /* c-lohn1 11.11.2026 : N1 / N2, interrupteurs AUS (paie) */ import { ohneNachAustritt, antraegeDesSortis } from "./ausgetretenePersonal.js"; import { feiertagImUrlaub } from "./feiertagImUrlaub.js"; import { pauseMinBeiAbrechnung } from "./nachweisPauseAbrechnung.js";
// Z3 (clause 226) — la porte de lecture du Zeitbefund. Pure : ni magasin, ni
// réseau ; le Nachweis reste aussi calculable hors app qu'auparavant.
import { maAmFeiertag, minijobSchonAmErsten, vertragAbDatumAn, vertragDesMonats, deutsch } from "./vertragAbDatum.js"; import { nurMonatsTage, zeilenAusLauf, zeileKopie } from "./zeilenLauf1223.js"; import { algoOktAn, nachweisEigeneZeilenAn, zfMineursAn } from "../../lib/lohnSchalter1114.js"; import { urlaubArbeitMitIstAn } from "../../lib/lohnSchalter1117b1.js"; import { azkKetteBefundAn } from "../../lib/lohnSchalter1117.js"; import { grundlohnLinie } from "./grundlohnVersionen.js"; import { lohnMineurAn, LOHN_MINEURS } from "../../lib/lohnMineurs.js"; import { festsatzMerken, festsatzAufteilen, festsatzZeileAn } from "./nachweisFestsatz.js"; import { azkAuszahlungFuer, azkBrauchtGuthaben, azkGuthabenAusJournal } from "./azkAuszahlungRegel.js"; import { istBueroName, istBuero } from "../../lib/einsatzbereich.js"; import { lnAbgleichGilt } from "../../lib/lnAbgleich.js"; import { azkFolgemonat, azkFolgemonatGeld, azkSchlussauszahlung } from "./azkFolgemonat.js";   /* 04.11.2026 · LN-ABGLEICH */ import { azkEntscheidAnwenden, entscheidAbschliessen } from "./azkMonatsentscheidRegel.js";   /* 05.11.2026 · AZK-Monatsentscheid des Lohnmanagers */ import { karteOder } from "../zeitbefund/leser.js"; import { lohngruppeZeile, azkImKontoGilt, minijobDeckelGilt, minijobDeckeln, minijobGrenze, vmaAussendienstZeilen, vmaAussendienstSumme, vmaAussendienstBueroZeilen } from "../../lib/lnOptimierung.js"; /* 09.11.2026 · LN-OPTIMIERUNG ① ② ⑦ */ import { azkEinstellungAm, azkStartpunkte, azkMerkmale, azkEinstellungenFuer, azkStandardReferenz } from "./azkEinstellungenRegel.js";   // 30.10.2026 · K1-AZK : les réglages de l'AZK (Soll, Startsaldo, Grenzen), « gültig ab » — sans ligne, rien ne change

export const NACHWEIS_SAETZE_STANDARD = { uez: 25, nz: 25, sz: 50, fz: 100 };

// ============================================================
//  DÉCISION PROPRIETAIRE 07.08 (JOSAN-P0-005) — « je dois pouvoir einstellen cela
//  dans l'app » : UNE SEULE SOURCE pour les pourcentages, réglable.
//
//  L'écart historique : le gabarit imprimait FZ 100 %, la paie appliquait la
//  règle `z-fei` à 125 % — 36 € d'écart sur une journée de 8 h à 18 €/h, deux
//  documents officiels en désaccord. Proprietaire a tranché : le taux se règle dans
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
 *  CONSTAT G10 — TRANCHÉ PAR PROPRIETAIRE LE 08.08 : ON NE CHANGE RIEN.
 *  Une règle DÉSACTIVÉE (et non pas absente) rend `null`, et le repli
 *  réinstalle le taux du gabarit — FZ 100 % — sur le Nachweis, pendant que
 *  la paie, elle, ne verse rien. Le Stundenzettel annonce donc une
 *  majoration que la fiche de paie ignore.
 *
 *  Question posée : le Nachweis doit-il afficher 0 % quand la règle est
 *  éteinte ? Réponse : NON. Le gabarit reste la référence du document
 *  client ; éteindre une règle de PAIE ne réécrit pas le taux imprimé.
 *  Le comportement ci-dessous est donc voulu, et non une omission.
 *
 *  05.09.2026 · BEFUND LNS-N02 — CETTE FONCTION NE CONNAISSAIT PAS LA DATE.
 *  Elle prenait la PREMIÈRE règle active du type, pendant que la porte de la
 *  paie juge la règle au jour de la Schicht et écarte les versions relayées
 *  (décision 3 : deux versions d'une même règle ne se cumulent pas, la plus
 *  récente en vigueur gagne). Mesuré sur le monde VT-LNS avec une seconde
 *  version du Feiertagszuschlag entrée en vigueur au 01.10 : le Stundenzettel
 *  imprimait le pourcentage périmé et calculait son montant avec, pendant que
 *  la fiche de paie et le fichier du Steuerberater versaient le nouveau —
 *  114,19 € d'écart sur deux feuilles du même mois, les HEURES étant les mêmes
 *  des deux côtés (elles viennent, elles, du moteur daté `zuschlaegeFuer`).
 *  La sélection de version est l'autorité de `lib/lohn.js`, et c'est elle qui
 *  répond ici aussi. Sans date, le jour d'aujourd'hui : c'est le taux que le
 *  panneau des Konditionen affiche, et une règle sans date d'effet ne bouge
 *  pas d'un pouce. */
function prozAusRegeln(sd, typ, tag = null, datum = null) {
  const Z = (sd && sd.zuschlaege) || ZUSCHLAG_DEF;
  const alle = Z.regeln || [];
  const ausserKraft = zuschlagAusserKraftAm(alle, datum == null ? new Date() : datum);
  const r = alle.find((x, i) => x && x.aktiv !== false && !ausserKraft.has(i) && x.typ === typ
    && (tag == null || (Array.isArray(x.tage) && x.tage.includes(tag))));
  return r && r.proz != null && r.proz !== "" ? prozentSatz(r.proz) : null;   // ORDRE PAIE n°3
}

/** Les quatre pourcentages du gabarit, à la date demandée (`Date`, « YYYY-MM »
 *  ou « YYYY-MM-DD » ; un mois est jugé à son premier jour, `regelStichtag`).
 *  Sans date : aujourd'hui. */
export const nachweisSaetze = (sd, datum = null) => {
  const tag = datum == null ? null : regelStichtag(datum);
  const nz = prozAusRegeln(sd, "nacht", null, tag);
  const sz = prozAusRegeln(sd, "tag", 6, tag);  // 6 = dimanche dans ce catalogue
  const fz = prozAusRegeln(sd, "feiertag", null, tag);
  return {
    uez: (sd && sd.nachweisSaetze && sd.nachweisSaetze.uez != null && sd.nachweisSaetze.uez !== "")
      ? +sd.nachweisSaetze.uez : NACHWEIS_SAETZE_STANDARD.uez,
    nz: nz != null ? nz : NACHWEIS_SAETZE_STANDARD.nz,
    sz: sz != null ? sz : NACHWEIS_SAETZE_STANDARD.sz,
    fz: fz != null ? fz : NACHWEIS_SAETZE_STANDARD.fz,
  };
};

/** VMA (Verpflegungsmehraufwand) : dû à partir de `vmaAbStunden` nettes par
 *  jour (règle allemande des 8 h), au taux réglé — rien en dur.
 *
 *  05.09.2026 · BEFUND LNS-005 — LA RÈGLE A DÉMÉNAGÉ, LES NOMS RESTENT.
 *  L'arithmétique du jour éligible vit désormais dans `lib/lohn.js`
 *  (`vmaTagesSatz`), parce que la PAIE la demande aussi depuis que le régime
 *  « auszahlung » existe : deux arithmétiques pour un euro, c'est le n°230
 *  rejoué. Ces deux exports restent — `legacy/App.jsx` lit `vmaRegel(sd)
 *  .abStunden` / `.satz`, et les bancs KETTE lisent le TEXTE des sources : on
 *  ne renomme rien, on délègue. `vmaRegel(sd)` sans date répond pour
 *  AUJOURD'HUI, comme avant ; le document, lui, demande le régime de SON mois
 *  (`vmaRegelAm(sd, monat)`, plus bas). */
export const AUSFALL_MOTIVE_SCHALTER = "lohn:ausfall_motive_1224"; export const VMA_STANDARD = { satz: VMA_DEF.satz, abStunden: VMA_DEF.schwelle }; export const zuschlagSatzLabel = (x) => (x && x.eurProStunde != null ? `${euro(x.eurProStunde)}/h` : `${x ? x.prozent : ""}%`);   // K1-LOHN-ZUSCHLAG 30.10.2026 : l'étiquette du taux d'une ligne de Zuschlag — « 25% » ou « 3,00 €/h » (posé EN FIN DE LIGNE : ce fichier est cité par numéro de ligne)
export const vmaRegel = (sd, datum = null) => vmaRegelAm(sd, datum);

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
const vertragStand = (v) => {   if (v && v.anteile) return `${v.anteile.map((t, i) => `${vertragStand({ id: t.vertrag, label: t.label, stunden: t.stunden })} ${i ? "ab " + deutsch(t.von) : "bis " + deutsch(t.bis)}`).join(" / ")} → ${v.stunden.toLocaleString("de-DE")} h`;   /* lohn:vertrag_anteilig_1223 */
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
 *  une seule fois, sur la vraie durée.
 *
 *  R02 (03.09.2026) : la phrase ci-dessus ne valait QUE pour les Zuschläge.
 *  La ligne du Grundlohn multipliait encore l'heure AFFICHÉE — 145,44 € contre
 *  145,50 € à la paie, sur 485 min nettes. Elle suit la même règle depuis :
 *  voir `einsatzLohnExakt` dans `nachweisMonat`.
 *
 *  BEFUND LNS-N02 (05.09.2026) : le moteur rendait déjà, avec chaque panier
 *  d'heures, le POURCENTAGE de la règle qui l'a produit — celui de la version
 *  en vigueur ce jour-là. Le Nachweis jetait ce nombre et allait rechercher le
 *  taux ailleurs, sans date. Il le garde désormais : l'heure et le taux qui la
 *  paie voyagent ensemble, du même moteur, comme à la porte de la paie. */
const ZUSCHLAG_SPALTE = { Nachtzuschlag: "nz", Sonntagszuschlag: "sz", Feiertagszuschlag: "fz" }; const SPALTE_TYP = (g) => (!g ? null : g.typ === "nacht" ? "nz" : g.typ === "feiertag" ? "fz" : g.typ === "tag" && (g.tage || []).includes(6) ? "sz" : null);   // AUDIT L-M3 (C1, 06.11.2026) : la colonne se lit au NOM standard, sinon au TYP de la règle (Lohnart, puis nom) quand aucune règle active ne porte le nom standard de cette colonne ; tout le reste va à « sonst » — compté au total, jamais jeté
const spalteFuer = (sd, r) => { if (r.typ === UEZ_TYP) return "uez"; if (ZUSCHLAG_SPALTE[r.name]) return ZUSCHLAG_SPALTE[r.name]; const regeln = (((sd && sd.zuschlaege) || ZUSCHLAG_DEF).regeln || []); const g = regeln.find((x) => x && x.lohnart != null && x.lohnart === r.lohnart) || regeln.find((x) => x && x.name === r.name); const t = SPALTE_TYP(g); return t && !regeln.some((x) => x && x.aktiv && ZUSCHLAG_SPALTE[x.name] === t) ? t : "sonst"; };
function zuschlagStunden(sd, e, date) {
  const zu = zuschlaegeFuer(sd, e, date, 1);
  const out = { uez: 0, nz: 0, sz: 0, fz: 0, sonst: 0, teile: [] };
  for (const r of zu.list || []) {
    // Les règles configurables portent un TYP : nacht → NZ ; tag(dimanche)
    // → SZ ; feiertag → FZ. Une règle Samstag n'a pas de colonne au template.
    const spalte = spalteFuer(sd, r);   // K3-ZUSCHLAG-SAETZE : le ÜZ saisi par le Lohnmanager remplit la colonne ÜZ du gabarit
    if (!spalte) continue;
    out[spalte] += r.h;
    out.teile.push({ spalte, prozent: prozentSatz(r.proz), h: r.h, ...(r.eurProStunde != null ? { eurProStunde: r.eurProStunde } : {}) });   // ORDRE PAIE n°3 — le gabarit LNW/PDF lit CE taux ; K1-LOHN-ZUSCHLAG : ou ce montant €/h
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
/** `vmaAusLohn` — 05.09.2026 · BEFUND LNS-005. En régime « auszahlung », la
 *  ligne VMA du document est LUE DE LA PAIE, jamais recalculée : l'écran
 *  passe ici la ligne que `berechneLohnMonat` a produite pour cet homme et ce
 *  mois (`{tage, satz, betrag}` ou l'euro nu). C'est la promesse du critère ①
 *  du §20 — « Lohn → Nachweis : identique » — tenue par CONSTRUCTION et non
 *  par coïncidence de deux calculs. Sans elle, le document calcule avec la
 *  MÊME fonction partagée et tombe sur le même euro ; la différence est
 *  qu'alors il l'affirme, au lieu de le recopier. */
export function nachweisMonat({ monat, name, sd, einsaetze = [], kategorien = [],
  azkVormonat = 0, sollStunden = null, ohneEigenenSoll = false, ist = {},
  vmaAusLohn = null, mindestAusLohn = null, befund = null, azkKorrekturen = null, azkEinstellungen = null, azkGuthabenBezahlbar = null, azkVormonatAufbau = 0, azkBezahlbar = null, festsatzZeile = undefined }) {   // LN-ABGLEICH 04.11.2026 : `azkVormonatAufbau` — der Aufbau des Vormonats (Stunden), in diesem Monat ausgezahlt (`azkVormonatAufbauFuer`)   // B-13 : `azkGuthabenBezahlbar` — bezahlbares AZK-Guthaben (Stunden) vor dem Abbau, aus der Kette ; null = 0
  // 29.09.2026 · Z3, clause 226 — LE STUNDENZETTEL NE FOUILLE PLUS `state:ist`.
  // `(ist || {})[e.id]` disait DEUX choses à la fois : « prends la case » et
  // « s'il n'y a pas de magasin, fais comme s'il était vide ». La seconde est
  // exactement le piège de [[le-garde-fou-qui-cache-le-manque]] — une feuille
  // d'heures qui imprime le plan sans jamais dire qu'elle n'a pas vu le réel.
  // La carte sépare les deux : `null` pour « pas de relevé », et
  // `karte.magazine.ist` pour « personne ne m'a donné le magasin ».
  const karte = karteOder(befund, { ist }); const zl = zeilenAusLauf(monat, name, sd, einsaetze, ist, befund);
  const stammAus = maByName(sd, name) ? null : lohnStamm(sd, name); if (stammAus) sd = stammAus.sd; const ma = (stammAus && stammAus.ma) || maByName(sd, name) || { name };   // 06.11.2026 · AUDIT L-B5 (AS-2) : un homme SORTI (fiche retirée, `mitarbeiterEntfernen`) se lit au registre `sd.austritte` — contrat et taux du jour du départ, comme l'Einsatzlohn (`lohnStamm`) ; sans cela l'Aufbau AZK retenu le mois d'avant n'était jamais versé
  // Bloc 12 : le Soll vient du contrat, mais son VOLUME reste réglable
  // (sd.vertragStunden) — le catalogue ne fournit que les défauts.
  const maMonat = maVertragAm(ma, /^\d{4}-\d{2}$/.test(String(monat || "")) ? `${monat}-${String(new Date(Date.UTC(+monat.slice(0, 4), +monat.slice(5, 7), 0)).getUTCDate()).padStart(2, "0")}` : null); const vertragRoh = vertragDesMonats(ma, monat, sd, vertragMitVolumen(maMonat, sd)); /* 06.11.2026 · AUDIT L-B4 (AS-1) : le Soll d'un mois est celui du contrat EN VIGUEUR à la fin de CE mois (ma.vertragVerlauf, lib/vertrag.js#vertragAm) — rejouer octobre en novembre ne prend plus le contrat de novembre */ const azkEin = azkEinstellungAm(azkEinstellungen, monat, ma.id, sd, { vertragStunden: vertragRoh && vertragRoh.stunden });   // K1-AZK : le Soll RÉGLÉ (Wochenstunden, ou Arbeitstage × la Tagesreferenz de la règle ÜZ) ; null sans réglage · FEHLER 6 : rang MA > Vertrag > Standard
  // n°143 : un Soll imposé remplace le volume du contrat — c'est ainsi que le
  // document Büro se juge contre SON propre Soll, sans toucher au reste.
  const vertrag = (+sollStunden > 0)
    ? { ...(vertragRoh || { label: "Büro" }), stunden: +sollStunden, label: "Büro-Soll" }
    // n°63 : un document sans Soll propre n'emprunte PAS celui du chantier.
    : ohneEigenenSoll ? null : azkEin.sollMonat != null ? { ...(vertragRoh || { label: "AZK-Einstellung" }), stunden: azkEin.sollMonat, sollQuelle: "azk-einstellung" } : vertragRoh;   // K1-AZK : le réglage du Lohnmanager remplace le volume du contrat pour CE mois
  // BEFUND LNS-N02 : les taux du gabarit se jugent AU MOIS DU DOCUMENT, pas au
  // jour où quelqu'un l'ouvre — un mois clos garde ses valeurs (décision 3).
  const saetze = nachweisSaetze(sd, monat);
  // BEFUND LNS-005 : le RÉGIME du VMA se juge lui aussi au mois du document —
  // « gültig ab » comme une règle de Zuschlag, donc un mois clos garde le
  // sien. Le taux et le seuil restent ceux du réglage : ce sont des nombres
  // imprimés, pas une frontière d'argent.
  const vma = vmaRegelAm(sd, monat);
  const zuschlagJeTag = nwSchalter(NACHWEIS_ZUSCHLAG_VERTRAG_TAG_SCHALTER); const mitZuschlag = zuschlagJeTag ? true : zuschlaegeErlaubt(maMonat);   // L-B4 : le contrat du mois (le jour près, `zuschlagVertragGesperrt(ma, sd, d)` plus bas)   // L14 (AN) : le contrat du JOUR tranche, ligne par ligne (lib/vertrag.js L-M9) — un passage à « _oz » le 16 ne remet plus à 0 les Zuschläge des jours d avant, le Nachweis dit ce que la paie (lohnVoll) verse

  // ---------- 1. Les lignes journalières : les Einsätze du mois ----------
  const zeilen = [];
  for (const e of (zl && zl.zeilen) ? [] : (lohnMineurAn(LOHN_MINEURS.UEZ_JE_TAG) ? mitUezTagesVorlauf(nurMonatsTage((einsaetze || []).filter((x) => x && gleicherName(x.name, name) && x.monday && zaehltAlsEinsatz(x) && !x.lohnZaehltNicht).map((x) => (x.date ? x : { ...x, date: dayDate(x.monday, x.tag) })), monat).filter((x) => x.date && !konstatOffen(x, karte.istFuer(x), x.date)), (x) => istEinsatz(x, karte.istFuer(x), x.date).e.net) : einsaetze)) {   // D1 (13.11) : sous lohn:uez_je_tag ; AUS = la boucle d'avant   // m6 (07.11) : l'ÜZ du JOUR, comme la paie
    if (!gleicherName(e.name, name) || !e.monday) continue;
    const d = dayDate(e.monday, e.tag);
    if (!d || isoDay(d).slice(0, 7) !== monat) continue;
    // K-1465 (03.09) : la même question, sous le même nom que la répartition —
    // storniert / gelöscht / non confirmé : dehors. (Prédicat inchangé.)
    if (!zaehltAlsEinsatz(e) || e.lohnZaehltNicht) continue;   // audit 10.11 Lohn M1 : `lohnZaehltNicht` (lohnMonatQuelle.js#lohnZaehltMarkiert) — la porte du Lohn-Monat (Bestätigung, pas après aujourd'hui)
    // n°275 : à partir d'ici, `eff` — le réel constaté quand il est tranché,
    // le plan sinon. Toute la ligne (plage, pause, heures, Zuschläge, VMA) se
    // bâtit sur LUI : une heure qui n'a pas été travaillée ne s'imprime pas,
    // et une fenêtre de nuit qu'on n'a pas atteinte ne se majore pas.
    const { e: eff, ist: aufIst, abrechnung: lmAbr } = istEinsatz(e, karte.istFuer(e), d); if (konstatOffen(e, karte.istFuer(e), d)) continue; // D2 : attend son constat · `ist` etait JETE : l'ecran ne pouvait pas savoir que l'euro reposait sur le plan (ABW-NULL-OHNE-IST-01)
    // 29.09.2026 — WORTLAUT 229 : le code sous lequel la paie compte est celui
    // de la PREMIÈRE fonction, quelle que soit l'écriture (« 300 SAS »,
    // « 300 SAS / 250 BE », « SAS/BE », « 302 SAS/BE ») : `abrechnungsCode`.
    const code = abrechnungsCode(e.funktion);
    // 17.09.2026 (Zweitfunktion) : la colonne « als » écrit les DEUX fonctions,
    // « 300 SAS / 250 BE » ; les heures et le Zusatz se comptent sous `code`,
    // la première — décision de Proprietaire : « la première pour le Lohn ».
    // Une écriture d'un seul trait (« SAS/BE », « 302 SAS/BE ») porte sa
    // seconde fonction en elle : elle se lit par `funktionenTeilen`.
    const zweitCode = funktionsCode(e.zweitfunktion) || funktionsCode(funktionenTeilen(e.funktion).zweitfunktion);
    const als = funktionAnzeige(code ? funktionsLabel(code) : "",
      zweitCode && zweitCode !== code ? funktionsLabel(zweitCode) : "");
    // n°233 : le Stundenzettel lisait `e.wirk.zuschl` — toujours faux pour un
    // Ausfall bezahlt. Il documentait donc NZ/SZ/FZ à « — » pendant que la
    // ligne de paie et le DATEV les versaient (mesuré : 558,00 € contre
    // 621,29 €, le même mois, le même homme). Une seule question, posée par
    // `zuschlagPflicht`, qui connaît la case des Konditionen.
    const zs = zuschlagPflicht(e.wirk, d) && (zuschlagJeTag ? zuschlaegeErlaubt(ma, sd, d) : !zuschlagVertragGesperrt(ma, sd, d)) ? zuschlagStunden(sd, eff, d) : { nz: 0, sz: 0, fz: 0, teile: [] };   // LN-KONFORMITÄT : Geringfügig / Teilzeit ohne Zuschläge
    const std = H(eff.net);
    zeilen.push({
      art: "einsatz", datum: isoDay(d), tagKurz: TAGE_KURZ[d.getDay() === 0 ? 6 : d.getDay() - 1],
      als, code, zweitCode: zweitCode && zweitCode !== code ? zweitCode : null,
      von: eff.von || "", bis: eff.bis || "", pause: eff.net && eff.von && eff.bis ? R2(H(pauseMinBeiAbrechnung(lmAbr, (nwSchalter(NACHWEIS_PAUSE_GELEBT_SCHALTER) ? nwSpanne(eff.von, eff.bis, d, parseHMdiff(eff.von, eff.bis)) : parseHMdiff(eff.von, eff.bis)) - eff.net, e.von && e.bis ? parseHMdiff(e.von, e.bis) - (+e.net || 0) : 0))) : 0,   /* C3 (17.11) : unter lohn:nachweis_pause_abrechnung_1117 */
      // R02 (03.09.2026) : `std` est l'heure de l'ÉCRAN (2 décimales) ; les
      // MINUTES exactes voyagent à côté d'elle, parce que l'argent du
      // Grundlohn se calcule sur la vraie durée (n°65) et non sur l'affichage.
      std, netMin: +eff.net || 0, uez: zs.uez || 0, nz: zs.nz, sz: zs.sz, fz: zs.fz,
      // BEFUND LNS-N02 : le taux de CHAQUE panier d'heures majorées, tel que
      // le moteur daté l'a rendu. La colonne du gabarit reste un nombre
      // d'heures ; le pourcentage qui les paie voyage à côté d'elles.
      zuTeile: zs.teile || [],
      baustelle: e.baustelle || "", anr: e.anr || "",
      // BEFUND LNS-005 : LA MÊME question que la porte de la paie, posée par
      // la MÊME fonction (`lib/lohn.js#vmaTagesSatz`) — sur les minutes
      // NETTES retenues, celles-là mêmes qui portent `std`.
      vma: vmaVertragErlaubt(ma, sd, d) ? vmaTagesSatz(vmaMinVon(e, eff.net), vma) : 0, ...(e.ausfallOrt && e.ausfallOrt.st !== "offen" ? { vmaMin: e.ausfallOrt.min } : {}),   // LN-KONFORMITÄT : VMA nur Vollzeit / Werkstudent
      // …et le régime de CE JOUR-LÀ (décision 3) : une Schicht d'avant le
      // « gültig ab » garde l'ancien — elle s'imprime, elle ne se verse pas.
      vmaZahlt: vmaVertragErlaubt(ma, sd, d) && vmaTagesSatz(vmaMinVon(e, eff.net), vma) > 0
        && vmaRegelAm(sd, d).modus === "auszahlung",
      ...lohngruppeZeile(sd, ma, e.funktion, code, d) /* 11.11.2026 · ENTSCHEID (F), Schalter AUS = {} : la Lohngruppe du contrat (lib/lnOptimierung.js) */, aufIst, ...(e.aussendienst === true && !(e.ausfallOrt && e.ausfallOrt.st === "nein") ? { aussendienst: true } : {}), ...(lmAbr ? { lmEntschieden: true } : {}), ...(mindestZeileIstBuero(e) ? { buero: true } : {}), ...(krankRestZeile(e, eff.net, aufIst) ? { krankRest: true } : {}), ausfall: /Ausfall/.test(e.wirk.label || ""), // documentée comme telle, jamais comme prestation
    });
  } if (zl) { if (zl.zeilen) zeilen.push(...zl.zeilen.map(zeileKopie)); else zl.zeilen = zeilen.map(zeileKopie); } { const jeTag = new Map(); for (const z of zeilen) if (z.art === "einsatz") { const l = jeTag.get(z.datum) || []; l.push(z); jeTag.set(z.datum, l); } for (const [tag, l] of jeTag) { if (l.length < 2) continue; const satz = vmaVertragErlaubt(ma, sd, tag) ? vmaTagesSatz(l.reduce((s, z) => s + (+(z.vmaMin ?? z.netMin) || 0), 0), vma) : 0; l.forEach((z, i) => { z.vma = i === 0 ? satz : 0; z.vmaZahlt = i === 0 && satz > 0 && vmaRegelAm(sd, tag).modus === "auszahlung"; }); } } vmaAussendienstZeilen(zeilen, { sd, ma, erlaubt: (t) => vmaVertragErlaubt(ma, sd, t), zahlt: (t) => vmaRegelAm(sd, t).modus === "auszahlung" });   /* LN-OPTIMIERUNG ⑦ : Außendienst 25 € auf Code 999 (ab 01.12.2026) */   // 06.11.2026 · AUDIT L-M4 (C2) : un VMA par JOUR CIVIL (§ 9 Abs. 4a EStG) — les minutes nettes des Einsätze du même jour s'additionnent avant le seuil, un seul VMA, porté par la première ligne du jour (comme berechneLohnMonat) ; un jour à une ligne ne change pas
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
      baustelle: k.krankFrage && !k.krankRest ? `${z.name}, noch nicht geklärt` : k.krankRest ? `${z.name}, Rest der Schicht` : z.name, ...(k.krankRest ? { krankRest: true, azkStd: k.azkStunden } : {}), vma: 0, // une catégorie n'ouvre jamais un VMA
      // n°111 : quand deux catégories se disputaient le jour, on en payait
      // DEUX. Une seule compte désormais — et la ligne dit laquelle a cédé,
      // sinon le lecteur croit que l'autre n'a jamais existé.
      verdraengt: k.verdraengt || null, satz: Number.isFinite(+k.satz) && +k.satz > 0 ? +k.satz : null, // R3.3 : le taux des 13 semaines voyage jusqu'au Lohn du document
    });
  }
  zeilen.sort((a, b) => a.datum.localeCompare(b.datum)); vmaAussendienstBueroZeilen(zeilen, { sd, ma, erlaubt: (t) => vmaVertragErlaubt(ma, sd, t), zahlt: (t) => vmaRegelAm(sd, t).modus === "auszahlung" });   // 09.11.2026 · LN-OPTIMIERUNG ⑦b : der markierte Büro-Tag trägt den VMA Außendienst

  // ---------- 2. Le damier des compteurs ----------
  // 03.09.2026 (R02 · A9, contrôle n° 1 du décodage) — LA CASE « (offen) ».
  // Une Schicht planifiée SANS fonction est une saisie ordinaire depuis Q25
  // (« + Mitarbeiter » ne pré-choisit plus de fonction, la carte dit
  // « (offen) ») : `funktionsCode` rend alors `null`. Mesure du 02.09 sur une
  // journée 06:45–15:20, 485 min nettes : la ligne imprimait 8,08 h, le
  // Grundlohn payait 8,08 h × 18,00 €/h, l'AZK-Ist comptait 8,08 h —
  // et le damier restait à ZÉRO, donc `zeilenGleichZaehler` = false sur un
  // document qu'on est en train d'imprimer.
  // Ces heures ne se rangent ni de force dans un code (ce serait inventer une
  // fonction) ni dans UP (ce serait déclarer improductif un chantier
  // travaillé) : elles ont leur PROPRE compteur, nommé, qui ne s'imprime
  // qu'à condition de porter des heures — le gabarit officiel garde ses
  // treize colonnes tant que chaque Schicht porte son code.
  const zaehler = { funktionen: {}, kategorien: {}, ohneFunktion: 0 };
  for (const f of FUNKTIONS_KATALOG) zaehler.funktionen[f.code] = 0;
  for (const z of ZEIT_KATEGORIEN) zaehler.kategorien[z.id] = 0;
  // Le filet du contrôle n° 1 : les jours dont les heures ne tombent dans
  // AUCUN compteur. Il reste vide aujourd'hui — mais le jour où une catégorie
  // vivra sans case au damier, l'écran pourra dire LEQUEL, au lieu d'un NaN
  // muet (03.09.2026, R02 · A13).
  const ohneZaehler = [];
  for (const z of zeilen) {
    if (z.art === "einsatz" && (z.lohngruppe || z.code)) zaehler.funktionen[z.lohngruppe || z.code] = R2(zaehler.funktionen[z.lohngruppe || z.code] + z.std);   // (F) : die Stunden unter der Lohngruppe der Abrechnung
    else if (z.art === "einsatz") zaehler.ohneFunktion = R2(zaehler.ohneFunktion + z.std);
    else if (z.art === "kategorie" && z.kategorie in zaehler.kategorien) zaehler.kategorien[z.kategorie] = R2(zaehler.kategorien[z.kategorie] + z.std);
    else if (z.art === "kategorie" && AUSFALL_MOTIVE.some((m) => m.id === z.kategorie)) zaehler.kategorien[z.kategorie] = R2((zaehler.kategorien[z.kategorie] || 0) + z.std); else if (z.std) ohneZaehler.push(z.datum);
  }

  // ---------- 3. Le panneau Lohnkosten ----------
  // JOSAN-P0-004 : le barème du Zusatz se résout comme dans la PAIE — individuel
  // d'abord (`lohnRec.zusaetze[code]`), global ensuite. Auparavant le Nachweis
  // ne lisait que le global, et le Stundenzettel contredisait la fiche de paie.
  // 01.10.2026 · MISSION E2b (décision 43) — LE STUNDENZETTEL LIT LE BARÈME À
  // LA DATE DE CHAQUE JOURNÉE, comme la paie (`lohnVoll`). L'euro se calcule
  // journée par journée ; le taux IMPRIMÉ d'une ligne (Grundlohn, Zusatz d'un
  // code) est celui de la DERNIÈRE journée du mois qui le porte, celui qui
  // vaut encore à la fin du mois (même règle que la décision 39 pour les
  // Zuschläge). Sans Kondition datée, `grundlohnAm` et `satzHerkunft` lisent
  // le barème reçu tel quel : le document ne bouge pas d'un octet.
  const tageIso = zeilen.map((z) => z.datum).filter(Boolean);
  const monatsEnde = (() => {
    const m = /^(\d{4})-(\d{2})$/.exec(String(monat || ""));
    return m ? isoDay(new Date(+m[1], +m[2], 0)) : null;
  })();
  const letzterTag = tageIso.length ? tageIso[tageIso.length - 1] : monatsEnde;
  const grundsatz = grundlohnAm(sd, ma.id, letzterTag);
  const einsatzStd = R2(zeilen.filter((z) => z.art === "einsatz").reduce((s, z) => s + z.std, 0));
  // n°64 (standard) + n°104 (réglable) : le Krank n'est PAYÉ qu'en Vollzeit,
  // sauf réglage contraire dans le panneau Vertragsart × catégorie
  // (sd.absenzRegeln). zk.bezahlt reste le verrou dur : AZK Auf/Ab ne se
  // paient JAMAIS, quel que soit le réglage.
  // n°224 : la règle vit dans lib/lohn.js#kategorienLohn — UNE autorité que
  // le Lohn-Monat lit aussi. Deux documents, un moteur.
  const katLohn = kategorienLohn(sd, ma, zeilen
    .filter((z) => z.art === "kategorie").map((z) => ({ kuerzel: z.als, stunden: z.std, datum: z.datum, satz: z.satz })));
  const kategorieBezahlt = katLohn.stunden;

  const eigeneZeilen = nachweisEigeneZeilenAn(), katLinien = eigeneZeilen ? Object.values(katLohn.je).reduce((s, k) => s + (k.bezahlt ? +k.summe || 0 : 0), 0) : 0;   // P1 P22 (lohn:nachweis_eigene_zeilen_1114, AUS) : l'argent des lignes de catégorie PAYÉES sort du Grundlohn ; AUS = 0, Grundlohn = TOUTES les heures payées comme avant
  const grundStunden = R2(einsatzStd + kategorieBezahlt);
  // R02 (03.09.2026) — L'EURO DU GRUNDLOHN SE CALCULAIT SUR L'AFFICHAGE.
  // Mesuré : 06:45–15:20 moins 30 min de pause = 485 min nettes, 18,00 €/h.
  //   Stundenzettel : R2(485/60) = 8,08 h × 18,00 € .......... 145,44 €
  //   Porte de la paie (lib/lohn.js#lohnVoll, `eff.net/60*rate`)  145,50 €
  // Six centimes par journée entre les DEUX documents officiels qui doivent
  // s'accorder au centime (A11, frontière R1) — et invisibles, puisque les
  // deux surfaces impriment « 8,08 » dans la colonne des heures.
  // Le n°65 avait déjà tranché dans ce fichier même, pour les heures de
  // majoration : « L'arrondi n'a rien à faire dans la donnée : il appartient
  // à l'AFFICHAGE … l'argent se calcule une seule fois, sur la vraie durée. »
  // La ligne du Grundlohn suit enfin la même règle : `grundStunden` reste
  // l'heure IMPRIMÉE (et celle de l'AZK) ; l'euro, lui, se calcule sur les
  // minutes exactes de chaque Einsatz (`einsatzLohnExakt`, plus bas).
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
    .filter((z) => z.art === "kategorie" && !["azk_auf", "azk_ab"].includes(z.kategorie) && !(z.kategorie === "up" && upRegelNeu(sd, z.datum || monat) && katLohn.je.up && !katLohn.je.up.bezahlt))   /* Z4 1224 : `azkStd` */   // QCM W1I.5 : la Schulung ne se crédite que si elle est du temps de travail PAYÉ (B3 : Vollzeit) · B-05 (K1E-16) : seulement à partir du Stichtag `sd.upRegelAb` ; avant, toute UP reste dans l'Ist
    .reduce((s, z) => s + (z.azkStd ?? z.std), 0)); const katBezahltAm = (z) => { const zk = zeitKategorie(z.als); return !!(zk && zk.bezahlt && absenzBezahlt(sd, ma, zk.id, z.datum)); }, azkKatUnbezahlt = R2(zeilen.filter((z) => z.art === "kategorie" && !["azk_auf", "azk_ab"].includes(z.kategorie) && !(z.kategorie === "up" && upRegelNeu(sd, z.datum || monat) && katLohn.je.up && !katLohn.je.up.bezahlt) && !katBezahltAm(z)).reduce((s, z) => s + (z.azkStd ?? z.std), 0)), azkIstBasis = R2(einsatzStd + azkKategorien - azkKatUnbezahlt);   // 06.11.2026 · AUDIT L-B1 (décision A 20261106T205849Z-A-B-7h5o, pt 4) — LE KRANK NON PAYÉ NE CRÉE PAS D'AUFBAU. Mesuré : Werkstudent 80 h (= Soll) + 16 h Krank non payé (n°64) → Ist 96 → Aufbau 16 h « einbehalten » (−240 € en octobre, +240 € en novembre) : le Krank non payé finissait payé, décalé d'un mois (azkFolgemonat.js : « Ist = Arbeit + BEZAHLTE Abwesenheiten »). n°104 reste vrai : une heure non payée COMBLE le Soll (Lili 15 h + 8 h Krank → Ist 23), elle ne le DÉPASSE jamais (`azkIstMitSoll`, la même règle de paie que kategorienLohn ligne par ligne)
  const azkIstStunden = R2(einsatzStd + azkKategorien), azkIstMitSoll = (soll) => R2(azkIstBasis + (Number.isFinite(+soll) && +soll > 0 ? Math.min(azkKatUnbezahlt, Math.max(0, +soll - azkIstBasis)) : azkKatUnbezahlt));
  // n°230 : chaque `summe` ci-dessous est une LIGNE D'ARGENT (une Lohnart du
  // mois). Son arrondi ne s'écrit plus ici : il vit dans
  // `lib/lohn.js#geldLinie`, la même autorité que lit la porte de la paie.
  // Le résultat est identique au centime près — c'était déjà le bon niveau
  // d'arrondi — mais la garantie n'est plus une coïncidence : si la règle
  // change, les deux documents bougent ensemble.
  // ============================================================
  //  05.09.2026 · BEFUNDE LNS-002 (kritisch) et LNS-004 — LE NACHWEIS EST LA
  //  PAIE, IMPRIMÉE : IL NE LA REFAIT PAS, IL LIT CE QU'ELLE A DÉCIDÉ.
  //
  //  Ce panneau composait son euro par une SECONDE arithmétique : le Grundlohn
  //  nu × toutes les heures d'un côté, le Zusatz d'un code × les heures de ce
  //  code de l'autre, chaque morceau arrondi pour lui-même. Deux défauts, une
  //  seule cause — mesurés sur le monde du test allégé (VT-LNS, 05.09) :
  //
  //   · LNS-002 — un taux EXPLICITE par fonction, celui auquel la porte de la
  //     paie donne la priorité (`rateFor`, branche `fest` de `satzHerkunft`),
  //     n'entrait NULLE PART dans ce calcul. Sur le code dont le taux n'a
  //     jamais été saisi — il vaut donc zéro, la Schicht se compte sans taux et
  //     la paie ne verse rien — le Stundenzettel remis au Mitarbeiter annonçait
  //     126,00 € en septembre et 378,01 € en octobre que la fiche de paie ne
  //     verse pas. C'est la classe fermée par JOSAN-P0-004 pour le
  //     Funktionszusatz et restée ouverte pour le taux fixe.
  //   · LNS-004 — deux arrondis pour UNE ligne d'argent : 3.367,54 € imprimés
  //     contre 3.367,55 € versés, dès qu'un code n'a pas des heures rondes.
  //
  //  DEPUIS : le taux de chaque Einsatz vient de la MÊME autorité que la paie
  //  (`lib/lohn.js#satzHerkunft`, collée à `rateFor` — elle rend le total ET
  //  d'où viennent ses deux morceaux) ; l'argent se calcule PAR EINSATZ sur les
  //  minutes exactes, se somme, et s'arrondit UNE fois : la ligne de Lohnart du
  //  mois, mot pour mot `logic.js#berechneLohnMonat` (n°230, décision 4).
  //  Le panneau, lui, DÉCOMPOSE cette ligne unique — chaque code porte son
  //  Zusatz arrondi, la ligne Grundlohn porte le reste. Les lignes imprimées
  //  s'additionnent donc au centime à l'euro versé, ce qui est la seule
  //  promesse que ce document ait à tenir.
  // ============================================================
  // E2b : la composition du taux au JOUR de la ligne (`datum`), jamais au jour
  // où le document s'imprime.
  const herkunftVon = (als, datum) => (ma.id ? satzHerkunft(sd, ma.id, als, datum)
    : { satz: grundsatz, grund: grundsatz, zusatz: 0 });
  let einsatzLohnExakt = 0;   // Σ (Grundlohn + Zusatz) × heures, par Einsatz
  const zusatzExakt = {};     // la part de Zusatz du même Σ, par code
  const festJeCode = {}; const letzterTagJeCode = {}; // E2b : le jour qui donne son taux IMPRIMÉ au code · P052-4 : festJeCode = la part payée à un taux EXPLICITE, par code (nachweisFestsatz.js)
  for (const z of zeilen) {
    if (z.art !== "einsatz") continue;
    const h = (z.netMin || 0) / 60;
    const hk = herkunftVon(z.lohngruppe ? funktionsLabel(z.lohngruppe) : z.als, z.datum), zc = z.lohngruppe || z.code;   // (F) 11.11.2026 : la Lohngruppe du contrat (lib/lnOptimierung.js#lohngruppeZeile)
    einsatzLohnExakt += h * hk.satz;
    if (zc && hk.zusatz) zusatzExakt[zc] = (zusatzExakt[zc] || 0) + h * hk.zusatz;
    if (z.lohngruppe) letzterTagJeCode[z.lohngruppe] = z.datum; else if (z.code) letzterTagJeCode[z.code] = z.datum; festsatzMerken(festJeCode, zc, h, hk, grundsatz);   // 13.11 fusion D13 × 38 : le Festsatz suit le code PAYÉ (zc = Lohngruppe sous EIN, z.code sous AUS)
  }
  // LA ligne de Lohnart des Einsätze du mois — celle que la paie verse.
  const einsatzLohn = geldLinie(einsatzLohnExakt);
  const funktionsLinien = {};
  for (const f of FUNKTIONS_KATALOG) {
    const std = zaehler.funktionen[f.code];
    // Le Zusatz IMPRIMÉ est celui que la paie applique : un taux explicite DIT
    // déjà le total, aucun supplément ne se pose par-dessus.
    const zusatz = herkunftVon(funktionsLabel(f.code), letzterTagJeCode[f.code] || letzterTag).zusatz;
    if (std || zusatz) funktionsLinien[f.code] = { stunden: std, zusatz,
      summe: geldLinie(zusatzExakt[f.code] || 0) };
  }
  const zusatzLinien = geldLinie(Object.values(funktionsLinien)
    .reduce((s, x) => s + x.summe, 0));
  const lohnkosten = {
    // R02 (03.09.2026) : `stunden` = ce qui s'imprime ; `summe` = l'euro. Il
    // reste ce que la ligne de Lohnart du mois n'a pas déjà donné aux lignes de
    // code — décomposition d'un seul arrondi, jamais un second calcul.
    grundlohn: grundlohnLinie({ sd, ma, zeilen: eigeneZeilen ? zeilen.filter((z) => z && z.art === "einsatz") : zeilen, stunden: eigeneZeilen ? einsatzStd : grundStunden, satz: grundsatz,   // m11 (07.11) : `versionen` quand le mois porte deux taux · P1 P22 (AN) : les heures des Einsätze seules
      summe: geldLinie(einsatzLohn - zusatzLinien + katLohn.betrag - katLinien) }),   // P1 P22 : AN = sans les catégories (elles ont leur ligne), le total ne bouge pas ; AUS = − 0
    funktionen: funktionsLinien,   // par code : la ligne ne porte que le ZUSATZ
    kategorien: {}, ...(eigeneZeilen ? { eigeneZeilen: true } : {}),   // UP/Krank/Urlaub/Feiertag : mémo des heures (déjà dans grundlohn) ; P1 P22 (AN) : leurs lignes, HORS du Grundlohn — `eigeneZeilen` le dit aux lecteurs (écran, gabarit)
    zuschlaege: {},   // ÜZ/NZ/SZ/FZ : heures × taux de leur ligne × % de leur version
    // BEFUND LNS-005 — LA LIGNE VMA, ET D'OÙ ELLE VIENT.
    //  · régime « auszahlung » et la paie fournie (`vmaAusLohn`) : c'est SON
    //    euro, recopié — le document ne peut plus s'écarter de la fiche ;
    //  · sinon : la ligne de Lohnart du mois, arrondie UNE fois (n°230), sur
    //    les jours que la fonction PARTAGÉE a jugés éligibles.
    // Le compte de jours voyage à côté de l'euro : le lecteur du gabarit doit
    // pouvoir refaire « 13 jours × 14,00 € » de tête.
    vma: 0,
  }; festsatzAufteilen(lohnkosten, festJeCode, { an: festsatzZeile === undefined ? festsatzZeileAn() : !!festsatzZeile, stunden: zaehler.funktionen });   // P052-4 (interrupteur lohn_nachweis_festsatz_zeile, AUS) : la part au taux explicite sur la ligne de sa fonction
  const vmaTage = zeilen.reduce((s, z) => s + (z.vma ? 1 : 0), 0);
  const vmaZahlTage = zeilen.reduce((s, z) => s + (z.vmaZahlt ? 1 : 0), 0);
  // La ligne du gabarit — TOUT le VMA du mois, arrondi une fois (n°230).
  lohnkosten.vma = vmaAussendienstSumme(zeilen) ?? vmaMonatLinie(vmaTage, vma).betrag;   // LN-OPTIMIERUNG ⑦ : mit Außendienst-Tagen die Summe der Tagessätze
  // Ce qui en est VERSÉ : les jours dont le régime, à leur date, dit
  // « auszahlung ». Lu de la paie quand l'appelant l'apporte — jamais
  // recalculé à côté d'elle (le document ne peut plus s'en écarter).
  const vmaGeliefert = vmaAusLohn == null ? null
    : (typeof vmaAusLohn === "object" ? +vmaAusLohn.betrag || 0 : +vmaAusLohn || 0);
  lohnkosten.vmaAusgezahlt = vmaGeliefert != null
    ? geldLinie(vmaGeliefert) : (vmaAussendienstSumme(zeilen, true) ?? vmaMonatLinie(vmaZahlTage, vma).betrag);
  lohnkosten.vmaTage = vmaTage;
  lohnkosten.vmaAusgezahltTage = vmaZahlTage;
  lohnkosten.vmaSatz = vma.satz;
  lohnkosten.vmaSchwelle = vma.schwelle;
  lohnkosten.vmaModus = vma.modus;
  lohnkosten.vmaLohnart = vma.lohnart;
  // « nicht ausgezahlt » : le document le DIT, et son total ne le compte pas.
  // Un mois sans le moindre jour de VMA n'a rien à qualifier : il retombe sur
  // le régime du mois, pour que la ligne à 0,00 € ne mente pas non plus.
  lohnkosten.vmaHinweis = lohnkosten.vma > 0
    ? lohnkosten.vmaAusgezahlt < lohnkosten.vma
    : vma.modus !== "auszahlung";
  lohnkosten.vmaAusLohn = vmaGeliefert != null;
  // n°224 : les lignes par catégorie viennent du MÊME moteur (`katLohn.je`) —
  // heures documentées même quand la catégorie n'est pas payée (n°104).
  lohnkosten.kategorien = katLohn.je;
  // Zuschläge : le taux horaire de référence d'une heure majorée est le
  // GRUNDLOHN du jour de la ligne (LN-ABGLEICH 04.11.2026 — jamais le Zusatz), et
  // son POURCENTAGE celui de la version en vigueur LE JOUR de cette Schicht
  // (BEFUND LNS-N02). Un mois à cheval sur deux versions garde donc les deux,
  // chacune avec ses heures et son euro — `versionen` ci-dessous.
  const zuschlagVersionen = { uez: new Map(), nz: new Map(), sz: new Map(), fz: new Map(), sonst: new Map() };   // L-M3 : « sonst » = les règles sans colonne du gabarit
  for (const z of zeilen) {
    if (z.art !== "einsatz") continue;
    const satz = ma.id ? zuschlagBasisAm(sd, ma.id, z.datum, rateFor(sd, ma.id, z.lohngruppe ? funktionsLabel(z.lohngruppe) : z.als, z.datum)) : grundsatz;   /* (F) 11.11.2026 */   // LN-ABGLEICH 04.11.2026 : la base d'une heure majorée est le GRUNDLOHN du jour (Lohnnachweise de la maison : NZ 25 % de 16 € = 4 €, quel que soit le code), la même que la paie (`lib/lohn.js#zuschlagBasisAm`)
    for (const t of z.zuTeile || []) {
      const eurH = t.eurProStunde != null ? t.eurProStunde : null, schluessel = eurH != null ? `eur:${eurH}` : t.prozent;   // K1-LOHN-ZUSCHLAG 30.10.2026 : une règle en € par heure paie h × montant (lib/lohn.js#zuschlagEuro) — une version €/h est une ligne à part
      const v = zuschlagVersionen[t.spalte].get(schluessel) || { prozent: t.prozent, stunden: 0, eur: 0, ...(eurH != null ? { eurProStunde: eurH } : {}) };
      v.stunden += t.h;
      v.eur += eurH != null ? t.h * eurH : t.h * satz * t.prozent / 100;
      zuschlagVersionen[t.spalte].set(schluessel, v);
    }
  }
  for (const key of ["uez", "nz", "sz", "fz", ...(zuschlagVersionen.sonst.size ? ["sonst"] : [])]) {   // L-M3 : « sonst » seulement quand une règle y tombe — un mois sans elle rend l'octet d'hier
    const stunden = key === "sonst" ? R2([...zuschlagVersionen.sonst.values()].reduce((s, v) => s + v.stunden, 0)) : R2(zeilen.reduce((s, z) => s + (z[key] || 0), 0));
    // 06.09.2026 — DÉCISION 39 : L'ORDRE DES VERSIONS EST CELUI DU CALENDRIER.
    //  Tant qu'UNE seule ligne s'imprimait, l'ordre de cette liste ne se
    //  voyait nulle part et un tri par pourcentage suffisait. Le jour où
    //  chaque version prend SA ligne du gabarit, cet ordre devient ce que le
    //  lecteur lit — et le tableau journalier, sur le même feuillet, est
    //  chronologique. Un relais qui BAISSE le taux (200 % → 125 % ; la
    //  décision 3 le permet autant qu'une hausse) aurait imprimé la version
    //  neuve AVANT l'ancienne, et `prozent` plus bas — « le taux du mois » —
    //  aurait nommé celle qui ne vaut plus à la fin du mois.
    //  `zeilen` est trié par date avant cette boucle : l'ordre d'insertion de
    //  la Map EST l'ordre d'apparition dans le mois. On ne trie donc plus, on
    //  le garde. (Deux versions du même taux restent UNE ligne : le gabarit
    //  imprime un taux, pas un numéro de règle.)
    const teile = [...zuschlagVersionen[key].values()];
    // Une seule ligne de Lohnart par majoration et par mois : l'arrondi tombe
    // sur elle, une fois, comme à la porte de la paie.
    const summe = mitZuschlag ? geldLinie(teile.reduce((s, v) => s + v.eur, 0)) : 0;
    // ============================================================
    //  06.09.2026 — DÉCISION 39 DE PROPRIETAIRE : « NACHWEIS — MOIS À CHEVAL SUR
    //  DEUX VERSIONS DE ZUSCHLAG : LES DEUX LIGNES S'IMPRIMENT (125 % ·
    //  heures · € et 200 % · heures · €), UNE LIGNE DE LOHNART PAR MAJORATION
    //  AU DATEV. LE PAPIER DIT CE QUE LA PAIE A FAIT. »
    //  (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md)
    //
    //  Les versions sont produites depuis le BEFUND LNS-N02 ; ce qui manquait
    //  est qu'elles s'ADDITIONNENT à l'euro versé. Chacune était arrondie pour
    //  elle-même, à côté d'un total arrondi séparément : tant qu'elles ne
    //  s'imprimaient pas, l'écart d'un centime ne se voyait pas ; le jour où
    //  elles prennent chacune une ligne du gabarit, le lecteur qui fait
    //  l'addition à la main tombe à côté du total — le défaut exact du n°230,
    //  rejoué une ligne plus bas, et sur le document remis à l'homme.
    //
    //  Les lignes par version DÉCOMPOSENT la ligne de Lohnart du mois, elles
    //  ne la refont pas : le reste va à la version LA PLUS RÉCENTE (celle dont
    //  le gabarit imprime déjà le taux dans `prozent`, et celle qui vaut encore
    //  à la fin du mois). C'est la doctrine que ce panneau applique déjà au
    //  Grundlohn face aux lignes de code — « décomposition d'un seul arrondi,
    //  jamais un second calcul ».
    //
    //  LES HEURES SUIVENT LA MÊME RÈGLE QUE L'EURO. Les heures majorées sont
    //  EXACTES dans la donnée (n°65 : 5,625 h, pour que l'argent se calcule
    //  dessus) et le gabarit en peint deux décimales. Deux versions arrondies
    //  chacune pour elle-même s'écartent donc du total de la majoration jusqu'à
    //  un centième — 3,755 h + 3,755 h imprimeraient « 3,76 + 3,76 = 7,52 »
    //  sous une colonne « Gesamt FZ » qui dit 7,51. Le même défaut que le
    //  centime, une colonne à gauche : le reste d'heure va lui aussi à la
    //  dernière version, et la somme des lignes imprimées EST la ligne du mois.
    // ============================================================
    const versionen = teile.map((v) => ({ prozent: v.prozent, stunden: R2(v.stunden),
      summe: mitZuschlag ? geldLinie(v.eur) : 0, ...(v.eurProStunde != null ? { eurProStunde: v.eurProStunde } : {}) }));
    if (versionen.length) {
      const letzte = versionen[versionen.length - 1];
      const restEur = geldLinie(summe - versionen.reduce((s, v) => s + v.summe, 0));
      if (restEur) letzte.summe = geldLinie(letzte.summe + restEur);
      const restStd = R2(stunden - versionen.reduce((s, v) => s + v.stunden, 0));
      if (restStd) letzte.stunden = R2(letzte.stunden + restStd);
    }
    lohnkosten.zuschlaege[key] = { stunden, summe,
      // Sans heure majorée, il n'y a pas de version à nommer : le gabarit
      // imprime alors le taux du mois, comme il l'a toujours fait.
      prozent: teile.length ? teile[teile.length - 1].prozent : saetze[key], ...(teile.length && teile[teile.length - 1].eurProStunde != null ? { eurProStunde: teile[teile.length - 1].eurProStunde } : {}),
      versionen };
  }
  const zulagenSumme = geldLinie(Object.values(lohnkosten.funktionen).reduce((s, x) => s + x.summe, 0)
    + Object.values(lohnkosten.zuschlaege).reduce((s, x) => s + x.summe, 0));
  lohnkosten.stdUndZulagen = geldLinie(lohnkosten.grundlohn.summe + katLinien + zulagenSumme);   // P1 P22 : AUS = + 0
  // LNS-005 : le total ne dit qu'un montant que la paie VERSE (« hinweis » en sort).
  // 22.10, ordre de Proprietaire (15 h 05) : le PLANCHER DE 8 H entre au total — lu de la
  // paie quand l'appelant l'apporte (`mindestAusLohn`), sinon la MÊME règle (`mindestJeTag`).
  const mindestGeliefert = mindestAusLohn == null ? null : (typeof mindestAusLohn === "object" ? +mindestAusLohn.betrag || 0 : +mindestAusLohn || 0);
  const miNw = mindestGeliefert == null ? mindestJeTag(zeilen.filter((z) => z.art === "einsatz").map((z) => ({ date: z.datum, ausfall: !!z.ausfall, lmEntschieden: !!z.lmEntschieden, buero: !!z.buero, krankRest: !!z.krankRest, L: { netMin: z.netMin, rate: ma.id ? rateFor(sd, ma.id, z.lohngruppe ? funktionsLabel(z.lohngruppe) : z.als, z.datum) : grundsatz } })), { name, sd }) : null;
  // Règle DATÉE : avant son Stichtag, aucune trace, pas même un champ à zéro.
  if (mindestGeliefert != null ? mindestGeliefert > 0 : (miNw.tage.length || miNw.sonder)) { lohnkosten.mindest = geldLinie(mindestGeliefert != null ? mindestGeliefert : miNw.eur); lohnkosten.mindestTage = mindestGeliefert != null ? ((typeof mindestAusLohn === "object" && +mindestAusLohn.tage) || 0) : miNw.tage.length; lohnkosten.mindestMin = mindestGeliefert != null ? ((typeof mindestAusLohn === "object" && +mindestAusLohn.minuten) || 0) : miNw.minuten; }   // R3.3 : les minutes du plancher, pour la ligne « Mindestvergütung » de l'écran et du PDF
  lohnkosten.gesamt = geldLinie(lohnkosten.stdUndZulagen + (lohnkosten.mindest || 0) + lohnkosten.vmaAusgezahlt);

  // ---------- 4. La chaîne AZK (Wortlaut 154) ----------
  // n°282 — le régime « ÜZ ausbezahlt » n'existe plus (Proprietaire 19.08 : « les
  // heures supplementaire vont au compteur » · « et sont considerer le moi
  // d apres ») : l'excédent part TOUJOURS en Aufbau, le `Math.min(ist, soll)`
  // est retiré avec le régime. n°227 : un mois sans la moindre saisie (un
  // férié auto-généré n'en est pas une) ne meut PAS le compte — il traverse.
  const gefuehrt = zeilen.some((z) =>
    z.art === "einsatz" || (z.art === "kategorie" && z.kategorie !== "feiertag")); const stdRef = !vertrag && !ohneEigenenSoll && grundsatz > 0 ? azkStandardReferenz(sd, monat) : null, azkSoll = vertrag || (stdRef ? { label: "Standard-Referenz", stunden: stdRef.sollMonat, sollQuelle: "standard-referenz" } : null);   // 30.10.2026 · K1-LOHN-AZK-CSS (Inhaber, Foto 2) : sans Vertragsart mais AVEC Grundlohn, le compte calcule contre la Standard-Referenz (8 h × 5 jours, réglable : règle ÜZ, AZK-Einstellung « Standard ») au lieu de se taire ; sans Grundlohn ou au Büro (n°63), le silence d'hier
  const azkSollBekannt = !!azkSoll && Number.isFinite(+azkSoll.stunden) && +azkSoll.stunden > 0; const azk = azkSollBekannt && gefuehrt   // 04.11.2026 · AZK-AUFBAU > GEARBEITET : ohne bekanntes Soll (0, leer, keine Zahl) KEIN Aufbau — `azkMonat` machte aus Soll 0 das ganze Ist zum Aufbau, und das LN-ABGLEICH behielt es vom Lohn ein. Das Konto steht still, `ohneSoll` sagt es.
    ? azkMonat({ soll: azkSoll.stunden, ist: azkIstMitSoll(azkSoll.stunden), vormonat: azkVormonat })
    : azkSoll
    ? { soll: azkSoll.stunden, ist: azkIstMitSoll(azkSoll.stunden), vormonat: +azkVormonat || 0,
      aufbau: 0, abbau: 0, neu: +azkVormonat || 0,
      unterdeckung: (+azkVormonat || 0) < 0, nichtGefuehrt: true, ...(azkSollBekannt ? {} : { ohneSoll: true }) }
    // n°63 : deux silences — « aucun contrat » vs « pas de Soll pour CE document » ; l'écran nomme la bonne cause.
    : { soll: 0, ist: azkIstStunden, vormonat: +azkVormonat || 0, aufbau: 0, abbau: 0,
      neu: +azkVormonat || 0, unterdeckung: false,
      ohneVertrag: !ohneEigenenSoll, ohneBueroSoll: !!ohneEigenenSoll };
  // 22.10, ordre de Proprietaire (23 h) : « le lohnmanager peut pouvoir einstellen
  // le Azk manuellement » — les lignes de correction du mois (azk.js, liste
  // DÉJÀ coupée pour ce compte par `azkKorrekturenFuer`) entrent au solde ;
  // une REPRISE ne compte plus. Le pli vit ICI, une fois pour tous les lecteurs.
  const azkKorr = (Array.isArray(azkKorrekturen) ? azkKorrekturen : []).filter((k) => k && k.monat === monat && !k.zurueckgenommen);
  if (azkKorr.length) {
    azk.korrektur = R2(azkKorr.reduce((s, k) => s + (+k.stunden || 0), 0));
    azk.neu = R2(azk.neu + azk.korrektur); azk.unterdeckung = azk.neu < 0;
  } if (azkSoll && azkSoll.sollQuelle) azk.sollQuelle = azkSoll.sollQuelle; Object.assign(azk, azkMerkmale(azk.neu, azkEin.werte)); if (stdRef) azk.standardReferenz = stdRef; /* 05.11.2026 · AZK-MONATSENTSCHEID (Inhaber « B … le lohnmanager décide mois après mois ») : Vorschlag = Regel ① Aufbau im Folgemonat ausgezahlt (azkImKontoAb Standard « aus ») und ② Abbau nur unter dem Soll ; der Entscheid des Lohnmanagers (state:azkeinstellungen, art « monatsentscheid ») setzt die Stunden — die Deckelung bleibt in azkFolgemonat (azkMonatsentscheidRegel.js) */ const azkFolge = !!azkSoll && lnAbgleichGilt(sd, "azkFolgemonatAb", monat); const azkEnt = azkFolge ? azkEntscheidAnwenden(azk, { vorschlagArt: azkEin.werte.abbauVorschlag, liste: azkEinstellungen, monat, maId: ma.id, vormonatAufbau: azkVormonatAufbau, imKonto: azkImKontoGilt(sd, monat, maMonat) /* LN-OPTIMIERUNG ① : ab 12.2026 « vortragen » */ }) : null; const azkBaustelle = !istBueroName(sd, name) && !ohneEigenenSoll && !(+sollStunden > 0); if (grundsatz > 0 && azkBaustelle) { azk.grundlohn = grundsatz; azk.aufbauEuro = geldLinie(azk.aufbau * grundsatz); azk.abbauEuro = geldLinie(azk.abbau * grundsatz); } if (azkFolge) { Object.assign(azk, azkFolgemonat(azk, { vormonatAufbau: azkEnt.vormonatAufbau /* LN-KONFORMITÄT 05.11.2026 : azkImKontoAb (Aufbau bleibt im Konto) — seit dem Entscheid des Inhabers vom 05.11.2026 im Standard « aus » ; der Monatsentscheid geht vor */, zahlt: azkBaustelle && grundsatz > 0, bezahlbar: azkBezahlbar, grundlohn: grundsatz, deckel: geldLinie(lohnkosten.gesamt - (lohnkosten.vmaAusgezahlt || 0)) })); if (azkBaustelle && grundsatz > 0 && minijobDeckelGilt(sd, maMonat, monat) && minijobSchonAmErsten(ma, monat)) minijobDeckeln(azk, { grenze: minijobGrenze(sd, monat), grundlohn: grundsatz, ohneAzk: geldLinie(lohnkosten.gesamt - (lohnkosten.vmaAusgezahlt || 0)) }); /* LN-OPTIMIERUNG ② : Minijob-Brutto an der Grenze, Rest ins AZK */ azk.entscheid = entscheidAbschliessen(azkEnt.info, azk); if (azkBaustelle && grundsatz > 0) azk.abbauEuro = geldLinie(azk.abbau * grundsatz); /* 06.11.2026 · AUDIT L-M16 : l'€ de la ligne AZK Ab suit les heures APRÈS le plafond au solde (azkFolgemonat) — imprimé « 0 h · (1.728,00) » quand seul le Monatsentscheid le recalculait */ Object.assign(azk, azkMerkmale(azk.neu, azkEin.werte)); if (azkBaustelle && grundsatz > 0 && String(ma.austritt || ((sd && sd.austritte && ma.id && sd.austritte[ma.id]) || {}).datum || "").slice(0, 7) === monat && azkSchlussauszahlung(azk)) { Object.assign(azk, azkMerkmale(azk.neu, azkEin.werte)); azk.abbauEuro = geldLinie(azk.abbau * grundsatz); }   /* L-M17 : sortie dans le mois → le solde bezahlbar se paie (azkFolgemonat.js#azkSchlussauszahlung) */ if (azkBaustelle && grundsatz > 0) { const ag = azkFolgemonatGeld(azk, grundsatz); azk.auszahlung = ag; if (ag.aufbauEuro || ag.abbauEuro || ag.vormonatEuro) { lohnkosten.azkAuszahlung = ag; lohnkosten.gesamt = geldLinie(lohnkosten.gesamt + ag.betrag); } } }   /* 04.11.2026 · LN-ABGLEICH (Inhaber « 1 les azk sont payer le mois suivant. 2 bloquer a 0 ») : ab sd.azkFolgemonatAb (Standard 01.09.2026) — Aufbau im Monat EINBEHALTEN (− Aufbau × Grundlohn, wie die Lohnnachweise), im Folgemonat ausgezahlt ; Abbau nur aus dem Saldo ; NEU nie < 0 (azkFolgemonat.js). Ersetzt B-13 für diese Monate (azkAuszahlungGilt sagt dort nein). */ const azkAus = azkBaustelle ? azkAuszahlungFuer(sd, monat, azk, grundsatz, azkGuthabenBezahlbar) : null;   /* B-13 Folge-3 (Inhaber 31.10. ~09:05Z « l'AZK est évalué seulement pour le personnel du baustelle ») : reines Büro-Personal und der Büro-Teil (eigener Soll : `sollStunden` / `ohneEigenenSoll`, n°143/n°276) — keine Bewertung, kein Geld, keine Zeile ; das Stunden-Konto bleibt */ if (azkAus) { azk.auszahlung = azkAus; if (azkAus.aufbauNichtImKonto) { azk.ausgezahlt = azkAus.aufbauNichtImKonto; azk.neu = R2(azk.neu - azk.ausgezahlt); azk.unterdeckung = azk.neu < 0; Object.assign(azk, azkMerkmale(azk.neu, azkEin.werte)); } if (azkAus.betrag > 0) { lohnkosten.azkAuszahlung = azkAus; lohnkosten.gesamt = geldLinie(lohnkosten.gesamt + azkAus.betrag); } }   // K1-AZK : la source du Soll, et les bornes réglées comme MARQUES (elles ne coupent rien) · K1-LOHN-AZK-CSS (Inhaber : « le azk aufbau ou abbau doit prendre en compte le grundlohn du mitarbeiter ») : Aufbau/Abbau en euro = heures × Grundlohn (`grundsatz` = grundlohnAm, le taux de la ligne Grundlohn, sans Zuschläge) — une ÉVALUATION, hors Lohnkosten-Gesamt (n°282) ; écran, PDF et Sammel-PDF lisent ces champs · 31.10.2026 · B-13 (K1E-17, Inhaber : « l azk ab/aufbau c est par rapport au grundlohn..c est payer mais laisse tout ces parametre au lohnmanager ») : ab dem Stichtag `sd.azkAuszahlung.ab` (Standard 01.11.2026) wird der Abbau, wenn der Lohn-Manager es einschaltet (Standard AUS), zum GRUNDLOHN bezahlt — höchstens bis zum bezahlbaren Guthaben (nicht schon als Einsatzlohn bezahlt, `azkGuthabenBezahlbar`) — und zählt in Lohnkosten-Gesamt ; „Aufbau ausgezahlt“ (Standard AUS) nimmt die Mehrstunden aus dem Konto, OHNE zweites Geld (sie sind im Einsatzlohn). n°282 ist eine Defekt-Nummer, kein Inhaber-Wort. Vor dem Stichtag : nichts, wie bisher

  // ---------- 5. L'en-tête + les contrôles du template ----------
  const zusatzStunden = R2(Object.values(lohnkosten.funktionen).filter((x) => x.zusatz).reduce((s, x) => s + x.stunden, 0));
  const kopf = {
    firma: "Josan GmbH", titel: "Stundenzettel – Zusammenstellung",
    mitarbeiter: ma.name, monat, jahr: monat.slice(0, 4),
    // n°63 : le document Büro imprimait « Vollzeit 168 h » — le contrat de
    // CHANTIER — en tête d'un relevé de bureau. Il dit maintenant ce qui manque.
    standArbeitsvertrag: vertrag ? vertragStand(vertrag) : stdRef ? `Vertragsart fehlt · Standard-Referenz ${stdRef.sollMonat.toLocaleString("de-DE")} h` : (ohneEigenenSoll ? "Büro-Soll nicht hinterlegt" : "—"),
    // 05.09.2026 · LNS-N01 avait fait du troisième compteur la somme des deux
    // premiers (Grundlohn + Zus.-Stunden). 28.10.2026 · INHABER-ENTSCHEID :
    // « Zulage-Stunden zählen nicht in Ges. Lohn Stunden ». Une heure à Zulage
    // est DÉJÀ une heure payée du Grundlohn : l'ajouter la comptait deux fois.
    // Ges. Lohn = heures PAYÉES (travaillées + absences payées) = grundStunden ;
    // les Zus.-Stunden gardent leur propre case, hors total. Écran et PDF lisent
    // ce même champ (docs/VORLAGE-NACHWEIS.md §5, note datée).
    grundlohnStunden: grundStunden, zusLohnkStunden: zusatzStunden,
    gesLohnStunden: grundStunden,
  };
  const summeZeilen = R2(zeilen.reduce((s, z) => s + z.std, 0));
  const summeZaehler = R2(Object.values(zaehler.funktionen).reduce((a, b) => a + b, 0)
    + Object.values(zaehler.kategorien).reduce((a, b) => a + b, 0)
    // 03.09.2026 (R02 · A9) : la case « (offen) » compte comme les autres —
    // sinon le contrôle n° 1 retomberait sur la Schicht sans fonction.
    + zaehler.ohneFunktion);
  const kontrollen = {
    zeilenGleichZaehler: summeZeilen === summeZaehler,   // contrôle n° 1 du décodage
    // 03.09.2026 (R02 · A13) — un verdict qui ne dit pas QUOI réparer ne se
    // répare pas. Les deux sommes comparées et les jours sans compteur
    // voyagent avec le booléen : l'écran les nomme au lieu d'un « bitte
    // melden » qui couvrait deux causes sans rapport.
    summeZeilen, summeZaehler, ohneZaehler,
    // n° 3 — BEFUND LNS-003 : un compte-temps se tient au centième d'heure des
    // DEUX côtés de l'égalité. Le brut du flottant (53,05000000000001) faisait
    // rendre FALSE à une chaîne juste, et le document officiel s'accusait d'une
    // erreur qu'il n'avait pas faite. La borne vit maintenant dans `azkMonat`,
    // là où les valeurs naissent ; le contrôle, lui, compare des centièmes.
    azkKette: R2(azk.neu) === R2(azk.vormonat + azk.aufbau - azk.abbau - (azk.ausgezahlt || 0) + (azk.korrektur || 0) + (azk.ausgleich || 0)),   // LN-ABGLEICH : + der Ausgleich auf 0   // 31.10.2026 · B-13 (K1E-17) : ausgezahlter Aufbau verlässt das Konto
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
  bereich === "buero" && !(+sollStunden > 0);   /* LN-ABGLEICH 04.11.2026 — der Aufbau (Stunden) des Monats VOR monat, der in monat ausgezahlt wird ; 0 vor dem Stichtag azkFolgemonatAb (damals mit dem Einsatzlohn bezahlt). Dieselben Quellen wie die Kette. */ export function azkVormonatAufbauFuer({ monat, name, sd, einsaetze = [], kategorienVon = () => [], bereich = null, sollStunden = null, ist = {}, befund = null, azkKorrekturen = null, azkEinstellungen = null } = {}) { if (!monat || !lnAbgleichGilt(sd, "azkFolgemonatAb", monat)) return 0; const davor = monatDavor(monat); if (!lnAbgleichGilt(sd, "azkFolgemonatAb", davor)) return 0; const n = nachweisMonat({ monat: davor, name, sd, einsaetze: bereich === "buero" ? [] : einsaetze, kategorien: kategorienVon(davor), azkVormonat: 0, sollStunden, ist, befund, azkKorrekturen, azkEinstellungen, ohneEigenenSoll: ohneEigenenSollFuer(bereich, sollStunden) }); return R2(n.azk.einbehalten != null ? n.azk.einbehalten : (n.azk.aufbau || 0)); }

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

/** K-1465 (03.09) — « CETTE SCHICHT EXISTE-T-ELLE ? » N'AVAIT PAS DE NOM,
 *  ET LE FICHIER Y RÉPONDAIT DEUX FOIS.
 *
 *  Les lignes du document (l. 211) et le calendrier des jours travaillés
 *  (`einsatzTageVon`) écartaient déjà tout ce qui ne compte pas ; la
 *  répartition du n°277, elle, comptait TOUT — nom et mois, rien d'autre.
 *  Mesuré le 02.09 sur P-R02-STORNO, août 2026 (deux jours Büro validés, un
 *  jour d'Urlaub, UNE Schicht de chantier STORNIERTE) : `nurBuero` valait
 *  false, l'écran ouvrait deux onglets et s'ouvrait sur un « Nachweis
 *  Baustelle » sans une seule ligne d'Einsatz — l'Urlaub arraché au document
 *  Büro, et le compte-temps jugé contre les 168 h du contrat de CHANTIER :
 *  Soll 168 · Ist 8 · Abbau 160 · AZK NEU −160. Cent soixante heures de
 *  compte-temps nées d'une Schicht annulée, et deux pages de PDF au lieu
 *  d'une. L'écran promet pourtant le contraire mot pour mot
 *  (NachweisTab.jsx : « Storniert, gelöscht oder nicht bestätigt: erscheint
 *  hier nie. ») et le Wortlaut (55) aussi : seul storniert est exclu du LN.
 *
 *  La question prend donc un nom, au même rang que `istBueroKategorie` — et
 *  c'est la réponse des LIGNES, puisque c'est le document qu'elles
 *  remplissent que la répartition décide d'ouvrir ou non. */
export const zaehltAlsEinsatz = (e) => !!(e && e.wirk && e.wirk.zaehlt);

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
 *  absences reviennent alors au document Büro (`nurBuero`).
 *
 *  K-1465 (03.09) : « a-t-il un Einsatz ce mois-ci ? » se lit désormais sous
 *  `zaehltAlsEinsatz` — une Schicht annulée, effacée ou non confirmée ne
 *  décide plus de quel document le Mitarbeiter reçoit. */
export function nachweisAufteilung({ monat, name, kategorien = [], einsaetze = [] } = {}) {
  const bueroTage = (kategorien || []).filter(istBueroKategorie);
  const eigene = (einsaetze || []).filter((e) => zaehltAlsEinsatz(e) && gleicherName(e.name, name) && einsatzMonat(e) === monat);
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

/*  R02 (03.09) — LES DEUX LECTEURS DU MÊME COMPTE NE LISAIENT PAS LA MÊME
 *  FENÊTRE. Mesuré : un Vollzeit 168 h qui travaille une journée de 8 h par
 *  mois de janvier 2025 à août 2026 — vingt mois, Abbau 160 h chacun — lu en
 *  août 2026 sur UN SEUL écran. Le journal AZK annonçait « Saldo davor
 *  −3040 h » (vingt mouvements depuis zéro) ; le panneau « AZK Vormonat »,
 *  dix centimètres plus haut, « −1920 h ». Onze cent vingt heures d'écart
 *  sur le document que le Mitarbeiter reçoit, et le mois suivant héritait du
 *  faux puisque le NEU nourrit le Vormonat.
 *  LA CAUSE : `tiefe = 12` bornait la chaîne à douze mois et `rest <= 0` la
 *  faisait REPARTIR DE ZÉRO au treizième, sans le moindre drapeau ; le
 *  journal, lui, remontait jusqu'au premier Einsatz du Mitarbeiter. Pire
 *  qu'un décalage : une fenêtre GLISSANTE de douze mois FIGE le solde à
 *  −1920 h pour toujours : un compte-temps ne se remet pas à zéro parce que
 *  l'app ne remonte que douze mois. DEPUIS : un seul endroit dit où le compte
 *  commence, et les deux lecteurs le lui demandent — `tiefe` est un PLANCHER. */
const AZK_FENSTER_MAX = 360; // trente ans : une date aberrante ne remonte pas sans fond

/** Le PREMIER mois que le compte doit remonter depuis `bis` : le plus ancien
 *  mois qui porte quelque chose pour CE compte — un Einsatz du Mitarbeiter,
 *  un Vormonat mémorisé (`merk`) ou une correction manuelle (22.10, 23 h) —
 *  et au minimum `plancher` mois avant `bis`. Appelée par la chaîne ET par
 *  son journal : c'est ce partage qui les empêche de diverger. */
function azkStartMonat({ bis, name, einsaetze = [], merk = {}, maId = null,
  bereich = null, plancher = 12, azkKorrekturen = null, startMonate = [] } = {}) {
  let start = String(bis);
  for (let i = 0; i < plancher; i++) start = monatDavor(start);
  let boden = String(bis);
  for (let i = 0; i < AZK_FENSTER_MAX; i++) boden = monatDavor(boden);
  const beachte = (m) => { if (m && m < start && m >= boden) start = m; };
  for (const e of einsaetze || []) {
    if (!e || !gleicherName(e.name, name)) continue;
    // Même lecture de la date que le journal : `date` côté app (LohnBereich),
    // monday+tag côté fixtures.
    const d = e.date || dayDate(e.monday, e.tag);
    if (!d) continue;
    const iso = d instanceof Date ? (isNaN(d) ? null : isoDay(d)) : String(d);
    if (iso) beachte(iso.slice(0, 7));
  }
  for (const k of Object.keys(merk || {})) {
    const t = k.split("|");
    const istBueroKey = t.length === 3 && t[1] === "buero";
    if (t[0] !== String(maId)) continue;
    if (istBueroKey !== (bereich === "buero")) continue; // chaque compte sa mémoire
    beachte(istBueroKey ? t[2] : t[1]);
  }
  for (const k of azkKorrekturen || []) if (k && !k.zurueckgenommen) beachte(k.monat); for (const m of startMonate || []) beachte(m);   // K1-AZK : le mois d'un Startsaldo réglé
  return start;
}

/** Le nombre de mois qui séparent `von` de `bis` — la profondeur de remontée. */
const monatsAbstand = (von, bis) => {
  const [ja, ma] = String(von).split("-").map(Number);
  const [jb, mb] = String(bis).split("-").map(Number);
  if (![ja, ma, jb, mb].every(Number.isFinite)) return 0;
  return Math.max(0, (jb - ja) * 12 + (mb - ma));
};

const nurVon = (l, n) => { if (!Array.isArray(l)) return []; const r = l.filter((e) => e && gleicherName(e.name, n)); return r.length === l.length ? l : r; };   /* 23.12 : rien à retirer → la même liste (zeilenLauf la reconnaît) */   /* N4 (c-lohn1, 11.11) : chaque chaîne ne porte que les Einsätze DU Mitarbeiter (2 951 → 2 127 ms mesurés, sortie identique) */ export function azkVormonatAuto({ monat, name, sd, einsaetze = [], kategorienVon = () => [],
  merk = {}, maId = null, tiefe = 12, bereich = null, sollStunden = null, ist = {}, azkKorrekturen = null, azkEinstellungen = null, mitAufbau = false, befund = null } = {}) { einsaetze = nurVon(einsaetze, name); const bf = azkKetteBefundAn() ? befund : null;   /* D1 (17.11) : sous lohn:azk_kette_befund_1117 la chaîne rejoue les mois d'avant AVEC le décompte du Lohn-Manager ; AUS = sans, comme avant */ const start = azkStartpunkte(azkEinstellungen, maId);   // LN-ABGLEICH : mitAufbau → { vormonat, vormonatAufbau }   // K1-AZK : un Startsaldo réglé EST le Vormonat de son mois `ab`
  // R02 (03.09) : la chaîne descend jusqu'au premier mois qui porte quelque
  // chose — `tiefe` n'en est que le plancher. Le compte du bureau ne connaît
  // aucun Einsatz : sa fenêtre ne se règle que sur sa propre mémoire.
  const spanne = monatsAbstand(azkStartMonat({ bis: monat, name, merk, maId, bereich,
    plancher: tiefe, einsaetze: bereich === "buero" ? [] : einsaetze, azkKorrekturen, startMonate: [...start.keys()] }), monat);
  const aufbauVon = (m) => azkVormonatAufbauFuer({ monat: m, name, sd, einsaetze, kategorienVon, bereich, sollStunden, ist, befund: bf, azkKorrekturen, azkEinstellungen }); const vormonatVon = (m, rest) => {   // LN-ABGLEICH : la chaîne porte aussi le AUFBAU du mois d'avant — il est versé dans le mois (azkFolgemonat)
    const gespeichert = merk[azkMerkKey(maId, m, bereich)];
    if (gespeichert && gespeichert.azkVormonat != null) return { wert: +gespeichert.azkVormonat || 0, aufbau: aufbauVon(m), bezahlbar: lnAbgleichGilt(sd, "azkFolgemonatAb", m) ? Math.max(0, +gespeichert.azkVormonat || 0) : 0 }; if (start.has(m)) return { wert: start.get(m).wert, aufbau: aufbauVon(m), bezahlbar: lnAbgleichGilt(sd, "azkFolgemonatAb", m) ? Math.max(0, +start.get(m).wert || 0) : 0 };   // K1-AZK : la main d'abord, puis le Startsaldo — la chaîne ne descend pas plus bas
    if (rest <= 0) return { wert: 0, aufbau: 0, bezahlbar: 0 };
    const davor = monatDavor(m);
    const k = vormonatVon(davor, rest - 1); const vm = k.wert;
    const n = nachweisMonat({ monat: davor, name, sd, azkVormonatAufbau: k.aufbau, azkBezahlbar: k.bezahlbar,
      // Le compte du bureau ne connaît aucun Einsatz — c'est ce qui le rend
      // indépendant, mois après mois et pas seulement sur le mois affiché.
      einsaetze: bereich === "buero" ? [] : einsaetze,
      // n°275 : le compte remonte le temps sur les heures RÉELLES, comme le
      // mois affiché — sinon le Vormonat contredirait le solde qu'il nourrit.
      // n°276 : …et contre la MÊME référence. Sans cette ligne, la chaîne
      // jugeait les heures de bureau contre le contrat de chantier et servait
      // au panneau un solde d'ouverture que le panneau déclarait impossible.
      kategorien: kategorienVon(davor), azkVormonat: vm, sollStunden, ist, befund: bf, azkKorrekturen, azkEinstellungen,
      ohneEigenenSoll: ohneEigenenSollFuer(bereich, sollStunden) });
    // Mois non tenu : le solde traverse, immobile — `nachweisMonat` rend
    // alors neu = vormonat (n°227), il n'y a rien à re-trier ici.
    return { wert: n.azk.neu, aufbau: lnAbgleichGilt(sd, "azkFolgemonatAb", davor) ? R2(n.azk.einbehalten != null ? n.azk.einbehalten : (n.azk.aufbau || 0)) : 0, bezahlbar: n.azk.folgemonat ? R2(n.azk.bezahlbar || 0) : 0 };
  };
  const k = vormonatVon(monat, spanne); return mitAufbau ? { vormonat: k.wert, vormonatAufbau: k.aufbau, bezahlbar: k.bezahlbar } : k.wert;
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
  merk = {}, maId = null, bisMonat = null, bereich = null, sollStunden = null, ist = {}, azkKorrekturen = null, azkEinstellungen = null, befund = null } = {}) { einsaetze = nurVon(einsaetze, name); const bf = azkKetteBefundAn() ? befund : null; const startpunkte = azkStartpunkte(azkEinstellungen, maId);   // K1-AZK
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
    if (!gleicherName(e.name, name)) continue;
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
  for (const k of azkKorrekturen || []) if (k && !k.zurueckgenommen && k.monat) set.add(k.monat); for (const m of startpunkte.keys()) set.add(m);   // K1-AZK : le mois d'un Startsaldo
  // n°227 : le journal parcourt les MÊMES mois que la chaîne automatique —
  // toute la fenêtre remontée depuis le mois affiché, pas seulement les mois
  // à Einsätze. Sans cela, un mois porté par ses seules catégories (Krank
  // saisi, …) bougeait le compte au panneau et manquait au journal.
  // R02 (03.09) : « les MÊMES mois » n'était vrai que la première année — le
  // journal remontait au premier Einsatz, la chaîne s'arrêtait à douze mois.
  // Les deux demandent maintenant leur premier mois à `azkStartMonat`, et le
  // journal remplit la fenêtre SANS TROU : un mois porté par ses seules
  // catégories, même vieux de trois ans, ne peut plus bouger le panneau en
  // manquant au journal. Le tri « gefuehrt » plus bas laisse traverser les
  // mois vides sans mouvement.
  if (bisMonat) {
    let m = String(bisMonat);
    const start = azkStartMonat({ bis: m, name, einsaetze: eig, merk, maId, bereich, azkKorrekturen, startMonate: [...startpunkte.keys()] });
    for (let i = 0; i <= AZK_FENSTER_MAX && m >= start; i++) { set.add(m); m = monatDavor(m); }
  }
  const monate = [...set].sort().filter((m) => !bisMonat || m <= bisMonat);
  const out = [];
  let saldo = 0; let jAufbau = null; let jBez = 0;   // LN-ABGLEICH : le Aufbau du mois parcouru, versé le mois suivant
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
    } else if (!(hand && hand.azkVormonat != null) && startpunkte.has(monat) && R(startpunkte.get(monat).wert) !== R(saldo)) { const sp = startpunkte.get(monat), e = sp.eintrag || {}; out.push({ datum: (e.ts || "").slice(0, 10) || monat, monat, art: "startsaldo", stunden: R(Math.abs(sp.wert - saldo)), richtung: sp.wert > saldo ? "+" : "−", grund: e.grund || "AZK-Startsaldo (Einstellung)", schicht: null, autor: e.akteur || "Lohnbüro", davor: R(saldo), danach: R(sp.wert) }); saldo = sp.wert; }   // K1-AZK : le Startsaldo réglé ouvre le compte de son mois — même règle que la chaîne (la main d'abord)
    // n°275 : le motif du journal cite des heures (« Ist 4 h unter Soll 80 h »).
    // Sans le constat, il citait le plan et contredisait le panneau au-dessus.
    // n°276 : il citait aussi un SOLL que le panneau déclare inapplicable. Un
    // compte sans référence n'a pas de mouvement à inscrire — le journal se
    // tait comme le panneau, et pour la même raison.
    const vAuf = !lnAbgleichGilt(sd, "azkFolgemonatAb", monatDavor(monat)) ? 0 : (jAufbau && jAufbau.monat === monatDavor(monat) ? jAufbau.h : azkVormonatAufbauFuer({ monat, name, sd, einsaetze: eig, kategorienVon, bereich, sollStunden, ist, befund: bf, azkKorrekturen, azkEinstellungen })); if (hand && hand.azkVormonat != null || startpunkte.has(monat)) jBez = lnAbgleichGilt(sd, "azkFolgemonatAb", monat) ? Math.max(0, saldo) : 0; const n = nachweisMonat({ monat, name, sd, einsaetze: eig, azkVormonatAufbau: vAuf, azkBezahlbar: jBez,
      kategorien: kategorienVon(monat), azkVormonat: saldo, sollStunden, ist, befund: bf, azkKorrekturen, azkEinstellungen,
      ohneEigenenSoll: ohneEigenenSollFuer(bereich, sollStunden) }); jAufbau = { monat, h: R(n.azk.einbehalten != null ? n.azk.einbehalten : (n.azk.aufbau || 0)) }; jBez = n.azk.folgemonat ? R(n.azk.bezahlbar || 0) : 0; const sollWort = n.azk.sollQuelle === "azk-einstellung" ? "(AZK-Einstellung)" : n.azk.sollQuelle === "standard-referenz" ? "(Standard-Referenz)" : "(Vertrag)";   // K1-AZK
    // Mois non tenu : azk immobile (n°227) — aucun aufbau/abbau à pousser.
    if (n.azk.aufbau > 0) {
      out.push({ datum: monat, monat, art: "aufbau", stunden: n.azk.aufbau, richtung: "+",
        grund: `Ist ${hDe(n.azk.ist)} h über Soll ${hDe(n.azk.soll)} h ${sollWort}`,
        schicht: null, autor: "System (berechnet)", davor: R(saldo), danach: R(saldo + n.azk.aufbau) });
    } if (n.azk.abbau > 0) { const ent = n.azk.entscheid && n.azk.entscheid.abbau && n.azk.entscheid.abbau.eintrag; const auf0 = n.azk.aufbau > 0 ? n.azk.aufbau : 0;   // 05.11.2026 · AZK-Monatsentscheid : ein Abbau kann neben einem Aufbau stehen (Entscheid des Lohnmanagers)
      out.push({ datum: monat, monat, art: "abbau", stunden: n.azk.abbau, richtung: "−",
        grund: `Ist ${hDe(n.azk.ist)} h unter Soll ${hDe(n.azk.soll)} h ${sollWort}`,
        schicht: null, autor: "System (berechnet)", davor: R(saldo + auf0), danach: R(saldo + auf0 - n.azk.abbau) }); if (ent) Object.assign(out[out.length - 1], { grund: `Entscheid Lohnmanager: ${hDe(n.azk.abbau)} h aus dem AZK-Konto ausgeglichen${ent.grund ? ` — ${ent.grund}` : ""}`, autor: ent.akteur || "Lohnbüro" });
    }
    // 22.10 (23 h) : la correction manuelle du Lohnmanager est un MOUVEMENT du journal (Bloc 12) ;
    // une reprise est muette ici comme au solde. Après elles, le fil retombe sur n.azk.neu.
    if (n.azk.ausgezahlt > 0) out.push({ datum: monat, monat, art: "auszahlung", stunden: n.azk.ausgezahlt, richtung: "−", grund: n.azk.folgemonat ? "AZK-Aufbau des Vormonats ausgezahlt zum Grundlohn (" + hDe(n.azk.ausgezahlt) + " h)" : "AZK-Aufbau ausgezahlt zum Grundlohn (Lohn-Einstellung)", schicht: null, autor: "System (berechnet)", davor: R(saldo + n.azk.aufbau), danach: R(saldo + n.azk.aufbau - n.azk.ausgezahlt) }); let zw = R(saldo + n.azk.aufbau - n.azk.abbau - (n.azk.ausgezahlt || 0));   // 31.10.2026 · B-13 (K1E-17) : der ausgezahlte Aufbau ist eine Bewegung des Journals
    for (const k of (azkKorrekturen || []).filter((x) => x && x.monat === monat && !x.zurueckgenommen)) {
      const st = R(+k.stunden || 0);
      out.push({ datum: azkKorrekturTag(k.ts) || monat, monat, art: "korrektur-zeile", stunden: R(Math.abs(st)),
        richtung: st >= 0 ? "+" : "−", grund: k.grund || "AZK von Hand angepasst", schicht: null,
        autor: k.akteur || "Hand (Lohnbüro)", davor: zw, danach: R(zw + st) });
      zw = R(zw + st);
    }
    if (n.azk.ausgleich > 0) out.push({ datum: monat, monat, art: "ausgleich", stunden: n.azk.ausgleich, richtung: "+", grund: "AZK nie unter 0 — negativer Saldo auf 0 ausgeglichen", schicht: null, autor: "System (berechnet)", davor: R(n.azk.neu - n.azk.ausgleich), danach: R(n.azk.neu) }); saldo = n.azk.neu;   // LN-ABGLEICH (Inhaber « bloquer a 0 »)
  }
  return out;
}

// ============================================================
//  BLOC 29 (Wortlaut 50) : « quand on télécharge le PDF du Lohn d'un Mitarbeiter, ce PDF doit utiliser CE template » — un nachweisMonat PAR MOIS tenu, la chaîne AZK courant de l'un à l'autre (la main garde la priorité, un mois vide traverse sans produire de page).
// ============================================================
/*  n°277 : la série émet, pour chaque mois, LES MÊMES documents que l'écran — Baustelle puis Büro, jamais fusionnés ; chaque page porte sa marque (`bereich`) et sa PROPRE chaîne AZK (le bureau ne connaît aucun Einsatz et ne se juge que contre `bueroSoll`, le chantier ignore les jours Büro — sans cela le document officiel soldait le compte du chantier avec des heures de bureau). */
export function nachweisReihe({ name, sd, einsaetze = [], kategorienVon = () => [],
  merk = {}, maId = null, monate = [], ist = {}, bueroSoll = null, azkKorrekturen = null, befund = null, azkEinstellungen = null } = {}) { einsaetze = nurVon(einsaetze, name);   // R3.3 : `befund` — le décompte du Lohn-Manager, comme NachweisTab
  const out = [];
  // Chaque chaîne remonte le temps avec SES seules sources — même règle que l'écran (`NachweisTab`).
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
      teile.push({ bereich: "buero", einsaetze: [], kategorien: auf.bueroKategorien, soll: typeof bueroSoll === "function" ? bueroSoll(monat) : bueroSoll });   // P7-LOHN : la fonction rend le Soll du mois de la page
    }
    for (const t of teile) {
      const kats = katsFuer(t.bereich, auf.nurBuero);
      const kor = (azkKorrekturen || []).filter((k) => k && ((k.bereich === "buero") === (t.bereich === "buero"))); const ein = azkEinstellungenFuer(azkEinstellungen, { maId, bereich: t.bereich }); // 22.10 (23 h) : chaque page ne plie que les corrections de SON compte (n°143) · K1-AZK : les réglages aussi (le Büro garde son Soll)
      const kAuto = azkVormonatAuto({ monat, name, sd, einsaetze: t.einsaetze, mitAufbau: true,
        kategorienVon: kats, merk, maId, ist, befund, bereich: t.bereich, sollStunden: t.soll, azkKorrekturen: kor, azkEinstellungen: ein }); const azkVormonat = kAuto.vormonat, azkVormonatAufbau = kAuto.vormonatAufbau, azkBezahlbar = kAuto.bezahlbar; const azkGuthabenBezahlbar = azkBrauchtGuthaben(sd, monat) ? azkGuthabenAusJournal(azkJournalFuer({ name, sd, einsaetze: t.einsaetze, kategorienVon: kats, merk, maId, bisMonat: monat, bereich: t.bereich, sollStunden: t.soll, ist, befund, azkKorrekturen: kor, azkEinstellungen: ein }), monat, sd) : null;   // B-13 : das bezahlbare Guthaben, nur wenn der Abbau bezahlt wird
      const n = nachweisMonat({ monat, name, sd, einsaetze: t.einsaetze, azkGuthabenBezahlbar, azkVormonatAufbau, azkBezahlbar,
        kategorien: t.kategorien, azkVormonat, ist, befund, sollStunden: t.soll, azkKorrekturen: kor, azkEinstellungen: ein,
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
//  férié CHÔMÉ à tout le monde, et c'était faux : Proprietaire a tranché le 19.08
//  (Wortlaut 152) que le férié ne se paie qu'au travail RÉELLEMENT FAIT au
//  chantier, le Büro gardant sa règle propre. Le n°272 retire donc au n°223
//  le cas qu'il n'aurait jamais dû écrire — la règle complète, avec ses trois
//  cas et ses deux discriminants, vit au-dessus de la boucle `feiertage`.
// ============================================================
/** Les jours du mois où CE Mitarbeiter a un Einsatz qui compte. */
export function einsatzTageVon(einsaetze = [], name, monat) {
  const tage = new Set();
  for (const e of einsaetze || []) {
    if (!e || !gleicherName(e.name, name)) continue;
    if (e.wirk && !e.wirk.zaehlt) continue; // storniert/gelöscht : pas travaillé
    const d = e.date instanceof Date ? e.date : dayDate(e.monday, e.tag);
    if (!d || isNaN(d)) continue;
    const iso = isoDay(d);
    if (iso.slice(0, 7) === monat) tage.add(iso);
  }
  return tage;
}
/** AUDIT 10.11.2026 · URLAUB B1 — DÉCISION A (Proprietaire) : « le travail l'emporte ». Les jours où CE Mitarbeiter a une Schicht PAYÉE — la même question que la paie : Wirkung `lohn` (storniert / non confirmée / nicht durchgeführt : non), constat D2 pas en suspens, jour passé ou aujourd'hui. Ce jour-là un Urlaub accordé n'est ni payé (ici, `kategorienAusDaten`) ni débité (`verwaltung/logic.js#belegteTageAusFakten` → « Arbeit »), et l'écran le dit (`abwesenheit/arbeitStattUrlaub.js`). */ export const istLeserFuer = (ist, befund) => ((ist || befund) && urlaubArbeitMitIstAn() ? karteOder(befund, { ist: ist || {} }).istFuer : null);   /* B1 (17.11) : sous lohn:urlaub_arbeit_mit_ist_1117 le pointage lève la porte D2, comme dans la paie ; AUS = null, la question d'avant */ export function arbeitsTageVon(einsaetze = [], name, monat = null, heute = berlinTag(new Date()), istFuer = null) { const tage = new Set(); for (const e of einsaetze || []) { if (!e || !gleicherName(e.name, name)) continue; const w = e.wirk || statusWirkung(e.status); if (!w || !w.lohn || e.lohnZaehltNicht) continue; const d = e.date instanceof Date ? e.date : dayDate(e.monday, e.tag); if (!d || isNaN(d)) continue; const iso = isoDay(d); if ((monat && iso.slice(0, 7) !== monat) || (heute && iso > heute) || konstatOffen(e, istFuer ? istFuer(e) : null, d)) continue; tage.add(iso); } return tage; }
export function kategorienAusDaten({ monat, ma, antraege = [], schulungen = [], buero = [],
  stundenProTag = 8, feiertage = [], einsaetze = [], sd = null, heute = undefined, ist = null, befund = null }) {   // 27.10.2026 (R3.2, F1) : `sd` — l'option « Urlaubsentgelt 13 Wochen » se lit dans les Stammdaten
  const out = []; { const q = kategorienQuellenJeFiche({ ma, antraege, einsaetze, sd }); if (q) { antraege = q.antraege; einsaetze = q.einsaetze; } } antraege = antraegeDesSortis(ma, sd, antraege);   // lohn:gruppe_maid_1122 (AUS → null, rien ne change) : AN et nom PARTAGÉ, Anträge et Einsätze de CETTE fiche (lohnGruppeKategorien.js)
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
  const jeTag = (von, bis, f, einzelTagGilt = false, auchAm = null) => {   // P1 P17 (zeit:zf_mineurs, AUS) : `auchAm` — jours de week-end PLANIFIÉS comptés (Krank) · P1 P21 (lohn:algo_okt_1114, AUS) : `einzelTagGilt` — ein EINZELNER, ausdrücklich datierter Tag (Einweisung am Samstag) zählt auch am Wochenende
    if (!von) return; const einzeln = einzelTagGilt && algoOktAn() && String(bis || von).slice(0, 10) === String(von).slice(0, 10);
    const ende = [String(bis || von), `${monat}-31`].sort()[0], start = [String(von), `${monat}-01`].sort()[1];   // N3 (c-lohn1, 11.11) : borné au mois (un Antrag « bis 9999 » coûtait 18 s), mêmes jours rendus
    for (let d = new Date(start + "T00:00:00"); !isNaN(d) && isoDay(d) <= ende; d.setDate(d.getDate() + 1)) {
      const wd = d.getDay();
      if ((wd === 0 || wd === 6) && !einzeln && !(auchAm && auchAm.has(isoDay(d)))) continue;           // Werktage — P1 P17 : sauf un jour de week-end PLANIFIÉ (`auchAm`, vide sous AUS)
      const iso = isoDay(d);
      if (iso.slice(0, 7) === monat) f(iso);
    }
  }; let arbeit = null; const geplantWE = new Set(); if (zfMineursAn()) for (const e of einsaetze || []) { if (!e || !gleicherName(e.name, ma && ma.name) || (e.wirk && !e.wirk.zaehlt && !e.wirk.pending)) continue; const d = e.date instanceof Date ? e.date : dayDate(e.monday, e.tag); if (d && !isNaN(d) && (d.getDay() === 0 || d.getDay() === 6)) geplantWE.add(isoDay(d)); } const urlaubTage = new Set(); for (const u of antraege) if (u && abwesenheitInKraft(u) && u.typ === "urlaub" && !urlaubUnbezahlt(u) && gleicherName(u.name, ma && ma.name)) jeTag(u.von, u.bis, (iso) => urlaubTage.add(iso));   // 27.10.2026 (R3.2)
  for (const a of antraege) {
    if (!abwesenheitInKraft(a) || !gleicherName(a.name, ma && ma.name)) continue;
    const kuerzel = a.typ === "krank" ? "Krank" : a.typ === "urlaub" && !urlaubUnbezahlt(a) ? "Urlaub" : nwSchalter(AUSFALL_MOTIVE_SCHALTER) ? ausfallMotiv(a) : null;   // 27.10.2026 (R3.2) : « Unbezahlt frei » ne se paie pas
    if (!kuerzel) continue; const ue = kuerzel === "Urlaub" && urlaubsentgelt13Wochen(sd) ? urlaubStundensatz({ sd, ma, einsaetze, von: a.von }) : null;   // F1 (option) : § 11 BUrlG, une fois par congé
    const krankWeg = a.typ === "krank" && krankTagAn() ? krankTageGearbeitet({ einsaetze, name: ma && ma.name, monat, heute: heute === undefined ? berlinTag(new Date()) : heute, istFuer: karteOder(befund, { ist: ist || {} }).istFuer }) : null; /* A6 1224 : a travaillé, réponse donnée au constat */ const krankRest = (iso) => { const x = krankWeg.get(iso); if (x.frage && !(x.min > 0)) out.push({ datum: iso, kuerzel, stunden: 0, azkStunden: 0, krankFrage: true }); if (x.min > 0) out.push({ datum: iso, kuerzel, stunden: R2((x.min + krankTagBoden(iso, x.voll, { name: ma && ma.name, sd })) / 60), azkStunden: R2(x.min / 60), krankRest: true, ...(x.frage ? { krankFrage: true } : {}) }); }; /* Z4 1224 : le reste, minimum du jour compris ; `azkStunden` : le Stundenkonto ne reçoit que le plan, comme un jour fait en entier */ if (krankWeg) for (const [iso, x] of krankWeg) if (x.nacht && x.min > 0 && isoDay(new Date(new Date(iso + "T12:00:00").getTime() + 86400000)) === String(a.von || "").slice(0, 10)) krankRest(iso); /* parti pendant la Nachtschicht, Krankmeldung à partir du lendemain */ jeTag(a.von, a.bis, (iso) => { if (krankWeg && krankWeg.has(iso)) { krankRest(iso); return; } if (a.typ === "krank" && !krankVerdraengtUrlaub(a) && urlaubTage.has(iso)) return; if ((kuerzel === "Urlaub" || (ausfallMotiv(a) && !(+a.stundenProTag > 0))) && (arbeit || (arbeit = arbeitsTageVon(einsaetze, ma && ma.name, monat, heute === undefined ? berlinTag(new Date()) : heute, istLeserFuer(ist, befund)))).has(iso)) return; out.push({ datum: iso, kuerzel, stunden: (ausfallMotiv(a) && +a.stundenProTag) || stundenProTag, ...(ue && ue.quelle === "13-wochen" ? { satz: ue.satz, satzQuelle: "13-wochen" } : {}) }); }, false, a.typ === "krank" ? (krankWeg && krankWeg.size ? new Set([...geplantWE, ...[...krankWeg].filter(([, x]) => x.min > 0).map(([t]) => t)]) : geplantWE) : null);   // sans AU, le jour d'Urlaub reste Urlaub (même règle que le compte) · P1 P17 (ZF-m2, §0 Entgeltausfallprinzip § 4 EFZG) : un Krank sur un samedi/dimanche PLANIFIÉ (Einsatz ni storniert ni « Ausfall unbezahlt ») se paie, sous zeit:zf_mineurs ; sans Schicht, le week-end reste non compté
  }
  for (const s of schulungen) {
    if (s.mitarbeiterId !== (ma && ma.id)) continue;
    jeTag(s.von, s.bis, (iso) => out.push({ datum: iso, kuerzel: "UP", stunden: s.stundenProTag == null || String(s.stundenProTag).trim() === "" || !Number.isFinite(+s.stundenProTag) ? upStundenStandard(ma, iso, stundenProTag) : +s.stundenProTag }), true); // P1 P21 : ein einzelner Schulungstag am Wochenende zählt (unter AUS nicht) ·  23.10 : `||` avalait un 0 SAISI (paye 8 h) ; le magasin distingue vide de zero (verwaltung/repository.js l.1798) et la porte autorise 0 (verwaltung/logic.js l.700) — ce test est le LEUR, repris tel quel ; `Number.isFinite` garde le repli NaN que l ancien `||` avait par accident
  }
  // ── DÉFAUT n°272 (19.08) — LE FÉRIÉ NE SE PAIE QU'AU TRAVAIL RÉELLEMENT FAIT.
  //  Wortlaut 152, correction de Proprietaire, qui PRIME sur le défaut de la grille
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
  const maF = nwSchalter(NACHWEIS_FEIERTAG_VERTRAG_AM_SCHALTER) && /^\d{4}-\d{2}$/.test(String(monat || "")) ? maVertragAm(ma, `${monat}-${String(new Date(Date.UTC(+monat.slice(0, 4), +monat.slice(5, 7), 0)).getUTCDate()).padStart(2, "0")}`) : ma, lnFeiertag = lnAbgleichGilt(sd, "feiertagBezahltAb", monat), minijob = String((maF && maF.vertrag) || "").startsWith("geringfuegig"), bueroSeite = !!bueroImMonat || (lnFeiertag && istBuero(maF)), feiertagSchreiben = lnFeiertag ? (bueroSeite ? !minijob : istVollzeit(maF)) : !!bueroImMonat;   /* N1 (c-lohn1) : le contrat EN VIGUEUR à la fin du mois (comme l.259, AUDIT L-B4), pas celui d'aujourd'hui */   /* 04.11.2026 · LN-ABGLEICH (Inhaber « 3 paye ») — ERSETZT n°272 AB sd.feiertagBezahltAb (Standard 01.09.2026, der Monat zählt mit seinem 1. Tag) : wie in den Lohnnachweisen wird der NICHT gearbeitete Feiertag mit 8 h zum Grundlohn bezahlt — Baustelle : Vollzeit, ohne Einsatz an dem Tag ; Büro (Fiche oder Büro-Tag im Monat) : jeder Vertrag außer Minijob (« 40 h Pauschale ohne Feiertag ») ; Minijob nie. Davor : n°272 Wort für Wort. */ let gearbeitet = null;   // R3.4 Lohn-Perf : ② avant ① — sans jour Büro validé aucun férié ne s'écrit, travaillé ou non ; les jours travaillés (tous les Einsätze × ce MA) ne se cherchent donc que si un férié PEUT s'écrire (mesuré : 636 ms de 1 005 à l'ouverture de Lohn-Monat, 120 MA × 3 mois)
  if (feiertagSchreiben || (lnFeiertag && vertragAbDatumAn())) for (const f of feiertageFuerJahr(feiertage, Number(String(monat || "").slice(0, 4)) || null, sd)) { // R3.3 : la liste de la maison s'arrête à 2026 ; comme `zuschlaegeFuer` (S073-3), l'année du mois la complète par les fériés calculés
    const iso = String(f || "");
    if (iso.slice(0, 7) !== monat) continue; if (lnFeiertag && vertragAbDatumAn()) { const maT = maAmFeiertag(ma, iso, maF); if (bueroSeite ? String((maT && maT.vertrag) || "").startsWith("geringfuegig") : !istVollzeit(maT)) continue; }   // lohn:vertrag_ab_datum_1223 : le contrat du JOUR
    const d = new Date(iso + "T00:00:00");
    if (isNaN(d) || d.getDay() === 0 || d.getDay() === 6) continue; /* Werktage */ if (algoOktAn() && ((/^\d{4}-\d{2}-\d{2}/.test(String(ma && ma.eintritt || "")) && iso < String(ma.eintritt).slice(0, 10)) || (/^\d{4}-\d{2}-\d{2}/.test(String(ma && ma.austritt || "")) && iso > String(ma.austritt).slice(0, 10)))) continue;   // P1 P21 (AUS) : kein Feiertag vor dem Eintritt / nach dem Austritt
    if (!gearbeitet) gearbeitet = einsatzTageVon(nwSchalter(NACHWEIS_FEIERTAG_UNBEZAHLTE_SCHICHT_SCHALTER) ? (einsaetze || []).filter((e) => !(e && e.lohnZaehltNicht)) : einsaetze, ma && ma.name, monat);   // L15 (AN) : une Schicht que la paie ne compte pas (`lohnZaehltNicht`) n est pas un jour travaillé — le férié payé du Vollzeit reste
    if (gearbeitet.has(iso)) continue;   // ① travaillé : heures réelles + FZ
    out.push({ datum: iso, kuerzel: "Feiertag", stunden: lnFeiertag && !bueroSeite ? 8 : stundenProTag, ...(bueroSeite ? { buero: true } : {}) }); // LN-ABGLEICH : Baustelle 8 h · ③ (② chantier chômé : RIEN — sans jour Büro la boucle ne tourne pas)
  }
  return einTagEineKategorie(feiertagImUrlaub(ohneNachAustritt(ma, sd, out), feiertage, monat, sd)).sort((a, b) => a.datum.localeCompare(b.datum));   // B3 (17.11) : unter lohn:feiertag_im_urlaub_1117 ; AUS = out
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
  stundenProTag = 8, feiertage = [], einsaetze = [], sd = null, ist = null, befund = null }) {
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
  for (const a of antraegeDesSortis(ma, sd, antraege) || []) {
    if (!a || !abwesenheitInKraft(a) || !gleicherName(a.name, ma && ma.name)) continue;
    if (a.typ !== "krank" && a.typ !== "urlaub") continue;
    if (a.typ === "krank" && krankTagAn() && /-01$/.test(String(a.von || "").slice(0, 10))) { const vor = isoDay(new Date(new Date(String(a.von).slice(0, 10) + "T12:00:00").getTime() - 86400000)); if (krankTageGearbeitet({ einsaetze, name: ma && ma.name, monat: vor.slice(0, 7), istFuer: karteOder(befund, { ist: ist || {} }).istFuer }).has(vor)) span(vor, vor); } /* Z4 1224 : le reste d'une Nachtschicht du dernier jour du mois d'avant */ span(a.von, a.bis);
  }
  for (const s of schulungen || []) {
    if (s && s.mitarbeiterId === (ma && ma.id)) span(s.von, s.bis);
  }
  for (const f of [...(feiertage || []), ...(nwSchalter(NACHWEIS_VERLAUF_FEIERTAGE_SCHALTER) ? [...new Set([...monate].map((k) => +String(k).slice(0, 4)).filter(Boolean))].flatMap((y) => feiertageFuerJahr(feiertage, y, sd)) : [])]) span(String(f || ""), String(f || ""));   // N2 (c-lohn1) : les fériés CALCULÉS des années du Verlauf (la liste de la maison s'arrête à 2026, comme l.1220)
  const out = []; if (nwSchalter(NACHWEIS_VERLAUF_FEIERTAGE_SCHALTER)) { /* Z4 1224 (Jahreswechsel) : wer 2027 keinen Antrag hat, verlor hier jeden Feiertag des neuen Jahres (der Lohn-Monat zahlte ihn) — auch die Jahre seiner Schichten und das laufende, bis zum heutigen Monat */ const heute = berlinTag(new Date()).slice(0, 7), jahre = new Set((einsaetze || []).filter((e) => e && e.date && gleicherName(e.name, ma && ma.name)).map((e) => +isoDay(new Date(e.date)).slice(0, 4))); if (ma && ma.aktiv !== false) jahre.add(+heute.slice(0, 4)); for (const y of jahre) if (y) for (const f of feiertageFuerJahr(feiertage, y, sd)) if (String(f).slice(0, 7) <= heute) span(String(f), String(f)); }
  for (const monat of [...monate].sort()) {
    out.push(...kategorienAusDaten({ monat, ma, antraege, schulungen, buero,
      stundenProTag, feiertage, einsaetze, sd, ist, befund }));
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
    if (alt.kuerzel === e.kuerzel) {
      // BUGS-947 · S167-8 — DEUX BLOCS DE BUREAU LE MÊME JOUR SONT DEUX
      // BLOCS, PAS UN DOUBLON. Le `continue` jetait le second sans un mot.
      // Pour une ABSENCE (Krank, Urlaub, UP, Feiertag) il a raison : deux
      // entrées sur un jour sont le même jour d'absence, et les additionner
      // paierait deux fois une journée qui n'a eu lieu qu'une fois. Pour
      // « Büro » c'est l'inverse : ce sont des HEURES CONSTATÉES et VALIDÉES
      // (une par ligne de `bueroRepository`, Bloc 15), et une journée
      // coupée — matin au bureau, retour le soir — en pose deux. Le second
      // bloc disparaissait de la paie sans erreur.
      //  · les heures s'AJOUTENT ;
      //  · `von`/`bis` ne décrivent plus la journée entière dès qu'il y a deux
      //    blocs : on les retire plutôt que de laisser ceux du premier
      //    passer pour toute la journée, et `bloecke` dit combien il y en a
      //    — un lecteur qui veut le détail le lit dans le Büro-Kalender,
      //    qui porte chaque ligne.
      if (alt.kuerzel !== "Büro") continue;      // une absence reste un jour
      proTag.set(e.datum, { ...alt,
        stunden: Math.round(((+alt.stunden || 0) + (+e.stunden || 0)) * 100) / 100,
        von: "", bis: "", bloecke: (+alt.bloecke || 1) + 1 });
      continue;
    }
    const r = (x) => (x.krankFrage && !x.krankRest ? 100 : rang(x.kuerzel)), [gagne, perd] = r(e) < r(alt) ? [e, alt] : [alt, e];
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
