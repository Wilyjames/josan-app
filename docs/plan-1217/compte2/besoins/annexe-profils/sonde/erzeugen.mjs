// Génère : Profil des (A) dans les fiches de l'arbre wt, ANNEXE-PROFILS.md, preuves.json
import fs from "node:fs"; import cp from "node:child_process"; import path from "node:path";
const S = "/tmp/claude-0/s/611684603263/scratchpad"; const W = path.join(S, "wt");
const OUT = path.join(W, "docs/plan-1217/compte2/besoins/annexe-profils"); fs.mkdirSync(OUT, { recursive: true });
const { out, PROFILE } = JSON.parse(fs.readFileSync(path.join(S, "stage4.json"), "utf8"));
const zeile = (f, n) => fs.readFileSync(path.join(W, f), "utf8").split("\n")[n - 1];
const LABEL = { master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter", einsatzleiter: "Einsatzleitung", statistiker: "Statistiker", kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", verwaltung: "Verwaltung", lohn: "Lohnbuchhaltung", material: "Materialwirtschaft", lnb: "LN-Management", projektmanager: "Projektmanager", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", qm: "Qualitätsmanagement" };

const MA_A = ["bautagebuch:abgelehnt_entwurf_1121", "ma.psa_unterschrift_streng", "ma:anforderung_karte_bis_dokument_1121", "ma:heute_karte", "ma:meine_meldungen", "ma:nachreichen_unklar_1130", "ma:nav_grossziel", "ma:plan_pastille_n1_1121", "ma:profil_pw_hinweis_1119", "ma:refus_glocke_msgs_1121", "mae:fiche_mehrdeutig_streng", "notifications:ma_ziel_unterkunft_anker_1121", "team:machat_glocke_gelesen_1121", "ui:ma_ln_suivi_v2", "verwaltung:nachweis_eingang_glocke_1130", "ma:startpunkt_meldung", "perf:profil_merken_5min", "unterweisung:nur_eigene"];
const VIEW_A = { "ui:material_woche_verbrauch_1119": { view: "material", beleg: "src/legacy/App.jsx:5735", motiv: 'view==="material"&&<MaterialView' } };
const TEAM_A = ["tagesbericht:datenschutz_angaben", "zwilling:digzw_premium_1213"];
const KONTO_A = ["konto:name_leer_hinweis"];
// Herabgestuft nach Handprüfung (A der Sonde -> B), mit Grund
const HERAB = {
  "fahrgemeinschaft:geklaert_id_1123": "Garde darfSchreiben(\"fahrgemeinschaft\") nur auf derselben Zeile wie die Lesung — nicht bewiesen, dass sie die Wirkung der Clé schützt",
  "fuhrpark:fuehrerschein_nur_lesen": "Garde hatRecht(\"sonder.fuehrerschein_pflegen\") nur auf derselben Zeile — die Clé wirkt vermutlich gerade OHNE das Recht",
  "lexoffice:schluessel_app_1202": "Gegenprobe : lexofficeSchluesselAn auch in LeitstandBelege.jsx/LeitstandLexoffice.jsx (zweiter Weg)",
  "material:transfer_grau_mit_grund": "Gegenprobe : transferGrauAn auch anderswo in MaterialVerfolgung.jsx",
};
const AUSGESCHLOSSEN = {
  "antraege:ma_antrag_maid_1122": "gelesen in src/modules/abwesenheit/antragMaId.js (abwesen) — ausgeschlossen, nicht geöffnet",
  "fuhrpark:team_sicht": "einzige Garde-Zeile src/lib/roles.js:570 ist die Lohn-Logik (TL_LOHN_LESEN, loehneFiltern) — ausgeschlossen",
  "hotfix:lv_huelle_gemessen_1215": "einziges Ziel: Ansicht „projekte“ — Projekte, ausgeschlossen",
};

const GEGEN = Object.fromEntries(fs.readFileSync(path.join(S, "filtre.txt"), "utf8").split("\n").filter((l) => l.startsWith("B ")).map((l) => { const m = l.match(/^B\s+(\S+)\s+(GEN)?\s*(.*)$/); return [m[1], (m[2] ? "Lesung auch in planspiel.gen.js (Planspiel-Stadt, zweiter Host)" : "") + (m[3] ? (m[2] ? " ; " : "") + "Gegenprobe : Symbol der Kette auch in " + m[3].split(" ").slice(0, 3).join(", ") : "")]; }));
const trace = (k) => cp.spawnSync("node", ["sonde4.mjs", "wt"], { cwd: S, env: { ...process.env, TRACE: k }, encoding: "utf8" }).stderr.split("\n").filter((l) => l.startsWith("SYM ")).map((l) => l.split(" ")[2]);
const proofs = []; const A = []; const B = []; const C = []; const EX = [];
const bel = (fiche, key, klasse, beleg, motiv) => { proofs.push({ fiche, key, klasse, beleg, motiv }); return `\`${beleg}\``; };

for (const r of out) {
  if (r.status === "exclue") { EX.push(r); continue; }
  if (AUSGESCHLOSSEN[r.key]) { EX.push({ ...r, grund: AUSGESCHLOSSEN[r.key] }); continue; }
  const ep = r.endpunkte || [];
  if (MA_A.includes(r.key)) {
    const e = ep.find((x) => x.art === "ma"); const [f, n] = [e.beleg.slice(0, e.beleg.lastIndexOf(":")), +e.beleg.slice(e.beleg.lastIndexOf(":") + 1)];
    const l = zeile(f, n); const syms = trace(r.key); const motiv = syms.reverse().find((s) => new RegExp(`(?<![\\w$])${s}\\b`).test(l)) || (l.match(/tab==="\w+"/) || [""])[0];
    const tab = (l.match(/tab==="(\w+)"/) || [])[1];
    const b1 = bel(r.fiche, r.key, "A", "src/legacy/App.jsx:3292", 'screen==="ma"&&data&&<MA'); const b2 = bel(r.fiche, r.key, "A", "src/legacy/App.jsx:3275", 'viewAsMa&&data&&<MA'); const b3 = bel(r.fiche, r.key, "A", e.beleg, motiv);
    const text = `**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: ${b1} (\`screen==="ma"\`), ${b2} (\`viewAsMa\`), ${b3} (\`${motiv}\`).`;
    A.push({ ...r, text, garde: `MA-Shell (\`screen==="ma"\`)`, belege: [b1, b2, b3] }); continue;
  }
  if (TEAM_A.includes(r.key)) {
    const bs = [bel(r.fiche, r.key, "A", "src/legacy/App.jsx:6127", 'view==="tagesberichte_team"'), bel(r.fiche, r.key, "A", "src/legacy/App.jsx:4037", "istLeitung:istAdmin(sitzung.drole)"), bel(r.fiche, r.key, "A", "src/modules/tagesbericht/schalter.js:335", "istLeitung === true && !menu.includes(TEAM_ANSICHT)"), bel(r.fiche, r.key, "A", "src/lib/roles.js:833", 'rechtOderStandard("sonder.vollzugriff",drole,["master","chefin"])')];
    const text = `**Profil** : Geschäftsführung und Administrator (Recht „sonder.vollzugriff“) — Ansicht „tagesberichte_team“; Mitarbeiter sehen nichts. Beleg: ${bs[0]} (\`view==="tagesberichte_team"\`), ${bs[1]} (\`istLeitung:istAdmin\`), ${bs[2]}, ${bs[3]}.`;
    A.push({ ...r, text, garde: "istAdmin → `sonder.vollzugriff`", belege: bs }); continue;
  }
  if (KONTO_A.includes(r.key)) {
    const bs = [bel(r.fiche, r.key, "A", "src/legacy/App.jsx:6132", 'view==="konto"&&<KontoView'), bel(r.fiche, r.key, "A", "src/lib/roles.js:570", 'if (v === "konto" && DISPO_ALLOW[d].includes(v)) return true;')];
    const text = `**Profil** : jedes Büro-Profil — Ansicht „konto“ (Mein Konto), die die Rechte-Matrix keinem Profil nimmt; die Mitarbeiter-App ist nicht betroffen. Beleg: ${bs[0]} (\`view==="konto"\`), ${bs[1]} (\`v === "konto"\`).`;
    A.push({ ...r, text, garde: 'view==="konto"', belege: bs }); continue;
  }
  if (VIEW_A[r.key]) { const v = VIEW_A[r.key]; const p = Object.keys(PROFILE).filter((x) => PROFILE[x].views.includes(v.view));
    const bs = [bel(r.fiche, r.key, "A", v.beleg, v.motiv), bel(r.fiche, r.key, "A", "src/lib/roles.js:198", "export const DISPO_ALLOW={")];
    const text = `**Profil** : jedes Profil mit der Ansicht „${v.view}“ (Standard: ${p.map((x) => LABEL[x]).join(", ")}; die Rechte-Matrix kann sie öffnen oder schließen); die Mitarbeiter-App ist nicht betroffen. Beleg: ${bs[0]} (\`view==="${v.view}"\`), ${bs[1]} (\`DISPO_ALLOW\`).`;
    A.push({ ...r, text, garde: `view==="${v.view}"`, belege: bs }); continue; }
  const gut = ep.filter((e) => ["view", "garde", "ma"].includes(e.art));
  if ((r.status === "A" || r.status === "B") && gut.length) {
    const teile = []; const bs = [];
    for (const e of gut) {
      if (e.art === "view") { const p = Object.keys(PROFILE).filter((x) => PROFILE[x].views.includes(e.view)); teile.push(`Ansicht „${e.view}“${p.length ? ` (Standard: ${p.map((x) => LABEL[x]).join(", ")})` : ""}`); bs.push(bel(r.fiche, r.key, "B", e.beleg, e.motiv)); }
      else if (e.art === "ma") { teile.push("Mitarbeiter-App"); bs.push(bel(r.fiche, r.key, "B", "src/legacy/App.jsx:3292", 'screen==="ma"&&data&&<MA')); }
      else { teile.push(`Garde ${e.garde}(${e.wert.join(",")})`); bs.push(bel(r.fiche, r.key, "B", e.beleg, e.motiv)); }
    }
    const offen = ep.filter((e) => !["view", "garde", "ma", "kein_konsument", "oben_ohne_symbol"].includes(e.art));
    const grund = HERAB[r.key] || (GEGEN[r.key] ? "Sonde: ein Weg ; " + GEGEN[r.key] : null) || (offen.length ? `${gut.length} Weg(e) bewiesen, ${offen.length} offen (${[...new Set(offen.map((e) => e.art))].join(", ")})` : `${gut.length} Wege`);
    B.push({ ...r, vorschlag: `Vorschlag (teilweise): ${[...new Set(teile)].join(" · ")}`, grund, belege: [...new Set(bs)] }); continue;
  }
  C.push({ ...r, grund: r.grund || (ep.length ? `kein Weg bis zu einer Garde (${[...new Set(ep.map((e) => e.art))].join(", ")})` : "—") });
}

// --- 1. Profil dans les fiches (A)
for (const a of A) {
  const p = path.join(W, "docs/schalter", a.fiche); const t = fs.readFileSync(p, "utf8");
  if (/^\*\*Profil\*\* : /m.test(t)) throw new Error("Profil déjà là : " + a.fiche);
  const L = t.split("\n"); L.splice(1, 0, "", a.text); fs.writeFileSync(p, L.join("\n"));
}
// --- 2. preuves.json
fs.writeFileSync(path.join(OUT, "preuves.json"), JSON.stringify({ quelle: "sonde (scratch) — clé → lecture → symbole → consommateurs → view===/MA/garde ; vérifié par preuves-pruefen.mjs", preuves: proofs }, null, 1) + "\n");
// --- 3. tableau
const esc = (s) => String(s).replace(/\|/g, "\\|");
let md = "";
md += `## (A) prouvées — ${A.length} (ajoutées aux fiches par \`01-profils-A.patch\`)\n\n| # | Clé | Fiche | Garde | Profil proposé (tel qu'écrit dans la fiche) |\n|---|-----|-------|-------|------|\n`;
A.forEach((a, i) => { md += `| ${i + 1} | \`${a.key}\` | \`${a.fiche}\` | ${a.garde} | ${esc(a.text.replace(/^\*\*Profil\*\* : /, ""))} |\n`; });
md += `\n## (B) partielles — ${B.length} (rien d'écrit dans les fiches)\n\n| # | Clé | Fiche | Pourquoi B | Proposition | Preuves |\n|---|-----|-------|-----------|-------------|---------|\n`;
B.forEach((b, i) => { md += `| ${i + 1} | \`${b.key}\` | \`${b.fiche}\` | ${esc(b.grund)} | ${esc(b.vorschlag)} | ${b.belege.slice(0, 6).join(" ")}${b.belege.length > 6 ? ` (+${b.belege.length - 6} in preuves.json)` : ""} |\n`; });
md += `\n## (C) impossibles — ${C.length} (aucune proposition)\n\n| # | Clé | Fiche | Raison |\n|---|-----|-------|--------|\n`;
C.forEach((c, i) => { md += `| ${i + 1} | \`${c.key || "—"}\` | \`${c.fiche}\` | ${esc(c.grund)} |\n`; });
md += `\n## Exclues sans ouverture — ${EX.length}\n\nListe « Exclues » de FICHES-POSE-N, noms ou clés avec lohn/gehalt/projekt/abwesen, et 3 cas sortis après la sonde (raison donnée). Noms seuls.\n\n| # | Fiche | Raison |\n|---|-------|--------|\n`;
EX.forEach((e, i) => { md += `| ${i + 1} | \`${e.fiche}\` | ${esc(e.grund || "liste Exclues / nom ou clé paie-projets-absences")} |\n`; });
fs.writeFileSync(path.join(S, "tabellen.md"), md);
console.log({ A: A.length, B: B.length, C: C.length, EX: EX.length, proofs: proofs.length });
