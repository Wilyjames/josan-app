// ============================================================
//  M4 · LES CELLULES SANS-SOURCE DE KRAFTSTOFF — rangées une par une
//  (LAUF 4, 07.11.2026, pour K4 : TABLEAU/K4.md « kraftstoff (69 cellules,
//  3 gabarits SANS-SOURCE) … attend la décision de M4 »).
//
//  CE QUE L'OUTIL MESURE. Deux populations, la même famille :
//    · REGISTRE — les cellules `BLOCKED` de `src/diagnose/gate-sweep.json`
//      dont le motif est « l'entrée du geste décrit sa donnée au lieu de la
//      porter » ET dont la valeur citée ne porte QUE le nom d'un champ
//      (`{belegId}`, `{dateiId2}`) : la classe SANS-SOURCE de
//      `gabarits-non-substitues.mjs` (l4c-m4) ;
//    · DREHBUCH — les valeurs `{champ}` des gestes kraftstoff des
//      `<jour>.kontrolle.json` (entrée et `kontrollParameter.*.eingabe`).
//  Chaque cellule reçoit UNE case : SOURCE (le résolveur du banc la lit au
//  monde, nommé à sa ligne), INSTRUMENT (bruit : le banc a un défaut nommé),
//  DREHBUCH (l'histoire n'a pas la productrice), APP (défaut d'app). Une
//  cellule qu'aucune règle ne range fait sortir l'outil à 1.
//
//  CE QUE L'OUTIL PROUVE LUI-MÊME, sans le croire sur parole :
//    ① le RESSORT : `gabaritImMonde` est appelé sur chaque cellule du
//      Drehbuch dans un monde vide. « HORS-RESSORT » (rendu `undefined`) =
//      aucune règle ; un refus `monde` = la règle existe, elle a cherché ;
//    ② la GARDE de `bewegungId` (gabarit-aufloesen.mjs) contre la porte
//      (kraftstoff/repository.js) : relues au texte, à chaque course ;
//    ③ la PRODUCTRICE des `versuchId` : aucun `doppelVersuche` dans aucun
//      instantané du banc, et aucun geste du Drehbuch qui attende un refus
//      DOPPELBELEG.
//
//  Lecture seule. `--drehbuch <dossier>` pour lire les kontrolle d'une autre
//  tête (celle de K4). Sortie : un JSON, puis le code nu.
// ============================================================
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const RACINE = resolve(import.meta.dirname, "../../../../../..");
const L4 = join(RACINE, "docs/AUTOPILOT/VT2609/LAUF-4");
const argDir = process.argv.indexOf("--drehbuch");
const DREHBUCH = argDir > 0 ? resolve(process.argv[argDir + 1]) : join(L4, "drehbuch");
const { gabaritImMonde } = await import(join(RACINE, "scripts/v10/lauf4/gabarit-aufloesen.mjs"));

const GA = "scripts/v10/lauf4/gabarit-aufloesen.mjs";
const KS = "src/modules/kraftstoff/repository.js";
const AU = "scripts/v10/lauf4/banc/aufrufer.mjs";
const lies = (p) => readFileSync(join(RACINE, p), "utf8");
const zeileVon = (p, motif) => { const l = lies(p).split("\n").findIndex((x) => x.includes(motif)); return l < 0 ? null : `${p}:${l + 1}`; };

// ── ② LA GARDE DE bewegungId, relue au texte ──────────────────
const gardeResolveur = zeileVon(GA, 'b.grund === "vorschuss_fehlend"');
const gardePorte = zeileVon(KS, 'bw.grund !== "storno_vorschuss"');
const ecritPorte = zeileVon(KS, 'grund: "storno_vorschuss",');
const bewegungFaux = !!(gardeResolveur && gardePorte && ecritPorte);

