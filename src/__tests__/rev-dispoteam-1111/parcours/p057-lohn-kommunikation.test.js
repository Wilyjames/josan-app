// Repris du parcours 057 (a/parcours-057-1111) par la revue dispoteam, sans .rouge : ③ (P057-4, bandeau Push) et ④ (P057-5, initiales du Postfach).
// ① et ② (accueil / App.jsx:4335) vont au Lot C ; ils restent rouges sur la branche du parcours.
// @vitest-environment node
// ROUGE VOULU : Lohnbuchhaltung · la page d'accueil dit « Alle Nachrichten gelesen » et « Anträge entscheiden 2 » pendant que Team › Postfach porte 1 message non lu et Team › Anträge 1 décision ; le bandeau push colle « erhaltenIm Browser » ; le Postfach écrit « DO » pour Dorian Hellmann — à verdir par la correction dans src/legacy/App.jsx (l. 593, 4334, 4335 : import, openA, unread — remplacement ligne pour ligne), src/modules/dispoteam/komm/KommTeam.jsx (l. 1119) et src/modules/dispoteam/komm/KommRubriken.jsx (l. 19 et 92)
// ============================================================
//  PARCOURS 057 (11.11.2026) · Lohnbuchhaltung · Team, Chat, Mitteilungen, cloche — banc NAVIGATEUR.
//  L'app GEBAUTE + monde PGlite de toutes les migrations (_welt.mjs), compte p-rolle-lohn@bank.test,
//  1366×768. Un Mitarbeiter a écrit à la Lohnbuchhaltung (fil chat:konv:a_lohn_<ma>, la forme exacte
//  que le portail MA écrit, relevée dans l'app). Données ERFUNDEN, aucun réseau.
//  ① ② ③ ④ ROUGES aujourd'hui ; les témoins (Postfach 1, rail Anträge 1) disent que le fait existe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltStarten } from "./_welt057.mjs";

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

let team = null;
async function teamOeffnen() {
  if (team) return team;
  await W.klick(page, "Kommunikation"); await warten(1500);
  await W.klick(page, "Team"); await page.waitForSelector('[data-anker="team.chat"]', { timeout: 30000 }); await warten(2500);
  const rail = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll(".rail .rb")].map((b) => {
    const t = b.innerText.split("\n").map((x) => x.trim()).filter(Boolean); const n = t.find((x) => /^\d+$/.test(x)); return [t.find((x) => !/^\d+$/.test(x)), n ? Number(n) : 0]; })));
  team = { rail };
  return team;
}

/* RÉÉCRITURE DÉCLARÉE (zéro rouge, train 34 ; A.u-app1, ordre de A 06:21Z) : depuis le hotfix Team 88504a86bd (ordre de
   Proprietaire), le bloc du haut de Team (rubriques, bandeau Push, recherche, puces) s'ouvre REPLIÉ au bureau (kommAnsicht.js kopfZuStart).
   On le déplie d'abord par son chevron, et on attend l'ÉTAT data-kopf="auf", pas un délai. Étape ajoutée ; aucune assertion touchée. */
async function kopfAuf(page) {
  await page.waitForSelector("#komm-maquette #app[data-kopf]", { state: "attached", timeout: 30000 });
  if (await page.evaluate(() => document.querySelector("#komm-maquette #app").getAttribute("data-kopf") === "zu"))
    await page.click('[data-anker="team.kopf.umschalten.liste"]');
  await page.waitForSelector('#komm-maquette #app[data-kopf="auf"]', { state: "attached", timeout: 15000 });
  return page.evaluate(() => document.querySelector("#komm-maquette #app").getAttribute("data-kopf"));
}
describe("Parcours 057 · Lohnbuchhaltung : l'accueil dit la même chose que Team", () => {
  it("③ bandeau push refusé : le titre et la phrase « Im Browser blockiert … » ne sont pas collés", async () => {
    await teamOeffnen();
    expect(await kopfAuf(page), "le bloc du haut est déplié").toBe("auf");
    const b = await page.evaluate(() => { const t = document.querySelector('[data-anker="team.push"] .t'); if (!t) return null;
      const s = t.querySelector("span"); const rg = document.createRange(); rg.selectNodeContents(t.firstChild);
      return { text: t.innerText, titelUnten: rg.getBoundingClientRect().bottom, satzOben: s ? s.getBoundingClientRect().top : null }; });
    expect(b, "le bandeau « Benachrichtigungen … erhalten » est affiché (permission refusée)").not.toBe(null);
    expect(b.text).not.toMatch(/erhaltenIm/);
    expect(b.satzOben).toBeGreaterThanOrEqual(b.titelUnten - 1);
  }, 120000);

  it("④ Postfach : l'avatar d'un Mitarbeiter porte ses initiales (prénom + nom), comme partout ailleurs", async () => {
    await teamOeffnen();
    /* RÉÉCRITURE DÉCLARÉE (train 33, M2.train33, accord A.chef-train …f2di) : depuis le hotfix Team rubriques (32l, entré par la 32n) la barre de rubriques s'ouvre REPLIÉE au bureau ; on la montre d'abord par le bouton, comme hotfix-team-rubriken-1111-browser — étape ajoutée, aucune assertion touchée. */ if (await page.evaluate(() => { const a = document.querySelector("#komm-maquette #app"); return !!a && a.getAttribute("data-kopf") === "zu"; })) { await page.click('#left>.lh [data-anker^="team.kopf.umschalten."]'); await warten(400); } await W.klick(page, "Postfach", ".rail .rb"); await warten(1500);
    const av = await page.evaluate((name) => { const h = [...document.querySelectorAll(".pf-h")].find((x) => x.innerText.includes(name)); const a = h && h.querySelector(".av"); return a ? a.innerText.trim() : null; }, maName);
    const soll = maName.split(/\s+/).filter(Boolean);
    expect(av).toBe((soll[0][0] + soll[soll.length - 1][0]).toUpperCase());
  }, 120000);
});
