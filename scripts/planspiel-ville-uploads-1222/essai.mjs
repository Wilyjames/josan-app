// ============================================================
//  K4 · 22.12.2026 — L'ESSAI des Belege dans l'app montée (clé planspiel:ville_uploads_1222) : vrais clics, base et pièces INVENTÉES
//  (scripts/planspiel-abnahme-1222/bank.mjs ; aucune requête hors 127.0.0.1).
//  node scripts/planspiel-ville-uploads-1222/essai.mjs --karte <CLES-PROD….tsv> [--aus <captures>] [--dist <dir>] [--breiten 1440,390]
//       [--orte bed.kraftstoff,bau] (« bau » : la première Baustelle) [--ohne]  (--ohne : clé AUS, rien ne doit apparaître)
// ============================================================
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const AUSSEN = process.argv.includes("--ohne"), AUS = path.resolve(arg("aus", "/tmp/planspiel-abnahme/ville-uploads")), SCHALTER = "planspiel:ville_uploads_1222";
const ORTE = arg("orte", "bed.kraftstoff,g4,bed.fahrzeug,bed.material,prof.verwaltung,bau").split(","), BREITEN = arg("breiten", "1440,390").split(",").map(Number);
const bank = await bankStarten({ karte: arg("karte"), an: [...String(arg("an", "")).split(",").filter(Boolean), ...(AUSSEN ? [] : [SCHALTER])], dist: arg("dist"), bauen: !arg("dist") });

// des pièces inventées, dans la forme que l'app écrit
const T = (h) => new Date(Date.now() - h * 3600000).toISOString();
const lies = async (k) => { const v = ((await bank.db.query("select value from public.app_state where key=$1", [k])).rows[0] || {}).value; return typeof v === "string" ? JSON.parse(v) : v; };
const setze = async (k, w) => bank.db.query("insert into public.app_state (key, value, version) values ($1,$2,1) on conflict (key) do update set value=excluded.value, version=public.app_state.version+1", [k, JSON.stringify(w)]);
const F = await lies("state:fuelreq"), bst = ((await lies("state:unterkunft")).unterkuenfte || []).map((u) => u.baustelle);
const b = (id, x) => ({ id: `vu-${id}`, transaktionId: "pa-kt-3", status: "eingereicht", dateien: [`vu-f-${id}`], createdAt: T(30), belegBetrag: null, ...x });
F.belege.push(...Array.from({ length: 7 }, (_, i) => b(`t${i}`, { createdAt: T(24 * i + 3) })), b("g1", { status: "geprueft" }), b("d1", { direkt: true, transaktionId: null, dateien: undefined, dateiId: "vu-d1" }), b("d2", { direkt: true, transaktionId: null, dateien: undefined, dateiId: "vu-d2", createdAt: T(80) }));
F.anfragen.push({ ...F.anfragen[0], id: "vu-n1", nachtraeglich: { dateiIds: ["vu-n1"] }, createdAt: T(5) }, { ...F.anfragen[0], id: "vu-a1", status: "abgelehnt", dateiId: "vu-a1", createdAt: T(50) });
await setze("state:fuelreq", F); await setze("state:tankbelegzuordnung", { "vu-d1": { baustelle: bst[0], baustelleKey: "x|0" } });
const M = await lies("state:material"); M.rueckgaben.push({ ...M.rueckgaben[0], id: "vu-r1", fotoId: "vu-r1" }, { ...M.rueckgaben[0], id: "vu-r2", fotoId: "vu-r2", status: "akzeptiert" }, { ...M.rueckgaben[0], id: "vu-r3", fotoId: "vu-r3", status: "abgelehnt" });
M.miete = [{ id: "vu-m1", anhangId: "vu-m1", baustelle: "", status: "im_einsatz", createdAt: T(100) }]; await setze("state:material", M);
const P = await lies("state:fuhrpark"); P.ereignisse.push({ ...P.ereignisse[0], id: "vu-e1", fotoId: "vu-e1" }, { ...P.ereignisse[0], id: "vu-e2", typ: "schaden", schadenArt: "delle", fotoId: "vu-e2" }); P.protokolle = [{ id: "vu-p1", fahrzeugId: "pa-fz-1", kennzeichen: "XX-UE 100", fotoIds: ["vu-p1"], ts: T(40) }]; P.dokumente = [{ id: "vu-fd", fahrzeugId: "pa-fz-2", art: "tuev", dateiId: "vu-fd", ts: T(400) }]; await setze("state:fuhrpark", P);
const A = await lies("state:antraege"); await setze("state:antraege", A.map((a, i) => (i < 4 ? { ...a, fileId: `vu-au${i}` } : a)));

