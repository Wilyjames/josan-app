import fs from "node:fs"; const K = JSON.parse(fs.readFileSync(new URL("./kapitel.json", import.meta.url)));
let o = "# Legenden der Videos (Josan-App · Mitarbeiter)\n\nAlle Texte, die im Bild stehen. Bitte hier korrigieren — ich übernehme die Änderungen.\n\nSchlusskarte in jedem Video: **Fragen?** — Schreib im Team an die Einsatzleitung.\n";
for (const [id, k] of Object.entries(K)) { let tl; try { tl = JSON.parse(fs.readFileSync(new URL("./cap/" + id + "/timeline.json", import.meta.url))); } catch { continue; }
  o += `\n## ${k.nr} · ${k.h}  (${k.datei})\n\nTitelkarte: **${k.h}** — ${k.p}\n\n`; let n = 1; for (const c of tl.cues) if (c.art === "say" && c.text) o += `${n++}. ${c.text.replace(/\*/g, "")}\n`; }
fs.writeFileSync("/home/user/josan-app/video-ma/Legenden.md", o);
