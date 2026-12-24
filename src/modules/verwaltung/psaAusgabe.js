// ============================================================
//  M9 · 30.11.2026 · C41 — « PSA erhalten — bitte unterschreiben ».
//  Une remise de PSA à UN Mitarbeiter, en attente de SA signature
//  (table public.psa_ausgaben, migration 20261130170200).
//
//  Sous l'interrupteur read_from["psa:ausgabe_signatur_1130"] = "an",
//  le MÊME que lit le serveur (portes et tick J+7). AUS (défaut) :
//  l'écran ne montre rien et n'appelle rien — l'app d'aujourd'hui.
//
//  Ce fichier : les règles pures (formulaire, liste, textes) et les trois
//  appels (lire, enregistrer, signer). Le serveur juge seul qui a le droit :
//  le bureau (psa.write) enregistre, le Mitarbeiter signe la SIENNE, une fois.
//  Fiche : docs/schalter/psa-ausgabe-signatur-1130.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js"; import { rpcFehler } from "../../lib/netzAusfall.js";
import { berlinTag, heuteIso } from "../../lib/dates.js";
import { clean, zahlAusDe } from "../../lib/format.js";

export const PSA_AUSGABE_SCHALTER = "psa:ausgabe_signatur_1130";
export function psaAusgabeAn() { try { return schalterAn(PSA_AUSGABE_SCHALTER) === true; } catch { return false; } }

/** L'id du Mitarbeiter tel que le serveur le range (sans « ma: »). */
export const maKennung = (x) => clean(x).replace(/^ma:/, "");

/** Les fautes du formulaire du bureau, avant tout appel. `heute` = le jour de Berlin. */
export function ausgabeFehler(f = {}, heute = heuteIso()) {
  const fehler = [];
  if (!maKennung(f.mitarbeiterId)) fehler.push({ feld: "mitarbeiterId", text: "Mitarbeiter wählen" });
  if (!clean(f.artikelName)) fehler.push({ feld: "artikelName", text: "Artikel oder PSA-Art angeben" });
  const n = zahlAusDe(f.menge) ?? NaN;
  if (!(Number.isFinite(n) && n > 0)) fehler.push({ feld: "menge", text: "Menge muss größer als 0 sein" });
  const tag = clean(f.datum);
  if (tag && !/^\d{4}-\d{2}-\d{2}$/.test(tag)) fehler.push({ feld: "datum", text: "Ausgabedatum ungültig" });
  else if (tag && tag > heute) fehler.push({ feld: "datum", text: "Ausgabedatum liegt in der Zukunft" });
  return fehler;
}

/** Le jour choisi → l'instant envoyé : aujourd'hui (ou rien) = l'heure du serveur ;
 *  un jour passé = 10:00Z ce jour-là (11:00 ou 12:00 à Berlin : le même jour de Berlin). */
