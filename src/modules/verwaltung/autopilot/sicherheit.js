// ============================================================
//  Z1 · AUTO-VERW (14.12.2026) — LE CANAL D'ALARME « Sicherheitsrisiko » vers la Geschäftsführung (concept §12).
//  Clé autopilot:verwaltung_1214 + clé maîtresse zwilling:autopilot_1214 ; AUS : rien n'est lu, rien n'est écrit.
//   · sicherheitsrisikoMelden : la porte serveur verw_sicherheitsrisiko_melden (fait rouge dans la file unique, adressé
//     à la GF seule ; cloche « kritisch » à dispo:chefin, plafonnée ; trace « automatisch » au Verlauf) ;
//   · sicherheitBefund        : règle PURE du panneau de la GF (modèle : unfallBefund) — chaque Sicherheitsrisiko ouvert
//     de la file ; rien d'autre n'est lu (ni la personne qui l'a signalé, ni texte libre : il n'y en a pas).
//  Une écriture refusée vaut { fehler, code } : l'écran le dit, n'invente rien. Aucune donnée de paie.
// ============================================================
import { autopilotVerwAn } from "./schalter.js";

export const SICHERHEIT_ART = "sicherheitsrisiko";
/** Le profil destinataire (profil principal `drole`) : la Geschäftsführung, elle seule. */
export const SICHERHEIT_EMPFAENGER = Object.freeze(["chefin"]);
export const SICHERHEIT_OBJEKTE = Object.freeze(["schicht", "baustelle", "fahrzeug", "unterkunft", "projekt"]);
const REF_OK = /^[A-Za-z0-9_:.#|-]{1,120}$/;

async function echtesRpc(name, args) {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

export async function sicherheitsrisikoMelden(objektArt, objektRef, { rpc = echtesRpc, an = autopilotVerwAn } = {}) {
  if (!an()) return null;
  if (!SICHERHEIT_OBJEKTE.includes(objektArt) || !REF_OK.test(String(objektRef || ""))) return { fehler: true, code: "22023" };
  try { return await rpc("verw_sicherheitsrisiko_melden", { p_objekt_art: objektArt, p_objekt_ref: objektRef }); }
  catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}

const OBJEKT_WORT = { schicht: "Schicht", baustelle: "Baustelle", fahrzeug: "Fahrzeug", unterkunft: "Unterkunft", projekt: "Projekt" };
const BERLIN_TAG = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
const BERLIN_ZEIT = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hour12: false });
const tagVon = (ts) => { const d = new Date(String(ts || "")); return Number.isNaN(d.getTime()) ? "" : BERLIN_TAG.format(d); };
const zeitVon = (ts) => { const d = new Date(String(ts || "")); return Number.isNaN(d.getTime()) ? "" : BERLIN_ZEIT.format(d); };
const kurz = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t); return m ? `${m[3]}.${m[2]}.` : ""; };

/** `fakten` : la file du serveur (zwilling_fakten_lesen, déjà filtrée pour le compte) ; `heute` : jour de Berlin. */
export function sicherheitBefund({ fakten = [], heute = "" } = {}) {
  const liste = (Array.isArray(fakten) ? fakten : [])
    .filter((f) => f && f.herkunft === SICHERHEIT_ART && f.offen !== false)
    .map((f) => ({ id: String(f.id), tag: tagVon(f.erste_am), zeit: zeitVon(f.erste_am), objekt: OBJEKT_WORT[f.objekt_art] || "Objekt", ref: String(f.objekt_ref || "") }))
    .sort((a, b) => (a.tag < b.tag ? 1 : a.tag > b.tag ? -1 : 0));
  const heuteN = liste.filter((x) => x.tag === heute).length;
  return {
    titel: !liste.length ? "Kein offenes Sicherheitsrisiko" : `${liste.length} ${liste.length === 1 ? "offenes Sicherheitsrisiko" : "offene Sicherheitsrisiken"}`,
    ruhig: !liste.length,
    ruhigText: "Kein offenes Sicherheitsrisiko",
    sub: "Direkt an die Geschäftsführung: jede Meldung kommt sofort hier an, mit Glocke. Der Zwilling hat sie automatisch zugestellt.",
    zahlen: [
      { n: heuteN, text: "heute", ton: heuteN ? "rot" : "ok" },
      { n: liste.length, text: "offen", ton: liste.length ? "rot" : "ok" },
    ],
    zeilen: liste.map((x) => ({ key: `sr|${x.id}`, tag: kurz(x.tag), klein: x.zeit ? `${x.zeit} Uhr` : "", wer: `${x.objekt} ${x.ref}`.trim(), was: "",
      grund: "Sicherheitsrisiko gemeldet", warum: ["Automatisch direkt an die Geschäftsführung gemeldet; die Meldung bleibt offen, bis sie geklärt ist."], ton: "rot" })),
    listeLabel: "Gemeldete Sicherheitsrisiken",
  };
}
