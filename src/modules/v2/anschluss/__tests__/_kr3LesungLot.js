// ============================================================
//  K-R3-RESTE (compte 3) — la LISTE FERMÉE des blocs du lot concept:v2_quellen_lesung_1219, pour calculer l'« avant » du banc ①
//  sur l'arbre TESTÉ (train, essai ou branche) : chaque bloc [aujourd'hui, avant] doit se trouver EXACTEMENT une fois dans le
//  fichier du lot ; il est remplacé par « avant » ("" = lignes ajoutées par le lot). null = fichier créé par le lot (absent avant).
//  Aucun sha, aucune empreinte : le code d'avant = l'arbre testé moins ces blocs. Une ligne du lot changée → bloc introuvable → ROUGE.
//  Relevé du diff du lot (c3/r3-quellen-zeit-1219 → c3/r3-reste-1219) ; à mettre à jour avec le lot, jamais à la main sur un rouge.
// ============================================================
export const LOT_DATEIEN = Object.freeze({
  "src/modules/v2/anschluss/lesung.js": null,
  "src/modules/v2/anschluss/QuellenZeitVoll.jsx": Object.freeze([
    ["//  Suite K-R3, clé concept:v2_quellen_lesung_1219 (AUS = l'écran d'avant à l'octet) : heure de lecture = la plus récente de (nouvelle référence, lecture réussie — lesung.js) ; « widerspruch » sur\n//  constat du détecteur A42 (quellen/widerspruchLage.js) ; échec de lecture affiché « Lesen fehlgeschlagen, TT.MM.JJJJ hh:mm ».\n",
     ""],
    ["import { lesungZeiten, lesungErgebnis, lesungMelden, zeitenVereinen, quellenLesungAn } from \"./lesung.js\";\nimport { lageWidersprueche } from \"../quellen/widerspruchLage.js\";\n",
     ""],
    ["  const la = quellenLesungAn();\n  const ergebnis = la ? lesungErgebnis() : null;   // lu à chaque rendu (minute, fin de « Neu lesen », nouvelle référence)\n",
     ""],
    ["  const lz = la ? lesungZeiten() : null, az = appStandZeiten();\n  const z = useMemo(() => {\n    if (!la) return quellenZeitVoll(q.a, { zeiten: az, weeks: stand ? stand.weeks : null, von: q.von, L, maxAlter: mA, jetzt });   // AUS : l'appel d'avant\n    const zeiten = zeitenVereinen(az, lz);\n    // « widerspruch » : le détecteur A42 tel quel, sur les mêmes heures (droits : sans darf.plan rien, sans darf.antraege rien)\n    const widersprueche = lageWidersprueche({ stand, zeiten, leser: L, jetzt, an: () => true });\n    return quellenZeitVoll(q.a, { zeiten, weeks: stand ? stand.weeks : null, von: q.von, L, maxAlter: mA, jetzt, widersprueche });\n  }, [q, stand, L, mA, jetzt, lz, az, la]);\n",
     "  const z = useMemo(() => quellenZeitVoll(q.a, { zeiten: appStandZeiten(), weeks: stand ? stand.weeks : null, von: q.von, L, maxAlter: mA, jetzt }), [q, stand, L, mA, jetzt]);\n"],
    ["    Promise.resolve(typeof anstossen === \"function\" ? anstossen({ sofort: true }) : null)\n      .then((teil) => { if (!teil || typeof teil !== \"object\") lesungMelden(null); }, () => lesungMelden(null))   // porte absente / refus : un échec, daté (AUS : rien)\n      .finally(() => { setLiest(false); setVersuch(zusatzZuletzt()); });\n",
     "    Promise.resolve(typeof anstossen === \"function\" ? anstossen({ sofort: true }) : null).finally(() => { setLiest(false); setVersuch(zusatzZuletzt()); });\n"],
    ["      {la && z.widerspruch ? <div className=\"v2e-leise\" role=\"alert\" data-v2-widerspruch-hinweis=\"\">{z.widerspruch.zeilen.map((t) => <p key={t}>{tt(t)}</p>)}{z.widerspruch.weitere ? <p>+ {z.widerspruch.weitere} {tt(\"weitere\")}</p> : null}</div> : null}\n",
     ""],
    ["        {ergebnis && !ergebnis.ok ? <span data-v2-lesen-fehler=\"\"> · {tt(\"Lesen fehlgeschlagen\")}, {datumUhr(ergebnis.um)}</span> : versuch != null ? ` · ${tt(\"letzter Versuch\")} ${datumUhr(Math.floor(versuch / 60000))}` : \"\"}\n",
     "        {versuch != null ? ` · ${tt(\"letzter Versuch\")} ${datumUhr(Math.floor(versuch / 60000))}` : \"\"}\n"],
  ]),
  "src/modules/v2/anschluss/quellenZeitVoll.js": Object.freeze([
    ["//  Suite K-R3 (clé concept:v2_quellen_lesung_1219, passée par QuellenZeitVoll.jsx ; AUS → widersprueche null = l'écran d'avant\n//  à l'octet) : « widerspruch » affirmé seulement sur un CONSTAT du détecteur existant (quellen/widerspruchLage.js, A42 :\n//  même personne, même jour, « eingeteilt » au Wochenplan ≠ « abwesend » aux Abwesenheiten), passé par `widersprueche`.\n",
     ""],
    ["import { quelleBewerten } from \"../zeit/zeitachse.js\";\n",
     ""],
    [" * @param o  { zeiten, weeks, von, L, jetzt: minute (OBLIGATOIRE), maxAlter: { [quelle]: minutes },\n *             widersprueche: { befunde: [{ a: { quelle }, b: { quelle }, text }], weitere } | null (widerspruchLage) }\n",
     " * @param o  { zeiten, weeks, von, L, jetzt: minute (OBLIGATOIRE), maxAlter: { [quelle]: minutes } }\n"],
    ["export function quellenZeitVoll(a, { zeiten = {}, weeks = null, von = \"\", L = null, jetzt = null, maxAlter = {}, widersprueche = null } = {}) {\n",
     "export function quellenZeitVoll(a, { zeiten = {}, weeks = null, von = \"\", L = null, jetzt = null, maxAlter = {} } = {}) {\n"],
    ["  const befunde = widersprueche && Array.isArray(widersprueche.befunde) ? widersprueche.befunde : [];\n  const strittig = new Set(befunde.flatMap((b) => [b && b.a && b.a.quelle, b && b.b && b.b.quelle]).filter(Boolean));\n  const zeilen = z.zeilen.map((r0) => {\n    // concept 13.3 : une source LUE nommée par un constat passe en « widerspruch » (avant « veraltet », comme quelleBewerten)\n    const w = strittig.has(r0.quelle) && [\"gelesen\", \"teilweise\", \"veraltet\"].includes(r0.zustand) ? quelleBewerten({ name: r0.quelle, gelesen: true, widerspruch: true }) : null;\n    const r = w ? { ...r0, zustand: w.zustand, schluss: w.schluss, verhalten: w.verhalten } : r0;\n",
     "  const zeilen = z.zeilen.map((r) => {\n"],
    ["    const abgelaufen = w ? jetzt > gueltigBis : r.zustand === \"veraltet\";   // sans constat : la règle d'avant, inchangée\n    const gilt = gueltigBis == null ? \"\" : abgelaufen ? ` · abgelaufen seit ${datumUhr(gueltigBis)}` : ` · gültig bis ${datumUhr(gueltigBis)}`;\n",
     "    const gilt = gueltigBis == null ? \"\" : r.zustand === \"veraltet\" ? ` · abgelaufen seit ${datumUhr(gueltigBis)}` : ` · gültig bis ${datumUhr(gueltigBis)}`;\n"],
    ["    widerspruch: befunde.length ? { zeilen: befunde.map((b) => b.text), weitere: Math.max(0, Number(widersprueche.weitere) || 0) } : null,\n",
     ""],
  ]),
  "src/modules/v2/anschluss/zusatz.js": Object.freeze([
    ["import { v2EchteDatenAn } from \"./schalter.js\"; import { lesungMelden } from \"./lesung.js\";   // K-R3 C3 : heure de la lecture réussie (concept:v2_quellen_lesung_1219 AUS : rien)\n",
     "import { v2EchteDatenAn } from \"./schalter.js\";\n"],
    ["      .then((teil) => { appStandTeilMelden(teil, { an }); lesungMelden(teil); return teil; }, () => { lesungMelden(null); return null; })\n",
     "      .then((teil) => { appStandTeilMelden(teil, { an }); return teil; }, () => null)\n"],
  ]),
});
