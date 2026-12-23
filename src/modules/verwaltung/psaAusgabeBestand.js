// ============================================================
//  M9 · 30.11.2026 (clé du 01.12) · C41 suite — STORNO D'UNE REMISE et
//  SORTIE DE STOCK À LA REMISE, sous UN interrupteur :
//  read_from["psa:ausgabe_storno_bestand_1201"] = "an" (le même que lit la
//  porte serveur psa_ausgabe_stornieren, migration 20261130235200).
//  AUS (défaut) : rien de ce fichier n'agit — l'écran est celui d'aujourd'hui.
//
//  LE STOCK. `psaArtikel[].bestand` vit dans le KV state:verwaltung et ne
//  s'écrit que par le client, par la file du repository (sSeriell + garde
//  torWache("verwaltung") + sSet sous CAS) — comme `psaBestellungLiefern`.
//  Le serveur n'y écrit jamais.
//
//  L'IDEMPOTENCE. Chaque remise laisse son TAMPON sur l'article qu'elle a
//  touché : `ausgabeBuchungen[<id de la remise>] = { menge, abgebucht, am,
//  zurueck, zurueckAm }`, écrit DANS LE MÊME sSet que le `bestand`. Un rejeu
//  (double clic, nouvel essai, Kollision rejouée) trouve le tampon et ne
//  rebouge rien. L'id de la remise est stable : la même client_request_id
//  rend la même ligne (psa_ausgabe_anlegen). Le tampon vit SUR l'article
//  (part du KV déjà masquée aux profils sans droit Verwaltung), jamais dans
//  une clé neuve : il ne porte pas de Mitarbeiter.
//
//  LE PLANCHER. Jamais sous 0 (psaArtikelFehler refuse un stock négatif) :
//  on retire ce qu'il y a, on dit ce qui manquait (`fehlt`), la remise reste.
//  Le storno rend ce qui a VRAIMENT été retiré (`abgebucht`), une fois —
//  le patron AV-14 de psaBestellungLoeschen.
//  Fiche : docs/schalter/psa-ausgabe-storno-bestand-1201.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { clean, zahlAusDe } from "../../lib/format.js";

export const PSA_STORNO_SCHALTER = "psa:ausgabe_storno_bestand_1201";
export function psaStornoAn() { try { return schalterAn(PSA_STORNO_SCHALTER) === true; } catch { return false; } }

export const STORNO_GRUND_MIN = 3;
export const STORNO_GRUND_MAX = 200;

/** Le motif du storno, jugé comme le serveur (btrim, 3 à 200 caractères). */
export function stornoGrundFehler(grund) {
  const g = String(grund ?? "").trim();
  if (g.length < STORNO_GRUND_MIN) return "Grund ist Pflicht (mindestens 3 Zeichen)";
  if (g.length > STORNO_GRUND_MAX) return "Grund ist zu lang (höchstens 200 Zeichen)";
  return null;
}

const rund = (x) => Math.round(x * 1000) / 1000;

/** La règle pure du stock. `richtung` : "ab" (la remise sort du stock) ou "zurueck" (le storno la rend).
 *  Rend { psaArtikel, ergebnis } ; `psaArtikel` est la liste d'origine (même référence) quand rien ne bouge. */
export function ausgabeBestandBuchung(psaArtikel, { ausgabeId, artikelId, menge, richtung, jetzt = new Date().toISOString() } = {}) {
  const liste = Array.isArray(psaArtikel) ? psaArtikel : [];
  const id = clean(ausgabeId);
  if (!id) throw new Error("PSA-Bestand: Ausgabe fehlt");
  if (richtung !== "ab" && richtung !== "zurueck") throw new Error("PSA-Bestand: Richtung unbekannt");
  const artId = clean(artikelId);
  if (!artId) return { psaArtikel: liste, ergebnis: { stand: "ohne_artikel" } };   // article libre : aucun stock
  const a = liste.find((x) => x && x.id === artId);
  if (!a) return { psaArtikel: liste, ergebnis: { stand: "artikel_fehlt" } };
  const buchungen = a.ausgabeBuchungen && typeof a.ausgabeBuchungen === "object" ? a.ausgabeBuchungen : {};
  const b = buchungen[id] || null;
  const vor = +a.bestand || 0;
  const basis = { artikelId: artId, bestandVor: vor, mindest: a.mindest ?? null };
  if (richtung === "ab") {
    if (b) return { psaArtikel: liste, ergebnis: { ...basis, stand: "schon", abgebucht: b.abgebucht, fehlt: rund((+b.menge || 0) - (+b.abgebucht || 0)), bestand: vor } };
    const m = zahlAusDe(menge) ?? NaN;
    if (!(Number.isFinite(m) && m > 0)) throw new Error("Menge muss größer als 0 sein");
    const abgebucht = rund(Math.min(Math.max(vor, 0), m));
    const bestand = rund(vor - abgebucht);
    const neu = { ...a, bestand, rev: (+a.rev || 0) + 1,
      ausgabeBuchungen: { ...buchungen, [id]: { menge: m, abgebucht, am: jetzt, zurueck: null, zurueckAm: null } } };
    return { psaArtikel: liste.map((x) => (x === a ? neu : x)),
      ergebnis: { ...basis, stand: "gebucht", abgebucht, fehlt: rund(m - abgebucht), bestand } };
  }
  if (!b) return { psaArtikel: liste, ergebnis: { ...basis, stand: "nie_gebucht", bestand: vor } };   // remise d'avant l'interrupteur, ou jamais sortie
  if (b.zurueckAm) return { psaArtikel: liste, ergebnis: { ...basis, stand: "schon", zurueck: b.zurueck, bestand: vor } };
  const zurueck = +b.abgebucht || 0;
  const bestand = rund(vor + zurueck);
  const neu = { ...a, bestand, rev: (+a.rev || 0) + 1,
    ausgabeBuchungen: { ...buchungen, [id]: { ...b, zurueck, zurueckAm: jetzt } } };
  return { psaArtikel: liste.map((x) => (x === a ? neu : x)),
    ergebnis: { ...basis, stand: "zurueckgebucht", zurueck, bestand } };
}

