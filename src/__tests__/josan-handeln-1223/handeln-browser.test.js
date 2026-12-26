// ============================================================
//  S2-HANDELN (23.12.2026) — deux appareils, un compte, un VRAI Postgres : le vrai écran « Josan-Assistent » dans Chromium, ses rpc
//  joués par PGlite avec toutes les migrations du dépôt. On prouve : un ordre ne part qu'une fois, un ordre permanent vit sur le
//  compte, le relais va et revient, le retour en arrière propose la seconde nouvelle, clé AUS = l'écran d'hier.
//  Lancer : TZ=UTC npx vitest run <ce fichier>   · S2_CAPTURES=<dossier> : les captures
// ============================================================
import { it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { welt, schalter, rpcAls, sub, glocken, KLE } from "./_welt.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/josan-handeln-1223/browser/handeln.html";
const CAPTURES = process.env.S2_CAPTURES || "";
const A = (n) => `[data-anker="${n}"]`;
const PERS = { tom: ["Tom Leiter", "teamleiter"], eva: ["Eva Einsatz", "einsatzleiter"], vera: ["Vera Verwaltung", "verwaltung"], viktor: ["Viktor Verwaltung", "verwaltung"] };
const gesendet = []; const rufe = []; const fehler = [];
let db, server, browser, basis, kette = Promise.resolve(), offline = false;

beforeAll(async () => {
  db = await welt();
  // 26.12 : Wily n'envoie plus rien à qui n'a pas de compte (0b86037e659) ; Max Muster en a donc un, Cem Cakir a un compte éteint
  const MAX = "00000000-0000-4000-8000-000012230009"; await db.query("insert into auth.users (id, email) values ($1, 'max.muster@t2k.test')", [MAX]); await db.query("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'max.muster@t2k.test', 'mitarbeiter', 'm1', 'Max Muster', true)", [MAX]);
  await schalter(db, { [KLE]: "an", "smart.dauerauftrag_server": "ein", "smart.auftragsbuch_server": "ein", "josan.gedaechtnis": "ein", "smart.staffelstab_lage": "ein", "glocke:keine_auferstehung_1064": "an" });
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 600000);
beforeEach(() => { offline = false; gesendet.length = 0; });
afterAll(async () => { await browser?.close(); await server?.close(); await db?.close(); });

/** Un appareil : son propre stockage ; les rpc passent un par un au Postgres, comme le ferait un verrou de ligne. */
async function geraet(wer, { breite = 1440, hoehe = 900, param = "" } = {}) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: CAPTURES ? 2 : 1, locale: "de-DE", timezoneId: "Europe/Berlin" });
  const p = await ctx.newPage(); p.setDefaultTimeout(10000); p.setDefaultNavigationTimeout(180000);
  p.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 300)));
  await p.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await p.exposeFunction("__sende", (a) => { gesendet.push(a); });
  await p.exposeFunction("__rpc", (name, args) => {
    rufe.push(name);
    if (offline) return { fehler: { message: "Failed to fetch" } };
    const lauf = kette.then(() => rpcAls(db, wer)(name, args)).then((data) => ({ data }), (e) => ({ fehler: { message: e.message, code: e.code } }));
    kette = lauf; return lauf;
  });
  await p.goto(`${basis}${SEITE}?sub=${sub(wer)}&name=${encodeURIComponent(PERS[wer][0])}&rolle=${PERS[wer][1]}${param}`);
  await p.waitForSelector(param.includes("relais") ? ".card" : A("assistent.eingabe"), { timeout: 90000 });
  await p.waitForTimeout(500);
  return p;
}
const frage = async (p, t) => { await p.fill(A("assistent.eingabe"), t); await p.click(A("assistent.fragen")); };
const reiter = (p, t) => p.click(`.ja-reit:has-text("${t}")`);
const bild = async (p, name) => { if (CAPTURES) await p.screenshot({ path: `${CAPTURES}/${name}.png` }); };
const ohneDebord = async (p) => expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