// ── ②bis LA GARDE DE rueckzahlungAnfordern, relue au texte (verdict C.rel-m4 T1)
//  Le résolveur garde « angenommen » ; l'écran offre le bouton dès
//  `istGenehmigt` ; la porte ne garde AUCUN statut. Les trois se relisent ici.
const gardeRzResolveur = zeileVon(GA, 'rueckzahlungAnfordern: [(a) => a.status === "angenommen"');
const gardeRzEcran = zeileVon("src/modules/kraftstoff/logic.js", "if (!istGenehmigt(a.status)) continue;");
const rzPorteDebut = lies(KS).split("\n").findIndex((x) => x.includes("async rueckzahlungAnfordern({ anfrageId"));
const rzPorteFin = lies(KS).split("\n").findIndex((x, i) => i > rzPorteDebut && x.includes("async rueckzahlungErledigen("));
const rzPorteGardeStatut = rzPorteDebut >= 0 && rzPorteFin > rzPorteDebut
  // (verdict C.rel-m4 T2, mineur 1) — n'importe quelle lecture de `status` sur
  //  une Anfrage dans le corps de la porte, pas seulement `aRueck.status` : un
  //  filtre `x.status === "angenommen"` glissé dans le `.find` doit faire sortir
  //  l'outil. La seule lecture de statut admise est celle des Rückzahlungen
  //  (`r.status === "offen"`, le refus « bereits angefordert »), et celle de la
  //  Rückzahlung qu'elle crée (`neu.status`, écrite au journal).
  && lies(KS).split("\n").slice(rzPorteDebut, rzPorteFin)
    .some((x) => /\b(?!r\.)\w+\.status\b|istGenehmigt|GENEHMIGT_STATUS/.test(x.replace(/\/\/.*$/, "").replace(/\br\.status === "offen"/g, "").replace(/\bneu\.status\b/g, "")));
const rzFaux = !!(gardeRzResolveur && gardeRzEcran && rzPorteDebut >= 0 && !rzPorteGardeStatut);

// ── ②ter L'INSTRUMENT POSÉ (07.11.2026, rejeu K2 cdb7f09f5) ─────
//  Les trois corrections du lot instrument (bcaa61e09, ACCEPTÉ) sont relues
//  au texte. Corrigées, elles ne sont plus des écarts : la ligne INSTRUMENT
//  devient CORRIGÉE, et c'est le banc du rejeu qui la confirme
//  (rueckzahlungErledigen 3 PASS, rueckzahlungWiederOeffnen 2, bewegungStornieren 2).
const bewegungCorrige = !!(zeileVon(GA, 'b.grund === "storno_vorschuss"') && gardePorte && ecritPorte);
const rzCorrige = !!(zeileVon(GA, "rueckzahlungAnfordern: [(a, W) => istGenehmigt(a.status)") && gardeRzEcran && rzPorteDebut >= 0 && !rzPorteGardeStatut);
const dateiCorrige = !!zeileVon(AU, 'const form0 = k === "dateiId" ? gabaritLesen(phrase) : null;');

// ── ③ LA PRODUCTRICE DES versuchId ─────────────────────────────
const instantanes = readdirSync(L4).filter((f) => /^SCHNAPPSCHUSS-BANC-.*\.json$/.test(f));
let versucheVus = 0; let rueckzahlungenVues = 0;
for (const f of instantanes) {
  const s = JSON.parse(readFileSync(join(L4, f), "utf8"));
  const v = (s.zustand && s.zustand.mem && s.zustand.mem["state:fuelreq"]) || {};
  versucheVus += Array.isArray(v.doppelVersuche) ? v.doppelVersuche.length : 0;
  rueckzahlungenVues += Array.isArray(v.rueckzahlungen) ? v.rueckzahlungen.length : 0;
}
const GESTEN = [];
for (const f of readdirSync(DREHBUCH).filter((x) => x.endsWith(".json"))) {
  const j = JSON.parse(readFileSync(join(DREHBUCH, f), "utf8"));
  for (const g of j.gesten || []) if (g && g.id) GESTEN.push(g);
}
// Le Drehbuch entier (pas seulement les kontrolle) quand on lit le socle.
const DREHBUCH_ENTIER = existsSync(join(L4, "drehbuch")) ? readdirSync(join(L4, "drehbuch")).filter((x) => x.endsWith(".json") && !x.endsWith(".kontrolle.json")) : [];
const tousLesGestes = [...GESTEN];
for (const f of DREHBUCH_ENTIER) {
  const j = JSON.parse(readFileSync(join(L4, "drehbuch", f), "utf8"));
  for (const g of j.gesten || []) if (g && g.id) tousLesGestes.push(g);
}
const producteurDoppel = tousLesGestes.filter((g) => /kraftstoffRepository\.(belegEinreichen|tankbelegDirektAnlegen|belegErgaenzen)$/.test(g.tor || "")
  && /DOPPELBELEG|doppel/i.test(JSON.stringify(g.erwartet || {})));

