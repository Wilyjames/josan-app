// ============================================================
//  P-INNEN-QUELLEN · 20.12.2026 — HOTFIX PROD : les sources des intérieurs, branchées par une clé PROPRE
//  (clé fix:planspiel_innen_quellen_1220, AUS par défaut ; fiche docs/schalter/fix-planspiel-innen-quellen-1220.md).
//  Ordre n°86 / n°87 (capture du Chef 06:19, Stadt › Kraftstoff : 0 objet, beaucoup de « nicht gelesen »).
//  CAUSE (relevé du code de la prod fde5da020d, docs/plan-1217/compte3/P-INNEN-QUELLEN-CAUSE.md) :
//   1. les captures du 18.12 (captures/innen/*-390.png) sont faites sur des DONNÉES DE BANC (lesen/innen/ansicht/__tests__/bankdaten.js,
//      scripts/planspiel-1218/ansicht-captures.mjs) : le lecteur reçoit ses sources à la main, l'hôte n'y est pas ;
//   2. dans l'app, la SEULE porte des lectures d'un intérieur est planspiel:innen_quellen_1218 (host/innenQuellenJe.js) : clé AUS ou
//      absente de la carte → l'hôte ne passe que innenQuellen (carte, Stammdaten, Wochenplan) et leitstand/fahrzeuge restent
//      « nicht gelesen » (son état en prod est reconstruit par des ordres, jamais mesuré : PLANSPIEL-PROD-1220 § 0) ;
//   3. même lue, state:fuelreq tombée (sGet ne jette pas) rend un Leitstand VIDE pris pour vrai : 0 objet, sans « nicht gelesen ».
//  CE MODULE = LE POINT D'ACCROCHE `JE_QUELLEN_1220` : domaine → { nom de la source du lecteur → ({ rechte }) => la lecture de l'écran }.
//  Clé AN (ET planspiel:innen_quellen_1218 AN : sa porte reste la seule, son banc ① le garde), innenQuellenJe l'ajoute au plan du
//  domaine et remplace l'entrée du même nom. Les fenêtres P-INNEN-QUELLEN-A et -B ajoutent leurs domaines ICI, une entrée par source.
//  RÈGLES de chaque entrée : une lecture EXISTANTE de l'app (dépôt nurLesen / sGet), jamais d'écriture, jamais la paie
//  (src/modules/lohn** jamais importé ; les champs de paie d'un modèle sont retirés AVANT le lecteur), jamais Projekte ;
//  lecture tombée, refusée ou illisible → null → « <source>: nicht gelesen » (jamais 0, jamais inventé).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const QUELLEN_1220_SCHALTER = "fix:planspiel_innen_quellen_1220";   // littérale : scripts/messung-schalter-manifest.mjs la lit

export function quellen1220An(an = schalterAn) {
  try { return an(QUELLEN_1220_SCHALTER) === true; } catch { return false; }
}

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** Le Leitstand de Kraftstoff SANS la paie : seulement ce que lesen/innen/kraftstoff.js lit. null si ce n'est pas un modèle. */
export function leitstandAuszug(L) {
  if (!istObj(L) || !Array.isArray(L.anfragen)) return null;
  const l = (v) => (Array.isArray(v) ? v : []);
  return { anfragen: L.anfragen, rueckzahlungen: l(L.rueckzahlungen), belegverluste: l(L.belegverluste), tankbelegPapierkorb: l(L.tankbelegPapierkorb) };
}

/** Une lecture d'une clé du magasin : null si la lecture de `key` est tombée (lib/leseFehler.js, la même règle que l'écran). */
async function ohneLeseFehler(key, wert) {
  try { const m = await import("../../../lib/leseFehler.js"); return m.leseFehlerFuer(key) ? null : wert; } catch { return null; }
}


/** QM (P-INNEN-QUELLEN-B) : les fiches de nichtkonformitaetenRepository.liste() sous la forme que lit lesen/innen/qm.js — LISTE BLANCHE :
 *  { id, herkunft (l'art, un mot), ziel: { art, id (seulement pour une Baustelle) }, erfasstAm, status: nkStatus(n), bewertung: { schwere }, massnahmen: [{ frist }] }.
 *  JAMAIS repris : titel, text, beschreibung, verantwortlich, erklaerungen, ergaenzungen, ursache, sofortmassnahme, la personne visée.
 *  `statusVon` = nkStatus (lib/audit/nichtkonformitaeten.js). null si ce n'est pas une liste. */
export function nkAuszug(liste, statusVon) {
  if (!Array.isArray(liste) || typeof statusVon !== "function") return null;
  const t = (v) => (v == null ? "" : String(v).trim());
  return liste.filter((n) => istObj(n) && t(n.id)).map((n) => {
    const z = istObj(n.ziel) ? n.ziel : {};
    const art = t(z.art);
    return {
      id: t(n.id), herkunft: istObj(n.herkunft) ? t(n.herkunft.art) : t(n.herkunft),
      ziel: { art, id: art === "baustelle" ? t(z.id) : "" },
      erfasstAm: t(n.erfasstAm) || null, status: statusVon(n),
      bewertung: istObj(n.bewertung) ? { schwere: t(n.bewertung.schwere) } : null,
      massnahmen: (Array.isArray(n.massnahmen) ? n.massnahmen : []).filter((m) => istObj(m) && !m.zurueckgezogenAm).map((m) => ({ frist: t(m.frist).slice(0, 10) || null })),
    };
  });
}

/** LE POINT D'ACCROCHE. Clé AUS : jamais consulté. */
export const JE_QUELLEN_1220 = Object.freeze({
  kraftstoff: Object.freeze({
    // = kraftstoffRepository.leitstand() (useLeitstand de l'écran Leitstand), sans lohnabzuege, konten, bewegungen ni chats
    leitstand: async () => {
      const m = await import("../../kraftstoff/repository.js");
      const L = await m.kraftstoffRepository.leitstand();
      return ohneLeseFehler(m.FUELREQ_KEY, leitstandAuszug(L));
    },
    // = kraftstoffRepository.fahrzeuge() (useFahrzeuge) : [{ id, kennzeichen, typ, status, … }]
    fahrzeuge: async () => {
      const m = await import("../../kraftstoff/repository.js");
      const f = await m.kraftstoffRepository.fahrzeuge();
      return Array.isArray(f) ? f : null;
    },
  }),
  qm: Object.freeze({
    // = nichtkonformitaetenRepository.liste() (l'écran QM), état calculé par nkStatus ; remplace l'entrée brute de JE_DOMAENE.qm. Lecture tombée de state:nichtkonformitaeten → null
    nichtkonformitaeten: async () => {
      const m = await import("../../../lib/audit/nichtkonformitaeten.js");
      const l = await m.nichtkonformitaetenRepository.liste();
      return ohneLeseFehler(m.NK_KEY, nkAuszug(l, m.nkStatus));
    },
  }),
});
