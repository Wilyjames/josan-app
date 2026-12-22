// ============================================================
//  V2 · LAGE · auftragArt1222.js (C2-PS-KONZEPT-ENTSCHEIDUNG-2, mission 2, 22.12.2026) — LA RÉPONSE 1 « Was müssen wir
//  zusichern? » LIT ENFIN L'ART DES AUFTRAGS (concept ch. 2 Q1 : commande ferme, enveloppe contractuelle, besoin demandé,
//  hypothèse commerciale). Source : la RPC public.konzept_auftrag_je_baustelle() (migration 20261222130000), une ligne par
//  (Baustelle, projet) de state:projekte avec l'Art saisie dans l'écran Projekte (table projekt_auftrag).
//  Clé planspiel:konzept_auftrag_daten_1222, livrée AUS : `auftragArtAn` faux → l'appelant ne change rien (à l'octet).
//  Rien n'est deviné : Einsatz sans projet ou projet sans Art → « nicht hinterlegt » ; deux projets d'Art différente sur le
//  même chantier → « Projekt nicht eindeutig » ; RPC refusée ou absente → « nicht gelesen ». Aucune écriture.
//  Les mots des Arts sont ceux de modell/auftrag.js (AUFTRAGSART_TEXT).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { AUFTRAGSARTEN, AUFTRAGSART_TEXT } from "../../modell/auftrag.js";
import { appSupabase } from "../../kern/appTor.js";

export const AUFTRAG_ART_SCHALTER = "planspiel:konzept_auftrag_daten_1222";
export const AUFTRAG_RPC = "konzept_auftrag_je_baustelle";
export const auftragArtAn = (an = schalterAn) => { try { return an(AUFTRAG_ART_SCHALTER) === true; } catch { return false; } };

const txt = (v) => (v == null ? "" : String(v)).trim();
const norm = (v) => txt(v).toLowerCase();

/** Les lignes de la RPC → Map(chantier normalisé → Set des Arts, null compris pour « nicht hinterlegt »). */
export function jeBaustelle(zeilen) {
  const m = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    const b = norm(z && z.baustelle);
    if (!b) continue;
    const art = AUFTRAGSARTEN.includes(z.auftragsart) ? z.auftragsart : null;
    if (!m.has(b)) m.set(b, new Set());
    m.get(b).add(art);
  }
  return m;
}

/** L'Art d'un Einsatz : la clé d'Art, « leer » (pas de projet ou rien saisi) ou « mehrdeutig ». */
export function artFuerEinsatz(v, karte) {
  const s = karte && karte.get(norm(v && v.baustelle));
  if (!s || !s.size) return "leer";
  if (s.size > 1) return "mehrdeutig";
  const [a] = [...s];
  return a == null ? "leer" : a;
}

/** Les Einsätze uniques de la liste de la Lage (einsatzListe : gruppen[].eintraege). */
function einsaetze(liste) {
  const gesehen = new Set(), out = [];
  for (const g of liste && Array.isArray(liste.gruppen) ? liste.gruppen : []) {
    for (const v of Array.isArray(g && g.eintraege) ? g.eintraege : []) {
      const id = v && v.id != null ? String(v.id) : null;
      if (id && gesehen.has(id)) continue;
      if (id) gesehen.add(id);
      out.push(v);
    }
  }
  return out;
}

/**
 * Le texte « Art des Auftrags … » de la réponse 1.
 * @param liste    einsatzListe de la Lage
 * @param lesung   { gelesen: boolean, zeilen: [] } (null → nicht gelesen)
 */
export function artZeile(liste, lesung) {
  if (!lesung || lesung.gelesen !== true) return "Art des Auftrags: nicht gelesen";
  const karte = jeBaustelle(lesung.zeilen);
  const zahl = new Map();
  for (const v of einsaetze(liste)) { const a = artFuerEinsatz(v, karte); zahl.set(a, (zahl.get(a) || 0) + 1); }
  if (!zahl.size) return "Art des Auftrags: keine Einsätze";
  const teile = [];
  for (const a of AUFTRAGSARTEN) if (zahl.get(a)) teile.push(`${zahl.get(a)} ${AUFTRAGSART_TEXT[a]}`);
  if (zahl.get("mehrdeutig")) teile.push(`${zahl.get("mehrdeutig")} Projekt nicht eindeutig`);
  if (zahl.get("leer")) teile.push(`${zahl.get("leer")} nicht hinterlegt`);
  return `Art des Auftrags: ${teile.join(", ")}`;
}

// ------------------------------------------------------------ la lecture (porte V2 de la base, injectable au banc)
let LESER = null;
export function auftragArtLeserSetzen(f) { LESER = typeof f === "function" ? f : null; }
/** → { gelesen: true, zeilen } | { gelesen: false }. Ne lève jamais. */
export async function auftragArtLesen() {
  try {
    if (LESER) return await LESER();
    const sb = appSupabase();
    if (!sb || typeof sb.rpc !== "function") return { gelesen: false };
    const { data, error } = (await sb.rpc(AUFTRAG_RPC)) || {};
    return !error && Array.isArray(data) ? { gelesen: true, zeilen: data } : { gelesen: false };
  } catch { return { gelesen: false }; }
}
