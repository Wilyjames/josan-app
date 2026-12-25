#!/usr/bin/env node
// ============================================================
//  PUPITRE 1217 (fenêtre P, clé planspiel:pupitre_1217) — écrit src/modules/planspiel1215/lesen/pupitre.gen.json :
//  pour chaque Ablauf du catalogue unique (docs/ablaeufe-1217/KATALOG.json, domaine : src/lib/vernetzung/domaenen.gen.js),
//  ses pas et le PLAFOND que le code leur donne (src/lib/vernetzung/gesten.js → gesteDeckel), la chaîne (ketten.gen.js),
//  les suites (ereignisse.gen.js, luecken.gen.js) et la FORME de son signal de fin (Glocke, Verlauf, Chat …) avec ses
//  destinataires (profils), sans le texte brut du relevé (mélangé, avec des chemins de fichiers).
//  Les gestes sont lus en chargeant les fichiers de branchement (wirkung/*.js) par le serveur de modules de Vite, un registre
//  vidé par domaine : rien n'est exécuté, rien n'est écrit ailleurs. Les Abläufe de paie : leurs pas sont listés, ils
//  restent « Lohn: manuell » (aucun fichier de paie n'est lu : seulement le catalogue).
//  Usage : node scripts/pupitre-1217/bauen.mjs [--check]   (--check : code 1 si le fichier committé n'est plus à jour)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ZIEL = "src/modules/planspiel1215/lesen/pupitre.gen.json";
const DOMAENEN = ["verw", "plan", "terrain", "res", "komm", "netz", "geld", "ln", "projekte", "notation", "lohn"];   // lohn : 25.12. (ordre du Chef) : la paie se règle dans tous les modes, l'écran montre donc ses vrais plafonds
const TUEREN = ["vernetzung:admin_tuer_1217", "vernetzung:entwurf_objekt_1217", "vernetzung:ich_1217"];
const PROFILE = ["chefin", "master", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];

/** La forme d'un signal de fin, depuis le texte du relevé : { art: [glocke|verlauf|chat|mail|aufgabe|keins], an: [profils], ma: 0|1 }. */
export function signalForm(was) {
  const w = String(was || "");
  if (!w.trim()) return null;
  const art = [];
  if (/cloche|glocke|notification|notify|benachricht/i.test(w)) art.push("glocke");
  if (/\bchat\b|\bdm\b|nachricht/i.test(w)) art.push("chat");
  if (/mail/i.test(w)) art.push("mail");
  if (/aufgabe/i.test(w)) art.push("aufgabe");
  if (/\bverlauf\b|verlauf_|logereignis/i.test(w)) art.push("verlauf");
  if (/aucun signal/i.test(w) && !art.length) art.push("keins");
  const an = [...new Set([...w.matchAll(/dispo:([a-z_]+)/g)].map((m) => m[1]).filter((p) => PROFILE.includes(p)))];
  const ma = /\bma:|mitarbeiter|konto:/i.test(w) ? 1 : 0;
  return { art: art.length ? art : ["sonst"], an, ma };
}

/** Gestes qui ne valent que sous une clé livrée AUS et partagent leur pas avec celui d'hier : le fichier garde celui d'hier,
 *  la lecture pose la variante clé AN (lesen/pupitre.js#kontingentPas, zwilling:kontingent_einmal_1223). */
const NUR_MIT_SCHLUESSEL = new Set(["st.wochenkontingentAlle"]);

