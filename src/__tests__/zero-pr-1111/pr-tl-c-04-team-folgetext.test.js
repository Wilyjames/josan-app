// PR-tl-c-04 (M2.p-tl-c) — banc du profil, VERT depuis m2/zero-pr-tl-c-04-1111 (M2.ouv-profils) : KommTeam.jsx senden ne vide le champ que s'il porte encore le texte envoyé (brouillonNachSenden). Rouge sur la prod 32b @59df7dbdb8.
// Texte d'origine : ROUGE VOULU : PR-tl-c-04 — Kommunikation › Team (fil « Ganzes Team ») : le message tapé pendant l'envoi du précédent est effacé quand celui-ci aboutit — à verdir par la correction dans src/modules/dispoteam/komm/KommTeam.jsx (senden l.152-163, setText("") l.162)
// ============================================================
//  PROFILS 1111 · Teamleiter · axe C — banc d'ÉCRAN.
//  Build de prod, monde PGlite, Chromium, compte Teamleiter.
//  Réseau lent (réponses retardées de 4 s) : le Teamleiter envoie « A »
//  (Entrée), puis tape « B » et appuie sur Entrée pendant que « A » part.
//  Obtenu : « A » est envoyé ; l'Entrée de « B » est ignorée (busy) ; puis la
//  réussite de « A » exécute setText("") et efface « B ». « B » n'est ni en
//  base, ni à l'écran, ni dans le champ ; aucun mot. Attendu (Wortlaut (127)
//  §14.3 « ne se perd plus en silence ») : « B » reste dans le champ (ou part).
//  Sans navigateur dans le conteneur, le banc le dit et se tait.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";

const CHROME = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));
let w = null, r = null;
beforeAll(async () => {
  if (!CHROME) return;
  const lib = await import("../../../scripts/zero-pr-1111/tl-c-lib.mjs");
  w = await lib.weltStarten();
  const tl = await w.sitzung("teamleiter", { viewport: { width: 1440, height: 900 } }); const p = tl.page;
  await lib.menue(p, "Kommunikation"); await p.waitForTimeout(1000);
  await p.locator(".zentrale-glied", { hasText: "Team" }).first().click(); await p.waitForTimeout(1800);
  await p.locator(".content button", { hasText: "Ganzes Team" }).last().click(); await p.waitForTimeout(1500);
  const feld = p.getByPlaceholder("Nachricht eingeben");
  const los = tl.netz.verzoegern(/(POST|PATCH) \/rest\/v1\//, 4000);
  await feld.fill("Folgetext-A"); await feld.press("Enter"); await p.waitForTimeout(500);
  await feld.fill("Folgetext-B"); await feld.press("Enter"); await p.waitForTimeout(9000); los();
  const inBase = async (t) => (await w.sql("select count(*)::int n from public.dispo_gruppe_nachrichten x where x::text like $1", ["%" + t + "%"]))[0].n;
  r = { a: await inBase("Folgetext-A"), b: await inBase("Folgetext-B"), feld: await feld.inputValue() };
}, 420000);
afterAll(async () => { if (w) await w.schliessen(); });
const ohne = () => { if (!w) { console.warn("[profils-1111 tl-c] übersprungen: kein Chromium im Container"); return true; } return false; };

describe("PR-tl-c-04 · Team : le message tapé pendant un envoi lent", () => {
  it("témoin : « A » est en base une fois", () => { if (ohne()) return; expect(r.a).toBe(1); });
  it("« B » n'est pas perdu : envoyé, ou encore dans le champ", () => {
    if (ohne()) return;
    expect(r.b === 1 || r.feld === "Folgetext-B", `B en base : ${r.b}, champ : « ${r.feld} »`).toBe(true);
  });
});
