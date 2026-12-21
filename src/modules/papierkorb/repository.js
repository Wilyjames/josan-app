// ============================================================
//  EXT-21 · 28.10.2026 — le Papierkorb : lire (RLS) et restaurer (RPC).
//  Le client n'écrit jamais la table : la seule écriture est la porte
//  `papierkorb_wiederherstellen` (serveur, droit vérifié là-bas).
// ============================================================
// supabase.js touche `window` au chargement : chargé au premier appel, pas à l import
// (les bancs de l écran Verwaltung tournent sous Node).
const client = async () => (await import("../../supabase.js")).supabase;

export const PAPIERKORB_LIMIT = 200;
export const PAPIERKORB_QK = ["papierkorb"];

// `daten` peut peser (tabellen) : seuls les deux mots de « was » montent. M9 (03.12) OF-1 : + les deux réglages LN d'un projet (null ailleurs), pour le refus clair avant l'appel.
const SPALTEN = "id, domaene, teil, eintrag_id, vorlage:daten->>vorlage, akte:daten->>akte, titel:daten->>titel, name:daten->>name, nummer:daten->>nummer, betreff:daten->>betreff, nr:daten->>nr, pnr:daten->>pnr, projektId:daten->>projektId, lnModus:daten->>ln_modus, lnUnterschrift:daten->>unterschrift_vor_freigabe, bezeichnung, entfernt_am, rolle, grund, quelle, wiederhergestellt_am";

export async function papierkorbLesen(grenze = PAPIERKORB_LIMIT) {
  const { data, error } = await (await client()).from("papierkorb").select(SPALTEN)   // AUDIT 11.11 : la profondeur demandée par l'écran (« Ältere Einträge laden »), bornée ; l'id départage deux lignes de la même seconde (ordre stable d'une lecture à l'autre)
    .order("entfernt_am", { ascending: false }).order("id", { ascending: true }).limit(Math.min(Math.max(Math.trunc(+grenze) || PAPIERKORB_LIMIT, 1), 5000));
  if (error) throw error;
  return data || [];
}

export async function papierkorbWiederherstellen(id) {
  const { data, error } = await (await client()).rpc("papierkorb_wiederherstellen", { p_id: id });
  if (error) throw error;
  return data || { ok: false };
}

/** RETEST-355 R5 (29.10.2026) : la porte écrit « wiederhergestellt von … » dans
 *  la table du journal (event_log). Tant que le Verlauf de ce poste lit encore
 *  le KV (mode « kv » ou « dual », VERLAUF migre en dernier), cette ligne n'y
 *  apparaissait pas : seule la suppression se lisait. Hors mode « tables », le
 *  client pose donc la même ligne au journal qu'il lit ; en « tables » le
 *  serveur l'a déjà écrite, rien n'est doublé. Domaine : celui de la porte. */
export const PAPIERKORB_VERLAUF_DOMAENE = (d) =>
  d === "plan" ? "plan" : d === "ln" ? "ln" : (d === "antraege" || d === "sonstige_antraege") ? "antraege" : "verwaltung";

export async function papierkorbVerlaufNachziehen(roh, was) {
  if (!roh) return null;
  const { verlaufModus, verlaufNurEinfuegen } = await import("../../lib/verlaufTabelle.js");
  if (verlaufModus() === "tables" || verlaufNurEinfuegen()) return null;   // K4-KOLL-EVENTLOG : en insert seul, la ligne serveur suffit (lue par la table)
  const { logEreignis } = await import("../../lib/verlauf.js");
  return logEreignis({ domaene: PAPIERKORB_VERLAUF_DOMAENE(roh.domaene), aktion: "papierkorb_wiederhergestellt",
    ref: roh.id, vorher: "im Papierkorb", nachher: "wiederhergestellt" + (was ? `: ${was}` : ""),
    grund: roh.grund || null, details: { papierkorb_id: roh.id, domaene: roh.domaene, eintrag_id: roh.eintrag_id || null } });
}

