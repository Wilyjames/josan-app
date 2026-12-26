// ============================================================
//  MA-TELEFON 23.12.2026 — LA LISTE D'ATTENTE DES GESTES QUI PASSENT PAR UNE PORTE DU SERVEUR (RPC).
//  La file de lib/storage.js garde les ÉCRITURES state:… ; un appel RPC, lui, échouait sans réseau et la saisie était perdue
//  alors que le bandeau dit « Deine Eingaben werden gespeichert ». Une liste par sorte de geste :
//   · rangée sous l'uid de la session — un autre compte du même téléphone ne la voit ni ne l'envoie ;
//   · rejouée au retour du réseau et à l'ouverture, dans l'ordre, par la MÊME porte ; l'id gardé rend un double envoi sans effet ;
//   · un refus du serveur reste visible (`fehler`) jusqu'à ce que la personne retire la ligne.
//  À n'employer qu'avec une porte qui reconnaît un id déjà reçu.
// ============================================================
import { istNetzAusfall, istPanne } from "./netzAusfall.js"; import { kontoHier } from "./letzterStand1225.js"; import { schalterWertGemerkt } from "./schalterKarte.js"; import { gesteFrist } from "./storage.js";

/** MA-3 24.12 : pas de réseau, ou un serveur en panne : rien n'est jugé, le geste attend. */
const nichtsGehoert = (e) => istNetzAusfall(e) || istPanne(e);

const browserLager = () => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } };
// 25.12 : bei schwachem Netz hängt oder scheitert die Erneuerung der Sitzung ; dann gilt das Konto, mit dem die App gerade offen ist.
async function sitzungUid() {
  try { const { supabase } = await import("../supabase.js"); let uhr; const still = Symbol("still");
    const r = await Promise.race([supabase.auth.getSession(), new Promise((ok) => { uhr = setTimeout(() => ok(still), 3000); })]).finally(() => clearTimeout(uhr));
    if (r === still || (r.error && !(r.data && r.data.session))) return kontoHier();
    const { data } = r; return (data && data.session && data.session.user && data.session.user.id) || null; } catch { return null; }
}

// MA-2 · 23.12.2026 — L'app rouverte sans réseau n'a pas encore lu la carte des interrupteurs (app_config) : chacun y vaut « éteint ».
// « Material erhalten » prenait alors l'ancien chemin, que le serveur refuse au Mitarbeiter (403), et la réponse disparaissait de l'appareil.
// Une liste avec `karte: true` choisit sa porte par un interrupteur : rien ne part avant que la carte ait répondu.
const KARTE_FEHLT = "Keine Verbindung — die Einstellungen der App sind noch nicht geladen.";
async function karteAbwarten(frist) {
  const m = await import("../data/backendFlag.js"); m.readFromKarte();
  for (const ende = Date.now() + frist; m.karteFehlt(); ) {
    if (Date.now() >= ende) throw new Error(KARTE_FEHLT);
    m.karteNachholen(); await new Promise((ok) => setTimeout(ok, 250));
  }
}

// Z3 · 26.12.2026 (netz:nicht_warten_1226) — LA LIGNE EST SUR L'APPAREIL AVANT L'ENVOI. Elle n'y entrait qu'APRÈS l'échec : dans un tunnel, 30 s plus tard ;
// l'app fermée pendant ce temps, la déclaration (un Schaden, une Unterschrift, une réponse) était perdue, et le bouton restait figé. Sous la clé : rangée d'abord,
// retirée à l'arrivée ou au refus ; au bout de 3 s, ou si la personne s'en va, l'écran dit « wartet » et l'envoi continue. Tant qu'elle attend, un essai de temps en temps :
// un réseau muet ne donne pas d'événement `online`. `vorab: false` : une porte qui ne reconnaît pas un id déjà reçu.
const nichtWarten = () => { try { return schalterWertGemerkt("netz:nicht_warten_1226") === "an"; } catch { return false; } };

