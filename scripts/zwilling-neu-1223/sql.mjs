// Outil d'essai : du SQL (séparé par une ligne « ;; ») sur le monde inventé, dans une transaction annulée. KONTO=chefin joue la session de ce compte ; GROSS=1 le grand volume ; MIG=a.sql,b.sql.
import { oeffnen } from "./messen.mjs"; import fs from "node:fs"; import { KONTEN } from "../r33/boot-bank/welt.mjs"; const B = process.env.BANK_TMP;
const w = fs.readdirSync(B).find((f) => /^welt-[0-9a-f]+\.tar$/.test(f)); const db = await oeffnen({ welt: B + "/" + w, karte: process.env.KARTE, gross: +(process.env.GROSS || 0), mig: (process.env.MIG || "").split(",").filter(Boolean), extra: { "zwilling:nach_planspiel_1223": "an" } });
const k = KONTEN.find((x) => x.drole === process.env.KONTO);
for (const s of fs.readFileSync(0, "utf8").split("\n;;\n")) { await db.exec("begin"); try { if (k) await db.query("select set_config('request.jwt.claims',$1,true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]);
  const t = performance.now(), l = (await db.query(s)).rows; for (const r of l) console.log(Object.values(r).map((x) => typeof x === "string" ? x : JSON.stringify(x)).join(" | ")); console.log("-----", Math.round(performance.now() - t), "ms"); } catch (e) { console.log("ERR", e.message, e.where || ""); } await db.exec("rollback"); }
process.exit(0);
