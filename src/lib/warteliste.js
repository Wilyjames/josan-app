// ============================================================
//  MA-TELEFON 23.12.2026 — LA LISTE D'ATTENTE DES GESTES QUI PASSENT PAR UNE PORTE DU SERVEUR (RPC).
//  La file de lib/storage.js garde les ÉCRITURES state:… ; un appel RPC, lui, échouait sans réseau et la saisie était perdue
//  alors que le bandeau dit « Deine Eingaben werden gespeichert ». Une liste par sorte de geste :
//   · rangée sous l'uid de la session — un autre compte du même téléphone ne la voit ni ne l'envoie ;
//   · rejouée au retour du réseau et à l'ouverture, dans l'ordre, par la MÊME porte ; l'id gardé rend un double envoi sans effet ;
//   · un refus du serveur reste visible (`fehler`) jusqu'à ce que la personne retire la ligne.
//  À n'employer qu'avec une porte qui reconnaît un id déjà reçu.
// ============================================================
import { istNetzAusfall } from "./netzAusfall.js";

const browserLager = () => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } };
async function sitzungUid() {
  try { const { supabase } = await import("../supabase.js"); const { data } = await supabase.auth.getSession(); return (data && data.session && data.session.user && data.session.user.id) || null; } catch { return null; }
}

/** `vor` : le préfixe de rangement ; `id` : le champ qui porte l'id du geste ; `senden(eintrag)` : la porte. */
export function warteliste({ vor, id = "id", senden, verzug = 2000 }) {
  let banc = {}; const hoerer = new Set(); let lauf = null;
  const lager = () => banc.lager || browserLager();
  const uidJetzt = async () => (banc.uid !== undefined ? banc.uid : sitzungUid());
  const porte = (e) => { const x = { ...e }; delete x.fehler; return (banc.senden || senden)(x); };
  const lesen = (uid) => { const l = lager(); if (!l || !uid) return []; try { const v = JSON.parse(l.getItem(vor + uid) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
  const schreiben = (uid, liste) => {
    const l = lager(); if (!l || !uid) return false;
    try { if (liste.length) l.setItem(vor + uid, JSON.stringify(liste)); else l.removeItem(vor + uid); } catch { return false; }
    hoerer.forEach((f) => { try { f(); } catch { /* un écran fermé */ } });
    return true;
  };
  const ohne = (uid, x) => lesen(uid).filter((e) => e[id] !== x);
  const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  async function nachholen() {
    const uid = await uidJetzt(); let da = 0;
    for (const e of lesen(uid)) {
      try { await porte(e); da++; schreiben(uid, lesen(uid).filter((x) => x[id] !== e[id] || !gleich(x, e))); }   // changé pendant l'envoi : la nouvelle réponse reste et part au tour suivant
      catch (err) {
        if (istNetzAusfall(err)) break;
        schreiben(uid, lesen(uid).map((x) => (gleich(x, e) ? { ...x, fehler: String((err && err.message) || "Nicht gespeichert").slice(0, 200) } : x)));
      }
    }
    return da;
  }
  const w = {
    /** Envoyer ; sans réseau, garder sur l'appareil → { wartet: true }. Si l'appareil ne peut rien garder, l'erreur remonte. */
    async sendenOderWarten(eintrag) {
      try { const r = await porte(eintrag); const uid = eintrag[id] ? await uidJetzt() : null; if (lesen(uid).some((e) => e[id] === eintrag[id])) schreiben(uid, ohne(uid, eintrag[id])); return r; }   // arrivé : une réponse plus ancienne au même geste ne part plus
      catch (e) {
        if (!istNetzAusfall(e) || !eintrag[id]) throw e;
        const uid = await uidJetzt(); const sauber = Object.fromEntries(Object.entries(eintrag).filter(([, v]) => v != null));
        if (!schreiben(uid, [...ohne(uid, eintrag[id]), sauber])) throw e;
        return { wartet: true };
      }
    },
    /** Ce qui attend pour le compte connecté. */
    wartende: async () => lesen(await uidJetzt()),
    verwerfen: async (x) => { const uid = await uidJetzt(); return schreiben(uid, ohne(uid, x)); },
    /** Le réseau est revenu : tout repart. Rend le nombre de gestes arrivés. */
    nachholen() { if (!lauf) lauf = nachholen().finally(() => { lauf = null; }); return lauf; },
    /** L'écran s'abonne : la liste a changé. Rend le désabonnement. */
    auf(f) { hoerer.add(f); return () => hoerer.delete(f); },
    /** Pour les bancs : { lager, uid, senden }. `null` = la production. */
    _banc(b) { banc = b || {}; },
  };
  const etwasDa = () => { const l = lager(); try { return !!l && Array.from({ length: l.length }, (_, i) => l.key(i)).some((k) => String(k).startsWith(vor)); } catch { return false; } };
  const bald = (ms) => setTimeout(() => { if (etwasDa() && (typeof navigator === "undefined" || navigator.onLine !== false)) w.nachholen().catch((e) => console.warn("[warteliste]", vor, e)); }, ms);
  if (typeof window !== "undefined" && typeof window.addEventListener === "function" && !(import.meta.env && import.meta.env.MODE === "test")) { window.addEventListener("online", () => bald(verzug)); bald(5000); }
  return w;
}