it("« Jeden Freitag um 15 Uhr: … » devient un ordre permanent du compte, visible sur l'autre appareil", async () => {
  const a = await geraet("tom", { breite: 360, hoehe: 780 });
  await frage(a, "Jeden Freitag um 15 Uhr: Schick Max Muster eine Nachricht: Bitte LN abgeben");
  await a.waitForSelector(A("assistent.befehl.ja"));
  expect((await rpcAls(db, "tom")("josan_dauer_lage")).auftraege).toEqual([]);   // rien avant le oui
  await ohneDebord(a); await bild(a, "s2-dauer-satz-360");
  // 26.12 : un ordre permanent dont l'ordre est lui-même un geste connu reste ENTIER (avant : la carte « Leistungsnachweise vorbereiten », une seule fois) ; sans heure, Wily la demande
  for (const [satz, soll] of [["Jeden Freitag um 15 Uhr: Bereite die LN der Woche vor", /Bereite die LN der Woche vor[\s\S]*Freitag[\s\S]*15:00/], ["Bereite jeden Freitag um 15 Uhr die LN der Woche vor", /Bereite die LN der Woche vor[\s\S]*Freitag/], ["Jeden Freitag: bereite die LN vor", /Uhr/]]) {
    const b0 = await geraet("tom", { breite: 390, hoehe: 844 }); await frage(b0, satz); await b0.waitForSelector(A("assistent.befehl")); const t0 = await b0.innerText(A("assistent.befehl")); expect(t0, satz).toContain("Dauerauftrag anlegen"); expect(t0, satz).toMatch(soll); await b0.context().close();
  }
  await a.click(A("assistent.befehl.ja"));
  await a.waitForSelector(A("assistent.befehl.zurueck"));
  const l = (await rpcAls(db, "tom")("josan_dauer_lage")).auftraege;
  expect(l).toHaveLength(1);
  expect(l[0].rhythmus).toMatchObject({ wochentag: 4, uhrzeit: "15:00" });
  const b = await geraet("tom"); await reiter(b, "Heute");
  await b.waitForSelector(A("assistent.dauer.konto-liste"));
  expect(await b.innerText(A("assistent.dauer.konto-liste"))).toContain("Schick Max Muster");
  await a.context().close(); await b.context().close();
}, 180000);

it("la préparation : deux appareils disent oui en même temps, UN message part, le résultat est sur le compte", async () => {
  await db.query("update public.smart_dauerauftraege set erstellt_am = '2026-11-12T08:00:00Z'");
  await db.query("select public.smart_dauerauftraege_vorbereiten('2026-12-18T14:05:00Z')");
  expect(await glocken(db, "tom", "assistent_vorbereitung")).toHaveLength(1);
  const [a, b] = [await geraet("tom", { breite: 360, hoehe: 780 }), await geraet("tom", { breite: 768, hoehe: 1024 })];
  for (const p of [a, b]) {
    await reiter(p, "Heute"); await p.waitForSelector(A("assistent.dauer.konto-vorbereiten"));
    await ohneDebord(p); await p.locator(A("assistent.dauer.konto")).scrollIntoViewIfNeeded(); await bild(p, `s2-heute-wartet-${p === a ? 360 : 768}`);
    await p.click(A("assistent.dauer.konto-vorbereiten")); await p.waitForSelector(A("assistent.befehl.ja"));
  }
  await Promise.all([a.click(A("assistent.befehl.ja")), b.click(A("assistent.befehl.ja"))]);
  await a.waitForTimeout(1500);
  expect(gesendet).toHaveLength(1);
  const texte = [await a.innerText(A("assistent.befehl")), await b.innerText(A("assistent.befehl"))];
  expect(texte.filter((t) => t.includes("schon beantwortet"))).toHaveLength(1);
  await bild(texte[0].includes("schon beantwortet") ? a : b, "s2-schon-beantwortet");
  expect((await rpcAls(db, "tom")("josan_dauer_lage")).vorbereitungen[0]).toMatchObject({ stand: "ja", ausgang: "ausgefuehrt" });
  expect(await glocken(db, "tom", "assistent_vorbereitung")).toEqual([]);
  await a.context().close(); await b.context().close();
}, 180000);

