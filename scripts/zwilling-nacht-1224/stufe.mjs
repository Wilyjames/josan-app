// ZWILLING-SMART-3 · 24.12.2026 · T5 lot 6 — DE BOUT EN BOUT, niveau 4 réglé dans le MONDE INVENTÉ du banc seulement (base PGlite en mémoire) :
// la Krankmeldung est accordée → la carte annonce le remplaçant (aucun message) → la fin du délai d'Einspruch est avancée dans le banc et le tic
// du serveur passe → l'app inscrit le remplaçant toute seule → la Lage le dit → la direction le reprend dans la Zwilling-Steuerung → le plan est
// revenu comme avant. Lot 6c : le délai finit au plus tard 2 h avant la Schicht ; TROIS postes ouverts ailleurs que dans « Mein digitaler Zwilling »,
// EILT=1 VORSCHLAG=1 (ordre du Chef, 25.12. 13:18) : clé planung:nur_einsatzleitung_1225, niveau 3 ; la carte se montre, la Chefin lit seulement, l'Einsatzleitung inscrit.
// un seul écrit. EILT=1 : les postes sont à deux heures du début, aucun ordre, « Übernehmen » reste, une cloche, la carte devant « Bei dir ». NEIN=1 : « Nicht einsetzen » sur la carte, puis le délai passe et rien n'est inscrit.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [BREITE=390] [NEIN=1 | EILT=1] [AN=…] node scripts/zwilling-nacht-1224/stufe.mjs <dossier>   (code 1 si un contrôle est faux)
import fs from "node:fs";
import path from "node:path";
import { bankStarten, WURZEL } from "../planspiel-abnahme-1222/bank.mjs";
const [aus = "stufe"] = process.argv.slice(2), NEIN = process.env.NEIN === "1", NUR = process.env.VORSCHLAG === "1", EILT = process.env.EILT === "1", ANDERE = EILT && process.env.ANDERE !== "0", B = Number(process.env.BREITE) || 1440, ID = "D1.app.ersatzKette", z = {}, pruef = {};
const MIG = fs.readFileSync(path.join(WURZEL, "supabase/migrations/20261224011100_ersatz_deckel_hoch_1224.sql"), "utf8");
const bank = await bankStarten({ karte: process.env.KARTE, ohne: ["autopilot:geld_1214"],
  ...(process.env.DIST ? { dist: process.env.DIST } : {}),
  an: ["zwilling:nacht_probe_1224", "zwilling:schon_ausgefallen_1224", "zwilling:autopilot_bericht_1224", "zwilling:ersatz_stufe_1224", ...(ANDERE ? ["zwilling:loest_alles_1224"] : []), ...(NUR ? ["planung:nur_einsatzleitung_1225"] : []), ...(process.env.AN || "").split(",").filter(Boolean)] });
