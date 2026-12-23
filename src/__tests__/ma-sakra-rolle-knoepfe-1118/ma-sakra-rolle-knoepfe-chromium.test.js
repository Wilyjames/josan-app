// ============================================================
//  18.11.2026 · Décision du propriétaire (via M6) — MA › Plan › fiche du Sakra, « Zeiterfassung — mein Team »
//  (Zeiterfassung sicht="sakra") : sous la clé NEUVE `ze:sakra_rolle_knoepfe_aus` (AUS par défaut), les boutons que
//  le rôle Sakra ne peut jamais utiliser ici sont MASQUÉS (sakraRolleKnoepfe.js) ; un bouton désactivé pour une
//  autre raison reste visible ; AUS = l'écran d'hier.
//  Le banc ouvre l'app ENTIÈRE en démo (`/ma/plan?dev=ma&welt=palette&mid=ma-13`, horloge 09.11.2026 07:30 — MA-13 est
//  le Sakra de BS-014 ce jour-là), pose la carte des clés (backendFlag._readFromFuerBank) AVANT d'ouvrir la fiche, et à
//  390 (toucher) et 1280 :
//    ① AUS : les boutons fermés par le rôle sont là, désactivés (rien ne change) ;
//    ② AN : aucun d'eux n'est rendu ; il ne reste AUCUN bouton désactivé dont la raison est le rôle (title = refus du
//       rôle ou renvoi ailleurs) ; « Speichern » (désactivé faute de changement) reste, puis s'active après une saisie
//       Ist ; Präsenz, Verlauf et les filtres restent.
//    ②a (CTRL 18.11) AN : la Durchführung n'est plus un choix mais l'ÉTAT reste lisible, en texte (= la pastille), avec le
//       motif quand « nicht durchgeführt » ; aucun bloc masqué ne cache une valeur (« Freigegeben » reste en texte).
//  ③ pur : la clé n'agit que pour sicht="sakra", seulement sur « an », et seulement quand le refus VIENT DU RÔLE
//     (session Mitarbeiter) — ③b une Sperre seule (ou le refus d'un profil Dispo) ne masque rien ; le motif se lit.
//  ④ (M6 18.11, 1129j — constat R9 sur la prod 813de55890) : un monde AVEC un décompte complet (Abrechnung du Lohn,
//     ERFUNDEN, posée dans state:zeitbefunde de la démo, une pastille « gesehen » de la Geschäftsführung) — le monde
//     démo n'en avait aucun, ② ne voyait pas « Zurücknehmen » (ze-abr-zurueck) ni « Gesehen » (ze-abr-gesehen) :
//     AUS, ils sont là, désactivés par le rôle ; AN, ils ne sont pas rendus, et le regard (pastilles) reste lisible.
//     Rouge sur 813de55890 (④ AN : les deux boutons rendus), vert avec. Les deux ancres et le titre du refus « gesehen »
//     rejoignent ROLLE / ROLLE_TITEL (② plus strict, rien de retiré).
//  Rouge sur 78561884d0 (② les boutons sont là), vert avec. Captures : SAKRA_ROLLE_CAPTURES=<dossier> (noms floutés).
//  Rien ne sort de 127.0.0.1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import process from "node:process";
import { fileURLToPath } from "node:url";
import * as SRK from "../../modules/zeitbefund/sakraRolleKnoepfe.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const KEY = "ze:sakra_rolle_knoepfe_aus";
// fermés par le RÔLE dans la vue du Sakra (titres mesurés : refus du rôle ou « wird im Lohn-Monat … / liegt im LN-Management »)
const ROLLE = ["ze-export-nachweis", "ze-export-lnw", "ze-abschluss", "ze-alle-anwesend", "ze-nach-plan", "ze-kasten-durchgefuehrt",
  "ze-ist-freigeben", "ze-abr-oeffnen", "ze-korrektur", "ze-durch-wahl", "ze-abwesenheit", "ze-ruecknahme", "ze-abr-zurueck", "ze-abr-gesehen", "ze-wo"];   // ze-wo (23.12) : les phrases qui expliquent ces boutons
const ROLLE_TITEL = /nur Ist-Zeiten ein|im Lohn-Monat (übergeben|abgeschlossen)|liegt im LN-Management|kann eine Korrektur nicht als gesehen/;
let server, browser;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  browser = await chromium.launch();
}, 240000);
afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

