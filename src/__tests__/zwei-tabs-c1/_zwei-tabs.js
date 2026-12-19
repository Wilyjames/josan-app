// ============================================================
//  19.12.2026 · C2-ZWEI-TABS-C1 (compte 2, lot F48) — LA MÉTHODE « DEUX ONGLETS » (scripts/recette-r7-1218, R7 B) portée
//  sur les écrans V2 du compte 1 qui ÉCRIVENT dans la pose m. Outil des bancs, rien de l'app n'est modifié.
//   · LE SERVEUR : le monde PGlite de la matrice des droits (m2-s-droits/_welt.js : TOUTES les migrations de l'arbre, droits
//     de production), partagé par les onglets — comme le double PGlite de zwei-tabs.mjs. Aucun réseau, aucun hôte réel.
//   · LES ONGLETS : deux contextes Chromium (mod-gemeinsam-1111/_chromium.js : un contexte par `seite()`), chacun avec le VRAI
//     composant assemblé, et `window.__rpc` relié au serveur PGlite (page.exposeFunction), en tant que Geschäftsführung.
//     Pas de temps réel : un onglet garde l'écran qu'il a lu (cas R7 « B avait l'écran d'avant »).
//   · HORS LIGNE : `tab.offline = true` → l'appel rend { __offline } et l'onglet lève TypeError("Failed to fetch") comme fetch.
//  Comptes inventés (KONTEN de _welt.js).
// ============================================================
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { buendeln, chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";

const J = (x) => JSON.stringify(x);

/** Le serveur partagé : { db, q, rpc(name, args, wer), schalter(obj) }. */
export async function serverBauen() {
  const db = await weltAufbauen();
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  /** Un appel RPC comme PostgREST : rôle authenticated, jwt du compte ; rend la donnée, ou { __fehler: code }. */
  let kette = Promise.resolve();
  const rpc = (name, args = {}, wer = "chefin") => {
    const lauf = kette.then(async () => {
      const namen = Object.keys(args || {});
      const texte = (v) => Array.isArray(v) && v.every((x) => typeof x === "string");
      const werte = namen.map((n) => { const v = args[n]; return v !== null && typeof v === "object" && !texte(v) ? J(v) : v; });
      const cast = (v) => (texte(v) ? "::text[]" : v !== null && typeof v === "object" ? "::jsonb" : "");
      const sql = `select public.${name}(${namen.map((n, i) => `${n} => $${i + 1}${cast(args[n])}`).join(", ")}) as r`;
      await db.exec("begin");
      try {
        await q("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)", [J({ sub: KONTEN[wer].sub, role: "authenticated" }), KONTEN[wer].sub]);
        await db.exec("set local role authenticated");
        const r = (await q(sql, werte))[0].r;
        await db.exec("commit");
        return r;
      } catch (e) { await db.exec("rollback"); return { __fehler: String(e.code || "") }; }
    });
    kette = lauf.catch(() => {});
    return lauf;
  };
  return { db, q, rpc, schalter };
}

/** Le code d'onglet commun : le pont vers le serveur, tel que supabase.rpc le rend aux portes de l'app. */
export const BRUECKE = `
const __rpcRoh = async (n, a) => { const r = await window.__rpc(n, a == null ? {} : a);
  if (r && r.__offline) throw new TypeError("Failed to fetch");
  if (r && Object.prototype.hasOwnProperty.call(r, "__fehler")) throw Object.assign(new Error("rpc " + n), { code: r.__fehler });
  return r; };
`;

/**
 * Le navigateur et l'assemblage : { tab(name), zu() } ou { grund }.
 * `eingang` : le module (chemins "src/…") qui pose window.__start.
 */
export async function onglets(eingang, server, { wer = "chefin", css = "" } = {}) {
  const C = await chromiumOeffnen();
  if (C.grund) return { grund: C.grund };
  const skript = await buendeln(eingang);
  const offen = [];
  const tab = async (name) => {
    const page = await C.seite(";", { breite: 1280, hoehe: 900, css });
    const t = { name, page, offline: false, aufrufe: [] };
    await page.exposeFunction("__rpc", async (n, a) => {
      t.aufrufe.push(n);
      if (t.offline) return { __offline: true };
      if (server.extra && typeof server.extra[n] === "function") return server.extra[n](a, t);
      return server.rpc(n, a, wer);
    });
    await page.addScriptTag({ content: skript });
    if (page.fehler.length) throw new Error(`${name} : ${page.fehler.join(" | ")}`);
    await page.evaluate(() => window.__start());
    offen.push(page);
    return t;
  };
  return { tab, zu: async () => { for (const p of offen) await p.close().catch(() => {}); await C.browser.close().catch(() => {}); } };
}

export const warte = (ms) => new Promise((r) => setTimeout(r, ms));
/** Attend qu'une condition de page soit vraie (sinon rend false, sans lever). */
export async function bis(page, fn, arg, ms = 15000) {
  try { await page.waitForFunction(fn, arg, { timeout: ms }); return true; } catch { return false; }
}
export const text = (page) => page.evaluate(() => document.body.innerText);
