// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — LA SELBSTSTÄNDIGKEIT DU ZWILLING : un seul réglage 1–5 (le client).
//  Serveur : zwilling_selbststaendigkeit_lesen / zwilling_selbststaendigkeit_setzen (migration 20261214120200), sous la clé
//  maîtresse zwilling:autopilot_1214. AUS : la carte n'est jamais montée, rien n'est lu (autopilotMeisterAn).
//  Concept §14 (niveaux 1–5), §15 (« une page, trois réglages au plus ») : un choix, un aperçu, un « Ja ».
// ============================================================
import { autopilotMeisterAn, autopilotNachReglung } from "../../../lib/autopilot/autopilot.js"; import { vorabRuf, REGEL } from "../../../lib/refusVorab1218.js"; import { schalterAn } from "../../../lib/schalterKarte.js"; import { leserAn } from "../../../lib/vernetzung/leser.js"; import { lesbarAn, AUTONOMIE_WORT } from "../../../lib/hotfixLesbar1215.js"; import { katalogSatz } from "../../../lib/lesbarZahlen1215.js"; import { chiffresReglerAn, vorschauOhneDoppel, katalogSatzKlar } from "../../../lib/hotfixChiffresRegler1215.js"; import { automatikAlleAn, heuteAlleLesen } from "../../../lib/hotfixAutomatikAlle1216.js"; import { selbstRueckVersionAn } from "../../../lib/zweiTabs1218/schalter.js";   // RACCORD C1 §1 (fix:selbst_rueckgaengig_1218)

export const selbstAn = () => autopilotMeisterAn();

/** Les cinq niveaux, une phrase simple chacun (ordre de la propriétaire, 14.12). */
export const SELBST_STUFEN = Object.freeze([
  { n: 1, satz: "Ich informiere" },
  { n: 2, satz: "Ich schlage vor" },
  { n: 3, satz: "Ich mache es nach deinem Ja" },
  { n: 4, satz: "Ich mache es selbst, du kannst widersprechen" },
  { n: 5, satz: "Ich passe auch meine Schwellen an" },
]);

/** Les bereiche réglables, dans l'ordre de la page (Lohn n'en est pas un : immer Stufe 1). */
export const SELBST_BEREICHE = Object.freeze({
  planung: "Planung", terrain: "Mitarbeiter & Baustelle", leistung: "Leistungsnachweise", projekte: "Projekte", geld: "Geld",
  ressourcen: "Ressourcen", konformitaet: "Verwaltung & Nachweise", kommunikation: "Kommunikation", ablaeufe: "Abläufe & Netz",
  zentral: "Zentrale",
});

export const SELBST_TEXT = Object.freeze({
  marke: "Selbstständigkeit",
  titel: "Wie selbstständig arbeitet dein Zwilling?",
  satz: "Ein Schritt genügt: wähle die Stufe und sag Ja. Lohn bleibt immer bei dir.",
  ja: "Ja, so einstellen",
  bereich: "Für einen Bereich anders",
  bereichZu: "Bereiche schließen",
  wieGlobal: "Wie überall",
  lohn: "Lohn",
  lohnFest: "immer Stufe 1",
  experte: "Für Fachleute: jede Zeile einzeln",
  gespeichert: "Eingestellt.",
  nurGf: "Nur die Geschäftsführung stellt das ein.",
});

// fix:autonomie_ohne_deckel_1221 (C2-GARDES-RETRAIT-4, point 8, 22.12) : AN → Lohn n'est plus « immer Stufe 1 » : il suit
// « für alle Bereiche » ou son Bereich « lohn » (accepté par zwilling_selbststaendigkeit_setzen sous la même clé, migration 20261221090000).
// AUS : textes et liste d'hier, à l'octet.
export const OHNE_DECKEL_SCHLUESSEL = "fix:autonomie_ohne_deckel_1221";
export const selbstOhneDeckelAn = () => { try { return schalterAn(OHNE_DECKEL_SCHLUESSEL) === true; } catch { return false; } };
export const SELBST_TEXT_OHNE_DECKEL = Object.freeze({ satz: "Ein Schritt genügt: wähle die Stufe und sag Ja.", lohnFest: "wie überall, oder im eigenen Bereich" });
/** Les bereiche réglables : clé AN → Lohn en plus. */
export const selbstBereiche = () => (selbstOhneDeckelAn() ? { ...SELBST_BEREICHE, lohn: "Lohn" } : SELBST_BEREICHE);
/** Les textes de la page : clé AN → satz et lohnFest sans « immer Stufe 1 ». */
export const selbstText = () => (selbstOhneDeckelAn() ? { ...SELBST_TEXT, ...SELBST_TEXT_OHNE_DECKEL } : SELBST_TEXT);

const GRUND = { lohn: "Lohn", projekte: "Projekte", eigene: "deine Zeilen", zeilen: "einzeln eingestellte Zeilen", bereich: "Bereiche", stufe: "deine Stufe" };