export async function bauen() {
  const { createServer } = await import("vite");
  const server = await createServer({ root: RACINE, logLevel: "error", server: { middlewareMode: true, hmr: false }, appType: "custom", optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const L = (f) => server.ssrLoadModule(path.join(RACINE, f));
    const G = await L("src/lib/vernetzung/gesten.js");
    const W = await L("src/lib/vernetzung/wirkung/index.js");
    const { ABLAUF_DOMAENE } = await L("src/lib/vernetzung/domaenen.gen.js");
    const { ABLAUF_KETTE } = await L("src/lib/vernetzung/ketten.gen.js");
    const { FOLGEN_ROH } = await L("src/lib/vernetzung/ereignisse.gen.js");
    const { FOLGEN_V8, KETTENENDE } = await L("src/lib/vernetzung/luecken.gen.js");
    const katalog = JSON.parse(fs.readFileSync(path.join(RACINE, "docs/ablaeufe-1217/KATALOG.json"), "utf8"));
    const lauf = await L("src/lib/vernetzung/lauf.js");
    // les gestes, domaine par domaine (registre vidé avant chacun : aucun mélange), deux fois : clés des « Türen » (V9a
    // vernetzung:admin_tuer_1217, V9b vernetzung:entwurf_objekt_1217, V9c vernetzung:ich_1217) AUS, puis AN.
    const lesen = (tueren) => {
      lauf.wirkungKarteSetzen((k) => tueren && TUEREN.includes(k));
      const m = new Map();
      for (const d of DOMAENEN) {
        G._bancGestenLeeren();
        W.DOMAENE[d].registrieren();
        for (const g of G.gestenAlle()) if (!NUR_MIT_SCHLUESSEL.has(g.id)) m.set(`${g.ablauf}|${g.schritt}`, g);
      }
      G._bancGestenLeeren();
      return m;
    };
    const gesten = lesen(false), gestenTuer = lesen(true);
    lauf.wirkungKarteSetzen(null);
    const gruende = [];
    const gi = (t) => { if (!t) return -1; let i = gruende.indexOf(t); if (i < 0) { gruende.push(t); i = gruende.length - 1; } return i; };
    const ablaeufe = {};
    for (const a of [...katalog.ablaeufe].sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0))) {
      const dom = ABLAUF_DOMAENE[a.id] || null;
      const schritte = (a.schritte || []).map((s) => {
        const g = gesten.get(`${a.id}|${s.geste}`), t = gestenTuer.get(`${a.id}|${s.geste}`);
        // [pas, texte, plafond, raison, exécuteur, Rückgängig, plafond selon le fait, plafond clés des Türen AN, son exécuteur, son Rückgängig]
        const zeile = (x) => (x ? [G.gesteDeckel(x), x.ausfuehren ? 1 : 0, x.rueckgaengig ? 1 : 0] : [1, 0, 0]);   // aucun geste : signal seul (gesteDeckel(null) = 1)
        const [d0, a0, r0] = zeile(g), [d1, a1, r1] = zeile(t);
        const x = g || t;
        const basis = [s.geste, x ? x.text : null, d0, g ? gi(G.gesteGrenzeText(g)) : -1, a0, r0, x && x.deckelFuer ? 1 : 0];
        return d1 !== d0 || a1 !== a0 || r1 !== r0 ? [...basis, d1, a1, r1] : basis;
      });
      const folgen = [...new Set(((FOLGEN_ROH && FOLGEN_ROH[a.id]) || []).map((f) => f[0]))].sort();   // V7 : suites du catalogue
      const luecken = ((FOLGEN_V8 && FOLGEN_V8[a.id]) || []).map((f) => [f[0], f[2]]);   // V8 : trous comblés [suite, domaine de la clé]
      ablaeufe[a.id] = { d: dom, t: a.titel_de || a.id, p: a.paie || dom === "lohn" ? 1 : 0, k: (ABLAUF_KETTE && ABLAUF_KETTE[a.id]) || null,
        s: schritte, f: folgen, l: luecken, e: KETTENENDE && KETTENENDE[a.id] ? KETTENENDE[a.id] : 0, sig: signalForm(a.endSignal && a.endSignal.was) };
    }
    return { quelle: "docs/ablaeufe-1217/KATALOG.json + src/lib/vernetzung (gesteDeckel)", tueren: TUEREN, zahl: Object.keys(ablaeufe).length, gruende, ablaeufe };
  } finally { await server.close(); }
}

if (process.argv[1] && process.argv[1].endsWith("bauen.mjs") && process.argv[1].includes("pupitre-1217")) {
  const neu = `${JSON.stringify(await bauen())}\n`;
  const ziel = path.join(RACINE, ZIEL);
  if (process.argv.includes("--check")) {
    const alt = fs.existsSync(ziel) ? fs.readFileSync(ziel, "utf8") : "";
    if (alt !== neu) { console.error(`${ZIEL} n'est plus à jour — node scripts/pupitre-1217/bauen.mjs`); process.exit(1); }
    console.log(`${ZIEL} à jour`);
  } else { fs.writeFileSync(ziel, neu); console.log(`${ZIEL} écrit (${neu.length} octets)`); }
  process.exit(0);
}
