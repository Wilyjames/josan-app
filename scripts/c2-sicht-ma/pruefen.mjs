#!/usr/bin/env node
// C2-SICHT-MA (compte 2, lot interne I26) — inventaire de la VUE MITARBEITER, sans jamais ouvrir un fichier de paie.
//
// Pour une branche (`--ref`, défaut HEAD) comparée à une base (`--base`), l'outil :
//   ① liste les fichiers de src/ ajoutés ou modifiés (git diff --name-only <base>...<ref>), hors bancs et hors paie ;
//   ② calcule ce qu'un compte Mitarbeiter peut ATTEINDRE : fermeture des imports (statiques et dynamiques) depuis les
//      écrans de l'app Mitarbeiter (MA_WURZELN). App.jsx n'est jamais traversé (il monte tout, pour tous les profils) ;
//   ③ pour chaque fichier audité, relève les GARDES de profil (liste PROFILE sans « mitarbeiter », NICHT_BUERO,
//      refus `role === "mitarbeiter"`, `selbst`, `nurLesen`, sichtbarFuer, darf…Sehen, darfInnen), les RPC appelées
//      (`rpc("…")`) et les CHAMPS SENSIBLES lus (motif d'absence, ville, montant de paie) ;
//   ④ classe : « MA-erreichbar » (atteint par l'app MA), « gardé » (garde de profil présente), « lecteur selbst »
//      (accepte un compte MA par l'option `selbst` : contrat à prouver par banc), « hors MA ».
//
// Le fichier de paie est reconnu par son CHEMIN seulement (même liste que scripts/c2-paie/graphe.mjs et que le
// banc keine-paie) : il n'est jamais lu, et ses imports ne sont jamais suivis.
//
// Usage :
//   node scripts/c2-sicht-ma/pruefen.mjs --ref origin/reprise/pose-1218-m --base origin/reprise/pose-1217-l
//   node scripts/c2-sicht-ma/pruefen.mjs --ref origin/reprise/c2-integration-1219 --base origin/reprise/pose-1218-m
//   options : --json (sortie JSON), --check (code 1 si un fichier MA-erreichbar lit un champ sensible sans être
//             listé dans GEPRUEFT avec la raison du contrôle).
import { execFileSync } from "node:child_process";
import { posix } from "node:path";

// ── Paie : par CHEMIN seulement (identique à scripts/c2-paie/graphe.mjs) ─────────────────────────────────────────
export const PAIE_BANC = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$/;
const PAIE_PROMPT = [/(^|\/)lohn[^/]*$/, /^src\/lib\/lohn/, /^src\/modules\/lohn\//, /(^|\/)AbwesenheitenView\.jsx$/,
  /^src\/lib\/woche\.js$/, /(^|\/)vertretungQuelle\.js$/, /(^|\/)lohnPruefung\.js$/, /(^|\/)maLohnSicht\.js$/ /* I154j */];
// I173 (même règle que graphe.mjs @ 32300e1ecc, I160k) : insensible à la casse (LohnAusgleichHinweis.jsx…) + maLohnSicht.js
const PAIE_I = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$|lohnPruefung\.js$|maLohnSicht\.js$|\/docs\/schalter\/lohn-/i;
export const estPaie = (rel) => PAIE_BANC.test(`/${rel}`) || PAIE_PROMPT.some((r) => r.test(rel)) || PAIE_I.test(`/${rel}`) || /(^|\/)lohn/i.test(rel);