// ── LA TABLE DE DÉCISION, par (méthode, champ) ─────────────────
//  Chaque règle cite la ligne de la SOURCE (le résolveur), la productrice
//  au Drehbuch, et la case. Les lignes sont relues au texte (`zeileVon`).
const PERIMEE = "mesure du registre antérieure au résolveur : les BEWEIS-BANC sont de la course 10 sur 6088c0dc1 (05.11 20:54), sans le résolveur S2 (4e94247a0, 05.11 18:00, absent de 6088c0dc1) ; le motif cité (« le magasin de la porte ne la rend pas ») est celui de l'ancienne voie";
const R = (m) => zeileVon(GA, m);
const TABLE = {
  "ablehnen|anfrageId": { case: "SOURCE", source: R("ablehnen: [(a) => a.status === \"eingereicht\""), producteur: "kraftstoffRepository.einreichen (gestes v3 « kraftstoff-anfrage » du 26.11, 06:34-06:36)", note: PERIMEE },
  "annehmen|anfrageId": { case: "SOURCE", source: R("annehmen: [(a) => a.status === \"eingereicht\""), producteur: "kraftstoffRepository.einreichen (gestes v3 du 26.11, 06:34-06:36)", note: PERIMEE },
  "anfrageWiederOeffnen|anfrageId": { case: "SOURCE", source: R("anfrageWiederOeffnen: [(a) => a.status === \"abgelehnt\""), producteur: "2026-11-26|kraftstoff|passage|kraftstoffRepository.ablehnen#kontrolle (21:31, déjà dans `nach`)", note: PERIMEE },
  "belegEinreichen|transaktionId": { case: "SOURCE", source: R("belegEinreichen: [(t) => t._anfrage && t._anfrage.beleg && t._anfrage.beleg.status === \"fehlt\""), producteur: "kraftstoffRepository.annehmen (crée transaction + Beleg « fehlt », " + zeileVon(KS, "const tx = { id: uid(), anfrageId, betrag: auszahlung") + ")", note: PERIMEE },
  "belegErgaenzen|transaktionId": { case: "SOURCE", source: R("belegErgaenzen: [(t) => t._anfrage && t._anfrage.beleg && t._anfrage.beleg.status !== \"fehlt\""), producteur: "2026-11-27|mitarbeiter|passage|kraftstoffRepository.belegEinreichen#kontrolle (18:30 ; l'heure ordonne déjà, `nach` absent)", note: PERIMEE },
  "belegverlustErfassen|transaktionId": { case: "SOURCE", source: R("belegverlustErfassen: [(t) =>"), producteur: "kraftstoffRepository.annehmen (gestes v3 du 26.11, 07:35-07:36, et 13:00)", note: PERIMEE },
  "pruefungWiederOeffnen|belegId": { case: "SOURCE", source: R("pruefungWiederOeffnen: [(b) => b.status === \"geprueft\""), producteur: "2026-11-28|kraftstoff|passage|kraftstoffRepository.belegPruefen#kontrolle (déjà dans `nach`)", note: PERIMEE },
  "tankbelegDirektLoeschen|belegId": { case: "SOURCE", source: R("tankbelegDirektLoeschen: [(b) => b.direkt && !b.geloescht"), producteur: "2026-11-30|kraftstoff|passage|kraftstoffRepository.tankbelegDirektAnlegen#kontrolle (déjà dans `nach`) — voir aussi la ligne `dateiId`", note: PERIMEE },
  "tankbelegWiederherstellen|belegId": { case: "SOURCE", source: R("tankbelegWiederherstellen: [(b) => !!b.geloescht"), producteur: "2026-11-30|kraftstoff|passage|kraftstoffRepository.tankbelegDirektLoeschen#kontrolle (déjà dans `nach`)", note: PERIMEE },
  "tankbelegDirektAnlegen|belegId": { case: "SOURCE", source: R("tankbelegDirektLoeschen: [(b) => b.direkt && !b.geloescht"), producteur: "le Beleg que le geste lui-même vient de poser (cellule RÜCKWEG)", note: PERIMEE },
  "einreichen|clientRequestId": { case: "SOURCE", source: zeileVon(GA, "function formularSchluessel(form, gesteId)"), producteur: "la clef du formulaire, frappée par geste (`lauf4:<geste>`, rang ≥ 2 → `#rang`) — résolue MÊME dans un monde vide (preuve ①)", note: PERIMEE },
  "einreichen|schichtId": { case: "SOURCE", source: zeileVon(GA, "async function schichtAufloesen(eingabe, hilfen)"), producteur: "la Schicht du plan (homme, chantier, `schichtInfo.datum`) — monde, pas chaîne", note: PERIMEE },
  "rueckzahlungErledigen|id": { case: "INSTRUMENT", source: R("rueckzahlungErledigen: [(r) => r.status === \"offen\""),
    producteur: "2026-11-28|kraftstoff|passage|kraftstoffRepository.rueckzahlungAnfordern#kontrolle (18:56)",
    defaut: "la productrice ne peut pas passer : le résolveur garde `rueckzahlungAnfordern` à `status === \"angenommen\"` (" + R("rueckzahlungAnfordern: [(a) => a.status === \"angenommen\"") + "), l'écran l'offre dès `istGenehmigt` (src/modules/kraftstoff/logic.js:1802, :1132) ; l'Anfrage nr 5 de M09 est « beleg_erhalten » au 28.11 (SCHNAPPSCHUSS-BANC-2026-11-28) → `monde`, aucune Rückzahlung au monde (" + rueckzahlungenVues + " dans les " + instantanes.length + " instantanés)", note: PERIMEE },
  "rueckzahlungWiederOeffnen|id": { case: "INSTRUMENT", source: R("rueckzahlungWiederOeffnen: [(r) => r.status === \"erledigt\""),
    producteur: "2026-11-28|kraftstoff|passage|kraftstoffRepository.rueckzahlungErledigen#kontrolle (déjà dans `nach`)",
    defaut: "en cascade de la ligne `rueckzahlungErledigen` : même défaut du résolveur, " + R("rueckzahlungAnfordern: [(a) => a.status === \"angenommen\""), note: PERIMEE },
  "bewegungStornieren|bewegungId": { case: "INSTRUMENT", source: gardeResolveur,
    producteur: "2026-11-28|kraftstoff|passage|kraftstoffRepository.vorschussFehlend#kontrolle (18:59)",
    defaut: `la garde du résolveur lit grund « vorschuss_fehlend » (${gardeResolveur}) ; la porte n'accepte que « storno_vorschuss » (${gardePorte}) et vorschussFehlend écrit « storno_vorschuss » (${ecritPorte}) : le résolveur ne trouvera JAMAIS de candidat`, note: PERIMEE },
  "vorschussFehlend|bewegungId": { case: "INSTRUMENT", source: gardeResolveur, producteur: "le geste vorschussFehlend lui-même (cellule RÜCKWEG)", defaut: "même garde fausse que `bewegungStornieren`", note: PERIMEE },
  "tankbelegDirektAnlegen|dateiId": { case: "INSTRUMENT", source: null,
    producteur: "l'écran frappe la clef du fichier lui-même : src/modules/dateien/components/BaustellenPostfach.jsx:346/439/489 (`fileId = uid()`)",
    defaut: `aucune règle : \`gabaritImMonde\` rend undefined (HORS-RESSORT, preuve ①) ; la valeur « {dateiId} » arrive telle quelle à la porte, et le dédoublonnage par dateiId (${zeileVon(KS, "b.direkt && !b.geloescht && b.dateiId === dateiId")}) rend alors au geste suivant le Beleg du premier, sans juger. Remède à côté de \`formularSchluessel\` (${zeileVon(GA, "function formularSchluessel(form, gesteId)")}) : une clef de fichier par geste et par rang`, note: "le Drehbuch dit juste : la donnée naît dans le geste" },
  "belegEinreichen|dateiId": { case: "INSTRUMENT", source: null, producteur: "l'écran frappe les clefs des tickets : src/modules/kraftstoff/components/MeineAnfragen.jsx:70-73 (`dateiIds()`, uid())", defaut: "même manque que `tankbelegDirektAnlegen|dateiId` (HORS-RESSORT)", note: "le Drehbuch dit juste" },
  "belegErgaenzen|dateiId": { case: "INSTRUMENT", source: null, producteur: "src/modules/kraftstoff/components/MeineAnfragen.jsx:282-333 (`dateiIds()`, uid())", defaut: "même manque que `tankbelegDirektAnlegen|dateiId` (HORS-RESSORT)", note: "le Drehbuch dit juste" },
  "doppelbelegFreigeben|versuchId": { case: "DREHBUCH", source: R("doppelbelegFreigeben: [(v) => v.status === \"offen\""),
    producteur: null,
    defaut: `AUCUNE productrice : un « Tankbeleg abgewiesen » ne naît que d'un dépôt refusé DOPPELBELEG (${zeileVon(KS, "doppelVersuche: [...liste, versuch]")}) ; ${producteurDoppel.length} geste du Drehbuch n'attend ce refus, et ${versucheVus} doppelVersuche dans ${instantanes.length} instantanés. À K4 (fiche de la porte) : poser avant elle un second dépôt du MÊME Beleg (même transaction, même pièce) refusé DOPPELBELEG, et nommer ce geste comme productrice`, note: "le résolveur sait lire la liste ; c'est l'objet qui n'existe jamais" },
  "doppelVersuchVerwerfen|versuchId": { case: "DREHBUCH", source: R("doppelVersuchVerwerfen: [(v) =>"), producteur: null, defaut: "même manque que `doppelbelegFreigeben` ; une productrice suffit aux deux si elle est posée deux fois (l'une libérée, l'autre écartée)", note: "" },
};
// Le champ que nomme la cellule : `id` de rueckzahlung* se lit `rueckzahlungId`.
const cle = (methode, champ) => `${methode}|${champ}`;

