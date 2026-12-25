// ============================================================
//  JOSAN NACH DEM JA (S2-HANDELN, 24.12.2026) — « LE SERVEUR N'A PAS RÉPONDU » N'EST NI UN OUI NI UN NON.
//  Ordre de COORD4 après la paie (A5) : « Jamais « erledigt » avant le serveur ». Trois issues, une seule fois écrites :
//   · le serveur a jugé (un code de la base, un refus nommé)       → nicht durchgeführt, avec son motif ;
//   · le serveur n'a pas répondu (réseau, 408, 5xx sans jugement)  → nicht bestätigt : c'est peut-être fait ;
//   · l'écriture attend sur l'appareil (file hors ligne, cloche)   → wartet auf Netz : elle part seule, on ne la refait pas.
// ============================================================
import { codeIstUrteil, spurJetzt, spurWorte } from "../antwortSpur.js";

const txt = (v) => String(v == null ? "" : v).trim();
export const ANTWORT_FEHLT = Object.freeze({ code: "antwort_fehlt", text: "Der Server hat nicht geantwortet. Vielleicht ist es trotzdem gespeichert: bitte prüfen, bevor du es noch einmal machst." });
export const WARTET_AUF_NETZ = Object.freeze({ code: "wartet_auf_verbindung", text: "Noch nicht auf dem Server. Es wartet auf diesem Gerät und geht von selbst raus, sobald wieder Netz da ist." });
const OFFEN_CODES = new Set(["antwort_fehlt", "nicht_bestaetigt"]);
const NETZ = /failed to fetch|networkerror|network request failed|load failed|fetch failed|err_network|err_internet|nicht geantwortet|keine verbindung|timeout|timed out|bad gateway|service unavailable|upstream|<(!doctype|html)/i;

/** Un refus écrit par l'app avant toute écriture (hand/form.js, lib/befehle.js). */
const istAppNein = (e) => e.name === "HandNein" || e.name === "BefehlFehler";
/** Vrai si cette erreur jetée ne dit pas ce que le serveur a fait. */
export function antwortFehlt(e) {
  if (!e) return false;
  if (OFFEN_CODES.has(txt(e.code)) || e.frist === true) return true;
  if (codeIstUrteil(e.code)) return false;
  const st = Number(e.status) || 0;
  if (st >= 500 || st === 408) return true;
  if (st > 0) return false;
  if (istAppNein(e) || (txt(e.code) && !/^(PGRST00[0-3]|08...|57P0.|E[A-Z_]+)$/.test(txt(e.code)))) return false;   // un refus nommé par l'app
  return NETZ.test(`${txt(e.name)} ${txt(e.message)}`) || /^(PGRST00[0-3]|08|57P0|ECONN|ETIMEDOUT|ENOTFOUND|EAI_AGAIN)/.test(txt(e.code));
}

/** L'issue d'une porte qui a JETÉ : { art: "nein" | "unklar" | "wartet", refus }. `ab` : spurJetzt() d'avant la porte. */
export function urteil(e, ab = spurJetzt()) {
  const text = txt(e && e.message);
  if (e && e.vorlaeufig === true) return { art: "wartet", refus: WARTET_AUF_NETZ };
  if (antwortFehlt(e)) return { art: "unklar", refus: ANTWORT_FEHLT };
  if (e && (codeIstUrteil(e.code) || Number(e.status) > 0 || istAppNein(e))) return { art: "nein", refus: null };
  if (spurJetzt() > ab) {   // une écriture de cette porte est restée sans réponse, le dépôt a seulement perdu le statut
    const seine = !text || spurWorte(ab).some((w) => w.length > 2 && text.includes(w));
    return { art: "unklar", refus: seine ? ANTWORT_FEHLT : { code: ANTWORT_FEHLT.code, text: `${text.replace(/[.\s]+$/, "")}. ${ANTWORT_FEHLT.text}` } };
  }
  return { art: "nein", refus: null };
}
/** Pour une porte jugée ailleurs : à demander AVANT elle, à appeler avec son erreur. */
export const pannenUrteil = () => { const ab = spurJetzt(); return (e) => urteil(e, ab); };
/** L'issue d'un refus RENDU sans lever. */
export const urteilRefus = (refus) => { const c = txt(refus && refus.code); return OFFEN_CODES.has(c) ? "unklar" : c === WARTET_AUF_NETZ.code ? "wartet" : "nein"; };

/** Pas de réponse : la MÊME demande une seconde fois. Seulement pour ce que le serveur reconnaît (même identifiant) : jamais deux effets.
 *  `f(n)` reçoit le numéro de l'essai ; à partir de 2, « rien de changé » veut dire « déjà fait par le premier ». */
export async function mitZweiterFrage(f, { pause = 600 } = {}) {
  try { return await f(1); } catch (e) { if (!antwortFehlt(e)) throw e; }
  if (pause) await new Promise((r) => setTimeout(r, pause));
  return f(2);
}

/** S5 25.12, vu au banc (« Kollege fehlt » repris) : le serveur garde la vieille cloche du bureau, la personne ne peut pas l'effacer. Ce refus n'est pas une panne de réseau, et le geste, lui, est fait. */
const nurGlockeVerweigert = (x) => !!x && x.key === "state:notifv2" && !!x.grund && x.grund !== "netz";
/** Les écritures qui attendent sur l'appareil, comparées avant et après une porte. */
export const ausstandBild = (lesen) => { try { return new Map((typeof lesen === "function" ? lesen() : []).filter((x) => !nurGlockeVerweigert(x)).map((x) => [txt(x && x.key), txt(x && x.ts)])); } catch { return new Map(); } };
export const neuImAusstand = (vor, nach) => [...nach].some(([k, ts]) => !vor.has(k) || vor.get(k) !== ts);
/** Une écriture encore en route n'est pas une écriture qui attend le réseau : on lui laisse le temps d'arriver (essai dans l'app, 24.12 :
 *  « Tausch » et « Unterkunft buchen » disaient « wartet auf Netz » alors que la base avait déjà tout). Vrai seulement si elle est encore là après. */
export async function bleibtImAusstand(vor, lesen, { maxMs = 4000, takt = 200 } = {}) {
  for (let t = 0; ; t += takt) { if (!neuImAusstand(vor, ausstandBild(lesen))) return false; if (t >= maxMs) return true; await new Promise((r) => setTimeout(r, takt)); }
}
