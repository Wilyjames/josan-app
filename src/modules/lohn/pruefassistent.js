// ============================================================
//  LOHN-PRÜFASSISTENT — Konzept Optimierung 08.08 §8.2, logique PURE.
//
//  « Vérifier uniquement les anomalies. » Le Lohn ne se relit pas ligne
//  par ligne : le module cherche les dix cas que le concept nomme, et
//  ne montre QUE ceux-là. Chaque trouvaille porte le nom du Mitarbeiter
//  et de quoi la vérifier — jamais un chiffre corrigé en douce.
// ============================================================
import { clean, euro, gleicherName } from "../../lib/format.js"; import { lohnMineurAn, LOHN_MINEURS } from "../../lib/lohnMineurs.js"; import { krankTagAn, krankRestZeile } from "../../lib/krankTagAntwort1224.js";
import { berlinTag, berlinDatum, anzeigeTag } from "../../lib/dates.js"; import { vertragImMonat } from "./vertragAbDatum.js"; import { schalterAn as paSchalterAn } from "../../data/backendFlag.js"; export const PRUEF_VERTRAG_VOLUMEN_SCHALTER = "lohn:pruef_vertrag_volumen"; const paSchalter = (k) => { try { return paSchalterAn(k) === true; } catch { return false; } };   /* Z2 (c-lohn1, 11.11) : AUS */
// BEFUND LNS-006 : « quelle catégorie de temps est une ABSENCE » se lit au
// catalogue (lib/funktionen.js), jamais par une liste de libellés recopiée ici.
import { zeitKategorie } from "../../lib/funktionen.js";
// « L'avance à moitie coupée revient ENTIÈRE à l'écran d'avant-clôture »
// (02.09.2026, agents) : ce qui RESTE d'un Vorschuss est déjà défini au §7 —
// on le lit là, on ne le recalcule pas ici (une seule autorité par centime).
import { vorschussRest, vorschussAbzugFehler } from "../antraege/timeline.js"; import { abzugFaelligkeit } from "../antraege/logic.js";

const norm = (s) => clean(s).toLowerCase();
const R2 = (x) => Math.round((+x || 0) * 100) / 100; const R2d = (x) => String(R2(x)).replace(".", ",");   // Z3 (c-lohn1, 11.11) : heures affichées à la virgule allemande

// Même lecture rétrocompatible que antraege/repository.js#abzuegeVon : un
// ancien Vorschuss soldé ne porte pas encore de tableau `abzuege`, et sans
// cette lecture il repasserait pour entièrement dû.
export const vorschussAbzuegeVon = (x) => {
  if (x && Array.isArray(x.abzuege) && x.abzuege.length) return x.abzuege;
  if (!x || x.status !== "abgezogen") return [];
  return [{ monat: x.abzugMonat || "",
    betrag: x.abzugBetrag != null ? +x.abzugBetrag : (+x.betrag || 0) }];
};

// ============================================================
//  05.09.2026 · VT-LNS · BEFUND LNS-006 — « ALS ABWESEND GEFÜHRT », DIT UNE
//  FOIS, AU CATALOGUE.
//
//  Le registre des absences ne produit que deux journées : une Krankmeldung
//  et un Urlaubsantrag APPROUVÉS (`nachweis.js#kategorienAusDaten`, filtre
//  `status genehmigt`). Les trois autres catégories datées du mois sont du
//  TRAVAIL rangé ailleurs — une Schulung (UP), un férié, une journée de Büro :
//  les compter comme une absence ferait crier la quatrième règle sur des mois
//  parfaitement sains, et une règle qui crie pour rien s'éteint aussi sûrement
//  qu'une règle morte.
// ============================================================
const ABWESEND_KATEGORIEN = new Set(["krank", "urlaub"]);
const istAbwesenheit = (kuerzel) => {
  const z = zeitKategorie(kuerzel);
  return !!(z && ABWESEND_KATEGORIEN.has(z.id));
};

export const LOHN_PRUEF_REGELN_STANDARD = {
  zuschlagUngewoehnlich: 0.4,   // > 40 % de majorations sur le brut : à voir
  azkAbweichung: 20,            // heures d'écart AZK qui interrogent
  stundenTagMax: 14,            // au-delà, une journée pose question
};
export const lohnPruefRegelnMitStandard = (r) => ({ ...LOHN_PRUEF_REGELN_STANDARD, ...(r || {}) });

/**
 * §8.2 — les anomalies du mois. Tout vient de l'appelant (règle §2.2 :
 * chaque module reste maître de sa donnée) ; ce qui n'est pas fourni ne
 * produit aucune anomalie.
 *  zeilen : [{ maId, name, stunden, brutto, zuschlaege, schichten:
 *              [{ datum, baustelle, durchgefuehrt, bestaetigt, stunden }],
 *              vertragStunden?, azkSaldo?, azkErwartet?,
 *              vorschussOffen?, kraftstoffAbzugOffen?,
 *              funktion?, zulageErwartet?, zulageGezahlt?,
 *              abwesend? }]
 */
/** L'ADAPTATEUR — du calcul de paie vers le vocabulaire du §8.2.
 *
 *  Il vivait dans PruefassistentPanel : les anomalies n'existaient donc que
 *  si quelqu'un ouvrait ce panneau. Le CONTRÔLE DE CLÔTURE, lui, ne les
 *  voyait jamais, et un mois se déclarait « prêt » avec quelqu'un payé 0 €
 *  ou quinze heures facturées pour une journée de douze. Il devient pur et
 *  partagé : le panneau ET la clôture lisent la même chose. */