async function blatt(breite, an, { abrechnung = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, timezoneId: "Europe/Berlin", ...(breite < 820 ? { hasTouch: true, isMobile: true } : {}) });
  const p = await ctx.newPage();
  await p.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto("http://127.0.0.1:" + server.httpServer.address().port + "/ma/plan?dev=ma&welt=palette&mid=ma-13");
  await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 180000 }); await p.waitForTimeout(2500);
  // en chaîne : vitest réécrirait un import() écrit dans une fonction ; le module est celui de l'app (même URL vite)
  await p.evaluate(`(async () => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(${JSON.stringify(an ? { [KEY]: "an" } : {})}); })()`);
  await p.locator('[data-anker="ma-tab-plan"]').first().click(); await p.waitForTimeout(1500);
  const karten = p.locator(".mx-pl-days button, .mx-pl-days article");
  for (let i = 0; i < Math.min(await karten.count(), 5); i++) { await karten.nth(i).click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(800); if (await p.locator('[data-anker="ma-sakra-zeit"]').count()) break; }
  expect(await p.locator('[data-anker="ma-sakra-zeit"]').count(), "la carte « Zeiterfassung — mein Team » est dans la fiche").toBe(1);
  if (abrechnung) {
    // ④ les id des lignes affichées (props de la ligne React), puis un décompte ERFUNDEN par ligne dans le magasin de la démo
    const ids = await p.evaluate(() => [...document.querySelectorAll('[data-anker="ma-sakra-zeit"] tr[data-anker="ze-zeile"]')].map((tr) => {
      const k = Object.keys(tr).find((x) => x.startsWith("__reactFiber$")); let f = tr[k];
      while (f && !(f.memoizedProps && f.memoizedProps.z)) f = f.return; return f ? f.memoizedProps.z.id : null; }).filter(Boolean));
    expect(ids.length, "④ des lignes de personne à décompter").toBeGreaterThan(0);
    await p.evaluate(`(async () => {
      const st = await import("/src/lib/storage.js"); const qc = await import("/src/data/queryClient.js");
      const alt = (await st.sGet("state:zeitbefunde", {})) || {}; const neu = { ...alt };
      for (const id of ${JSON.stringify(ids)}) neu[id] = { ...(alt[id] || {}), korrekturen: [{ art: "abrechnung", id: "vt-abr-" + id, minuten: 480, vorschlagMinuten: 480,
        kategorie: "einsatz_nicht_erfasst", text: "VT Decompte", akteur: "VT-Lohn", rolle: "lohn", ts: "2026-11-09T06:00:00.000Z", version: 1,
        gesehenVon: { chefin: { von: "VT-GF", ts: "2026-11-09T06:10:00.000Z" } } }] };
      await st.sSet("state:zeitbefunde", neu);
      await qc.queryClient.invalidateQueries({ queryKey: ["zeitbefund"] });
    })()`);
    await p.waitForTimeout(1500);
    expect(await p.locator('[data-anker="ma-sakra-zeit"] [data-anker="ze-abr-blick"]').count(), "④ le décompte est affiché (le regard des trois rôles)").toBeGreaterThan(0);
  }
  return { ctx, p };
}
const messe = (p) => p.evaluate((rolle) => {
  const k = document.querySelector('[data-anker="ma-sakra-zeit"]');
  const da = (a) => k.querySelectorAll(`[data-anker="${a}"]`).length;
  const zu = [...k.querySelectorAll("button:disabled, select:disabled")].filter((e) => e.getClientRects().length).map((e) => ({ a: e.getAttribute("data-anker") || "", t: e.title || "" }));
  const zeilen = [...k.querySelectorAll("tr.ze-zeile")].filter((e) => e.getClientRects().length);
  const lesen = zeilen.map((z) => { const t = z.querySelector('[data-anker="ze-durch-lesen"]'), c = z.querySelector('[data-anker="ze-chip-durchfuehrung"]');
    return { text: t ? t.textContent.trim() : null, sichtbar: !!t && t.getClientRects().length > 0, chip: c ? c.textContent.trim() : "" }; });
  return { lesen, rolle: Object.fromEntries(rolle.map((a) => [a, da(a)])), zu, rest: ["ze-ist-speichern", "ze-praesenz-wahl", "ze-historie", "ze-filter-vor_abschluss"].map((a) => [a, da(a)]) };
}, ROLLE);
const fang = async (p, name) => {
  const d = process.env.SAKRA_ROLLE_CAPTURES; if (!d) return;
  await p.addStyleTag({ content: '[data-anker="ma-sakra-zeit"] :is(.ze-person, .ze-name){filter:blur(5px)}' });
  for (const [teil, sel] of [["kopf", '[data-anker="ma-sakra-zeit"] .ze-kopf'], ["kasten", '[data-anker="ma-sakra-zeit"] .ze-kasten'], ["zeile", '[data-anker="ma-sakra-zeit"] tr.ze-zeile'], ["durch", '[data-anker="ma-sakra-zeit"] td.ze-durch']]) {
    if (!(await p.locator(sel).count())) continue;
    await p.locator(sel).first().evaluate((e) => e.scrollIntoView({ block: e.matches("td") ? "center" : "start" })); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(d, `${name}-${teil}.png`) });
  }
};

