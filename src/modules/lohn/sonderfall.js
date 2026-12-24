// ============================================================
//  22.10.2026 · ORDRE DE PROPRIETAIRE (15 h 05, chantier Istzeiten) — LE RÉGLAGE
//  MANUEL DES SONDERFAELLE DU PLANCHER DE 8 H.
//
//  Ses mots : « on doit avoir un reglage manuel pour manuellement parametrer
//  les sonderfall ». Un jour marqué ici ÉCHAPPE au plancher (la journée se
//  paie au réel) — c'est un geste d'ARGENT, donc il est MOTIVÉ (le grund est
//  obligatoire, comme un refus de Schicht ou une Ablehnung d'Antrag), TRACÉ
//  (Verlauf, domaine lohn) et VISIBLE (l'homme dont la journée est touchée
//  reçoit la cloche ; l'écran Lohn lit la carte à côté de la ligne qu'elle
//  touche).
//
//  LE MAGASIN : `state:lohnsonderfall`, une carte
//  `{ "<namensSchluessel>|<jour ISO>": { grund, akteur, ts } }` — la clé est
//  fabriquée par `lohnSonderfallKey` (logic.js), une seule autorité (n°321).
//  Les LECTEURS (berechneLohnMonat, maVerlauf, nachweisMonat) la reçoivent en
//  argument ou par le drapeau de module (`setLohnSonderfaelle`), que CHAQUE
//  écriture d'ici rafraîchit — le même motif que `setPausenregel`.
//
//  LA PORTE : même gabarit que `bueroRepository` — `seriellesRepository`,
//  garde `torWache("lohn")` (le Bereich EXISTANT de la paie : aucun droit
//  nouveau, aucune seconde liste), lectures dehors.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js"; import { monatSatz } from "../../lib/monatUngelesen1224.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis, verlaufAkteur } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";
import { berlinDatum } from "../../lib/dates.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { notificationsRepository } from "../notifications/repository.js";
import { MINDEST_PFLICHT_AB } from "../../lib/lohn.js";
import { setLohnSonderfaelle, lohnSonderfallKey } from "./logic.js"; import { lohnSonderfallNameSchreiben } from "./lohnGruppeMaId.js";   // M3.w13b/w13c · lohn:gruppe_maid_1122
import { tt } from "../../i18n.js";

export const LOHN_SONDERFALL_KEY = "state:lohnsonderfall";

/** Les refus, en toutes lettres — un refus sans motif n'est pas exploitable. */
export const SONDERFALL_GRUND_FEHLT = "Ein Sonderfall braucht einen Grund";
export const SONDERFALL_TAG_FEHLT = "Ein Sonderfall braucht Mitarbeiter und Tag";

const tagVon = (datum) => {
  const t = String(datum || "").slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : "";
};

const akteurVon = (akteur) => clean(akteur)
  || clean((verlaufAkteur() || {}).name) || "Lohnbüro";

/** La carte, relue et poussée au drapeau de module — les calculs qui n'ont
 *  pas la carte en main (App.jsx, Nachweis) lisent alors la même vérité. */
async function karteLesen() {
  const k = await sGet(LOHN_SONDERFALL_KEY, {});
  const karte = k && typeof k === "object" && !Array.isArray(k) ? k : {};
  setLohnSonderfaelle(karte);
  return karte;
}

const monatZu = async (monat) => {
  if (!clean(monat)) return null;
  const zu = await abschlussRepository.istGeschlossen(clean(monat));
  return zu
    ? monatSatz(`${tt("Der Monat")} ${clean(monat)} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`)
    : null;
};