export function lohnZeilenAus({ res = {}, vorschuesse = [], kraftstoff = [],
  statusMap = null, sd = null, azkStand = null } = {}) {
  const h2 = (min) => Math.round(((+min || 0) / 60) * 100) / 100;
  const zeilenIds = new Set((res.rows || []).map((r) => r && r.maId).filter(Boolean)), beiAnderer = (id, r) => !!id && id !== r.maId && zeilenIds.has(id);   /* deux du même nom : ce qui porte la maId d'une autre ligne est à elle */ const zeilen = (res.rows || []).map((r) => {
    // n°321 : le nom d'une avance ou d'un ticket carburant est SAISI ; celui
    // de la ligne de paie vient de la cellule du plan. La branche par `maId`
    // ne rattrape rien quand l'objet n'en porte pas — et le Prüfassistent est
    // précisément la porte qui doit VOIR avant qu'on clôture le mois.
    const vor = vorschuesse.filter((v) => (gleicherName(v.name, r.name) && !beiAnderer(v.mitarbeiterId, r)) || (r.maId && v.mitarbeiterId === r.maId)).filter((v) => vorschussImLohnMonat(v, res.monat));   // M9 L4 (30.11) : sous lohn:pruef_vorschuss_faellig, seulement le Vorschuss que la porte laisse couper CE mois (hier : aussi celui qui n'est dû qu'au mois suivant — la règle ⑦ bloquait la clôture d'un mois où l'Abzug est refusé)
    // « La retenue carburant en attente est INVISIBLE au Prüfassistent »
    // (02.09.2026, agents). Les objets qui arrivent ici sont les Lohnabzüge du
    // module Kraftstoff (LohnBereich.jsx → useLohnabzuege().offen), fabriqués
    // par kraftstoff/repository.js avec `maId` et `maName` — jamais `name`, ni
    // `mitarbeiterId`. Le filtre lisait deux champs qui n'existent pas : la
    // somme était STRUCTURELLEMENT toujours 0 et la règle ⑧ morte depuis sa
    // naissance. On demande le nom SAISI (n°321/n°345, `maName`) et l'id, sans
    // perdre la forme d'un Vorschuss-like (`name`/`mitarbeiterId`).
    // 07.10.2026 — `null` = les retenues n'ont PAS été lues (le volet
    // Verbunden n'a pas l'écran du Lohn) : la retenue reste inconnue
    // (`undefined`), jamais « 0 € », et la règle ⑧ ne se prononce pas.
    const kr = Array.isArray(kraftstoff)
      ? kraftstoff.filter((k) => (gleicherName(k.maName || k.name, r.name) && !beiAnderer(k.maId || k.mitarbeiterId, r))
        || (r.maId && (k.maId === r.maId || k.mitarbeiterId === r.maId)))
      : null;
    const ma = ((sd && sd.mitarbeiter) || []).find((m) => m.id === r.maId) || {};
    const schichten = (r.rows || []).map((e) => ({
      // `isoDay` lit la date LOCALE. `toISOString()` recule d'un jour pour
      // tout fuseau à l'est de UTC — donc toujours en Allemagne : une Schicht
      // du lundi 10.08, qui commence à minuit heure locale, devenait
      // « 2026-08-09 ». La date était fausse sous les yeux de la
      // Lohnbuchhaltung, et la règle « deux fois le même jour » comparait des
      // journées décalées. Trouvé parce que la règle ⓪ ne signalait que la
      // Schicht du mardi et pas celles du lundi.
      datum: e.date ? schichtTag(e.date) : "",   // M9 L4 (30.11) : le JOUR DE BERLIN de la Schicht (hier : le jour de l'APPAREIL — hors de Berlin la veille, et la règle ④ ne rapprochait plus l'absence du même jour)
      baustelle: e.baustelle || "", stunden: h2(e.L && e.L.netMin), von: (e.L && e.L.von) || e.von || "", bis: (e.L && e.L.bis) || e.bis || "",   // R3.3 : la plage, pour distinguer une Schicht coupée d une double saisie (③)
      // ce qui n'est pas SU reste undefined : une absence de constat ne
      // vaut pas un constat négatif (sinon tout le monde serait suspect).
      bestaetigt: statusMap && e.zusagePflicht !== false ? (statusMap.get(e.id) || {}).st === "bestaetigt" : undefined,   // A6 (23.12) : un Ausfall bezahlt n'a pas à être confirmé (P058-1), comme à la clôture
      // Le constat de l'Einsatzleitung, porté par l'Einsatz (`lib/woche.js`).
      // Sans lui, la règle ① ci-dessous était morte depuis sa naissance.
      durchgefuehrt: typeof e.durchgefuehrt === "boolean" ? e.durchgefuehrt : undefined,
      ausfall: !!(e.L && e.L.ausfallBezahlt),
      art: e.buero ? "buero" : "baustelle",
      // 11.08 — « les cas qui remontent dans le Prüfassistent doivent
      // pouvoir être cliquables afin d'arriver à l'endroit où le problème
      // se trouve. » Un constat qui ne mène nulle part oblige à chercher :
      // l'Einsatz sait déjà d'où il vient (`lib/woche.js:222`), on garde
      // simplement ses coordonnées au lieu de les jeter.
      weekTag: e.weekTag || null,
      block: e.block != null ? e.block : null,
      tag: e.tag != null ? e.tag : null,
    }));
    // ============================================================
    //  05.09.2026 · VT-LNS · BEFUND LNS-006 — LA QUATRIÈME RÈGLE LISAIT UN
    //  CHAMP QUE SON UNIQUE PRODUCTEUR N'A JAMAIS POSÉ.
    //
    //  MESURÉ (cahier §10, NW02) : une Krankmeldung approuvée du 17.09 ET 9 h
    //  travaillées le même jour — 128,00 € de Krank payés EN PLUS des heures.
    //  Les deux faits sont dans la maison, chacun de son côté ; la règle qui
    //  doit les rapprocher est écrite depuis le premier jour, sévérité `hoch`,
    //  donc BLOQUANTE pour la clôture — et elle interroge `z.abwesend`, que
    //  personne n'écrivait. Zéro anomalie levée : morte depuis sa naissance,
    //  exactement comme `durchgefuehrt` avant le 10.08.
    //
    //  LE CHAMP SE POSE ICI, à la source, à côté de `durchgefuehrt` et pour la
    //  même raison : c'est l'adaptateur qui traduit la paie dans le vocabulaire
    //  du §8.2, et lui seul tient les deux moitiés du fait — les JOURNÉES de
    //  catégorie (`katTage`, gardées par `logic.js#berechneLohnMonat`) et les
    //  SCHICHTEN du mois. Le rapprochement est un rapprochement de JOURS : un
    //  Urlaub en début de mois et une Schicht en fin de mois ne sont pas une
    //  anomalie, et la règle ne doit pas non plus s'endormir en criant à tort.
    //
    //  Sans `katTage` (un appelant qui ne passe pas les catégories), la liste
    //  est vide et `abwesend` vaut false : on ne devine pas une absence qu'on
    //  ne nous a pas donnée — même prudence que `bestaetigt`.
    // ============================================================
    const tageMitStunden = new Set(schichten
      .filter((s) => s && +s.stunden > 0 && s.datum).map((s) => s.datum));
    const abwesendTage = [...new Set((r.katTage || [])
      .filter((t) => t && t.datum && istAbwesenheit(t.kuerzel) && (!t.krankRest || t.krankFrage) && tageMitStunden.has(t.datum))
      .map((t) => String(t.datum)))].sort();
    return {
      maId: r.maId, name: r.name, ...(azkStand && azkStand.je.has(String(r.maId)) ? { azkSaldo: azkStand.je.get(String(r.maId)).eingetragen, azkErwartet: azkStand.je.get(String(r.maId)).gerechnet } : {}), ...(r.doppelzeilen ? { doppelzeilen: r.doppelzeilen } : {}),   // C2 (17.11)
      stunden: h2(r.netMin), brutto: r.brutto, zuschlaege: r.zuschlagSum, katStunden: Math.round((+r.katStunden || 0) * 100) / 100,   // 27.10.2026 : les heures d'absence PAYÉES voyagent avec le brut qu'elles font
      vertragStunden: ma.vertragStunden || (paSchalter(PRUEF_VERTRAG_VOLUMEN_SCHALTER) ? (vertragImMonat(ma, res && res.monat, sd) || {}).stunden : 0) || 0,   // A6 26.12 : der Vertrag DIESES Monats, nicht der von heute (« 176 h bei 40 h Vertrag » im letzten Vollzeit-Monat) · Z2 (c-lohn1, 11.11) : ⑨ était morte (`ma.vertragStunden` jamais écrit)
      // « L'avance à moitié coupée revient ENTIÈRE à l'écran d'avant-clôture »
      // (02.09.2026, agents). Le reduce lisait `v.betrag` — le montant ACCORDÉ,
      // jamais ce qui reste à prendre. Or §7 (antraege/repository.js) garde
      // expressément le statut « genehmigt » après une coupe PARTIELLE : la
      // dette s'étale, elle ne disparaît pas. Ce qui RESTE se calcule là où il
      // est déjà défini — vorschussRest, autorité unique du §7 (doctrine
      // argent : jamais deux autorités pour un même centime).
      vorschussOffen: R2(vor.reduce((s, v) => s + vorschussRest(v,
        vorschussAbzuegeVon(v).map((z) => ({ antragId: v.id, betrag: z.betrag }))).rest, 0)),
      kraftstoffAbzugOffen: kr === null ? undefined : R2(kr.reduce((s, k) => s + (+k.betrag || 0), 0)),
      // BEFUND LNS-006 : le champ que la règle ④ attendait depuis toujours.
      // `abwesendTage` NOMME les journées en cause — un constat qui ne dit pas
      // son jour oblige à rechercher, et le §8.2 veut le contraire.
      abwesend: abwesendTage.length > 0,
      abwesendTage, krankTage: abwesendTage.filter((d) => (r.katTage || []).some((t) => t && String(t.datum) === d && t.kuerzel === "Krank")),   // Z4 1224 : la question « hat gearbeitet? » n'existe que pour Krank
      krankOhneMeldung: (r.rows || []).filter((e) => e && e.date && krankRestZeile(e, e.L && e.L.netMin, !!(e.L && e.L.ist)) && !(r.katTage || []).some((t) => t && istAbwesenheit(t.kuerzel) && t.datum === schichtTag(e.date))),   // A6 1224 : krank gegangen, mais aucun Krank accordé ce jour-là (retiré depuis)
      schichten,
      // 04.11.2026 · AUD-D16-G5-015 : une absence du mois que la grille ne paie
      // PAS (katJe.bezahlt === false) chez un homme SANS Vertragsart. Mesuré au
      // staging : « 🤒 1 KRANK · 0,00 € », sans un mot. Le montant ne change pas
      // (vertrag.js#absenzBezahlt : sans contrat, Krank n'est pas payé — Wortlaut
      // 64) ; ce qui manque, c'est de DIRE que la fiche n'a pas de contrat.
      vertragFehlt: !String(ma.vertrag || "").trim(),
      unbezahlteAbwesenheit: Object.values(r.katJe || {}).filter((k) => k && k.bezahlt === false && +k.stunden > 0 && !(zeitKategorie(k.kuerzel) || {}).motiv)
        .map((k) => k.kuerzel || ""),
    };
  }); if (res.abgelehntMitIst) Object.defineProperty(zeilen, "abgelehntMitIst", { value: res.abgelehntMitIst, enumerable: false }); return zeilen;   // 17.11 (M6) : für die Meldung « abgelehnt, aber Istzeit freigegeben »
}

