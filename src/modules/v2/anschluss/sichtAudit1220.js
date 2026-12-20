// ============================================================
//  V2 · ANSCHLUSS · sichtAudit1220.js (n°105, lot 17, compte 3, 20.12.2026) — §16.5 : le journal des lectures.
//  Clé concept:v2_sicht_audit_1220 (AUS) : rien n'est mis en file, rien n'est envoyé, aucun minuteur, aucun nœud.
//  AN : une lecture (fiche du dossier ouverte, verdict lu, export, assistant) donne UNE ligne { was (empreinte), geste, kanal } ;
//  regroupées, envoyées par la RPC v2_sicht_audit_schreiben (migration écrite : docs/plan-1217/compte3/besoins/
//  concept-v2-sicht-audit-1220.sql, BESOIN COORD2). Le serveur pose l'identifiant de profil (auth.uid()) : le client n'envoie
//  JAMAIS de nom, de profil, de contenu. Une même chose lue par le même geste n'est notée qu'une fois par fenêtre (DOPPELT_MIN).
//  Migration absente ou clé serveur éteinte (42883 / PGRST202 / 55000) : le journal se tait pour la session (« nicht gespeichert »),
//  la lecture n'est jamais bloquée. Rien au démarrage de l'app ni dans le relais appStand : appelé seulement par un écran monté.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { appSupabase } from "../kern/appTor.js";
import { sichtAuditZeile } from "../propagation/sichtbarkeit.js";

export const V2_SICHT_AUDIT = "concept:v2_sicht_audit_1220";
export const RPC = "v2_sicht_audit_schreiben";
/** Défaut (lisibilité du journal, pas un seuil métier) : la même lecture n'est notée qu'une fois toutes les 60 min. */
export const DOPPELT_MIN = 60;
/** Au plus tant de lignes par envoi (= la borne du serveur). */
export const MAX_JE_SENDUNG = 50;
export const SENDE_VERZUG_MS = 2000;
const STUMM = new Set(["42883", "PGRST202", "55000", "42501"]);

export const sichtAuditAn = () => { try { return schalterAn(V2_SICHT_AUDIT) === true; } catch { return false; } };

let FILE = [];
const ZULETZT = new Map();   // `${was}|${geste}|${kanal}` → minute de la dernière ligne
let STUMM_GRUND = null, UHR = null, GESENDET = 0;

export function _sichtAuditLeeren() { FILE = []; ZULETZT.clear(); STUMM_GRUND = null; if (UHR) clearTimeout(UHR); UHR = null; GESENDET = 0; }
export const sichtAuditStand = () => ({ wartend: FILE.length, gesendet: GESENDET, stumm: STUMM_GRUND });

/** Met une lecture en file (clé AN seulement). → la ligne mise en file, ou null. */
export function sichtAuditMelden({ profil, verdiktId, geste, kanal = "ansicht", jetzt = Math.floor(Date.now() / 60000) } = {}, { an = sichtAuditAn, senden = sichtAuditSenden, verzug = SENDE_VERZUG_MS } = {}) {
  let ja = false;
  try { ja = an() === true; } catch { ja = false; }
  if (!ja || STUMM_GRUND) return null;
  const z = sichtAuditZeile({ profil, verdiktId, geste, kanal, jetzt });
  if (!z) return null;
  const k = `${z.was}|${z.geste}|${z.kanal}`;
  const vorher = ZULETZT.get(k);
  if (vorher != null && z.wann - vorher < DOPPELT_MIN) return null;
  ZULETZT.set(k, z.wann);
  FILE.push(z);
  if (!UHR && verzug != null) UHR = setTimeout(() => { UHR = null; senden(); }, verzug);
  return z;
}

/** Envoie la file (par paquets de MAX_JE_SENDUNG). → { ok, gesendet, grund? }. Jamais d'exception. */
export async function sichtAuditSenden({ client = appSupabase } = {}) {
  if (!FILE.length) return { ok: true, gesendet: 0 };
  let sb = null;
  try { sb = client(); } catch { sb = null; }
  if (!sb || typeof sb.rpc !== "function") return { ok: false, gesendet: 0, grund: "keine Verbindung" };
  let n = 0;
  while (FILE.length) {
    const paket = FILE.slice(0, MAX_JE_SENDUNG);
    let r;
    try { r = await sb.rpc(RPC, { p_eintraege: paket.map(({ was, geste, kanal }) => ({ was, geste, kanal })) }); } catch (e) { r = { error: e }; }
    const fehler = r && r.error;
    if (fehler) {
      const code = String(fehler.code || "");
      if (STUMM.has(code)) { STUMM_GRUND = code; FILE = []; }
      return { ok: false, gesendet: n, grund: "nicht gespeichert" };
    }
    FILE = FILE.slice(paket.length); n += paket.length; GESENDET += paket.length;
  }
  return { ok: true, gesendet: n };
}