// ── Les écrans de l'app Mitarbeiter (points d'entrée du profil « mitarbeiter ») ──────────────────────────────────
export const MA_WURZELN = Object.freeze([
  "src/ma/MaSchlank.jsx",                              // la coque MA (MA_REITER : heute, plan, stunden, chat, tank, material)
  "src/modules/ma-design/MaHeute.jsx",                 // Heute (MaHeuteTor) : terrain V2, Mein Zwilling, Dein Stand, MaOptionen
  "src/modules/smart/components/LageMitarbeiter.jsx",  // repli « ma.heute=alt »
  "src/modules/ma/MaPlan.jsx",                         // Plan
  "src/modules/maTeamB1/TeamMaB1.jsx",                 // Team
  "src/modules/chat/components/MaChatSchichten.jsx",   // fils de Schicht
]);
// App.jsx monte tout pour tous : jamais traversé. planspielFassung/vorbereiten/anstoss.js (24.12) : appelé par la coque commune, il s'arrête avant tout chargement
// quand le compte n'a pas de profil du bureau (banc vorbereiten.test.js, « ein Mitarbeiter ») ; ses imports, tous à la demande, ne sont donc jamais ceux d'un Mitarbeiter.
const NIE_DURCH = /(^|\/)(legacy\/App\.jsx|planspielFassung\/vorbereiten\/anstoss\.js)$/;