// ============================================================
//  QCM K12.8b (Inhaber-Entscheid 30.10.2026) — DER AUSDRÜCKLICHE GRIFF.
//  « bouton « Supprimer définitivement » réservé à l'administrateur »
//
//  Die Porte gibt es seit EXT-21 (`papierkorb_leeren`, 20261030270000) und
//  sie urteilt selbst: ohne die Rolle 'administrator' wirft sie 42501. Was
//  fehlte, war der Weg dorthin — der Schirm hatte keinen Knopf, und die
//  Kopfzeile der Ansicht schrieb es auch so hin: « pas de vidage ».
//
//  Der Client schreibt die Tabelle nie selbst; hier steht nur der Aufruf
//  und die Zeile im Verlauf, aus demselben Grund wie bei der
//  Wiederherstellung: solange der Verlauf dieses Postens noch das KV liest
//  (Modus « kv » oder « dual »), schreibt der Server seine Zeile dorthin
//  nicht, und die Tat wäre im Journal, das der Posten liest, unsichtbar.
//  Eine endgültige Löschung, die niemand im Verlauf findet, ist genau die
//  Zeile, die später niemand erklären kann.
// ============================================================

// REVUE PK-7 (décision n° 23) : la porte neuve ARCHIVE et écrit le journal (20261111302000) ;
// tant qu'elle manque au serveur (PGRST202 / 42883 / 404), l'ancienne porte, et le poste écrit le journal.
const porteFehlt = (e, status) => !!e && (e.code === "PGRST202" || e.code === "42883" || status === 404);
export async function papierkorbEndgueltigLoeschen(id) {
  const sb = await client();
  const neu = await sb.rpc("papierkorb_endgueltig_archivieren", { p_id: id });
  if (!neu.error && neu.data && typeof neu.data === "object") {
    const d = neu.data;
    return { ok: d.ok === true, gefunden: d.gefunden === true, archiviert: d.archiviert === true, protokolliert: d.protokolliert === true };
  }
  if (neu.error && !porteFehlt(neu.error, neu.status)) throw neu.error;
  const { data, error } = await sb.rpc("papierkorb_leeren", { p_id: id });
  if (error) throw error;
  return { ok: data === true, gefunden: data === true, archiviert: false, protokolliert: false };
}

/** AUDIT 11.11.2026 : NICHT dieselbe Regel wie `papierkorbVerlaufNachziehen` — `papierkorb_leeren`
 *  (20261030270000) schreibt KEINE Zeile ins event_log ; der Posten legt sie in JEDEM Modus nach. Das
 *  Literal `papierkorb_endgueltig_geloescht` steht AN DER TÜR (Wache k1676),
 *  und sein deutsches Label in modules/verlauf/aktionen.js. */
export async function papierkorbEndgueltigVerlaufNachziehen(roh, was) {
  if (!roh) return null;
  const { verlaufModus } = await import("../../lib/verlaufTabelle.js");   // AUDIT 11.11 : in « tables » — Prod — kehrte die Funktion HIER leer zurück, und die endgültige Löschung stand in KEINEM Verlauf.
  const modus = verlaufModus();   // nur noch für die Diagnose (details.verlauf_modus) ; `logEreignis` wählt den Weg selbst : KV, dual oder die Tür der Tabelle
  const { logEreignis } = await import("../../lib/verlauf.js");
  return logEreignis({ domaene: PAPIERKORB_VERLAUF_DOMAENE(roh.domaene), aktion: "papierkorb_endgueltig_geloescht",
    ref: roh.id, vorher: "im Papierkorb", nachher: "endgültig gelöscht" + (was ? `: ${was}` : ""),
    grund: roh.grund || null, details: { papierkorb_id: roh.id, domaene: roh.domaene, eintrag_id: roh.eintrag_id || null, verlauf_modus: modus } });
}
/** PK-7/PK-12 : après le geste, la ligne du Verlauf — sauf si la porte neuve l'a écrite LÀ où ce poste lit. */ const verlaufLiestTabelle = async () => { const v = await import("../../lib/verlaufTabelle.js"); return v.verlaufModus() === "tables" || v.verlaufNurEinfuegen(); };
export async function papierkorbEndgueltigNachziehenWennNoetig(antwort, roh, was) {
  if (!antwort || !antwort.ok || (antwort.protokolliert && await verlaufLiestTabelle())) return null;   // PK-12 : en « kv »/« dual » le poste lit le KV, la ligne serveur y est invisible (même règle que R5)
  return papierkorbEndgueltigVerlaufNachziehen(roh, was);
}
