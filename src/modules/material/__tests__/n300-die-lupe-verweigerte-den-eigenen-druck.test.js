// ============================================================
//  n°300 — LA LOUPE REFUSAIT LE CODE QUE L'IMPRIMEUSE VENAIT D'ÉCRIRE.
//
//  MESURÉ EN PRODUCTION LE 20.08, chunk `index-D2VB697X.js`, différentiel à
//  deux états dans « 🔎 Suche in der ganzen App », relu à `input.value` et
//  au texte du modal :
//
//    A — « M-DAFD86 »      → 1 résultat :
//        « 📦 P-TEST40-Kegel · Material · M-DAFD86 · 4 im Lager · T12-C »
//    B — « M-DAFD86-002 »  → « Nichts gefunden. », ZÉRO ligne.
//
//  Or « M-DAFD86-002 » est le texte que l'application a imprimé ELLE-MÊME
//  sous le QR (n°299), que le champ de scan accepte sans broncher (n°287),
//  et que le salarié lit sur sa propre fiche. Trois surfaces le refusaient.
//
//  FAMILLE (ii) — une valeur que personne ne lit. Et ce n'est pas un champ
//  oublié dans la botte de foin : le moteur est en sous-chaîne STRICTE, donc
//  « m-dafd86 » ne contiendra jamais « m-dafd86-002 », quoi qu'on y mette.
//  La question est une RÉSOLUTION, et elle a déjà une autorité.
//
//  BALAYAGE DE FAMILLE — sur le MOTIF (« une recherche qui compare des
//  chaînes à `matArtikelCode` »), pas sur les fichiers nommés par la file.
//  La ligne en citait DEUX ; le motif en rend TROIS, et la troisième est
//  l'écran qui IMPRIME l'étiquette (`MaterialVerfolgung`, filtre l. 245).
//  C'est la leçon du n°299, rejouée.
//
//  DEUX ÉTAGES.
//
//  UNIT  — `scanTreffer` : ce que le lecteur résout, et ce qu'il ne résout
//          pas ; plus la non-régression complète de `scanArtikel`, qui n'est
//          plus qu'une lecture de ce verdict.
//  KETTE — les vrais modules voisins, dans les DEUX sens :
//          · amont  `material/logic.js#matEinheitCode` (l'imprimeuse)
//                   → `lib/globalSuche.js#sucheAlles` (la loupe) ;
//          · aval   `sucheAlles` → le `ziel` que `legacy/App.jsx` remet à
//                   `MaterialVerfolgung#openEinheit` ;
//          · et le verrou `allow`, parce qu'une recherche est une PORTE.
//
//  VALEURS ATTENDUES — elles ne viennent pas du code mesuré : les chaînes
//  « M-DAFD86 » / « M-DAFD86-002 » sont celles PHOTOGRAPHIÉES à l'écran, et
//  la règle du suffixe est celle du Wortlaut du QR par unité (19.07), déjà
//  portée par `matEinheitCode`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
// L'autorité est prise LÀ OÙ SES CONSOMMATEURS LA PRENNENT : `scanTreffer`
// franchit la porte publique du module (les surfaces de recherche vivent
// dehors), `scanArtikel` reste interne — son seul écran, `MaterialScan.jsx`,
// le lit dans `logic.js`.
import { scanTreffer, matEinheitCode, matArtikelCode, scanArtikelId } from "../index.js";
import { scanArtikel } from "../logic.js";
import { sucheAlles } from "../../../lib/globalSuche.js";

// L'id réel de l'article de production : `matArtikelCode` en garde les 6
// derniers caractères → « M-DAFD86 », la chaîne lue à l'écran.
const KEGEL = { id: "p-test40-kegel-dafd86", name: "P-TEST40-Kegel", kategorie: "sicherung", bestand: 4 };
const HELM = { id: "std-helm-weiss", name: "Helm weiß", kategorie: "psa", bestand: 9 };
// Les deux collisions livrées avec les Stammdaten (n°287) : même code court.
const FA_MAGNET = { id: "std-fa-magnet", name: "FA Magnet", kategorie: "sonstiges", bestand: 2 };
const GLEISMAGNET = { id: "std-gleismagnet", name: "Gleismagnet", kategorie: "sonstiges", bestand: 3 };

const INVENTAR = [KEGEL, HELM, FA_MAGNET, GLEISMAGNET];

const quellen = (extra = {}) => ({
  sd: { mitarbeiter: [], kunden: [] },
  weeks: [],
  material: { inventar: INVENTAR, bewegungen: [] },
  antraege: [],
  allow: ["material", "matverfolgung", "plan", "stamm"],
  ...extra,
});

const materialTreffer = (res) => res.filter((r) => r.ic === "📦");

