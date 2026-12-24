// C4-LOTS-VILLE · 24.12.2026 — LE KONTROLLBOGEN DEPUIS LA CARTE D'UNE SCHICHT : Projektmanager, Einsatzleitung et QM (droit « sonder.kontrolle_vorbereiten », clé dokumente:kontrolle_vorbereiten) voient le bouton
// sur une Schicht d'aujourd'hui ou à venir, jamais sur une Schicht passée ; il ouvre dans l'app le Bogen de CETTE Baustelle ; le Fuhrpark ne le voit pas ; rien n'est écrit.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/bogen-schicht.mjs --karte <CLES.tsv> [--dist d] [--profile a,b] [--breiten 1440,390] [--bilder d]      rc 0 = tout vert
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import("../planspiel-direkt-abnahme-1223/stadt.mjs");
const bank = await bankStarten({ karte: arg("karte"), an: [...(arg("bogen") === "zu" ? [] : ["dokumente:kontrolle_vorbereiten=ein"]), "planspiel:fassung_1223", "planspiel:plan_konzept_1222", "planspiel:innen_modell_1222", "planspiel:fassung_alle_profile_1223", "qm:lage_zuerst_1223"], dist: arg("dist") }), db = bank.db;
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).slice(0, 400)}` : ""}`); if (!w) rot++; return w; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
for (const drole of arg("profile", "projektmanager,einsatzleiter,qm,fuhrpark").split(",")) for (const breite of arg("breiten", drole === "projektmanager" ? "1440,390" : "1440").split(",").map(Number)) {
  const s = await bank.sitzung({ drole, breite, planspiel: false }), p = s.page, N = `${drole} ${breite} · `; await p.setViewportSize({ width: breite, height: breite < 700 ? 844 : 900 });
  const bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `bogen-${drole}-${breite}-${n}.jpg`), type: "jpeg", quality: 80 }); } };
  try {
    await s.geh("/mein_zwilling"); const K = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible'; await p.waitForSelector(K, { timeout: 90000 }); await s.ruhig(8000); await p.click(K);
    let f = await stadtFinden(p, 240000); if (!ok(N + "die Stadt ist offen", !!f)) continue;
    const js = async (g, a) => { for (let i = 0; i < 100; i++) { try { f = await stadtFinden(p, 20000); return await f.evaluate(g, a); } catch (e) { if (i > 60) throw e; await warte(150); } } };
    for (let i = 0; i < 90 && !(await js(() => !!(ZUSATZ.gesten && !REST.wird))); i++) await warte(1000);
    const da = await js(() => { const k = ZUSATZ.gesten.k || {}, l = Object.keys(k).filter((x) => x !== "p").map(Number); return { l, n: l.length, p: k.p || null, heute: l.filter((d) => k[d][2]).length }; });
    if (drole === "fuhrpark") { ok(N + "ohne das Recht kein Kontrollbogen", !da.n, JSON.stringify(da.p)); continue; }
    if (!ok(N + "die App nennt Schichten für den Bogen", da.n > 0 && Array.isArray(da.p), `${da.n}, davon heute ${da.heute}`)) continue;
    const z = await js(() => { const k = ZUSATZ.gesten.k, l = Object.keys(k).filter((x) => x !== "p").map(Number).filter((d) => WOLIEGT.has(d)), d = l.find((x) => k[x][2]) ?? l[0]; zumDing(d); return { d, k: k[d], n: OBJ[d].n }; }).catch((e) => ({ fehler: String(e).slice(0, 200) }));
    await warte(1500); const kn = await js((d) => { const b = [...document.querySelectorAll(`[data-do="gbogen:${d}"]`)]; return b.map((x) => x.innerText.replace(/\s+/g, " ")); }, z.d); ok(N + "die Karte der Schicht hat den Knopf, einmal", kn.length === 1 && (z.k[2] ? /jetzt machen/ : /vorbereiten/).test(kn[0]), JSON.stringify([z, kn]));
    if (!kn.length) { await bild("0-ohne"); continue; } await (await stadtFinden(p, 20000)).locator(`[data-do="gbogen:${z.d}"]`).first().scrollIntoViewIfNeeded().catch(() => 0); await bild("1-karte"); const n0 = s.schreiben.length;
    await js((d) => { document.querySelector(`[data-do="gbogen:${d}"]`).click(); }, z.d); await p.waitForSelector(".kvb", { timeout: 40000 }).catch(() => 0); await warte(2500);
    const b = await p.evaluate(() => { const e = document.querySelector(".kvb"); return e ? e.innerText.replace(/\s+/g, " ") : ""; }), ort = z.n.split(",")[0].split(" · ")[0];
    ok(N + "der Bogen dieser Schicht ist in der App offen", b.length > 50, `${ort} · ${b.slice(0, 260)}`); ok(N + "kein „darf nicht“ auf dem Bogen", !!b && !/darf den Kontrollbogen nicht anlegen/.test(b)); await bild("2-bogen");
    ok(N + "nichts geschrieben", !s.schreiben.slice(n0).some((x) => /dokument/.test(x.pfad) && !/lesen|stand/.test(x.pfad)), s.schreiben.slice(n0).map((x) => x.pfad).slice(0, 8).join(" "));
  } catch (e) { ok(N + "bis zum Ende", false, e); await bild("fehler").catch(() => 0); } finally { await s.zu(); }
}
await bank.zu(); console.log(rot ? `ROT: ${rot}` : "ALLES GRÜN"); process.exit(rot ? 1 : 0);
