// ============================================================
//  MA-TELEFON 23.12.2026 — « SCHADEN / UNFALL MELDEN » SANS RÉSEAU. La porte (RPC fuhrpark_schaden_melden) refusait
//  « Keine Verbindung zum Server » : quitter la page perdait le texte, l'heure et la photo, alors que le bandeau promet
//  « Deine Eingaben werden gespeichert ». Même remède que l'Arbeitsunfall (arbeitsunfall/warteschlange.js) :
//   · la déclaration attend sur l'appareil, sous l'uid de la session — un autre compte du même téléphone ne la lit pas ;
//   · la photo n'entre pas ici : elle a déjà sa file (lib/files.js), on ne garde que son id ;
//   · le rejeu passe par la MÊME porte ; le `clientRequestId` gardé rend un double envoi sans effet (contrôle du serveur) ;
//   · un refus du serveur reste visible, avec sa phrase, jusqu'à ce que le MA retire la ligne.
// ============================================================
import { istNetzAusfall } from "../../lib/netzAusfall.js";

const VOR = "josan:fuhrpark:schaden:warten:";
export const SCHADEN_FELDER = ["fahrzeugId", "maId", "maName", "art", "beschreibung", "zeitpunkt", "ort", "spaetGrund", "fotoId", "clientRequestId", "kennzeichen"];
export const SCHADEN_WARTET_TEXT = "Kein Netz — deine Meldung liegt auf dem Telefon und geht von allein raus. Der Fuhrpark weiß noch nichts.";

let banc = {};
/** Pour les bancs : { lager, uid, melden }. `null` = la production. */
export function _schadenWartenBanc(b) { banc = b || {}; }
function lager() { if (banc.lager) return banc.lager; try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } }
async function uidJetzt() {
  if (banc.uid !== undefined) return banc.uid;
  try { const { supabase } = await import("../../supabase.js"); const { data } = await supabase.auth.getSession(); return (data && data.session && data.session.user && data.session.user.id) || null; } catch { return null; }
}
async function porte(args) { if (banc.melden) return banc.melden(args); const { fuhrparkRepository } = await import("./repository.js"); return fuhrparkRepository.schadenMelden(args); }

const lesen = (uid) => { const l = lager(); if (!l || !uid) return []; try { const v = JSON.parse(l.getItem(VOR + uid) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
function schreiben(uid, liste) {
  const l = lager(); if (!l || !uid) return false;
  try { if (liste.length) l.setItem(VOR + uid, JSON.stringify(liste)); else l.removeItem(VOR + uid); } catch { return false; }
  hoerer.forEach((f) => { try { f(); } catch { /* un écran fermé */ } });
  return true;
}
/** Ce que la porte attend : sans le Kennzeichen (pour l'écran seul) ni la phrase du dernier refus. */
const fuerTuer = (e) => Object.fromEntries(Object.entries(e).filter(([k]) => k !== "kennzeichen" && k !== "fehler"));
const hoerer = new Set();
/** L'écran s'abonne : la liste a changé. */
export function aufSchadenWarten(f) { hoerer.add(f); return () => hoerer.delete(f); }

/** Déclarer ; sans réseau, garder sur l'appareil → { wartet: true }. Si l'appareil ne peut rien garder, l'erreur remonte. */
export async function schadenMeldenOderWarten(args) {
  try { return await porte(fuerTuer(args)); }
  catch (e) {
    if (!istNetzAusfall(e) || !args.clientRequestId) throw e;
    const uid = await uidJetzt(); const eintrag = {};
    for (const k of SCHADEN_FELDER) if (args[k] != null) eintrag[k] = args[k];
    if (!schreiben(uid, [...lesen(uid).filter((x) => x.clientRequestId !== args.clientRequestId), eintrag])) throw e;
    return { wartet: true };
  }
}
/** Ce qui attend pour le compte connecté. */
export async function schadenWartende() { return lesen(await uidJetzt()); }
export async function schadenVerwerfen(ruf) { const uid = await uidJetzt(); return schreiben(uid, lesen(uid).filter((x) => x.clientRequestId !== ruf)); }

let lauf = null;
/** Le réseau est revenu : tout repart, dans l'ordre. Rend le nombre de déclarations arrivées. */
export function schadenNachholen() { if (!lauf) lauf = nachholen().finally(() => { lauf = null; }); return lauf; }
async function nachholen() {
  const uid = await uidJetzt(); let da = 0;
  for (const e of lesen(uid)) {
    try { await porte(fuerTuer(e)); da++; schreiben(uid, lesen(uid).filter((x) => x.clientRequestId !== e.clientRequestId)); }
    catch (err) {
      if (istNetzAusfall(err)) break;
      schreiben(uid, lesen(uid).map((x) => (x.clientRequestId === e.clientRequestId ? { ...x, fehler: String((err && err.message) || "Nicht gespeichert").slice(0, 200) } : x)));
    }
  }
  return da;
}
const etwasDa = () => { const l = lager(); try { return !!l && Array.from({ length: l.length }, (_, i) => l.key(i)).some((k) => String(k).startsWith(VOR)); } catch { return false; } };
const bald = (ms) => setTimeout(() => { if (etwasDa() && (typeof navigator === "undefined" || navigator.onLine !== false)) schadenNachholen().catch((e) => console.warn("[fuhrpark] Schaden nachholen", e)); }, ms);
if (typeof window !== "undefined" && typeof window.addEventListener === "function" && !(import.meta.env && import.meta.env.MODE === "test")) {
  window.addEventListener("online", () => bald(2000)); bald(5000);
}
