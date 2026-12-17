// DISSECTION-5 (16.12.2026) — les motifs d'écriture que le banc D5 cherche dans le code du périmètre.
// Un seul endroit : le banc (tests/ablaeufe-1216/d5-abdeckung.test.mjs) relit le code avec ces motifs et exige que
// chaque occurrence « fichier:ligne » figure dans docs/ablaeufe-1216/dissection/D5.json (un geste ou une technique).
// Rien ici ne vient de D5.json : les motifs sont tirés du code (portes RPC qui écrivent, KV, cloches, Verlauf, plan,
// stockage du navigateur, fonctions serveur appelées).

export const PERIMETER = [
  "src/modules/zwillingRegler", "src/modules/zwillingZustand", "src/modules/zwillingMa", "src/modules/zwillingRechner",
  "src/modules/ketten", "src/modules/autopilotPlanung", "src/modules/planspiel1215", "src/modules/erfahrung",
  "src/modules/diagnose", "src/lib/autopilot", "src/lib/zwilling", "src/lib/ketten", "src/lib/erfahrung",
];

// Les RPC dont le corps (dernière définition dans supabase/migrations) écrit : insert / update / delete, ou délègue à
// une RPC qui écrit (zwilling_leitstand_soll_setzen → zwilling_soll_setzen ; zwilling_fakten_lesen pose une Klingel).
export const RPC_SCHREIBEND = [
  "autopilot_planung_melden", "divergenz_marke_aufheben", "n3_prognose_ist_merken", "netz_steuerung_anwenden",
  "netz_steuerung_simulation_melden", "netz_steuerung_zurueck", "netz_pause_fragt_setzen", "netz_pause_fragt_fortsetzen",
  "papierkorb_wiederherstellen", "zwilling_ausfall_melden", "zwilling_autonomie_melden", "zwilling_autonomie_setzen",
  "zwilling_eine_hand_messen", "zwilling_ereignis_melden", "zwilling_fakten_lesen", "zwilling_fakten_melden",
  "zwilling_frist_setzen", "zwilling_katalog_setzen", "zwilling_kette_woche_schreiben", "zwilling_messung_geste_setzen",
  "zwilling_messung_stunden_setzen", "zwilling_profil_traeger_setzen", "zwilling_profilziel_soll_setzen",
  "zwilling_prognose_schreiben", "zwilling_regler_soll_setzen", "zwilling_selbststaendigkeit_setzen", "zwilling_soll_setzen",
  "zwilling_leitstand_soll_setzen", "zwilling_stufe5_rueckgaengig", "zwilling_stufe5_setzen", "zwilling_szenario_angewendet",
  "zwilling_szenario_annehmen", "zwilling_szenario_speichern", "zwilling_szenario_uebernehmen", "zwilling_szenario_verwerfen",
  "zwilling_vertretung_setzen", "zwilling_vorwarnung_melden",
];

export const MUSTER = [
  // un nom de RPC écrivante passé à un appel : rpc("…" / t("…" / tor("…" / call("…"
  { id: "rpc", re: new RegExp(`\\(\\s*["'](${RPC_SCHREIBEND.join("|")})["']`) },
  { id: "rpc_konst", re: /\.rpc\(DIVERGENZ_AUFHEBEN_RPC/ },
  { id: "kv", re: /\bsSet\(/ },
  { id: "verlauf", re: /\blogEreignis\(/ },
  { id: "glocke", re: /\b(notificationsRepository|repo|m\.repo)\.(sende|sendeAlle|zurueckziehen|zurueckziehenAlle)\(/ },
  { id: "repo", re: /\b(\w+Repository|R|leitungRepo|dokumentAblage|sa|dz)\.(writeWeekZusammengefuehrt|todoSpeichern|todoLoeschen|erledigen|faktVorschlagen|entscheidungZuruecknehmen|entscheidungAufschubZuruecknehmen|festhalten|lehreSchreiben|lehreSchliessen|lehreWiederoeffnen|vorbereiten|starten|freigeben|schrittAusfuehren|schrittZurueckziehen|abbrechen|schrittWiederholen|tauschUmsetzen|speichern|entscheiden|nachfuehren|bearbStatusSetzen)\(/ },
  { id: "porte", re: /\b(P|p|LP|P5|porten|lp)\.(setzen|zurueck|sollSetzen|fristSetzen|autonomieSetzen|speichern|annehmen|uebernehmen|angewendet|verwerfen|autonomieMelden|gesteSetzen|profilSetzen|bedingungSetzen|stundenSetzen|historieSchreiben|prognoseSchreiben|vorwarnungMelden)\(/ },
  { id: "porte_fn", re: /\b(zeileSetzen|vertretungSetzen|traegerSetzen|tSetzen|vSetzen|setzen|speichern|planLvMelden|aktionenAnwenden|fgFragen|fgJa|abbrechenGeste|wiederholenGeste|ersatzAbgelehntWeiter|lnPlanVerbinden|abweichungFotoAblegen|s\.setzen)\(\s*\{?\s*(profil|id|ketteId|kette|keys|woche|s|\[\.\.\.wahl\]|p\.profil|!an|a\.id|x\.profil|week)\b/ },
  { id: "planspiel_ja", re: /\.ja\(\s*(eingabe|f\.e\.eingabe|eintrag\.rueck)/ },
  { id: "edge", re: /functions\.invoke\(\s*["']backfill["']/ },
  { id: "browser", re: /\b(localStorage|sessionStorage)\.(setItem|removeItem)\(/ },
];

/** Une ligne de commentaire pur ne compte pas. */
export const istKommentar = (zeile) => /^\s*(\/\/|\*|\/\*)/.test(zeile);
/** Fichiers exclus : bancs, données générées (JSON, *.gen.json), docs. planspiel.gen.js reste lu (son stockage local). */
export const ausgeschlossen = (pfad) => /(__tests__|\.test\.|\.json$|\.md$|\.css$)/.test(pfad);
