// DIE SEITE DES ZWILLINGS : welche Zahl und welches « nicht gelesen » bekommt sie je Profil ? Liest, was der Motor (Worker) der Seite schickt (gebaute App, PGlite, alles erfunden).
//   node scripts/wily-team-1226/seite-zahl.mjs --karte <tsv> --dist <dist> --aus <ordner> [--profile a,b] [--medizin 1] [--breite 390] [--dunkel 1] [--an schalter,…]
import fs from "node:fs"; import path from "node:path"; const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { weltFaelle } = await import("../planspiel-abnahme-1222/welt-faelle.mjs");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, AUS = arg("aus", "/tmp/seite-zahl"), dunkel = arg("dunkel") === "1", breite = Number(arg("breite", "1440")); fs.mkdirSync(AUS, { recursive: true });
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt: weltFaelle({}), an: ["josan:zwilling_eins_1223", "josan:wily_plattform_1224", ...(arg("an", "") || "").split(",").filter(Boolean)] });
if (arg("medizin") === "1") {   // dieselbe Welt wie plan-eingang.mjs : eine medizinische Bescheinigung, bei zwölf Leuten abgelaufen
  const v = JSON.parse((await bank.db.query("select value from public.app_state where key='state:verwaltung'")).rows[0].value), wer = [...new Set(v.maDokumente.map((d) => d.mitarbeiterId))].slice(0, 12);
  v.dokumentTypen.push({ id: "dt-med", name: "Eignung (Übung)", kategorie: "medizinisch", voraussetzungFuerFunktionen: ["100 SI", "200 HELFER"] }); wer.forEach((m, i) => v.maDokumente.push({ id: `med-${i}`, mitarbeiterId: m, typId: "dt-med", ablaufAm: "2026-12-01", createdAt: "2025-12-01T08:00:00Z" }));
  await bank.db.exec("set session_replication_role = replica"); await bank.db.query("update public.app_state set value = $1 where key='state:verwaltung'", [JSON.stringify(v)]); await bank.db.exec("set session_replication_role = origin");
}
for (const drole of (arg("profile", "chefin,einsatzleiter,fuhrpark")).split(",")) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 }), p = s.page;
  try {
    await s.ruhig(20000);
    await p.addInitScript(() => { const W = window.Worker; window.__post = []; window.Worker = class extends W { constructor(...a) { super(...a); this.addEventListener("message", (e) => { try { const t = JSON.stringify(e.data); if (t && t.length > 200) window.__post.push(t); } catch { /* nicht lesbar */ } }); } }; });
    await p.reload(); await s.ruhig(20000); await s.geh("/mein_zwilling"); await s.ruhig(20000, 2000);
    const ort = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible'; if (await p.waitForSelector(ort, { timeout: 20000 }).then(() => true, () => false)) await p.click(ort);
    await s.ruhig(60000, 8000); await p.waitForTimeout(25000);
    const post = (await Promise.all(p.frames().map((f) => f.evaluate(() => window.__post || []).catch(() => [])))).flat(); fs.writeFileSync(path.join(AUS, `${drole}.jsonl`), post.join("\n"));
    const alle = post.join("\n"); console.log(drole, "· Nachrichten", post.length, "· « Medizinische Nachweise »", (alle.match(/Medizinische Nachweise/g) || []).length, "· « Mitarbeiter-Dokumente »", (alle.match(/Mitarbeiter-Dokumente/g) || []).length);
    if (dunkel) await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; }); await p.screenshot({ path: path.join(AUS, `${drole}-seite-${breite}${dunkel ? "-dunkel" : ""}.png`) });
  } catch (e) { console.log(drole, "· Fehler", e.message.slice(0, 200)); } await s.zu();
}
await bank.zu(); process.exit(0);
