// ============================================================
//  BUGS-947 · L07 — LE FUHRPARK, LES PETITES PORTES SANS BOUCHE.
//
//  Neuf defauts du bas du lot, tous dans `FuhrparkBereich.jsx`. Aucun ne perd
//  d argent ; tous laissent l homme devant un ecran qui ne dit rien, ou un
//  octet que personne ne reclamera plus.
//
//  S134-1  `saveFile` posait l octet sous un `dateiId` NEUF a chaque essai,
//          avant la ligne de metadonnees : un refus suivi d un second clic
//          laissait le premier octet dans le magasin, sans une ligne qui le
//          nomme. L id suit desormais la regle de la clef d envoi d a cote.
//  S134-2  les DEUX `oeffnen` (Fahrzeugpostfach, signature du protocole)
//          attendaient `getFile` sans `catch` : magasin muet, ecran muet.
//  S134-3  `fahrzeugDokumentLoeschen` sans `catch` : le document restait et
//          l homme croyait l avoir retire.
//  S134-7  REJETE — voir la clause ⑦, qui porte sa preuve.
//  S135-1  les trois destructeurs (Ereignis, Versicherung, Kfz-Kosten)
//          attendaient leur porte sans `catch`.
//  S135-2  `onFile` capturait `form` AVANT ses deux attentes et le reecrivait
//          ensuite : ce qui etait tape pendant le depot disparaissait.
//  S135-4  « Kosten schatzen » sur un champ vide : `zahl(undefined)` rend NaN,
//          `zahl("")` rend null, et la panne passait en « geschaetzt » sans
//          chiffre.
//  S136-2  le toast du formulaire vehicule lisait `e.message` tout court : un
//          rejet portant une chaine nue donnait un toast VIDE, un rejet `null`
//          jetait DANS le catch et laissait `busy` accroche.
//  S136-3  `monthKey(new Date())` etait frappe DANS un `useMemo` et absent de
//          ses dependances : une session ouverte par-dessus le 1er du mois
//          gardait les chiffres du mois d avant.
//
//  CES NEUF DEFAUTS SONT DANS LE RENDU D UN COMPOSANT, et l environnement de
//  test de cette maison est `node` — pas de DOM. Les clauses lisent donc la
//  SOURCE, comme le fait la maison elle-meme (`agenten-datumfeld.test.jsx`,
//  `agenten-responsive-fahrten.test.jsx`). Ce qui peut etre rejoue pour de
//  vrai l est : la clause ⑧ rejoue l expression EXACTE de la garde S135-4.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const RACINE = process.cwd();
const lies = (rel) => fs.readFileSync(path.join(RACINE, rel), "utf8");
const SRC = lies("src/modules/fuhrpark/components/FuhrparkBereich.jsx");
const STYLES = lies("src/styles.js");

// Le corps d une fonction nommee, de sa fleche jusqu au `};` de sa colonne.
function korper(src, kopf, nach = 0) {
  const i = src.indexOf(kopf, nach);
  expect(i, `introuvable : ${kopf}`).toBeGreaterThan(-1);
  const j = src.indexOf("\n  };", i);
  expect(j, `fin introuvable : ${kopf}`).toBeGreaterThan(i);
  return src.slice(i, j);
}

