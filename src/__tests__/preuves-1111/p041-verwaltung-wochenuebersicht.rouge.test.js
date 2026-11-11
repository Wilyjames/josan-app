// ROUGE VOULU : Verwaltung (plan en LECTURE SEULE) — ③ la recherche de la Wochen-Übersicht vide la liste pour « ␣␣ » ou un double espace (App.jsx:12724) ; la Wochen-Übersicht offre « ＋ KW… » (« Woche anlegen & öffnen ») ; un tap pose une semaine fantôme et deux toasts rouges « Keine Berechtigung » — à verdir par la correction dans src/legacy/App.jsx:5732
// ============================================================
//  PARCOURS 041 (Verwaltung · Plan, Einsätze, Schichten, Einsatzsteuerung), 11.11.2026.
//  L'app CONSTRUITE dans Chromium, monde de banc local (PGlite), compte
//  p-rolle-verwaltung@bank.test, horloge de la page fixée au mercredi 11.11.2026.
//
//  ① Wochen-Übersicht : les colonnes « ＋ KW1 … ＋ KW12 » et « … +12 » sont
//     offertes à un profil qui n'écrit pas le plan (`darfSchreiben("plan",
//     "verwaltung") = false`, DISPO_PLAN_SCHREIBT = master/chefin/einsatzleiter).
//     Un tap : on part au Wochenplan, une colonne « KW1 » (sans ＋) apparaît dans
//     l'Übersicht alors que rien n'est écrit (elle disparaît au rechargement),
//     et deux toasts rouges « Nicht gespeichert … Keine Berechtigung ».
//     Cause : App.jsx:5732 `anlegen={props.addWeek?…:null}` sans garde de droit ;
//     `addWeek` (l.2598) pose la semaine localement avant que la porte refuse.
//     Attendu : pas de colonne « ＋ KW » pour qui ne peut pas créer de semaine ;
//     ou, si elle reste, aucun état fantôme ni toast d'erreur.
//  ③ Wochen-Übersicht › « Mitarbeiter suchen … » : deux espaces seuls, ou « Dorian  Hellmann »
//     (double espace), donnent « 0 MA » — la recherche ne rogne ni ne normalise
//     les espaces (App.jsx:12724 `r.name.toLowerCase().includes(q.toLowerCase())`).
//  ② (confirmation pour Verwaltung de P011-1 / F4 du parcours 031) : le Kasten
//     « Nur lesen » laisse taper l'Uhrzeit — la frappe reste affichée, rien ne
//     part. Cause : `GeduldigesFeld` sans `readOnly={nurLesen}` (App.jsx:10235…).
//  Données inventées. PARCOURS_DIST=<dossier> réutilise un build fait avec
//  l'adresse factice https://bank.supabase.co, sinon le banc construit (~3 min).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { appStarten } from "./p041-app-im-browser.mjs";

const MITTWOCH = "2026-11-11T09:00:00Z";   // 10:00 à Berlin, KW 46
let app;
beforeAll(async () => { app = await appStarten(); }, 900000);
afterAll(async () => { if (app) await app.aufraeumen(); });

const menue = (page, n) => page.evaluate((name) => {
  const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0] === name);
  if (!b) throw new Error("menu " + name); b.click();
}, n);
const kopfzeilen = (page) => page.evaluate(() => [...document.querySelectorAll("th.kwcol")].map((t) => t.innerText.replace(/\s+/g, " ").trim()));
const roteToasts = (page) => page.evaluate(() => [...document.querySelectorAll("[class*=toast]")].map((t) => t.innerText.trim())
  .filter((t) => /Keine Berechtigung|Nicht gespeichert/.test(t)));

