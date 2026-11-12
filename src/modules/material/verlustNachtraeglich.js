// ============================================================
//  H-MAT-VERLUST (12.11.2026, hotfix du propriétaire, porteur M1.ba-05) —
//  « signaler la perte d'un matériel, même sur une Baustelle passée ».
//
//  Avant : la perte ne se signalait que PAR LIGNE de sortie
//  (MaterialVerfolgung.jsx:762 `verlustMelden`), et seulement tant qu'il
//  restait quelque chose dehors. Une perte constatée APRÈS le retour, ou sur
//  une Baustelle terminée, n'avait aucune porte.
//
//  La règle :
//   a) une sortie encore OUVERTE sur (Baustelle, Artikel) → `verlustBuchen`,
//      la porte d'aujourd'hui, sans rien changer à sa règle ;
//   b) aucune sortie ouverte → une écriture « Verlust (nachträglich) » dans
//      SON tiroir (`verlusteNachtraeglich`, jamais `bewegungen` : artikelStand
//      compterait tout type inconnu comme une SORTIE, cf. repository.js:100-122).
//      Le Bestand baisse ; elle est datée du jour où on la déclare (aucune
//      semaine passée, aucun mois clos réécrit) ; la date de constatation et
//      la date supposée de la perte sont NOTÉES, pas appliquées.
//
//  Interrupteur `read_from["material:verlust_nachtraeglich"] = "an"`, standard
//  AUS : éteint, aucun bouton, l'écran d'aujourd'hui à l'identique
//  (docs/schalter/material-verlust-nachtraeglich.md).
//  Porte serveur : public.material_verlust_nachtraeglich (migration 20261112418401),
//  qui rejuge le droit, le motif et la quantité sous le verrou de state:material.
// ============================================================
import { clean } from "../../lib/format.js";
import { artikelStand, mengeZahl, normName } from "./logic.js";
import { schalterAn } from "../../data/backendFlag.js";

export const VERLUST_SCHALTER = "material:verlust_nachtraeglich";
export const VERLUST_TUER = "material_verlust_nachtraeglich";
export const VERLUST_NACHTRAEGLICH_WORT = "Verlust (nachträglich)";
export const VERLUST_TEXTE = Object.freeze({
  titel: "Material als verloren melden",
  knopf: "Verlust melden",
  grundPflicht: "Der Grund des Verlusts ist Pflicht",
  baustellePflicht: "Baustelle wählen",
  artikelPflicht: "Artikel wählen",
  mengeNull: "Menge muss größer 0 sein",
  mehrAlsLager: "So viel ist nicht im Lager — höchstens {max}",
  offen: "Auf dieser Baustelle ist noch {menge} draußen — der Verlust wird über diese Ausgabe gebucht.",
  nachtraeglich: "Keine offene Ausgabe auf dieser Baustelle — der Verlust wird nachträglich gebucht: der Lagerbestand sinkt, keine vergangene Woche wird geändert.",
  datumZukunft: "Das Datum liegt in der Zukunft",
  bereitsStorniert: "Dieser Verlust ist bereits storniert",
  stornoGrund: "Der Grund des Stornos ist Pflicht",
});
export const verlustText = (k, werte = {}) => String(VERLUST_TEXTE[k] || k).replace(/\{(\w+)\}/g, (_, x) => (x in werte ? String(werte[x]) : "{" + x + "}"));

/** Le seul lecteur de l'interrupteur (standard AUS). `an` force la valeur (bancs). */
export function verlustNachtraeglichAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(VERLUST_SCHALTER) === true; } catch { return false; }
}

/** Toutes les Baustellen où l'on peut constater une perte : celles du plan (passées comprises)
 *  et celles du registre du matériel (terminées comprises), sans doublon (normName), triées. */