/** MA-TELEFON 24.12 : « Abwesend und trotzdem Stunden » mène au mois, à la personne et aux jours en cause. Sans jour connu : l'écran seul, comme avant. */
function abwesendZiel(z, tage) {
  if (!tage.length) return { view: "abwesenheiten" };
  const faelle = (z.schichten || []).filter((s) => s && +s.stunden > 0 && tage.includes(s.datum))
    .map((s) => ({ name: String(z.name || "").trim(), tag: s.datum, von: s.von || "", bis: s.bis || "", stunden: s.stunden, baustelle: s.baustelle || "" }));
  return { view: "abwesenheiten", monat: tage[0].slice(0, 7), name: String(z.name || "").trim(), faelle };
}
/** La cible d'un groupe : celle du premier point ; plusieurs personnes dans les Abwesenheiten : le mois et tous les jours en cause, sans choisir une personne. */
function gruppenZiel(liste) {
  const z = (liste.find((p) => p.ziel) || {}).ziel || null;
  if (!z || z.view !== "abwesenheiten" || !z.monat) return z;
  const alle = liste.map((p) => p.ziel).filter((x) => x && x.view === "abwesenheiten");
  return { ...z, name: new Set(alle.map((x) => x.name)).size > 1 ? "" : z.name, faelle: alle.flatMap((x) => x.faelle || []) };
}

/** Ce qui doit EMPÊCHER de fermer un mois : les anomalies graves, plus les
 *  vacations payées zéro euro (`ohneSatz` — un nom planifié qui ne
 *  correspond à personne dans les Stammdaten). Le reste informe, celles-ci
 *  bloquent : chacune veut dire qu'un euro est faux. */
export function lohnBlocker(res = {}, anomalien = []) {
  const schwer = (anomalien || []).filter((a) => a && a.schwere === "hoch");
  const ohneSatz = (res.rows || []).reduce((s, r) => s + (+r.ohneSatz || 0), 0);
  return { anomalienHoch: schwer.length, ohneSatz, gesamt: schwer.length + ohneSatz,
    namen: [...new Set([...schwer.map((a) => a.name),
      ...(res.rows || []).filter((r) => +r.ohneSatz > 0).map((r) => r.name)])] };
}

