// I75 (C2-PROFILS-B) : B -> A prouvées (sonde5 + contre-épreuve + relecture), Profil « Sichtbar für: … » ; B/C restantes classées par raison.
import fs from "node:fs"; import cp from "node:child_process"; import path from "node:path";
const S = "/tmp/claude-0/s/611684603263/scratchpad"; const W = path.join(S, "wt"); const R = "/home/user/josan-app";
const OUT = path.join(R, "docs/plan-1217/compte2/besoins/annexe-profils");
const { out, PROFILE } = JSON.parse(fs.readFileSync(path.join(S, "stage5.json"), "utf8"));
const gegen = JSON.parse(fs.readFileSync(path.join(S, "gegen5.json"), "utf8"));
const filtre = new Map(fs.readFileSync(path.join(S, "filtre5.txt"), "utf8").split("\n").filter(Boolean).map((l) => { const m = l.match(/^([AB]) (\S+) .*?\| ?(.*)$/); return [m[2], { k: m[1], rest: m[3] }]; }));
const I61 = new Set(fs.readFileSync(path.join(S, "i61.txt"), "utf8").split("\n").filter(Boolean));
const I61_A = [...I61].slice(0, 22);
const zeile = (f, n) => fs.readFileSync(path.join(R, f), "utf8").split("\n")[n - 1];
const LABEL = { master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter", einsatzleiter: "Einsatzleitung", statistiker: "Statistiker", kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", verwaltung: "Verwaltung", lohn: "Lohnbuchhaltung", material: "Materialwirtschaft", lnb: "LN-Management", projektmanager: "Projektmanager", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", qm: "Qualitätsmanagement" };
const VERBOT_PFAD = /abwesen|projekt|lohn|gehalt/i;
const trace = (k) => cp.spawnSync("node", ["sonde5.mjs", R], { cwd: S, env: { ...process.env, TRACE: k }, encoding: "utf8" }).stderr.split("\n").filter((l) => l.startsWith("SYM ")).map((l) => l.split(" ")[2]);
const proofs = []; const A = []; const B = []; const C = []; const EX = [];
const bel = (fiche, key, klasse, beleg, motiv) => { proofs.push({ fiche, key, klasse, beleg, motiv, lot: "I75" }); return `\`${beleg}\``; };
const GUTART = ["view", "garde", "ma", "dispo"];
const serverNur = (k) => { try { cp.execSync(`grep -rlqF -- '${k}' ${R}/supabase/migrations`); return true; } catch { return false; } };

for (const r of out) {
  if (r.status === "exclue") { EX.push(r); continue; }
  if (I61_A.includes(r.key)) continue;              // A d'I61 : déjà dans les fiches (patch 01)
  const I61_EX = { "antraege:ma_antrag_maid_1122": "I61 : gelesen in src/modules/abwesenheit/ (abwesen)", "fuhrpark:team_sicht": "I61 : Garde-Zeile roles.js:570 = Lohn-Logik", "hotfix:lv_huelle_gemessen_1215": "I61 : Ziel Ansicht „projekte“" };
  if (I61_EX[r.key]) { EX.push({ ...r, grund: I61_EX[r.key] }); continue; }
  if (["fahrgemeinschaft:geklaert_id_1123", "fuhrpark:fuehrerschein_nur_lesen"].includes(r.key)) { B.push({ ...r, kat: "Garde nur auf derselben Zeile", grund: "I61, Handprüfung: die Garde steht nur auf der Lesezeile — dass sie die Wirkung der Clé schützt, ist nicht bewiesen", belege: [] }); continue; }
  const ep = r.endpunkte || []; const f = filtre.get(r.key);
  const e = ep.find((x) => GUTART.includes(x.art));
  const pfadVerbot = (r.leser || []).some((l) => VERBOT_PFAD.test(l));
  if (r.status === "A" && f && f.k === "A") {
    if (e.art === "view" && e.view === "projekte") { EX.push({ ...r, grund: "einziges Ziel: Ansicht „projekte“ — Projekte, ausgeschlossen" }); continue; }
    if (pfadVerbot) { EX.push({ ...r, grund: "Lesung in einem Pfad mit abwesen/projekt — ausgeschlossen" }); continue; }
    if (e.art === "garde") { B.push({ ...r, kat: "Garde nur auf derselben Zeile", grund: `${e.garde}(${e.wert.join(",")}) auf der Lesezeile — Wirkung nicht bewiesen`, belege: [] }); continue; }
    const [bf, bn] = [e.beleg.slice(0, e.beleg.lastIndexOf(":")), +e.beleg.slice(e.beleg.lastIndexOf(":") + 1)];
    let text, garde, bs;
    if (e.art === "ma" || e.art === "dispo") {
      const l = zeile(bf, bn); const syms = trace(r.key).reverse(); const motiv = syms.find((s) => new RegExp(`(?<![\\w$])${s}\\b`).test(l));
      if (!motiv) { B.push({ ...r, kat: "Beleg ohne Symbol", grund: "Symbol der Kette auf der Endzeile nicht gefunden", belege: [] }); continue; }
      if (e.art === "ma") {
        bs = [bel(r.fiche, r.key, "A", "src/legacy/App.jsx:3292", 'screen==="ma"&&data&&<MA'), bel(r.fiche, r.key, "A", "src/legacy/App.jsx:3275", "viewAsMa&&data&&<MA"), bel(r.fiche, r.key, "A", e.beleg, motiv)];
        text = `**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: ${bs[0]} (\`screen==="ma"\`), ${bs[1]} (\`viewAsMa\`), ${bs[2]} (\`${motiv}\`).`;
        garde = 'MA-Shell (`screen==="ma"`)';
      } else {
        bs = [bel(r.fiche, r.key, "A", "src/legacy/App.jsx:3284", 'screen==="dispo"&&!viewAsMa&&data&&<Dispo'), bel(r.fiche, r.key, "A", e.beleg, motiv)];
        text = `**Profil** : Sichtbar für: Büro-Profile (Disposition) — keine Profil-Garde zwischen der Dispo-Hülle und der Lesung, unabhängig von der Ansicht; die Mitarbeiter-App ist nicht betroffen. Beleg: ${bs[0]} (\`screen==="dispo"\`), ${bs[1]} (\`${motiv}\`).`;
        garde = 'Dispo-Hülle (`screen==="dispo"`), keine Ansicht';
      }
    } else if (e.view === "tagesberichte_team") {
      bs = [bel(r.fiche, r.key, "A", "src/legacy/App.jsx:6127", 'view==="tagesberichte_team"'), bel(r.fiche, r.key, "A", "src/legacy/App.jsx:4037", "istLeitung:istAdmin(sitzung.drole)"), bel(r.fiche, r.key, "A", "src/modules/tagesbericht/schalter.js:335", "istLeitung === true && !menu.includes(TEAM_ANSICHT)"), bel(r.fiche, r.key, "A", "src/lib/roles.js:833", 'rechtOderStandard("sonder.vollzugriff",drole,["master","chefin"])')];
      text = `**Profil** : Sichtbar für: Geschäftsführung und Administrator (Recht „sonder.vollzugriff“) — Ansicht „tagesberichte_team“; Mitarbeiter sehen nichts. Beleg: ${bs[0]} (\`view==="tagesberichte_team"\`), ${bs[1]} (\`istLeitung:istAdmin\`), ${bs[2]}, ${bs[3]}.`;
      garde = "istAdmin → `sonder.vollzugriff`";
    } else {
      const p = Object.keys(PROFILE).filter((x) => PROFILE[x].views.includes(e.view));
      if (!p.length) { B.push({ ...r, kat: "Ansicht ohne Standard-Profil", grund: `Ansicht „${e.view}“ in keinem DISPO_ALLOW — wer sie öffnet, entscheidet eine andere Stelle`, belege: [bel(r.fiche, r.key, "B", e.beleg, e.motiv)] }); continue; }
      bs = [bel(r.fiche, r.key, "A", e.beleg, e.motiv), bel(r.fiche, r.key, "A", "src/lib/roles.js:198", "export const DISPO_ALLOW={")];
      const std = p.length === Object.keys(PROFILE).length ? "alle Büro-Profile" : p.map((x) => LABEL[x]).join(", ");
      text = `**Profil** : Sichtbar für: jedes Profil mit der Ansicht „${e.view}“ (Standard: ${std}; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: ${bs[0]} (\`view==="${e.view}"\`), ${bs[1]} (\`DISPO_ALLOW\`).`;
      garde = `view==="${e.view}"`;
    }
    A.push({ ...r, text, garde, belege: bs }); continue;
  }
  // ---- B / C restants : raison
  const gut = ep.filter((x) => GUTART.includes(x.art)); const dyn = ep.filter((x) => x.art === "garde_dyn");
  const arts = new Set(ep.map((x) => x.art));
  if (gut.length || dyn.length) {
    let kat, grund; const bs = [];
    for (const x of gut) { if (x.art === "view" || x.art === "garde") bs.push(bel(r.fiche, r.key, "B", x.beleg, x.motiv)); else if (x.art === "ma") bs.push(bel(r.fiche, r.key, "B", "src/legacy/App.jsx:3292", 'screen==="ma"&&data&&<MA')); else bs.push(bel(r.fiche, r.key, "B", "src/legacy/App.jsx:3284", 'screen==="dispo"&&!viewAsMa&&data&&<Dispo')); }
    const teile = [...new Set(gut.map((x) => x.art === "view" ? `Ansicht „${x.view}“` : x.art === "ma" ? "Mitarbeiter-App" : x.art === "dispo" ? "Dispo-Hülle" : `Garde ${x.garde}(${x.wert.join(",")})`))];
    if (dyn.length) { kat = "garde dynamique"; grund = `Bedingung mit Profil-Bezug auf dem Weg: \`${dyn[0].test.slice(0, 90).replace(/\|/g, "\\|")}\` (${dyn[0].beleg})`; }
    else if (f && f.k === "B") { kat = /GEN|planspiel/.test(f.rest) ? "zweiter Host (Planspiel-Stadt)" : "contre-épreuve : autre consommateur"; grund = f.rest.slice(0, 200); }
    else if (gut.length > 1 || arts.has("mehrere_views")) { kat = "plusieurs chemins"; grund = `${gut.length} Ziele: ${teile.join(" · ")}${arts.has("mehrere_views") ? " · Ansichtsliste" : ""}`; }
    else if (arts.has("zu_breit") || arts.has("app_wurzel")) { kat = "chemin trop large / racine App"; grund = [...arts].filter((a) => ["zu_breit", "app_wurzel"].includes(a)).join(", "); }
    else if (gut.length === 1 && gut[0].art === "garde") { kat = "Garde nur auf derselben Zeile"; grund = `${gut[0].garde}(${gut[0].wert.join(",")}) auf der Lesezeile — Wirkung nicht bewiesen`; }
    else { kat = "chemin non fermé"; grund = [...arts].join(", "); }
    B.push({ ...r, kat, grund, vorschlag: `Vorschlag (teilweise): ${teile.join(" · ") || "—"}`, belege: [...new Set(bs)] }); continue;
  }
  let kat, grund;
  if (!r.key) { kat = "pas de clé"; grund = r.grund || "keine Schlüssel"; }
  else if (!(r.leser || []).length) { kat = serverNur(r.key) ? "garde côté serveur seulement" : "clé lue nulle part (src)"; grund = r.grund || ""; }
  else if ([...arts].every((a) => ["kein_konsument", "komponente_nie_montiert", "oben_ohne_symbol"].includes(a))) { kat = "lecteur mort"; grund = `Lesung ohne Konsument bis zu einem Bildschirm (${[...arts].join(", ")})`; }
  else { kat = "chemin trop indirect"; grund = [...arts].join(", "); }
  C.push({ ...r, kat, grund });
}
// --- fiches
for (const a of A) { const p = path.join(W, "docs/schalter", a.fiche); const t = fs.readFileSync(p, "utf8");
  if (/^\*\*Profil\*\* : /m.test(t)) throw new Error("Profil déjà là : " + a.fiche);
  const L = t.split("\n"); L.splice(1, 0, "", a.text); fs.writeFileSync(p, L.join("\n")); }
// --- preuves.json : A d'I61 gardées, A d'I75 ajoutées, B remplacées par celles d'I75
const alt = JSON.parse(fs.readFileSync(path.join(OUT, "preuves.json"), "utf8"));
const neu = [...alt.preuves.filter((p) => p.klasse === "A").map((p) => ({ ...p, lot: p.lot || "I61" })), ...proofs];
fs.writeFileSync(path.join(OUT, "preuves.json"), JSON.stringify({ quelle: "sonde5 (sonde/) — clé → lecture → symbole → consommateurs → view===/MA/Dispo/garde, conditions AST ; contre-épreuve gegen5 ; vérifié par preuves-pruefen.mjs", preuves: neu }, null, 1) + "\n");
// --- tableaux
const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ");
const zaehl = (L) => { const h = {}; for (const x of L) h[x.kat] = (h[x.kat] || 0) + 1; return Object.entries(h).sort((a, b) => b[1] - a[1]); };
let md = `## (A) nouvelles — ${A.length} (ajoutées aux fiches par \`03-profils-B-vers-A.patch\`)\n\n| # | Clé | Fiche | Garde | Profil (tel qu'écrit) |\n|---|-----|-------|-------|------|\n`;
A.forEach((a, i) => { md += `| ${i + 1} | \`${a.key}\` | \`${a.fiche}\` | ${a.garde} | ${esc(a.text.replace(/^\*\*Profil\*\* : /, ""))} |\n`; });
md += `\n## (B) restantes — ${B.length}, par raison\n\n| Raison | Nombre |\n|--------|--------|\n${zaehl(B).map(([k, v]) => `| ${k} | ${v} |`).join("\n")}\n\n| # | Raison | Clé | Fiche | Détail | Proposition | Preuves |\n|---|--------|-----|-------|--------|-------------|---------|\n`;
B.sort((a, b) => a.kat.localeCompare(b.kat) || String(a.key).localeCompare(String(b.key))).forEach((b, i) => { md += `| ${i + 1} | ${b.kat} | \`${b.key}\` | \`${b.fiche}\` | ${esc(b.grund)} | ${esc(b.vorschlag || "—")} | ${(b.belege || []).slice(0, 4).join(" ")}${(b.belege || []).length > 4 ? ` (+${b.belege.length - 4})` : ""} |\n`; });
md += `\n## (C) — ${C.length}, par raison (aucune proposition)\n\n| Raison | Nombre |\n|--------|--------|\n${zaehl(C).map(([k, v]) => `| ${k} | ${v} |`).join("\n")}\n\n| # | Raison | Clé | Fiche | Détail |\n|---|--------|-----|-------|--------|\n`;
C.sort((a, b) => a.kat.localeCompare(b.kat) || String(a.key).localeCompare(String(b.key))).forEach((c, i) => { md += `| ${i + 1} | ${c.kat} | \`${c.key || "—"}\` | \`${c.fiche}\` | ${esc(c.grund)} |\n`; });
md += `\n## Exclues — ${EX.length} (222 par nom ou clé, comme en I61 ; ${EX.length - 222} sorties par chemin ou cible, raison donnée) — noms seuls\n\n| # | Fiche | Raison |\n|---|-------|--------|\n`;
EX.filter((e) => e.grund).forEach((e, i) => { md += `| ${i + 1} | \`${e.fiche}\` | ${esc(e.grund)} |\n`; });
fs.writeFileSync(path.join(S, "tabellen2.md"), md);
console.log({ A: A.length, B: B.length, C: C.length, EX: EX.length, Bkat: zaehl(B), Ckat: zaehl(C), proofs: proofs.length });
