// ============================================================
//  PLANSPIEL · LES REMPLAÇANTS DES MODELLE V1 ORPHELINS (compte 2, 22.12.2026, fenêtre C2-PS-KONZEPT-T5, mission 4 de COORD2 :
//  « les 13 Modelle v1 sans remplaçant : pour chacun, l'Ablauf remplaçant, sources lues ou « nicht gelesen », rien d'inventé,
//  pour que ses faits aillent au bout »). Clé planspiel:t5_ersatz_nachtrag_1222, livrée AUS ; fiche docs/schalter/
//  planspiel-t5-ersatz-nachtrag-1222.md. Agit SUR planspiel:t5_ablaeufe_spiel_1222 (sans elle : rien à compléter, rien posé).
//  Trou (relevé de la mission 3) : le catalogue 1217 juge 13 Modelle v1 « veraltet » sans remplaçant (aucun geste dans l'app) ;
//  leurs 19 faits du Netz (S11, S43–S49, …) s'arrêtent à « Der Zwilling erkennt es ».
//  AN : `spielAblaeufe()` reçoit en plus, pour chacun (host/spielNachtrag1222.gen.json, fin financière
//  comprise : rechnung_verfolgung, storno_ausgangsrechnung) : l'Ablauf « T5N.<id> » — les pas du Modell v1 tels que la ville les a lus (Funktion, profil, titre, Frist en
//  Werktage), le nom de la fiche, geste de l'app « nicht gelesen » — et l'alias sous l'id v1 (les faits visent l'id v1).
//  `spielAblauf(id)` dit le nom et, pour l'alias, le remplacé. Rien n'est lu au serveur, rien écrit. AUS : l'objet tel quel.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import NACHTRAG from "./spielNachtrag1222.gen.json";

export const NACHTRAG_SCHALTER = "planspiel:t5_ersatz_nachtrag_1222";
/** `an` : la porte des bancs (sinon la carte des clés). Toute erreur : AUS. */
export const nachtragAn = (an = schalterAn) => { try { return an(NACHTRAG_SCHALTER) === true; } catch { return false; } };
const liste = (x) => (Array.isArray(x) ? x : []);

/** Pur : le Nachtrag → les Abläufe du lecteur (« T5N.<id> ») et leurs alias sous l'id v1. */
export function nachtragListe(n = NACHTRAG) {
  const A = liste(n && n.ablaeufe).filter((a) => a && a.id && a.ersetzt && liste(a.schritte).length).map((a) => ({
    id: a.id, name: String(a.name || a.ersetzt), nachtrag: true, katalog1217: true, ersetzt: a.ersetzt,
    schritte: a.schritte.map((s, i) => ({ nr: Number.isInteger(s.nr) ? s.nr : i + 1, f: s.f ?? null, p: s.p ?? null, ps: liste(s.ps), titel: s.titel ?? null, frist: Number.isFinite(s.frist) ? s.frist : null, teile: s.teile ?? null })),
  }));
  return [...A, ...A.map((a) => ({ ...a, id: a.ersetzt, ersetztDurch: a.id }))];
}

/** Pur : { name, texte } d'un Ablauf du Nachtrag (null : pas du Nachtrag). */
export function nachtragInfo(l, id) {
  const a = liste(l).find((x) => x.id === id);
  if (!a) return null;
  return { name: a.ersetztDurch ? `${a.name} (ersetzt „${String(id).replace(/_/g, " ")}“)` : a.name, texte: a.schritte.map((s) => s.titel || "") };
}

/** Complète `spielAblaeufe` / `spielAblauf` (posés par spielAnlegen), clé AN seulement ; un id déjà joué n'est jamais doublé. */
export function nachtragAnlegen(app, { an = nachtragAn, nachtrag = NACHTRAG } = {}) {
  if (!app || typeof app !== "object" || typeof app.spielAblaeufe !== "function" || app.spielAblaeufe.nachtrag || !an()) return app;
  const basis = app.spielAblaeufe, info0 = app.spielAblauf;
  let L = null, fuer = null;
  const alle = () => { const b = liste(basis()); if (L && fuer === b) return L; const da = new Set(b.map((a) => a.id)); fuer = b; L = [...b, ...nachtragListe(nachtrag).filter((a) => !da.has(a.id))]; return L; };
  const spiel = () => alle();
  Object.defineProperty(spiel, "nachtrag", { value: true });
  Object.defineProperty(app, "spielAblaeufe", { enumerable: false, configurable: true, value: spiel });
  Object.defineProperty(app, "spielAblauf", { enumerable: false, configurable: true,
    value: (id) => { const r = typeof info0 === "function" ? info0(id) : null; return r || nachtragInfo(alle(), id); } });
  return app;
}
