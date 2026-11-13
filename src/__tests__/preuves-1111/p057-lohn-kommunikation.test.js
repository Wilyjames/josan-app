// @vitest-environment node
// ROUGE VOULU : Lohnbuchhaltung · la page d'accueil dit « Alle Nachrichten gelesen » et « Anträge entscheiden 2 » pendant que Team › Postfach porte 1 message non lu et Team › Anträge 1 décision ; le bandeau push colle « erhaltenIm Browser » ; le Postfach écrit « DO » pour Dorian Hellmann — à verdir par la correction dans src/legacy/App.jsx (l. 593, 4334, 4335 : import, openA, unread — remplacement ligne pour ligne), src/modules/dispoteam/komm/KommTeam.jsx (l. 1119) et src/modules/dispoteam/komm/KommRubriken.jsx (l. 19 et 92)
// RÉÉCRITURE DÉCLARÉE 12.11 (M2.chef-preuves) : témoin seul — Team au bureau s'ouvre barre repliée (88504a86bd, kopfZuStart), le témoin la déplie. 10 expect, inchangé.
// ============================================================
//  PARCOURS 057 (11.11.2026) · Lohnbuchhaltung · Team, Chat, Mitteilungen, cloche — banc NAVIGATEUR.
//  L'app GEBAUTE + monde PGlite de toutes les migrations (_welt.mjs), compte p-rolle-lohn@bank.test,
//  1366×768. Un Mitarbeiter a écrit à la Lohnbuchhaltung (fil chat:konv:a_lohn_<ma>, la forme exacte
//  que le portail MA écrit, relevée dans l'app). Données ERFUNDEN, aucun réseau.
//  ① ② ③ ④ ROUGES aujourd'hui ; les témoins (Postfach 1, rail Anträge 1) disent que le fait existe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltStarten } from "./p057-_welt.mjs";

let W, page, maId, maName;
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

beforeAll(async () => {
  W = await weltStarten();
  const sd = JSON.parse((await W.db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
  maId = String(sd.mitarbeiter[0].id); maName = sd.mitarbeiter[0].name;
  const konv = "a_lohn_" + maId;
  const msg = { id: `c-s-a-lohn-${maId}-${maId}-p057`, sendeSchluessel: `s_a-lohn-${maId}_${maId}_p057`, text: "Frage zur Lohnabrechnung Oktober (erfunden)",
    vonName: maName, vonId: maId, vonRolle: null, ts: new Date(Date.now() - 600000).toISOString(), dateiName: null, dateiId: null, gepinnt: false, gelesenVon: [] };
  const kv = (k, v) => W.db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  await kv("chat:konv:" + konv, { messages: [msg] });
  await kv("state:chatindex", [konv]);
  page = await W.anmelden("lohn");
  await page.waitForSelector('[data-anker="start.erledigen.zeile"][data-id="msgs"]', { timeout: 60000 });
  await warten(2500);
}, 600000);
afterAll(async () => { if (W) await W.stoppen(); });

const lageZeile = (id) => page.evaluate((id) => { const z = document.querySelector(`[data-anker="start.erledigen.zeile"][data-id="${id}"]`); return z ? z.innerText.replace(/\s+/g, " ").trim() : null; }, id);
const zahl = (s) => { const m = /(\d+)\s*$/.exec(String(s || "")); return m ? Number(m[1]) : 0; };
let team = null;
async function teamOeffnen() {
  if (team) return team;
  await W.klick(page, "Kommunikation"); await warten(1500);
  await W.klick(page, "Team"); await page.waitForSelector('[data-anker="team.chat"]', { timeout: 30000 }); await warten(2500);
  // 12.11 (M2.reste-partiel) : au bureau, Team s'ouvre la barre des rubriques REPLIÉE (ordre du propriétaire du 11.11,
  // komm/kommAnsicht.js kopfZuStart) ; le bouton ⌄ « Bereiche einblenden » la rend. Le témoin la déplie d'abord.
  const zu = await page.evaluate(() => document.querySelector("#app") && document.querySelector("#app").getAttribute("data-kopf") === "zu");
  if (zu) { await page.locator('[data-anker^="team.kopf.umschalten."]').first().click(); await warten(800); }
  const rail = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll(".rail .rb")].map((b) => {
    const t = b.innerText.split("\n").map((x) => x.trim()).filter(Boolean); const n = t.find((x) => /^\d+$/.test(x)); return [t.find((x) => !/^\d+$/.test(x)), n ? Number(n) : 0]; })));
  team = { rail };
  return team;
}

describe("Parcours 057 · Lohnbuchhaltung : l'accueil dit la même chose que Team", () => {
  it("① un message non lu d'un Mitarbeiter au Postfach Lohn : l'accueil ne dit pas « Alle Nachrichten gelesen »", async () => {
    const lage = await lageZeile("msgs");
    const { rail } = await teamOeffnen();
    expect(rail.Postfach, "témoin : Team › Postfach porte le message non lu").toBe(1);
    expect(lage, "ligne « Nachrichten » de l'accueil").not.toMatch(/Alle Nachrichten gelesen/);
    expect(zahl(lage)).toBe(rail.Postfach);
    expect(W.fremd).toEqual([]);
  }, 120000);

  it("② « Anträge entscheiden » compte ce que la Lohnbuchhaltung décide — le même nombre que Team › Anträge", async () => {
    await page.goto(W.app, { waitUntil: "domcontentloaded" }); team = null;
    await page.waitForSelector('[data-anker="start.erledigen.zeile"][data-id="antr"]', { timeout: 60000 }); await warten(2500);
    const lage = await lageZeile("antr");
    const { rail } = await teamOeffnen();
    expect(rail["Anträge"], "témoin : Team › Anträge (ce que CE profil décide)").toBe(1);
    expect(zahl(lage), "accueil : " + lage).toBe(rail["Anträge"]);
  }, 120000);

  it("③ bandeau push refusé : le titre et la phrase « Im Browser blockiert … » ne sont pas collés", async () => {
    await teamOeffnen();
    const b = await page.evaluate(() => { const t = document.querySelector('[data-anker="team.push"] .t'); if (!t) return null;
      const s = t.querySelector("span"); const rg = document.createRange(); rg.selectNodeContents(t.firstChild);
      return { text: t.innerText, titelUnten: rg.getBoundingClientRect().bottom, satzOben: s ? s.getBoundingClientRect().top : null }; });
    expect(b, "le bandeau « Benachrichtigungen … erhalten » est affiché (permission refusée)").not.toBe(null);
    expect(b.text).not.toMatch(/erhaltenIm/);
    expect(b.satzOben).toBeGreaterThanOrEqual(b.titelUnten - 1);
  }, 120000);

  it("④ Postfach : l'avatar d'un Mitarbeiter porte ses initiales (prénom + nom), comme partout ailleurs", async () => {
    await teamOeffnen();
    await W.klick(page, "Postfach", ".rail .rb"); await warten(1500);
    const av = await page.evaluate((name) => { const h = [...document.querySelectorAll(".pf-h")].find((x) => x.innerText.includes(name)); const a = h && h.querySelector(".av"); return a ? a.innerText.trim() : null; }, maName);
    const soll = maName.split(/\s+/).filter(Boolean);
    expect(av).toBe((soll[0][0] + soll[soll.length - 1][0]).toUpperCase());
  }, 120000);
});
