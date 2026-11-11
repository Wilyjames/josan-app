#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · LOHN / BÜRO · axe L — LE TABLEAU écran × mesures, tiré des relevés JSON.
//  Lit docs/PROFILS-1111/mesures/lohn-l-*.json et écrit le tableau en Markdown sur la sortie
//  standard (à coller / comparer dans docs/PROFILS-1111/lohn-l.md à chaque train).
//    node scripts/profils-1111/lohn-l-tableau.mjs [--dir docs/PROFILS-1111/mesures] [--avant <dossier d'un relevé précédent>]
//  Avec --avant : une colonne « avant → après » pour le temps (ms) de chaque ligne.
// ============================================================
import fs from "node:fs";
import path from "node:path";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIR = path.resolve(arg("dir", "docs/PROFILS-1111/mesures"));
const AVANT = arg("avant") ? path.resolve(arg("avant")) : null;
const lire = (d, f) => { try { return JSON.parse(fs.readFileSync(path.join(d, f), "utf8")); } catch { return null; } };
const v = (x) => (x == null ? "–" : String(x));
const ms = (jetzt, vor) => (vor != null && jetzt != null && vor !== jetzt ? `${vor} → ${jetzt}` : v(jetzt));
const NOM = { lage: "Assistenz (Lage)", assistent: "Josan-Assistent", monat: "Controlling (Statistik)", plan: "Disposition", quartal: "Wochen-Übersicht", bilanz: "Wochenbilanz", postfach: "Baustellen-Postfach", datencenter: "Datencenter",
  fuel: "Kraftstoff", showroom: "Kommunikation", unbest: "Bestätigungen", durchfuehrung: "Durchführung", antr: "Anträge", abwesenheiten: "Abwesenheiten", todos: "Meine Aufgaben", urlaubverw: "Personal · Urlaub",
  lohnauto: "Lohn (automatisch)", lohn: "Lohnabrechnungen", lohnmonat: "Lohn-Monat", loehne: "Stundenlöhne", abweichungen: "Qualitätsmanagement", dokumentation: "Protokoll & Archiv", konto: "Mein Konto",
  unterkunft: "Unterkunft", fzversicherung: "Fuhrpark", fzkosten: "Kfz-Kosten", dokumente: "Personal · Dokumente", schulungen: "Schulungen", bestaetigungen: "Bestätigungen (Büro)", kosten: "Kosten", psakleidung: "PSA & Kleidung",
  medizinisch: "Medizin. Unterlagen", stamm: "Stammdaten (Verwaltung & System)" };

