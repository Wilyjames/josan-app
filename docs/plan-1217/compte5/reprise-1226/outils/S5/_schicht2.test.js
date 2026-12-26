// MA-2 (24.12.2026) — 980 phrases de sept profils, lues comme dans l'app (_lauf.js). Avant (zug24) : 154 des 350 premières ; un jeu écrit par quelqu'un d'autre après les corrections : 70 → 130 de 154, avant qu'on le regarde.
import { it, expect, vi, beforeAll, describe } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { A, B, C, D } from "./_saetze.js";
const K = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => K, schalterAn: (k) => K[k] === "an" }));
const { lauf, laden, KARTE, welt } = await import("./_lauf.js");
const { siebenOrdre } = await import("../../modules/assistent/siebenOrdre1224.js");
const { siebenFrage, woerterKlar } = await import("../../lib/assistent/gesprochenSieben1224.js");
const { schriftlich } = await import("../../lib/assistent/gesprochen.js");
const { bueroBefehl, bueroLesen } = await import("../../modules/assistent/handelnBuero.js");
beforeAll(async () => { Object.assign(K, KARTE); schalterLeserSetzen(() => K); await laden(); });

import fs from "node:fs";
const { unterwegs: UW } = await import("../../modules/assistent/unterwegs.js"); const imp = (p) => import(`../../modules/assistent/${p}.js`);
const [G, R, S1, SI, L, MA, AM, TA] = [await import("../../modules/assistent/voll1224/mundGeld1225.js"), await import("../../modules/assistent/voll1224/ressourcenWort1225.js"), await import("../../modules/assistent/voll1224/smart1Saetze1225.js"), await import("../../modules/assistent/voll1224/smart1Sinn1225.js"), await import("../../modules/assistent/voll1224/lohnSaetze1225.js"), await import("../../modules/assistent/voll1224/mundAmt1225.js"), await import("../../modules/assistent/voll1224/auftragAmt1225.js"), await import("../../modules/assistent/voll1224/auftragTafel1225.js")];
it("x", async () => { await laden(); Object.assign(K, KARTE); const A4 = process.env.WELT === "a4" ? await import("../wily-1224/a4-welt-1225.js") : null, w = A4 ? A4.welt : welt(), out = [];
  for (const l of fs.readFileSync(process.env.W, "utf8").split("\n")) { const [d, soll, q] = l.split("|"); if (!q) continue; const o = { welt: w, kontext: { drole: d, person: { name: "Muster Büro" } }, jetzt: A4 ? A4.JETZT : new Date("2026-12-16T09:00:00Z"), faden: [] }; o.ordre = (s) => !!bueroBefehl(s, o); o.karte = (s) => ((bueroBefehl(s, o) || {}).buero || {}).id || null;
    const v = (f) => { try { const r = f(); return r ? (typeof r === "string" ? r : r.satz || (r.kopf || r.frage ? `?${r.kopf || ""} ${r.frage || ""}` : JSON.stringify(r).slice(0, 90))) : ""; } catch (e) { return `!${String(e).slice(0, 60)}`; } };
    const z = A4 ? { ziel: [`g:${A4.karteVon(q, d, { bueroBefehl, unterwegs: UW })}`], text: A4.satzVon(q, d, { bueroBefehl, unterwegs: UW }) } : lauf(q, d, w, 0, true); const S = { uw: v(() => UW(q, o)), uwj: JSON.stringify(UW(q, o)).slice(0, 300), karte: String(o.karte(q)), geld: v(() => G.geldSatz(q, o)), wort: v(() => R.ressourcenWort(q, { ...o, weiter: "" })), s1: v(() => S1.smart1Satz(q, o)), sinn: v(() => SI.smart1Sinn(q, { ...o, drole: d })), lohn: v(() => L.lohnSatz(q, o)), amt: v(() => MA.mundAmt(q, o)), amtneu: v(() => AM.amtSatz(q, o)), tafel: v(() => TA.tafelSatz(q, o)) };
    out.push(`${z.ziel.includes(soll) ? "ok " : "ROT"} ${d} | ${soll} | ${q}\n     => ${z.ziel} : ${z.text.slice(0, 130)}\n${Object.entries(S).filter(([, x]) => x).map(([k, x]) => `       ${k}: ${x}`).join("\n")}`); }
  fs.writeFileSync(`${process.env.W}.aus`, out.join("\n")); }, 200000);
