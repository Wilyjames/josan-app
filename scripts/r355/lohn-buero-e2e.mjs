// ============================================================
//  R355 · 28.10.2026 — ENDE-ZU-ENDE : DER BÜRO-LOHN ALS ROLLE lohn
//  (Inhaber : « Le rôle lohn doit pouvoir faire son lohn bureau sans
//  problème » ; Koordinator #25 6479394856). LOKAL : vite + PGlite-Double
//  (scripts/r354/_harness.mjs, alle Migrationen, echte RLS), Chromium,
//  angemeldet als lohn. DONNÉES INVENTÉES, kein Netz, kein Staging.
//
//  Die Gesten des Formulars (Anlegen, Bearbeiten) gehen über die Oberfläche ;
//  die übrigen über die Türen der App IM SELBEN BROWSER-KONTEXT (dieselben
//  Modul-Instanzen, dieselbe Sitzung, dieselbe RLS wie die Oberfläche). Der
//  Server wird in PGlite nachgelesen. Gegenprobe : einsatzleiter.
//
//    node scripts/r355/lohn-buero-e2e.mjs      → Tabelle der 8 Schritte, Exit 1 bei Rot
// ============================================================
import { weltBauen, viteStarten, anmelden } from "../r354/_harness.mjs";
import { chromium } from "playwright";

const KONTEN = [
  { id: "00000000-0000-4000-8000-000003550102", email: "lohn@r355.test", role: "disposition", drole: "lohn", maId: null, name: "Lohn Bank" },
  { id: "00000000-0000-4000-8000-000003550103", email: "el@r355.test", role: "disposition", drole: "einsatzleiter", maId: null, name: "EL Bank" },
];
const BERT = { id: "e2e-bert", name: "E2E Bert Bau", tel: "1", eintritt: "2024-01-01", funktionen: ["300"] };
const OLGA = "E2E Olga Office";
const WERTE = {
  "app:stammdaten": { mitarbeiter: [BERT], baustellen: [{ id: "bs1", name: "E2E Baustelle" }] },
  "state:lohnsaetze": { loehne: {}, zuschlaege: { feiertage: ["2026-10-30"], nacht: 25, sonntag: 50, feiertag: 100 } },   // LOHN_FELDER leben hier
  "state:antraege": [
    { id: "e2e-u", typ: "urlaub", status: "genehmigt", name: OLGA, von: "2026-10-12", bis: "2026-10-16" },
    { id: "e2e-k", typ: "krank", status: "genehmigt", name: OLGA, von: "2026-10-20", bis: "2026-10-20" },
  ],
  "state:monatsabschluss": { "2026-09": { monat: "2026-09", status: "geschlossen", geschlossen_am: "2026-10-05T08:00:00.000Z", akteur: "Lohn" } },
};
const MONAT = "2026-10";
const BP = "[data-anker='lohn.buero-personal']", FORM = "[data-anker='lohn.buero-personal.form']";

const tabelle = [];
const schritt = (nr, was, ok, beleg) => { tabelle.push({ nr, was, ok: !!ok, beleg: String(beleg || "").replace(/\s+/g, " ").slice(0, 400) }); console.log(`${ok ? "GRÜN" : "ROT "} · ${nr} · ${was} · ${String(beleg || "").replace(/\s+/g, " ").slice(0, 300)}`); };

async function geh(page, view) {
  return page.waitForFunction((v) => { const b = document.querySelector(`[data-view="${v}"]`); if (b) { b.click(); return true; } return false; }, view, { timeout: 30000 }).then(() => true).catch(() => false);
}
async function knopf(page, text, wurzel = "body") {
  return page.evaluate(({ t, w }) => { const r = document.querySelector(w) || document.body;
    const b = [...r.querySelectorAll("button")].find((x) => (x.innerText || "").replace(/^[^\wÄÖÜäöü+]+/, "").trim() === t && !x.disabled);
    if (b) { b.click(); return true; } return false; }, { t: text, w: wurzel });
}
const feld = (page, label) => page.locator(`${FORM} label`, { hasText: label }).locator("input").first();
async function modusWaehlen(page, w) {
  const l = page.locator(`${FORM} label`, { hasText: "Modus" }).first();
  await l.locator(".jw-knopf").click();
  await page.locator(`[role=option][data-wert="${w}"]`).first().click();
  await page.waitForTimeout(300);
}
const meldungen = (page) => page.evaluate((f) => ({
  alert: [...document.querySelectorAll(`${f} [role=alert]`)].map((e) => e.innerText.trim()).filter(Boolean),
  toasts: [...document.querySelectorAll("[data-testid=toast]")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()),
  formOffen: !!document.querySelector(f) }), FORM);