/** La remise a-t-elle un tampon de sortie encore à rendre sur cet article ? (le lien « Bestand zurückbuchen ») */
export function zurueckOffen(psaArtikel, ausgabeId, artikelId) {
  const a = (psaArtikel || []).find((x) => x && x.id === clean(artikelId));
  const b = a && a.ausgabeBuchungen && a.ausgabeBuchungen[clean(ausgabeId)];
  return !!(b && !b.zurueckAm && (+b.abgebucht || 0) > 0);
}

/** Le stock disponible d'un article de la liste (pour l'avertissement AVANT l'enregistrement). */
export function bestandVon(psaArtikel, artikelId) {
  const a = (psaArtikel || []).find((x) => x && x.id === clean(artikelId));
  return a ? (+a.bestand || 0) : null;
}

/** Ce que l'écran dit après une sortie de stock ; `null` quand il n'y a rien à dire de plus. */
export function bestandHinweis(e) {
  if (!e) return null;
  const z = (n) => String(rund(+n || 0)).replace(".", ",");
  if (e.stand === "gebucht" && e.fehlt > 0) return `Bestand reichte nicht: nur ${z(e.abgebucht)} abgebucht, ${z(e.fehlt)} fehlen — Bestand steht auf ${z(e.bestand)}. Bitte Bestand prüfen.`;
  if (e.stand === "artikel_fehlt") return "Artikel nicht mehr im Bestand (Papierkorb?) — Bestand nicht gebucht.";
  return null;
}

/** Le refus du serveur, dit en clair. */
export function stornoFehlerText(e) {
  const m = String((e && e.message) || e || "");
  if (/ausgeschaltet/.test(m)) return "PSA-Storno ist ausgeschaltet.";
  if (/schon unterschrieben/.test(m)) return "Schon unterschrieben — die PSA ist beim Mitarbeiter: das ist eine Rückgabe, kein Storno.";
  if (/keine Berechtigung/.test(m)) return "Keine Berechtigung für den PSA-Storno.";
  if (/Grund/.test(m)) return "Grund ist Pflicht (3 bis 200 Zeichen).";
  if (/nicht gefunden/.test(m)) return "Ausgabe nicht gefunden.";
  return m ? "Nicht storniert: " + m.replace(/^PSA-Storno:\s*/, "") : "Nicht storniert.";
}

async function sb() { return (await import("../../supabase.js")).supabase; }

/** Le bureau annule une remise non signée (motif Pflicht). Idempotent côté serveur. */
export async function ausgabeStornieren(id, grund) {
  const fehler = stornoGrundFehler(grund);
  if (fehler) throw new Error("PSA-Storno: " + fehler);
  const supabase = await sb();
  const { data, error } = await supabase.rpc("psa_ausgabe_stornieren", { p_id: id, p_grund: String(grund).trim() });
  if (error) throw new Error(error.message || "abgelehnt");
  return data;
}

/** La sortie (ou le retour) de stock, sans jamais lever : la remise est déjà enregistrée, l'écran dit ce qui manque.
 *  `wacheFehler` : le mot de la garde de l'écran (useSchreibWache("verwaltung", "psaArtikelSpeichern")) — s'il refuse,
 *  on ne pousse pas la porte (la porte, elle, refuserait de même). */