describe("n°300 — la loupe doit trouver ce que le lecteur résout", () => {
  // ---------------------------------------------------------- UNIT
  it("① le code d'article seul se résout, sans numéro d'unité", () => {
    const t = scanTreffer("M-DAFD86", INVENTAR);
    expect(t.artikel.map((a) => a.id), "un seul article").toEqual([KEGEL.id]);
    expect(t.ids.has(KEGEL.id)).toBe(true);
    expect(t.einheitNr, "aucune unité n'a été tapée").toBeNull();
  });

  it("② le code d'UNITÉ imprimé se résout — article ET numéro", () => {
    // La chaîne exacte lue sur la planche d'étiquettes le 20.08.
    const t = scanTreffer("M-DAFD86-002", INVENTAR);
    expect(t.artikel.map((a) => a.id), "le même article").toEqual([KEGEL.id]);
    expect(t.einheitNr, "l'unité que l'homme a tapée").toBe(2);
  });

  it("③ ce qui ne désigne rien ne désigne toujours rien", () => {
    for (const rien of ["", "   ", "M-ZZZZZZ", "M-ZZZZZZ-004", null, undefined]) {
      const t = scanTreffer(rien, INVENTAR);
      expect(t.artikel, `« ${rien} »`).toEqual([]);
      expect(t.ids.size).toBe(0);
      expect(t.einheitNr).toBeNull();
    }
  });

  it("④ un code ambigu rend SES DEUX candidats — la loupe liste là où le lecteur refuse", () => {
    // n°287 : `M-MAGNET` désigne deux articles livrés. Le lecteur doit refuser
    // en les nommant ; la recherche, elle, les montre — montrer les deux,
    // c'est déjà les nommer, et c'est l'homme qui tranche.
    const t = scanTreffer("M-MAGNET-003", INVENTAR);
    expect(t.artikel.map((a) => a.id).sort(), "les deux").toEqual([FA_MAGNET.id, GLEISMAGNET.id].sort());
    expect(t.einheitNr).toBe(3);

    const verdikt = scanArtikel("M-MAGNET-003", INVENTAR);
    expect(verdikt.artikelId, "le lecteur ne choisit JAMAIS").toBeNull();
    expect(verdikt.mehrdeutig.sort(), "…il les nomme").toEqual(["FA Magnet", "Gleismagnet"]);
  });

  it("⑤ NON-RÉGRESSION `scanArtikel` — le juge rend les mêmes verdicts qu'avant", () => {
    // Le corps de `scanArtikel` a été remplacé par une lecture de
    // `scanTreffer` : ses quatre portes doivent répondre à l'identique.
    expect(scanArtikel("", INVENTAR), "vide").toBeNull();
    expect(scanArtikel("M-ZZZZZZ", INVENTAR), "inconnu").toBeNull();
    expect(scanArtikel(KEGEL.id, INVENTAR), "id complet")
      .toEqual({ artikelId: KEGEL.id, einheitNr: null, mehrdeutig: [] });
    expect(scanArtikel("M-DAFD86", INVENTAR), "code court")
      .toEqual({ artikelId: KEGEL.id, einheitNr: null, mehrdeutig: [] });
    expect(scanArtikel("M-DAFD86-007", INVENTAR), "code d'unité")
      .toEqual({ artikelId: KEGEL.id, einheitNr: 7, mehrdeutig: [] });
    expect(scanArtikel("?mat=" + KEGEL.id + "&unit=5", INVENTAR), "deep-link + unit")
      .toEqual({ artikelId: KEGEL.id, einheitNr: 5, mehrdeutig: [] });
    expect(scanArtikelId("M-DAFD86-002", INVENTAR), "le raccourci suit").toBe(KEGEL.id);
    // Un article dont l'id finit VRAIMENT par « -002 » garde la priorité sur
    // la lecture « suffixe d'unité » — l'ordre des portes est inchangé.
    const echt = { id: "kabel-002", name: "Kabel 002", kategorie: "sonstiges" };
    expect(scanArtikel("kabel-002", [echt, KEGEL]))
      .toEqual({ artikelId: "kabel-002", einheitNr: null, mehrdeutig: [] });
  });

  // ---------------------------------------------------------- KETTE
  it("⑥ AMONT — ce que l'imprimeuse écrit, la loupe le trouve (le cas de production)", () => {
    // Le texte n'est pas recopié : il vient de l'autorité d'écriture.
    const gedruckt = matEinheitCode(KEGEL, 2);
    expect(gedruckt, "la chaîne photographiée").toBe("M-DAFD86-002");

    const res = materialTreffer(sucheAlles(gedruckt, quellen()));
    expect(res.length, "ROUGE AVANT LE CORRECTIF : 0").toBe(1);
    expect(res[0].titel).toBe("P-TEST40-Kegel");
  });

  it("⑦ le résultat DIT l'unité — un article muet serait un demi-refus", () => {
    const res = materialTreffer(sucheAlles("M-DAFD86-002", quellen()));
    expect(res[0].sub, "le code d'unité, pas le code d'article").toContain("M-DAFD86-002");
    // …et le texte affiché est bien celui de l'autorité, au caractère près.
    expect(res[0].sub.startsWith(matEinheitCode(KEGEL, 2))).toBe(true);
  });

  it("⑧ AVAL — l'unité voyage jusqu'à la cible que l'écran consomme", () => {
    const mit = materialTreffer(sucheAlles("M-DAFD86-002", quellen()))[0];
    expect(mit.ziel, "`einheitNr` est ce que `openEinheit` attend")
      .toEqual({ matId: KEGEL.id, einheitNr: 2 });
    // Sans unité tapée, la cible est EXACTEMENT celle d'avant — pas de champ
    // fantôme que personne n'aurait demandé.
    const ohne = materialTreffer(sucheAlles("M-DAFD86", quellen()))[0];
    expect(ohne.ziel).toEqual({ matId: KEGEL.id });
    expect(ohne.sub.startsWith(matArtikelCode(KEGEL)), "et la ligne ne bouge pas").toBe(true);
  });

  it("⑨ AVAL — le maillon existe VRAIMENT dans l'écran : App.jsx remet l'unité", () => {
    // Famille (iii) évitée : une valeur juste qu'aucune main ne transporte
    // reste inerte. Les deux sites de navigation la remettaient à `null`.
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    const jeter = app.match(/setMatDeepId\(z\.matId\);setMatDeepUnit\(null\)/g) || [];
    expect(jeter, "plus aucun site ne jette l'unité de la recherche").toEqual([]);
    const reichen = app.match(/setMatDeepId\(z\.matId\);setMatDeepUnit\(z\.einheitNr\|\|null\)/g) || [];
    expect(reichen.length, "les DEUX portes : Dispo et Mitarbeiter").toBe(2);
    // …et le consommateur final lit bien ce drapeau.
    const verf = readFileSync("src/modules/material/components/MaterialVerfolgung.jsx", "utf8");
    expect(verf).toMatch(/setAktivEinheit\(openEinheit\)/);
  });

  it("⑩ LA PORTE — une recherche reste un verrou, pas une fuite", () => {
    // Convention établie (szenario.17 ②) : le résultat s'affiche, mais il
    // n'est pas cliquable. Un résultat trouvé PAR LE SCAN ne doit pas ouvrir
    // une vue de plus qu'un résultat trouvé par sous-chaîne.
    const ohne = materialTreffer(sucheAlles("M-DAFD86-002", quellen({ allow: [] })));
    expect(ohne.length, "il est trouvé…").toBe(1);
    expect(ohne[0].view, "…et il n'ouvre rien").toBeNull();

    const nurVerfolgung = materialTreffer(sucheAlles("M-DAFD86-002", quellen({ allow: ["matverfolgung"] })));
    expect(nurVerfolgung[0].view, "repli sur la seule vue permise").toBe("matverfolgung");
    // Exactement le même verrou que par la voie ordinaire.
    const gleich = materialTreffer(sucheAlles("M-DAFD86", quellen({ allow: ["matverfolgung"] })));
    expect(gleich[0].view).toBe("matverfolgung");
  });

  it("⑪ la loupe n'a pas été ÉLARGIE : ce qui ne trouvait rien ne trouve toujours rien", () => {
    expect(materialTreffer(sucheAlles("M-ZZZZZZ-002", quellen())), "code inconnu").toEqual([]);
    // Les voisins non-matériel sont intacts : aucun article ne remonte sur un
    // mot qui ne le désigne pas.
    const res = materialTreffer(sucheAlles("helm", quellen()));
    expect(res.map((r) => r.titel), "la sous-chaîne fait toujours son travail").toEqual(["Helm weiß"]);
    // Un code ambigu avec unité ramène les DEUX, jamais un seul en silence.
    expect(materialTreffer(sucheAlles("M-MAGNET-003", quellen())).map((r) => r.titel).sort())
      .toEqual(["FA Magnet", "Gleismagnet"]);
  });

  it("⑫ GARDE DE FAMILLE — plus une seule surface de recherche n'ignore le code d'unité", () => {
    // Le motif, pas la liste de fichiers de la ligne de file : toute
    // recherche qui compare une saisie à `matArtikelCode` doit AUSSI
    // interroger l'autorité de lecture.
    const flaechen = [
      "src/lib/globalSuche.js",
      "src/components/MaSearch.jsx",
      "src/modules/material/components/MaterialVerfolgung.jsx",
    ];
    const taub = [];
    for (const f of flaechen) {
      const src = readFileSync(f, "utf8");
      if (!/scanTreffer/.test(src)) taub.push(f);
    }
    expect(taub, `surfaces sourdes au code imprimé : ${taub.join(" · ")}`).toEqual([]);
  });
});
