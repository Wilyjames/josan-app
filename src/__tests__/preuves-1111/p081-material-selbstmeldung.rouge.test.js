// ROUGE VOULU : la Materialwirtschaft qui saisit SON matériel dans le Kasten du
// Wochenplan se notifie elle-même « Material geplant — Material wurde vom
// Einsatzleiter geplant — bitte Status & Bestand pflegen » (cloche +1, bandeau
// « Neue Benachrichtigung », priorité « wichtig ») — à verdir par la correction
// dans src/legacy/App.jsx:9858 (`setMat` appelle `meldeMaterial` dès que
// `kannMaterial`, y compris quand l'auteur EST la Materialwirtschaft).
//
// Parcours 081 (Material / Lager · Plan, Einsätze, Schichten, Einsatzsteuerung),
// 11.11.2026. L'app CONSTRUITE dans Chromium, monde de banc local (PGlite),
// horloge de la page fixée au mercredi 11.11.2026 10:00 (Berlin). Données
// inventées. Durée : quelques minutes (build compris ; PARCOURS_DIST=<dossier>
// réutilise un build fait avec l'adresse factice https://bank.supabase.co).
//
// ① ROUGE : le Lagerist ajoute « Bauzaun » au lundi de Karlsruhe Gbf → aucun
//    avis « material_geplant » ne doit naître (il est l'auteur ET le seul
//    destinataire, `an: "dispo:material"`).
// ② TÉMOIN (vert) : le même geste par l'Einsatzleitung pose bien l'avis — la
//    règle A3 (Wortlaut 17.07) reste intacte, le banc mesure ce qu'il prétend.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { appStarten } from "./p081-app-im-browser.mjs";

const MITTWOCH = "2026-11-11T09:00:00Z";   // mercredi 11.11.2026, 10:00 à Berlin — KW 46
let app;

beforeAll(async () => { app = await appStarten(); }, 900000);
afterAll(async () => { if (app) await app.aufraeumen(); });

async function materialAvise() {
  const r = (await app.db.query("select value from public.app_state where key = 'state:notifv2'")).rows[0];
  const liste = r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : [];
  return (Array.isArray(liste) ? liste : []).filter((n) => n && n.typ === "material_geplant");
}

async function materialImMontagEintragen(drole, artikel) {
  const { page, ctx, fehler } = await app.anmelden(drole, { jetzt: MITTWOCH, telefon: false });
  try {
    await app.oeffnen(page, "Disposition", "Wochenplan");
    const karte = page.locator("#wp-k-0-0 > *").first();       // Karlsruhe Gbf, lundi 09.11
    await karte.scrollIntoViewIfNeeded(); await karte.click();
    const plus = page.locator("[data-anker='wochenplan.material.hinzufuegen']").first();
    await plus.waitFor({ timeout: 20000 });
    await plus.scrollIntoViewIfNeeded(); await plus.click();
    await page.waitForTimeout(1200);
    const feld = page.locator("[data-anker=k2-material-feld]").last();
    await feld.click(); await feld.type(artikel); await page.keyboard.press("Tab");
    await page.waitForTimeout(5000);
    const bloc = (await app.db.query("select material from public.plan_bloecke where source_key = 'plan:09.11-15.11.26:b0'")).rows[0];
    return { fehler, material: (bloc && bloc.material) || [] };
  } finally { await ctx.close(); }
}

describe("Parcours 081 · Materialwirtschaft, Material im Wochenplan-Kasten", () => {
  it("① sa propre saisie ne lui renvoie pas « Material wurde vom Einsatzleiter geplant »", async () => {
    const vorher = await materialAvise();
    const { fehler, material } = await materialImMontagEintragen("material", "Bauzaun");
    expect(material.some((m) => m[1] === "Bauzaun"), "la ligne est bien écrite (le geste a eu lieu)").toBe(true);
    expect(fehler).toEqual([]);
    const nachher = await materialAvise();
    const neu = nachher.filter((n) => !vorher.some((v) => v.id === n.id && v.created_at === n.created_at));
    expect(neu.map((n) => n.text), "avis « Material geplant » posé par la Materialwirtschaft pour elle-même").toEqual([]);
  }, 300000);

  it("② témoin : la saisie de l'Einsatzleitung pose l'avis à la Materialwirtschaft", async () => {
    const { material } = await materialImMontagEintragen("einsatzleiter", "Warnbake");
    expect(material.some((m) => m[1] === "Warnbake")).toBe(true);
    const avis = await materialAvise();
    expect(avis.some((n) => n.an === "dispo:material" && /Karlsruhe Gbf/.test(n.text))).toBe(true);
  }, 300000);
});