const schichtZahl = (n) => `${n} ${n === 1 ? "Schicht" : "Schichten"}`; export function lohnAnomalien(zeilen = [], regeln = null, heute = null) {
  const R = lohnPruefRegelnMitStandard(regeln);
  // `heute` est FOURNI, jamais deviné. Lire l'horloge ici rendrait tout ce
  // module dépendant du jour où on le fait tourner — et les bancs qui posent
  // des dates fixes se mettraient à passer ou casser selon la date. Sans
  // date fournie, la règle ⓪ ne s'exécute pas : on ne juge pas un calendrier
  // qu'on ne connaît pas.
  const out = [];
  // 11.08 — « les cas qui remontent dans le Prüfassistent doivent pouvoir être
  // cliquables afin d'arriver à l'endroit où le problème se trouve. »
  //
  // La destination appartient à la RÈGLE, pas à l'écran : c'est la règle qui
  // sait pourquoi elle a parlé, donc où il faut aller. Un panneau qui devinerait
  // « nicht_bestaetigt → sans doute les Bestätigungen » se tromperait le jour
  // où la règle changerait de sens.
  //
  // Deux formes, et une seule convention — celle des notifications :
  //   { view, weekTag?, bi?, tag? }  → une AUTRE vue de l'app (App.oeffneZiel)
  //   { lohnSeg, name? }             → un onglet du module Lohn, traité sur place
  // `name` alimente la recherche globale du module : on n'atterrit pas sur un
  // écran, on atterrit sur la PERSONNE.
  const add = (z, typ, schwere, text, ziel = null) => out.push({
    maId: z.maId || null, name: clean(z.name), typ, schwere, text, ziel });

  /** Les coordonnées d'une Schicht, pour ouvrir SA case du Wochenplan.
   *  Sans elles on renvoie quand même vers le plan de la semaine : mieux vaut
   *  la bonne semaine que rien. */
  const planZiel = (s) => (s && s.weekTag
    ? { view: "plan", weekTag: s.weekTag, bi: s.block, tag: s.tag }
    : { view: "plan" });
  const wochenZiel = (view, s) => (s && s.weekTag ? { view, weekTag: s.weekTag } : { view });

  for (const z of zeilen || []) {
    if (!z) continue;
    const schichten = z.schichten || [];

    // ⓪ Test final 09.08 · UNE SCHICHT QUI N'A PAS ENCORE EU LIEU COMPTE DÉJÀ
    //    DES HEURES. Mesuré le 09.08 : le mois d'août affichait 21,5 h et se
    //    déclarait « abschlussbereit » — les trois Schichten comptées étaient
    //    les 10 et 11. La règle ① était censée l'empêcher, mais elle teste
    //    `durchgefuehrt === false` et ce champ n'est JAMAIS posé
    //    (`lohnZeilenAus` ne le construit pas) : elle ne pouvait pas se
    //    déclencher. Ici on ne juge personne et on ne tranche pas la question
    //    « le planifié compte-t-il ? » — on constate une impossibilité de
    //    calendrier : le 10 août n'a pas eu lieu le 9. Un mois qui contient
    //    cela ne se clôt pas.
    const zukunft = heute
      ? schichten.filter((s) => s && +s.stunden > 0 && s.datum && s.datum > heute) : [];
    if (zukunft.length)
      add(z, "zukunft_gezaehlt", "hoch",
        `${schichtZahl(zukunft.length)} ${zukunft.length === 1 ? "liegt" : "liegen"} noch in der Zukunft und ${zukunft.length === 1 ? "zählt" : "zählen"} bereits Stunden`,
        planZiel(zukunft[0]));

    // ① des heures SANS constat de Durchführung — RÉVEILLÉE le 10.08.
    //    Le champ `durchgefuehrt` est désormais construit (voir lohnZeilenAus).
    //    Elle ne peut RIEN faire perdre : elle n'change aucun euro, elle
    //    empêche seulement de CLORE un mois dont des heures n'ont été
    //    constatées par personne. Fail-safe : au pire elle retient une
    //    clôture d'un jour, jamais elle ne paie de travers.
    // 06.11.2026 · AUDIT m5 (C6) — « 07:00–07:00 » VAUT ZÉRO (lib/lohn.js#netMinutes, ArbZG, audit 25.07), ET
    //    LE ZÉRO DOIT SE VOIR. La Schicht n'est pas payée (aucune garde de 24 h n'est légale) ; elle retient la
    //    clôture tant que quelqu'un n'a pas corrigé l'heure ou constaté l'erreur — jamais un euro deviné.
    const nullSchicht = schichten.filter((s) => s && s.von && s.bis && String(s.von).trim() === String(s.bis).trim());
    if (nullSchicht.length)
      add(z, "schicht_beginn_gleich_ende", "hoch",
        `${schichtZahl(nullSchicht.length)} mit Beginn = Ende (z. B. 07:00–07:00) ${nullSchicht.length === 1 ? "zählt" : "zählen"} 0 h — Uhrzeit prüfen`,
        planZiel(nullSchicht[0]));
    // 07.11.2026 · lohn-mineurs S3 (C.rel-lohn) — DEUX SCHICHTEN QUI SE CHEVAUCHENT le même jour (06–12 + 10–16) : un
    //    homme ne travaille pas deux fois la même heure. La paie compte les deux saisies (heures, ÜZ du jour) comme elles
    //    sont écrites ; l'erreur de saisie se CORRIGE, elle ne se devine pas : elle retient la clôture.
    const _min = (hm) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(hm || "").trim()); return m ? +m[1] * 60 + +m[2] : null; };
    const spannen = new Map();
    for (const s of schichten) { const t = String((s && s.datum) || "").slice(0, 10), a = _min(s && s.von), b0 = _min(s && s.bis);
      if (!t || a == null || b0 == null || a === b0) continue; const b = b0 <= a ? b0 + 1440 : b0;
      spannen.set(t, [...(spannen.get(t) || []), { a, b, s }]); }
    const ueberschnitten = [];
    for (const [t, l] of spannen) { const o = [...l].sort((x, y) => x.a - y.a); for (let i = 1; i < o.length; i++) if (o[i].a < o[i - 1].b && !(o[i].a === o[i - 1].a && o[i].b === o[i - 1].b)) { ueberschnitten.push({ t, s: o[i].s }); break; } }
    if (ueberschnitten.length && lohnMineurAn(LOHN_MINEURS.PRUEF_MINEURS))   // D1 (13.11) : sous lohn:pruefassistent_mineurs
      add(z, "schichten_ueberschneiden", "hoch",
        `${ueberschnitten.map((x) => berlinDatum(x.t)).join(", ")}: Schichten überschneiden sich — dieselbe Stunde zweimal erfasst?`,
        planZiel(ueberschnitten[0].s));
    const ohneDurch = schichten.filter((s) => s && +s.stunden > 0 && s.durchgefuehrt === false);
    if (ohneDurch.length)
      add(z, "stunden_ohne_durchfuehrung", "hoch",
        `${schichtZahl(ohneDurch.length)} mit Stunden, aber ohne Durchführungs-Nachweis`,
        // C'est l'Einsatzleitung qui constate : on ouvre SON écran, à la
        // semaine concernée — pas le plan, où il n'y a rien à corriger.
        wochenZiel("durchfuehrung", ohneDurch[0]));

    // ② une Schicht payée mais jamais confirmée
    const ohneBest = schichten.filter((s) => s && +s.stunden > 0 && s.bestaetigt === false);
    if (ohneBest.length)
      add(z, "nicht_bestaetigt", "mittel",
        `${schichtZahl(ohneBest.length)} nicht bestätigt`,
        wochenZiel("unbest", ohneBest[0]));

    // ③ deux fois le même jour — la même saisie répétée, ET la journée
    //    impossible. Deux Schichten distinctes le même jour restent
    //    légitimes : seule la RÉPÉTITION à l'identique est une anomalie.
    const jeTag = new Map();
    const gesehen = new Map();
    const doppelteSaetze = [];
    // Le clic doit ouvrir LA case fautive : on garde la Schicht, pas seulement
    // son libellé. `tagSchicht` retient la première de chaque journée — celle
    // par laquelle on entrera dans le Kasten du jour.
    const tagSchicht = new Map();
    let doppelteSchicht = null;
    for (const s of schichten) {
      const t = String((s && s.datum) || "").slice(0, 10);
      if (!t) continue;
      if (!tagSchicht.has(t)) tagSchicht.set(t, s);
      jeTag.set(t, R2((jeTag.get(t) || 0) + (+s.stunden || 0)));
      const sig = `${t}|${norm(s.baustelle)}|${R2(s.stunden)}|${(s && s.von) || ""}|${(s && s.bis) || ""}`;   // R3.3 : une Schicht COUPÉE (06-10, 14-18, même chantier) a deux plages — seule la même plage répétée est une double saisie
      gesehen.set(sig, (gesehen.get(sig) || 0) + 1);
      if (gesehen.get(sig) === 2) {
        doppelteSaetze.push(`${berlinDatum(t)} (${R2d(s.stunden)} h)`);
        if (!doppelteSchicht) doppelteSchicht = s;
      }
    }
    for (const dz of z.doppelzeilen || []) { doppelteSaetze.push(`${berlinDatum(dz.datum)} (${dz.funktion || "zweite Zeile"}, nicht bezahlt)`); if (!doppelteSchicht) doppelteSchicht = dz; }   // C2 (17.11) : die nicht bezahlte Zweitzeile bleibt gemeldet
    if (doppelteSaetze.length)
      add(z, "doppelte_stunden", "hoch",
        `identische Erfassung: ${doppelteSaetze.join(", ")} — Doppelerfassung?`,
        planZiel(doppelteSchicht));
    const zuLang = [...jeTag.entries()].filter(([, h]) => h > R.stundenTagMax);
    if (zuLang.length)
      add(z, "stunden_tag_hoch", "hoch",
        zuLang.map(([t, h]) => `${berlinDatum(t)}: ${R2d(h)} h`).join(", ")
        + ` — mehr als ${R.stundenTagMax} h an einem Tag`,
        planZiel(tagSchicht.get(zuLang[0][0])));

    // ④ des heures pendant une absence — RÉVEILLÉE le 05.09 (BEFUND LNS-006).
    //    Le champ est désormais construit (voir `lohnZeilenAus`), et il porte
    //    les JOURNÉES en cause : le constat les nomme quand il les connaît, et
    //    reste mot pour mot celui d'avant quand l'appelant pose `abwesend` seul.
    if (z.abwesend && schichten.some((s) => +s.stunden > 0)) {
      const tage = (z.abwesendTage || []).filter(Boolean);
      add(z, "abwesend_mit_stunden", "hoch",
        "als abwesend geführt, aber Stunden erfasst" + (tage.length ? ` — ${tage.map((x) => berlinDatum(x)).join(", ")}` : ""),
        krankTagAn() && (z.krankTage || []).length ? wochenZiel("durchfuehrung", tagSchicht.get(z.krankTage[0])) : abwesendZiel(z, tage));   // A6 1224 : la question « hat gearbeitet? » attend au constat, dans la semaine de ce jour (Z4)
    }

    // ④ bis (A6 1224) : krank gegangen, die Krankmeldung ist weg — der Rest der Schicht ist mit nichts bezahlt
    if ((z.krankOhneMeldung || []).length)
      add(z, "krank_rest_offen", "hoch", `krank gegangen, aber keine genehmigte Krankmeldung: der Rest der Schicht ist nicht bezahlt — ${z.krankOhneMeldung.map((e) => berlinDatum(schichtTag(e.date))).join(", ")}`,
        wochenZiel("durchfuehrung", z.krankOhneMeldung[0]));

    // ⑤ des majorations inhabituelles
    if (+z.brutto > 0 && +z.zuschlaege > 0) {
      const anteil = (+z.zuschlaege) / (+z.brutto);
      if (anteil > R.zuschlagUngewoehnlich)
        add(z, "zuschlag_ungewoehnlich", "mittel",
          `Zuschläge ${Math.round(anteil * 100)} % vom Brutto (${euro(R2(z.zuschlaege))})`,
          // Le détail des majorations, ligne par ligne, est au Nachweis — et
          // la recherche du module y amène la PERSONNE, pas juste l'écran.
          { lohnSeg: "nachweis", name: clean(z.name) });
    }

    // ⑥ AZK qui ne colle pas
    if (z.azkSaldo != null && z.azkErwartet != null
      && Math.abs(+z.azkSaldo - +z.azkErwartet) > R.azkAbweichung)
      add(z, "azk_abweichung", "mittel",
        `AZK von Hand eingetragen ${R2d(z.azkSaldo)} h, gerechnet ${R2d(z.azkErwartet)} h`,
        // La chaîne AZK (Vormonat · Aufbau · Abbau · NEU) ne s'affiche qu'au
        // Nachweis : c'est là qu'on voit d'où vient l'écart.
        { lohnSeg: "nachweis", name: clean(z.name) });

    // ⑦ Vorschuss approuvé non traité
    if (+z.vorschussOffen > 0)
      add(z, "vorschuss_offen", "hoch",
        `Vorschuss ${euro(R2(z.vorschussOffen))} genehmigt, aber nicht abgezogen`,
        { lohnSeg: "abzuege", name: clean(z.name) });

    // ⑧ retenue carburant en attente
    if (+z.kraftstoffAbzugOffen > 0)
      add(z, "kraftstoff_abzug_offen", "mittel",
        `Kraftstoff-Abzug ${euro(R2(z.kraftstoffAbzugOffen))} steht aus`,
        // La retenue se décide dans Kraftstoff, pas dans le Lohn : celui-ci ne
        // fait que constater qu'elle n'est pas arrivée.
        { view: "fuel" });

    // AUD-D16-G5-015 (04.11.2026) — Vertragsart fehlt : Krank/UP restent
    // impayés par la grille, et l'écran ne le disait pas. « mittel » : se lit,
    // ne bloque pas la clôture (aucun euro n'est faux selon la règle en vigueur).
    if (z.vertragFehlt && (z.unbezahlteAbwesenheit || []).length)
      add(z, "vertrag_fehlt", "mittel",
        `Vertragsart fehlt — ${[...new Set(z.unbezahlteAbwesenheit)].join(", ")} unbezahlt (kein Vertrag hinterlegt)`,
        { view: "loehne", name: clean(z.name), grund: "vertrag" });   // la Vertragsart se règle aux Stundenlöhne (Bloc 12), comme ⑨

    // ⑨ dépassement du contrat
    if (+z.vertragStunden > 0 && +z.stunden > +z.vertragStunden)
      add(z, "vertrag_ueberschritten", "mittel",
        `${R2d(z.stunden)} h bei ${R2d(z.vertragStunden)} h Vertrag`,
        // Le volume du contrat se règle aux Stundenlöhne (Bloc 12).
        // 05.09.2026 · S08 (KONF2) — LA DESTINATION PORTE LE NOM, comme ⑦.
        // Les trois règles qui mènent aux Stundenlöhne y déposaient le
        // Lohnbüro devant SOIXANTE-SIX lignes sans dire laquelle.
        { view: "loehne", name: clean(z.name) });

    // ⑩ fonction sans sa Zulage
    if (z.zulageErwartet != null && z.zulageGezahlt != null
      && R2(z.zulageErwartet) !== R2(z.zulageGezahlt))
      add(z, "zulage_falsch", "hoch",
        `${clean(z.funktion) || "Funktion"}: ${euro(R2(z.zulageGezahlt))} statt ${euro(R2(z.zulageErwartet))}`,
        // Le Zusatz par code ET par Mitarbeiter vit aux Stundenlöhne — et
        // c'est le Zusatz de S08 : la ligne doit nommer SON homme (05.09).
        { view: "loehne", name: clean(z.name) });
  }
  const rang = { hoch: 0, mittel: 1, niedrig: 2 }; for (const x of (zeilen && zeilen.abgelehntMitIst) || []) out.push({ maId: x.maId || null, name: clean(x.name), typ: "abgelehnt_mit_istzeit", schwere: "mittel", text: x.stand === "geaendert" ? `${anzeigeTag(x.datum)}: Schicht geändert, aber Istzeit freigegeben — bitte bestätigen` : `${anzeigeTag(x.datum)}: Schicht abgelehnt, aber Istzeit freigegeben — bitte entscheiden`, ziel: x.weekTag ? { view: "unbest", weekTag: x.weekTag } : { view: "unbest" } });   // 17.11 (M6) : die Ablehnung gewinnt, der Lohn entscheidet
  return out.sort((a, b) => (rang[a.schwere] - rang[b.schwere])
    || String(a.name).localeCompare(String(b.name), "de"));
}

