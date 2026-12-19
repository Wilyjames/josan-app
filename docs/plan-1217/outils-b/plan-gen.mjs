import fs from "node:fs";
import { execFileSync } from "node:child_process";
const S = "/tmp/claude-0/s/686013793860/scratchpad", W = `${S}/wt-n4`;
const g = (...a) => execFileSync("git", ["-C", W, ...a], { encoding: "utf8" }).trim();
const HEAD = g("rev-parse", "--short=10", "HEAD");
const audit = fs.readFileSync(`${S}/audit-n.md`, "utf8");
const rej = fs.readFileSync(`${S}/audit-rejouer.md`, "utf8");
const mig = g("ls-tree", "--name-only", "HEAD", "supabase/migrations/").split("\n").map((p) => p.split("/").pop()).filter((n) => n > "20261218540100_~").sort();
const det = (m) => { const i = audit.indexOf(`### ${m}`); if (i < 0) return []; const j = audit.indexOf("\n### ", i + 4); return audit.slice(i, j < 0 ? undefined : j).split("\n").filter((l) => l.startsWith("- ")); };
const fnRej = (m) => (new RegExp("\\| `" + m.replace(/\./g, "\\.") + "` \\| (\\d+) \\| ([^|]+) \\|").exec(rej) || [])[0];
const L = [];
L.push("# POSE-N-PLAN — préparation de la pose n (lecture seule, rien en base)", "");
L.push(`Fenêtre B, 19.12.2026, sur ordre de COORD (08:34Z). Essai \`reprise/pose-1218-n-essai\` @ ${HEAD} ; prod \`43a3f1851e\` (les lots C et D n'ont pas de migration : l'arbre des migrations de la prod est celui de caa573cb95).`);
L.push("Aucune base touchée, aucune migration appliquée. Outils : `scripts/migrations-pose-n/audit.mjs` (lecture git) et `--rejouer` (PGlite en mémoire, chaîne entière, 1639 migrations), plus des contrôles `git ls-tree`.", "");
L.push("## ① Migrations de l'essai absentes de la prod (après 20261218540100), dans l'ordre de pose", "");
L.push("Base prod = l'arbre `supabase/migrations` de la prod caa573cb95, qui s'arrête à **20261218540100**, comme le dit COORD. Toutes ses migrations sont identiques à l'octet dans l'essai (blobs comparés).");
L.push("Attention : `supabase/baseline/manifest-produktion.json` est en retard. Il s'arrête à 20261218160000, donc l'audit compte 39 « nouvelles » ; les 14 premières (170000 → 540100) sont déjà dans la prod.", "");
L.push(`**${mig.length} migrations à poser** ; horodatages uniques et triés ; 0 nom contenant « lohn » (aucune migration de paie dans la pose, donc aucun contenu à masquer) ; inverse \`supabase/rollback/<M>_inverse.sql\` présent pour les ${mig.length}.`, "");
L.push("| # | Migration | Inverse | NACH | SANS_AUCH (g6) | ETAT-CIBLE (read_from) | tabellen_klassen | Rejeu PGlite (fonctions changées · défauts) |", "|---|---|---|---|---|---|---|---|");
mig.forEach((m, i) => {
  const d = det(m);
  const pick = (re) => d.filter((l) => re.test(l)).map((l) => l.replace(/^- /, "").replace(/\|/g, "/"));
  const sa = pick(/SANS_AUCH/).map((l) => l.replace(/^. SANS_AUCH : /, "")).join("<br>") || "— (ne redéfinit aucune fonction d'avant)";
  const etat = pick(/ETAT/).map((l) => l.replace(/^✓ ETAT : /, "✓ ")).join("<br>") || "— (ne lit pas read_from)";
  const kl = pick(/KLASSE/).map((l) => l.replace(/^✓ KLASSE : /, "✓ ")).join("<br>") || "— (aucune table neuve)";
  const nach = pick(/NACH/).map((l) => l.slice(0, 1)).join("") || "?";
  const r = fnRej(m); const rr = r ? r.split("|").slice(2, 4).map((x) => x.trim()).join(" · ") : "?";
  const inv = fs.existsSync(`${W}/supabase/rollback/${m.replace(/\.sql$/, "")}_inverse.sql`) ? "✓" : "✗";
  L.push(`| ${i + 1} | \`${m}\` | ${inv} | ${nach} | ${sa.startsWith("absente") ? "⚠ " + sa : sa} | ${etat} | ${kl} | ${rr} |`);
});
L.push("", "Contrôles globaux : audit 0 défaut, 0 à trancher ; rejeu PGlite : chaque inverse rend toutes les fonctions changées à leur état d'avant, et ne touche rien d'autre (0 défaut).");
L.push("Point réglé (décision 4) : **20261218595400_v2_signal_marken_serverzeit.sql** redéfinit `v2_signal_marken_vorwaerts()` (né en 170000) sans être dans SANS_AUCH. L'audit donne cela comme un indice, et c'est g6-inverse-gardes qui tranche. Le rejeu PGlite prouve que l'inverse rend le corps d'avant (0 défaut). À confirmer par g6 avant la pose, ou à ajouter à SANS_AUCH (propriétaire V2).", "");
// ② clés
const { rows, sansFiche } = JSON.parse(fs.readFileSync(`${S}/cles-table2.json`, "utf8"));
for (const r of rows) if (/^planspiel:innen_/.test(r.key) && !/projekte/.test(r.key) && /TRANCHER/.test(r.st)) r.st = "ALLUMER (COORD · PLANSPIEL intérieurs, innen_<domaine>)";
const RETIRE_0921 = ["concept:v2_ecran_choix_1219","concept:v2_inverse_1219","concept:v2_inverse_reel_1219","concept:v2_audit_reste_1219","concept:v2_ressourcen_1219","concept:v2_fristen_echt_1219","concept:v2_ziel_haus_1219","concept:v2_abwaegung_rang_1219","concept:v2_vergleich_1219","concept:v2_bestaetigung_verantwortlich_1219","concept:v2_pilot_1218","concept:v2_pilot_1219","concept:v2_pilot_p3_1219","concept:v2_pilot_profil_1219"];
const NIE_AN = ["dokumente:blob","kv.spiegel_fehler_alarm"];
const INTERDIT = /projekte|lohn|zwilling_suite|ergebnis|krise|vergleich_tranche|ecran_stadt|ecran_vergleich|ecran_modi|szenarien|steuerung|events_factures|fristen_fragil/i;
for (const r of rows) {
  if (RETIRE_0921.includes(r.key)) r.st = "RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z)";
  else if (r.key === "fix:v2_wochen_montag_1218") r.st = "RESTE AUS (hôte interdit R3/Steuerung, COORD 09:21Z ; Strategie 30/90 rendue dans Szenarien seulement)";
  else if (NIE_AN.includes(r.key)) r.st = "JAMAIS « an » (valeur de mode, COORD 09:16Z)";
  else if (r.key === "fix:ma_suche_ersatz_1218") r.st = "RESTE AUS (clé de repli, COORD 09:16Z)";
  else if (INTERDIT.test(r.key)) r.st = /projekte/i.test(r.key) ? "RESTE AUS (Projekte : le Chef)" : "RESTE AUS (COORD 08:38, interdit)";
  else if (/^RESTE AUS \(fiche\)/.test(r.st)) r.st = "RESTE AUS (fiche : Empfehlung aus)";
  else if (/^ALLUMER \(fiche/.test(r.st)) r.st = "ALLUMER (Chef, sous vérif CSS)";
  else if (/TRANCHER/.test(r.st)) r.st = "DOSSIER (fiche + Empfehlung à écrire, puis même règle)";
}
L.push("## Décisions de COORD (19.12, 08:38Z)", "");
L.push("1. Les 85 « Empfehlung an » sont à ALLUMER. Ordre du Chef : « toutes les clés allumées après vérification du CSS, sauf ce qui est interdit ». Condition pour chacune : sa ligne de vérification CSS/Chromium doit être **verte sur l'essai avant l'allumage**. Statut : « ALLUMER (Chef, sous vérif CSS) ».");
L.push("2. Les clés sans fiche ni décision passent chez **DOSSIER**, qui écrit la fiche et l'Empfehlung. Ensuite, même règle (vérif CSS verte, puis allumage).");
L.push("3. **Restent AUS** (interdit) : Projekte (dont `fix:projekte_kein_falsches_gruen_1219`, prod 43a3f1851e, le Chef l'allume), la paie, R3 (zwilling_suite, ergebnis*, krise_voll, vergleich_tranche, ecran_stadt, ecran_vergleich), ecran_modi, szenarien, steuerung, krise, events_factures, fristen_fragil, et les 2 « Empfehlung aus ». Cet interdit prime sur toute autre ligne de ce document, paquets compris.");
L.push("4. 20261218595400 et SANS_AUCH : **réglé** (COORD 08:51Z). V2 a prouvé qu'elle n'a pas besoin de SANS_AUCH : g6 10/10 en UTC et en Berlin sur l'essai 7f29601cca, et `v2_signal_marken_vorwaerts()` est née hors de la liste des 34.");
L.push("6. (COORD 09:16Z) `dokumente:blob` reste « nachzug » et `kv.spiegel_fehler_alarm` reste « ein » : ce sont des valeurs de MODE ; poser « an » les éteindrait. `fix:ma_suche_ersatz_1218` reste AUS (clé de repli : n'allumer que si la palette casse).");
L.push("7. (COORD 09:21Z, revue SELBST) **Retirées d'ALLUMER, restent AUS** (« hôte interdit R3/Steuerung ») : " + RETIRE_0921.map((k) => "`" + k + "`").join(", ") + ". Les clés pilot* sont dans l'écran Zwilling-Steuerung, et « steuerung » est interdit ; bestaetigung_verantwortlich a pour hôte Krise/Szenarien.");
L.push("8. `fix:v2_wochen_montag_1218` (à trancher par l'hôte) : **RETIRÉE**. Constat dans le code (essai 3bacf4b2ad) : « Strategie 30/90 » = `StrategieEcht` (`src/modules/v2/ansicht/zwilling/V2Zwilling.jsx` l.176), ancre `v2.szenarien.strategie`, montée seulement par la question « strategie » de `SzenarienInhalt` (l.259, l.277-301, sous `v2SzenarienAn`). L'hôte `concept:v2_zwilling_echt_1218` ne la rend nulle part hors Szenarien ; `wochenMontagFixAn` n'est lu que par `zwilling/echt.js` (l.106), qui calcule cette stratégie.");
L.push("9. `planspiel:baustellen_1218` : « an » (titre de projet en lecture seule, pour les profils qui lisent déjà les projets, aucune clé projekte_*), **après** la correction de forme de PLANSPIEL-3 (642a3deca1).");
L.push("10. **Script d'allumage** : il exclut explicitement `dokumente:blob`, `kv.spiegel_fehler_alarm` et `fix:ma_suche_ersatz_1218`, et pose toujours la chaîne `\"an\"` (jamais true, ni 1, ni \"AN\").");
L.push("11. **Fiches** : chaque clé ALLUMER sans ligne « Empfehlung » reçoit « Empfehlung: an (COORD, 19.12, paquet allumage) ». SELBST écrit ses 9 (9c87a97b49, posé) ; B écrit les autres (voir la liste en fin de document).");
L.push("5. `supabase/baseline/manifest-produktion.json` en retard : à régénérer **par son script, au moment de la pose**, pas avant.", "");
L.push("## ② CLES-APRES-POSE-N consolidé", "");
L.push("Ordre : staging → prod → smoke ; valeur = la chaîne \"an\". **Projekte reste AUS** (le Chef l'allume) : `concept:v2_projekte_deckel_1219`, `planspiel:innen_projekte_1218`, et toute clé « projekte ».");
L.push("Les décisions de COORD (CLES-APRES-POSE-N.md, lu sur le bus @ " + g("rev-parse", "--short=10", "origin/reprise/plan-1217") + ") priment. La colonne « fiche » donne l'**Empfehlung** de la fiche `docs/schalter/*.md` de l'essai. Les clés déjà \"an\" en prod (CLES-AN-PROD.txt, 08:07Z) sont exclues.", "");
L.push("### Paquets imposés par COORD (inchangés, dans l'ordre)", "");
const cap = fs.readFileSync(`${S}/bus/CLES-APRES-POSE-N.md`, "utf8").split("\n").slice(4);
L.push(...cap.map((l) => l.replace(/^## /, "#### ")), "");
L.push("### Ajouts depuis la rédaction de CLES-APRES-POSE-N (lots posés sur l'essai après 08:05Z)", "");
const ajouts = [
  ["fix:v2_fahrer_echt_1219", "R09 (RACCORD, fae50f4bb0)", "—", "aucun écran neuf ; banc fahrer-echt-r09 9/9"],
  ["concept:v2_prognose_echt_1219", "I166b (RACCORD, 69f71ea64d)", "—", "hôte dans l'écran Zeit (V2ZeitBand) : banc prognose-host-1219 20/20 ; vérification visuelle : voir la fiche"],
  ["fix:v2_ueberwachung_datum_1219", "I163d (RACCORD, 56c0ca6bb7)", "—", "banc ueberwachung-datum.chromium 4/4 (sha AUS dans la fiche)"],
  ["fix:planspiel_einstellen_erhalten_1219", "ROUGES 18936d092c", "—", "app-pruefen 1440, ohneBlock = 0 (déjà dans CLES-APRES-POSE-N)"],
];
L.push("| clé | lot | à allumer avec | vérification |", "|---|---|---|---|", ...ajouts.map((a) => `| \`${a[0]}\` | ${a[1]} | ${a[2]} | ${a[3]} |`), "");
L.push("La clé du hotfix UUID (`fix:v2_namen_verdikt_1219`) existe déjà ; son état en prod reste celui que COORD a fixé.", "");
L.push(`### Table complète : ${rows.length} clés avec une fiche neuve ou modifiée dans l'essai et AUS en prod`, "");
const cnt = {}; rows.forEach((r) => { const k = r.st.split(" (")[0]; cnt[k] = (cnt[k] || 0) + 1; });
L.push("Décompte : " + Object.entries(cnt).map(([k, v]) => `${k} ${v}`).join(" · ") + ".");
L.push("Statuts : « ALLUMER (COORD · paquet) » = paquet de COORD ; « ALLUMER (Chef, sous vérif CSS) » = Empfehlung an de la fiche, à allumer une fois sa vérification verte sur l'essai ; « DOSSIER » = fiche à écrire ; « RESTE AUS » = interdit (décision 3). La colonne « bus » dit où la clé est citée.", "");
L.push("| statut | clé | fiche | à allumer avec | vérification CSS / Chromium (ligne de la fiche) | bus |", "|---|---|---|---|---|---|");
for (const r of rows) L.push(`| ${r.st} | \`${r.key}\` | ${r.f}${r.emp !== "—" ? ` (Empfehlung ${r.emp.slice(0, 12)})` : ""} | ${r.mit ? r.mit.split(" ").map((k) => `\`${k}\``).join(" ") : "—"} | ${(r.cssL || "—").replace(/`/g, "")} | ${r.bh || "—"} |`);
L.push("", `### Clés citées par COORD sans fiche neuve dans l'essai (${sansFiche.length})`, "");
for (const s of sansFiche) L.push(`- \`${s.k}\` (${s.sec}) — ${s.deja ? "déjà \"an\"" : s.aus ? "reste AUS" : "voir paquet"}`);
L.push("", "Méthode (②) : fiches = `git diff --name-status caa573cb95 HEAD -- docs/schalter` (fiches « lohn » exclues par le nom) ; clé = le jeton dont le nom de fichier est le slug ; « à allumer avec » = clés citées sur une ligne « avec / ENSEMBLE / zusammen mit » de la fiche ; vérification = première ligne de la fiche qui cite Chromium, CSS ou une largeur. Extraction mécanique : la décision reste à COORD.");
fs.writeFileSync(process.argv[2], L.join("\n") + "\n");
console.log(L.length, "lignes");