// ── POPULATION REGISTRE ────────────────────────────────────────
const SANS_SOURCE = /^\{[a-zA-Z][a-zA-Z0-9]*\}(?:\s*;.*)?$/;
const gs = JSON.parse(lies("src/diagnose/gate-sweep.json"));
const registre = [];
for (const t of gs.tore || []) {
  if (!String(t.porte).startsWith("kraftstoffRepository.")) continue;
  for (const [nom, k] of Object.entries(t.kontrollen || {})) {
    const b = k.banc || {};
    if (b.stand !== "BLOCKED") continue;
    const gr = String((b.beweis || {}).grund || "").replace(/\s+/g, " ").trim();
    if (!gr.includes("décrit sa donnée au lieu de la porter")) continue;
    const m = /ne la rend pas ?: (\S+) = (.+)$/.exec(gr);
    if (!m || !SANS_SOURCE.test(m[2])) continue;
    const methode = t.porte.split(".")[1];
    // le premier champ cité, puis les suivants (« transaktionId = … ; dateiId = … »)
    const champs = [m[1], ...[...m[2].matchAll(/;\s*(\w+) =/g)].map((x) => x[1])];
    registre.push({ porte: t.porte, kontrolle: nom, geste: b.beweis.geste, champs,
      cases: champs.map((c) => (TABLE[cle(methode, c)] || {}).case || null) });
  }
}

