// ============================================================
//  SRV2-SCHNELL (23.12.2026) — DIE ÖFFNUNG IN EINER ANFRAGE, LOSGESCHICKT VOM TOR. Schlüssel josan:oeffnung_buendel_1223, aus.
//  Zwischen dem gelesenen Profil und dem Code der App vergeht auf dem Telefon über eine Sekunde, in der niemand liest. Hier geht in dieser Zeit
//  oeffnung_buendel_lesen (20261223632000) hinaus ; oeffnungsFenster.js verteilt die Antwort, sobald die App liest. Klein gehalten : es liegt im ersten Paket.
//  Fehlt die Funktion, ist ein Schlüssel aus, kommt nichts oder zu spät : jeder liest wie bisher. Nichts wird auf dem Gerät aufgehoben.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const BUENDEL = "oeffnung_buendel_lesen", BUENDEL_SCHALTER = "josan:oeffnung_buendel_1223", VORAB_MS = 10000;
const st = (t) => t.split(" ").map((x) => "state:" + x);
/** Gemessen in der montierten App, fünf Profile, fast gleich. Nicht dabei : der Katalog der Dokumente (zu groß), was schreibt oder klingelt, die erste Lesung der Lage (sie soll allein zuerst da sein). */
const TEILE = [
  { f: "app_state", k: ["app:demoglobal", "plan:index", "app:ui", "app:stammdaten", ...st("lohnkonfig lohnkonditionen lohnsaetze conf conf2 lohn finanzen lohnabschluss abschluss brett brettack anwesen showroom durchfuehrung zeitbefunde anschlaege anschlag_lesungen verwaltung nichtkonformitaeten lohneinstellungen ketten")] },
  { f: "app_state", k: st("notation lnklaerung planungsfaelle ln_postfach unterkunft distanzmatrix fahrgemeinschaften fahrgemeinschaft woerterbuch lehren projekte nachtraege smart-bilanz material fuhrpark chatindex fuelreq baustellenfotos lohnexporte dateien_archiv dateien_status notifv2 unterkunft_zuordnungen unterkunft_entscheidung_regeln unterkunft_vertraege unterkunft_probleme unterkunft_regeln unterkunft:elmarke fahrgemeinschaft_vorschlaege projektierung_index kaskade_journal datencenter wa_ohne") },
  { f: "kv_tabellen_lesen", k: st("antraege hinweise wa msgs fuelwk qualis rechnreg ln ist verf psaq dispoprofiles dispomsgs sonstige_antraege warueck erinner dokumentregister dokumentregister_zeiger dossiers rechnungzuordnung koordination notifstatus dokumentationen personalakte unterkunft_entscheidungen") },
  { f: "app_state_eigen_viele_lesen", k: ["app:stammdaten", ...st("zeitbefunde notation lnklaerung chatindex material fuhrpark fuelreq verwaltung")], ganz: true },   // Z1 24.12 (20261224010100) : der eigene Teil nur, wo die ganze Zeile verweigert ist
  { f: "plan_wochen" },
  ...["zwilling_ablauf_stufen_lesen", "zwilling_schutz_regler_lesen", "zwilling_fristen_wirksam", "zwilling_katalog_stand", "tagesbericht_vorrat_ruhe", "netz_signal_regler_waechter_tage", "audit_probe_lage", "n3_traeger_ohne_recht", "verbandbuch_lesen"].map((f) => ({ f })),
];
/** Z1 24.12 (20261224006900) : diese Schlüssel liest die App aus ihren Zeilen (lib/liesZeile.js) ; ohne sie nahm sie nichts davon aus dem Bündel und las alles
 *  noch einmal. Die Zeilen zuerst ; « ohne » : was sie brachten, reist in den anderen Teilen nicht mit. Die Liste hält oeffnung-zeilen-1224.test.js gleich mit der App. */
const ALTE_TUER = new Set(["app:demoglobal", "plan:index", "app:stammdaten", ...st("conf zeitbefunde anwesen durchfuehrung verwaltung lohneinstellungen hinweise wa msgs qualis ist verf psaq dispoprofiles warueck erinner dossiers personalakte chatindex fuhrpark fahrgemeinschaft datencenter wa_ohne unterkunft_probleme projektierung_index")]);
const ZEILEN = [...new Set(TEILE.flatMap((r) => r.k || []))].filter((k) => !ALTE_TUER.has(k));
/** Je Tür zwei Teile : was die Zeilen bringen können (« ohne » : nur der Rest reist), und die Schlüssel der alten Tür, die davon nicht abhängen. */
const nurTeil = (alt) => TEILE.filter((r) => r.k).map((r) => ({ ...r, k: r.k.filter((k) => ALTE_TUER.has(k) === alt), ohne: true })).filter((r) => r.k.length);
export const BUENDEL_RUFE = Object.freeze([{ f: "kv_zeilen_neu_lesen", k: ZEILEN }, ...nurTeil(false), ...nurTeil(true), ...TEILE.filter((r) => !r.k)].map(Object.freeze));
const TAG = 86400000;
/** Die Wochen, die die App zuerst lädt (ladeplan.js#wochenFenster : 240 Tage zurück, 420 voraus), einen Tag weiter. */
export const buendelRufe = (jetzt = Date.now()) => [...BUENDEL_RUFE, { f: "wochen", von: new Date(jetzt - 241 * TAG).toISOString().slice(0, 10), bis: new Date(jetzt + 421 * TAG).toISOString().slice(0, 10), gleich_ohne: true }];   // Z1 24.12 (20261224010900) : eine Kopie, die dem Plan gleicht, reist ohne Wert
/** Z1 24.12 : was nicht voneinander abhängt, geht gleichzeitig hinaus, auf drei Wegen : die Zeilen mit ihrem Rest ; die Schlüssel der alten Tür ; die kleinen Lesungen mit den Wochen.
 *  Dieselbe Arbeit für den Server ; gewartet wird auf den längsten Weg, nicht auf die Summe. */
