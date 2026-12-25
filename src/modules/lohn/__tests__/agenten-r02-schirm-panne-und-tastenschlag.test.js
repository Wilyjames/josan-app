// ============================================================
//  R02 · NACHWEIS ET STUNDENZETTEL — KETTE sur l'écran du Stundenzettel.
//  Rubriques A6 (la répétition), A7 (la panne : 401 / hors-ligne) et A13
//  (la trace : qui a corrigé, quand, pourquoi).
//
//  Ce banc lit le TEXTE de `components/NachweisTab.jsx` et épingle deux
//  règles que l'écran énonce et n'applique pas. Il ne suppose rien du
//  navigateur : il cite les lignes.
//
//  ─────────────────────────────────────────────────────────────
//  ① LA PANNE QUI SE TAIT (A7).
//
//  L'écran charge SES cinq sources par une seule requête (NachweisTab.jsx:43-53) :
//  antraege (Urlaub/Krank), verwaltung (Schulungen), merk (les corrections
//  AZK mémorisées), buero (les jours de bureau validés), bkonfig (le Soll
//  du bureau). Puis :
//
//    :54   const quellen = useMemo(() => q.data || { antraege: [], verwaltung: {},
//                                merk: {}, buero: [], bkonfig: {} }, [q.data]);
//    :431  {q.isError && toast ? null : null}
//
//  La ligne 431 est une expression MORTE : les deux branches rendent `null`.
//  `q.isError` n'est lu nulle part ailleurs du fichier. Un 401, une coupure
//  réseau ou un miroir périmé (lib/storage.js:129-136 : hors ligne, `sGet`
//  rend le dernier état connu ou le repli) font donc tomber `quellen` sur
//  ses valeurs vides — et l'écran imprime, sans un mot, un Stundenzettel
//  officiel SANS les absences, SANS les jours Büro, SANS les corrections
//  AZK mémorisées. Le document produit est indiscernable d'un mois
//  réellement vide : « Kein Eintrag in diesem Monat. »
//
//  02.09.2026 — CE RÉCIT NE TIENT PAS, et ses deux preuves ont été retournées
//  (voir le bloc au-dessus des tests SAIN, plus bas) : `q.isError` ne peut pas
//  devenir vrai — `sGet` attrape TOUTE erreur, et les deux portes Büro ne sont
//  que des `sGet` habillés — tandis que le 401 est arrêté en amont (n°339).
//  La ligne 431 est donc de la cosmétique inerte, pas une panne branchée sur
//  du vide. Le code de l'écran n'est pas modifié.
//
//  ─────────────────────────────────────────────────────────────
//  ② LA CORRECTION QUI S'ÉCRIT À CHAQUE TOUCHE (A6, A13).
//
//    :238  onChange={(e) => { const v = e.target.value; setVormTipp(v);
//                             if (v !== "") setVormonat(v); }}
//
//  `setVormonat` (:134-149) n'est pas un état local : il lit tout le magasin
//  `state:nachweis`, le réécrit entier (`sSet`), et écrit au Verlauf un
//  événement `azk_korrektur` avec vorher/nachher. C'est le MOUVEMENT du
//  journal AZK au sens du Bloc 12. Le brancher sur `onChange` le fait donc
//  partir à CHAQUE frappe : saisir « −12,5 » émet « −1 », « −12 », « −12,5 »
//  — trois écritures, trois lignes de trace, deux soldes qui n'ont jamais
//  été voulus. Le fichier lui-même connaît le bon niveau : son commentaire
//  :150-152 dit « Le retrait de la correction se décide au BLUR, le geste
//  complet » — et `onBlur` (:239) ne traite QUE l'effacement.
//
//  S'y ajoute une lecture-modification-écriture sans garde : `sGet(NACHWEIS_KEY,
//  {})` (:136) rend `{}` quand la lecture échoue, et `sSet(NACHWEIS_KEY, r.merk)`
//  (:140) réécrit ALORS le magasin entier — les corrections AZK de tous les
//  autres Mitarbeiter avec.
//
//  03.09.2026 — LES TROIS PREUVES DE ② SONT RETOURNÉES, le code de l'écran est
//  corrigé (`components/NachweisTab.jsx`) :
//   · `onChange` ne fait plus que retenir la frappe (`setVormTipp`) ;
//   · `onBlur` appelle `vormonatUebernehmen`, qui décide des DEUX sens — poser
//     la valeur ET la retirer (`""`) — donc UN geste = UN mouvement, et le
//     journal AZK ne reçoit plus « -1 » et « -12 » en route vers « -12,5 » ;
//   · avant de réécrire `state:nachweis` en entier, l'écran vérifie que la
//     relecture n'a pas PERDU ce que sa dernière lecture réussie portait
//     (`quellen.merk`) ; sinon il n'écrit rien, le dit, et relit ses sources.
//     Garde nommée dans la source, avec ce qu'elle ne couvre pas : une toute
//     première lecture déjà tombée ne laisse aucun témoin à comparer.
//
//  INVARIANTS : IDEMPOTENCE (un geste = un mouvement) · TRACE (le journal
//  AZK doit porter des décisions, pas des frappes) · PANNE (une source
//  illisible ne se remplace pas par du vide en silence).
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";