async function sammeln(page, ms) {   // 29.10.2026 K3-FIX-BUERO : ok-Toasts stehen 2600 ms (TOAST_MS) : während der Wartezeit einsammeln, nicht erst danach
  const alle = new Set();
  for (let t = 0; t < ms; t += 200) { for (const x of (await meldungen(page)).toasts) alle.add(x); await page.waitForTimeout(200); }
  return [...alle];
}
async function bueroOeffnen(page) {
  if (!(await geh(page, "lohnauto"))) throw new Error("Menüeintrag Lohn fehlt");
  await page.waitForFunction(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Büro"); if (b) b.click(); return !!b; }, null, { timeout: 30000 });
  await page.waitForSelector(BP, { timeout: 30000 });
  await page.waitForTimeout(1200);
}
const zeilen = (page) => page.evaluate((bp) => [...document.querySelectorAll(`${bp} tbody tr[data-buero-key]`)].map((tr) => ({
  key: tr.dataset.bueroKey, name: ((tr.querySelector("td b") || {}).innerText || "").trim(), text: tr.innerText.replace(/\s+/g, " ").trim() })), BP);

// Die Türen der App im selben Kontext (dieselben Modul-Instanzen wie die Oberfläche).
const TUER = `
  const BP = await import("/src/modules/lohn/bueroPersonal.js");
  const B = await import("/src/modules/lohn/buero.js");
  const L = await import("/src/lib/lohnsaetze.js");
  const S = await import("/src/lib/storage.js");
  const drole = "__DROLE__";
  const mutiere = async (mut) => { const frisch = await L.stammdatenLesen(); const ok = await L.stammdatenSchreiben(mut(frisch || {}), { schreiben: S.sSet, drole }); if (ok === false) throw new Error("Stammdaten nicht gespeichert"); return true; };
  const sdLesen = async () => (await L.stammdatenLesen()) || { mitarbeiter: [] };
`;
const inSeite = (page, drole, body, arg) => page.evaluate(new Function("arg", `return (async () => { ${TUER.replace("__DROLE__", drole)} ${body} })();`), arg);

async function lauf() {
  // read_from.verwaltung = tables : die Zeilen `mitarbeiter` werden geführt (sonst zieht die App keine nach — der Zeilen-Weg von Schritt ③)
  const db = await weltBauen(KONTEN, WERTE, [`insert into public.app_config (key, value) values ('read_from', '{"verwaltung":"tables"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value;`]);
  const vite = await viteStarten();
  const browser = await chromium.launch().catch(() => chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }));
  const fehlerAlle = [];
  try {
    const s = await anmelden(browser, db, vite.port, KONTEN[0], KONTEN, { width: 1280, height: 900 });
    const { page, ruhig, fehler } = s;
    await page.waitForSelector("[data-view]", { timeout: 120000 });
    await ruhig();

    // ① Anlegen über das Formular
    await bueroOeffnen(page);
    let m0 = fehler.length;
    await knopf(page, "+ Büro-Mitarbeiter", BP);
    await page.waitForSelector(FORM, { timeout: 10000 });
    await feld(page, /^Name/).fill("E2E Olga Offic");
    await feld(page, "Funktion im Büro").fill("Buchhaltung");
    await feld(page, /^Eintritt/).fill("2026-10-01");
    await modusWaehlen(page, "stunden");
    await feld(page, "Stundenlohn (€/h)").fill("20");
    await feld(page, "Soll Tag (h)").fill("8");
    await knopf(page, "Anlegen", FORM);
    const toasts1 = await sammeln(page, 2500); await ruhig();   // 29.10.2026 K3-FIX-BUERO (d) : das Formular schließt jetzt schneller — der ok-Toast (2600 ms) ist sonst schon weg
    let me = { ...(await meldungen(page)), toasts: toasts1 };
    let olga = (await zeilen(page)).find((z) => z.name === "E2E Olga Offic");
    const kv1 = await inSeite(page, "lohn", `const sd = await sdLesen(); const f = (sd.mitarbeiter || []).find((x) => x.name === "E2E Olga Offic"); return { f, k: await S.sGet("state:lohnkonditionen", []), c: await B.bueroRepository.konfigListe() };`);
    const olgaId = kv1.f && kv1.f.id;
    const gl1 = (kv1.k || []).filter((x) => x.mitarbeiterId === olgaId && x.art === "grundlohn");
    schritt(1, "Büro-Fiche anlegen und speichern (Formular)", olga && !me.alert.length && !me.formOffen && me.toasts.some((t) => /angelegt/.test(t)) && gl1.length === 1 && gl1[0].wert === 20 && kv1.c[olgaId] && kv1.c[olgaId].stundenTag === 8 && fehler.length === m0,
      `Zeile: ${olga ? olga.text : "—"} · Toast: ${me.toasts.join(" / ") || "—"} · alert: ${me.alert.join(" / ") || "—"} · Grundlohn ${gl1.map((x) => x.wert + "€ ab " + x.gueltigAb).join(",") || "—"} · HTTP-Fehler ${fehler.slice(m0).join(",") || "0"}`);

    // ② Bearbeiten : Name, Kontakt (Formular) ; Eintritt/Austritt, Vertrag (Türen)
    m0 = fehler.length;
    const k2 = { ok: false };
    if (olga) {
      await page.evaluate(({ bp, k }) => { const tr = document.querySelector(`${bp} tbody tr[data-buero-key="${CSS.escape(k)}"]`); const b = tr && [...tr.querySelectorAll("button")].find((x) => x.innerText.trim() === "Bearbeiten"); b && b.click(); }, { bp: BP, k: olga.key });
      await page.waitForSelector(FORM, { timeout: 10000 });
      await feld(page, /^Name/).fill(OLGA);
      await feld(page, "Telefon").fill("0171 555");
      await knopf(page, "Speichern", FORM);
      const toasts2 = await sammeln(page, 2500); await ruhig();
      me = { ...(await meldungen(page)), toasts: toasts2 };
      const r = await inSeite(page, "lohn", `
        const sd = await sdLesen();
        const a = await BP.bueroFicheAendern({ sd, maId: arg.id, felder: { eintritt: "2026-10-01", austritt: "2026-12-31" }, mutiere, drole });
        const k1 = await BP.bueroKonditionenSetzen({ maId: arg.id, k: { modus: "stunden", stundenWoche: "30", stundenTag: "" }, ab: "2026-10-01", akteur: "E2E", drole }).then(() => "ok", (e) => e.message);
        // Fia : Fixgehalt 3100 €, Eintritt 16.10. (F2)
        const sd2 = await sdLesen();
        const fia = await BP.bueroPersonAnlegen({ sd: sd2, id: "e2e-fia", felder: { name: "E2E Fia Fix", bueroFunktion: "Empfang", eintritt: "2026-10-16" }, k: { modus: "fix", fixgehalt: "3100", stundenTag: "8" }, mutiere, drole, akteur: "E2E" });
        const sd3 = await sdLesen();
        return { a, k1, fia: { ok: fia.ok, fehler: fia.fehler || "" }, olga: (sd3.mitarbeiter || []).find((x) => x.id === arg.id), konfig: await B.bueroRepository.konfigListe() };`, { id: olgaId });
      Object.assign(k2, r, { ok: true });
    }
    schritt(2, "Bearbeiten : Name, Kontakt, Eintritt, Austritt ; Vertrag Stunde + Fixgehalt ; bueroSoll (stundenWoche)",
      k2.ok && !me.alert.length && me.toasts.some((t) => /gespeichert/.test(t)) && k2.olga && k2.olga.name === OLGA && k2.olga.tel === "0171 555" && k2.olga.austritt === "2026-12-31" && k2.k1 === "ok" && k2.fia.ok && k2.konfig[olgaId].stundenWoche === 30 && k2.konfig["e2e-fia"] && k2.konfig["e2e-fia"].modus === "fix" && fehler.length === m0,
      `Toast: ${me.toasts.slice(-1).join("") || "—"} · alert: ${me.alert.join(" / ") || "—"} · Fiche ${k2.olga ? `${k2.olga.name}, tel ${k2.olga.tel}, ${k2.olga.eintritt}…${k2.olga.austritt}` : "—"} · Vertrag ${k2.k1} · Fia ${k2.fia.ok ? "ok" : k2.fia.fehler} · Soll ${JSON.stringify(k2.konfig ? { o: k2.konfig[olgaId], f: k2.konfig["e2e-fia"] } : null)} · HTTP-Fehler ${fehler.slice(m0).join(",") || "0"}`);

    // ③ Umstellen Baustelle → Büro → Baustelle (Zeile folgt, 700a7f7f1)
    m0 = fehler.length;
    await db.query("select public.sd_fiche_ablegen($1::jsonb, 'app')", [JSON.stringify(BERT)]);
    const r3 = await inSeite(page, "lohn", `
      const a = await BP.einsatzbereichSetzen({ sd: await sdLesen(), maId: "e2e-bert", ziel: "buero", ab: "2026-11-01", mutiere, drole });
      const kvA = ((await sdLesen()).mitarbeiter || []).find((x) => x.id === "e2e-bert");
      return { a, kvA: kvA && kvA.einsatzbereich };`);
    const zeileA = (await db.query("select weitere->>'einsatzbereich' as e from public.mitarbeiter where source_key = 'e2e-bert'")).rows[0];
    const r3b = await inSeite(page, "lohn", `
      const b = await BP.einsatzbereichSetzen({ sd: await sdLesen(), maId: "e2e-bert", ziel: "baustelle", ab: "2026-12-01", mutiere, drole });
      const kvB = ((await sdLesen()).mitarbeiter || []).find((x) => x.id === "e2e-bert");
      return { b, kvB: kvB && kvB.einsatzbereich };`);
    const zeileB = (await db.query("select weitere->>'einsatzbereich' as e from public.mitarbeiter where source_key = 'e2e-bert'")).rows[0];
    schritt(3, "Umstellen Baustelle → Büro → Baustelle (KV und Zeile folgen)", r3.a.ok && r3.kvA === "buero" && zeileA && zeileA.e === "buero" && r3b.b.ok && r3b.kvB === "baustelle" && zeileB && zeileB.e === "baustelle" && fehler.length === m0,
      `→Büro ${r3.a.ok ? "ok" : r3.a.fehler} (KV ${r3.kvA}, Zeile ${zeileA && zeileA.e}) · →Baustelle ${r3b.b.ok ? "ok" : r3b.b.fehler} (KV ${r3b.kvB}, Zeile ${zeileB && zeileB.e}) · HTTP-Fehler ${fehler.slice(m0).join(",") || "0"}`);

    // ④ Büro-Stunden erfassen + validieren ; Urlaub / Krank / Feiertag / Schulung mit Soll/Tag × Basissatz, ohne Zuschläge
    m0 = fehler.length;
    const vw = (await db.query("select value from public.app_state where key = 'state:verwaltung'")).rows[0];
    const vwWert = vw ? (typeof vw.value === "string" ? JSON.parse(vw.value) : vw.value) : {};
    await db.query(`insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`,
      [JSON.stringify({ ...vwWert, schulungen: [...((vwWert && vwWert.schulungen) || []), { id: "e2e-s", mitarbeiterId: olgaId, titel: "E2E Schulung", von: "2026-10-21", bis: "2026-10-22" }] })]);   // die Verwaltung legt die Schulung an
    const r4 = await inSeite(page, "lohn", `
      const ein = [["2026-10-05", "08:00", "16:00", 8], ["2026-10-06", "08:00", "15:30", 7.5], ["2026-10-07", "22:00", "06:00", 8], ["2026-10-11", "09:00", "13:00", 4]];
      const ids = []; const fehler = [];
      for (const [datum, von, bis, stunden] of ein) {
        try { const e = await B.bueroRepository.eintragen({ maId: arg.id, datum, von, bis, stunden, akteur: "E2E" }); ids.push(e && e.id); } catch (x) { fehler.push(datum + ": " + x.message); }
      }
      for (const id of ids) { try { await B.bueroRepository.pruefen(id, "E2E", drole); } catch (x) { fehler.push("pruefen: " + x.message); } }
      const liste = await B.bueroRepository.liste();
      const sd = await sdLesen(); const konfig = await B.bueroRepository.konfigListe();
      const lohn = await B.bueroLohnMonatVoll(liste, sd, arg.monat, konfig);
      return { fehler, n: liste.filter((e) => e.maId === arg.id && e.geprueft).length, o: lohn[arg.id] };`, { id: olgaId, monat: MONAT });
    const o = r4.o || {};
    const je = (o.abwesenheit && o.abwesenheit.je) || {};
    const std = (id) => (je[id] && je[id].stunden) || 0;
    const satzOk = Object.values(je).every((x) => !x.bezahlt || x.satz === 20);
    schritt(4, "Büro-Stunden erfassen + validieren ; Urlaub, Krank, Feiertag, Schulung = Soll/Tag (6 h) × 20 €, ohne Zuschläge",
      !r4.fehler.length && r4.n === 4 && o.stunden === 27.5 && std("urlaub") === 30 && std("krank") === 6 && je.krank && je.krank.bezahlt && std("feiertag") === 6 && std("up") === 12 && satzOk && fehler.length === m0,
      `validiert ${r4.n}/4 · ${o.stunden} h · Abwesenheit ${JSON.stringify(Object.fromEntries(Object.entries(je).map(([k, v]) => [k, `${v.stunden} h${v.bezahlt ? " × " + v.satz : " unbezahlt"}`])))} · Fehler ${r4.fehler.join(" | ") || "—"} · HTTP-Fehler ${fehler.slice(m0).join(",") || "0"}`);

    // ⑤ Monat rechnen : Stundenlohn, Fixgehalt anteilig, Konto nur Anzeige (Schirm)
    m0 = fehler.length;
    const r5 = await inSeite(page, "lohn", `
      const liste = await B.bueroRepository.liste(); const sd = await sdLesen(); const konfig = await B.bueroRepository.konfigListe();
      const lohn = await B.bueroLohnMonatVoll(liste, sd, arg.monat, konfig);
      const antraege = await S.sGet("state:antraege", []);
      const vw = await S.sGet("state:verwaltung", null); const konto = B.bueroStundenkonto({ sd, maId: arg.id, bisMonat: arg.monat, eintraege: liste, antraege, schulungen: (vw && vw.schulungen) || [], konfig }).pop();
      return { o: lohn[arg.id], f: lohn["e2e-fia"], konto };`, { id: olgaId, monat: MONAT });
    await bueroOeffnen(page); await ruhig();
    const schirm = await page.evaluate(() => ({ konto: [...document.querySelectorAll("[data-anker='lohn.buero.konto']")].map((e) => e.innerText.trim()), alerts: [...document.querySelectorAll("[role=alert]")].map((e) => e.innerText.trim()).filter(Boolean) }));
    const erwartO = 27.5 * 20 + (30 + 6 + 6 + 12) * 20;
    schritt(5, "Monat rechnen : Ist × Satz + Abwesenheiten ; Fixgehalt 16.10. anteilig (16/31) ; Konto nur Anzeige",
      r5.o && r5.o.betrag === erwartO && r5.f && r5.f.fix && r5.f.betrag === 1600 && r5.konto && schirm.konto.length >= 1 && fehler.length === m0,
      `Olga ${r5.o && r5.o.betrag} € (erwartet ${erwartO}) · Fia ${r5.f && r5.f.betrag} € fix (erwartet 1600) · Konto Olga Soll ${r5.konto && r5.konto.soll} / Ist ${r5.konto && r5.konto.ist} / Saldo ${r5.konto && r5.konto.stand} h · Schirm: ${schirm.konto.join(" | ") || "—"} · alerts ${schirm.alerts.join(" / ") || "—"} · HTTP-Fehler ${fehler.slice(m0).join(",") || "0"}`);

    // ⑥ DATEV-Export mit Büro-Zeilen, 1011 anteilig
    m0 = fehler.length;
    const r6 = await inSeite(page, "lohn", `
      const liste = await B.bueroRepository.liste(); const sd = await sdLesen(); const konfig = await B.bueroRepository.konfigListe();
      const lohn = await B.bueroLohnMonatVoll(liste, sd, arg.monat, konfig);
      return { z: B.bueroDatevZeilen(lohn, sd, arg.monat), csv: B.bueroCsvDatev(lohn, sd, arg.monat, null) };`, { monat: MONAT });
    const z1010 = r6.z.find((z) => z.lohnart === 1010), z1011 = r6.z.find((z) => z.lohnart === 1011);
    schritt(6, "DATEV-Export des Monats : Büro-Zeilen 1010 (Stunden) und 1011 anteilig",
      z1010 && z1010.betrag === erwartO && z1010.stunden === 27.5 + 54 && z1011 && z1011.betrag === 1600 && /1011/.test(r6.csv) && fehler.length === m0,
      `${r6.z.map((z) => `${z.name}: ${z.lohnart} ${z.stunden} h ${z.betrag} €`).join(" · ")} · HTTP-Fehler ${fehler.slice(m0).join(",") || "0"}`);

    // ⑦ Monat schließen und wieder öffnen ; geschlossen = bytegleich
    m0 = fehler.length;
    const r7 = await inSeite(page, "lohn", `
      const f = []; const datev = async () => { const liste = await B.bueroRepository.liste(); const sd = await sdLesen(); const konfig = await B.bueroRepository.konfigListe();
        const ab = (await B.bueroRepository.abschluesse())[arg.monat]; const foto = ab && ab.status === "geschlossen" ? ab.schnappschuss : null;
        return B.bueroCsvDatev(B.bueroMitFoto(await B.bueroLohnMonatVoll(liste, sd, arg.monat, konfig), foto), sd, arg.monat, null); };
      const vor = await datev();
      try { await B.bueroRepository.monatSchliessen(arg.monat, "E2E", drole); } catch (x) { f.push("schliessen: " + x.message); }
      const zu = (await B.bueroRepository.abschluesse())[arg.monat];
      const nachZu = await datev();
      // eine spätere Änderung am Fixgehalt verändert den geschlossenen Monat nicht
      let sperre = ""; try { await B.bueroRepository.konditionSetzen("e2e-fia", { modus: "fix", fixgehalt: 9999 }, "E2E", arg.monat); } catch (x) { sperre = x.message; }
      const nachSperre = await datev();
      try { await B.bueroRepository.monatOeffnen(arg.monat, "E2E Wiederöffnen", "E2E", drole); } catch (x) { f.push("oeffnen: " + x.message); }
      const auf = (await B.bueroRepository.abschluesse())[arg.monat];
      return { f, zu: zu && zu.status, auf: auf && auf.status, gleich: vor === nachZu && nachZu === nachSperre, sperre };`, { monat: MONAT });
    schritt(7, "Monat schließen und wieder öffnen ; geschlossen = bytegleich", !r7.f.length && r7.zu === "geschlossen" && r7.auf && r7.auf !== "geschlossen" && r7.gleich && !!r7.sperre && fehler.length === m0,
      `zu: ${r7.zu} · auf: ${r7.auf} · DATEV vor/nach Schließen/nach Änderungsversuch gleich: ${r7.gleich} · Sperre im geschlossenen Monat: ${r7.sperre || "—"} · Fehler ${r7.f.join(" | ") || "—"} · HTTP-Fehler ${fehler.slice(m0).join(",") || "0"}`);

    // ⑧ Lohn-Abrechnung / PDF und Statistik ansehen
    m0 = fehler.length;
    const ansicht = async (view) => { const ok = await geh(page, view); await page.waitForTimeout(2500); await ruhig();
      const t = await page.evaluate(() => ({ boundary: /Etwas ist schiefgelaufen|Fehler beim Laden|Something went wrong/i.test(document.body.innerText), alerts: [...document.querySelectorAll("[role=alert]")].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 3) }));
      return { view, ok, ...t }; };
    const a1 = await ansicht("lohnmonat"), a2 = await ansicht("monat"), a3 = await ansicht("bilanz");
    const r8 = await inSeite(page, "lohn", `
      const NV = await import("/src/modules/lohn/nachweisVorlage.js").catch((e) => ({ fehler: e.message }));
      return { nachweis: !!(NV && (NV.nachweisVorlageDaten || NV.default)) };`);
    schritt(8, "Lohn-Abrechnung (Lohn-Monat, Nachweis-Vorlage) und Statistik ansehen", a1.ok && !a1.boundary && a2.ok && !a2.boundary && a3.ok && !a3.boundary && r8.nachweis && fehler.length === m0,
      `${[a1, a2, a3].map((a) => `${a.view}: ${a.ok ? "offen" : "fehlt"}${a.boundary ? " FEHLERSEITE" : ""}${a.alerts.length ? " alert " + a.alerts.join(" / ") : ""}`).join(" · ")} · Nachweis-Vorlage ${r8.nachweis ? "da" : "fehlt"} · HTTP-Fehler ${fehler.slice(m0).join(",") || "0"}`);
    fehlerAlle.push(...fehler);
    await s.ctx.close();

    // Gegenprobe : einsatzleiter bekommt nichts dazu
    const g = await anmelden(browser, db, vite.port, KONTEN[1], KONTEN, { width: 1280, height: 900 });
    await g.page.waitForSelector("[data-view]", { timeout: 120000 }); await g.ruhig();
    const rg = await inSeite(g.page, "einsatzleiter", `
      const a = await BP.bueroPersonAnlegen({ sd: await sdLesen(), id: "e2e-el", felder: { name: "E2E EL Versuch", eintritt: "2026-10-01" }, k: null, mutiere, drole, akteur: "EL" }).then((r) => r.ok ? "ok" : "nein", () => "nein");
      const e = await B.bueroRepository.eintragen({ maId: arg.id, datum: "2026-10-08", stunden: 8, akteur: "EL" }).then(() => "ok", () => "nein");
      const s = await B.bueroRepository.monatSchliessen(arg.monat, "EL", drole).then(() => "ok", () => "nein");
      const k = await BP.bueroKonditionenSetzen({ maId: arg.id, k: { modus: "fix", fixgehalt: "1" }, akteur: "EL", drole }).then(() => "ok", () => "nein");
      return { a, e, s, k, sieht: (await import("/src/modules/lohn/bueroPersonal.js")).darfBueroAnlegen(drole) };`, { id: olgaId, monat: MONAT });
    const gOk = rg.a === "nein" && rg.e === "nein" && rg.s === "nein" && rg.k === "nein";
    schritt("G", "Gegenprobe einsatzleiter : anlegen / erfassen / schließen / Konditionen — alles abgewiesen", gOk, JSON.stringify(rg));
    await g.ctx.close();
  } finally {
    await browser.close().catch(() => {}); vite.beenden(); await db.close().catch(() => {});
  }
  console.log("\n| Schritt | Was | Ergebnis | Beleg |\n|---|---|---|---|\n" + tabelle.map((t) => `| ${t.nr} | ${t.was} | ${t.ok ? "grün" : "**rot**"} | ${t.beleg.replace(/\|/g, "/")} |`).join("\n"));
  process.exit(tabelle.every((t) => t.ok) ? 0 : 1);
}
lauf().catch((e) => { console.error("ABBRUCH", e); process.exit(2); });