export const buendelWege = (rufe) => { const l = [[], [], []]; for (const r of rufe) l[!r.k ? 2 : r.k.every((k) => ALTE_TUER.has(k)) ? 1 : 0].push(r); return l.filter((x) => x.length); };
/** Die drei Schlüssel, ohne die nichts geschieht (die zwei anderen öffnen das Lesefenster der Lage). */
export const vorabAn = () => [BUENDEL_SCHALTER, "josan:zwilling_eins_1223", "zwilling:nach_planspiel_1223"].every((k) => schalterAn(k) === true);

/** Ist das Lesefenster schon offen, holt es selbst : sonst nähme es seine eigene Anfrage für die des Tors und wartete auf sich. */
export const FENSTER = { holen: null };
/** S5 24.12 : der Posten, den das Tor zuletzt gelesen hat ; für eine Lesung, die vor dem Bildschirm losgeht (leitstand/vorab1224.js). Nie ein Recht. */
export const TOR = { drole: "" };
let LAUF = null;   // { seit, da, wege: [{ rufe, p }] } : die Anfragen dieses Kontos
/** Vom Tor bei jedem gelesenen Profil. Ein anderes Konto wirft weg, was für das vorige unterwegs war. */
export async function oeffnungVorab(profil, { karte = () => import("../data/backendFlag.js").then((m) => m.appConfigAbwarten()), client = () => import("../supabase.js").then((m) => m.supabase), an = vorabAn, uhr = Date.now } = {}) {
  TOR.drole = (profil && profil.drole) || ""; const l = (LAUF = { seit: 0, wege: null });
  try {
    if (!profil || profil.role === "mitarbeiter" || profil.role === "ma") return false;
    await karte(); if (an() !== true) return false;
    const sb = await client(); if (LAUF !== l) return false;
    if (FENSTER.holen) return FENSTER.holen() === true;
    l.seit = uhr();
    l.wege = buendelWege(buendelRufe(l.seit)).map((rufe) => ({ rufe, p: Promise.resolve(sb.rpc(BUENDEL, { p_rufe: rufe })).then((r) => ({ daten: r && !r.error && Array.isArray(r.data) ? r.data : null }), () => ({ daten: null })) }));
    Promise.all(l.wege.map((w) => w.p)).then(() => { l.da = uhr(); });   // erst ab der Antwort wird es alt (spaet) : an einer langsamen Leitung ist es lange unterwegs
    return true;
  } catch { return false; }
}
/** Einmal, und nur solange sie frisch ist ; null : keine unterwegs. */
/** A5 26.12.2026, Schlüssel josan:oeffnung_spaet_1226 (aus). An schwacher Leitung (400 kbit/s) braucht der Code der App 45 s : das Bündel vom Tor war da, galt nach 10 s als alt, ging noch einmal hinaus und kam
 *  dann oft zu spät ; dieselben 86 KB dreimal. Mit dem Schlüssel bleibt es bis SPAET_MS nach seiner Ankunft brauchbar (noch unterwegs : es wird erwartet, nicht noch einmal gefragt). Was sich seitdem geändert hat, fragt spaetNachlesen, sobald die App steht : nur die Schlüssel, nur die neuen. */
export const SPAET_SCHALTER = "josan:oeffnung_spaet_1226", SPAET_MS = 180000, SPAET_MARGE_MS = 600000;   // Rand : die Uhr eines anderen Geräts geht vielleicht nach (wie ABGLEICH_MARGE_MS)
export const spaetAn = () => { try { return schalterAn(SPAET_SCHALTER) === true; } catch { return false; } };
let ALT = null;   // seit wann zu fragen ist, wenn ein altes Bündel genommen wurde
export function vorabNehmen(jetzt = Date.now(), an = spaetAn) {
  const l = LAUF; LAUF = null; if (!l || !l.wege) return null; const alter = jetzt - l.seit;
  if (alter <= VORAB_MS) return l; if ((l.da && jetzt - l.da > SPAET_MS) || !an()) return null;
  ALT = l.seit; return { ...l, spaet: true };
}
/** Nach dem ersten Bild : was seit einem alten Bündel anders wurde, wird neu gelesen. `relesen({ key })` ist der Weg der Echtzeit-Meldungen (App.jsx, planifie) ; eine gescheiterte Frage kommt wieder. Rückgabe : abmelden. */
export function spaetNachlesen(relesen, { speicher = () => window.storage, kanalDa = () => true, takt = 1000, geduld = 20, gleich = () => false, uhr = setTimeout } = {}) {
  let zu = false, n = 0;
  const schau = async () => {
    if (zu) return; const seit = ALT;
    if (seit !== null && (kanalDa() || n >= geduld)) {   // erst hört das Gerät zu, dann wird gefragt : dazwischen fehlt nichts
      try { const s = speicher(), z = await s.aenderungenSeit(new Date(seit - SPAET_MARGE_MS).toISOString()); if (zu) return; if (z.length >= 1000) relesen({}); else for (const x of z) if (x && x.key && !gleich(x)) relesen({ key: x.key }); if (ALT === seit) ALT = null; return; }
      catch { n = 0; }
    }
    if (++n < 240) uhr(schau, takt);
  };
  uhr(schau, takt); return () => { zu = true; };
}
/** Hat das Tor sie losgeschickt ? (nie für ein Mitarbeiter-Konto, nie bei ausgeschaltetem Schlüssel) */
export const vorabUnterwegs = () => !!(LAUF && LAUF.wege);
