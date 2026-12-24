// ============================================================
//  LE RÉGLAGE MANUEL DE L'AZK — LA PORTE DU LOHNMANAGER.
//  22.10.2026 · ordre de Proprietaire (23 h, ses mots) : « le lohnmanager peut
//  pouvoir einstellen le Azk manuellement ». Répartition du coordinateur
//  cloud (23 h 20) : une LIGNE DE CORRECTION motivée, visible, journalisée
//  au Verlauf, JAMAIS d'effacement de l'historique ; le solde du compte de
//  temps = Istzeiten + corrections.
//
//  LE MAGASIN : `state:azkkorrektur`, une LISTE append-only de lignes
//  `{ id, maId, name, bereich, monat, stunden, grund, akteur, ts,
//     zurueckgenommen }`. Une reprise ne retire RIEN : elle marque la ligne
//  (`zurueckgenommen = { grund, akteur, ts }`), et la ligne marquée cesse de
//  compter au solde tout en restant lisible — même doctrine que les
//  `korrekturen` du Zeitbefund (garde n°158, append-only).
//
//  OÙ LA LIGNE COMPTE : `nachweisMonat` (nachweis.js) plie les lignes du
//  mois dans l'AZK (`azk.korrektur`, `neu = vormonat + aufbau − abbau +
//  korrektur`) ; la chaîne (`azkVormonatAuto`) et le journal
//  (`azkJournalFuer`) lisent le MÊME pli — panneau, journal, PDF et mois
//  suivant ne peuvent pas diverger. Ce fichier ne calcule PAS le solde : il
//  garde la porte et rend les lignes.
//
//  LA PORTE (la leçon de `sonderfall.aufheben`, prise AVANT la porte) :
//  grund OBLIGATOIRE dans les DEUX sens, garde `torWache("lohn")` (le
//  Bereich EXISTANT de la paie — le droit du Lohnmanager est ici le mot de
//  Proprietaire, aucune seconde liste), mois clos refusé, Verlauf et cloche à
//  chaque écriture.
// ============================================================
import { seriellesRepository, sGet, sSet } from "../../lib/storage.js"; import { monatSatz } from "../../lib/monatUngelesen1224.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis, verlaufAkteur } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";
import { tt } from "../../i18n.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { notificationsRepository } from "../notifications/repository.js";

export const AZK_KORREKTUR_KEY = "state:azkkorrektur";

/** Les refus, en toutes lettres — un refus sans motif n'est pas exploitable. */
export const AZK_GRUND_FEHLT = "Eine AZK-Korrektur braucht einen Grund";
export const AZK_ZIEL_FEHLT = "Eine AZK-Korrektur braucht Mitarbeiter und Monat";
export const AZK_STUNDEN_FEHLT = "Eine AZK-Korrektur braucht Stunden (nicht 0)";
export const AZK_STUNDEN_MASSLOS = "Mehr als 744 h in einem Monat gibt es nicht";
export const AZK_SCHON_ZURUECK = "Diese Korrektur ist bereits zurückgenommen";
export const AZK_NICHT_GEFUNDEN = "Korrektur nicht gefunden";

const monatVon = (m) => {
  const t = String(m || "").slice(0, 7);
  return /^\d{4}-\d{2}$/.test(t) ? t : "";
};
/** Le compte du bureau et celui du chantier sont DEUX comptes (n°143) :
 *  chaque ligne nomme le sien, « baustelle » quand l'appelant se tait. */
const bereichVon = (b) => (clean(b) === "buero" ? "buero" : "baustelle");
const akteurVon = (akteur) => clean(akteur)
  || clean((verlaufAkteur() || {}).name) || "Lohnbüro";
/** Le compte-temps se tient au centième d'heure, comme `azkMonat` (n°230). */
const h2 = (x) => Math.round((+x || 0) * 100) / 100;

const liste = async () => {
  const roh = await sGet(AZK_KORREKTUR_KEY, []);
  return Array.isArray(roh) ? roh : [];
};