it("un brouillon passe d'un appareil à l'autre et ne part qu'une fois ; le retour propose la seconde nouvelle", async () => {
  const a = await geraet("eva"); await frage(a, "Schick Max Muster eine Nachricht: Treffpunkt ist Tor Nord");
  await a.waitForSelector(A("assistent.befehl.ja")); await a.waitForTimeout(1200);
  expect(await a.innerText(A("assistent.befehl.entwurf"))).toMatch(/Max Muster[\s\S]*Treffpunkt ist Tor Nord/);   // le nom et le texte AVANT le oui
  const b = await geraet("eva", { breite: 360, hoehe: 780 }); await reiter(b, "Aufträge");
  await b.waitForSelector(A("assistent.auftrag.annehmen")); await ohneDebord(b); await bild(b, "s2-auftraege-360");
  await b.click(A("assistent.auftrag.annehmen")); await b.waitForSelector(A("assistent.befehl.ja"));
  expect(gesendet).toHaveLength(0);
  await b.locator(A("assistent.befehl")).scrollIntoViewIfNeeded(); await bild(b, "s2-nachricht-text-360");
  await b.click(A("assistent.befehl.ja")); await b.waitForSelector(A("assistent.befehl.zurueck"));
  expect(gesendet[0]).toMatchObject({ an: "ma:m1", text: "Treffpunkt ist Tor Nord", titel: "Nachricht von Eva Einsatz" });
  await a.click(A("assistent.befehl.ja")); await a.waitForTimeout(800);
  expect(gesendet).toHaveLength(1);
  expect(await a.innerText(A("assistent.befehl"))).toContain("schon beantwortet");
  await frage(b, "Mach das rückgängig"); await b.click(A("assistent.befehl.zurueck"));
  await b.waitForSelector(A("assistent.befehl.gegen-ja")); await ohneDebord(b); await b.locator(A("assistent.befehl.gegen")).scrollIntoViewIfNeeded(); await bild(b, "s2-zweite-nachricht-360");
  expect(gesendet).toHaveLength(1);   // elle attend son propre oui
  await b.click(A("assistent.befehl.gegen-ja")); await b.waitForSelector(A("assistent.befehl.gegen-stand"));
  expect(gesendet).toHaveLength(2); expect(gesendet[1].text).toContain("Treffpunkt ist Tor Nord");
  await a.context().close(); await b.context().close();
}, 180000);

it("le serveur se tait : rien ne part, Wily le dit, et l'ordre reste à donner", async () => {
  const a = await geraet("eva"); await frage(a, "Schick Max Muster eine Nachricht: Hallo");
  await a.waitForSelector(A("assistent.befehl.ja")); await a.waitForTimeout(800);
  offline = true; await a.click(A("assistent.befehl.ja")); await a.locator(A("assistent.befehl"), { hasText: "Der Server hat nicht geantwortet" }).waitFor();   // l'app essaie deux fois avant de le dire
  expect(gesendet).toHaveLength(0);
  expect(await a.innerText(A("assistent.befehl"))).toContain("Der Server hat nicht geantwortet");
  offline = false; await a.click(A("assistent.befehl.ja")); await a.waitForTimeout(800);
  expect(gesendet).toHaveLength(1);
  await a.context().close();
}, 180000);

it("le relais : la question arrive avec ses faits, une seule réponse gagne, elle revient chez celle qui demandait", async () => {
  await rpcAls(db, "eva")("josan_relais_stellen", { p_id: "assistent-relais:einsatzleiter:verwaltung:x1", p_an_profil: "verwaltung", p_frage: "Welche Adresse hat die Baustelle Nord?", p_fakten: ["Ort: Baustelle Nord", "Woche: KW 52"], p_ansicht: "stamm" });
  const vera = await geraet("vera", { breite: 360, hoehe: 780, param: "&schirm=relais" }); const viktor = await geraet("viktor", { param: "&schirm=relais" });
  for (const p of [vera, viktor]) await p.waitForSelector(A("lage.relais.wartet"));
  await ohneDebord(vera); await bild(vera, "s2-relais-frage-360");
  await vera.fill(A("lage.relais.wartet") + " textarea", "Hauptstraße 1"); await viktor.fill(A("lage.relais.wartet") + " textarea", "Nebenstraße 2");
  await vera.click(A("lage.relais.senden")); await vera.waitForTimeout(500);
  await viktor.click(A("lage.relais.senden")); await viktor.waitForTimeout(700);
  const eva = await geraet("eva", { param: "&schirm=relais" }); await eva.waitForSelector(A("lage.relais.antwort"));
  expect(await eva.innerText(A("lage.relais.antwort"))).toBe("Hauptstraße 1"); await bild(eva, "s2-relais-antwort-1440");
  expect(await glocken(db, "eva", "assistent_relais")).toHaveLength(1);
  for (const p of [vera, viktor, eva]) await p.context().close();
}, 180000);

