// ============================================================
//  TEMPS RÉEL POUR TOUS LES PROFILS (Z4, 26.12.2026 ; ordre du Chef) — CLÉ echtzeit:tabellen_1226, AUS. Fiche : docs/schalter/echtzeit-tabellen-1226.md.
//  Depuis le 05.11.2026 seul app_state sonne. Ce qu'une porte du serveur écrit droit dans une table (cloches, groupes, sondages, échanges, Tagesbericht, ordres du Zwilling, versements…)
//  n'arrivait sur l'autre appareil qu'au prochain tour (30 s à 5 min) ou après un rechargement. Ici : le serveur dit « telle table a changé » (Broadcast privé, le NOM seul) et :
//   ① les requêtes actives qui la montrent se relisent ; ② les écrans sans requête sont prévenus (`aufTabellen`, lib/useTabellenRunde.js) ; ③ les réglages passent par einstellungGeaendert.
//  Thèmes : « tabellen » (bureau), « tabellen_alle » (tout compte), « user:<compte> » (mes cloches). Chaque relecture passe par les mêmes portes, avec les droits de la personne.
//  Charge : une rafale = une relecture, RUHE_MS de calme, ZERSTREUT_MS réparti entre les appareils, MAX_MS au plus. Onglet caché : on note, on relit au retour. Canal coupé puis revenu : tout, une fois.
//  Clé AUS : aucun canal, aucun abonné appelé.
// ============================================================
import { queryClient } from "./queryClient.js";
import { schalterAn } from "../lib/schalterKarte.js";
import { zieleDerTabelle, istReglerTabelle } from "./tabellenZiele1226.js";

export const TABELLEN_SCHALTER = "echtzeit:tabellen_1226", THEMA_BUERO = "tabellen", THEMA_ALLE = "tabellen_alle";
export const RUHE_MS = 150, MAX_MS = 900, ZERSTREUT_MS = 500, KANAL_MS = 5000, KARTE_MS = 2000;
export const tabellenKlingelAn = () => { try { return schalterAn(TABELLEN_SCHALTER) === true; } catch { return false; } };

const HOERER = new Set();
/** f(Set des tables) quand une table qui va avec `muster` (RegExp) a changé, ailleurs ou ici. → se désabonner */
export function aufTabellen(muster, f) { const h = { muster, f }; HOERER.add(h); return () => { HOERER.delete(h); }; }
/** Prévenir les écrans : `alles` = une coupure est passée, on ne sait pas ce qui a manqué. */
export function tabellenMelden(namen, alles = false) {
  for (const h of [...HOERER]) { try { if (alles || [...namen].some((n) => h.muster.test(n))) h.f(new Set(namen)); } catch (e) { console.warn("[tabellen]", e && e.message); } }
}

const einstellungEcht = () => import("../modules/zwillingRegler/leitstand/einstellungSofort1225.js").then((m) => m.einstellungGeaendert({ an: () => true })).catch(() => { /* les minuteries restent */ });
/** Une rafale de noms → une relecture. Pur : tout s'injecte. */
export function tabellenRafale({ invalidieren, melden = tabellenMelden, einstellung = einstellungEcht, versteckt = () => typeof document !== "undefined" && document.hidden, zufall = Math.random,
  jetzt = () => Date.now(), planen = (f, ms) => setTimeout(f, ms), abbrechen = (t) => clearTimeout(t) } = {}) {
  const offen = new Set(), streu = Math.floor(zufall() * ZERSTREUT_MS); let timer = null, seit = null, alles = false;
  const los = () => {
    timer = null; if (versteckt() || (!offen.size && !alles)) return;
    const namen = new Set(offen), ganz = alles; offen.clear(); alles = false; seit = null;
    const ziele = new Map(); for (const n of namen) for (const z of zieleDerTabelle(n) || []) ziele.set(JSON.stringify(z), z);
    if (ganz) invalidieren(null); else for (const z of ziele.values()) invalidieren(z);
    if (ganz || [...namen].some(istReglerTabelle)) einstellung();
    melden(namen, ganz);
  };
  const stellen = () => { if (versteckt()) return; const n = jetzt(); if (seit === null) seit = n; if (timer !== null) abbrechen(timer); timer = planen(los, Math.max(0, Math.min(RUHE_MS + streu, seit + MAX_MS + streu - n))); };
  return {
    kam(name) { if (typeof name !== "string" || !name) return; offen.add(name); stellen(); },
    alles() { alles = true; stellen(); }, zurueck() { if (offen.size || alles) stellen(); },
    stop() { if (timer !== null) abbrechen(timer); timer = null; offen.clear(); alles = false; seit = null; },
  };
}

/** L'écoute de la coque, une par onglet. `buero` : profil de bureau ; `konto` : profiles.id (sinon la session le dit). → arrêter */
export function tabellenKlingelStarten({ an = tabellenKlingelAn, ...o } = {}) {
  if (typeof window === "undefined") return () => {};
  if (an()) return hoeren(o);
  // la carte des clés arrive après le montage, ou COORD allume pendant que l'app est ouverte : on regarde (en mémoire, aucune requête)
  let halt = null; const t = setInterval(() => { if (!an()) return; clearInterval(t); halt = hoeren(o); }, KARTE_MS);
  return () => { clearInterval(t); if (halt) halt(); };
}
function hoeren({ buero = false, konto = null, porten = {} }) {
  const p = { abo: (t, f) => import("./broadcast.js").then((m) => m.subscribeBroadcast(t, [[t]], { beiJeder: f })),
    zustand: (t) => import("../lib/kanalstatus.js").then((m) => m.kanalZustand(t)),
    konto: () => import("../supabase.js").then(({ supabase }) => supabase.auth.getSession()).then(({ data }) => (data && data.session && data.session.user && data.session.user.id) || null),
    invalidieren: (z) => queryClient.invalidateQueries(z ? { queryKey: z } : undefined), ...porten };
  const rafale = tabellenRafale({ invalidieren: p.invalidieren }), weg = []; let lebt = true, warDa = false, war = true;
  const dazu = (t, f) => Promise.resolve(p.abo(t, f)).then((w) => { if (typeof w !== "function") return; if (lebt) weg.push(w); else w(); }).catch((e) => console.warn("[tabellen]", t, e && e.message));
  const kam = (x) => { if (lebt) rafale.kam(x && x.t); };
  dazu(THEMA_ALLE, kam); if (buero) dazu(THEMA_BUERO, kam);
  Promise.resolve(konto || p.konto()).then((id) => { if (lebt && id) dazu("user:" + id, () => { if (lebt) rafale.kam("notifications"); }); }).catch(() => { /* la minuterie de la cloche reste */ });
  const blick = setInterval(() => { Promise.resolve(p.zustand(buero ? THEMA_BUERO : THEMA_ALLE)).then((z) => { const da = !!z && z.status === "SUBSCRIBED"; if (da && warDa && !war) rafale.alles(); if (da) warDa = true; war = da; }).catch(() => {}); }, KANAL_MS);
  const sicht = () => { if (!document.hidden) rafale.zurueck(); }; document.addEventListener("visibilitychange", sicht);
  return () => { if (!lebt) return; lebt = false; clearInterval(blick); document.removeEventListener("visibilitychange", sicht); rafale.stop(); for (const w of weg.splice(0)) { try { w(); } catch { /* déjà parti */ } } };
}