const _roh = {
  /** Lecture nue (et rafraîchissement du drapeau). */
  async alle() { return karteLesen(); },

  /** Marquer une journée Sonderfall : elle échappe au plancher de 8 h.
   *  Le grund est OBLIGATOIRE ; un mois clos refuse (c'est de l'argent).
   *  `maId` (facultatif) adresse la cloche au Mitarbeiter touché. */
  async setzen({ name, maId = null, datum, grund, akteur } = {}) {
    const tag = tagVon(datum);
    if (!clean(name) || !tag) throw new Error(SONDERFALL_TAG_FEHLT);
    if (!clean(grund)) throw new Error(SONDERFALL_GRUND_FEHLT);
    const mz = await monatZu(tag.slice(0, 7));
    if (mz) throw new Error(mz);
    const karte = await karteLesen();
    const key = lohnSonderfallKey(await lohnSonderfallNameSchreiben({ name, maId, alt: false, sdLesen: async () => (await import("../../lib/lohnsaetze.js")).stammdatenLesen() }), tag);   // M3.w13b : AUS = `name` (aucune lecture) ; AN et nom partagé, « #<maId> »
    const alt = karte[key] || null;
    const eintrag = { grund: clean(grund), akteur: akteurVon(akteur), ts: new Date().toISOString() };
    const neu = { ...karte, [key]: eintrag };
    await sSet(LOHN_SONDERFALL_KEY, neu);
    setLohnSonderfaelle(neu);
    try {
      await logEreignis({ domaene: "lohn", aktion: "lohn_sonderfall_gesetzt",
        akteur: eintrag.akteur, ref: { name: clean(name), tag },
        vorher: alt ? alt.grund : null, nachher: eintrag.grund,
        // 25.10.2026 · LOT GATE-SWEEP-0 (D2) — LE MOTIF OBLIGATOIRE ENTRE DANS
        // LA COLONNE DU MOTIF. Même constat qu'à `azk.js` : un geste d'ARGENT
        // qui REFUSE d'agir sans motif (`SONDERFALL_GRUND_FEHLT`, poser comme
        // lever) laissait vide la colonne `grund` de l'entrée, celle que le
        // Verlauf rend en ligne dédiée et que le CSV sort sous « Grund ».
        grund: eintrag.grund,
        details: { tag, grund: eintrag.grund, mindestAb: MINDEST_PFLICHT_AB } });
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    // L'homme dont la paie du jour change l'apprend par la cloche, pas par la
    // fiche — même règle que le Büro corrigé (rien en silence).
    if (maId) {
      try {
        await notificationsRepository.sende({ an: "ma:" + maId, typ: "lohn_sonderfall",
          prioritaet: "info", id: `lohn-sonderfall:${key}`,
          titel: tt("Sonderfall Lohn"),
          text: `${berlinDatum(tag)}: ${tt("Tag ohne 8-Stunden-Aufstockung (Sonderfall)")} — ${eintrag.grund}`,
          ziel: { tab: "stunden" } });
      } catch { /* la cloche ne défait pas une écriture déjà vraie */ }
    }
    return { key, tag, ...eintrag };
  },

  /** Lever la marque : la journée retourne sous le plancher. Motivé AUSSI —
   *  lever change la paie du jour autant que poser, et un geste d'argent sans
   *  grund n'est pas exploitable (relevé par la revue du train 2, 22.10 :
   *  la docstring promettait le motif, la porte ne l'exigeait pas — G1). */
  async aufheben({ name, maId = null, alt: altName = false, datum, grund = "", akteur } = {}) {   // w13c : `alt` lève l'ANCIENNE entrée « nom|jour » (AN, nom partagé)
    const tag = tagVon(datum);
    if (!clean(name) || !tag) throw new Error(SONDERFALL_TAG_FEHLT);
    if (!clean(grund)) throw new Error(SONDERFALL_GRUND_FEHLT);
    const mz = await monatZu(tag.slice(0, 7));
    if (mz) throw new Error(mz);
    const karte = await karteLesen();
    const key = lohnSonderfallKey(await lohnSonderfallNameSchreiben({ name, maId, alt: altName, sdLesen: async () => (await import("../../lib/lohnsaetze.js")).stammdatenLesen() }), tag);   // M3.w13b : AUS = `name` (aucune lecture) ; AN et nom partagé, « #<maId> »
    const alt = karte[key] || null;
    if (!alt) return null; // rien à lever — pas d'acte vide au journal
    const neu = { ...karte };
    delete neu[key];
    await sSet(LOHN_SONDERFALL_KEY, neu);
    setLohnSonderfaelle(neu);
    try {
      await logEreignis({ domaene: "lohn", aktion: "lohn_sonderfall_aufgehoben",
        akteur: akteurVon(akteur), ref: { name: clean(name), tag },
        vorher: alt.grund, nachher: clean(grund) || null,
        grund: clean(grund) || null,
        details: { tag } });
    } catch { /* la trace ne défait pas une écriture déjà vraie */ }
    if (maId) try {   // 24.12 : posée, la marque sonnait ; levée, elle change la paie du jour autant
      await notificationsRepository.sende({ an: "ma:" + maId, typ: "lohn_sonderfall",
        prioritaet: "info", id: `lohn-sonderfall-auf:${key}:${Date.now()}`, titel: tt("Sonderfall Lohn"),
        text: `${berlinDatum(tag)}: ${tt("Sonderfall aufgehoben, der Tag wird wieder normal berechnet")} — ${clean(grund)}`,
        ziel: { tab: "stunden" } });
    } catch { /* la cloche ne défait pas une écriture déjà vraie */ }
    return { key, tag, vorher: alt };
  },
};

// Écritures SÉRIALISÉES, garde à la porte : le domaine s'écrit EN CLAIR —
// le Gate Sweep ne reconnaît la garde que par son littéral.
export const sonderfallRepository = seriellesRepository(LOHN_SONDERFALL_KEY, _roh, {
  nurLesen: ["alle"],
  wache: torWache("lohn"),
});
