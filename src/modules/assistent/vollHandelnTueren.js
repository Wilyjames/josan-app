// ============================================================
//  JOSAN VOLL · HANDELN (Z1, 13.12.2026) — clé `josan:voll_handeln_1213` : ce que l'hôte de l'assistant ajoute.
//
//  ① `gesteVoll(g, …)` : le geste « auftrag » d'une réponse de domaine, cliqué. Il NE FAIT RIEN : il rend le befehl
//    (lib/assistent/wissen/vollHandeln.gesteBefehl) que l'écran pose dans le fil ; l'aperçu se lit, et seul « Ja »
//    appelle le livre des ordres (auftragLauf.auftragAusfuehren) et les portes EXISTANTES.
//  ② `mitVollTueren(tueren)` : les deux portes du simulateur commun que l'étape 7 a DÉJÀ écrites
//    (etape7/stand.js reglerPorten : `zwilling_szenario_speichern`, `zwilling_szenario_verwerfen`), offertes au
//    livre des ordres pour « Als Szenario speichern » et son retour. Le serveur juge le droit (bureau ; « entwurf » :
//    Geschäftsführung ou Administrator). Aucune porte d'écriture neuve.
//  ③ `szenarioNachrechnen(e)` : la LECTURE `zwilling_szenario_vorschau("vertretung", …)` pour « Was wäre wenn
//    <Profil> ausfällt », puis la réponse complétée.
//  ④ J3 (13.12.2026) — `jaMessen` : la porte de MESURE que le livre des ordres appelle après chaque « Ja » exécuté
//    (auftragLauf.auftragAusfuehren : « ausgefuehrt » ou « abgebrochen ») et après un retour demandé par l'humain
//    (rueckgaengigAusfuehren : « korrigiert »). Elle appelle `zwilling_josan_ja_messen` (migration 20261213153000) :
//    le serveur déduit la ligne du catalogue, juge le droit, écrit zwilling_autonomie_messung. Elle ne règle AUCUN
//    niveau : monter au niveau 3 reste la décision de la Geschäftsführung dans le Regler. Une mesure ne bloque jamais
//    l'ordre (appelée hors du chemin, toute erreur avalée).
//  AUS : `mitVollTueren` rend `tueren` lui-même, `szenarioNachrechnen` rend `null` sans aucun appel, et aucun geste
//  « auftrag » n'existe (formulierung ne les crée que sous la clé).
// ============================================================
import { ANTWORT_FEHLT } from "../../lib/assistent/antwortFehlt.js"; import { spurJetzt, codeIstUrteil } from "../../lib/antwortSpur.js";
import { vollHandelnAn, gesteBefehl, REFUS_RECHT, auftragZeile } from "../../lib/assistent/wissen/vollHandeln.js";
import { darfSzenario, szenarioMitVorschau } from "../../lib/assistent/wissen/szenario.js";
import { STUFE } from "../../lib/assistent/auftraege.js";

export const SZENARIO_TUER = "szenarioSpeichern";
export const SZENARIO_ZURUECK_TUER = "szenarioVerwerfen";
export const JA_MESSEN_TUER = "jaMessen";
export const JA_AUSGANG = Object.freeze({ AUSGEFUEHRT: "ausgefuehrt", ABGEBROCHEN: "abgebrochen", KORRIGIERT: "korrigiert" });
const LEITUNG = new Set(["chefin", "master"]);

async function porten(rpc) {
  const { reglerPorten, refusText } = await import("../zwillingRegler/etape7/stand.js");
  const { uebungsPorten } = await import("../zwillingRegler/leitstand/uebungswelt.js");   // Q10 : Übungswelt du tutoriel = Übung, jamais annehmbar
  return { p: uebungsPorten(reglerPorten(rpc || undefined)), refusText };
}

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
/** Les ordres mesurés de cette session : lauf → Auftrag (pour qu'un retour se mesure sur le bon Auftrag). */
const GEMESSEN = new Map();
const GEMESSEN_MAX = 200;

/**
 *  ④ La mesure d'un « Ja ». `auftrag` : l'identifiant de l'Auftrag (« erinnern », « plan-schreiben:vorbereitet » …) ;
 *  `lauf` : l'identifiant de l'ordre dans le livre (auftragNeu) ; `ausgang` : JA_AUSGANG. Les ordres qui ne sont pas
 *  une ligne du catalogue (« Als Szenario speichern », relais) ne se mesurent pas.
 *  @returns `{ ok, gemessen?, stufe?, verlauf? }` — jamais d'exception.
 */
