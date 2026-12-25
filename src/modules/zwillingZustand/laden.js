// ============================================================
//  Z1 · ÉTAPE 2 — LIRE LA FILE DU SERVEUR ET Y PUBLIER (clé zwilling:ein_zustand_1213).
//  Le crochet tourne dans la coque (useTagesberichtSchalter) : AUS, il ne lit rien et ne publie rien.
//  AN : une lecture au montage, toutes les deux minutes, au retour sur l'onglet ; la porte de publication est posée.
//  Les assistants et les événements publient par assistentMelden / ereignisMelden (refus rendus, jamais levés).
// ============================================================
import { useEffect, useSyncExternalStore } from "react";
import { zwillingEchtzeit } from "./echtzeit.js"; import { faktenFuer } from "./abweichungTitel.js";   // HF1 ligne 11
import { zustandAn, zustandSetzen, zustandAbonnieren, zustandVersion, zustandTorSetzen, GESCHUETZT, abgleichGelesen, abgleichUngelesen, leseMarke, meldungLaeuft, meldungNachholen, zustandStand } from "./zustand.js"; import { aufLeseWiederDa, leseBremseAn } from "../../data/leseBremse.js";
import { vorabGesperrt, refusMerken, zwillingBuero } from "../zwillingRegler/freigabe1216.js";   // FIX-SERVEUR 16.12 B1 : zwilling:freigabe_vorab_1216 (AUS : jamais gesperrt)
import { einstellungAbonnieren, einstellungHoeren } from "../zwillingRegler/leitstand/einstellungSofort1225.js";
import { vorbereitenPlanen } from "../planspielFassung/vorbereiten/anstoss.js";
import { ausfallBrueckeLaden } from "./ausfall.js"; import { ersteDateiBeginnt, ersteDateiGefallen, ersteDateiGelesen } from "./ersteDatei1224.js"; import { q2An } from "../zwillingRegler/q2/schalter.js";   // aucun effet au chargement : le pont ne se pose que dans useZwillingZustand, clé AN

export const LESEN_MS = 2 * 60 * 1000;

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
// 24.12 : une demande qui ne répond jamais bloquait toutes les suivantes. Passé ce délai elle compte comme tombée ; sa réponse tardive, si elle vient, est encore prise.
export const ANTWORT_MS = 25 * 1000;
const mitFrist = (p, dann) => { let uhr; return Promise.race([p, new Promise((ok, nein) => { uhr = setTimeout(() => dann(ok, nein), ANTWORT_MS); })]).finally(() => clearTimeout(uhr)); };
const fehler = (e) => ({ fehler: true, code: String((e && e.code) || "") });

export async function zustandLesen({ rpc = echtesRpc, an = zustandAn } = {}) {
  if (!an()) return null;
  if (vorabGesperrt("zwilling_fakten_lesen", {}, zwillingBuero)) return null;   // FIX-SERVEUR 16.12 B1 : pas de profil du bureau → pas d'appel
  let d; if (rpc === echtesRpc) begonnen += 1; ersteDateiBeginnt();
  try { d = await rpc("zwilling_fakten_lesen", {}); } catch (e) { gefallen = String((e && e.code) || "") !== "42501"; ersteDateiGefallen(e && e.code); refusMerken("zwilling_fakten_lesen", {}, e && e.code); return null; }
  if (!d || !Array.isArray(d.fakten)) { gefallen = true; ersteDateiGefallen(); return null; } gefallen = false;
  const ich = Array.isArray(d.ich) ? d.ich : [], s = { fakten: festeReihe(faktenFuer(ich, d.fakten)), ich, gelesenAm: d.gelesen_am || null, vertreten: Array.isArray(d.vertreten) ? d.vertreten : [] };
  zustandSetzen(s); ersteDateiGelesen();
  return s;
}

let laufend = null;
export function zustandNeuLesen(opt) {
  if (!laufend) laufend = mitFrist(zustandLesen(opt), (ok) => { gefallen = true; ok(null); }).finally(() => { laufend = null; });
  return laufend;
}
// Z4 23.12.2026 — UN CONSTAT D'ASSISTANT REVIENT TOUJOURS À L'ÉCRAN. Il ne passe pas par `nachMelden` : seul le signal du serveur le faisait relire. Sans
// direct (réseau d'entreprise, canal refusé), le cas manquait à la Lage jusqu'à la minuterie de 2 minutes ; un démarrage plus rapide le rendait fréquent
// (banc : 1 chargement sur 4). Le filet : NACHLESEN_MS après la dernière publication, relire — sauf si une lecture est déjà partie depuis.
export const NACHLESEN_MS = 3000;
let begonnen = 0, nachUhr = null;
export function nachlesenFallsStill({ stand = () => begonnen, lies = zustandNeuLesen, planen = setTimeout, weg = clearTimeout } = {}) {
  const n = stand(); if (nachUhr !== null) weg(nachUhr);
  nachUhr = planen(() => { nachUhr = null; if (stand() === n) lies(); }, NACHLESEN_MS);
}
/** La porte de publication qui relit aussitôt. Une lecture partie AVANT la publication ne compte pas : on relit derrière elle. */
export function nachMelden({ rpc = echtesRpc, ...o } = {}) {
  return Object.assign(async (n, a) => {
    const fertig = n === "zwilling_fakten_melden" ? meldungLaeuft() : null; let r;
    try { r = await (fertig ? mitFrist(rpc(n, a), (_, nein) => nein(new Error("keine Antwort"))) : rpc(n, a)); } finally { if (fertig) fertig(); }
    if (fertig) Promise.resolve(laufend).then(() => { const marke = leseMarke(); return zustandNeuLesen({ rpc, ...o }).then((s) => { if (s) abgleichGelesen(marke); else abgleichUngelesen(marke); }); }).catch(() => {});
    return r;
  }, { liestNach: true });
}

