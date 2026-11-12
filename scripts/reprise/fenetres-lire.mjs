// Lit les transcriptions des autres sessions de ce projet (JSONL) et en tire :
// le premier message de le propriétaire, les derniers messages de le propriétaire, le dernier
// texte de l'assistant, la branche git si elle apparaît. Lecture seule.
import { readFileSync } from "node:fs";
const D = "C:/Users/wilfr/.claude/projects/C--Users-wilfr-josan-app/";
const IDS = process.argv.slice(2);
const texte = (m) => {
  const c = m && m.message && m.message.content;
  if (typeof c === "string") return c;
  if (Array.isArray(c)) return c.filter((x) => x && x.type === "text").map((x) => x.text).join("\n");
  return "";
};
for (const id of IDS) {
  let lignes;
  const chemin = id.includes("/") ? id : D + id + ".jsonl";
  try { lignes = readFileSync(chemin, "utf8").split("\n").filter(Boolean); } catch (e) { console.log("== " + id + " : illisible"); continue; }
  const msgs = lignes.map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const users = msgs.filter((m) => m.type === "user" && !(m.message && Array.isArray(m.message.content) && m.message.content.every((x) => x.type === "tool_result")));
  const assist = msgs.filter((m) => m.type === "assistant" && texte(m).trim());
  const premier = msgs.find((m) => m.type === "user" || m.type === "assistant");
  const dernier = msgs[msgs.length - 1];
  const cwd = (msgs.find((m) => m.cwd) || {}).cwd || "";
  const branche = (msgs.find((m) => m.gitBranch) || {}).gitBranch || "";
  const titre = (msgs.find((m) => m.type === "summary") || {}).summary || "";
  console.log("\n==================== " + id);
  console.log("titre:", titre, "| cwd:", cwd, "| branche:", branche);
  console.log("de", premier && premier.timestamp, "à", dernier && dernier.timestamp, "|", msgs.length, "lignes,", users.length, "messages de le propriétaire");
  const uTextes = users.map(texte).map((t) => t.replace(/\s+/g, " ").trim()).filter((t) => t && !t.startsWith("<"));
  console.log("-- PREMIERS messages de le propriétaire :");
  uTextes.slice(0, 3).forEach((t) => console.log("   « " + t.slice(0, 260) + " »"));
  console.log("-- DERNIERS messages de le propriétaire :");
  uTextes.slice(-4).forEach((t) => console.log("   « " + t.slice(0, 260) + " »"));
  console.log("-- DERNIER texte de l'assistant :");
  const dt = assist.length ? texte(assist[assist.length - 1]).replace(/\s+/g, " ").trim() : "";
  console.log("   " + dt.slice(0, 900));
}