/** « N Aktionen laufen von allein · M bleiben bei dir: Lohn, Projekte, deine Zeilen » — pur ; N, M COMPTÉS par le serveur (zwilling_selbst_vorschau, count(*) sur zwilling_katalog), jamais écrits ici (A23 : les 661/104 d'avant AUTO-MAX étaient un exemple périmé). */
export function vorschauSatz(v, heute = undefined) {   // hotfix:lesbar_1215 (K12, R56) : `heute` = la lecture de netz_automatik_heute() ; donnée, la phrase dit aussi « K Katalogeinträge, heute X ausgeführt » (K = aktionen lu, X = la trace du jour)
  if (!v || typeof v !== "object" || !Number.isFinite(v.allein)) return ""; const klar = chiffresReglerAn(); if (klar) v = vorschauOhneDoppel(v); const katSatz = klar ? katalogSatzKlar : katalogSatz;   // hotfix:chiffres_regler_1215 : « nach deinem Ja » plus compté dans « bleiben » ; « N Aktionen im Katalog » (AUS : la phrase d'aujourd'hui)
  const gruende = Object.entries(v.warum || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([k]) => GRUND[k] || k);
  const allein = lesbarAn() ? `${v.allein} ${v.allein === 1 ? "Aktion darf" : "Aktionen dürfen"} von allein laufen (${AUTONOMIE_WORT.eingestellt})` : `${v.allein} ${v.allein === 1 ? "Aktion läuft" : "Aktionen laufen"} von allein`;
  const bleiben = v.bleiben ? ` · ${v.bleiben} ${v.bleiben === 1 ? "bleibt" : "bleiben"} bei dir${gruende.length ? `: ${gruende.join(", ")}` : ""}` : "";
  const ja = v.nach_ja ? ` · ${v.nach_ja} nach deinem Ja` : "";
  return `${allein}${ja}${bleiben}${lesbarAn() && heute !== undefined && katSatz(v, heute) ? ` · ${katSatz(v, heute)}` : ""}`;
}

async function echtesRpc(name, args) {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** Ces deux lectures, le serveur ne les donne qu'à la Leitung : les autres ne demandent pas (refusVorab1218.js), même refus. */
const NUR_LEITUNG = new Set(["netz_automatik_heute", "zwilling_automatik_alle_heute"]);
/** Les portes (bancs : `rpc` remplacé). Refus : { fehler: true, code }. */
export function selbstPorten(rpc = echtesRpc) {
  const tor = async (n, a) => {
    try { const d = await (NUR_LEITUNG.has(n) ? vorabRuf(n, REGEL.AUTOMATIK_HEUTE, () => rpc(n, a)) : rpc(n, a)); return d == null ? { fehler: true, code: "" } : d; }
    catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
  };
  return {
    lesen: () => tor("zwilling_selbststaendigkeit_lesen", {}),
    ...(selbstRueckVersionAn() ? { zuruecknehmen: ({ stufe, bereich = null, version }) => tor("zwilling_selbststaendigkeit_zuruecknehmen", { p_stufe: stufe, p_domaene: bereich, p_version_erwartet: version }).then((r) => { if (r && !r.fehler && leserAn()) autopilotNachReglung(); return r; }) } : {}),   // RACCORD C1 §1 : le retour d'un Stopp, refusé (40001) si la version a bougé ; AUS : aucune porte de plus
    setzen: ({ stufe, bereich = null }) => (leserAn() ? tor("zwilling_selbststaendigkeit_setzen", { p_stufe: stufe, p_domaene: bereich, p_grund: null }).then((r) => { if (r && !r.fehler) autopilotNachReglung(); return r; }) : tor("zwilling_selbststaendigkeit_setzen", { p_stufe: stufe, p_domaene: bereich, p_grund: null })), ...(lesbarAn() ? { heute: () => (automatikAlleAn() ? heuteAlleLesen((n) => tor(n, {})) : tor("netz_automatik_heute", {})) } : {}),   /* FIX-CHIFFRES 16.12 G14 (hotfix:automatik_alle_1216) : aussi les journaux des autopilotes ; AUS : la porte d'hier */   // hotfix:lesbar_1215 (K12, R56) : la trace du jour, le compteur de la carte Autopilot (AUS : aucune porte)   // VERNETZUNG V2 (17.12) : clé vernetzung:leser_1217 AN → niveaux relus après le réglage (setzen)
  };
}

// ============================================================
//  L'ACCROCHE POUR UN INTERRUPTEUR DE FENÊTRE (interface AUTO-1214, pour les fenêtres de domaine) — ex. AUTO-TERRAIN
//  « Eskalation an die GF », éteint par défaut. Une fenêtre enregistre UN interrupteur ; la page « Selbstständigkeit » le
//  montre sous les cinq choix (Geschäftsführung seule, un clic = un geste, la porte de la fenêtre écrit et journalise).
//  { id: "terrain:eskalation_gf", bereich: "terrain", titel, satz, lesen: async () => boolean, setzen: async (an) => ({ fehler? }) }
//  Clé maîtresse AUS : rien n'est montré (selbstAn). Aucune valeur par défaut « an » : lesen() rend false tant que la fenêtre
//  n'a rien posé.
// ============================================================
const zusatz = new Map();
export function selbstSchalterRegistrieren(s) {
  if (!s || typeof s !== "object" || !/^[a-z]+:[a-z0-9_]{2,60}$/.test(String(s.id || "")) || typeof s.lesen !== "function" || typeof s.setzen !== "function") return false;
  zusatz.set(s.id, Object.freeze({ id: s.id, bereich: String(s.bereich || ""), titel: String(s.titel || ""), satz: String(s.satz || ""), lesen: s.lesen, setzen: s.setzen }));
  return true;
}
export const selbstSchalterListe = () => [...zusatz.values()];
/** Bancs seulement. */
export function selbstSchalterLeeren() { zusatz.clear(); }