describe("MA › fiche du Sakra : ce que le rôle ferme se masque, sous sa clé (Chromium, app entière en démo)", () => {
  for (const breite of [390, 1280]) {
    it(`${breite} px : ① AUS, les boutons fermés par le rôle sont là, désactivés`, async () => {
      const { ctx, p } = await blatt(breite, false);
      try {
        const m = await messe(p);
        expect(m.lesen.every((x) => x.text === null), "① AUS : pas de texte de lecture, le choix d'hier").toBe(true);
        for (const a of ["ze-export-nachweis", "ze-export-lnw", "ze-abschluss", "ze-ist-freigeben", "ze-abr-oeffnen", "ze-korrektur", "ze-alle-anwesend"])
          expect(m.rolle[a], `① AUS : ${a} rendu`).toBeGreaterThan(0);
        expect(m.zu.filter((x) => ROLLE_TITEL.test(x.t)).length, "① AUS : désactivés par le rôle, comme hier").toBeGreaterThan(5);
        await fang(p, `aus-${breite}`);
      } finally { await ctx.close(); }
    }, 400000);

    it(`${breite} px : ② AN, rien de ce que le rôle ferme ; le reste est là ; Speichern s'active après une saisie`, async () => {
      const { ctx, p } = await blatt(breite, true);
      try {
        const m = await messe(p);
        expect(Object.entries(m.rolle).filter(([, n]) => n > 0).map(([a]) => a), "② AN : aucun bouton fermé par le rôle").toEqual([]);
        expect(m.zu.filter((x) => ROLLE_TITEL.test(x.t)).map((x) => `${x.a} « ${x.t.slice(0, 50)} »`), "② AN : plus aucun désactivé « par le rôle »").toEqual([]);
        for (const [a, n] of m.rest) expect(n, `② AN : ${a} reste`).toBeGreaterThan(0);
        expect(m.lesen.length, "②a des lignes de personne").toBeGreaterThan(0);
        for (const x of m.lesen) {
          expect(x.sichtbar, "②a AN : la Durchführung se lit en texte").toBe(true);
          expect(x.text.toLowerCase().startsWith(x.chip.toLowerCase()), `②a « ${x.text} » commence par l'état de la pastille « ${x.chip} »`).toBe(true);
        }
        expect(m.zu.some((x) => x.a === "ze-ist-speichern"), "② AN : « Speichern » désactivé pour une autre raison (rien à enregistrer) reste visible").toBe(true);
        await fang(p, `an-${breite}`);
        await p.locator('[data-anker="ze-ist-von"]').first().fill("07:00");
        await p.locator('[data-anker="ze-ist-bis"]').first().fill("15:30");
        await p.waitForTimeout(300);
        expect(await p.locator('[data-anker="ma-sakra-zeit"] [data-anker="ze-ist-speichern"]:not(:disabled)').count(), "② AN : Speichern s'active après une saisie Ist").toBeGreaterThan(0);
      } finally { await ctx.close(); }
    }, 400000);
  }

  for (const breite of [390, 1280]) {
    it(`${breite} px : ④ décompte complet — AUS : Zurücknehmen et Gesehen là, désactivés par le rôle ; AN : masqués, le regard reste`, async () => {
      for (const an of [false, true]) {
        const { ctx, p } = await blatt(breite, an, { abrechnung: true });
        try {
          const m = await p.evaluate(() => { const k = document.querySelector('[data-anker="ma-sakra-zeit"]');
            const knopf = (a) => [...k.querySelectorAll(`[data-anker="${a}"]`)].filter((e) => e.getClientRects().length).map((e) => ({ zu: e.disabled, t: e.title || "" }));
            return { zurueck: knopf("ze-abr-zurueck"), gesehen: knopf("ze-abr-gesehen"), chef: k.querySelectorAll('[data-anker="ze-abr-blick-chefin"].green').length,
              blick: k.querySelectorAll('[data-anker="ze-abr-blick"]').length }; });
          expect(m.blick, `④ ${an ? "AN" : "AUS"} : le regard (pastilles) reste lisible`).toBeGreaterThan(0);
          expect(m.chef, `④ ${an ? "AN" : "AUS"} : la pastille « gesehen » de la Geschäftsführung`).toBeGreaterThan(0);
          if (!an) {
            expect(m.zurueck.length, "④ AUS : « Zurücknehmen » rendu").toBeGreaterThan(0);
            expect(m.gesehen.length, "④ AUS : « Gesehen » rendu").toBeGreaterThan(0);
            for (const x of [...m.zurueck, ...m.gesehen]) { expect(x.zu, "④ AUS : désactivé, comme hier").toBe(true); expect(x.t, "④ AUS : refus du rôle").toMatch(ROLLE_TITEL); }
          } else {
            expect(m.zurueck, "④ AN : « Zurücknehmen » masqué").toEqual([]);
            expect(m.gesehen, "④ AN : « Gesehen » masqué").toEqual([]);
          }
        } finally { await ctx.close(); }
      }
    }, 600000);
  }

  it("③ pur : seulement sicht=\"sakra\", seulement « an », seulement le refus du rôle ; ③b une Sperre seule ne masque rien", () => {
    expect(SRK.SAKRA_ROLLE_KNOEPFE_SCHALTER).toBe(KEY);
    expect(SRK.rolleKnoepfeVerstecken("sakra", true, true)).toBe(true);
    for (const [s, an, ma] of [["sakra", false, true], ["durchfuehrung", true, true], ["lohn", true, true], ["", true, true]]) expect(SRK.rolleKnoepfeVerstecken(s, an, ma), `${s} ${an}`).toBe(false);
    // ③b : refus qui ne vient pas du rôle (profil Dispo sans droit, Sperre du jour, mois clos) → rien de masqué
    expect(SRK.rolleKnoepfeVerstecken("sakra", true, false)).toBe(false);
    expect(SRK.rolleKnoepfeVerstecken("sakra", true, undefined)).toBe(false);
    const Z = fs.readFileSync(path.join(WURZEL, "src/modules/zeitbefund/components/Zeiterfassung.jsx"), "utf8");
    expect(Z, "③b le câblage passe la session Mitarbeiter (le rôle), pas !darf").toContain("rolleKnoepfeVerstecken(sicht, sakraRolleKnoepfeAn(), maSitzung)");
    expect(Z.includes("rolleAus && !darf"), "③b plus aucun masquage sur !darf").toBe(false);
    // ②a : la lecture de la Durchführung, état et motif
    expect(SRK.durchfuehrungLesen({ status: "offen" })).toBe("Noch nicht festgestellt");
    expect(SRK.durchfuehrungLesen({ status: "durchgefuehrt" })).toBe("Durchgeführt");
    expect(SRK.durchfuehrungLesen({ status: "nicht_durchgefuehrt", grundId: "krank" })).toBe("Nicht durchgeführt — Krank gemeldet");
    expect(SRK.durchfuehrungLesen({ status: "nicht_durchgefuehrt", grundId: null })).toBe("Nicht durchgeführt");
    expect(SRK.durchfuehrungLesen(null)).toBe("Noch nicht festgestellt");
    expect(SRK.sakraRolleKnoepfeAn(() => true)).toBe(true);
    expect(SRK.sakraRolleKnoepfeAn(() => false)).toBe(false);
    expect(SRK.sakraRolleKnoepfeAn(() => { throw new Error("x"); })).toBe(false);
  });
});