/**
 * §8.2 MIXTE — « heures Büro/Baustelle séparées, règles propres, total
 * consolidé ». Chaque part garde son taux ; le total ne se recalcule pas
 * sur une moyenne inventée, il additionne les deux calculs.
 *  zeile : { schichten: [{ stunden, art: "buero"|"baustelle" }],
 *            satzBuero?, satzBaustelle? }
 */
export function gemischteStunden(zeile = {}) {
  const teile = { buero: { stunden: 0, satz: R2(zeile.satzBuero), betrag: 0 },
    baustelle: { stunden: 0, satz: R2(zeile.satzBaustelle), betrag: 0 } };
  for (const s of zeile.schichten || []) {
    if (!s) continue;
    const k = norm(s.art) === "buero" ? "buero" : "baustelle";
    teile[k].stunden = R2(teile[k].stunden + (+s.stunden || 0));
  }
  for (const k of ["buero", "baustelle"])
    teile[k].betrag = R2(teile[k].stunden * teile[k].satz);
  const gemischt = teile.buero.stunden > 0 && teile.baustelle.stunden > 0;
  return { ...teile, gemischt,
    stunden: R2(teile.buero.stunden + teile.baustelle.stunden),
    betrag: R2(teile.buero.betrag + teile.baustelle.betrag),
    text: gemischt
      ? `${R2d(teile.baustelle.stunden)} h Baustelle + ${R2d(teile.buero.stunden)} h Büro — getrennt gerechnet`
      : "" };
}