describe("Parcours 041 · Verwaltung, Wochen-Übersicht et Wochenplan en lecture seule", () => {
  it("① « ＋ KW » : pas offert à qui ne crée pas de semaine — ou, s'il l'est, ni semaine fantôme ni toast rouge", async () => {
    for (const telefon of [true, false]) {
      const { page, ctx } = await app.anmelden("verwaltung", { jetzt: MITTWOCH, telefon });
      try {
        await menue(page, "Wochen-Übersicht"); await page.waitForTimeout(3000);
        const vorher = await kopfzeilen(page);
        expect(vorher.some((t) => /^KW46\b/.test(t)), "la semaine en cours est là").toBe(true);
        const plus = vorher.filter((t) => t.startsWith("＋ KW"));
        if (!plus.length) continue;                    // issue juste n°1 : rien d'offert
        const n0 = page.schreibt.length;
        await page.locator("th.kwcol").nth(vorher.indexOf(plus[0])).click();
        await page.waitForTimeout(2500);
        const toasts = await roteToasts(page);
        await menue(page, "Wochen-Übersicht"); await page.waitForTimeout(1500);
        const nachher = await kopfzeilen(page);
        const kw = plus[0].replace("＋ ", "").split(" ")[0];
        const geschrieben = page.schreibt.slice(n0).some((u) => /plan_woche_schreiben|plan_index_setzen/.test(u));
        expect({ telefon, toasts }, "aucun toast « Keine Berechtigung » pour un geste offert").toEqual({ telefon, toasts: [] });
        expect(!geschrieben && nachher.some((t) => t.startsWith(kw + " ")), `« ${kw} » affichée comme créée alors que rien n'est écrit`).toBe(false);
      } finally { await ctx.close(); }
    }
  }, 300000);

  it("② Kasten « Nur lesen » : l'Uhrzeit ne prend pas une frappe qui ne partira jamais", async () => {
    const { page, ctx } = await app.anmelden("verwaltung", { jetzt: MITTWOCH });
    try {
      await menue(page, "Disposition"); await page.waitForTimeout(3000);
      await page.locator("b.wm-zeit:visible").first().click(); await page.waitForTimeout(1500);
      expect(await page.getByText("Nur lesen — für den Wochenplan fehlt das Schreibrecht.").count()).toBeGreaterThan(0);
      const feld = page.locator("input[data-anker='kasten-uhrzeit'], [data-anker='kasten-uhrzeit'] input").first();
      const vorher = await feld.inputValue();
      if (!(await feld.isDisabled()) && (await feld.getAttribute("readonly")) == null) {
        await feld.fill("05:00-13:00"); await feld.blur(); await page.waitForTimeout(1200);
      }
      const nachher = await feld.inputValue();
      const geschrieben = page.schreibt.some((u) => /plan_woche_schreiben/.test(u));
      expect(geschrieben, "rien n'est écrit (droit tenu)").toBe(false);
      expect(nachher, "la frappe ne reste pas affichée comme acceptée").toBe(vorher);
    } finally { await ctx.close(); }
  }, 300000);

  it("③ Wochen-Übersicht : des espaces en trop ne vident pas la recherche", async () => {
    const { page, ctx } = await app.anmelden("verwaltung", { jetzt: MITTWOCH, telefon: false });
    try {
      await menue(page, "Wochen-Übersicht"); await page.waitForTimeout(2500);
      const suche = page.locator("input[placeholder^='Mitarbeiter suchen']").first();
      const pille = async (q) => { await suche.fill(q); await page.waitForTimeout(400);
        return page.evaluate(() => [...document.querySelectorAll(".conf-pill")].map((x) => x.innerText).join(" ")); };
      const alle = await pille("");
      expect(await pille("Dorian Hellmann"), "témoin").toMatch(/· 1 MA ·/);
      expect(await pille("  "), "deux espaces = pas de filtre").toBe(alle);
      expect(await pille("Dorian  Hellmann"), "double espace = même personne").toMatch(/· 1 MA ·/);
      expect(await pille(" dorian "), "espaces autour").toMatch(/· 1 MA ·/);
    } finally { await ctx.close(); }
  }, 300000);
});
