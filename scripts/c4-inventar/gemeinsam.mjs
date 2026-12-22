#!/usr/bin/env node
// K1 · AU-5.9 / AU-5.10 : l'inventaire commun des rues de K1, K2 et K3, et le rapprochement nominal 72 écrans / 73 dossiers.
// Tout vient du code du jour. Aucune base, aucun réseau.
//   node scripts/c4-inventar/gemeinsam.mjs            → docs/plan-1217/compte4/inventar/gemeinsam.{json,md}
//   node scripts/c4-inventar/gemeinsam.mjs --pruefen  → code 1 si les fichiers ne sont plus à jour, ou si un comptage attendu ne tient plus
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { createServer } from "vite";
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), Z = path.join(W, "docs/plan-1217/compte4/inventar"), PRUEFEN = process.argv.includes("--pruefen");
const json = (p) => JSON.parse(fs.readFileSync(path.join(W, p), "utf8")), da = (p) => fs.existsSync(path.join(W, p));
const HOST = "src/modules/planspiel1215/host/plan1222/";
const server = await createServer({ root: W, configFile: false, appType: "custom", logLevel: "error", server: { middlewareMode: true, watch: null, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
let code = 0;
const w = (x) => (x && x.length ? x.join(", ") : "—");
const tab = (kopf, zeilen) => [`| ${kopf.join(" | ")} |`, `|${kopf.map(() => "---").join("|")}|`, ...zeilen.map((z) => `| ${z.map((c) => String(c == null ? "—" : c).replace(/\|/g, "/")).join(" | ")} |`)].join("\n");
try {
  const lade = (p) => server.ssrLoadModule("/" + p);
  const [K, M, R, F, REG, ME, KE, FA, I1, I2, D] = await Promise.all(["src/modules/zwillingRegler/etape5/modulKarte.js", HOST + "profile/module.js", "src/lib/roles.js", HOST + "profile/funktionen.js", HOST + "profile/zeilen.js", HOST + "profile/mechanismen.js",
    HOST + "ville-propagation/ketten.js", "src/modules/tagesbericht/zwillingLernenKomplett.js", HOST + "ville-module-planung/inventar.js", HOST + "ville-module-ln-geld/inventar.js", HOST + "profile/daten.js"].map((p) => (da(p) ? lade(p) : null)));
  const E = json("src/modules/planspiel1215/lesen/innen/zuordnung.gen.json").elemente, innen = (id) => !!E[id] && !E[id].keinInneres;
  const KETTENDEF = KE ? KE.KETTEN : Object.values((await lade("src/lib/ketten/kompassDefinitionen.js").catch(() => ({}))).KETTE_KOMPASS_DEFINITIONEN || {});

  // ---- les rues : K1, K2, K3 (K3 : sa propre part dès qu'elle est là, sinon tirée de ses définitions, dit)
  const K3EIGEN = ["ville-module-ressourcen/inventar.js", "ville-module/inventar.js"].map((p) => HOST + p).find(da) || null;
  const k3 = K3EIGEN ? (await lade(K3EIGEN)).inventar(innen) : (await lade(HOST + "ville-module-ressourcen/module.js")).MODULE_K3.map((m) => ({
    id: `vm.${m.id}`, name: m.name, paket: "K3", schalter: "planspiel:ville_module_ressourcen_1222", haus: m.haus, orte: (m.orte || []).filter(innen), nurFiche: (m.orte || []).filter((o) => !innen(o)), etappe: null, objekt: null,
    ordner: M.modulVon(m.id) ? [m.id] : [], quellen: (m.quellen || []).map(([id, wort]) => ({ id, wort, herkunft: null })), liestAuch: [], rueckweg: m.ansicht, sichtbar: [...(m.rechte || [])],
    kann: { lesen: true, faelle: true, grund: true, oeffnen: !!m.ansicht, schreiben: false }, nurFortschritt: false }));
  const profile = Object.keys(R.DROLE_LABEL), profileVon = (v) => profile.filter((p) => v.some((x) => (R.ansichtenVon(p) || []).includes(x)));
  const rues = [...I1.inventar(innen), ...I2.inventar(innen), ...k3].map((x) => ({ ...x, profile: Array.isArray(x.sichtbar) ? profileVon(x.sichtbar).filter((p) => !x.nurProfile || x.nurProfile.includes(p)) : null }));

  // ---- 72 écrans
  const schirme = Object.entries(K.MODUL_KARTE).map(([v, m]) => {
    const ort = `mod.${v}`, selbst = rues.filter((x) => x.orte.includes(ort)), weg = rues.filter((x) => !selbst.includes(x) && (x.nurFiche.includes(ort) || x.rueckweg === v || (Array.isArray(x.sichtbar) && x.sichtbar.includes(v))));
    return { schirm: v, bereich: m.bereich, modul: m.modul, inneres: E[ort] ? (innen(ort) ? E[ort].domaene || "ja" : null) : null, ohneInneres: E[ort] ? E[ort].keinInneres || null : "kein Ort in der Stadt", strassen: selbst.map((x) => x.id), strassenAnderswo: weg.map((x) => `${x.id} (${x.haus})`),
      ordner: M.MODULE.filter((o) => o.ansicht === v || [...selbst, ...weg].some((x) => x.ordner.includes(o.id))).map((o) => o.id) };
  });
  // ---- 73 dossiers, et ceux du jour hors des 73
  const jour = fs.readdirSync(path.join(W, "src/modules"), { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => x.name).sort();
  const kat = json("docs/ZWILLING-1213/KATALOG-1213.json");
  const zaehl = (f) => kat.reduce((a, z) => { for (const k of [].concat(f(z))) a[k] = (a[k] || 0) + 1; return a; }, {});
  const jeM = zaehl((z) => z.m), jeD = zaehl((z) => z.d), jeP = zaehl((z) => z.v || []);
  const ordner = M.MODULE.map((o) => ({ ordner: o.id, domaene: o.domaene, name: o.label, technisch: o.technisch, zeilen: jeM[o.id] || 0, schirm: o.ansicht, da: jour.includes(o.id), strassen: rues.filter((x) => x.ordner.includes(o.id)).map((x) => x.id) }));
  const neu = jour.filter((x) => !M.modulVon(x)).map((x) => ({ ordner: x, strassen: rues.filter((r) => r.ordner.includes(x)).map((r) => r.id) }));
  const ausserhalb = Object.entries(jeM).filter(([m]) => !M.modulVon(m)).map(([m, n]) => ({ quelle: m, n, wo: M.ausserhalbVon(m).label }));
  // ---- 11 règles : combien de (ligne, profil) chacune explique
  const jeRegel = kat.reduce((a, z) => { for (const p of z.v || []) { const r = REG.regelFuer(z, p, { alle: p === "cockpit" }); a[r] = (a[r] || 0) + 1; } return a; }, {});
  const abt = FA.FUNKTION_ABTEILUNG || {}, funktionen = F.FUNKTIONEN.map((x) => ({ id: x.id, name: x.label, profil: x.abteilung, app: x.id in abt ? abt[x.id] : "nicht dabei" }));
  const mech = ME.mechanismen(null).liste.map((x) => ({ id: x.id, name: x.label, was: x.was, schluessel: x.id === "motor" ? [ME.SCHLUESSEL.eine, ME.SCHLUESSEL.katalog] : [ME.SCHLUESSEL.katalog, ME.SCHLUESSEL.rueckbau] }));
  const ketten = KETTENDEF.map((k) => ({ code: k.code, titel: k.titel || k.code, ort: k.ort || null, schritte: k.schritte.length }));
  const profilZ = profile.map((p) => ({ profil: p, name: R.DROLE_LABEL[p], schirme: Object.keys(K.MODUL_KARTE).filter((v) => (R.ansichtenVon(p) || []).includes(v)).length, strassen: rues.filter((x) => !x.profile || x.profile.includes(p)).length, zeilen: jeP[p] || 0 }));

  const PRUEF = [["Écrans de l'app", schirme.length, 72], ["Dossiers du concept", ordner.length, 73], ["dont avec des lignes", ordner.filter((x) => !x.technisch).length, 58], ["dont techniques", ordner.filter((x) => x.technisch).length, 15], ["Profils", profile.length, 15], ["Fonctions", funktionen.length, 17],
    ["Chaînes", ketten.length, 10], ["Lignes du catalogue", kat.length, 1535], ["Lignes du catalogue, chaque identifiant une fois", new Set(kat.map((z) => z.id)).size, 1535], ["Règles", REG.REGELN.length, 11], ["Anciens mécanismes (à part)", mech.length, 4]];
  const fremd = Object.keys(jeP).filter((p) => !profile.includes(p)), namen = profile.filter((p) => D.PROFILE.includes(p)).length;
  const ohne = schirme.filter((x) => x.ohneInneres), ohneStrasse = schirme.filter((x) => !x.strassen.length && !x.strassenAnderswo.length), ordnerOhne = ordner.filter((x) => !x.technisch && !x.strassen.length), doppelt = rues.map((x) => x.id).filter((x, i, a) => a.indexOf(x) !== i);
  const ergebnis = { pruefung: PRUEF.map(([was, gezaehlt, erwartet]) => ({ was, gezaehlt, erwartet, stimmt: gezaehlt === erwartet })), strassen: rues, schirme, ordner, ordnerNeu: neu, ausserhalb, profile: profilZ, funktionen, ketten, regeln: REG.REGELN.map((r) => ({ nr: r.nr, name: r.label, erklaert: jeRegel[r.nr] || 0 })), zeilenJeDomaene: jeD, mechanismen: mech };
  const md = `# Gemeinsames Inventar der Stadt (AU-5.9, AU-5.10)

Généré par \`node scripts/c4-inventar/gemeinsam.mjs\` ; ne pas modifier à la main. \`--pruefen\` dit s'il est à jour. Le détail complet est dans \`gemeinsam.json\`.
Tout est compté dans le code, avec les droits standard du code. Ce que l'app montre vraiment n'est pas prouvé ici : voir les lignes PRETS.

## 1. Comptages

${tab(["Quoi", "Compté", "Attendu", "Résultat"], PRUEF.map(([a, b, c]) => [a, b, c, b === c ? "juste" : "**différent**"]))}

- **72 et 73 ne comptent pas la même chose.** 72 = les écrans de l'app (\`zwillingRegler/etape5/modulKarte.js\`). 73 = les dossiers de \`src/modules/\` au moment du concept (\`profile/module.js\`). Un dossier peut porter plusieurs écrans, ou aucun.
- Les 15 profils de l'app sont ceux de la ville : ${namen} sur ${profile.length}. Le profil « mitarbeiter » n'est pas un des 15 (son app est à part).${fremd.length ? ` Le catalogue nomme aussi, hors des 15 : ${fremd.map((p) => `${p} (${jeP[p]} lignes)`).join(", ")}.` : ""}
- Dossiers du jour : ${jour.length}. Hors des 73 : ${neu.length}. Des 73, disparus : ${w(ordner.filter((x) => !x.da).map((x) => x.ordner))}.
- Écrans sans intérieur dans la ville : ${ohne.length}. Écrans sans aucune rue : ${ohneStrasse.length}${ohneStrasse.length ? ` (${ohneStrasse.map((x) => x.schirm).join(", ")})` : ""}.
- Dossiers avec des lignes, sans rue : ${ordnerOhne.length}${ordnerOhne.length ? ` (${ordnerOhne.map((x) => x.ordner).join(", ")})` : ""}.
- Identifiants en double entre K1, K2 et K3 : ${w(doppelt)}.
${K3EIGEN ? "" : "- **La part de K3 est provisoire** : tirée de ses définitions, sans objet ni étape ; un dossier n'y est relié que s'il porte le même nom que la rue. « Sans rue » ci-dessus peut donc être trop grand.\n"}
## 2. Les rues (${rues.length} : ${["K1", "K2", "K3"].map((p) => `${p} ${rues.filter((x) => x.paket === p).length}`).join(", ")})

Aucune rue n'écrit : le geste se fait dans l'écran, où mène le chemin retour.

${tab(["Identifiant", "Rue", "Paquet", "Bâtiment", "Aussi dans", "Seulement une fiche", "Station", "Objet", "Lit", "Chemin retour", "Profils", "Dossiers"], rues.map((x) => [x.id, x.name, x.paket, x.haus, w(x.orte), w(x.nurFiche), x.etappe || (x.objekt ? "toutes" : "pas dit"), x.objekt || "pas dit", w([...x.quellen.map((q) => q.id), ...x.liestAuch]), x.rueckweg || (x.nurFortschritt ? "aucun (paie : avancement seul)" : "aucun"), x.profile ? (x.profile.length === profile.length ? "les 15" : w(x.profile)) : "qui voit la ville", w(x.ordner)]))}

## 3. Les 72 écrans, un par un

${tab(["Écran", "Domaine", "Module", "Intérieur", "Rue dans l'écran même", "Rue ailleurs", "Dossiers"], schirme.map((x) => [x.schirm, x.bereich, x.modul, x.ohneInneres ? `non : ${x.ohneInneres}` : "oui", w(x.strassen), w(x.strassenAnderswo), w(x.ordner)]))}

## 4. Les écrans sans intérieur (${ohne.length})

Inventaire seulement : aucun nouvel intérieur n'est fait par K1, K2 ou K3 (ordre du 22.12.2026, 12:01Z). Finanzen et Statistiker : C4-PLAN-WIRTSCHAFT.

${tab(["Écran", "Module", "Pourquoi", "Rue", "Profils"], ohne.map((x) => [x.schirm, x.modul, x.ohneInneres, w([...x.strassen, ...x.strassenAnderswo]), w(profileVon([x.schirm]))]))}

## 5. Les 73 dossiers, un par un

${tab(["Dossier", "Nom", "Domaine", "Lignes", "Écran", "Rue"], ordner.map((x) => [x.ordner, x.name, x.domaene, x.zeilen, x.schirm, x.technisch ? "technique : pas de décision" : w(x.strassen)]))}

### Dossiers du jour hors des 73 (${neu.length})

${tab(["Dossier", "Rue"], neu.map((x) => [x.ordner, w(x.strassen)]))}

### Lignes du catalogue écrites hors d'un dossier (${ausserhalb.reduce((a, x) => a + x.n, 0)})

${tab(["Source", "Lignes", "Où"], ausserhalb.map((x) => [x.quelle, x.n, x.wo]))}

## 6. Les 15 profils

${tab(["Profil", "Nom", "Écrans (sur 72)", "Rues", "Lignes du catalogue"], profilZ.map((x) => [x.profil, x.name, x.schirme, x.strassen, x.zeilen]))}

## 7. Les 17 fonctions

« App » = la table du moteur des Abläufe (\`tagesbericht/zwillingLernenKomplett.js\`).

${tab(["Fonction", "Nom", "Profil dans la ville", "Profil dans l'app"], funktionen.map((x) => [x.id, x.name, x.profil || "aucun", x.app || "aucun"]))}

## 8. Les 10 chaînes

${tab(["Chaîne", "Nom", "Commence à", "Étapes"], ketten.map((x) => [x.code, x.titel, x.ort, x.schritte]))}

## 9. Les 11 règles, et les 1535 lignes

« Explique » = nombre de couples ligne et profil. La règle 11 (Vertretung) dépend de qui est absent aujourd'hui : elle n'explique rien au repos. « cockpit » dans le catalogue = tous les profils du bureau : règle 9.

${tab(["N°", "Règle", "Explique"], REG.REGELN.map((r) => [r.nr, r.label, jeRegel[r.nr] || 0]))}

${tab(["Domaine", "Lignes"], Object.entries(jeD))}

## 10. À part : les 4 anciens mécanismes

Comptés à part, jamais dans les 1535. Leur état dépend des clés : il se lit dans l'app, pas ici.

${tab(["Mécanisme", "Quoi", "Clés"], mech.map((x) => [x.name, x.was, w(x.schluessel)]))}
`;
  fs.mkdirSync(Z, { recursive: true });
  for (const [n, t] of [["gemeinsam.md", md], ["gemeinsam.json", JSON.stringify(ergebnis, null, 1) + "\n"]]) { const d = path.join(Z, n), alt = fs.existsSync(d) ? fs.readFileSync(d, "utf8") : null; if (PRUEFEN) { if (alt !== t) { console.log("pas à jour :", n); code = 1; } } else fs.writeFileSync(d, t); }
  for (const [a, b, c] of PRUEF) if (b !== c) { console.log(`${a} : ${b}, attendu ${c}`); code = 1; }
  console.log(`${rues.length} rues, ${schirme.length} écrans, ${ordner.length} dossiers, ${ohne.length} sans intérieur, ${ohneStrasse.length} écrans et ${ordnerOhne.length} dossiers sans rue${K3EIGEN ? "" : " (K3 provisoire)"}`);
} finally { await server.close(); }
process.exit(code);