/** §8.2 — la simulation AVANT clôture : la masse salariale, les effets
 *  Vorschüsse et Ausfallschichten, et l'écart au mois précédent. */
export function lohnSimulation({ zeilen = [], anomalien = [], vormonatBrutto = null, auszahlungBisher = null } = {})   // 23.12 : `auszahlungBisher` — la Summe du tableau (Brutto + VMA − ce qui est DÉJÀ retenu) ; sans elle, le Brutto comme avant
  {
  const summe = (f) => R2((zeilen || []).reduce((s, z) => s + (+((z || {})[f]) || 0), 0));
  const brutto = summe("brutto");
  const stunden = summe("stunden");
  const vorschuesse = summe("vorschussOffen");
  // 11.08 · DÉFAUT n°72 — LE MONTANT « APRÈS RETENUES » N'EN CONNAISSAIT
  // QU'UNE SEULE.
  //
  // Proprietaire : « que ce soit le carburant ou le Vorschuss ? où est-ce que
  // c'est coupé ? » Les deux sont coupés au MÊME endroit — l'onglet Abzüge —
  // et `lohnZeilenAus` construit bien les deux (`vorschussOffen`,
  // `kraftstoffAbzugOffen`). Mais la ligne d'à côté ne déduisait que le
  // Vorschuss :
  //
  //     auszahlung: R2(brutto - vorschuesse)
  //
  // Un Mitarbeiter avec une retenue carburant lisait donc une
  // « voraussichtliche Auszahlung » TROP HAUTE — et c'est le seul chiffre de
  // l'app qui prétend dire ce qui sera réellement versé.
  //
  // Même famille que le n°31 et le n°52 : une valeur construite, et personne
  // pour la consommer.
  const kraftstoff = summe("kraftstoffAbzugOffen");
  const abzuege = R2(vorschuesse + kraftstoff);
  const ausfall = R2((zeilen || []).reduce((s, z) => s
    + ((z && z.schichten) || []).filter((x) => x && x.ausfall).reduce((t, x) => t + (+x.stunden || 0), 0), 0));
  const offen = (anomalien || []).filter((a) => a.schwere === "hoch").length;
  return { brutto, stunden, vorschuesse, kraftstoff, abzuege,
    ausfallStunden: ausfall, abwesenheitStunden: summe("katStunden"),   // 27.10.2026 : « 0 h » à côté d'un brut d'absences disait faux
    auszahlung: R2((auszahlungBisher != null ? +auszahlungBisher || 0 : brutto) - abzuege),
    offeneKorrekturen: offen,
    vormonatBrutto: vormonatBrutto != null ? R2(vormonatBrutto) : null,
    // BUGS-947 · S168-2 — ZÉRO N'EST PAS « PAS DE MOIS PRÉCÉDENT ». Le test
    // était la VÉRACITÉ du nombre : un mois d'avant à 0,00 € (personne n'a
    // travaillé : arrêt long, chantier à l'arrêt, premier mois d'un homme)
    // rendait donc « aucun changement » — là où l'écart est justement le
    // brut tout entier, c'est-à-dire le saut que le Prüfassistent existe pour
    // montrer. La ligne juste au-dessus pose déjà la bonne question
    // (`!= null`) ; celle-ci ne la posait pas. Le pourcentage, lui, garde son
    // `> 0` : on ne divise pas par zéro, et un « +∞ % » ne dit rien.
    veraenderung: vormonatBrutto != null ? R2(brutto - vormonatBrutto) : null,
    veraenderungProzent: vormonatBrutto > 0 ? R2((brutto - vormonatBrutto) / vormonatBrutto * 100) : null,
    abschlussBereit: offen === 0 };
}

/** §8.2 — « chaque montant doit être traçable ». Rend le calcul en
 *  clair, ligne par ligne, tel que le concept l'écrit. */
export function lohnErklaerung({ grundlohn = 0, zulagen = [], zuschlagProzent = 0,
  stunden = 0 } = {}) {
  const zeilen = [{ label: "Grundlohn", wert: `${euro(R2(grundlohn))}` }];
  for (const z of zulagen || [])
    zeilen.push({ label: clean(z.label) || "Zulage", wert: `+${euro(R2(z.betrag))}` });
  const basis = R2(+grundlohn + (zulagen || []).reduce((s, z) => s + (+z.betrag || 0), 0));
  if (+zuschlagProzent > 0)
    zeilen.push({ label: "Zuschlag", wert: `+${R2(zuschlagProzent)} %` });
  zeilen.push({ label: "Stunden", wert: `${R2(stunden)}` });
  const satz = R2(basis * (1 + (+zuschlagProzent || 0) / 100));
  return { zeilen, stundensatz: satz, summe: R2(satz * (+stunden || 0)) };
}

