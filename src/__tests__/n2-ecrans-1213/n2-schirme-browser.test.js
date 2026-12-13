// ============================================================
//  N2 ÉCRANS (13.12.2026) — CHAQUE ENTRÉE DE MENU DE CHAQUE PROFIL, RENDUE DANS CHROMIUM.
//
//  La scène (buehne.mjs) : l'app BÂTIE, servie en local, chaque appel Supabase répondu par PGlite (toutes les migrations,
//  RLS du compte, monde inventé de scripts/r33/boot-bank). Pour les 15 profils et la Mitarbeiter-App, le banc clique chaque
//  entrée du menu réel (nav.side-nav [data-view], ou [data-anker^="ma-tab-"]) et lit l'écran :
//    · pas de débordement horizontal (document et éléments hors d'un conteneur défilant) ;
//    · pas d'écran d'erreur (Grenze), pas de « undefined / NaN / null / [object Object] / Invalid Date » ;
//    · pas de texte technique brut, pas d'anglais d'interface ;
//    · pas de champ natif nu (<select>, date, time, month hors calque de la maison) ;
//    · pas d'erreur console, pas de requête refusée (sauf les limites NOMMÉES du double ci-dessous).
//  Passe « panne » : après la connexion, toute lecture REST répond 500 — un écran ne dit jamais « Alles erledigt » /
//  « 0 offen » sans dire aussi que la lecture a échoué.
//  Largeurs et thèmes : N2_MATRIX="1440:hell,390:dunkel" (défaut) ; N2_VOLL=1 → 390/1440 × clair/sombre + panne.
//  N2_PROFILE=master,lohn (défaut : les 16). N2_CAPTURES=<dossier> : captures (aucune n'est commitée).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs"; import path from "node:path";
import { start, messen, urteil, KONTEN, maOeffnen, MA_MENU } from "./buehne.mjs";

const ALLE = KONTEN.map((k) => k.drole);
const PROFILE = (process.env.N2_PROFILE || ALLE.join(",")).split(",").filter(Boolean);
const MATRIX = (process.env.N2_VOLL ? "1440:hell,1440:dunkel,390:hell,390:dunkel,1440:panne" : (process.env.N2_MATRIX || "1440:hell,390:dunkel,1440:panne"))
  .split(",").map((x) => { const [b, m] = x.split(":"); return { breite: +b, dunkel: m === "dunkel", panne: m === "panne" }; });
const CAPTURES = process.env.N2_CAPTURES || "";
if (CAPTURES) fs.mkdirSync(CAPTURES, { recursive: true });

// Limites du DOUBLE (pas de l'app) : le PgRest du banc ne sait pas les sélections JSON « daten->>x » (papierkorb), et
// les hôtes extérieurs (tuiles, polices distantes) sont coupés par la scène. Rien d'autre n'est toléré.
// app_speicher_statistik lit storage.objects, absent de PGlite. Les hôtes coupés : géocodage (nominatim, photon).
const DOUBLE = [/papierkorb\?select=.*->/, /rpc\/app_speicher_statistik/, /Failed to load resource: net::ERR_FAILED/, /status of 400 \(Bad Request\)$/];
// Exception NOMMÉE de la règle « pas de champ natif » : AbwesenheitenView.jsx est intouchable (règles de la propriétaire),
// son filtre de mois reste un type="month" nu — signalé au rapport n2, tenu aussi par n2-keine-nativen-felder.
const NAMENTLICH = [/^natif: month:abwesenheiten$/];
const FALSCH_LEER = /Alles erledigt|Alles im grünen Bereich|Nichts offen|\b0 offen\b|0 Artikel|0 Projektierungen/;
const EHRLICH = /nicht gelesen|nicht geladen|Lesefehler|Keine Verbindung|nicht erreichbar|konnte nicht|nicht gemessen/i;

const PANNE_STRENG = ["todosall", "diagnose", "rentab"];
let W = null;
beforeAll(async () => { W = await start(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

async function rundgang(drole, { breite, dunkel, panne }) {
  const K = await W.konto(drole, { breite, dunkel });
  const p = K.page; const MA = drole === "mitarbeiter";
  if (panne) K.log.panne = (pfad, m) => /^\/rest\/v1\//.test(pfad) && (m === "GET" || /\/rpc\//.test(pfad));
  const views = await p.evaluate((MA) => (MA ? [...new Set([...document.querySelectorAll('[data-anker^="ma-tab-"]')].map((b) => b.getAttribute("data-anker")))]
    : [...document.querySelectorAll("nav.side-nav [data-view]")].map((b) => b.dataset.view)), MA);
  if (MA) views.push(...MA_MENU);
  const befund = {};
  for (const v of ["__start", ...views]) {
    K.log.konsole.length = 0; const n0 = K.log.reqs.length;
    if (v !== "__start" && MA) await maOeffnen(p, v);
    else if (v !== "__start") { await p.evaluate((v) => { const b = document.querySelector(`nav.side-nav [data-view="${v}"]`); if (b) b.click(); }, v); await p.waitForTimeout(2000); }
    const m = await messen(p);
    const f = urteil(m, K.log.konsole).filter((x) => !(x.startsWith("console:") && (panne || DOUBLE.some((re) => re.test(x)))) && !NAMENTLICH.some((re) => re.test(x)));
    if (!panne) f.push(...K.log.reqs.slice(n0).filter((x) => x.st >= 400 && !DOUBLE.some((re) => re.test(x.p))).map((x) => `requête ${x.st} ${x.m} ${x.p.slice(0, 80)}`));
    // En panne, les données lues AU DÉMARRAGE restent à l'écran (c'est juste) : le « faux vide » n'est jugé que sur les
    // écrans corrigés par ce lot, qui relisent à l'ouverture ; les autres sont dans le rapport (« reste »).
    if (panne && PANNE_STRENG.includes(v) && FALSCH_LEER.test(m.text) && !EHRLICH.test(m.text)) f.push("faux vide en panne : " + m.text.match(FALSCH_LEER)[0]);
    if (panne) for (let i = f.length - 1; i >= 0; i--) if (/^écran d'erreur/.test(f[i]) && !/Ein unerwarteter Fehler/.test(m.text)) f.splice(i, 1);   // en panne, « Dieser Bereich konnte nicht geladen werden » EST l'aveu attendu
    if (f.length) befund[v] = f;
    if (CAPTURES) await p.screenshot({ path: path.join(CAPTURES, `${drole}-${v}-${breite}-${panne ? "panne" : dunkel ? "dunkel" : "hell"}.png`) }).catch(() => {});
  }
  await K.ctx.close();
  return { views, befund };
}

for (const mx of MATRIX) {
  describe(`N2 · ${mx.breite} px · ${mx.panne ? "lecture en panne" : mx.dunkel ? "sombre" : "clair"}`, () => {
    for (const d of PROFILE) {
      it(d, async () => {
        const { views, befund } = await rundgang(d, mx);
        expect(views.length, `${d} : un menu`).toBeGreaterThan(d === "mitarbeiter" ? 2 : 3);
        expect(befund, `${d} : ${views.length} vues`).toEqual({});
      }, 900000);
    }
  });
}