// ── POPULATION DREHBUCH (+ ① le ressort) ───────────────────────
const drehbuch = [];
for (const g of GESTEN) {
  if (!String(g.tor || "").startsWith("kraftstoffRepository.")) continue;
  const methode = g.tor.split(".")[1];
  const eingaben = [["eingabe", g.eingabe], ...Object.entries(g.kontrollParameter || {}).map(([n, p]) => [`kontrollParameter.${n}.eingabe`, p && p.eingabe])];
  for (const [ort, e] of eingaben) {
    if (!e || typeof e !== "object") continue;
    const zellen = [];
    for (const [k, v] of Object.entries(e)) {
      if (typeof v === "string" && SANS_SOURCE.test(v)) zellen.push([k, v, `${ort}.${k}`]);
      if (Array.isArray(v)) v.forEach((x, i) => { if (x && typeof x === "object") for (const [k2, v2] of Object.entries(x)) if (typeof v2 === "string" && SANS_SOURCE.test(v2)) zellen.push([k2, v2, `${ort}.${k}.${i}.${k2}`, true]); });
    }
    for (const [k, v, pfad, verschachtelt] of zellen) {
      let r;
      try { r = await gabaritImMonde({ torName: g.tor, feld: k, phrase: v, eingabe: e, sitzung: { name: "M4", drole: "kraftstoff" }, gesteId: g.id, hilfen: { einsatzFinden: async () => ({ monde: "monde vide (preuve de ressort)" }), personVon: () => null } }); }
      catch (x) { r = { refus: `lève : ${x.message}` }; }
      const ressort = r === undefined ? "HORS-RESSORT" : r.id != null ? "RÉSOLU" : r.monde ? "RÈGLE (monde vide)" : "REFUS";
      let regle = TABLE[cle(methode, k)];
      // ④ le champ imbriqué : le banc ne descend pas dans les listes
      if (verschachtelt) regle = { case: "INSTRUMENT", source: null, producteur: "la même Schicht que `schichtId` de premier rang",
        defaut: `le banc ne résout que les champs de PREMIER rang (${zeileVon(AU, "if (!phrase || !istIdFeld(k)) continue;")}) : « ${v} » d'une liste arrive tel quel à la porte, qui le relit (${zeileVon(KS, "map((b) => b && b.schichtId)),")})` };
      drehbuch.push({ geste: g.id, pfad, valeur: v, ressort, case: regle ? regle.case : null });
    }
  }
}