// ============================================================
//  07.10.2026 · SMART v2, LOT H du §13 (concept V2 §7.5) — LE PRÜFASSISTENT,
//  MAIN DE JOSAN DANS LA PAIE.
//
//  Les douze règles ci-dessus ne bougent pas. Ce qui s'ajoute, en logique
//  pure : chaque CAUSE avec sa phrase (une clé DE nue, le compte voyage à
//  côté), ses RESPONSABLES selon le tableau du §7.5.3, et son GESTE (l'écran
//  que la règle nomme déjà, `a.ziel`) ; le regroupement par cause ou par
//  personne ; la phrase de tête du Beifahrer (§7.5.5) ; la mémoire des trois
//  derniers mois (§7.5.6). La clôture reste le clic de la Lohn : rien ici ne
//  ferme, ne retient ni ne corrige.
// ============================================================

/** Les responsables, par profil de la maison (§7.5.3, colonne « Le
 *  responsable »). Le Mitarbeiter n'est pas un profil Dispo : il se nomme
 *  par son mot, et l'écran le traduit. */
export const PRUEF_URSACHE = Object.freeze({
  nicht_bestaetigt: { satz: "Schichten nicht bestätigt", verantwortlich: ["einsatzleiter", "mitarbeiter"] }, abgelehnt_mit_istzeit: { satz: "Schicht abgelehnt, aber Istzeit freigegeben", verantwortlich: ["lohn", "einsatzleiter"] },
  stunden_ohne_durchfuehrung: { satz: "Stunden ohne Durchführung", verantwortlich: ["einsatzleiter", "mitarbeiter"] },
  abwesend_mit_stunden: { satz: "Abwesend und trotzdem Stunden", verantwortlich: ["einsatzleiter", "verwaltung"] },
  krank_rest_offen: { satz: "Krank gegangen, Krankmeldung fehlt", verantwortlich: ["einsatzleiter", "verwaltung"] },
  doppelte_stunden: { satz: "Doppelte Stunden am selben Tag", verantwortlich: ["einsatzleiter"] },
  stunden_tag_hoch: { satz: "Zu viele Stunden an einem Tag", verantwortlich: ["einsatzleiter"] },
  schicht_beginn_gleich_ende: { satz: "Schicht mit Beginn = Ende (0 h)", verantwortlich: ["einsatzleiter"] },
  schichten_ueberschneiden: { satz: "Schichten überschneiden sich am selben Tag", verantwortlich: ["einsatzleiter"] },   // lohn-mineurs S3   // AUDIT m5
  zukunft_gezaehlt: { satz: "Schicht nach heute schon gezählt", verantwortlich: ["lohn"] },
  zulage_falsch: { satz: "Zulage passt nicht zur Funktion", verantwortlich: ["lohn", "verwaltung"] },
  zuschlag_ungewoehnlich: { satz: "Zuschläge ungewöhnlich hoch", verantwortlich: ["lohn"] },
  azk_abweichung: { satz: "AZK weicht deutlich ab", verantwortlich: ["lohn", "verwaltung"] },
  vertrag_ueberschritten: { satz: "Über dem Vertrag", verantwortlich: ["lohn", "chefin"] },
  vertrag_fehlt: { satz: "Vertragsart fehlt — Abwesenheit unbezahlt", verantwortlich: ["verwaltung", "lohn"] },   // AUD-D16-G5-015
  vorschuss_offen: { satz: "Vorschuss noch offen", verantwortlich: ["lohn"] },
  kraftstoff_abzug_offen: { satz: "Kraftstoff-Abzug wartet auf Entscheidung", verantwortlich: ["kraftstoff", "lohn"] },
  // Clause 419 ④ (07.10.2026) : la semaine payee au-dela du seuil sur son
  // estimation. Gravite « mittel » : elle se lit, elle ne bloque pas la cloture.
  kraftstoff_ueber_schaetzung: { satz: "Kraftstoff über der Wochenschätzung", verantwortlich: ["kraftstoff"] },
  // Pas une anomalie : un MANQUE qui rend un euro faux (S08). Il vient de
  // `lohnBlocker` (`ohneSatz`), et se groupe avec les autres causes.
  ohne_stundensatz: { satz: "Kein Stundensatz hinterlegt", verantwortlich: ["lohn"] },
});

/** Les types que le Beifahrer compte comme bloquant la clôture : les graves,
 *  et le taux manquant (les deux que `lohnBlocker` additionne). */
const blockiert = (typ, schwere) => typ === "ohne_stundensatz" || schwere === "hoch";

/** Les anomalies + les Schichten à zéro euro, sous une seule forme. */
export function pruefPunkte(anomalien = [], res = null) {
  const punkte = (anomalien || []).filter(Boolean).map((a) => ({
    typ: a.typ, name: clean(a.name), maId: a.maId || null, schwere: a.schwere, text: a.text, ziel: a.ziel || null,
  }));
  for (const r of ((res && res.rows) || [])) {
    const n = +r.ohneSatz || 0;
    if (n > 0) punkte.push({ typ: "ohne_stundensatz", name: clean(r.name), maId: r.maId || null,
      schwere: "hoch", text: "Kein Stundensatz hinterlegt", anzahl: n, ziel: { view: "loehne", name: clean(r.name) } });
  }
  return punkte;
}

/**
 *  LE REGROUPEMENT, au choix : par cause (« nicht bestätigt : 7 Schichten »)
 *  ou par personne (« Stefan : 3 Punkte »). Une cause inconnue de la table
 *  garde son code : rien ne lui invente une phrase.
 *  @returns [{ key, satz, anzahl, personen, verantwortlich, ziel, blockiert, punkte }]
 */
export function pruefGruppen(punkte = [], nach = "ursache") {
  const m = new Map();
  for (const p of punkte || []) {
    const key = nach === "person" ? (p.name || "—") : p.typ;
    if (!m.has(key)) m.set(key, []);
    m.get(key).push(p);
  }
  const anzahlVon = (liste) => liste.reduce((s, p) => s + (+p.anzahl || 1), 0);
  return [...m.entries()].map(([key, liste]) => {
    const u = nach === "person" ? null : (PRUEF_URSACHE[key] || null);
    const verantwortlich = [...new Set(liste.flatMap((p) => (PRUEF_URSACHE[p.typ] || {}).verantwortlich || []))];
    return {
      key, satz: u ? u.satz : (nach === "person" ? null : key),
      anzahl: anzahlVon(liste),
      personen: [...new Set(liste.map((p) => p.name).filter(Boolean))],
      verantwortlich,
      ziel: gruppenZiel(liste),
      blockiert: liste.some((p) => blockiert(p.typ, p.schwere)),
      punkte: liste,
    };
  }).sort((a, b) => (b.blockiert - a.blockiert) || (b.anzahl - a.anzahl) || String(a.key).localeCompare(String(b.key)));
}