export async function bestandBuchenSicher(buchen, wacheFehler, args = {}) {
  if (wacheFehler) return { ok: false, text: String(wacheFehler) };
  if (!args.ausgabeId) return { ok: false, text: "Ausgabe ohne Id" };
  try { const e = await buchen(args); return { ok: true, ergebnis: e, hinweis: bestandHinweis(e) }; }
  catch (e) { return { ok: false, text: String((e && e.message) || e || "abgelehnt") }; }
}

/** Le geste « Speichern » du bureau : la remise (serveur), PUIS sa sortie de stock (KV, une fois).
 *  Un refus de `anlegen` lève (rien n'est enregistré). `bestand` : null (AUS, ou article libre), sinon le sort de la
 *  sortie de stock. Rejoué avec la MÊME client_request_id, `anlegen` rend la même remise et le tampon empêche une
 *  seconde sortie. */
export async function ausgabeMitBestandAnlegen({ anlegen, buchen, wacheFehler = null, an = false, eingabe = {} }) {
  const r = await anlegen(eingabe);
  if (!an || !clean(eingabe.artikelRef)) return { r, bestand: null };
  const bestand = await bestandBuchenSicher(buchen, wacheFehler, { ausgabeId: r && r.id, artikelId: eingabe.artikelRef, menge: eingabe.menge, richtung: "ab" });
  return { r, bestand };
}

/** Le geste « Stornieren » : la porte serveur (motif Pflicht ; refus levé), PUIS le stock rendu une fois s'il était sorti. */
export async function stornoMitBestand({ stornoRuf = ausgabeStornieren, buchen, wacheFehler = null, id, artikelRef = null, grund }) {
  const s = await stornoRuf(id, grund);
  const ref = clean(artikelRef) || clean(s && s.artikel_ref);
  const bestand = ref ? await bestandBuchenSicher(buchen, wacheFehler, { ausgabeId: id, artikelId: ref, richtung: "zurueck" }) : null;
  return { s, bestand };
}

// ============================================================
//  LA PORTE DE STOCK — le corps de `verwaltungRepository.psaArtikelAusgabeBuchen`
//  (repository.js, _verwaltungRepositoryRoh, sur la ligne de psaLieferungStornieren).
//  Appelée par là, elle passe par la MÊME file sSeriell(state:verwaltung) et la
//  MÊME garde torWache("verwaltung") que psaArtikelSpeichern et psaBestellungLiefern.
//  Lecture, règle et écriture dans un seul passage de file : le tampon de la remise
//  et le `bestand` partent dans le MÊME sSet (CAS) — un rejeu après Kollision relit
//  et trouve le tampon. Interrupteur AUS : elle refuse, rien n'est lu ni écrit.
//  Pas de Kostenposition : la PSA coûte à la livraison, pas à la remise.
//  Elle vit ici, et non au bout de repository.js : ce fichier-là est cité par ligne.
// ============================================================
import { sGet, sSet } from "../../lib/storage.js";
import { h3RegisterGeprueft } from "./sichereLesung.js";
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";

export const PSA_BESTAND_SCHLUESSEL = "state:verwaltung";   // = VERWALTUNG_KEY (repository.js) ; pas d'import : repository.js importe ce fichier

export async function psaArtikelAusgabeBuchenKv(a = {}) {
  if (!psaStornoAn()) throw new Error("PSA-Bestand bei Ausgabe ist ausgeschaltet");
  const S = (await sGet(PSA_BESTAND_SCHLUESSEL, null)) || {}; h3RegisterGeprueft();
  const vorher = Array.isArray(S.psaArtikel) ? S.psaArtikel : [];
  const { psaArtikel, ergebnis } = ausgabeBestandBuchung(vorher, { ausgabeId: a.ausgabeId, artikelId: a.artikelId, menge: a.menge, richtung: a.richtung });
  if (psaArtikel === vorher) return ergebnis;   // tampon déjà là, article libre ou absent : rien n'est écrit
  await sSet(PSA_BESTAND_SCHLUESSEL, { ...S, psaArtikel });
  try {   // la trace (n°419 : le volet PSA trace ses gestes) — jamais bloquante, comme `spure`
    await ohneWarten(logEreignis({ domaene: "verwaltung", aktion: ergebnis.stand === "gebucht" ? "psa_bestand_ausgabe" : "psa_bestand_ausgabe_storniert",
      ref: ergebnis.artikelId, vorher: String(ergebnis.bestandVor), nachher: String(ergebnis.bestand),
      details: { artikel: (psaArtikel.find((x) => x && x.id === ergebnis.artikelId) || {}).name || null, ausgabeId: clean(a.ausgabeId), menge: a.menge ?? null, abgebucht: ergebnis.abgebucht ?? null,
        fehlt: ergebnis.fehlt ?? null, zurueck: ergebnis.zurueck ?? null } }));
  } catch (err) { console.warn("[verwaltung] Verlauf", err); }
  try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
  return ergebnis;
}