export function verlustBaustellen({ bewegungen = [], weeks = [], verluste = [] } = {}) {
  const roh = [];
  for (const b of bewegungen || []) if (b && clean(b.baustelle)) roh.push(clean(b.baustelle));
  for (const v of verluste || []) if (v && clean(v.baustelle)) roh.push(clean(v.baustelle));
  for (const w of weeks || []) for (const bl of (w && w.blocks) || []) {
    for (const t of (bl && bl.titles) || []) if (clean(t)) roh.push(clean(t));
    for (const d of (bl && bl.days) || []) if (d && clean(d.baustelle)) roh.push(clean(d.baustelle));
  }
  const seen = new Map();
  for (const n of roh) { const k = normName(n); if (k && !seen.has(k)) seen.set(k, n); }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, "de"));
}

/** Ce qui est encore dehors pour (artikel, Baustelle) et ce qui est au Lager, à la règle du module. */
export function verlustLage(artikel, bewegungen, baustelle, { verbrauch = null } = {}) {
  if (!artikel) return { draussen: 0, imLager: 0 };
  const stand = artikelStand(artikel, bewegungen || [], { verbrauch });
  const key = Object.keys(stand.jeBaustelle || {}).find((k) => normName(k) === normName(baustelle));
  return { draussen: key ? Math.max(0, stand.jeBaustelle[key]) : 0, imLager: Math.max(0, stand.imLager || 0) };
}

/** Le dernier porteur connu de l'article sur cette Baustelle (proposé, jamais imposé). */
export function verlustEmpfaengerVorschlag(bewegungen, artikelId, baustelle) {
  const l = (bewegungen || []).filter((b) => b && b.typ === "ausgabe" && b.artikelId === artikelId
    && normName(b.baustelle) === normName(baustelle) && clean(b.empfaenger) && !b.storniert)
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
  return l.length ? { name: clean(l[0].empfaenger), id: clean(l[0].empfaengerId) || null } : null;
}

/** Contrôle d'une déclaration nachträglich (le client ; la porte serveur rejuge). Rend le message ou null. */
export function verlustNachtraeglichFehler({ artikel, baustelle, menge, grund, imLager, feststellung, vermutet, heute }) {
  if (!artikel) return VERLUST_TEXTE.artikelPflicht;
  if (!clean(baustelle)) return VERLUST_TEXTE.baustellePflicht;
  const m = mengeZahl(menge);
  if (!(m > 0)) return VERLUST_TEXTE.mengeNull;
  if (!clean(grund)) return VERLUST_TEXTE.grundPflicht;
  if (m > (Number(imLager) || 0)) return verlustText("mehrAlsLager", { max: Number(imLager) || 0 });
  for (const d of [feststellung, vermutet]) if (clean(d) && heute && clean(d) > heute) return VERLUST_TEXTE.datumZukunft;
  return null;
}

// ---------- la porte serveur (même forme que uebergabeTuer.js) ----------
const OHNE_RPC = (error, status) => !!error && (error.code === "PGRST202" || error.code === "42883" || status === 404 || error.status === 404);
/** Envoie la déclaration. Rend { gesendet: true, version } · { fehlt: true } (porte absente : repli sur
 *  le chemin du client) ; un refus du serveur JETTE avec son message allemand et son code. */
export async function verlustTuerSenden({ eintrag, audit = null, client = null } = {}) {
  let sb = client;
  if (!sb) { try { sb = (await import("../../supabase.js")).supabase; } catch { return { fehlt: true }; } }
  if (!sb || typeof sb.rpc !== "function") return { fehlt: true };
  const { data, error, status } = (await sb.rpc(VERLUST_TUER, { p_eintrag: eintrag, p_audit: audit })) || {};
  if (!error) return { gesendet: true, version: data && data.version != null ? Number(data.version) : null, bestand: data && data.bestand };
  if (OHNE_RPC(error, status)) return { fehlt: true };
  const f = new Error(error.message || "Verlust abgelehnt"); f.code = error.code; f.status = status;
  throw f;
}