for (const rolle of ["lohn", "verwaltung"]) {
  const j = lire(DIR, `lohn-l-ecrans-${rolle}.json`); if (!j) continue;
  const a = AVANT ? lire(AVANT, `lohn-l-ecrans-${rolle}.json`) : null;
  console.log(`\n### Écrans — rôle \`${rolle}\` (tête ${j.tete}, ${j.passages} passages, ligne ${j.ligne.rtt_ms} ms / ${j.ligne.debit_octets_s / 1e6} Mo/s)\n`);
  console.log("| taille | masque de connexion ms (pire) | chunks du masque (Ko brut / gz) | connexion → menu ms (pire) | → calme ms | requêtes | doublons | Ko gz (brut) | chunks après connexion (Ko brut / gz) | commits | tâches longues n / max ms |");
  console.log("|---|---|---|---|---|---|---|---|---|---|---|");
  for (const [g, e] of Object.entries(j.geraete)) { const c = e.connexion; const ca = a && a.geraete[g] ? a.geraete[g].connexion : {};
    console.log(`| ${g} | ${ms(e.masque.ms, a && a.geraete[g] ? a.geraete[g].masque.ms : null)} (${v(e.masque.ms_pire)}) | ${e.masque.chunks} (${e.masque.kb_roh} / ${e.masque.kb_gz}) | ${ms(c.ms, ca.ms)} (${v(c.ms_pire)}) | ${v(c.ruhig)} | ${v(c.req)} | ${v(c.doppelt)} | ${v(c.req_kb)} (${v(c.req_kb_roh)}) | ${v(c.chunks)} (${v(c.chunks_kb_roh)} / ${v(c.chunks_kb_gz)}) | ${v(c.commits)} | ${v(c.lt_n)} / ${v(c.lt_max_pire)} |`); }
  for (const [g, e] of Object.entries(j.geraete)) {
    console.log(`\n**${rolle} · ${g}${g === "390" ? " (CPU ×4)" : ""}**\n`);
    console.log("| écran | froid ms (pire) | → calme | req | doublons | cascade | Ko gz | chunks n (Ko brut / gz) | commits | script ms | TL n / max | chaud ms (pire) | req | commits |");
    console.log("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|");
    for (const [w, k] of Object.entries(e.froid)) { const c = e.chaud[w] || {}; const ka = a && a.geraete[g] && a.geraete[g].froid[w] ? a.geraete[g].froid[w] : {};
      if (k.fehlt) { console.log(`| ${NOM[w] || w} | absent |`); continue; }
      console.log(`| ${NOM[w] || w} | ${ms(k.ms, ka.ms)} (${v(k.ms_pire)}) | ${v(k.ruhig)} | ${v(k.req)} | ${v(k.doppelt)} | ${v(k.kaskade)} | ${v(k.req_kb)} | ${v(k.chunks)} (${v(k.chunks_kb_roh)} / ${v(k.chunks_kb_gz)}) | ${v(k.commits)} | ${v(k.script_ms)} | ${v(k.lt_n)} / ${v(k.lt_max_pire)} | ${v(c.ms)} (${v(c.ms_pire)}) | ${v(c.req)} | ${v(c.commits)} |`); }
  }
}
{ const j = lire(DIR, "lohn-l-lohn.json"); const a = AVANT ? lire(AVANT, "lohn-l-lohn.json") : null;
  if (j) { console.log(`\n### L'écran Lohn geste par geste (tête ${j.tete}, ${j.passages} passages, monde : ${JSON.stringify(j.monde)})\n`);
    for (const [g, e] of Object.entries(j.geraete)) {
      console.log(`\n**lohn · ${g}${g === "390" ? " (CPU ×4)" : ""}** — tableau de paie : ${JSON.stringify(e.tableau)} · pdf.worker : ${(e.pdf_worker_charge || []).join(", ") || "jamais chargé"}\n`);
      console.log("| geste | ms (pire) | → calme | req | doublons | cascade | chunks n (Ko brut / gz) | commits | script ms | TL n / max | fichier ms (pire) |");
      console.log("|---|---|---|---|---|---|---|---|---|---|---|");
      for (const [n, k] of Object.entries(e.gestes)) { const ka = a && a.geraete[g] && a.geraete[g].gestes[n] ? a.geraete[g].gestes[n] : {};
        if (k.fehlt) { console.log(`| ${n} | geste absent de l'écran |`); continue; }
        console.log(`| ${n} | ${ms(k.ms, ka.ms)} (${v(k.ms_pire)}) | ${v(k.ruhig)} | ${v(k.req)} | ${v(k.doppelt)} | ${v(k.kaskade)} | ${v(k.chunks)} (${v(k.chunks_kb_roh)} / ${v(k.chunks_kb_gz)}) | ${k.commits_par_frappe != null ? k.commits_par_frappe + " par frappe (pire " + k.commits_par_frappe_pire + ")" : v(k.commits)} | ${k.script_ms_par_frappe != null ? k.script_ms_par_frappe + " par frappe (pire " + k.script_ms_par_frappe_pire + ")" : v(k.script_ms)} | ${v(k.lt_n)} / ${v(k.lt_max_pire)} | ${"fichier_ms" in k ? v(k.fichier_ms) + " (" + v(k.fichier_ms_pire) + ")" : ""} |`); } } } }
{ const j = lire(DIR, "lohn-l-serveur.json");
  if (j) for (const [rolle, r] of Object.entries(j.rollen)) { console.log(`\n### Serveur derrière les écrans — rôle \`${rolle}\` : ${r.lectures_distinctes} lectures distinctes, ${r.somme_exec_ms} ms d'exécution au total (PGlite)\n`);
    console.log("| lecture | ms (pire) | lignes | Ko brut (gz) | écrans | sans index | tri sans index | select * | limit |");
    console.log("|---|---|---|---|---|---|---|---|---|");
    for (const z of r.zeilen.filter((x) => x.exec_ms != null).slice(0, 30)) console.log(`| \`${z.m} ${z.k.slice(0, 80)}\` | ${v(z.exec_ms)} (${v(z.exec_ms_pire)}) | ${v(z.lignes)} | ${v(z.ko_brut)} (${v(z.ko_gz)}) | ${v(z.n_ecrans)} | ${(z.sans_index || []).join(", ") || "–"} | ${z.tri_sans_index ? "oui" : "–"} | ${z.select_etoile ? "oui" : "–"} | ${v(z.limit)} |`); } }
