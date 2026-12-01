// ============================================================
//  M9 (01.12) lexoffice-tankbeleg — l'état « Lexoffice » d'un Tankbeleg geprüft, pour le Leitstand (Belege).
//  Clé CLIENT kraftstoff:lexoffice_status_1201 (AUS = rien n'est lu, rien n'est rendu : l'écran d'hier à l'octet).
//  Lecture : public.kraftstoff_lexoffice_belege (20261201005100), RLS : Kraftstoff-Manager, GF, Admin, Lohnbuchhaltung ;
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
    verworfen: { text: "Nicht mehr angenommen — wird nicht gesendet", farbe: "grau" },   // 005130 : Teil abgelehnt / ersetzt avant l'envoi
  }[z.status];
  if (!basis) return null;
  const abweichend = z.betrag_manuell != null && Number(z.betrag_manuell) !== Number(z.status === "wartet_freigabe" ? z.betrag_aktuell : z.betrag_gesendet);
  return { ...basis, abweichung: abweichend
    ? (z.status === "wartet_freigabe" ? "Betrag weicht vom geprüften Betrag ab" : "Betrag weicht vom geprüften Betrag ab — in Lexoffice prüfen") : null,
    geaendert: geaendert && (z.status === "gesendet" || z.status === "aufgegeben" || z.status === "fehler" || z.status === "wartet")
    ? "Betrag geändert — in Lexoffice prüfen" : null,
    // 005130 : l'acceptation a été retirée APRÈS le départ (ou pendant) — rien n'est annulé chez Lexware
    zurueckgezogen: z.zurueckgezogen_am && z.status !== "verworfen" ? "Nicht mehr angenommen — in Lexoffice prüfen" : null };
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
        .select("id,beleg_id,teil_id,status,betrag_gesendet,betrag_aktuell,beleg_datum,datei_ids,bezeichnung,betrag_manuell,lexoffice_voucher_id,zurueckgezogen_am").order("eingereiht_am", { ascending: false }).limit(2000);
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

/** Les champs modifiables (décision de la propriétaire) : ce qui n'alimente QUE le payload Lexoffice. Mêmes règles que
 *  le serveur (22023) : Bezeichnung 1–80 caractères, une ligne ; Betrag > 0, ≤ 5000, 2 décimales. */
export function betragLesen(text) {
  const t = String(text == null ? "" : text).trim().replace(/\s/g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const n = Number(t);
  return n > 0 && n <= 5000 ? n : null;
}
export function bezeichnungFehler(text) {
  const t = String(text == null ? "" : text);
  if (/[\r\n]/.test(t) || t.trim().length < 1 || t.trim().length > 80) return "Bezeichnung: 1 bis 80 Zeichen, eine Zeile";
  return null;
}
export function betragFehler(text) {
  return betragLesen(text) == null ? "Betrag: größer als 0, höchstens 5000, höchstens 2 Nachkommastellen" : null;
}
/** Les valeurs par défaut d'une unité : la Bezeichnung posée, sinon le nom de la Tankanfrage (lu côté client) ; le
 *  Betrag posé, sinon le montant geprüft. */
export function vorgaben(z, name = "") {
  const betrag = z && z.betrag_manuell != null ? z.betrag_manuell : z && z.betrag_aktuell;
  return { bezeichnung: (z && z.bezeichnung) || String(name || ""),
    betrag: betrag == null ? "" : Number(betrag).toFixed(2).replace(".", ",") };
}
/** Ce qui part au serveur : seulement ce qui diffère des défauts (null = inchangé). */
export function aenderungFuer(z, name, { bezeichnung, betrag }) {
  const v = vorgaben(z, name);
  const b = betragLesen(betrag);
  return { bezeichnung: String(bezeichnung).trim() !== v.bezeichnung.trim() ? String(bezeichnung).trim() : null,
    betrag: b != null && b !== betragLesen(v.betrag) ? b : null };
}
/** Modifiable : pas encore libérée, ou en erreur AVANT la création du voucher. */
export function bearbeitbar(z) {
  return !!z && !z.zurueckgezogen_am && (z.status === "wartet_freigabe" || (z.status === "fehler" && !z.lexoffice_voucher_id));
}

/** La Freigabe (avec, facultatives, Bezeichnung et Betrag — une seule porte, atomique), puis le cache prend l'état. */
export async function lexofficeFreigeben(belegId, teilId = null, { bezeichnung = null, betrag = null } = {}) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("kraftstoff_lexoffice_freigeben", { p_beleg_id: belegId, p_teil_id: teilId, p_bezeichnung: bezeichnung, p_betrag: betrag });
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

/** Corriger Bezeichnung / Betrag d'une unité en erreur (pas encore de voucher) ; le cache prend les valeurs. */
export async function lexofficeBearbeiten(belegId, teilId = null, { bezeichnung = null, betrag = null } = {}) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc("kraftstoff_lexoffice_bearbeiten", { p_beleg_id: belegId, p_teil_id: teilId, p_bezeichnung: bezeichnung, p_betrag: betrag });
  if (error) throw new Error(error.message || "Änderung abgelehnt");
  if (stand && data) {
    const alt = stand.karte.get(belegId);
    if (alt) {
      const k = new Map(stand.karte);
      k.set(belegId, alt.map((z) => ((z.teil_id || null) === (teilId || null) ? { ...z, bezeichnung: data.bezeichnung, betrag_manuell: data.betrag_manuell } : z)));
      stand = { ...stand, karte: k };
    }
  }
  return data;
}

/** Banc seulement : oublie le cache. */
export function lexofficeCacheLeeren() { stand = null; laufend = null; }
