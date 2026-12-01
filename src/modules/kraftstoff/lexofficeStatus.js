// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — l'état « Lexoffice » d'un Tankbeleg geprüft, pour le Leitstand (Belege).
//  Clé CLIENT kraftstoff:lexoffice_status_1201 (AUS = rien n'est lu, rien n'est rendu : l'écran d'hier à l'octet).
//  Lecture : public.kraftstoff_lexoffice_belege (20261201004300), RLS : Kraftstoff-Manager, GF, Admin, Lohnbuchhaltung ;
//  pour tout autre compte la table rend 0 ligne → aucun libellé. RIEN ne part sans la FREIGABE humaine (décision de la
//  propriétaire) : « An Lexoffice freigeben » appelle kraftstoff_lexoffice_freigeben (droit jugé au serveur) ; l'envoi
//  lui-même est le fait du serveur seul.
//  Fiche : docs/schalter/lexoffice-tankbeleg-1201.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { darfSchreiben } from "../../lib/roles.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";

export const LEXOFFICE_STATUS_SCHALTER = "kraftstoff:lexoffice_status_1201";
export function lexofficeStatusAn() { try { return schalterAn(LEXOFFICE_STATUS_SCHALTER) === true; } catch { return false; } }

/** Le libellé (allemand) et la couleur d'une ligne de suivi ; null = rien à dire. */
export function lexofficeAnzeige(z) {
  if (!z || typeof z !== "object") return null;
  const geaendert = z.betrag_aktuell != null && z.betrag_gesendet != null && Number(z.betrag_aktuell) !== Number(z.betrag_gesendet);
  const basis = {
    wartet_freigabe: { text: "Wartet auf Freigabe", farbe: "grau" },
    wartet: { text: "Lexoffice: wird gesendet", farbe: "grau" },
    gesendet: { text: "an Lexoffice gesendet", farbe: "gruen" },
    fehler: { text: "Fehler, wird wiederholt", farbe: "orange" },
    aufgegeben: { text: "Fehler — bitte prüfen", farbe: "rot" },
    trocken: { text: "Testlauf (nicht gesendet)", farbe: "blau" },
  }[z.status];
  if (!basis) return null;
  return { ...basis, geaendert: geaendert && (z.status === "gesendet" || z.status === "aufgegeben" || z.status === "fehler" || z.status === "wartet")
    ? "Betrag geändert — in Lexoffice prüfen" : null };
}

const FRISCH_MS = 60_000;
let stand = null;   // { am, karte: Map<belegId, zeile> }
let laufend = null;

/** belegId → [unités] : un Beleg sans Teile a UNE ligne (teil_id null) ; un Beleg à Teile en a une par Teil geprüft,
 *  dans l'ordre de leur entrée (id). */
function karteBauen(zeilen) {
  const k = new Map();
  for (const z of [...(zeilen || [])].sort((a, b) => Number(a.id || 0) - Number(b.id || 0))) {
    if (!z || !z.beleg_id) continue;
    if (!k.has(z.beleg_id)) k.set(z.beleg_id, []);
    k.get(z.beleg_id).push(z);
  }
  return k;
}

/** La carte belegId → [lignes], depuis le cache (synchrone) ; null tant que rien n'a été lu. */
export function lexofficeKarte() { return stand ? stand.karte : null; }

/** Lit les lignes (au plus 2000, les plus récentes) ; une lecture par minute au plus, partagée par toutes les cartes. */
export async function lexofficeZeilenLaden({ jetzt = Date.now() } = {}) {
  if (stand && jetzt - stand.am < FRISCH_MS) return stand.karte;
  if (laufend) return laufend;
  laufend = (async () => {
    try {
      const { supabase } = await import("../../supabase.js");
      const { data, error } = await supabase.from("kraftstoff_lexoffice_belege")
        .select("id,beleg_id,teil_id,status,betrag_gesendet,betrag_aktuell,beleg_datum,datei_ids").order("eingereiht_am", { ascending: false }).limit(2000);
      if (error) return stand ? stand.karte : new Map();
      stand = { am: jetzt, karte: karteBauen(data) };
      return stand.karte;
    } catch { return stand ? stand.karte : new Map(); }
    finally { laufend = null; }
  })();
  return laufend;
}

/** QUI libère : comme la Prüfung et les portes Beleg (ablehnen / teilannahme) — le droit d'écrire « Kraftstoff » ET
 *  kraftstoff.bearbeiten : Kraftstoff-Manager, Geschäftsführung, Administrator. Le serveur juge à nouveau (42501). */
export function darfFreigeben(rolle, schreibRechte = null) {
  return darfSchreiben("kraftstoff", rolle, schreibRechte) && rechtOderStandard("kraftstoff.bearbeiten", rolle, ["master", "chefin", "kraftstoff"]);
}

/** Le texte de la confirmation : montant, date du Beleg, nombre de pièces — jamais un identifiant. */
export function freigabeText(z) {
  const n = Array.isArray(z && z.datei_ids) ? z.datei_ids.length : 0;
  const betrag = z && z.betrag_aktuell != null ? Number(z.betrag_aktuell).toFixed(2).replace(".", ",") + " €" : "—";
  const d = /^(\d{4})-(\d{2})-(\d{2})/.exec(String((z && z.beleg_datum) || ""));
  const datum = d ? `${d[3]}.${d[2]}.${d[1]}` : "—";
  return `${betrag} · Belegdatum ${datum} · ${n} ${n === 1 ? "Anhang" : "Anhänge"}`;
}

/** La Freigabe : la porte serveur, puis la ligne du cache prend l'état rendu. */
export async function lexofficeFreigeben(belegId, teilId = null) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("kraftstoff_lexoffice_freigeben", { p_beleg_id: belegId, p_teil_id: teilId });
  if (error) throw new Error(error.message || "Freigabe abgelehnt");
  if (stand && data && data.status) {
    const alt = stand.karte.get(belegId);
    if (alt) {
      const k = new Map(stand.karte);
      k.set(belegId, alt.map((z) => ((z.teil_id || null) === (teilId || null) ? { ...z, status: data.status } : z)));
      stand = { ...stand, karte: k };
    }
  }
  return data;
}

/** Banc seulement : oublie le cache. */
export function lexofficeCacheLeeren() { stand = null; laufend = null; }