// lot 2 : les autres maisons (Unterkunft, QM, Projekte, Kommunikation, Verwaltung), mêmes formes que l'app
await setze("state:unterkunft_vertraege", { vertraege: [{ id: "vu-uv", protokolle: [{ id: "vu-up1", fotoIds: ["x1"], ts: T(30) }, { id: "vu-up2", fotoIds: ["x2"], ts: T(500) }] }] });
await setze("state:nichtkonformitaeten", [...(await lies("state:nichtkonformitaeten")), ...["vu-nk1", "vu-nk2"].map((id, i) => ({ id, titel: "Übung", status: i ? "massnahme" : "erfasst", erfasstAm: T(26 + i * 90), herkunft: { art: "meldung", ref: `x-${id}` }, ziel: { bezeichnung: bst[0] } }))]);
const N = await lies("state:nachtraege"); await setze("state:nachtraege", [...N, { ...N[0], id: "vu-nt1", status: "eingereicht", dateien: [{ dateiId: "x3" }] }, { ...N[0], id: "vu-nt2", status: "abgelehnt", dateien: [{ dateiId: "x4" }] }]);
await setze("state:mehrleistungen", [{ id: "vu-ml1", status: "gemeldet", ts: T(6), baustelle: bst[0], fotoIds: ["x5"] }]);
await setze("state:dispomsgs", [{ id: "vu-dm1", dateiId: "x6", ts: T(9) }]); await setze("state:anschlaege", { items: [{ id: "vu-as1", dateiId: "x7", ts: T(60) }] });
const K = (await lies("state:koordination")) || {}; await setze("state:koordination", { ...K, todos: [...(K.todos || []), { id: "vu-td1", titel: "Übung", status: "offen", createdAt: T(12), dateien: [{ dateiId: "x8" }] }] });
const VW = await lies("state:verwaltung"); await setze("state:verwaltung", { ...VW, kostenPositionen: [...(VW.kostenPositionen || []), { id: "vu-kp1", dateiId: "x9", createdAt: T(20), baustelle: "" }, { id: "vu-kp2", dateiId: "x10", createdAt: T(200), baustelle: bst[0] }] });
const Q = await lies("state:qualis"); await setze("state:qualis", Q.map((x, i) => (i < 2 ? { ...x, fileId: `vu-q${i}`, erstellt: T(48) } : x)));

// les trois sources qui sont des tables : LN per E-Mail, Bautagebuch, Verbandbuch
const wer = (await bank.db.query("select id from public.profiles limit 1")).rows[0].id, mdiff = (new Date().getDay() + 6) % 7, tag = T(24).slice(0, 10);
await bank.db.query("insert into public.ln_mail_eingang (id, postfach, graph_id, anhang_name, bytes, status, empfangen_am) overriding system value values (990001,'uebung','vu-1','ln.pdf',10,'zuordnen',$1),(990002,'uebung','vu-2','ln2.pdf',10,'bestaetigt',$1)", [T(28)]);
await bank.db.query("insert into public.bautagebuch_eintraege (id, baustelle, baustelle_schluessel, tag, week_tag, block, tag_index, fotos, verfasser_profil, verfasser_rolle, erstellt_am) values (gen_random_uuid(), $1, lower($1), $2, 'vu', 0, $3, $4::jsonb, $5, 'buero', $6)", [bst[0], tag, (mdiff + 6) % 7, JSON.stringify([{ id: "f1", datei: "vu-bt1" }, { id: "f2", datei: "vu-bt2" }]), wer, T(24)]);
await bank.db.query("insert into public.arbeitsunfaelle (id, profil, ma_id, unfall_am, baustelle, hergang, koerperteil, erste_hilfe, arbeitsunfaehig, foto_datei, gemeldet_am) values (gen_random_uuid(), $1, 'vu', $2, $3, 'Übung', 'Übung', false, false, 'vu-au', $2)", [wer, T(50), bst[0]]);

const bericht = [];
/** Un lieu hors du cadre (téléphone) : on glisse la ville du doigt, comme une personne, puis on tape. */
const klick = async (s, ort, breite) => {
  let k = await s.klick(ort); if (breite > 500) return k; const cdp = await s.ctx.newCDPSession(s.page);
  for (let i = 0; i < 6 && /hors écran/.test(String(k)); i += 1) { const [, x, y] = /\((-?\d+), (-?\d+)\)/.exec(k).map(Number), dx = Math.max(-180, Math.min(180, breite / 2 - x)), dy = Math.max(-200, Math.min(200, 420 - y)), p = { x: breite / 2 - dx / 2, y: 420 - dy / 2 };
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [p] }); for (let j = 1; j <= 8; j += 1) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: p.x + (dx * j) / 8, y: p.y + (dy * j) / 8 }] }); await s.page.waitForTimeout(16); }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await s.page.waitForTimeout(500); k = await s.klick(ort); }
  return k; };