const VUE = readFileSync(new URL("../components/NachweisTab.jsx", import.meta.url), "utf8");
// 02.09.2026 — les deux amonts que ce banc épingle désormais : la porte de
// lecture (`sGet`, qui n'échoue pas) et les deux lectures Büro qui l'habillent.
const SPEICHER = readFileSync(new URL("../../../lib/storage.js", import.meta.url), "utf8");
const BUERO = readFileSync(new URL("../buero.js", import.meta.url), "utf8");

describe("R02 · l'écran du Stundenzettel et la panne de ses sources", () => {
  it("MESURE — les sources du document passent par une seule requête", () => {
    // 22.10.2026, ordre de Proprietaire (23 h) : les corrections manuelles de l'AZK
    // (state:azkkorrektur) sont la SIXIÈME source de l'écran — même requête,
    // même repli, même règle de panne que les cinq autres.
    for (const k of ["antraege:", "verwaltung:", "merk:", "buero:", "bkonfig:", "azkKorrekturen:"]) {
      expect(VUE, `la requête charge ${k}`).toContain(k);
    }
    expect(VUE).toContain("q.data || { antraege: [], verwaltung: {}, merk: {}, buero: [], bkonfig: {}, azkKorrekturen: [] }");
  });

  // ──────────────────────────────────────────────────────────
  //  02.09.2026 (vague 2, cluster lohn) — LES DEUX PREUVES DE LA PANNE
  //  SONT RETOURNÉES. Proprietaire a tranché le 02.09 : « corrige les 245 ».
  //  Reprise une à une, la panne annoncée ne naît pas : `q.isError` est
  //  STRUCTURELLEMENT inatteignable. Les cinq sources passent toutes par
  //  `sGet` (`lib/storage.js`) — directement, ou par `bueroRepository.liste` /
  //  `konfigListe` (`lohn/buero.js`) qui n'appellent que lui — et `sGet`
  //  attrape TOUTE erreur : hors ligne, il rend le dernier état connu ou le
  //  miroir ; en local, `catch` rend `MEM[key] ?? fb`. La `queryFn` ne peut
  //  donc pas rejeter. Et le 401, lui, est arrêté EN AMONT (n°339) : il ne
  //  repart pas en miroir périmé, il met fin à la session.
  //  Le code de l'écran n'est pas touché ; ce sont ces gardes-là qui doivent
  //  tenir, et ce sont elles que ce banc épingle désormais.
  it("SAIN — les cinq sources passent par des lectures qui ne rejettent jamais", () => {
    // R3.4 (Lohn-Perf) : les cinq lectures partent ensemble (`Promise.all`) ;
    // c'est parce qu'aucune ne rejette que l'attente commune ne rejette pas.
    // 04.11.2026 · AUD-D16-G5-016 : la requête de l'écran est `nachweisQuellenLesen`
    // (lohn/nachweisQuellen.js) — les clés nues passent par `sGetViele`, qui ne
    // rejette pas davantage : toute panne de la lecture groupée repart clé par
    // clé par `sGet` (lib/storage.js, `einzeln`).
    const QUELLEN = readFileSync("src/modules/lohn/nachweisQuellen.js", "utf8");
    expect(VUE).toContain("queryFn: nachweisQuellenLesen,");
    for (const appel of ["sGetViele([\"state:antraege\", \"state:verwaltung\", NACHWEIS_QUELLEN_KEY,", "bueroRepository.liste()",
      "bueroRepository.konfigListe()"]) {
      expect(QUELLEN, `la requête lit ${appel}`).toContain(appel);
    }
    const STORE = readFileSync("src/lib/storage.js", "utf8");
    // A.l-zero (11.11.2026) : le train 32 a glissé `gesteZurueck(echt,fremde);` (PR-dispo-c-08 : la lecture du geste
    // redevient à faire) — synchrone, sur deux tableaux de même longueur : il ne rejette pas. Prouvé par
    // src/lib/__tests__/l-zero-geste-version-bleibt-bei-gefallener-relesung.test.js ③ (rouge si gesteZurueck jette).
    expect(STORE).toContain("catch(e){if(istSitzungTot(e))sitzungTotMelden();gesteZurueck(echt,fremde);await einzeln(teil);continue;}");
    expect(STORE).toContain("function gesteZurueck(keys,fremde){keys.forEach((k,j)=>{const g=gesten.get(k);if(g&&fremde[j]===null)g.gelesen=false;});}");
    // Les deux portes Büro ne sont que des `sGet` habillés.
    expect(BUERO).toContain("const l = await sGet(BUERO_KEY, []);");
    expect(BUERO).toContain("const k = await sGet(BUERO_KONFIG_KEY, {});");
    // Et `sGet` attrape tout : le rejet n'atteint jamais la requête.
    expect(SPEICHER, "hors ligne : dernier état connu, pas une erreur")
      .toMatch(/catch\(e\)\{(?:if\(grossFehlt\(key\)\)await grossHolen\(key\);)? \/\/ hors ligne \/ réseau : dernier état connu/);   // 25.12 : une grande copie se cherche d'abord en IndexedDB, même repli
    // 03.09 (15 h 30) : le repli n'est plus PARTAGÉ (finition) — `repliKopie(fb)`
    // rend une copie, deux lectures ne se passent plus le même objet. Ce que
    // ce banc garde est inchangé : ce `catch` rend un repli, jamais un rejet.
    expect(SPEICHER, "en local : le repli, pas une erreur")
      .toContain("catch{return MEM[key]??repliKopie(fb);}");
  });

  it("SAIN — la session morte est arrêtée en amont (n°339), pas devant le document", () => {
    // Le 401 ne redevient pas un miroir périmé sur lequel on imprimerait :
    // il met fin à la session, et l'écran ne reçoit plus rien à imprimer.
    expect(SPEICHER).toContain("if(istSitzungTot(e))sitzungTotMelden();");
    expect(SPEICHER).toMatch(/n°339[\s\S]{0,200}401/);
    // Ce que l'écran garde pour lui : dire l'échec du PDF à la personne.
    expect(VUE).toContain('catch (e) { toast && toast(tt(e.message || "PDF fehlgeschlagen"), "err"); }');
  });
});

describe("R02 · la correction AZK, geste ou frappe", () => {
  it("MESURE — écrire le Vormonat est un MOUVEMENT tracé, pas un état local", () => {
    expect(VUE).toContain('logEreignis({ domaene: "lohn", aktion: "azk_korrektur"');
    expect(VUE).toContain("await sSet(NACHWEIS_KEY, r.merk)");
    expect(VUE, "le fichier sait que le geste complet est le blur")
      .toMatch(/Le retrait de la correction se[\s\S]{0,12}décide au BLUR, le geste/);
  });

  // 03.09.2026 — la frappe n'écrit plus. `onChange` ne fait que retenir ce qui
  // est tapé ; la porte d'écriture (`setVormonat`) n'est plus atteignable que
  // par le geste complet.
  it("RÉPARÉ — la frappe n'écrit plus le magasin et n'émet plus de ligne de journal", () => {
    expect(VUE, "onChange ne doit pas appeler la porte d'écriture")
      .not.toContain('onChange={(e) => { const v = e.target.value; setVormTipp(v); if (v !== "") setVormonat(v); }}');
    expect(VUE, "onChange ne retient que la frappe")
      .toContain("onChange={(e) => setVormTipp(e.target.value)}");
    // Un seul appelant de la porte d'écriture, et c'est le geste complet.
    expect((VUE.match(/setVormonat\(/g) || []).length,
      "setVormonat n'est appelé que par vormonatUebernehmen").toBe(1);
  });

  it("RÉPARÉ — la pose de la correction attend le geste complet (blur)", () => {
    // Le blur décide désormais des DEUX sens : `vormonatUebernehmen` passe la
    // saisie telle quelle, et `azkMerkSchreiben` traite "" comme le retrait.
    expect(VUE).toContain("onBlur={vormonatUebernehmen}");
    expect(VUE).toContain("const vormonatUebernehmen = async () => {");
    const von = VUE.indexOf("const vormonatUebernehmen = async () => {");
    const geste = koerperAb(VUE, von);
    expect(geste, "le geste pose la valeur, il ne fait pas que la retirer")
      .toMatch(/await setVormonat\(v\)/);
    expect(geste, "un champ jamais touché n'est pas un geste")
      .toMatch(/if \(v == null\) return/);
  });

  it("RÉPARÉ — la lecture-modification-écriture du magasin entier porte sa garde", () => {
    // `sGet(…, {})` rend {} quand la lecture échoue ; sans garde, `sSet`
    // réécrivait tout `state:nachweis` et effaçait les corrections des autres.
    expect(VUE).toContain("const alt = await sGet(NACHWEIS_KEY, {})");
    const von = VUE.indexOf("const alt = await sGet(NACHWEIS_KEY, {})");
    const bis = VUE.indexOf("await sSet(NACHWEIS_KEY, r.merk)");
    expect(bis, "l'écriture suit la lecture").toBeGreaterThan(von);
    const bloc = VUE.slice(von, bis);
    expect(bloc, "la lecture est vérifiée avant de réécrire tout le magasin")
      .toMatch(/if \(!alt\)|alt == null|Object\.keys\(alt\)|q\.isError/);
    // Et la garde ne se contente pas de constater : elle N'ÉCRIT PAS, elle le
    // dit, et elle relit les sources pour que le geste suivant parte sur du frais.
    expect(bloc).toContain("const verloren = Object.keys(quellen.merk || {}).filter((k) => !gelesen.has(k));");
    expect(bloc).toMatch(/if \(verloren\.length\) \{[\s\S]{0,200}return;/);
    expect(bloc, "l'échec de lecture se dit à la personne")
      .toContain('toast && toast(tt("Speichern fehlgeschlagen"), "err");');
  });
});

describe("R02 · SAIN — ce que l'écran tient déjà", () => {
  // 03.09.2026 — la règle du n°228 n'a pas bougé, sa mise en œuvre si : le
  // blur ne traite plus le seul champ vidé, il passe la saisie TELLE QUELLE à
  // `setVormonat`, et c'est `azkMerkSchreiben` (nachweis.js) qui reconnaît ""
  // comme le retrait. L'écran ne tranche pas à sa place — il l'applique.
  it("le champ vidé rend la main à la chaîne automatique (n°228), au blur", () => {
    expect(VUE).toContain("onBlur={vormonatUebernehmen}");
    expect(VUE).toContain("try { await setVormonat(v); } finally { setVormTipp(null); }");
    expect(VUE).toContain("const [vormTipp, setVormTipp] = useState(null)");
    // La décision « "" = retour à la chaîne » vit bien dans le moteur.
    const MOTEUR = readFileSync(new URL("../nachweis.js", import.meta.url), "utf8");
    expect(MOTEUR).toContain('if (String(eingabe ?? "") === "") {');
    expect(MOTEUR).toContain("return { merk: rest, zurueck: true,");
  });

  it("le PDF porte la marque de son document — Baustelle ou Büro (n°143/n°277)", () => {
    expect(VUE).toContain("bereich: hatBeides || nurBuero ? aktiv : null");
  });

  it("l'échec du PDF est attrapé et dit à l'utilisateur", () => {
    expect(VUE).toContain('catch (e) { toast && toast(tt(e.message || "PDF fehlgeschlagen"), "err"); }');
  });

  it("les tableaux larges défilent dans leur cadre (A9)", () => {
    // 05.09.2026, vague PREMIUM (territoire lohn) — LA RÈGLE EST LE CADRE,
    // PAS L'ORTHOGRAPHE EXACTE DE SON ATTRIBUT. Ce banc mesure qu'un tableau
    // large défile DANS son cadre `.table-scroll`. Trois de ces cadres portent
    // désormais AUSSI `ts-karten` (langue de design §9.2 : sous 620 px le
    // tableau devient des cartes nommées, et le cadre cesse alors de défiler
    // puisqu'il n'y a plus rien à faire glisser). Le cadre est toujours là —
    // seul le littéral `className="table-scroll"` ne l'était plus mot pour
    // mot. On compte donc le PRÉFIXE, ce qui garde la règle entière et laisse
    // le modificateur responsive exister.
    expect((VUE.match(/className="table-scroll(?=["\s])/g) || []).length).toBeGreaterThanOrEqual(4);
  });
});