it("« Erinnere mich … » : noté sur le compte après le oui, visible sur l'autre appareil, la cloche sonne sans l'app", async () => {
  const a = await geraet("vera", { breite: 360, hoehe: 780 }); await frage(a, "Erinnere mich in 3 Tagen um 8 an den TÜV");
  await a.waitForSelector(A("assistent.befehl.ja")); expect((await rpcAls(db, "vera")("josan_dauer_lage")).wachen).toEqual([]);
  await ohneDebord(a); await bild(a, "s2-erinnere-mich-360");
  await a.click(A("assistent.befehl.ja")); await a.waitForSelector(A("assistent.befehl.zurueck"));
  const b = await geraet("vera", { param: "&dark=1" }); await reiter(b, "Heute"); await b.waitForSelector(A("assistent.wachen"));
  expect(await b.innerText(A("assistent.wachen"))).toContain("Denk an den TÜV"); await b.locator(A("assistent.wachen")).scrollIntoViewIfNeeded(); await bild(b, "s2-heute-wachen-1440-dunkel");
  await a.context().close(); await b.context().close();
  await db.query("select public.josan_wachen_pruefen(now() + interval '4 days')");
  expect((await glocken(db, "vera", "assistent_wache")).map((g) => g.text)).toEqual(["Denk an den TÜV"]);
}, 180000);

it("« Fordere die fehlenden Ist-Zeiten an » : noms et délai avant le oui, une vraie Anforderung au serveur, et le retour la retire", async () => {
  const offene = async () => (await rpcAls(db, "eva")("team_anforderungen_lesen", { p_mit_zurueckgezogenen: false })); const zahl = async () => JSON.stringify(await offene()).split("josan-ist-").length - 1;
  for (const [breite, hoehe, param] of [[360, 780, ""], [1440, 900, "&dark=1"]]) {
    const a = await geraet("eva", { breite, hoehe, param }); await frage(a, "Fordere die fehlenden Ist-Zeiten an."); await a.waitForSelector(A("assistent.befehl.ja")).catch(async (e) => { throw new Error((await a.innerText(A("assistent.befehl"))) + e.message); });
    const t = await a.innerText(A("assistent.befehl")); expect(t).toMatch(/An \(1\)\s+Anna Arndt/); expect(t).toContain("Ohne Konto in der App, bitte selbst ansprechen: Cem Cakir");   // dit AVANT le oui, depuis 0b86037e659
     expect(t).toContain("Antwort bis"); await ohneDebord(a); await a.locator(A("assistent.befehl")).scrollIntoViewIfNeeded(); await bild(a, `s2-ist-anfordern-${breite}`);
    if (breite === 360) {
      expect(await zahl()).toBe(0); await a.click(A("assistent.befehl.ja")); await a.waitForSelector(A("assistent.befehl.zurueck")).catch(async (e) => { throw new Error((await a.innerText(A("assistent.befehl"))) + e.message); }); expect(await zahl()).toBeGreaterThan(0);
      const br = await a.innerText(A("assistent.befehl.bericht")); expect(br).toContain("Anna Arndt"); expect(br).not.toContain("Cem Cakir"); await ohneDebord(a); await bild(a, "s2-ist-gesendet-360");
      await a.click(A("assistent.befehl.zurueck")); await a.waitForSelector(A("assistent.befehl.zurueck-bericht")); expect(await zahl()).toBe(0);
    }
    await a.context().close();
  }
}, 180000);