describe("BUGS-947 L07 — Fuhrpark, les petites portes (S134 / S135 / S136)", () => {
  it("① S134-1 : l octet du Fahrzeugpostfach garde SON id tant que l envoi n a pas abouti", () => {
    const up = korper(SRC, "const upload = async (e) => {");
    // Plus de `dateiId` frappe sur place : il vient du garde-id.
    expect(up, "S134-1 : un id neuf a chaque essai laisse un octet orphelin")
      .not.toMatch(/const dateiId = "file-" \+ Date\.now\(\)/);
    expect(up, "S134-1 : l id vient du garde, comme la clef d envoi d a cote")
      .toMatch(/const dateiId = dokDatei\(\);/);
    // Le garde existe, memorise, et ne repose qu APRES le succes.
    expect(SRC, "S134-1 : le garde-id du depot")
      .toMatch(/const dokDateiRef = useRef\(null\);/);
    expect(SRC, "S134-1 : l id est memorise, pas retire a chaque appel")
      .toMatch(/dokDateiRef\.current = dokDateiRef\.current\s*\n?\s*\|\| \("file-"/);
    // La remise a zero est APRES `fahrzeugDokumentAnlegen`, dans le chemin du
    // succes — jamais dans le `catch`, sinon le second essai repartirait neuf.
    const pose = up.indexOf("fahrzeugDokumentAnlegen");
    const remise = up.indexOf("dokDateiRef.current = null");
    const faellt = up.indexOf("} catch");
    expect(remise, "S134-1 : l id ne retombe qu apres la ligne de metadonnees")
      .toBeGreaterThan(pose);
    expect(remise, "S134-1 : l id ne retombe PAS dans le catch").toBeLessThan(faellt);
  });

  it("② S134-2 : les deux `oeffnen` nomment le refus du magasin", () => {
    const a = korper(SRC, "const oeffnen = async (d) => {");
    expect(a, "S134-2 (Fahrzeugpostfach) : `getFile` est garde").toMatch(/try \{/);
    expect(a, "S134-2 (Fahrzeugpostfach) : et le refus se dit").toMatch(/catch \(err\)[\s\S]*toast/);
    const b = korper(SRC, "const oeffnen = async (p) => {");
    expect(b, "S134-2 (signature du protocole) : `getFile` est garde").toMatch(/try \{/);
    expect(b, "S134-2 (signature du protocole) : et le refus se dit").toMatch(/catch \(err\)[\s\S]*toast/);
    // Aucun `await getFile` ne reste nu dans tout l ecran — les deux sites
    // nommes par l audit, ET les deux autres que la meme ronde a trouves
    // (`anhangOeffnen`, `rechnungOeffnen`, hors liste, meme defaut).
    //
    // 23.10.2026 — CE POINT COMPTAIT « QUATRE », ET QUATRE ETAIT UN CHIFFRE,
    // PAS LA REGLE. Le rapport du lot le dit lui-meme : « une clause verifie
    // qu il n en reste AUCUN » (RAPPORT-L07, S134-2 etendu). Or les deux
    // lecteurs trouves en chemin viennent de passer a l autorite du geste
    // d ouverture (`components/dateiAnsicht.js`, Wortlaut du 23.10 : un clic
    // qui dit « ouvrir » doit ouvrir), qui porte le `try`/`catch` et le toast
    // UNE fois pour tous ses appelants — et qui est jouee pour de vrai, avec
    // un magasin qui refuse, par
    // `components/__tests__/wortlaut-ein-klick-der-oeffnet-lud-still-herunter`.
    // Ils ne lisent donc plus d octet ICI. Le compte fige aurait rougi sur un
    // ecran DEVENU PLUS SUR, et un lecteur presse l aurait « repare » en
    // ecrivant 2 — le meme piege, repose pour le prochain correctif.
    //
    // CE QUI EST TENU EST DONC LE CRITERE, en deux moities qui se tiennent :
    //  ① aucun `await getFile` de cet ecran hors d un `try` — vrai pour
    //    zero lecteur comme pour dix ;
    //  ② et les gestes qui ont QUITTE cet ecran passent bien par l autorite,
    //    sinon « plus aucun lecteur nu » serait vrai d un ecran qui aurait
    //    simplement perdu sa bouche en route.
    const stellen = [...SRC.matchAll(/await getFile\(/g)];
    for (const m of stellen) {
      const avant = SRC.slice(0, m.index);
      expect(avant.lastIndexOf("try {"), `S134-2 : \`await getFile\` hors de tout try (offset ${m.index})`)
        .toBeGreaterThan(avant.lastIndexOf("catch ("));
    }
    expect(SRC, "S134-2 : l autorite du geste d ouverture est bien celle de la maison")
      .toContain('useDateiAnsicht } from "../../../components/dateiAnsicht.js"');
    for (const geste of ["const anhangOeffnen = ", "const rechnungOeffnen = "]) {
      const i = SRC.indexOf(geste);
      expect(i, `S134-2 : le geste \`${geste.trim()}\` existe toujours`).toBeGreaterThan(0);
      expect(SRC.slice(i, SRC.indexOf(";", i) + 1),
        `S134-2 : \`${geste.trim()}\` lit par l autorite, qui porte sa bouche`)
        .toContain("ansicht.oeffnen(");
    }
  });

  it("③ S134-3 : retirer un document du Fahrzeugpostfach dit son refus", () => {
    const l = korper(SRC, "const loeschen = async (d) => {");
    expect(l, "S134-3 : la porte est gardee").toMatch(/try \{\s*\n\s*await fp\.fahrzeugDokumentLoeschen/);
    expect(l, "S134-3 : et son refus se nomme").toMatch(/catch \(err\)[\s\S]*toast/);
  });

  it("④ S135-1 : les TROIS destructeurs disent leur refus", () => {
    for (const [nom, re] of [
      ["ereignisLoeschen", /try \{\s*\n\s*await fp\.ereignisLoeschen\([\s\S]{0,200}?catch \(err\)[\s\S]{0,160}?toast/],
      ["versicherungLoeschen", /try\{await fp\.versicherungLoeschen\([\s\S]{0,200}?catch\(err\)[\s\S]{0,160}?toast/],
      ["kfzKostenLoeschen", /try \{\s*\n\s*await fp\.kfzKostenLoeschen\([\s\S]{0,200}?catch \(err\)[\s\S]{0,160}?toast/],
    ]) expect(SRC, `S135-1 : \`${nom}\` sans bouche`).toMatch(re);
    // Et aucun de ces trois appels ne reste hors d un try.
    for (const appel of ["fp.ereignisLoeschen(", "fp.versicherungLoeschen(", "fp.kfzKostenLoeschen("]) {
      let i = SRC.indexOf(appel);
      while (i > -1) {
        // (la facade de hooks en bas de fichier n est pas un appel d ecran)
        const zeile = SRC.slice(SRC.lastIndexOf("\n", i) + 1, SRC.indexOf("\n", i));
        if (/=>\s*fpRoh\./.test(zeile)) { i = SRC.indexOf(appel, i + 1); continue; }
        expect(SRC.slice(Math.max(0, i - 400), i), `S135-1 : ${appel} hors de tout try`)
          .toMatch(/try\s*\{[^}]*$/s);
        i = SRC.indexOf(appel, i + 1);
      }
    }
  });

  it("⑤ S135-2 : le fichier joint n ecrase pas ce qui a ete tape pendant son depot", () => {
    const f = korper(SRC, "const onFile = async (e) => {");
    expect(f, "S135-2 : `form` capture avant les attentes etait reecrit par-dessus la saisie")
      .not.toMatch(/setForm\(\{ \.\.\.form,/);
    expect(f, "S135-2 : les deux champs du fichier s ajoutent a l etat COURANT")
      .toMatch(/setForm\(\(prev\) => \(\{ \.\.\.\(prev \|\| \{\}\), dateiId, fname: prep\.name \}\)\);/);
  });

  it("⑥ S136-3 : le mois des chiffres d efficacite compte dans les dependances", () => {
    const i = SRC.indexOf("const effizienzDaten = useMemo(");
    expect(i).toBeGreaterThan(-1);
    const memo = SRC.slice(i, SRC.indexOf(");", SRC.indexOf("[fp.fahrzeuge", i)));
    expect(memo, "S136-3 : le mois ne doit plus etre frappe DANS le memo")
      .not.toMatch(/monat: monthKey\(new Date\(\)\)/);
    expect(memo, "S136-3 : il vient d une valeur calculee dehors")
      .toMatch(/monat: effizienzMonat/);
    expect(memo, "S136-3 : et cette valeur est dans les deps")
      .toMatch(/\[fp\.fahrzeuge, fp\.ereignisse, fp\.kfzKosten, fp\.zuordnungen, effizienzMonat\b[^\]]*\]/);
    expect(SRC, "S136-3 : le mois est lu dehors, a chaque rendu")
      .toMatch(/const effizienzMonat = monthKey\(new Date\(\)\);/);
  });

  it("⑦ S134-7 REJETE — `data-label` EST la grammaire de la maison, preuve en main", () => {
    // Le defaut demandait de renommer `data-label` en `data-lbl` sur les
    // cellules de WartungTab, au motif que seule `td[data-lbl]:before` porte
    // un `content`. C EST FAUX : une seconde regle, posee plus bas donc
    // gagnante, donne son `content` a `data-label`.
    expect(STYLES, "preuve 1 : la regle qui rend l etiquette depuis data-label")
      .toMatch(/\.tbl\.tbl-karten tbody td\[data-label\]:before\{content:attr\(data-label\)/);
    // Et le banc de la maison EXIGE `data-label` sur chaque cellule-carte :
    // appliquer le correctif demande rendrait ce banc rouge.
    const banc = lies("src/modules/fuhrpark/__tests__/agenten-responsive-fahrten.test.jsx");
    expect(banc, "preuve 2 : le banc responsive exige data-label sur chaque cellule")
      .toMatch(/data-label=/);
    expect(banc, "preuve 3 : et il exige la regle CSS sur data-label")
      .toMatch(/td\\\[data-label\\\]:before\\\{content:attr\\\(data-label\\\)/);
    // Les cellules de WartungTab gardent donc leur `data-label`.
    const i = SRC.indexOf('data-anker="fp.tuev-alle"');
    expect(i).toBeGreaterThan(-1);
    const abschnitt = SRC.slice(i, SRC.indexOf("</section>", i));
    expect(abschnitt, "S134-7 : la table TUV garde la grammaire du banc")
      .toMatch(/data-label=\{tt\("Fahrzeug"\)\}/);
    expect(abschnitt, "S134-7 : aucune cellule n a ete renommee en data-lbl")
      .not.toMatch(/data-lbl=/);
  });

  it("⑧ S135-4 : « Kosten schatzen » refuse un champ vide — l expression rejouee", () => {
    // La garde posee, lue dans la source.
    // AUD-D10-302 (04.11.2026) : la garde est devenue `async` (Rückfrage au-delà du seuil, après la même porte).
    const g = korper(SRC, "const panneSchaetzen = async (e) => {");
    expect(g, "AUD-D10-302 : la Rückfrage vient APRÈS la porte du chiffre").toMatch(/return; \} if \(!await plausibelBestaetigt\(kostenPlausibelFrage\(k\)\)\) return;/);
    expect(g, "S135-4 : le montant est lu AVANT la porte").toMatch(/const k = zahl\(schaetzung\[e\.id\]\);/);
    expect(g, "S135-4 : un non-nombre ou un negatif ne passe pas")
      .toMatch(/if \(!Number\.isFinite\(k\) \|\| k < 0\) \{[\s\S]*?toast[\s\S]*?return; \}/);
    expect(g, "S135-4 : le statut n avance qu avec le chiffre lu")
      .toMatch(/panneAktion\(e\.id, \{ panneStatus: "geschaetzt", kosten: k \}\)/);
    // Le bouton passe par la garde, plus par l appel nu.
    expect(SRC, "S135-4 : le bouton ne doit plus appeler panneAktion directement")
      .not.toMatch(/panneAktion\(e\.id, \{ panneStatus: "geschaetzt", kosten: zahl\(/);
    expect(SRC, "S135-4 : le bouton passe par la garde")
      .toMatch(/data-anker="fuhrpark-panne-schaetzen"[\s\S]{0,80}onClick=\{\(\) => panneSchaetzen\(e\)\}/);
    // ET LA LECTURE ELLE-MEME, rejouee avec le `zahl` EXACT de cet ecran :
    // c est ce qui prouve que NaN et null passaient.
    const z = SRC.slice(SRC.indexOf("const zahl = (s) =>"), SRC.indexOf("const zahl = (s) =>") + 260);
    const baue = new Function("clean", "return " + z.slice(z.indexOf("(s)"), z.indexOf("};") + 1));
    const zahl = baue((v) => String(v == null ? "" : v).trim());
    for (const [roh, was] of [[undefined, "champ jamais touche"], ["", "champ vide"], ["  ", "des espaces"], ["abc", "du texte"]]) {
      const k = zahl(roh);
      expect(Number.isFinite(k) && k >= 0, `S135-4 : ${was} ne doit pas passer la garde`).toBe(false);
    }
    for (const [roh, soll] of [["120", 120], ["120,50", 120.5], ["1.234,56", 1234.56], ["0", 0]]) {
      const k = zahl(roh);
      expect(Number.isFinite(k) && k >= 0, `S135-4 : « ${roh} » doit passer`).toBe(true);
      expect(k).toBeCloseTo(soll, 6);
    }
  });

  it("⑨ S136-2 : le formulaire vehicule ne crie jamais dans le vide", () => {
    // Deux `tuSpeichern` dans ce fichier : celui du formulaire VEHICULE est
    // celui qui lit `f.verbrauch`.
    const t = korper(SRC, "const tuSpeichern = async () => {",
      SRC.indexOf("const tuSpeichern = async () => {",
        SRC.indexOf("const tuSpeichern = async () => {") + 1));
    expect(t, "S136-2 : `tt(e.message)` nu donnait un toast VIDE, et jetait sur un rejet null")
      .not.toMatch(/toast && toast\(tt\(e\.message\), "err"\);/);
    expect(t, "S136-2 : le toast porte la meme phrase de repli que le champ")
      .toMatch(/toast && toast\(tt\(e && e\.message \? e\.message : "Fahrzeug nicht gespeichert"\), "err"\);/);
    // Et le champ garde la sienne.
    expect(t, "S136-2 : le champ aussi")
      .toMatch(/setFehler\(klartextBreit\(tt\(e && e\.message \? e\.message : "Fahrzeug nicht gespeichert"\)\)\);/);   // T44-I1 : le champ passe par klartextBreit (fehler:klartext_breit, AUS = identité)
  });
});