/** 24.12 : le serveur n'a rien ajouté, rien fermé, et la file lue montre déjà ces constats mot pour mot : la relire n'apprendrait rien. À chaque ouverture, les
 *  assistants redisent les constats de la veille ; chaque fois la file (et derrière elle « Mein Zwilling ») se relisait en entier. Au moindre doute : relire. */
const HAELT_ER = new Set(["ic", "text", "ursache", "baustelle", "sid", "tag", "wochentag", "beginn", "ziel", "anker", "anzahl", "objekte", "person", "stand", "rolle", "typ", "modul", "funktion", "name", "nr", "vertretung", "stunden", "geschaetzt"]);   // la liste de zwilling_daten_filtern (20261213120000) : le reste n'est jamais dans la file
export function schonInDerDatei(fakten, r, stand = zustandStand()) {
  if (!r || r.neu !== 0 || r.geschlossen !== 0 || !stand || !Array.isArray(stand.roh)) return false;
  const da = new Map(stand.roh.map((f) => [f.id, f])), tag = (x) => (x ? String(x).slice(0, 10) : null), meine = [...(stand.ich || []), ...(stand.vertreten || [])];
  return fakten.every((k) => {
    const f = da.get(`assistent:${k.id}`), d = (f && f.daten) || {};
    if (!f) return meine.length > 0 && k.inhaber.length > 0 && !k.inhaber.some((p) => meine.includes(p));   // pour d'autres profils : le serveur ne me le montre pas, relu ou non
    return f.titel === k.titel && tag(f.frist) === tag(k.frist) && f.schwere === k.schwere && Object.entries(k.daten || {}).every(([n, w]) => !HAELT_ER.has(n) || JSON.stringify(d[n] ?? null) === JSON.stringify(w ?? null));
  });
}

/** Un assistant publie ses constats : [{ id, titel, frist?, schwere?, objekt_art?, objekt_ref?, regel?, inhaber?, daten? }].
 *  `name` = l'assistant (ex. ln_pruefscore). Jamais de montant : seuls les champs d'affichage passent (le serveur filtre). */
export async function assistentMelden(name, konstate, { rpc = echtesRpc, an = zustandAn } = {}) {
  if (!an() || !/^[a-z0-9_]{2,60}$/.test(String(name || ""))) return null;
  const fakten = (Array.isArray(konstate) ? konstate : []).filter((k) => k && k.id && k.titel).map((k) => ({
    id: `${name}:${String(k.id).toLowerCase()}`.slice(0, 190), herkunft: name, regel: k.regel || null,
    objekt_art: k.objekt_art || null, objekt_ref: k.objekt_ref || null, titel: String(k.titel).slice(0, 300), frist: k.frist || null,
    schwere: k.schwere || "info", inhaber: Array.isArray(k.inhaber) ? k.inhaber : [], daten: k.daten || {},
    ...(GESCHUETZT.includes(k.regel) ? {} : { katalog_id: k.katalog_id || null }),
  }));
  try { const r = await rpc("zwilling_fakten_melden", { p_quelle: "assistent", p_herkunft: [name], p_fakten: fakten }); if (rpc === echtesRpc && !schonInDerDatei(fakten, r)) nachlesenFallsStill(); return r; } catch (e) { return fehler(e); }
}

/** Un événement du ch. 13 (krankmeldung, planaenderung, neuer_auftrag, baustellenende, aufnahme, nachweis_ablauf,
 *  ln_abgelehnt, arbeitsunfall) : un fait, adressé d'un coup à tous ses profils. */
export async function ereignisMelden({ art, objektArt, objektRef, titel, frist = null }, { rpc = echtesRpc, an = zustandAn } = {}) {
  if (!an()) return null;
  try {
    const r = await rpc("zwilling_ereignis_melden", { p_art: art, p_objekt_art: objektArt, p_objekt_ref: objektRef, p_titel: titel, p_frist: frist });
    zustandNeuLesen();
    return r;
  } catch (e) { return fehler(e); }
}