// après la carte des clés : la migration du plafond lit vernetzung:auto_max_1217 (rejouable)
await bank.db.exec(MIG);
await bank.db.query("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, $2, 'eigen') on conflict (ablauf_id) do update set stufe = $2, quelle = 'eigen'", [ID, NUR ? 3 : 4]);
const q = async (s, p) => (await bank.db.query(s, p)).rows, glatt = (t) => String(t || "").replace(/\s+/g, " ").trim();
const schreib = () => { fs.mkdirSync(aus, { recursive: true }); fs.writeFileSync(path.join(aus, "bericht.json"), JSON.stringify({ pruef, ...z }, null, 1)); };
const sag = (k, v) => { z[k] = v; schreib(); }, gut = (k, ok) => { pruef[k] = !!ok; schreib(); console.log(ok ? "ok  " : "ROT ", k); };
const auftraege = () => q("select status, stufe, entwurf, einspruch_bis is not null as frist, ergebnis from public.zwilling_auftraege where ablauf = $1 order by erstellt_am", [ID]);
const stufe = async () => (await q("select stufe, quelle from public.zwilling_ablauf_stufe where ablauf_id = $1", [ID]))[0];
/** Le plan entier du monde, case par case (semaine|Kasten|jour|ligne → contenu) : l'égalité avant / après le Rückgängig. */
const plan = async () => new Map((await q(`select w.tag || '|' || b.block_index || '|' || s.wochentag || '|' || z.zeilen_index as k, z.roh::text as v from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id join public.plan_bloecke b on b.id = s.block_id join public.plan_wochen w on w.id = b.woche_id where w.deleted_at is null`)).map((x) => [x.k, x.v]));
const anders = (v, n) => [...new Set([...v.keys(), ...n.keys()])].filter((k) => v.get(k) !== n.get(k)).map((k) => ({ zelle: k, vorher: v.get(k) ?? null, nachher: n.get(k) ?? null }));
const kurz = (l) => l.map((x) => x.pfad.replace("/rest/v1/", ""));
const nachrichten = (l) => l.filter((x) => /msgs|chat|notif|glocke|push|ln-mail|plan_senden/.test(x.pfad + x.body)).map((x) => `${x.pfad} ${x.body.slice(0, 160)}`);
// EILT : l'heure des postes seule avance (05:00 demain, Berlin) ; la base garde la sienne, comme un vrai serveur qu'on n'arrête pas
const morgen5 = () => { const t = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date(Date.now() + (new Date().getDay() === 5 ? 0 : 86400000))); return new Date(`${t}T04:00:00Z`); };   // un vendredi : le jour même, la Baustelle ne travaille pas le samedi
const auf = (drole) => bank.sitzung({ drole, breite: B, planspiel: false, skala: 2, ...(EILT ? { uhr: morgen5() } : {}) });
let s = await auf("einsatzleiter");
const bild = async (name, ort = null) => { if (ort) await ort.scrollIntoViewIfNeeded().catch(() => {});
  for (const d of [false, true]) { await s.page.evaluate((x) => { if (x) document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme; }, d); await s.page.waitForTimeout(300); await s.bild(path.join(aus, `${B}-${d ? "dunkel" : "hell"}-stufe-${name}.png`)); }
  await s.page.evaluate(() => { delete document.documentElement.dataset.theme; }); };
const lage = async (name) => { await s.geh("/lage"); await s.ruhig(15000, 900); const o = s.page.locator('[data-anker="lage.autopilot-bericht"]').first();
  if (!(await o.waitFor({ timeout: 60000 }).then(() => true, () => false))) return ""; await o.locator('[data-geste="autopilot-bericht-ansehen"]').click().catch(() => {}); await s.page.waitForTimeout(400); await bild(name, o); return glatt(await o.innerText()); };
