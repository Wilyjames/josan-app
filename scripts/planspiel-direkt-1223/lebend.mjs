// banc vivant : repl.mjs <karte> <drole> <breite> <dossier> ; chaque fichier N.js du dossier est joué, le résultat va dans N.out
import fs from "node:fs"; import path from "node:path"; process.chdir(process.env.WUR);
const { zweiStarten } = await import(process.env.WUR + "/scripts/planspiel-direkt-1223/zwei.mjs");
const [karte, A, B, dir] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const bank = await zweiStarten({ karte, an: (process.env.AN || "").split(",").filter(Boolean) });
const auf = async (x) => { const [d, w] = x.split(":"), s = await bank.sitzung({ drole: d, breite: +w, planspiel: false }); s.page.setDefaultTimeout(30000); return s; };
const a = await auf(A), b = await auf(B); const q = async (a, b) => (await bank.seriell(() => bank.db.query(a, b))).rows;
const kv = async (k) => { const v = ((await q("select value from public.app_state where key=$1", [k]))[0] || {}).value; return typeof v === "string" ? JSON.parse(v) : v; };
const setkv = async (k, v) => q("update public.app_state set value=$1, version=version+1, updated_at=now() where key=$2", [JSON.stringify(v), k]);
const G = {}; fs.writeFileSync(dir + "/bereit", JSON.stringify([a.griff || "ok", b.griff || "ok"]));
const AF = Object.getPrototypeOf(async () => {}).constructor;
for (;;) { const f = fs.readdirSync(dir).filter((x) => x.endsWith(".js")).sort()[0]; if (!f) { await new Promise((r) => setTimeout(r, 150)); continue; }
  const c = fs.readFileSync(path.join(dir, f), "utf8"); fs.unlinkSync(path.join(dir, f)); if (c.trim() === "ENDE") { await bank.zu(); process.exit(0); }
  const L = [], log = (...x) => L.push(x.map((y) => (typeof y === "string" ? y : JSON.stringify(y))).join(" "));
  try { await new AF("a", "b", "bank", "q", "kv", "setkv", "log", "G", "KONTEN", c)(a, b, bank, q, kv, setkv, log, G, (await import(process.env.WUR + "/scripts/planspiel-direkt-1223/zwei.mjs")).KONTEN); } catch (e) { L.push("FEHLER " + String(e.message).slice(0, 700)); }
  fs.writeFileSync(path.join(dir, f + ".teil"), L.join("\n")); fs.renameSync(path.join(dir, f + ".teil"), path.join(dir, f.replace(/\.js$/, ".out"))); }