/** Correctif 13.12 (migration 20261213110000) — une Schicht découverte : la Schicht (référence HACHÉE), la date, le profil
 *  qui doit agir. Aucun motif, aucun type d'absence, aucun nom ne part : le serveur bâtit le titre. */
export async function ausfallMelden({ schichtRef, tag, handelt = "einsatzleiter" }, { rpc = echtesRpc, an = zustandAn } = {}) {
  if (!an() || !/^[0-9a-f]{16}$/.test(String(schichtRef || "")) || !/^\d{4}-\d{2}-\d{2}$/.test(String(tag || ""))) return null;
  try {
    const r = await rpc("zwilling_ausfall_melden", { p_schicht_ref: schichtRef, p_tag: tag, p_handelt: handelt });
    zustandNeuLesen();
    return r;
  } catch (e) { return fehler(e); }
}

export function useZwillingZustand() {
  const an = zustandAn();
  useEffect(() => {
    if (!an) return undefined;
    zustandTorSetzen(q2An() ? nachMelden() : echtesRpc);   // Z1 Q2 ligne 140 : la file vient du serveur seul — relue dès la publication (AUS : la porte d'hier)
    let aus = false;
    const lies = () => { if (!aus) zustandNeuLesen(); };
    lies(); const horcht = zustandWiederDa(lies);
    const t = setInterval(lies, LESEN_MS);
    const sicht = () => { if (typeof document !== "undefined" && document.visibilityState === "visible") lies(); };
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", sicht);
    const echt = zwillingEchtzeit(lies, { an: zustandAn });   // HF1 ligne 11 : le signal du serveur → relecture aussitôt (les minuteries restent le filet)
    const einst = einstellungHoeren(), einstAb = einstellungAbonnieren(lies);   // REGLER-100 (25.12.) : une valeur réglée, ici ou ailleurs : la file est relue avec elle (zwilling:einstellung_sofort_1225)
    Promise.resolve().then(() => ausfallBrueckeLaden()).catch(() => { /* la file reste lisible sans le pont */ });   // rouge-t3 : import statique (un morceau de 1,5 Ko de plus dépassait MAX_ASSETS 140 de public/sw.js, le build échouait)   // correctif 13.12 : l'Ausfall sans motif
    return () => { aus = true; clearInterval(t); horcht(); echt(); einst(); einstAb(); zustandTorSetzen(null); if (typeof document !== "undefined") document.removeEventListener("visibilitychange", sicht); };
  }, [an]);
  useEffect(() => vorbereitenPlanen(), []);   // Z1 24.12 : le premier Öffnen prêt d'avance (planspiel:vorbereiten_1224 ; AUS : rien)
  return useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion);
}

/** K7 (24.12.2026) : le serveur range par Frist, puis par début ; à égalité (des faits publiés ensemble) son ordre changeait d'une lecture à l'autre,
 *  et le premier cas de la Koordination avec lui. Seules ces égalités-là se rangent ici, par numéro ; le reste garde l'ordre du serveur. */
export function festeReihe(fakten) {
  const aus = [], gleich = (a, b) => !!a && !!b && !!a.erste_am && a.erste_am === b.erste_am && (a.frist || null) === (b.frist || null), nr = (x) => String((x && x.id) || "");
  for (let i = 0, j; i < fakten.length; i = j) { j = i + 1; while (j < fakten.length && gleich(fakten[i], fakten[j])) j++; aus.push(...fakten.slice(i, j).sort((a, b) => (nr(a) < nr(b) ? -1 : nr(a) > nr(b) ? 1 : 0))); }
  return aus.some((x, i) => x !== fakten[i]) ? aus : fakten;
}

/** Z2 (24.12.2026, mesuré par MA-3) — APRÈS UNE PANNE, LA FILE SE RELIT AVEC LE RESTE. Tombée, elle attendait le tour fixe de deux minutes :
 *  « Die Gesamtschleife ist noch nicht gelesen » restait, alors que l'écran était revenu en 7 secondes. Le frein de lecture (data/leseBremse.js,
 *  netz:lese_bremse_1224) essaie déjà la source, une demande à la fois ; quand elle répond, ou au retour du réseau, la file tombée est relue une
 *  fois. Rien n'était tombé : rien ne part. Frein éteint : la minuterie seule, comme hier. */
let gefallen = false;
export function zustandWiederDa(lies) {
  const wieder = () => { if (gefallen) lies(); meldungNachholen(); };
  const ab = aufLeseWiederDa((q) => { if (q && String(q.name).startsWith("rpc/zwilling_fakten_lesen|")) wieder(); else meldungNachholen(); });
  const netz = () => { if (leseBremseAn()) wieder(); };
  if (typeof window !== "undefined") window.addEventListener("online", netz);
  return () => { ab(); if (typeof window !== "undefined") window.removeEventListener("online", netz); };
}