/** Fin du délai, seulement dans la base du banc ; puis le tic que pg_cron fait en ligne. */
const fristVorbei = async () => { await q("update public.zwilling_auftraege set einspruch_bis = now() - interval '1 minute' where ablauf = $1 and status = 'einspruch_frist'", [ID]); return (await q("select public.vernetzung_tick() as n"))[0].n; };
try {
  sag("welt", { deckel: (await q("select deckel from public.zwilling_ablauf_deckel where ablauf_id = $1", [ID]))[0], stufe: await stufe() });
  await s.geh("/plan"); await s.ruhig(15000, 900); await s.geh("/antr"); await s.ruhig(15000, 900);
  const planVorher = await plan(); sag("planZellen", planVorher.size); const mark = s.schreiben.length;
  const gen = s.page.locator("main").getByText("Krankmeldung (AU)").first().locator("xpath=ancestor::*[.//button[normalize-space()='Bestätigen']][1]").getByRole("button", { name: "Bestätigen", exact: true }).first();
  await gen.scrollIntoViewIfNeeded(); await gen.click(); await s.page.waitForTimeout(600);
  const best = s.page.locator("[role=dialog] button, dialog[open] button").filter({ hasText: /Genehmigen|^Ja|Bestätigen/ }).first();
  if (await best.count()) { await best.click(); await s.page.waitForTimeout(400); }
  const blatt = s.page.locator('[data-anker="zwilling.ersatzplan-sofort"]').first();
  gut("die Karte kommt", await blatt.waitFor({ timeout: 90000 }).then(() => true, () => false));
  if (EILT) {
    gut("die Karte sagt, dass es eilt", await s.page.locator('[data-anker="zwilling.ersatzplan-eilt"]').first().waitFor({ timeout: 30000 }).then(() => true, () => false));
    sag("karteText", glatt(await blatt.innerText().catch(() => ""))); await s.ruhig(15000, 900); await bild("eilt-karte");
    gut("„Übernehmen“ bleibt auf der Karte", (await blatt.locator('[data-geste="ersatzplan-uebernehmen"]').count()) === 1);
    gut("kein Auftrag, der von allein läuft", (await auftraege()).length === 0); gut("der Plan ist unverändert", anders(planVorher, await plan()).length === 0);
    // das Banc führt die Glocken im Magazin (state:notifv2), nicht in der Tabelle : glocke_senden selbst ist hier NICHT geprobt
    const glocken = async () => { const v = (await q("select value from public.app_state where key = 'state:notifv2'"))[0], l = typeof v?.value === "string" ? JSON.parse(v.value) : v?.value; return (Array.isArray(l) ? l : []).filter((x) => x && x.typ === "ersatz_eilt"); };
    const gl = await glocken(); sag("glocke", gl);
    gut("eine Glocke an die Einsatzleitung", gl.length === 1 && gl[0].an === "dispo:einsatzleiter");
    await s.page.locator('[data-geste="ersatzplan-spaeter"]').click().catch(() => {}); await s.zu();
    if (NUR) {
      s = await auf("chefin"); await s.geh("/lage"); await s.ruhig(15000, 900); const c = s.page.locator('[data-anker="lage.ersatz-eilt"]').first(); gut("Chefin: die Karte ist da", await c.waitFor({ timeout: 60000 }).then(() => true, () => false));
      const t = glatt(await c.innerText().catch(() => "")); sag("chefinLage", t); await bild("nur-lage", c); gut("Chefin: sie liest den Namen und wer entscheidet", /springt ein/.test(t) && /Das entscheidet: Einsatzleitung\./.test(t)); gut("Chefin: kein Knopf, der einträgt", (await c.locator('[data-geste="ersatz-eilt-einsetzen"], [data-geste="ersatz-eilt-andere"]').count()) === 0);
      await c.locator('[data-geste="ersatz-eilt-uebernehmen"]').click().catch(() => {}); const b = s.page.locator('[data-anker="zwilling.ersatzplan-sofort"]').first(); gut("Chefin: der Ersatzplan öffnet sich", await b.waitFor({ timeout: 90000 }).then(() => true, () => false)); await s.ruhig(15000, 900);
      const bt = glatt(await b.innerText().catch(() => "")); sag("chefinBlatt", bt); await bild("nur-blatt"); gut("Chefin: auch dort nur lesen", /Das entscheidet: Einsatzleitung\./.test(bt) && (await b.locator('[data-geste="ersatzplan-uebernehmen"], [data-geste="ersatzplan-andere"]').count()) === 0); gut("Chefin: der Plan ist unverändert", anders(planVorher, await plan()).length === 0); await s.zu();
      gut("kein Wort von einer Frist oder „allein“", !/Einspruch|allein|automatisch/.test([z.karteText, t, bt, ...gl.map((x) => x.text)].join(" ")));
    }
    s = await auf("einsatzleiter"); await s.geh("/lage"); await s.ruhig(15000, 900);   // ein anderer Schreibtisch
    const e = s.page.locator('[data-anker="lage.ersatz-eilt"]').first(); gut("die Lage zeigt es vor „Bei dir“", await e.waitFor({ timeout: 60000 }).then(() => true, () => false));
    sag("lageEilt", glatt(await e.innerText().catch(() => ""))); await bild("eilt-lage", e); sag("ersatzplaene", glatt(await s.page.locator('[data-anker="lage.ersatzplaene"]').first().innerText().catch(() => "")));
    await e.locator('[data-geste="ersatz-eilt-uebernehmen"]').click().catch(() => {}); gut("„Ansehen“ öffnet den Ersatzplan", await s.page.locator('[data-geste="ersatzplan-uebernehmen"]').first().waitFor({ timeout: 90000 }).then(() => true, () => false));
    await s.page.waitForTimeout(35000); await s.ruhig(15000, 900); gut("danach noch immer dieselbe eine Glocke", (await glocken()).length === 1);   // lot 6d : un passage de glockeWeg est derrière
    await s.page.locator('[data-geste="ersatzplan-spaeter"]').click(); const m6 = s.schreiben.length, tun = s.page.locator('[data-geste="ersatz-eilt-einsetzen"]').first(), getan = s.page.locator('[data-anker="lage.ersatz-eilt-getan"]').first();
    sag("knopf", glatt(await tun.innerText())); await tun.click(); gut("ein Klick setzt den Ersatz ein", await getan.waitFor({ timeout: 60000 }).then(() => true, () => false)); await s.ruhig(20000, 900);
    const nach1 = anders(planVorher, await plan()); sag("planNachKlick", nach1); gut("eine Zelle ist geändert, nur sie", nach1.length === 1); sag("getanText", glatt(await getan.innerText().catch(() => ""))); { const zp = s.page.locator('[data-anker="lage.ersatzplaene"]').first(); let t = ""; for (let i = 0; i < 30; i++) { t = glatt(await zp.innerText().catch(() => "")); if (!/Schon ausgefallen/.test(t)) break; await s.page.waitForTimeout(1000); } sag("ersatzplaeneNachKlick", t); gut("die Zeile „Schon ausgefallen“ ist neu gelesen", !!t && !/Schon ausgefallen/.test(t)); } await bild("eilt-getan", getan); gut("kein Mitarbeiter hat eine Nachricht bekommen", nachrichten(s.schreiben.slice(m6)).filter((x) => /"ma:|plan_senden|ln-mail/.test(x)).length === 0); sag("nachrichtenNachKlick", nachrichten(s.schreiben.slice(m6)));
    await s.page.locator('[data-geste="ersatz-eilt-zurueck"]').click(); await tun.waitFor({ timeout: 60000 }).catch(() => {}); await s.ruhig(20000, 900); gut("Rückgängig: der Plan ist wieder wie vorher", anders(planVorher, await plan()).length === 0); gut("nach „Rückgängig“ steht sie wieder da", await s.page.locator('[data-anker="lage.ersatzplaene"]', { hasText: "Schon ausgefallen" }).first().waitFor({ timeout: 40000 }).then(() => true, () => false)); await bild("eilt-zurueck", s.page.locator('[data-anker="lage.ersatz-eilt"]').first());
    await tun.click(); await getan.waitFor({ timeout: 60000 }).catch(() => {}); await s.ruhig(20000, 900); gut("noch einmal eingesetzt", anders(planVorher, await plan()).length === 1);
    // ordre du Chef de 23:08 : deux autres noms, un clic (clé zwilling:loest_alles_1224)
    if (ANDERE) {
      await s.page.locator('[data-geste="ersatz-eilt-zurueck"]').click(); await tun.waitFor({ timeout: 60000 }).catch(() => {}); await s.ruhig(20000, 900);
      const kn = s.page.locator('[data-geste="ersatz-eilt-andere"]'), namen = await kn.allInnerTexts(); sag("andere", namen); gut("zwei andere Namen auf der Karte", namen.length === 2 && new Set([...namen, await tun.innerText()]).size === 3); await bild("andere-lage", s.page.locator('[data-anker="lage.ersatz-eilt"]').first());
      await kn.nth(1).click(); await getan.waitFor({ timeout: 60000 }).catch(() => {}); await s.ruhig(20000, 900); const p2 = anders(planVorher, await plan()); sag("planAndere", p2); gut("die andere Person steht in der einen Zelle", p2.length === 1 && glatt(await getan.innerText()).includes(namen[1].replace(/ einsetzen$/, ""))); await bild("andere-getan", getan);
      await s.page.locator('[data-geste="ersatz-eilt-zurueck"]').click(); await tun.waitFor({ timeout: 60000 }).catch(() => {}); await s.ruhig(20000, 900); gut("auch das geht zurück", anders(planVorher, await plan()).length === 0);
      await s.page.locator('[data-geste="ersatz-eilt-uebernehmen"]').first().click(); const bk = s.page.locator('[data-geste="ersatzplan-andere"]'); await bk.first().waitFor({ timeout: 90000 }).catch(() => {}); await s.ruhig(15000, 900); sag("andereBlatt", await bk.allInnerTexts()); gut("dieselben Namen im Blatt", (await bk.allInnerTexts()).join() === namen.join()); await bild("andere-blatt"); const haupt = s.page.locator('[data-geste="ersatzplan-uebernehmen"]').first(); sag("hauptknopf", glatt(await haupt.innerText())); gut("der Hauptknopf im Blatt nennt dieselbe Person wie die Karte", glatt(await haupt.innerText()) === glatt(await tun.innerText()));
      await bk.first().click(); await s.page.locator('[data-anker="zwilling.ersatzplan-getan"]').waitFor({ timeout: 60000 }).catch(() => {}); await s.ruhig(20000, 900); gut("das Blatt setzt ein", anders(planVorher, await plan()).length === 1); await bild("andere-blatt-getan"); gut("das Blatt nennt nur noch die Eingesetzte", !(await s.page.locator('[data-anker="zwilling.ersatzplan-sofort"]').innerText()).includes((await tun.innerText().catch(() => "Niemand einsetzen")).replace(/ einsetzen$/, "")));
      await s.page.locator('[data-geste="ersatzplan-andere-zurueck"]').click(); await s.page.waitForTimeout(3000); await s.ruhig(20000, 900); gut("das Blatt nimmt zurück", anders(planVorher, await plan()).length === 0); await haupt.click(); await s.page.locator('[data-anker="zwilling.ersatzplan-getan"]', { hasText: "eingesetzt" }).waitFor({ timeout: 60000 }).catch(() => {}); await s.ruhig(20000, 900); { const p3 = anders(planVorher, await plan()); sag("planHauptknopf", p3); gut("der Hauptknopf im Blatt setzt sie direkt ein", p3.length === 1 && JSON.stringify(p3) === JSON.stringify(nach1)); }
      await s.page.locator('[data-geste="ersatzplan-andere-zurueck"]').click(); await s.page.waitForTimeout(3000); await s.ruhig(20000, 900); gut("und nimmt sie zurück", anders(planVorher, await plan()).length === 0); await s.page.locator('[data-geste="ersatzplan-spaeter"]').click();
      await tun.click(); await getan.waitFor({ timeout: 60000 }).catch(() => {}); await s.ruhig(20000, 900);
    }
    let n = 1; for (let i = 0; i < 25 && n; i++) { await s.page.waitForTimeout(2000); n = (await glocken()).filter((x) => !x.zurueckgezogenAm).length; } sag("glockeDanach", await glocken()); gut("die Glocke zieht sich von selbst zurück", n === 0);
    throw Object.assign(new Error("fertig"), { fertig: true });
  }
  gut("der Ersatz ist angekündigt", await s.page.locator('[data-anker="zwilling.ersatzplan-angekuendigt"]').first().waitFor({ timeout: 30000 }).then(() => true, () => false));
  sag("karteText", glatt(await blatt.innerText().catch(() => ""))); sag("knoepfe", await blatt.locator("button").allInnerTexts().catch(() => []));
  await s.ruhig(15000, 900); await bild("angekuendigt");
  const a1 = await auftraege(); sag("nachAnkuendigung", a1); sag("geschriebenBisAnkuendigung", kurz(s.schreiben.slice(mark)));
  gut("jeder Auftrag steht in der Einspruchsfrist", a1.length > 0 && a1.every((a) => a.status === "einspruch_frist" && a.stufe === 4 && a.frist));
  const frist = await q("select einspruch_bis, erstellt_am from public.zwilling_auftraege where ablauf = $1", [ID]), beginn = async (e) => (await q("select s.uhrzeit, w.monday::text as mo from public.schichten s join public.plan_bloecke b on b.id = s.block_id join public.plan_wochen w on w.id = b.woche_id where w.tag = $1 and b.block_index = $2 and s.wochentag = $3 and s.deleted_at is null", [e.weekTag, e.block, e.tag]))[0];
  const st0 = await beginn(a1[0].entwurf).catch((x) => ({ fehler: String(x.message) })); sag("frist", { ...frist[0], schicht: st0 });
  const rest = (Date.parse(`${new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date(Date.now() + 86400000))}T07:00:00+01:00`) - Date.parse(frist[0].einspruch_bis)) / 3600000; sag("stundenVorBeginn", rest);
  gut("die Frist endet spätestens 2 Stunden vor der Schicht", rest >= 2 && Date.parse(frist[0].einspruch_bis) - Date.parse(frist[0].erstellt_am) >= 3600000);
  gut("der Plan ist bei der Ankündigung unverändert", anders(planVorher, await plan()).length === 0);
  sag("nachrichtenVorFrist", nachrichten(s.schreiben.slice(mark)));
  if (NEIN) {
    await s.page.locator('[data-geste="ersatzplan-absagen"]').click(); await s.page.waitForTimeout(1500); await s.ruhig(15000, 900);
    sag("nachNeinText", glatt(await blatt.innerText().catch(() => ""))); await bild("abgesagt");
    sag("tick", await fristVorbei()); await s.zu(); s = await auf("einsatzleiter"); await s.geh("/plan"); await s.page.waitForTimeout(30000); await s.ruhig(15000, 900);
    const a2 = await auftraege(); sag("nachNein", a2);
    gut("nach dem Nein ist kein Auftrag offen oder ausgeführt", a2.length === a1.length && a2.every((a) => !["einspruch_frist", "faellig", "ausgefuehrt"].includes(a.status)));
    gut("die Karte sagt, dass niemand eingesetzt wird", /Nicht eingesetzt\. Wily setzt hier niemanden ein\./.test(z.nachNeinText)); gut("nach dem Nein bleibt der Plan, wie er war", anders(planVorher, await plan()).length === 0);
  } else {
    await s.page.locator('[data-geste="ersatzplan-spaeter"]').click().catch(() => {});
    const t1 = await lage("lage-angekuendigt"); sag("lageAngekuendigt", t1); gut("die Lage nennt die Ankündigung", /Einspruch bis/.test(t1));
    sag("tick", await fristVorbei());
    // le serveur, à blanc (20261224016200, zwilling:ersatz_server_1224) : il juge AVANT que l'app n'écrive ; à la fin on compare
    const server = async () => { const F = await import("../../supabase/functions/zwilling-ersatz/rechner.gen.js"), eins = async (t, p) => Object.values((await q(t, p))[0])[0];
      const db = { appState: async (k) => { const r = await q("select value from public.app_state where key = $1", [k]); return r.length ? r[0].value : null; }, tuer: async () => null, planWochen: () => q("select tag, to_char(monday,'YYYY-MM-DD') monday from public.plan_wochen where kopf is not null and deleted_at is null order by monday"), planWochenLesen: async (x) => (await eins("select public.netz_plan_wochen_lesen($1::date[])", [x])) || [] };
      return F.ersatzLauf({ karteLesen: () => eins("select value from public.app_config where key = 'read_from'"), standHolen: (x) => F.standLesen({ db, ...x }), nehmen: () => eins("select public.zwilling_ersatz_nehmen()"), speichern: (x, p) => eins("select public.zwilling_ersatz_speichern($1, $2::jsonb)", [x, JSON.stringify(p)]) }); };
    await q("update public.app_config set value = value || '{\"zwilling:ersatz_server_1224\":\"an\"}'::jsonb where key = 'read_from'"); const planSo = await plan(); sag("server", await server()); gut("der Server hat nur geurteilt, nichts geschrieben", anders(planSo, await plan()).length === 0);
    await s.zu(); const m = 0;   // trois postes s'ouvrent après le délai, aucun dans « Mein digitaler Zwilling » : l'app exécute seule, une fois
    const posten = await Promise.all([["einsatzleiter", "/plan"], ["chefin", "/lage"], ["einsatzleiter", "/antr"]].map(async ([d, w]) => { const x = await auf(d); await x.geh(w); return x; })); s = posten[0];
    for (let i = 0; i < 50; i++) { const l = await auftraege(); if (l.every((a) => !["einspruch_frist", "faellig", "laeuft"].includes(a.status))) break; await s.page.waitForTimeout(1500); }
    await s.ruhig(15000, 900); const a2 = await auftraege(), planNach = await plan(); sag("nachFrist", a2); const alles = posten.flatMap((x) => x.schreiben); sag("geschriebenNachFrist", kurz(alles)); sag("nachrichtenNachFrist", nachrichten(alles));
    sag("posten", posten.map((x) => ({ wo: new URL(x.page.url()).pathname, reserviert: kurz(x.schreiben).filter((y) => /einmal_reservieren/.test(y)).length, fertig: kurz(x.schreiben).filter((y) => /einmal_abschliessen/.test(y)).length })));
    gut("drei Posten offen, einer hat es getan", posten.reduce((n, x) => n + kurz(x.schreiben).filter((y) => /einmal_abschliessen/.test(y)).length, 0) === a2.length);
    gut("kein Posten wurde auf einen anderen Schirm geführt", posten.map((x) => new URL(x.page.url()).pathname).join().replace(/\/plan\/kw\d+-\d+/, "/plan") === "/plan,/lage,/antr");
    await Promise.all(posten.slice(1).map((x) => x.zu()));
    gut("die App hat jeden Ersatz allein eingesetzt", a2.length === a1.length && a2.every((a) => a.status === "ausgefuehrt"));
    const vg = (await q("select public.zwilling_ersatz_vergleich() as v"))[0].v; sag("vergleich", vg); gut("Server und App sind sich einig", vg.gleich === a2.length && vg.anders.length === 0);
    const neu = anders(planVorher, planNach); sag("planGeaendert", neu);
    gut("der Ersatz steht im Plan, und nur er", neu.length === a2.length && a2.every((a) => neu.some((x) => x.zelle === [a.entwurf.weekTag, a.entwurf.block, a.entwurf.tag, a.entwurf.pi].join("|") && String(x.nachher).includes(a.entwurf.ersatzMaId))));
    const t2 = await lage("lage-erledigt"); sag("lageErledigt", t2); gut("die Lage gibt Rechenschaft", /Wily hat heute .*allein erledigt/.test(t2) && !/noch nichts allein/.test(t2));
    await s.zu(); s = await auf("chefin"); await s.geh("/zwilling_regler"); await s.ruhig(20000, 900);   // le retour vit chez la direction, dans « Heute passiert »
    const knopf = () => s.page.locator('[data-geste="zst-auftrag-zurueck"]'); await knopf().first().waitFor({ state: "attached", timeout: 60000 }).catch(() => {});
    await s.page.locator('[data-anker="zst.unten"] > summary').click(); await s.page.waitForTimeout(400);   // « Heute passiert » est replié
    sag("rueckKnoepfe", await knopf().count()); await bild("steuerung", s.page.locator('[data-anker="zst.heute"]').first());
    for (let i = 0; i < a2.length && (await knopf().count()); i++) { await knopf().first().click(); await s.page.waitForTimeout(2500); await s.ruhig(20000, 900); }
    const a3 = await auftraege(); sag("nachRueckgaengig", a3); gut("jeder Auftrag ist zurückgenommen", a3.every((a) => a.status === "rueckgaengig"));
    const rest = anders(planVorher, await plan()); sag("planRest", rest); gut("der Plan ist wieder wie vorher", rest.length === 0);
    sag("steuerungNachRueck", glatt(await s.page.locator('[data-anker="zst.heute"]').first().innerText().catch(() => "")).slice(0, 500)); await bild("steuerung-zurueck", s.page.locator('[data-anker="zst.heute"]').first());
  }
  const st = await stufe(); gut("die Stufe hat niemand geändert", st && st.stufe === 4 && st.quelle === "eigen");
  gut("keine Anfrage nach draußen", s.fremd.length === 0);
} catch (e) { if (!(e && e.fertig)) { gut("durchgelaufen", false); sag("fehler", String((e && e.stack) || e).slice(0, 700)); await s.bild(path.join(aus, `${B}-fehler.png`)).catch(() => {}); } }
sag("konsole", s.konsole.slice(0, 10)); sag("http4", s.http4.slice(0, 10));
await s.zu().catch(() => {}); await bank.zu(); process.exit(Object.values(pruef).every(Boolean) ? 0 : 1);