/** Fermer le bâtiment comme une personne : le bouton « Stadt » du haut. */
const zu = async (s) => { for (let i = 0; i < 4 && await s.page.$(".pli"); i += 1) { await s.page.evaluate(() => { const k = [...document.querySelectorAll(".pli button")].find((e) => /Stadt/.test(e.innerText || e.getAttribute("aria-label") || "")); if (k) k.click(); }); await s.page.waitForTimeout(300); if (await s.page.$(".pli")) { await s.page.keyboard.press("Escape"); await s.page.waitForTimeout(200); } } };
await Promise.all(BREITEN.map(async (breite) => {
  const s = await bank.sitzung({ drole: arg("profil", "chefin"), breite, skala: 2 }); if (s.griff) { bericht.push({ breite, griff: s.griff, konsole: s.konsole }); return; }
  const ids = await s.page.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 [data-o]")].map((e) => e.dataset.o))]); bericht.push({ breite, orte: ids.filter((i) => /^(bau|bed|g\d|prof)/.test(i)) });
  for (const o0 of ORTE) {
    const ort = o0 === "bau" ? ids.find((i) => i.startsWith("bau.") && i !== "bau.ohne-name") || "bau" : o0;
    const z = { breite, ort, klick: await klick(s, ort, breite) }; bericht.push(z); if (z.klick !== true) continue;
    const da = await s.page.waitForSelector("[data-ville-uploads] .gb-plan", { timeout: AUSSEN ? 2500 : 15000 }).then(() => true, () => false); z.da = da;
    if (!da) { z.text = (await s.text(".pli")).slice(0, 200); await zu(s); continue; }
    await s.page.evaluate(() => document.querySelector("[data-ville-uploads]").scrollIntoView({ block: "start" })); await s.page.waitForTimeout(1100);
    z.kopf = await s.page.evaluate(() => [...document.querySelectorAll("[data-ville-uploads] h2, [data-ville-uploads] .gb-raum")].map((e) => e.innerText.replace(/\s+/g, " ")));
    z.fuss = await s.page.evaluate(() => { const e = document.querySelector('[data-ville-uploads] .el-fuss'); return e && e.innerText.replace(/\s+/g, ' '); });
    z.schilder = await s.page.evaluate(() => [...document.querySelectorAll("[data-ville-uploads] .gb-schild")].map((e) => e.innerText.replace(/\s+/g, " ")));
    await s.bild(path.join(AUS, `${o0.replace(/\W/g, "-")}-${breite}.png`));
    // un vrai clic sur la première pièce qui attend ou est refusée, puis sa fiche
    const k = await s.page.$("[data-ville-uploads] .gb-schild[data-z=blockiert]") || await s.page.$("[data-ville-uploads] .gb-schild[data-z=offen]");
    if (k) { if (breite < 500) await k.tap(); else await k.click(); await s.page.waitForTimeout(500); z.fiche = await s.page.evaluate(() => { const f = document.querySelector("[data-ville-uploads] .el-fiche"); return f && f.innerText.replace(/\s+/g, " ").slice(0, 700); }); await s.bild(path.join(AUS, `${o0.replace(/\W/g, "-")}-${breite}-fiche.png`)); }
    z.breit = await s.page.evaluate(() => { const e = document.querySelector("[data-ville-uploads]"), r = e.getBoundingClientRect(); return Math.round(Math.max(0, r.right - innerWidth, e.scrollWidth - e.clientWidth)); });
    if (o0 === ORTE.at(-1)) { const g = await s.page.$("[data-ville-uploads] .el-gesten a.el-geste"); if (g) { await g.scrollIntoViewIfNeeded(); if (breite < 500) await g.tap(); else await g.click(); await s.page.waitForTimeout(1500); z.nachGeste = new URL(s.page.url()).pathname; const zr = await s.page.$("#ps-rueckweg-1222 button"); if (zr) { await zr.click(); await s.page.waitForTimeout(2500); z.zurueck = new URL(s.page.url()).pathname; } } }
    await zu(s);
  }
  bericht.push({ breite, konsole: [...new Set(s.konsole)], http4: [...new Set(s.http4)].slice(0, 8), fremd: [...new Set(s.fremd)], belegeGeschrieben: s.schreiben.filter((x) => /fuelreq|state:ln"|material|fuhrpark|antraege|dokumente"/.test(x.body)).map((x) => x.pfad) });
  await s.zu();
}));
console.log(JSON.stringify(bericht, null, 1)); await bank.zu(); process.exit(0);