// Un chargement à la demande derrière une porte de rôle DANS LE MÊME FICHIER : nommé mot pour mot (ce fichier-là, ce texte-là ; un autre
// importeur de la même cible reste atteint). Le banc c2-sicht-ma-tete compte chacun et prouve qu'un Mitarbeiter n'y passe pas.
export const HINTER_TUER = Object.freeze({
  // 24.12 (T3) : « Ersatzplan » après une absence ou une panne ; sofortTor.js ne charge la feuille qu'avec le droit sur le Wochenplan
  "src/modules/zwillingNacht/sofortTor.js": [['import("./sofortZeigen.jsx")', 2], ['import("./rechnen.js")', 1]],   // zweimal : zeigen, und ausfallVorbei (die Karte geht zu, team:wily_alles_1226) ; beide erst nach darf()
  // 25.12 : la maison quittée (hausSofortVor) passe par la même porte ; elle lit d'abord l'état du plan
  // 25.12 (SMART-2) : le dossier sous les boutons se calcule avec le plan entier ; dossierTor.js ne le charge jamais pour un Mitarbeiter
  "src/components/loesen/dossierTor.js": [['import("../../modules/zwillingFolgen/dossierRechnen.js")', 1]],
  // 25.12 (LOTS-RESTES) : la preuve après l'appui relit une maison entière du bureau ; hausHolen refuse un Mitarbeiter avant de charger quoi que ce soit
  "src/lib/zwilling/loesen/beweis-hausTor.js": [['import("../../../modules/planspiel1215/host/innen.js")', 1], ['import("../../../modules/planspiel1215/host/innenQuellenJe.js")', 1], ['import("../../../modules/planspiel1215/host/innenW2Modell1222.js")', 1], ['import("../../../modules/planspiel1215/host/serverSicht1223.js")', 1], ['import("../../../modules/planspiel1215/lesen/innen/kw.js")', 1], ['import("../../../modules/planspielFassung/direkt/schalterDirekt.js")', 1]],
  "src/modules/planspielFassung/josan/kopf.js": [["import('./antwort.js')", 4], ["import('./lesung.js')", 1], ["import('./rechenwerk.js')", 1], ["import('./liegt.js')", 5], ["import('../stadtSprechen/antwort.js')", 2], ["import('../stadtSprechen/genehmigen.js')", 1], ["import('./offen1226.js')", 1], ["import('./warum1224.js')", 1], ["import('../../assistent/handelnErsatz.js')", 1], ["import('../../einsatzsteuerung/besterPlan/josan.js')", 2]],   // 24.12 (fe5bede39d8) : « beste Plan » (question et geste « Übernehmen »), à qui écrit au plan seulement
  // 24.12 (15ee740e5e7, S5) : « Josan macht es » lit les Stammdaten et les Anfragen seulement pour qui tatVon() rend un geste ; Mitarbeiter : toujours null, prouvé plus bas
  "src/modules/smart/josanTat.js": [['import("../planspiel1215/host/innen.js")', 1], ['import("../anforderungen/anforderungen.js")', 1]],
  // 24.12 (5a57d9559c5, planspiel:vorbereiten_1224, AUS) : prépare la ville au repos ; un compte qui n'est pas dans PLANSPIEL_PROFILE s'arrête après schalter.js, prouvé plus bas
  "src/modules/planspielFassung/vorbereiten/anstoss.js": [['import("../../zwillingNeu/kern/anschluss.js")', 1], ['import("../../zwillingNeu/kern/faelle.js")', 1], ['import("../../tagesbericht/schalter.js")', 1], ['import("../../tagesbericht/index.js")', 1], ['import("./leitwerk.js")', 1], ['import("../../zwillingNeu/steuerung/schalter.js")', 1], ['import("../../zwillingRegler/etape7/stand.js")', 1], ['import("../../zwillingNeu/steuerung/lesen.js")', 1], ['import("./gemerkt.js")', 1], ['import("../../zwillingNeu/steuerung/Eingang.jsx")', 1], ['import("../../planspiel1215/host/fassungRecht1223.js")', 1], ['import("../../planspiel1215/host/schalter.js")', 2], ['import("../direkt/arbeiter/teileVorab.js")', 1], ['import("../../../supabase.js")', 1], ['import("./stadtDateien.js")', 1], ['import("./stadt.js")', 1]],
  // 25.12 : « Was hast du gelernt? » demande la ville seulement à qui l'ouvre (stadtZeigen)
  "src/lib/gedaechtnisEins1224/stadtTor.js": [['import("../../modules/planspielFassung/josan/lesung.js")', 1]],
  // 25.12 : la main du bureau dans le plan ; ses oreilles (un écran chacune) ne se montent que pour un profil qui lit la page de la ville (handFensterMelden)
  "src/modules/planspiel1215/host/plan1222/hand/fenster.js": [['import("../../../../planspielFassung/geste/GesteEmpfang.jsx")', 1], ['import("../../../../planspielFassung/regeln/EinstellenEmpfang.jsx")', 1], ['import("../../../../planspielFassung/stopp/StoppEmpfang.jsx")', 1], ['import("../../../../planspielFassung/antwort/AntwortEmpfang.jsx")', 1], ['import("../../../../planspielFassung/projekt/ProjektEmpfang.jsx")', 1], ['import("../../../../planspielFassung/fahrt/FahrtEmpfang.jsx")', 1], ['import("../../../../planspielFassung/vorlieben/VorliebenEmpfang.jsx")', 1], ['import("../../../../planspielFassung/loesen/LoesenEmpfang.jsx")', 1], ['import("../../../../planspielFassung/team/TeamEmpfang.jsx")', 1], ['import("../../../../zielPlan1224/stadt/DreiPlaeneEmpfang.jsx")', 1]],
  // 24.12 (JUMEAU-2) : « Schon getan » lit les marques des signaux (droit « plan ») ; jamais pour le profil mitarbeiter
  "src/modules/signale1216/anbindung.js": [['import("../v2/anschluss/SignalMarken.jsx")', 1]],
  // 25.12 (FONCTIONS-1, zwilling:angekuendigt_1225) : « Angekündigt » dans la cloche ; NotificationBell.jsx ne la monte que pour un compte du bureau (who.art === "dispo"), prouvé dans inventar.test.mjs
  "src/modules/notifications/components/GlockeAngekuendigt.jsx": [['import("../../zwillingNeu/mein/Angekuendigt1225.jsx")', 1]],
});