/** `sofort` (A4 26.12) : rangée sur l'appareil avant l'envoi, sans attendre netz:nicht_warten_1226 (liste née avec sa propre clé). */
/** `takt` : tant qu'une ligne attend, un essai de temps en temps, même sans l'événement `online` (25.12 : réseau faible, jamais « coupé »). `vor` : le préfixe de rangement ; `id` : le champ qui porte l'id du geste ; `senden(eintrag)` : la porte ; `karte` : la porte dépend d'un interrupteur. */
export function warteliste({ vor, id = "id", senden, verzug = 2000, karte = false, takt: taktImmer = false, vorab = true, sofort = false }) {
  const takt = () => taktImmer || (vorab && nichtWarten()), unterwegs = new Set();
  let banc = {}; const hoerer = new Set(); let lauf = null;
  const lager = () => banc.lager || browserLager();
  const uidJetzt = async () => (banc.uid !== undefined ? banc.uid : sitzungUid());
  const bereit = (frist) => (banc.karte ? banc.karte(frist) : karte ? karteAbwarten(frist) : null);
  const porte = async (e, frist = 3000, wie = {}) => { const x = { ...e }; delete x.fehler; await bereit(frist); return (banc.senden || senden)(x, wie); };   // `wie.nachgeholt` : un essai d'avant a pu arriver sans réponse
  const lesen = (uid) => { const l = lager(); if (!l || !uid) return []; try { const v = JSON.parse(l.getItem(vor + uid) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
  const schreiben = (uid, liste, leise = false) => {
    const l = lager(); if (!l || !uid) return false;
    try { if (liste.length) l.setItem(vor + uid, JSON.stringify(liste)); else l.removeItem(vor + uid); } catch { return false; }
    if (!leise) hoerer.forEach((f) => { try { f(); } catch { /* un écran fermé */ } });
    return true;
  };
  const ohne = (uid, x) => lesen(uid).filter((e) => e[id] !== x);
  const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  async function nachholen() {
    const uid = await uidJetzt(); let da = 0;
    for (const e of lesen(uid)) {
      if (unterwegs.has(e[id])) continue;                        // cet envoi court déjà
      try { await porte(e, 20_000, { nachgeholt: true }); da++; schreiben(uid, lesen(uid).filter((x) => x[id] !== e[id] || !gleich(x, e))); }   // changé pendant l'envoi : la nouvelle réponse reste et part au tour suivant
      catch (err) {
        if (nichtsGehoert(err)) { if (err.message === KARTE_FEHLT) bald(15_000); break; }
        schreiben(uid, lesen(uid).map((x) => (gleich(x, e) ? { ...x, fehler: String((err && err.message) || "Nicht gespeichert").slice(0, 200) } : x)));
      }
    }
    return da;
  }
  /** Rangée, puis envoyée. `null` : l'appareil ne peut rien garder, le chemin d'avant. */
  async function zuerstLegen(eintrag, frist) {
    const x = eintrag[id], uid = await uidJetzt(), sauber = Object.fromEntries(Object.entries(eintrag).filter(([, v]) => v != null));
    if (!uid || !schreiben(uid, [...ohne(uid, x), sauber], true)) return null;
    unterwegs.add(x);
    const weg = (leise) => schreiben(uid, lesen(uid).filter((e) => e[id] !== x || !gleich(e, sauber)), leise);   // une réponse plus récente au même geste reste
    const ende = porte(eintrag).then((wert) => { weg(!wartet); return { wert }; }, (fehler) => { if (nichtsGehoert(fehler)) wiederholen(); else if (!wartet) weg(true); else bald(0); return { fehler }; }).finally(() => { unterwegs.delete(x); });
    let wartet = false; const f = gesteFrist(frist || 3000, { kurzMs: frist || 3000, stille: false });
    const r = await Promise.race([ende, f.p.then(() => null)]); f.aus();
    if (r && !r.fehler) return r;
    if (r && !nichtsGehoert(r.fehler)) throw r.fehler;
    wartet = true; schreiben(uid, lesen(uid)); wiederholen();     // l'écran l'apprend
    return { wert: { wartet: true } };
  }
  const w = {
    /** Envoyer ; sans réseau, garder sur l'appareil → { wartet: true }. Si l'appareil ne peut rien garder, l'erreur remonte. */
    async sendenOderWarten(eintrag, { frist = 0 } = {}) { if (vorab && eintrag[id] && (sofort || nichtWarten())) { const r = await zuerstLegen(eintrag, frist); if (r) return r.wert; }   // `frist` (ms) : sans réponse d'ici là, la ligne est gardée et l'envoi continue derrière (même id)
      const lauf = porte(eintrag); if (frist) { let u; const spaet = await Promise.race([lauf.then(() => false, () => false), new Promise((ok) => { u = setTimeout(() => ok(true), frist); })]).finally(() => clearTimeout(u));
        if (spaet) { const uid = await uidJetzt(), sauber = Object.fromEntries(Object.entries(eintrag).filter(([, v]) => v != null));
          if (uid && schreiben(uid, [...ohne(uid, eintrag[id]), sauber])) { lauf.then(() => schreiben(uid, ohne(uid, eintrag[id])), () => {}); wiederholen(); return { wartet: true }; } } }
      try { const r = await lauf; const uid = eintrag[id] ? await uidJetzt() : null; if (lesen(uid).some((e) => e[id] === eintrag[id])) schreiben(uid, ohne(uid, eintrag[id])); return r; }   // arrivé : une réponse plus ancienne au même geste ne part plus
      catch (e) {
        if (!nichtsGehoert(e) || !eintrag[id]) throw e;
        const uid = await uidJetzt(); const sauber = Object.fromEntries(Object.entries(eintrag).filter(([, v]) => v != null));
        if (!schreiben(uid, [...ohne(uid, eintrag[id]), sauber])) throw e;
        wiederholen(); return { wartet: true };
      }
    },
    /** Ce qui attend pour le compte connecté. */
    wartende: async () => lesen(await uidJetzt()),
    verwerfen: async (x) => { const uid = await uidJetzt(); return schreiben(uid, ohne(uid, x)); },
    /** Le réseau est revenu : tout repart. Rend le nombre de gestes arrivés. */
    nachholen() { if (!lauf) lauf = nachholen().finally(() => { lauf = null; }); return lauf; },
    /** L'écran s'abonne : la liste a changé. Rend le désabonnement. */
    auf(f) { hoerer.add(f); return () => hoerer.delete(f); },
    /** Pour les bancs : { lager, uid, senden, karte }. `null` = la production. */
    _banc(b) { banc = b || {}; },
  };
  let uhrTakt = null, runde = 0;
  function wiederholen() {
    if (!takt() || uhrTakt) return;
    uhrTakt = setTimeout(async () => { uhrTakt = null; let offen;
      try { if (typeof navigator === "undefined" || navigator.onLine !== false) await w.nachholen(); offen = (await w.wartende()).some((e) => !e.fehler); } catch { offen = true; }
      if (offen) { runde += 1; wiederholen(); } else runde = 0; }, Math.min(5000 * 2 ** runde, 60000));
    if (uhrTakt && typeof uhrTakt.unref === "function") uhrTakt.unref();
  }
  const etwasDa = () => { const l = lager(); try { return !!l && Array.from({ length: l.length }, (_, i) => l.key(i)).some((k) => String(k).startsWith(vor)); } catch { return false; } };
  const bald = (ms) => setTimeout(() => { if (etwasDa() && (typeof navigator === "undefined" || navigator.onLine !== false)) w.nachholen().catch((e) => console.warn("[warteliste]", vor, e)); }, ms);
  if (typeof window !== "undefined" && typeof window.addEventListener === "function" && !(import.meta.env && import.meta.env.MODE === "test")) { window.addEventListener("online", () => bald(verzug)); bald(5000); if (takt() && etwasDa()) wiederholen(); }
  return w;
}
