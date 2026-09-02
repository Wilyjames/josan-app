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
//  INVARIANTS : IDEMPOTENCE (un geste = un mouvement) · TRACE (le journal
//  AZK doit porter des décisions, pas des frappes) · PANNE (une source
//  illisible ne se remplace pas par du vide en silence).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const VUE = readFileSync(new URL("../components/NachweisTab.jsx", import.meta.url), "utf8");

describe("R02 · l'écran du Stundenzettel et la panne de ses sources", () => {
  it("MESURE — les cinq sources du document passent par une seule requête", () => {
    for (const k of ["antraege:", "verwaltung:", "merk:", "buero:", "bkonfig:"]) {
      expect(VUE, `la requête charge ${k}`).toContain(k);
    }
    expect(VUE).toContain("q.data || { antraege: [], verwaltung: {}, merk: {}, buero: [], bkonfig: {} }");
  });

  it.fails("DÉFAUT — l'erreur de chargement est branchée sur une expression morte", () => {
    expect(VUE, "les deux branches rendent null : rien ne peut s'afficher")
      .not.toContain("{q.isError && toast ? null : null}");
  });

  it.fails("DÉFAUT — aucun garde-fou n'empêche d'imprimer sur des sources illisibles", () => {
    // Il n'existe dans tout le fichier aucune lecture de q.isError, q.isLoading
    // ou q.isPending qui conditionne le rendu du document ou le bouton PDF.
    const gardes = (VUE.match(/q\.(isError|isLoading|isPending|status)/g) || [])
      .filter((s) => s !== "q.isError");
    expect(gardes.length, "au moins un état de chargement gouverne l'affichage")
      .toBeGreaterThan(0);
  });
});

describe("R02 · la correction AZK, geste ou frappe", () => {
  it("MESURE — écrire le Vormonat est un MOUVEMENT tracé, pas un état local", () => {
    expect(VUE).toContain('logEreignis({ domaene: "lohn", aktion: "azk_korrektur"');
    expect(VUE).toContain("await sSet(NACHWEIS_KEY, r.merk)");
    expect(VUE, "le fichier sait que le geste complet est le blur")
      .toMatch(/Le retrait de la correction se[\s\S]{0,12}décide au BLUR, le geste/);
  });

  it.fails("DÉFAUT — chaque frappe écrit le magasin et émet une ligne de journal", () => {
    expect(VUE, "onChange ne doit pas appeler la porte d'écriture")
      .not.toContain('onChange={(e) => { const v = e.target.value; setVormTipp(v); if (v !== "") setVormonat(v); }}');
  });

  it.fails("DÉFAUT — la pose de la correction n'attend pas le geste complet (blur)", () => {
    // `onBlur` ne traite QUE le champ vidé ; la valeur POSÉE, elle, part en
    // cours de frappe. Le blur devrait décider des deux sens.
    expect(VUE).toContain('onBlur={() => { if (vormTipp === "") setVormonat(""); setVormTipp(null); }}');
    const blur = VUE.slice(VUE.indexOf("onBlur={"), VUE.indexOf("onBlur={") + 160);
    expect(blur, "le blur doit poser la valeur, pas seulement la retirer")
      .toMatch(/setVormonat\(vormTipp\)|else setVormonat/);
  });

  it.fails("DÉFAUT — lecture-modification-écriture du magasin entier, sans garde", () => {
    // `sGet(…, {})` rend {} quand la lecture échoue ; `sSet` réécrit alors
    // tout `state:nachweis`, effaçant les corrections des autres Mitarbeiter.
    expect(VUE).toContain("const alt = await sGet(NACHWEIS_KEY, {})");
    const von = VUE.indexOf("const alt = await sGet(NACHWEIS_KEY, {})");
    const bis = VUE.indexOf("await sSet(NACHWEIS_KEY, r.merk)");
    expect(bis, "l'écriture suit la lecture").toBeGreaterThan(von);
    const bloc = VUE.slice(von, bis);
    expect(bloc, "aucune vérification que la lecture a réussi avant de réécrire tout le magasin")
      .toMatch(/if \(!alt\)|alt == null|Object\.keys\(alt\)|q\.isError/);
  });
});

describe("R02 · SAIN — ce que l'écran tient déjà", () => {
  it("le champ vidé rend la main à la chaîne automatique (n°228), au blur", () => {
    expect(VUE).toContain('if (vormTipp === "") setVormonat("")');
    expect(VUE).toContain("const [vormTipp, setVormTipp] = useState(null)");
  });

  it("le PDF porte la marque de son document — Baustelle ou Büro (n°143/n°277)", () => {
    expect(VUE).toContain("bereich: hatBeides || nurBuero ? aktiv : null");
  });

  it("l'échec du PDF est attrapé et dit à l'utilisateur", () => {
    expect(VUE).toContain('catch (e) { toast && toast(tt(e.message || "PDF fehlgeschlagen"), "err"); }');
  });

  it("les tableaux larges défilent dans leur cadre (A9)", () => {
    expect((VUE.match(/className="table-scroll"/g) || []).length).toBeGreaterThanOrEqual(4);
  });
});
