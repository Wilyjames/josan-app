// ============================================================
//  DAS ERSTE ÖFFNEN IM VORAUS (Z1, 24.12.2026) — read_from["planspiel:vorbereiten_1224"] === "an" (AUS par défaut ; fiche docs/schalter/planspiel-vorbereiten-1224.md).
//  Auf jeder Seite des Büros: Hat dieses Konto noch keine aufgehobene Lesung, wird sie einmal gerechnet, wenn die App ruht und sichtbar ist. Erst Leitwerk und Zwilling-Steuerung (zwei kurze Lesungen, nur Leitung), dann « Mein Überblick », dann die Stadt.
//  Liegt schon etwas da, gleich wie alt: nichts. Einmal je Sitzung, Konto und Profil. AUS: kein Aufruf, kein Code geladen.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { leerlaufNach } from "../../../lib/leerlauf.js";
import { nachDerLage, wilyWartet } from "../../../lib/nachDerLage.js";
import { leitungAbwarten } from "../../../data/leseSammler.js";
import { stadtBereitAn, josanAbwarten, AUFFRISCHEN_MS } from "../josan/bereit.js";

export const VORBEREITEN_SCHALTER = "planspiel:vorbereiten_1224";
/** Der Start der App geht vor. */
export const ANLAUF_MS = 12000, LISTE_MAX_MS = 90000;
/** SRV2 24.12 (josan:stadt_bereit_1224) : la ville passe devant « Mein Überblick », et part plus tôt ; la liste attend qu'elle ait fini, au plus STADT_MAX_MS. Toujours au repos et app visible. */
export const ANLAUF_BEREIT_MS = 5000, STADT_MAX_MS = 25000;
export const vorbereitenAn = () => { try { return schalterAn(VORBEREITEN_SCHALTER) === true; } catch { return false; } };

const GETAN = new Set();
export const _vergessen = () => GETAN.clear();

/** Die Liste: dieselbe geteilte Rechnung wie auf der Seite; sie hebt ihr Ergebnis selbst auf. */
export async function listeVorbereiten(profil, { teile = null, maxMs = LISTE_MAX_MS, an = () => schalterAn("zwilling:nach_planspiel_1223") === true } = {}) {
  if (!an()) return false;
  const { berechnetPorten, berechnetGeteilt } = teile || { ...(await import("../../zwillingNeu/kern/anschluss.js")), ...(await import("../../zwillingNeu/kern/faelle.js")) };
  const p = berechnetPorten(profil); if (!p.ablage || await p.ablage.holen()) return false;
  const B = berechnetGeteilt(p); let uhr = null, ab = null;
  try { await new Promise((ok) => { const sieh = () => { const s = B.stand(); if (!s.rechnet) ok(); }; uhr = setTimeout(ok, maxMs); ab = B.abonnieren(sieh); sieh(); }); } finally { clearTimeout(uhr); if (ab) ab(); B.halt(); }
  return true;
}
/** 24.12: Leitwerk und Zwilling-Steuerung, für die Leitung (nur sie hat beide im Menü): Code und eine Lesung, damit die Seite sofort steht. Was fehlt, liest die Seite selbst, wie bisher. */
const LEITUNG = ["chefin", "master"];
export async function seitenVorbereiten(profil, { leitwerk = async () => {
  const [{ tagesberichtAn }] = await Promise.all([import("../../tagesbericht/schalter.js")]); if (tagesberichtAn() !== true) return;
  await Promise.all([import("../../tagesbericht/index.js"), import("./leitwerk.js").then((m) => m.leitwerkLesen())]);
}, steuerung = async () => {
  const [{ steuerungNeuAn }, { reglerAn }] = await Promise.all([import("../../zwillingNeu/steuerung/schalter.js"), import("../../zwillingRegler/etape7/stand.js")]); if (!steuerungNeuAn() || !reglerAn()) return;
  const [{ steuerungLesen }, { merken }] = await Promise.all([import("../../zwillingNeu/steuerung/lesen.js"), import("./gemerkt.js"), import("../../zwillingNeu/steuerung/Eingang.jsx")]); merken("steuerung", await steuerungLesen());
} } = {}) {
  if (!LEITUNG.includes(profil)) return false;
  for (const f of [steuerung, leitwerk]) { try { await f(); } catch (e) { console.warn("[vorbereiten]", String((e && e.message) || e).slice(0, 200)); } }
  return true;
}
/** Die Stadt, nur für wen sie offen ist: zuerst der Katalog in Stücken (SRV2, teileVorab.js: höchstens einmal je Stunde, meist 4 KB), auch wenn schon eine Lesung liegt ; dann die Lesung selbst. */
export async function stadtTeile(profil, { offen = async (p) => (await import("../../planspiel1215/host/fassungRecht1223.js")).fassungFuer(p, (await import("../../planspiel1215/host/schalter.js")).fassungAn), katalog = async () => (await import("../direkt/arbeiter/teileVorab.js")).teileVorab({ sb: (await import("../../../supabase.js")).supabase, konto: window.storage.kontoId() }), dateien = async () => (await import("./stadtDateien.js")).stadtDateien(), sparen = () => !!(globalThis.navigator && navigator.connection && navigator.connection.saveData) } = {}) {
  if (!(await offen(profil))) return false;
  if (!sparen()) { await dateien(); await katalog(); }
  return true;
}
async function stadt(profil) {
  if (!(await stadtTeile(profil))) return false;
  if (stadtBereitAn()) await josanAbwarten();   // Josan liest gerade selbst: danach
  const { aufgehobenAm, stadtVorbereiten, stadtAbwarten } = await import("./stadt.js"), gelesen = await aufgehobenAm(), frueh = stadtBereitAn();
  // SRV2 24.12 (josan:stadt_bereit_1224) : eine alte Lesung wird im Ruhen erneuert ; Josan und die Stadt antworten dann mit der von eben. Nicht gelesen: nicht geraten, beim nächsten Start.
  const los = gelesen === null ? await stadtVorbereiten({ profil }) : gelesen && frueh ? await stadtVorbereiten({ profil, gelesen, alt: AUFFRISCHEN_MS }) : false;
  if (los && frueh) await stadtAbwarten({ profil, maxMs: STADT_MAX_MS });   // danach erst die Liste: nie beide zugleich
  return los;
}
const ausDerApp = { leitung: leitungAbwarten, stadtZuerst: stadtBereitAn, an: vorbereitenAn, wer: () => { try { return window.storage.kontoId() || null; } catch { return null; } }, profil: () => (verlaufAkteur() || {}).drole || null, darf: async (p) => (await import("../../planspiel1215/host/schalter.js")).PLANSPIEL_PROFILE.includes(p), seiten: seitenVorbereiten, liste: listeVorbereiten, stadt };