/**
 *  LA PHRASE DE TÊTE DU BEIFAHRER (§7.5.5) : « Der Monat ist ohne N Punkte
 *  nicht abschließbar » avec les points NOMMÉS — chaque point est une cause
 *  qui bloque, son compte à côté. Elle se raccourcit à mesure que les causes
 *  tombent ; vide, « Keine Auffälligkeiten ». Les causes qui ne bloquent pas
 *  restent dans la liste, pas dans la phrase de tête.
 */
export function beifahrerKopf(punkte = [], abschluss = null) {
  const blockierend = pruefGruppen((punkte || []).filter((p) => blockiert(p.typ, p.schwere)), "ursache");
  const geschlossen = abschlussAngabe(abschluss);   // R35 W2′ : un mois DÉJÀ clos (même erzwungen) dit sa clôture ; ses points ne sont plus qu'une info
  if (geschlossen) return { abschliessbar: false, geschlossen, punkte: blockierend.map((g) => ({ typ: g.key, satz: g.satz, anzahl: g.anzahl, ziel: g.ziel })) };
  if (!blockierend.length) return { abschliessbar: true, punkte: [] };
  return { abschliessbar: false,
    punkte: blockierend.map((g) => ({ typ: g.key, satz: g.satz, anzahl: g.anzahl, ziel: g.ziel })) };
}

/**
 *  28.10.2026 · R35 W2′ — LA CLÔTURE SE DIT. Écran-Retest : octobre, clos
 *  (erzwungen, 08.10), s'affichait « nicht abschließbar (15) » sans nommer la
 *  clôture. `{ am, von, erzwungen, satz }` d'un mois clos, sinon `null`.
 */
export function abschlussAngabe(ab) {
  if (!ab || ab.status !== "geschlossen") return null;
  const t = berlinTag(ab.geschlossenAm);
  const am = t ? t.split("-").reverse().join(".") : "";
  const von = clean(ab.geschlossenVon);
  return { am, von, erzwungen: !!ab.erzwungen,
    satz: `Monat geschlossen${am ? ` am ${am}` : ""}${von ? ` von ${von}` : ""}${ab.erzwungen ? " (erzwungen)" : ""}` };
}

/**
 *  LA MÉMOIRE (§7.5.6) : les causes qui REVIENNENT chez une même personne sur
 *  les trois derniers mois. `monate` = [{ monat, anomalien }] du plus récent au
 *  plus ancien, ou `null` quand l'écran ne les a pas : « nicht gemessen ».
 *  Une cause revient quand elle touche la personne dans au moins deux des
 *  mois lus — c'est un fait compté, pas une tendance devinée.
 */
export function pruefGedaechtnis(monate = null) {
  if (!Array.isArray(monate)) return { gemessen: false, wiederholt: [] };
  const drei = monate.filter((m) => m && Array.isArray(m.anomalien)).slice(0, 3);
  const je = new Map(), nummern = new Map(); for (const m of drei) for (const a of m.anomalien) if (a && a.maId) { const n = clean(a.name); nummern.set(n, (nummern.get(n) || new Set()).add(a.maId)); }   // MA-2 24.12 : zwei Personen mit gleichem Namen — einmal hier, einmal dort ist keine Wiederholung
  for (const m of drei) {
    const gesehen = new Set();
    for (const a of m.anomalien) {
      if (!a) continue;
      const nr = a.maId && (nummern.get(clean(a.name)) || new Set()).size > 1 ? a.maId : "", k = `${clean(a.name)}\u0000${a.typ}\u0000${nr}`;
      if (gesehen.has(k)) continue;
      gesehen.add(k);
      const e = je.get(k) || { name: clean(a.name), typ: a.typ, ...(nr ? { maId: nr } : {}), monate: [] };
      e.monate.push(clean(m.monat));
      je.set(k, e);
    }
  }
  const wiederholt = [...je.values()].filter((e) => e.monate.length >= 2)
    .map((e) => ({ ...e, satz: (PRUEF_URSACHE[e.typ] || {}).satz || e.typ, gelesen: drei.length }))
    .sort((a, b) => b.monate.length - a.monate.length || a.name.localeCompare(b.name));
  return { gemessen: true, monateGelesen: drei.length, wiederholt };
}

// ============================================================
//  M9 · lot L4 (30.11.2026) — LA RÈGLE ⑦ NE RÉCLAME QUE LE VORSCHUSS QUE LA PORTE LAISSE COUPER.
//  `vorschussAbziehen` (antraege/repository.js) refuse de couper un Vorschuss avant son échéance
//  (`vorschussAbzugFehler` ③ « fällig erst im Lohn … ») et deux fois dans le même mois (②). La règle ⑦
//  comptait pourtant TOUT Vorschuss « genehmigt » : un Vorschuss accordé le 20.11 (dû au Lohn 2026-12)
//  levait en novembre une anomalie « hoch », donc un Lohn-Blocker, donc un mois « nicht bereit », et
//  menait la Lohnbuchhaltung vers un Abzug que la porte refuse. Sous l'interrupteur (AUS par défaut :
//  rien ne change), ⑦ et la simulation lisent la MÊME autorité que la porte. Sans mois de paie, ou un
//  objet qui n'est pas un Vorschuss : comme avant. Aucun montant de paie ne bouge (banc l4-paie-unveraendert).
//  Fiche : docs/schalter/lohn-pruef-vorschuss-faellig.md
// ============================================================
/** M9 L4 (30.11) — le JOUR DE BERLIN d'une Schicht (`e.date` : la Date que `dayDate` construit, ou un texte).
 *  Un jour seul (« 2026-11-17 ») reste ce jour ; un instant sans fuseau se lit en UTC ; illisible : "".
 *  Sur un appareil réglé sur Berlin, la Date de `dayDate` rend le même jour qu'hier (`isoDay`) : rien ne change. */
export function schichtTag(x) {
  if (x instanceof Date || typeof x === "number") return berlinTag(x instanceof Date ? x : new Date(x)) || "";
  const s = String(x || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s) && !/(Z|[+-]\d{2}(:?\d{2})?)$/i.test(s)) return berlinTag(s + "Z") || "";
  return berlinTag(s) || "";
}

export const PRUEF_VORSCHUSS_FAELLIG_SCHALTER = "lohn:pruef_vorschuss_faellig";
export function vorschussImLohnMonat(v, monat) {
  if (!paSchalter(PRUEF_VORSCHUSS_FAELLIG_SCHALTER)) return true;
  const m = String(monat || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(m) || !v || v.typ !== "vorschuss") return true;
  const faellig = v.abzugFaellig || abzugFaelligkeit(v.entschiedenAm || v.updatedAt || v.createdAt);
  const schon = vorschussAbzuegeVon(v).map((z) => ({ antragId: v.id, monat: z.monat || "", betrag: +z.betrag || 0 }));
  return vorschussAbzugFehler({ antrag: { ...v, abzugFaellig: faellig }, monat: m, schonAbgezogen: schon }) === null;
}