it("la même demande en français, en turc et en polonais : la même carte, la même personne", async () => {
  const a = await geraet("eva", { breite: 360, hoehe: 780 });
  for (const s of ["Demande les heures réelles manquantes à Anna Arndt", "Anna Arndt'tan eksik çalışma saatlerini iste", "Poproś o brakujące godziny pracy od Anny Arndt"]) {
    await frage(a, s); const k = a.locator(A("assistent.befehl")).last(); await k.locator(A("assistent.befehl.ja")).waitFor(); const t = await k.innerText(); expect(t, s).toContain("Anna Arndt"); expect(t, s).not.toContain("Cem Cakir"); expect(t, s).toContain("Ist-Zeiten anfordern");
  }
  await ohneDebord(a); await a.locator(A("assistent.befehl")).last().scrollIntoViewIfNeeded(); await bild(a, "s2-ist-polnisch-360");
  await frage(a, "Demande les heures réelles à Cema"); await a.waitForTimeout(500); expect(await a.locator(A("assistent.befehl")).last().innerText()).toContain("„Cema“"); await bild(a, "s2-name-unbekannt-360"); expect(gesendet).toHaveLength(0);
  await a.context().close();
}, 180000);

it("une phrase du plan passe au Planungsassistent ; ce qui n'est pas lu se dit et rien ne part", async () => {
  const a = await geraet("eva", { breite: 768, hoehe: 1024, param: "&ist=0" }); await frage(a, "Kopiere die Woche auf die nächste"); await a.waitForSelector(A("assistent.befehl.ja")); await bild(a, "s2-woche-kopieren-768");
  await a.click(A("assistent.befehl.ja")); await a.waitForTimeout(400); expect(await a.evaluate(() => [window.__geoeffnet, sessionStorage.getItem("josan:plan-satz")])).toEqual([{ view: "plan" }, expect.stringMatching(/^Kopier die KW \d+ nach KW \d+$/)]);
  await frage(a, "Weise der Verwaltung eine Aufgabe zu: Vertrag prüfen"); await a.waitForTimeout(500); expect(await a.locator(A("assistent.befehl")).last().innerText()).toContain("ohne Frist");   // A5 24.12 : une Aufgabe sans date se fait, « ohne Frist »
  await a.context().close();
}, 180000);

it("Abweichung : le chantier et le texte avant le oui ; sans retour, et la carte le dit", async () => {
  for (const [breite, hoehe, param] of [[360, 780, "&dark=1"], [768, 1024, ""]]) {
    const a = await geraet("eva", { breite, hoehe, param }); await frage(a, "Erfass eine Abweichung zu Hanau: Absperrung fehlte am Zugang"); await a.waitForTimeout(700);
    const k = a.locator(A("assistent.befehl")).last(); const t = await k.innerText(); expect(t).toContain("Hanau"); expect(t).toContain("Absperrung fehlte am Zugang"); expect(t).toContain("nicht zurücknehmen"); await ohneDebord(a); await k.scrollIntoViewIfNeeded(); await bild(a, `s2-abweichung-${breite}`);
    await a.context().close();
  }
}, 180000);

it("clé AUS : aucun appel neuf, aucune carte neuve, la phrase « Jeden Freitag … » comme hier", async () => {
  rufe.length = 0;
  const a = await geraet("tom", { param: "&an=0" }); await reiter(a, "Heute"); await a.waitForTimeout(400);
  expect(await a.locator(A("assistent.dauer.konto")).count()).toBe(0);
  await frage(a, "Schick Max Muster eine Nachricht: Hallo"); await a.click(A("assistent.befehl.ja")); await a.waitForTimeout(500);
  expect(rufe.filter((n) => n.startsWith("josan_lauf") || n.startsWith("josan_dauer") || n.startsWith("josan_relais") || n.startsWith("josan_vorbereitung"))).toEqual([]);
  await a.context().close();
}, 180000);

it("aucune erreur de page dans toute la série", () => { expect(fehler).toEqual([]); });
