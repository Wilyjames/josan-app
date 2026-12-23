// ============================================================
//  S2-HANDELN 23.12.2026 — CHAQUE TEXTE AFFICHÉ, dans l'app entière (base inventée, aucun hôte réel) : chaque écran du menu et ses onglets.
//  Relève : umlaut écrit ae/oe/ue, date AAAA-MM-JJ, nombre à point décimal, mot de programme, mot anglais ou français. N'écrit rien :
//  seulement des onglets, jamais un bouton d'action.
//    BANK_TMP=<d> node scripts/texte-1223/app-texte.mjs --karte <CLES.tsv> [--drole chefin] [--breite 1440] [--an cle,cle] [--roh <fichier.json>]
//  rc 1 s'il reste une trouvaille.
// ============================================================
import fs from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"); const { ansichtenVon } = await import("../../src/lib/roles.js");
const drole = arg("drole", "chefin"), breite = +arg("breite", "1440"), an = arg("an", "josan:zwilling_eins_1223").split(",").filter(Boolean);
const bank = await bankStarten({ karte: arg("karte"), an, ohne: [] }), s = await bank.sitzung({ drole, breite, planspiel: false }), p = s.page;
const REGELN = [
  ["umlaut", /\b\w*(?:[bdfgklmnprstvwz]ae(?!l\b)[cdghlmnrstuz]|[bdfghklmnprstvwz]oe[cdfghlmnprst]|(?<![qaeä])[bdfghklmnprstvwz]ue[bcdfghklmnprstz])\w*/gi],
  ["iso", /(?<![\w/-])20\d\d-\d\d-\d\d(?![\w-])/g],
  ["punkt", /(?<![\d.,:/-])\d+\.\d{1,2}(?=\s?(?:h\b|Std|€|km\b|%|kg|MB|KB|L\b|Tage))/g],
  ["programm", /\b(?:null|undefined|NaN|JSON|RPC|SQL|Payload|Trigger|Migration|Repository|Backend|Frontend|Token|UUID|read_from|Endpoint|Request|Response|HTTP|Supabase|Vercel|Fallback|Query|Object)\b|\[object|\b[a-z]+_[a-z]+(?:_[a-z0-9]+)*\b|\b[a-z]+:[a-z]+_[a-z0-9_]+/g],
  ["englisch", /\b(?:Loading|Error|Submit|Cancel|Save|Delete|Settings|Close|Edit|Pending|Failed|Success|Retry|Preview|Deadline|Reset|Refresh|Update|Overview|Draft|Review|Workflow|Tracking|Gap|Score|Forecast|Reminder|Release|Snapshot|the|with|from)\b/g],
  ["franz", /\b\w*[àâèêëîïôœçùû]\w*|\b(?:avec|pour|dans|sans|aucun|une|les|est|sont|puis)\b/g],
];
REGELN.push(["feldname", /\b[a-z]{2,}[A-Z][a-zA-Z]+\b|\b\w+\.jsx?\b/g], ["monat", /(?<![\w./-])20\d\d-\d\d(?![\w-])/g], ["tausend", /(?<![\d.,/:A-Za-z-])\d{4,}(?:,\d+)?(?=\s?(?:Std|€|km\b|kg\b|Stunden))/g], ["punktpunkt", /(?<!\.)\.\.(?!\.)/g]);
const DATEI = /[\w-]+\.(?:pdf|xlsx|csv|jpe?g|png|zip|json)\b/gi;   // un nom de fichier garde son écriture
const RICHTIG = /zuerst|aktuell|individuell|manuell|eventuell|virtuell|sexuell|konzeptuell|zuein|zuende|iPhone|iPad|iOS/i;   // du bon allemand, ou un nom de produit
const NAMEN = new Set("Manuel Samuel Joel Noel Michael Raphael Israel Statuen Museum".split(" "));
const gesehen = new Map(), lesen = async (wo) => { const l = await p.evaluate(() => { const o = []; const geh = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (geh.nextNode()) { const n = geh.currentNode, e = n.parentElement; if (!e || ["STYLE", "SCRIPT", "OPTION"].includes(e.tagName) || !n.textContent.trim()) continue; o.push(n.textContent.replace(/\s+/g, " ").trim()); }
  for (const e of document.querySelectorAll("[title],[aria-label],[placeholder]")) for (const a of ["title", "aria-label", "placeholder"]) if (e.getAttribute(a)) o.push(e.getAttribute(a)); return [...new Set(o)]; });
  for (const t of l) if (!gesehen.has(t)) gesehen.set(t, wo); };
const reiter = () => p.evaluate(() => [...document.querySelectorAll(':is(main,.macontent) :is([role="tab"], .reiter button, [class*="tabs"] button, [class*="reiter"] button)')].filter((e) => e.getBoundingClientRect().width && !e.disabled && (e.innerText || "").trim().length < 40).map((e) => e.innerText.trim()));
const klick = (t) => p.evaluate((x) => { const e = [...document.querySelectorAll(':is(main,.macontent) :is([role="tab"], .reiter button, [class*="tabs"] button, [class*="reiter"] button)')].find((y) => y.innerText.trim() === x && y.getBoundingClientRect().width); if (e) e.click(); return !!e; }, t);
// Sans liste de menu (Mitarbeiter) : les destinations se lisent dans la barre de ses onglets. `diagnose` est l'écran technique du master.
const rechte = arg("sichten") ? arg("sichten").split(",") : ansichtenVon(drole).filter((v) => !["logout", "diagnose"].includes(v));
const amTelefon = !rechte.length, sichten = amTelefon ? await p.evaluate(() => [...document.querySelectorAll('[data-anker^="ma-tab-"]')].map((e) => e.dataset.anker)) : rechte; let n = 0;
for (const v of sichten) {
  if (amTelefon) await p.evaluate((x) => document.querySelector(`[data-anker="${x}"]`)?.click(), v); else await s.geh("/" + v).catch(() => {}); await p.waitForTimeout(500); await s.ruhig(6000, 400); await lesen(v); n += 1;
  await p.evaluate(() => { document.querySelectorAll(":is(main,.macontent) details:not([open])").forEach((d) => { d.open = true; }); }); await lesen(v);
  const fertig = new Set(); for (const t of (await reiter()).slice(0, 24)) { if (fertig.has(t)) continue; fertig.add(t); if (!(await klick(t))) continue; await p.waitForTimeout(350); await s.ruhig(4000, 300); await lesen(`${v} › ${t.replace(/\s+/g, " ")}`);
    if (fertig.size <= 14) for (const u of (await reiter()).slice(0, 24)) { if (fertig.has(u)) continue; fertig.add(u); if (!(await klick(u))) continue; await p.waitForTimeout(300); await s.ruhig(3000, 300); await lesen(`${v} › ${t.replace(/\s+/g, " ")} › ${u.replace(/\s+/g, " ")}`); } }
  console.error(`${v} : ${gesehen.size}`);
}
if (arg("roh")) fs.writeFileSync(arg("roh"), JSON.stringify([...gesehen]));
let zahl = 0; for (const [art, re] of REGELN) for (const [t, wo] of gesehen) { const m = [...t.replace(DATEI, "").matchAll(re)].map((x) => x[0]).filter((w) => !NAMEN.has(w) && !RICHTIG.test(w)); if (m.length) { zahl += 1; console.log(`${art} · ${wo} · ${[...new Set(m)].join(", ")} · ${t.slice(0, 200)}`); } }
console.log(`${drole} ${breite} : ${n} écrans, ${gesehen.size} textes, ${zahl} trouvailles ; ${s.schreiben.length} écritures ; console ${s.konsole.length}`); for (const x of [...new Set(s.konsole)].slice(0, 8)) console.log("  console:", x);
await bank.zu(); process.exit(zahl ? 1 : 0);
