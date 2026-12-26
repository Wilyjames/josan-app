// ============================================================
//  Z3 · 26.12.2026 (netz:nicht_warten_1226) — EIN DRUCK LIEGT AUF DEM GERÄT, BEVOR IRGENDETWAS GELESEN WIRD.
//  Gemessen (Netz stumm, Telefon 2 s später aus) : ein Geste liest zuerst die Liste, in die er schreibt ; bis die Frist um ist, lag er nirgends.
//  const L = zuerstGelegt({ vorn, eines, erster })     vorn : Schlüssel auf dem Gerät, die Kontonummer dahinter ; eines(uid, e) → true (erledigt) | false (später noch einmal)
//    L.legen(uid, e, tun)   e = { id, am, … } wird synchron gelegt, dann läuft tun(e) ; weg, sobald er fertig ist oder am Schirm ein Nein bekommen hat
//    L.nachholen()          was liegen blieb, durch `eines` ; `erster` : ein zweiter Druck auf dasselbe behält die Uhrzeit des ersten
//  Unter der Kontonummer : ein anderes Konto sieht und schickt nichts. Schlösser : ein zweites Fenster holt nicht nach, was in einem anderen gerade läuft.
// ============================================================
import { kontoHier } from "./letzterStand1225.js";

const OHNE_SCHLOSS_MS = 35000;   // ohne Schlösser im Browser : erst dann, länger lebt kein Geste
const lager = () => { try { return typeof localStorage === "undefined" ? null : localStorage; } catch { return null; } };
const schloesser = () => (typeof navigator !== "undefined" && navigator.locks && typeof navigator.locks.request === "function" ? navigator.locks : null);
const gegangen = () => typeof document !== "undefined" && document.visibilityState === "hidden";

export function zuerstGelegt({ vorn, eines, erster = false }) {
  const laeuft = new Set(), schloss = (id) => vorn + id; let lauf = null, uhr = null, runde = 0;
  const hier = (uid = kontoHier()) => { try { const l = JSON.parse(lager().getItem(vorn + uid) || "[]"); return uid && Array.isArray(l) ? l : []; } catch { return []; } };
  const schreiben = (uid, l) => { try { if (l.length) lager().setItem(vorn + uid, JSON.stringify(l)); else lager().removeItem(vorn + uid); return true; } catch { return false; } };
  const weg = (uid, e) => schreiben(uid, hier(uid).filter((x) => x.id !== e.id || x.am !== e.am));   // ein neuerer Druck auf dieselbe Sache bleibt
  async function legen(uid, neu, tun) {
    const da = erster ? hier(uid).find((x) => x.id === neu.id) : null, e = da || neu; if (!uid || (!da && !schreiben(uid, [...hier(uid).filter((x) => x.id !== e.id), e]))) return tun(null);
    laeuft.add(e.id); const s = schloesser(); let auf = () => {}; if (s) s.request(schloss(e.id), () => new Promise((ok) => { auf = ok; })).catch(() => {});
    try { const r = await tun(e); weg(uid, e); return r; }
    catch (x) { if (gegangen()) bald(3000); else weg(uid, e); throw x; }   // das Nein steht am Schirm ; ist die Person schon weg, hat es niemand gesehen : der Druck bleibt
    finally { laeuft.delete(e.id); auf(); if (s) setTimeout(() => auf(), 1000); }
  }
  function nachholen() {
    if (!lauf) lauf = (async () => { const uid = kontoHier(), s = schloesser(); let ruhig = true;
      for (const e of hier(uid)) {
        if (laeuft.has(e.id)) continue; if (!s && Date.now() - new Date(e.am).getTime() < OHNE_SCHLOSS_MS) { ruhig = false; continue; }
        const einmal = async () => { const ok = await eines(uid, e); if (ok) weg(uid, e); return ok; };
        if (!(s ? await s.request(schloss(e.id), { ifAvailable: true }, (frei) => (frei ? einmal() : false)) : await einmal())) ruhig = false;
      }
      return ruhig; })().finally(() => { lauf = null; });
    return lauf;
  }
  function bald(ms) {
    if (uhr) return;
    uhr = setTimeout(async () => { uhr = null; const ruhig = typeof navigator !== "undefined" && navigator.onLine === false ? false : await nachholen().catch(() => false);
      if (ruhig) runde = 0; else { runde += 1; bald(Math.min(5000 * 2 ** runde, 60000)); } }, ms);
  }
  if (typeof window !== "undefined" && typeof window.addEventListener === "function" && !(import.meta.env && import.meta.env.MODE === "test")) { const los = () => { if (hier().length) bald(3000); }; window.addEventListener("online", los); los(); }
  return { hier, legen, nachholen };
}