const monatZu = async (monat) => {
  const zu = await abschlussRepository.istGeschlossen(monat);
  return zu
    ? monatSatz(`${tt("Der Monat")} ${monat} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`)
    : null;
};

/** Les heures de la ligne, pour le Verlauf et la cloche — virgule allemande,
 *  signe toujours écrit : un mouvement de compte ne se lit pas sans sens. */
const hText = (st) => `${st > 0 ? "+" : "−"}${Math.abs(h2(st)).toLocaleString("de-DE")} h`;

const _roh = {
  /** Lecture nue : TOUTES les lignes, reprises comprises — l'historique. */
  async alle() { return liste(); },

  /** Poser une ligne de correction du compte de temps. Le grund est
   *  OBLIGATOIRE, le mois clos refuse, l'historique ne bouge pas :
   *  on AJOUTE, on n'écrase rien. */
  async korrigieren({ maId, name = "", monat, bereich, stunden, grund, akteur } = {}) {
    const m = monatVon(monat);
    if (!clean(maId) || !m) throw new Error(AZK_ZIEL_FEHLT);
    if (!clean(grund)) throw new Error(AZK_GRUND_FEHLT);
    const st = h2(stunden);
    if (!Number.isFinite(st) || st === 0) throw new Error(AZK_STUNDEN_FEHLT);
    if (Math.abs(st) > 744) throw new Error(AZK_STUNDEN_MASSLOS);
    const mz = await monatZu(m);
    if (mz) throw new Error(mz);
    const alle = await liste();
    const eintrag = {
      id: `azk-${m}-${clean(maId)}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      maId: clean(maId), name: clean(name), bereich: bereichVon(bereich),
      monat: m, stunden: st, grund: clean(grund), akteur: akteurVon(akteur),
      ts: new Date().toISOString(), zurueckgenommen: null,
    };
    // La garde de contenu du train 4 (didem-19, forme tranchée par Proprietaire
    // pour buero le 14-16.10) : un rejeu SANS clef — double clic, F5 pendant
    // l'envoi — ne pose pas deux lignes. L'égalité de contenu ENTIÈRE dans la
    // minute, reprises écartées ; deux corrections voulues du même contenu à
    // plus d'une minute d'écart restent deux lignes du compte.
    const jetztMs = Date.parse(eintrag.ts);
    const gleicherInhalt = Number.isFinite(jetztMs) && alle.find((x) => {
      if (!x || x.zurueckgenommen) return false;
      const dann = Date.parse(x.ts);
      if (!Number.isFinite(dann) || Math.abs(jetztMs - dann) > 60000) return false;
      return String(x.maId) === eintrag.maId && x.monat === m
        && bereichVon(x.bereich) === eintrag.bereich && h2(x.stunden) === st
        && x.grund === eintrag.grund && x.akteur === eintrag.akteur;
    });
    if (gleicherInhalt) return { ...gleicherInhalt, wiederholung: true };
    await sSet(AZK_KORREKTUR_KEY, [...alle, eintrag]);
    try {
      await logEreignis({ domaene: "lohn", aktion: "azk_korrektur_gesetzt",
        akteur: eintrag.akteur, ref: { maId: eintrag.maId, monat: m },
        vorher: null, nachher: `${hText(st)} — ${eintrag.grund}`,
        // 25.10.2026 · LOT GATE-SWEEP-0 (D2) — LE MOTIF OBLIGATOIRE ENTRE DANS
        // LA COLONNE DU MOTIF. Il était rangé dans `details.grund` et dans
        // `nachher` ; la colonne `grund` de l'entrée — celle que `logEreignis`
        // tient (`...(grund ? { grund } : {})`), que le Verlauf rend en ligne
        // dédiée (`💬`, VerlaufView.jsx:574) et que l'export CSV sort sous
        // « Grund » (csv.js:38) — restait VIDE, pour les deux gestes où le
        // motif est précisément exigé (`AZK_GRUND_FEHLT`, les deux sens).
        // Mesuré : 178 des 430 appels de `logEreignis` nomment cette colonne.
        // Rien d'autre ne bouge ici — ni `nachher`, ni `details`, ni une garde.
        grund: eintrag.grund,
        details: { monat: m, bereich: eintrag.bereich, stunden: st, grund: eintrag.grund } });
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    // L'homme dont le compte-temps bouge l'apprend par la cloche (rien en
    // silence) — même règle que le Sonderfall et le Büro corrigé.
    try {
      await notificationsRepository.sende({ an: "ma:" + eintrag.maId, typ: "azk_korrektur",
        prioritaet: "info", id: `azk-korrektur:${eintrag.id}`,
        titel: tt("AZK-Korrektur"),
        text: `${m}: ${tt("Arbeitszeitkonto von Hand angepasst")} ${hText(st)} — ${eintrag.grund}`,
        ziel: { tab: "stunden" } });
    } catch { /* la cloche ne défait pas une écriture déjà vraie */ }
    return eintrag;
  },

  /** Reprendre une ligne : elle est MARQUÉE, jamais retirée — l'historique
   *  reste entier, le solde cesse de la compter. Motivé aussi. */
  async zuruecknehmen({ id, grund, akteur } = {}) {
    if (!clean(grund)) throw new Error(AZK_GRUND_FEHLT);
    const alle = await liste();
    const alt = alle.find((e) => e && e.id === id);
    if (!alt) throw new Error(AZK_NICHT_GEFUNDEN);
    if (alt.zurueckgenommen) throw new Error(AZK_SCHON_ZURUECK);
    const mz = await monatZu(alt.monat);
    if (mz) throw new Error(mz);
    const marke = { grund: clean(grund), akteur: akteurVon(akteur), ts: new Date().toISOString() };
    const neu = alle.map((e) => (e && e.id === id ? { ...e, zurueckgenommen: marke } : e));
    await sSet(AZK_KORREKTUR_KEY, neu);
    try {
      await logEreignis({ domaene: "lohn", aktion: "azk_korrektur_zurueckgenommen",
        akteur: marke.akteur, ref: { maId: alt.maId, monat: alt.monat },
        vorher: `${hText(alt.stunden)} — ${alt.grund}`, nachher: marke.grund,
        grund: marke.grund,
        details: { monat: alt.monat, bereich: alt.bereich, stunden: alt.stunden, grund: marke.grund } });
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    try {
      await notificationsRepository.sende({ an: "ma:" + alt.maId, typ: "azk_korrektur",
        prioritaet: "info", id: `azk-korrektur:${alt.id}`,
        titel: tt("AZK-Korrektur"),
        text: `${alt.monat}: ${tt("AZK-Korrektur zurückgenommen")} (${hText(alt.stunden)}) — ${marke.grund}`,
        ziel: { tab: "stunden" } });
    } catch { /* la cloche ne défait pas une écriture déjà vraie */ }
    return { id: alt.id, monat: alt.monat, zurueckgenommen: marke };
  },
};

// Écritures SÉRIALISÉES, garde à la porte : le domaine s'écrit EN CLAIR —
// le Gate Sweep ne reconnaît la garde que par son littéral.
export const azkKorrekturRepository = seriellesRepository(AZK_KORREKTUR_KEY, _roh, {
  nurLesen: ["alle"],
  wache: torWache("lohn"),
});

/** Les lignes d'UN compte (homme + domaine), reprises comprises — c'est le
 *  LECTEUR qui écarte les reprises (nachweis.js), pour que le journal puisse
 *  montrer l'histoire entière. Filtre par `maId`, jamais par le nom : une
 *  espace finale a déjà vidé onze semaines de Verlauf (n°321). */
export function azkKorrekturenFuer(alle, { maId, bereich } = {}) {
  const b = bereichVon(bereich);
  return (Array.isArray(alle) ? alle : [])
    .filter((e) => e && String(e.maId) === String(maId) && bereichVon(e.bereich) === b);
}
