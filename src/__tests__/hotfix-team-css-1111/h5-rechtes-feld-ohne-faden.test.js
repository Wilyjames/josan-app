// GARDIEN (plus « .rouge ») : cette faute est corrigée sur la tête du train express — le banc n'est plus là pour prouver
// le rouge mais pour empêcher le retour. Le rouge d'origine, chiffré, est gardé dans le commentaire ci-dessous et dans
// HOTFIX-TEAM-CSS/RAPPORT.md (branche de travail m2/hotfix-team-css-1111).
// ROUGE VOULU : sur un onglet du rail qui n'ouvre AUCUN fil (Meldungen, Aufgaben, Anträge, Anforderung — et Postfach tant qu'aucun
// fil n'y est ouvert), le volet droit garde le carton d'attente des Chats (« Team · Wähle einen Chat aus. ») ou le fil des Chats resté
// ouvert, et prend 57 à 59 % du cadre pendant que la liste de l'onglet coupe ses titres — à verdir par
// HOTFIX-TEAM-CSS/5-dispoteam-rechtes-feld-ohne-faden.patch
// ============================================================
//  HOTFIX-TEAM-CSS-5 (le propriétaire, 11.11.2026 : « 3 volet droit Team — Wähle einen Chat aus vide et trop large sur un onglet sans fil ») —
//  banc NAVIGATEUR (Chromium, Vite), scène browser/rechts.jsx (TeamChat RÉEL en mode démo, coque complète avec la barre latérale, feuilles réelles, aucun réseau).
//  Vu dans l'app bâtie (monde de banc, Einsatzleitung) : à 1900×980 le volet droit prend 918 px sur 1548 (59 %) et la liste 630 ;
//  à 1440×900, 632 px sur 1108 (57 %) et la liste 476 — sur Meldungen, Postfach, Aufgaben, Anträge ET Anforderung.
//  LA RÈGLE JUGÉE : KommTeam.jsx:1186-1187 — le volet droit ne sait montrer QUE les fils de Chats, le fil du Postfach et le détail
//  d'une Anfrage. Sur un onglet dont il ne peut rien montrer, il ne prend pas de place : la liste de l'onglet a tout le cadre.
//  Chats et Anfragen gardent le leur (témoins VERTS) : là, le carton d'attente a un sens, la liste est faite pour y choisir.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/hotfix-team-css-1111/browser/rechts.html";
let server, browser, basis;
const fremd = [];

// Les onglets du rail qui n'ouvrent aucun fil (KommTeam.jsx:1138-1160 pour les ancres, 1186-1187 pour ce que le volet sait montrer).
const OHNE_FADEN = [["bell", "Meldungen"], ["aufg", "Aufgaben"], ["antr", "Anträge"], ["outbox", "Anforderung"], ["post", "Postfach"]];
const MIT_FADEN = [["chats", "Chats"], ["anfr", "Anfragen"]];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function messen(width, height, reiter) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE);
  // HOTFIX 11.11 (rubriques de Team, A.hotfix-team-rubriken) : Team s'ouvre désormais BARRE DE RUBRIQUES REPLIÉE au bureau et sur
  // tablette (ordre de le propriétaire : « ça s'ouvre avec les menus cachés »). Le banc fait donc ce que la personne fait : il montre la
  // barre par le geste nommé (le chevron près de « Chats », aria-expanded) avant de choisir un onglet. Rien n'est jugé ici-dessus ;
  // ce que ce banc mesure, une fois l'onglet ouvert, est inchangé.
  await page.waitForSelector('#komm-maquette.teamapp [data-anker^="team.kopf.umschalten."]', { timeout: 90000 });
  await page.evaluate(() => { const k = document.querySelector('#komm-maquette.teamapp [data-anker^="team.kopf.umschalten."]'); if (k && k.getAttribute("aria-expanded") === "false") k.click(); });
  await page.waitForSelector("#komm-maquette.teamapp #rail", { timeout: 90000 });
  await page.click(`[data-anker="team.rail.${reiter}"]`);
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => {
    const r = (e) => { if (!e) return { x: 0, w: 0 }; const b = e.getBoundingClientRect(); return { x: Math.round(b.left), w: Math.round(b.width) }; };
    const app = document.querySelector("#komm-maquette .app");
    return { cadre: r(app), links: r(document.getElementById("left")), rechts: r(document.getElementById("chat")),
      aktuell: (document.querySelector('#rail [aria-current="true"]') || {}).getAttribute ? document.querySelector('#rail [aria-current="true"]').getAttribute("data-anker") : null };
  });
  await page.close();
  return m;
}

describe("HOTFIX-TEAM-CSS-5 · Team : le volet droit ne prend pas la place d'un onglet dont il ne montre rien", () => {
  for (const [w, h] of [[1900, 980], [1440, 900]]) {
    for (const [k, nom] of OHNE_FADEN) {
      it(`${w}×${h} · ${nom} : le volet droit ne prend aucune place, la liste a tout le cadre`, async () => {
        const m = await messen(w, h, k);
        expect(m.aktuell, "l'onglet est bien celui qu'on a ouvert").toBe("team.rail." + k);
        expect(m.rechts.w, `largeur du volet droit (${m.rechts.w} px sur ${m.cadre.w})`).toBe(0);
        expect(m.cadre.w - m.links.w, `la liste a tout le cadre (liste ${m.links.w}, cadre ${m.cadre.w})`).toBeLessThanOrEqual(1);
        expect(fremd).toEqual([]);
      }, 120000);
    }
    for (const [k, nom] of MIT_FADEN) {
      it(`${w}×${h} · ${nom} — TÉMOIN : le volet droit reste, la liste y choisit`, async () => {
        const m = await messen(w, h, k);
        expect(m.aktuell).toBe("team.rail." + k);
        expect(m.rechts.w, "le volet droit garde sa place").toBeGreaterThan(200);
        expect(fremd).toEqual([]);
      }, 120000);
    }
  }
});