const parCase = (l, f) => l.reduce((o, x) => { for (const c of f(x)) o[c || "NON RANGÉ"] = (o[c || "NON RANGÉ"] || 0) + 1; return o; }, {});
const nonRanges = [...registre.filter((x) => x.cases.some((c) => !c)), ...drehbuch.filter((x) => !x.case)];
const ecarts = [];
if (!registre.length) ecarts.push("aucune cellule SANS-SOURCE kraftstoff au registre : la mesure ne porte sur rien");
if (!rzFaux && !rzCorrige) ecarts.push("la garde de rueckzahlungAnfordern a changé (résolveur, écran ou porte) : la ligne INSTRUMENT rueckzahlung* est à relire");
if (!bewegungFaux && !bewegungCorrige) ecarts.push("la garde de bewegungId a changé (résolveur ou porte) : la ligne INSTRUMENT bewegungStornieren est à relire");
if (rueckzahlungenVues && !rzCorrige) ecarts.push("une Rückzahlung existe au monde du banc : la ligne INSTRUMENT rueckzahlung* est à relire");
if (versucheVus || producteurDoppel.length) ecarts.push("une productrice de doppelVersuche existe désormais : la ligne DREHBUCH versuchId est à relire");
if (drehbuch.some((x) => x.ressort === "HORS-RESSORT" && x.case !== "INSTRUMENT")) ecarts.push("une cellule HORS-RESSORT est rangée ailleurs qu'en INSTRUMENT");
if (nonRanges.length) ecarts.push(`${nonRanges.length} cellules non rangées`);

console.log(JSON.stringify({
  _quoi: "Les cellules SANS-SOURCE de kraftstoff, rangées (M4, 07.11.2026). Aucun chiffre tapé à la main.",
  drehbuchLu: DREHBUCH.replace(RACINE + "/", ""),
  registre: { cellules: registre.length, parCase: parCase(registre, (x) => [...new Set(x.cases)]),
    parPorteChamp: Object.fromEntries(Object.entries(registre.reduce((o, x) => { const k = `${x.porte.split(".")[1]}|${x.champs.join("+")}`; o[k] = (o[k] || 0) + 1; return o; }, {})).sort()) },
  drehbuch: { cellules: drehbuch.length, parCase: parCase(drehbuch, (x) => [x.case]), parRessort: parCase(drehbuch, (x) => [x.ressort]),
    parPorteChamp: Object.fromEntries(Object.entries(drehbuch.reduce((o, x) => { const k = `${x.geste.split("|")[3].split("#")[0].split(".")[1]}|${x.pfad.replace(/^eingabe\./, "")} → ${x.case}`; o[k] = (o[k] || 0) + 1; return o; }, {})).sort()) },
  preuves: { rueckzahlungAnfordern: { resolveur: gardeRzResolveur, ecran: gardeRzEcran, porte: rzPorteDebut >= 0 ? `${KS}:${rzPorteDebut + 1}` : null, porteGardeUnStatut: rzPorteGardeStatut, contradiction: rzFaux },
    bewegungId: { resolveur: gardeResolveur, porte: gardePorte, ecrit: ecritPorte, contradiction: bewegungFaux },
    rueckzahlungen: { instantanes: instantanes.length, vues: rueckzahlungenVues },
    instrumentPose: { bewegungId: bewegungCorrige, rueckzahlungAnfordern: rzCorrige, dateiId: dateiCorrige },
    versuchId: { instantanes: instantanes.length, doppelVersucheVus: versucheVus, gestesQuiAttendentDOPPELBELEG: producteurDoppel.map((g) => g.id) } },
  table: TABLE,
  nonRanges: nonRanges.slice(0, 20),
  ecarts,
  verdict: ecarts.length ? "NON RANGÉ" : "ZÉRO CELLULE NON RANGÉE",
}, null, 1));
process.exitCode = ecarts.length ? 1 : 0;