export async function jaMessen({ auftrag = null, lauf = null, ausgang = null } = {}, { rpc = null } = {}) {
  try {
    const l = lauf == null ? "" : String(lauf).trim();
    if (!l || !Object.values(JA_AUSGANG).includes(ausgang)) return { ok: false, grund: "ungueltig" };
    const roh = ausgang === JA_AUSGANG.KORRIGIERT ? GEMESSEN.get(l) : (auftrag == null ? "" : String(auftrag));
    if (!roh || !auftragZeile(roh)) return { ok: false, grund: "keine_zeile" };
    const basis = roh.replace(/:vorbereitet$/, "");
    if (ausgang === JA_AUSGANG.AUSGEFUEHRT) { GEMESSEN.set(l, roh); if (GEMESSEN.size > GEMESSEN_MAX) GEMESSEN.delete(GEMESSEN.keys().next().value); }
    const r = await (rpc || echtesRpc)("zwilling_josan_ja_messen", { p_auftrag: basis, p_lauf: l, p_ausgang: ausgang, p_vorbereitet: /:vorbereitet$/.test(roh) });
    return r && typeof r === "object" ? { ok: true, gemessen: r.neu === true, stufe: r.stufe, verlauf: r.verlauf || null } : { ok: false, grund: "leer" };
  } catch { return { ok: false, grund: "fehler" }; }
}

/** 24.12 : ces portes rendent { fehler, code } sans lever ; une écriture sans réponse n'est pas un refus. */
const stumm = (r, ab) => (!r || r.fehler) && !codeIstUrteil(r && r.code) && spurJetzt() > ab;
/** ② Les portes du livre des ordres, sous la clé. `rpc` : bancs et scène. */
export function mitVollTueren(tueren, { rpc = null } = {}) {
  if (!tueren || typeof tueren !== "object" || !vollHandelnAn()) return tueren;
  return {
    ...tueren,
    [SZENARIO_TUER]: async ({ titel, art, modus, eingaben } = {}) => {
      const { p, refusText } = await porten(rpc);
      const ab = spurJetzt(); const r = await p.speichern({ titel, art, modus, eingaben }); if (stumm(r, ab)) return { ok: false, refus: ANTWORT_FEHLT };
      if (!r || r.fehler) return { ok: false, refus: { code: String((r && r.code) || "fehler"), text: refusText(r) } };
      return { ok: true, id: r.id || null, modus };
    },
    [SZENARIO_ZURUECK_TUER]: async ({ ergebnis } = {}) => {
      const id = ergebnis && ergebnis.id;
      if (!id) return { ok: false, refus: { code: "ohne_id", text: "Das Szenario ist nicht bekannt; es wird nichts verworfen." } };
      const { p, refusText } = await porten(rpc);
      const ab = spurJetzt(); const r = await p.verwerfen(id); if (stumm(r, ab)) return { ok: false, refus: ANTWORT_FEHLT };
      if (!r || r.fehler) return { ok: false, refus: { code: String((r && r.code) || "fehler"), text: refusText(r) } };
      return { ok: true, id };
    },
    [JA_MESSEN_TUER]: (m) => jaMessen(m, { rpc }),
  };
}

/** Le befehl « Als Szenario speichern » : un pas, la porte du simulateur ; « Übung » pour le bureau, « Entwurf » pour la Leitung. */
export function szenarioBefehl(g, { kontext = null } = {}) {
  if (!darfSzenario(kontext)) return { refus: REFUS_RECHT };
  const s = g && g.szenario;
  if (!s || !s.eingaben || !s.art) return { refus: { code: "unbekannt", text: "Dieses Szenario kennt Josan nicht." } };
  const modus = LEITUNG.has(kontext.drole) && s.art !== "baustelle_stopp" ? "entwurf" : "training";   // J3 : un Baustellen-Stopp reste une Übung (le serveur le refuse en Entwurf)
  const text = s.art === "baustelle_stopp" ? "Den Baustellen-Stopp als Übung im Regler speichern — entschieden wird im Plan, eine Übung ändert nichts"
    : modus === "entwurf"
    ? "Das Szenario als Entwurf im Regler speichern — angewendet wird erst dort, mit eigenem Ja"
    : "Das Szenario als Übung speichern — eine Übung ändert nichts";
  const titel = `Szenario: ${String(s.titel || "").slice(0, 100)}`;
  return {
    satz: titel,
    befehl: {
      titel: "Als Szenario speichern", fehlt: [], ausWissen: true, lesart: { roh: titel },
      auftrag: { id: "szenario-speichern", titel: "Als Szenario speichern", stufe: STUFE.AUSFUEHREN,
        schritte: [{ porte: SZENARIO_TUER, args: { titel, art: s.art, modus, eingaben: s.eingaben }, text }],
        vorschau: [text, "Den Vorgang im Verlauf eintragen"] },
    },
  };
}

/** ① Le geste cliqué → `{ befehl, satz }` ou `{ refus }`. Rien n'est écrit. */
export function gesteVoll(g, { tueren = null, kontext = null, welt = null } = {}) {
  return gesteBefehl(g, { tueren: mitVollTueren(tueren), kontext, welt, szenarioBefehl });
}

/** ③ La lecture du simulateur commun pour un scénario de profil. `null` sans scénario à rechercher, ou AUS. */
export async function szenarioNachrechnen(e, { rpc = null } = {}) {
  const a = e && e.antwort;
  if (!vollHandelnAn() || !a || !a.szenario || !a.szenario.rechnen) return null;
  try {
    const { p, refusText } = await porten(rpc);
    const v = await p.vorschau(a.szenario.art, a.szenario.eingaben);
    return szenarioMitVorschau(e, v, { refusText });
  } catch {
    return szenarioMitVorschau(e, { fehler: true }, {});
  }
}