/** Ein Lauf. Ein Fehler kostet nichts: das Öffnen rechnet dann wie bisher. */
export async function vorbereiten(o = ausDerApp) {
  const wer = o.wer(), profil = o.profil(), k = `${wer}|${profil}`; if (!o.an() || !wer || !profil || GETAN.has(k)) return false;
  GETAN.add(k); if (!(await o.darf(profil))) return false;
  for (const f of [o.seiten, ...(o.stadtZuerst && o.stadtZuerst() ? [o.stadt, o.liste] : [o.liste, o.stadt])].filter(Boolean)) { if (o.leitung) await o.leitung();   /* HOTFIX 25.12 : bei schwacher Leitung liest niemand im Voraus, was keiner offen hat (gemessen : siebzig Lesungen) ; trägt sie wieder, geht es weiter */ if (o.wer() !== wer || o.profil() !== profil) return false; try { await f(profil); } catch (e) { console.warn("[vorbereiten]", String((e && e.message) || e).slice(0, 200)); } }
  return true;
}
/** Aus der Hülle der App. Rückgabe: abbrechen. */
export function vorbereitenPlanen({ frueh = stadtBereitAn, los = vorbereiten, ruhe = leerlaufNach, dok = typeof document === "undefined" ? null : document } = {}) {
  let ab = null, weg = false, dran = false; const hin = () => { if (!weg && dok && dok.visibilityState === "visible") { dok.removeEventListener("visibilitychange", hin); const geh = () => { if (!weg) los().catch(() => {}); }; if (wilyWartet()) nachDerLage(geh); else geh(); } };   // 26.12 (A5) : erst die Seite, die der Mensch sieht
  const ruht = () => { if (weg || dran || !dok) return; dran = true; dok.addEventListener("visibilitychange", hin); hin(); };
  ab = ruhe(ruht, { verzoegerung: ANLAUF_MS });
  // die Karte der Schlüssel ist beim ersten Bild noch nicht gelesen: darum erst hier gefragt
  const uhr = setTimeout(() => { if (!weg && !dran && frueh()) { if (ab) ab(); ab = ruhe(ruht); } }, ANLAUF_BEREIT_MS);
  return () => { weg = true; clearTimeout(uhr); if (ab) ab(); if (dok) dok.removeEventListener("visibilitychange", hin); };
}
