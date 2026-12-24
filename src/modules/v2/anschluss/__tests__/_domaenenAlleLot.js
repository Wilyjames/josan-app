// ============================================================
//  K-EMPREINTES-2 (compte 3) — la LISTE FERMÉE des blocs du lot concept:v2_domaenen_alle_1219 (K-R5 + K-R5b), pour calculer l'« avant » du banc
//  domaenen-alle-1219 ① sur l'arbre TESTÉ (train, essai ou branche) : chaque bloc [aujourd'hui, avant] doit se trouver EXACTEMENT une fois
//  dans le fichier du lot ; il est remplacé par « avant » ("" = lignes ajoutées par le lot). null = fichier créé par le lot (ôté).
//  Aucun sha, aucune empreinte : le code d'avant = l'arbre testé moins ces blocs. Une ligne du lot changée → bloc introuvable → ROUGE.
//  Relevé du diff du lot (e47cec2c41 → c3/r5-domaenen-1219, 19 blocs) ; à mettre à jour avec le lot, jamais à la main sur un rouge.
// ============================================================
export const LOT_DATEIEN = Object.freeze({
  "src/modules/v2/anschluss/domaenenAlle1219.js": null,
  "src/modules/v2/anschluss/DomaenenZeilen1219.jsx": null,
  "src/modules/v2/anschluss/QuellenBand.jsx": Object.freeze([
    ["import { useLeser } from \"./leserHook.js\"; import { domaenenAlleAn, domaenenUebersicht } from \"./domaenenAlle1219.js\"; import { DomaenenZeilen } from \"./DomaenenZeilen1219.jsx\"; import { v2Werkzeuge } from \"./werkzeugTor.js\";   // LOT 4f : le hook vit dans un .js (react-refresh) ; K-R5 (concept:v2_domaenen_alle_1219, AUS : jamais monté)\n",
     "import { useLeser } from \"./leserHook.js\";   // LOT 4f : le hook vit dans un .js (react-refresh)\n"],
    ["      {domaenenAlleAn() ? null : <p className=\"v2e-leise\" data-v2-nicht-geprueft=\"\">{tt(q.nichtGeprueft)}</p>}{/* K-R5b : AN, les lignes par domaine le disent (dont la V1 Machbarkeit) */}\n      {domaenenAlleAn() ? null : <p className=\"v2e-leise\" data-v2-v1=\"\">{tt(q.v1)}</p>}{domaenenAlleAn() ? <DomaenenZeilen zeilen={domaenenUebersicht(laufBereit(stand, { heute: heuteIso() }), { werkzeuge: v2Werkzeuge(), L })} /> : null}{/* K-R5 : clé concept:v2_domaenen_alle_1219, AUS = rien */}\n",
     "      <p className=\"v2e-leise\" data-v2-nicht-geprueft=\"\">{tt(q.nichtGeprueft)}</p>\n      <p className=\"v2e-leise\" data-v2-v1=\"\">{tt(q.v1)}</p>\n"],
  ]),
  "src/modules/v2/anschluss/echt.js": Object.freeze([
    ["import { fehlDomaenen, domaenenAlleAn, mittelGruende } from \"./domaenenAlle1219.js\";   // K-R5 (concept:v2_domaenen_alle_1219, AUS : [\"personal\"] comme hier)\n",
     ""],
    ["const laufSchluessel = (s, heute, stand, von) => [...FELDER.map((f) => s[f] ?? null), String(heute || \"\"), !!stand, hfAbdeckungAn(), sperrSchalterStand(), v2WerkzeugVersion(), von, v2ModellAn(), fahrerEchtAn(), domaenenAlleAn(), rueckkehrEcranAn()];",
     "const laufSchluessel = (s, heute, stand, von) => [...FELDER.map((f) => s[f] ?? null), String(heute || \"\"), !!stand, hfAbdeckungAn(), sperrSchalterStand(), v2WerkzeugVersion(), von, v2ModellAn(), fahrerEchtAn(), rueckkehrEcranAn()];"],
    ["  const vg = p ? verdiktGesamt(v, je, p, { artikelName: (id) => { const x = artikel.find((y) => y.id === id); return x ? x.name : null; }, mittel: mittelGruende(l, v.engagementId) }) : v;   // K-R5b : AUS → []\n",
     "  const vg = p ? verdiktGesamt(v, je, p, { artikelName: (id) => { const x = artikel.find((y) => y.id === id); return x ? x.name : null; } }) : v;\n"],
    ["  return { von, bis, zeilen, quellen: { ...a.quellen }, stand: a.stand, fehlend: fehlendeQuellen(a, fehlDomaenen()), nichtGeprueft: nichtGeprueftText(l),\n",
     "  return { von, bis, zeilen, quellen: { ...a.quellen }, stand: a.stand, fehlend: fehlendeQuellen(a, DOMAENEN), nichtGeprueft: nichtGeprueftText(l),\n"],
    ["  return { faelle: doppeltKonflikte(l).map((k) => doppeltFall(l, k)), quellen: { ...a.quellen }, fehlend: fehlendeQuellen(a, fehlDomaenen()) };\n",
     "  return { faelle: doppeltKonflikte(l).map((k) => doppeltFall(l, k)), quellen: { ...a.quellen }, fehlend: fehlendeQuellen(a, DOMAENEN) };\n"],
    ["    von, bis, quellen: { ...a.quellen }, fehlend: fehlendeQuellen(a, fehlDomaenen()), nichtGeprueft: nichtGeprueftText(l), v1: l.v1.text,\n",
     "    von, bis, quellen: { ...a.quellen }, fehlend: fehlendeQuellen(a, DOMAENEN), nichtGeprueft: nichtGeprueftText(l), v1: l.v1.text,\n"],
  ]),
  "src/modules/v2/anschluss/gesamtEcht.js": Object.freeze([
    ["import { ungeleseneDomaenen, weltOhneIds, artikelErsatz } from \"./domaenenAlle1219.js\"; import { weltMitRueckkehr } from \"./rueckkehrEcht1220.js\";   // K-R5 (concept:v2_domaenen_alle_1219, AUS : rien de changé)\n",
     "import { weltMitRueckkehr } from \"./rueckkehrEcht1220.js\";\n"],   // la même ligne porte aussi C3 n°70 (weltMitRueckkehr) : elle reste dans l'« avant »
    ["  const welt = weltOhneIds(weltMitRueckkehr({   // C3 n°70 lot 3 : ressources revenues disponibles à leur date de réemploi (AUS : le même objet)\n",
     "  const welt = weltMitRueckkehr({   // C3 n°70 lot 3 : ressources revenues disponibles à leur date de réemploi (AUS : le même objet)\n"],
    ["\n  }, a, s, stichtag));   // K-R5 ④ : AUS → le même objet\n",
     "\n  }, a, s, stichtag);\n"],
    ["  if (f.typ === \"artikel\") return artikelName(f.artikelId) || artikelErsatz() || `Artikel ${f.artikelId}`;   // K-R5 ④ : AN « ein Artikel »\n",
     "  if (f.typ === \"artikel\") return artikelName(f.artikelId) || `Artikel ${f.artikelId}`;\n"],
    ["export function verdiktGesamt(vPersonal, je, p, { artikelName = () => null, mittel = [] } = {}) {   // K-R5b : `mittel` (domaenenAlle1219.js mittelGruende), AUS : []\n",
     "export function verdiktGesamt(vPersonal, je, p, { artikelName = () => null } = {}) {\n"],
    ["  for (const g of liste(mittel)) gruende.push({ ...g });\n",
     ""],
    ["export const pflichtDomaenen = (p) => [\"personal\", ...SCHICHT_DOMAENEN.filter((d) => p && p[d] && p[d].geprueft).map((d) => PFLICHT_DOMAENE[d]), ...ungeleseneDomaenen(p)];   // K-R5 ② : AN, un domaine non lu bloque « bereit » ; AUS : []\n",
     "export const pflichtDomaenen = (p) => [\"personal\", ...SCHICHT_DOMAENEN.filter((d) => p && p[d] && p[d].geprueft).map((d) => PFLICHT_DOMAENE[d])];\n"],
  ]),
  "src/modules/v2/anschluss/lage.js": Object.freeze([
    ["import { fehlendeQuellen } from \"./datenFehlen.js\"; import { fehlDomaenen, domaenenAlleAn, domaenenUebersicht } from \"./domaenenAlle1219.js\"; import { v2Werkzeuge } from \"./werkzeugTor.js\";   // K-R5 (concept:v2_domaenen_alle_1219, AUS : rien de changé)\n",
     "import { fehlendeQuellen } from \"./datenFehlen.js\";\n"],
    ["\nconst ZUSTAND_RANG = {",
     "\nconst DOMAENEN = [\"personal\"];\nconst ZUSTAND_RANG = {"],
    ["  const fehlend = [...new Set([...fehlendeQuellen(a, fehlDomaenen()), ...(r ? r.verdikte.filter((v) => !l.woche || l.woche.has(v.engagementId)) : []).flatMap((v) => Object.entries(v.quellen || {}).filter(([, z]) => z !== \"gelesen\").map(([q]) => q))])].sort();\n",
     "  const fehlend = [...new Set([...fehlendeQuellen(a, DOMAENEN), ...(r ? r.verdikte.filter((v) => !l.woche || l.woche.has(v.engagementId)) : []).flatMap((v) => Object.entries(v.quellen || {}).filter(([, z]) => z !== \"gelesen\").map(([q]) => q))])].sort();\n"],
    ["    quellen: { ...l.a.quellen }, buero: bueroAnzeige(l), ...(vertraegeEchtAn() ? { vertrag: lageVertrag(l) } : {}), ...(rueckkehrEcranAn() ? { rueckkehr: rueckkehrLage(l, stand, heute) } : {}), ...(parallelAn() ? { parallel: v2Parallel(l, { schichten: verdikte.length, bereit: zaehle(\"bereit\"), zuBestaetigen: zaehle(\"zu_bestaetigen\"), nichtMoeglich: zaehle(\"nicht_moeglich\") }) } : {}), ...(bueroListenAn() ? { bueroListen: lageBueroListen(l, stand) } : {}), ...(domaenenAlleAn() ? { domaenen: domaenenUebersicht(l, { werkzeuge: v2Werkzeuge() }) } : {}), kopie: true, schreibt: false,\n",
     "    quellen: { ...l.a.quellen }, buero: bueroAnzeige(l), ...(vertraegeEchtAn() ? { vertrag: lageVertrag(l) } : {}), ...(rueckkehrEcranAn() ? { rueckkehr: rueckkehrLage(l, stand, heute) } : {}), ...(parallelAn() ? { parallel: v2Parallel(l, { schichten: verdikte.length, bereit: zaehle(\"bereit\"), zuBestaetigen: zaehle(\"zu_bestaetigen\"), nichtMoeglich: zaehle(\"nicht_moeglich\") }) } : {}), ...(bueroListenAn() ? { bueroListen: lageBueroListen(l, stand) } : {}), kopie: true, schreibt: false,\n"],
  ]),
});
