// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — l'état « Lexoffice » d'un Tankbeleg geprüft, pour le Leitstand (Belege).
//  Clé CLIENT kraftstoff:lexoffice_status_1201 (AUS = rien n'est lu, rien n'est rendu : l'écran d'hier à l'octet).
//  Lecture : public.kraftstoff_lexoffice_belege (20261201004300), RLS : Kraftstoff-Manager, GF, Admin, Lohnbuchhaltung ;
//  pour tout autre compte la table rend 0 ligne → aucun libellé. Aucune écriture : l'envoi est le fait du serveur seul.
//  Fiche : docs/schalter/lexoffice-tankbeleg-1201.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const LEXOFFICE_STATUS_SCHALTER = "kraftstoff:lexoffice_status_1201";
export function lexofficeStatusAn() { try { return schalterAn(LEXOFFICE_STATUS_SCHALTER) === true; } catch { return false; } }

/** Le libellé (allemand) et la couleur d'une ligne de suivi ; null = rien à dire. */
export function lexofficeAnzeige(z) {
  if (!z || typeof z !== "object") return null;
  const geaendert = z.betrag_aktuell != null && z.betrag_gesendet != null && Number(z.betrag_aktuell) !== Number(z.betrag_gesendet);
  const basis = {
    wartet: { text: "Lexoffice: wird gesendet", farbe: "grau" },
    gesendet: { text: "an Lexoffice gesendet", farbe: "gruen" },
    fehler: { text: "Fehler, wird wiederholt", farbe: "orange" },
    aufgegeben: { text: "Fehler — bitte prüfen", farbe: "rot" },
    trocken: { text: "Testlauf (nicht gesendet)", farbe: "blau" },
  }[z.status];
  if (!basis) return null;
  return { ...basis, geaendert: geaendert && (z.status === "gesendet" || z.status === "aufgegeben" || z.status === "fehler")
    ? "Betrag geändert — in Lexoffice prüfen" : null };
}

const FRISCH_MS = 60_000;
let stand = null;   // { am, karte: Map<belegId, zeile> }
let laufend = null;

/** La carte belegId → ligne, depuis le cache (synchrone) ; null tant que rien n'a été lu. */
export function lexofficeKarte() { return stand ? stand.karte : null; }

/** Lit les lignes (au plus 2000, les plus récentes) ; une lecture par minute au plus, partagée par toutes les cartes. */
export async function lexofficeZeilenLaden({ jetzt = Date.now() } = {}) {
  if (stand && jetzt - stand.am < FRISCH_MS) return stand.karte;
  if (laufend) return laufend;
  laufend = (async () => {
    try {
      const { supabase } = await import("../../supabase.js");
      const { data, error } = await supabase.from("kraftstoff_lexoffice_belege")
        .select("beleg_id,status,betrag_gesendet,betrag_aktuell").order("eingereiht_am", { ascending: false }).limit(2000);
      if (error) return stand ? stand.karte : new Map();
      stand = { am: jetzt, karte: new Map((data || []).map((z) => [z.beleg_id, z])) };
      return stand.karte;
    } catch { return stand ? stand.karte : new Map(); }
    finally { laufend = null; }
  })();
  return laufend;
}

/** Banc seulement : oublie le cache. */
export function lexofficeCacheLeeren() { stand = null; laufend = null; }
