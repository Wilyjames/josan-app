// ============================================================
//  JOSAN NACH DEM JA (S2-HANDELN, 24.12.2026) — QUELLE ÉCRITURE EST PARTIE SANS RÉPONSE DU SERVEUR. Sans import.
//  Les dépôts de l'app jettent souvent `new Error(message)` : le statut (503) se perd, et l'écran prenait une panne pour un refus. Le fetch du
//  client Supabase, lui, voit tout. Il compte ici chaque écriture restée sans réponse : coupée, 408, ou 5xx sans jugement de la base.
//  Rien n'est envoyé ni gardé : un compteur, et les derniers messages d'erreur de cette session.
// ============================================================
/** Un code de la base est une réponse : la transaction est défaite. Sauf 08… (connexion) et 57P0… (serveur qui s'arrête). */
export const codeIstUrteil = (code) => { const c = String(code || ""); return (/^[0-9A-Z]{5}$/.test(c) && !/^(08|57P0)/.test(c)) || (/^PGRST\d/.test(c) && !/^PGRST00[0-3]$/.test(c)); };
let zahl = 0; let worte = [];
export const spurJetzt = () => zahl;
/** Les messages des écritures sans réponse depuis `ab`. */
export const spurWorte = (ab) => worte.filter((w) => w.n > ab).map((w) => w.text).filter(Boolean);
const merken = (text) => { zahl += 1; worte = [...worte.slice(-19), { n: zahl, text: String(text || "").trim().slice(0, 300) }]; };
const LIEST = /\/rpc\/[a-z0-9_]*(_lesen|_lage|_kandidaten|_stempel|_zaehlen)(\?|$)|\/auth\/v1\//;

export function antwortSpurFetch(basis) {
  return async (eingang, init) => {
    const url = String((eingang && eingang.url) || eingang || ""); const art = String((init && init.method) || (eingang && eingang.method) || "GET").toUpperCase();
    if (art === "GET" || art === "HEAD" || LIEST.test(url)) return basis(eingang, init);
    let r; try { r = await basis(eingang, init); } catch (e) { merken(e && e.message); throw e; }
    if (r && (r.status >= 500 || r.status === 408)) {
      let roh = ""; try { roh = await r.clone().text(); } catch { /* corps illisible : pas un jugement */ }
      let k = null; try { k = JSON.parse(roh); } catch { /* pas du JSON : une passerelle a répondu */ }
      if (!codeIstUrteil(k && k.code)) merken((k && k.message) || roh || r.statusText);
    }
    return r;
  };
}