export function ausgabeInstant(tag, heute = heuteIso()) {
  const t = clean(tag);
  if (!t || t === heute || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return null;
  return `${t}T10:00:00.000Z`;
}

/** Le JOUR DE BERLIN d'un instant, comme le serveur (`(x at time zone 'Europe/Berlin')::date`) : un jour seul reste
 *  ce jour ; un instant sans fuseau se lit en UTC (la session du serveur) ; illisible : "". */
export function instantTag(x) {
  const s = clean(x);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return "";
  const b = berlinTag(/(Z|[+-]\d{2}(:?\d{2})?)$/i.test(s) ? s : s + "Z");
  return /^\d{4}-\d{2}-\d{2}$/.test(b) ? b : "";
}
const tagText = (t) => (t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : "—");

/** Une ligne prête à afficher. */
export function ausgabeZeile(z = {}) {
  const menge = Number(z.menge);
  const tag = instantTag(z.ausgegeben_am);
  return {
    id: z.id,
    mitarbeiterId: maKennung(z.mitarbeiter_id),
    titel: `${Number.isFinite(menge) ? String(menge).replace(".", ",") : "?"} × ${clean(z.artikel_name) || "PSA"}`,
    ausgegebenText: tagText(tag),
    ausgegebenTag: tag,
    offen: !z.unterschrieben_am,
    unterschriebenText: z.unterschrieben_am ? tagText(instantTag(z.unterschrieben_am)) : "",
  };
}

/** Les remises encore à signer par CE Mitarbeiter (la RLS ne rend déjà que les siennes ;
 *  un compte de bureau qui est aussi Mitarbeiter lit tout : on garde les siennes). Plus anciennes d'abord. */
export function meineOffenenAusgaben(zeilen, maId) {
  const ich = maKennung(maId);
  if (!ich || !Array.isArray(zeilen)) return [];
  return zeilen.filter((z) => z && !z.unterschrieben_am && !z.storniert_am && maKennung(z.mitarbeiter_id) === ich)   // M9 (30.11) : une remise stornée ne se signe plus (hier : toute remise non signée)
    .sort((a, b) => String(a.ausgegeben_am).localeCompare(String(b.ausgegeben_am)) || String(a.id).localeCompare(String(b.id)))
    .map(ausgabeZeile);
}

/** MA-2 (23.12.2026) — celles qu'IL a déjà signées, la plus récente d'abord : « Meine Unterschriften » les garde, au lieu de les faire disparaître. */
export function meineErledigtenAusgaben(zeilen, maId) {
  const ich = maKennung(maId);
  if (!ich || !Array.isArray(zeilen)) return [];
  return zeilen.filter((z) => z && z.unterschrieben_am && !z.storniert_am && maKennung(z.mitarbeiter_id) === ich)
    .sort((a, b) => String(b.unterschrieben_am).localeCompare(String(a.unterschrieben_am)) || String(a.id).localeCompare(String(b.id)))
    .map(ausgabeZeile);
}

const PSA_NETZ = /failed to fetch|networkerror|load failed|fetch failed|network request failed/i;
/** MA-TELEFON 23.12 — une LECTURE tombée n'est pas un enregistrement manqué. */
export function ausgabeLeseText(e) { return PSA_NETZ.test(String((e && e.message) || e || "")) ? "PSA-Ausgabe: ohne Netz nicht geladen." : "PSA-Ausgabe: nicht geladen."; }
/** Le refus du serveur, dit en clair. */
export function ausgabeFehlerText(e) {
  const m = String((e && e.message) || e || "");
  if (/ausgeschaltet/.test(m)) return "PSA-Ausgabe ist ausgeschaltet.";
  if (/schon unterschrieben/.test(m)) return "Schon unterschrieben."; if (/storniert/.test(m)) return "Diese Ausgabe wurde vom Büro storniert — nichts zu unterschreiben.";   // M9 (30.11) : le verrou trg_10_storniert_sperre (hier : « Nicht gespeichert: … »)
  if (/nicht deine/.test(m)) return "Diese Ausgabe gehört nicht zu dir.";
  if (/keine Berechtigung/.test(m)) return "Keine Berechtigung für die PSA-Ausgabe.";
  if (PSA_NETZ.test(m)) return "Keine Verbindung — nicht gespeichert. Bitte mit Netz noch einmal.";   // MA-TELEFON 23.12 : « Nicht gespeichert: TypeError: Failed to fetch »
  return m ? "Nicht gespeichert: " + m.replace(/^PSA-Ausgabe:\s*/, "") : "Nicht gespeichert.";
}

async function sb() { return (await import("../../supabase.js")).supabase; }

/** Les remises lisibles par le compte (RLS : le bureau toutes, le Mitarbeiter les siennes). */
export async function ausgabenLesen({ limit = 200 } = {}) {
  const supabase = await sb();
  const { data, error } = await supabase.from("psa_ausgaben").select("*").order("ausgegeben_am", { ascending: false }).limit(limit);
  if (error) throw new Error(error.message);
  return data || [];
}

/** Le bureau enregistre une remise. `clientRequestId` : la même clé rend la même ligne. */
export async function ausgabeAnlegen({ mitarbeiterId, artikelName, artikelRef = null, menge, datum = "", clientRequestId = null }) {
  const supabase = await sb();
  const { data, error } = await supabase.rpc("psa_ausgabe_anlegen", {
    p_mitarbeiter_id: maKennung(mitarbeiterId), p_artikel_name: clean(artikelName),
    p_menge: zahlAusDe(menge), p_artikel_ref: clean(artikelRef) || null,
    p_ausgegeben_am: ausgabeInstant(datum), p_client_request_id: clientRequestId || null,
  });
  if (error) throw new Error(error.message || "abgelehnt");
  return data;
}

/** Le Mitarbeiter signe SA remise (une fois). `sid` : la Schicht où il signe, si l'écran la connaît. */
export async function ausgabeUnterschreiben(id, sid = null) {
  const supabase = await sb();
  const r = await supabase.rpc("psa_ausgabe_unterschreiben", { p_id: id, p_sid: clean(sid) || null });
  if (r.error) throw rpcFehler(r, "abgelehnt");
  return r.data;
}


// M9 (30.11) : le même droit que le serveur (psa_ausgabe_anlegen → authorize('psa.write')) ; standard du code sinon
//  les rôles de la migration 20260912210000 (verwaltung, administrator, geschaeftsfuehrung).
import { hatRecht } from "../../lib/rechte.js";   // M9 (30.11) : pour psaAusgabeSchreibrecht (en bas)
export function psaAusgabeSchreibrecht(drole) {
  return hatRecht("psa.write", drole === undefined ? undefined : drole, ["verwaltung", "master", "chefin"]);   // A3 23.12 : les profils de l'écran (hier les noms du serveur : la direction ne passait pas ce repli)
}

// M9 (30.11, psa:ausgabe_storno_bestand_1201) : la ligne du bureau AVEC son storno. Une remise stornée n'est plus
//  « offen » (elle ne compte plus « ohne Unterschrift ») et dit son motif. Sans storno : ausgabeZeile + artikelRef
//  (l'article du magasin, pour rendre le stock) — rien de ce qui s'affiche ne change.
export function ausgabeZeileMitStorno(z = {}) {
  const basis = { ...ausgabeZeile(z), artikelRef: clean(z && z.artikel_ref) || null };
  if (!z || !z.storniert_am) return basis;
  return { ...basis, offen: false, storniert: true, stornoGrund: clean(z.storno_grund),
    storniertText: tagText(instantTag(z.storniert_am)) };
}
