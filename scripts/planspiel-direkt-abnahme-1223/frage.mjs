// C2-PLAN-ABNAHME · 23.12.2026 — eine Frage an die offene Seite (erfundene Daten): AUSDRUCK=<datei.js> ROLLE=chefin KARTE=… DIST=… node …/frage.mjs
import { direktStarten } from "./bank-direkt.mjs"; import { stadtOeffnen, stand } from "./stadt.mjs"; import fs from "node:fs";
const bank = await direktStarten({ karte: process.env.KARTE, an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223"], dist: process.env.DIST, bauen: false }), s = await bank.sitzung({ drole: process.env.ROLLE || "chefin", planspiel: false }), { f, grund } = await stadtOeffnen(s, 90000); if (!f) throw new Error(grund);
while ((await stand(f)) == null) await s.page.waitForTimeout(300); await s.ruhig(60000, 3000); await s.page.waitForTimeout(12000);
console.log(JSON.stringify(await f.evaluate(fs.readFileSync(process.env.AUSDRUCK, "utf8")), null, 1)); await bank.zu(); process.exit(0);