// ── Motifs relevés ───────────────────────────────────────────────────────────────────────────────────────────────
export const GARDEN = Object.freeze({
  profilListe: /\bPROFILE\s*=\s*Object\.freeze\(\[|BUERO_PROFILE|\bBUERO\b\s*=/,
  nichtBuero: /NICHT_BUERO|!==?\s*["']mitarbeiter["']|["']mitarbeiter["']\s*!==?/,
  refusMa: /===?\s*["']mitarbeiter["']\s*\)?\s*(\?|&&|\|\|)?\s*(return|null|verweigert)|role\s*===?\s*["']mitarbeiter["']/,
  selbst: /\bselbst\b\s*[=:,})]/,
  nurLesen: /\bnurLesen\b/,
  sichtbarFuer: /\bsichtbarFuer\w*\s*\(|\bv2SichtbarFuer\s*\(|\bsichtFuer\s*\(/,
  darfSehen: /\bdarf\w*Sehen\s*\(|\bdarfInnen\s*\(/,
});
export const SENSIBEL = Object.freeze({
  motif: /\.(grund|motiv|abwesenheitsgrund|krankGrund)\b|["'](grund|motiv)["']\s*:/,
  ville: /\.(wohnort|stadt|plz|anschrift|strasse)\b/,
  montant: /\.(stundenlohn|lohnsatz|brutto|netto|betragLohn|auszahlung)\b/,
});
const RPC = /\brpc\(\s*["']([a-z0-9_]+)["']/g;

/** Les fichiers déjà contrôlés à la main (par banc) : fichier → raison. `--check` ne les signale pas. */
export const GEPRUEFT = Object.freeze({
  // pose m (contrôlés le 19.12 par C2-SICHT-MA, lecture ligne à ligne) : « grund » y est un code technique, pas un motif d'absence
  "src/data/repositories/planung.js": "grund = code de rejeu (netz, nicht_planbar) de la file d'écriture du compte lui-même",
  "src/lib/vernetzung/pontDomaenen/projekte.js": "grund = « gewählt » d'un choix de projet (Büro), aucun motif d'absence",
  "src/lib/vorschauAblauf.js": "grund = raison d'un pas d'Ablauf de la Vorschau du MA lui-même (beifahrerMitarbeiter)",
  "src/modules/durchfuehrung/logic.js": "sakraGrund : écran Sakra/Präsenz (Teamleiter), pas l'app MA ; préexistant, ligne inchangée par la pose m",
  "src/modules/ma-design/MaHeute.jsx": "a.grund = « geaendert » d'un Aushang (Anschläge), aucun motif d'absence",
  "src/modules/unterkunft/repository.js": "grund d'une Belegung / erreur d'écriture, écran Unterkunft (Büro) ; aucune ligne lue par l'app MA",
  "src/modules/v2/anschluss/echt.js": "grund = « nicht geprüft » d'une source (Vertretungsplan nicht gelesen), aucun motif",
  "src/modules/v2/anschluss/sicht.js": "grund d'une variante (textFuer, ohneGeld), Büro ; aucun motif d'absence",
  // pose n (contrôlés le 19.12 par C2-SICHT-MA-N, diff pose m → n lu ligne à ligne) : aucune ligne ajoutée ne lit un motif
  "src/lib/backup.js": "grund = raison d'une remise à zéro Admin (Protokolle, Leitung) ; n n'ajoute que la garde fix403 (wiederherstellungPruefen)",
  "src/lib/vernetzung/ausfuehren.js": "grund = code d'un ordre du Zwilling (vergeben, fehler, server) ; n ajoute la réservation rueckgaengig (garde bureau au serveur)",
  "src/modules/fuhrpark/repository.js": "grund = « Grund ist Pflicht » d'un geste Fuhrpark (Büro) ; n ajoute gleichzeitig + garde fix403, aucun motif d'absence",
});

// ── Lecture (git show, jamais un fichier de paie) ────────────────────────────────────────────────────────────────
const RACINE = (() => { try { return execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim(); } catch { return process.cwd(); } })();
const git = (...a) => execFileSync("git", a, { cwd: RACINE, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });

export function lecteurGit(ref) {
  const cache = new Map();
  let alle = null;
  return {
    // Tout un étage de la fermeture en UN seul « git cat-file --batch » (un « git show » par fichier : plus de 1 600 processus).
    // Un fichier de paie n'est jamais demandé à git.
    vorladen(rels) {
      const neu = rels.filter((r) => !estPaie(r) && !cache.has(r));
      if (!neu.length) return;
      const aus = execFileSync("git", ["cat-file", "--batch"], { cwd: RACINE, input: neu.map((r) => `${ref}:${r}\n`).join(""), maxBuffer: 1 << 28, stdio: ["pipe", "pipe", "ignore"] });
      let i = 0;
      for (const r of neu) {
        const nl = aus.indexOf(10, i), kopf = aus.toString("utf8", i, nl), m = /^[0-9a-f]+ blob (\d+)$/.exec(kopf);
        i = nl + 1;
        if (!m) { cache.set(r, null); continue; }   // « <nom> missing »
        cache.set(r, aus.toString("utf8", i, i + Number(m[1])));
        i += Number(m[1]) + 1;
      }
    },
    existe(rel) { if (!alle) alle = new Set(git("ls-tree", "-r", "--name-only", ref, "src").split("\n").filter(Boolean)); return alle.has(rel); },
    lire(rel) {
      if (estPaie(rel)) throw new Error(`paie : ${rel} n'est jamais lu`);
      if (!cache.has(rel)) { let t = null; try { t = git("show", `${ref}:${rel}`); } catch { t = null; } cache.set(rel, t); }
      return cache.get(rel);
    },
  };
}

// ── Imports (mêmes formes que scripts/c2-paie/graphe.mjs) ────────────────────────────────────────────────────────
const LIGNE = /\bfrom\s*["'][^"']+["']|\bimport\s*\(\s*["'][^"']+["']|^\s*import\s*["'][^"']+["']/;
const SPECS = [/\bfrom\s*["']([^"']+)["']/g, /\bimport\s*\(\s*["']([^"']+)["']/g, /^\s*import\s*["']([^"']+)["']/g];
export function importsDe(texte) {
  const out = [];
  for (const ligne of String(texte || "").split("\n")) {
    if (!LIGNE.test(ligne)) continue;
    for (const re of SPECS) for (const m of ligne.matchAll(re)) out.push(m[1]);
  }
  return out;
}
export function aufloesen(von, spec, existe) {
  if (!spec.startsWith(".")) return null;
  const basis = posix.normalize(posix.join(posix.dirname(von), spec));
  for (const k of [basis, `${basis}.js`, `${basis}.jsx`, `${basis}.mjs`, `${basis}/index.js`, `${basis}/index.jsx`]) if (existe(k)) return k;
  return null;
}

/** Fermeture des imports depuis les racines MA : Map fichier → parent (pour rendre la chaîne). */
export function erreichbar(wurzeln, leser) {
  const parent = new Map();
  const file = [];
  for (const w of wurzeln) if (leser.existe(w)) { parent.set(w, null); file.push(w); }
  const gelesenWird = (f) => !(estPaie(f) || NIE_DURCH.test(f) || !/\.(m?jsx?)$/.test(f));
  let etage = 0;
  while (file.length) {
    if (!etage) { etage = file.length; leser.vorladen?.(file.filter(gelesenWird)); }
    etage--;
    const f = file.shift();
    if (!gelesenWird(f)) continue;
    const t = (HINTER_TUER[f] || []).reduce((x, [i]) => x.replaceAll(i, "null"), leser.lire(f) || "");
    for (const s of importsDe(t)) {
      const z = aufloesen(f, s, (x) => leser.existe(x));
      if (!z || parent.has(z) || NIE_DURCH.test(z)) continue;
      parent.set(z, f);
      if (!estPaie(z)) file.push(z);
    }
  }
  return parent;
}
export function kette(parent, f) { const k = []; for (let x = f; x; x = parent.get(x)) k.unshift(x); return k; }

/** Sans commentaires (// et /* *\/) : ce que le code LIT, pas ce qu'il raconte. */
export function ohneKommentare(t) {
  return String(t || "").replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((l) => l.replace(/(^|[^:"'`])\/\/.*$/, "$1")).join("\n");
}

/** L'analyse d'un fichier (texte) : gardes, RPC, champs sensibles. */
export function analyse(texte) {
  const code = ohneKommentare(texte);
  const garden = Object.entries(GARDEN).filter(([, re]) => re.test(code)).map(([k]) => k);
  const sensibel = Object.entries(SENSIBEL).filter(([, re]) => re.test(code)).map(([k]) => k);
  const rpcs = [...new Set([...code.matchAll(RPC)].map((m) => m[1]))].sort();
  return { garden, sensibel, rpcs };
}

export function klasse({ ma, garden }) {
  if (ma) return "MA-erreichbar";
  if (garden.includes("selbst")) return "lecteur selbst";
  if (garden.length) return "gardé";
  return "hors MA";
}

export function inventar({ ref = "HEAD", base = null, dateien = null, leser = null, wurzeln = MA_WURZELN } = {}) {
  const L = leser || lecteurGit(ref);
  const liste = (dateien || git("diff", "--name-only", "--diff-filter=AM", `${base}...${ref}`, "--", "src").split("\n"))
    .filter((f) => /^src\/.*\.(m?jsx?)$/.test(f) && !/__tests__|\.test\./.test(f));
  const parent = erreichbar(wurzeln, L);
  const zeilen = [];
  for (const f of liste.sort()) {
    if (estPaie(f)) { zeilen.push({ datei: f, klasse: "paie (non lu)", garden: [], sensibel: [], rpcs: [], kette: [] }); continue; }
    const t = L.lire(f);
    if (t == null) continue;
    const a = analyse(t);
    const ma = parent.has(f);
    zeilen.push({ datei: f, ...a, klasse: klasse({ ma, garden: a.garden }), kette: ma ? kette(parent, f) : [] });
  }
  return { ref, base, wurzeln: [...wurzeln], erreichbarGesamt: parent.size, zeilen };
}

export function probleme(inv, geprueft = GEPRUEFT) {
  return inv.zeilen.filter((z) => z.klasse === "MA-erreichbar" && z.sensibel.length && !geprueft[z.datei]);
}

export function markdown(inv) {
  const k = (z) => z.kette.length ? z.kette.map((x) => x.split("/").pop()).join(" → ") : "—";
  const out = [`Inventaire C2-SICHT-MA · ref \`${inv.ref}\` · base \`${inv.base}\` · ${inv.zeilen.length} fichiers · fermeture MA ${inv.erreichbarGesamt} fichiers`, "",
    "| Fichier | Classe | Gardes | RPC | Champs sensibles | Chaîne depuis l'app MA |", "|---|---|---|---|---|---|"];
  for (const z of inv.zeilen) out.push(`| \`${z.datei}\` | ${z.klasse} | ${z.garden.join(", ") || "—"} | ${z.rpcs.join(", ") || "—"} | ${z.sensibel.join(", ") || "—"} | ${k(z)} |`);
  return out.join("\n");
}

// ── CLI ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const istHaupt = (() => { try { return import.meta.url === `file://${process.argv[1]}`; } catch { return false; } })();
if (istHaupt) {
  const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
  const ref = arg("--ref", "HEAD"), base = arg("--base", "origin/reprise/pose-1217-l");
  const inv = inventar({ ref, base });
  if (process.argv.includes("--json")) process.stdout.write(JSON.stringify(inv, null, 1) + "\n");
  else process.stdout.write(markdown(inv) + "\n");
  if (process.argv.includes("--check")) {
    const p = probleme(inv);
    for (const z of p) process.stderr.write(`À CONTRÔLER : ${z.datei} (MA-erreichbar, lit ${z.sensibel.join(", ")})\n`);
    process.exit(p.length ? 1 : 0);
  }
}
