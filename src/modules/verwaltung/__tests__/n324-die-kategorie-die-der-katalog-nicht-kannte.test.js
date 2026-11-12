// ============================================================
//  DEFAUT n324 — LA CATEGORIE QUE LE CATALOGUE NE CONNAIT PAS (21.08.2026).
//
//  CE QUI ETAIT CASSE, RELEVE AU CODE. `standardTypenSicherstellen` semait
//  « Aufenthaltstitel » et « Arbeitserlaubnis » avec `kategorie: "aufenthalt"`
//  — une valeur qui n'existe NI dans `DOKUMENT_KATEGORIEN`, NI dans l'enum
//  `public.dokument_kategorie`. L'ecran repliait l'affichage sur « Sonstiges »,
//  donc personne ne voyait rien ; mais `dokumentTypSpeichern` VALIDE avant
//  d'ecrire et rendait « Unbekannte Kategorie ». Or le bouton « Pflicht »
//  (`VerwaltungBereich.jsx` l.269) reenregistre la fiche TELLE QUELLE : ces
//  deux types ne pouvaient donc plus jamais devenir Pflicht, et l'ecran
//  n'offre aucun champ pour corriger une categorie qu'il n'affiche pas.
//  Famille (i), une porte de trop : la validation refusait une donnee que
//  la maison avait elle-meme ecrite.
//
//  POURQUOI CE BANC EXISTE ALORS QUE LE CORRECTIF EST DEJA EN PRODUCTION.
//  Le correctif a ete ADOPTE (commit 4d2000d4, regle d'ADOPTION v6) avec son
//  seul etage UNIT, dans `repository.test.js`. Le contrat de campagne est
//  formel : un banc sans ses DEUX etages ne ferme rien. L'etage KETTE
//  manquant est ecrit ici, et il porte la chaine que la file de retest
//  nomme : `pflichtUmschalten` -> `dokumentTypSpeichern` -> `pflicht` ->
//  `maPlanbar`/`nichtPlanbar` -> planbarkeit du Mitarbeiter.
//
//  POURQUOI CETTE CHAINE, ET PAS LE SEUL ALLER-RETOUR DU REPOSITORY. Le vrai
//  cout du defaut n'est pas le message d'erreur : c'est que le n°75 (« un
//  Pflicht-Dokument manquant bloque le Mitarbeiter pour TOUTES les
//  fonctions ») devenait INAPPLICABLE a ces deux types. Une regle de securite
//  qu'un bouton casse en silence n'est plus une regle. Le banc va donc
//  jusqu'au bout : du geste de l'ecran jusqu'au refus que la porte de
//  planification prononce, en passant par le texte que l'Einsatzleiter lit.
//
//  D'OU VIENNENT LES VALEURS ATTENDUES. De l'enum SQL lu sur le fichier de
//  migration, du n°75, de la decision du 24.07 (regime `auch_fehlend`
//  reglable) et de l'etat de production mesure le 22.08 au pont
//  `window.storage` : `state:verwaltung` v142, six types dont cinq Pflicht,
//  `app:stammdaten` v298 `dokumentRegel = "auch_fehlend"`, 69 Mitarbeiter,
//  17 documents. Jamais de l'implementation sous test.
//
//  ROUGE-AVANT MESURE : voir le ledger. La ligne `kategorieOderSonstiges`
//  remisee, les cas de catégorie illisible tombent — y compris, et c'est le
//  point, ceux de l'etage KETTE, qui n'atteignent meme plus la porte.
//
//  DEUX ETAGES.
//   · UNIT  : la surface exportee de `verwaltung/repository` et sa validation
//             (`logic#dokumentTypFehler`), plus le miroir du catalogue.
//   · KETTE : les VRAIS modules voisins, dans les deux sens.
//        amont  le geste de `VerwaltungBereich#pflichtUmschalten`, calcule
//               par le VRAI `verwaltung/logic#istVoraussetzung`, jusqu'au
//               VRAI repository.
//        aval   le type ecrit -> `verwaltung/logic#nichtPlanbar` ->
//               `einsatzsteuerung/logic#darfEingeplantWerden` -> `#sperrText`,
//               le texte que l'ecran affiche reellement.
//     Aucune logique metier voisine n'est simulee. Seul le stockage est en
//     memoire (`setDemo(true)` : le backend kv sur `MEM`, exactement le
//     chemin de la recette).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY, PRUEFUNGSSCHEIN_TYPEN_STANDARD } from "../repository.js";
import {
  DOKUMENT_KATEGORIEN, dokumentTypFehler, istVoraussetzung,
  maPlanbar, nichtPlanbar } from "../logic.js";
import { darfEingeplantWerden, sperrText, SPERRE } from "../../einsatzsteuerung/logic.js";

const src = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

/** Le regime EFFECTIF de la production le 22.08 : un document exige et jamais
 *  depose bloque, lui aussi. Decision de le propriétaire du 24.07 — ce banc ne la
 *  juge pas, il s'en sert comme du terrain reel. */
const REGIME = { dokumentRegel: "auch_fehlend" };

/** L'etat d'AVANT, tel qu'il dormait en production jusqu'au 21.08 : une fiche
 *  nee avec une categorie que ni le catalogue ni l'enum SQL ne connaissent. */
const ETAT_ILLISIBLE = {
  dokumentTypen: [{
    id: "t-aufenthalt", name: "Aufenthaltstitel", kategorie: "aufenthalt",
    voraussetzungFuerFunktionen: [], pflicht: false, warnungTage: [30, 7],
  }],
  maDokumente: [], schulungen: [], kostenPositionen: [],
  urlaubKonto: {}, urlaubFreigaben: {}, maFunktionen: {}, medizinischZugriffe: [],
  psaArtikel: [], psaBestellungen: [],
};

const MA = { id: "ma-dan", name: "Dorian Hellmann", funktionen: ["100 SI"] };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  ETAGE UNIT — la regle du module par sa surface exportee
// ============================================================
describe("UNIT · le catalogue, l'enum et la fiche illisible", () => {
  it("`DOKUMENT_KATEGORIEN` est le miroir EXACT de l'enum `public.dokument_kategorie`", () => {
    // LA RACINE, et le seul garde-fou qui empeche le defaut de renaitre :
    // une categorie inventee cote JS ne fait pas qu'afficher de travers, elle
    // fait ECHOUER l'ecriture jumelle en base. Les valeurs attendues sont
    // lues sur le fichier de migration, pas recopiees ici.
    const sql = src("supabase/migrations/20260718400000_p5_dokumente_kosten_notation_todos.sql");
    const bloc = sql.slice(sql.indexOf("create type public.dokument_kategorie"));
    const enumWerte = [...bloc.slice(0, bloc.indexOf(");")).matchAll(/'([a-z_]+)'/g)].map((m) => m[1]);
    expect(enumWerte.length, "l'enum SQL a bien ete relu").toBeGreaterThan(0);
    expect([...DOKUMENT_KATEGORIEN].sort(), "catalogue JS et enum SQL, valeur pour valeur")
      .toEqual([...enumWerte].sort());
    expect(DOKUMENT_KATEGORIEN, "« aufenthalt » n'a jamais existe nulle part").not.toContain("aufenthalt");
  });

  it("le semis ne fabrique QUE des categories que la base accepterait", async () => {
    const { angelegt } = await verwaltungRepository.standardTypenSicherstellen();
    // 11.09.2026 : quatre pièces de base + les Prüfungsscheine de fonction —
    // onze depuis la fusion SA/SA W et ARB/ARB W du même jour, 17 h 50.
    // Ce que ce banc garde est la CATÉGORIE de chacun, pas leur nombre — ils
    // naissent tous « pruefung », valeur que l'enum SQL connaît.
    expect(angelegt, "les types standard sur un registre vide")
      .toBe(4 + PRUEFUNGSSCHEIN_TYPEN_STANDARD.length);
    const u = await verwaltungRepository.uebersicht();
    for (const t of u.dokumentTypen)
      expect(DOKUMENT_KATEGORIEN, `categorie de « ${t.name} »`).toContain(t.kategorie);
    const titel = u.dokumentTypen.find((t) => t.name === "Aufenthaltstitel und Arbeitserlaubnis");
    expect(titel.kategorie, "le séjour et le permis de travail ont leur catégorie propre")
      .toBe("aufenthalt_arbeit");
  });

  it("la fiche deja ecrite avec une categorie illisible redevient modifiable", async () => {
    await sSet(VERWALTUNG_KEY, ETAT_ILLISIBLE);
    const vorher = (await verwaltungRepository.uebersicht()).dokumentTypen[0];
    expect(vorher.kategorie, "on part bien de l'etat d'avant").toBe("aufenthalt");
    const neu = await verwaltungRepository.dokumentTypSpeichern({ ...vorher, pflicht: true });
    expect(neu.pflicht, "la bascule aboutit").toBe(true);
    expect(neu.kategorie, "la valeur illisible est ramenee au catalogue").toBe("sonstiges");
  });

  it("le RESTE de la fiche traverse la reparation sans une egratignure", async () => {
    await sSet(VERWALTUNG_KEY, {
      ...ETAT_ILLISIBLE,
      dokumentTypen: [{ ...ETAT_ILLISIBLE.dokumentTypen[0],
        voraussetzungFuerFunktionen: ["100 SI", "325 BUEP"], warnungTage: [60, 14] }],
    });
    const vorher = (await verwaltungRepository.uebersicht()).dokumentTypen[0];
    const neu = await verwaltungRepository.dokumentTypSpeichern({ ...vorher, pflicht: true });
    expect(neu.id, "la fiche reste la MEME fiche — pas un doublon").toBe("t-aufenthalt");
    expect(neu.name).toBe("Aufenthaltstitel");
    // 12.10.2026 · n°473 — LA LISTE REVIENT DANS L'ÉCRITURE DU CATALOGUE, et
    // c'est une réparation de plus, pas une égratignure : « 325 BUEP » est une
    // ANCIENNE graphie (`FRUEHERE_KUERZEL`) de la même fonction. La porte la
    // ramène sur « 325 BÜP » parce que cette liste part au miroir SQL, qui
    // compare par le code en tête et ne connaît pas les anciennes graphies.
    // Ce que ce cas garde est intact : la fiche reste la MÊME, son nom, ses
    // paliers et son unicité ne bougent pas, et AUCUNE fonction n'est perdue.
    expect(neu.voraussetzungFuerFunktionen).toEqual(["100 SI", "325 BÜP"]);
    expect(neu.voraussetzungFuerFunktionen.length, "les deux fonctions sont toujours là").toBe(2);
    expect(neu.warnungTage).toEqual([60, 14]);
    const u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen, "et il n'y en a toujours qu'une").toHaveLength(1);
  });

  it("une categorie VALABLE n'est jamais reecrite — la reparation ne touche que l'illisible", async () => {
    // Sans ce cas, `kategorieOderSonstiges` pourrait aplatir tout le catalogue
    // sur « sonstiges » et le banc precedent resterait vert. Les six valeurs
    // sont eprouvees une par une.
    for (const k of DOKUMENT_KATEGORIEN) {
      for (const key of Object.keys(MEM)) delete MEM[key];
      const t = await verwaltungRepository.dokumentTypSpeichern({ name: `Typ ${k}`, kategorie: k });
      expect(t.kategorie, `« ${k} » doit survivre intacte`).toBe(k);
    }
  });

  it("la porte ne s'est pas ouverte plus large que le defaut", async () => {
    // On a leve UN refus, pas la validation. `dokumentTypFehler` continue de
    // refuser ce qu'il refusait — sinon la reparation aurait coute le controle.
    expect(dokumentTypFehler({ name: "  ", kategorie: "schein" })).toBe("Name ist Pflicht");
    expect(dokumentTypFehler({ name: "X", kategorie: "aufenthalt" }),
      "la validation, elle, dit toujours non a l'illisible").toBe("Unbekannte Kategorie");
    await verwaltungRepository.dokumentTypSpeichern({ name: "SiPO-Schein", kategorie: "schein" });
    await expect(verwaltungRepository.dokumentTypSpeichern({ name: "sipo-schein", kategorie: "aufenthalt" }),
      "un doublon reste un doublon, meme repare").rejects.toThrow(/bereits vorhanden/);
  });
});

// ============================================================
//  ETAGE KETTE — les vrais modules voisins, dans les deux sens
// ============================================================
describe("KETTE · amont : le geste de l'ecran atteint le repository", () => {
  it("l'ecran est CABLE : `pflichtUmschalten` reenregistre la fiche TELLE QUELLE", () => {
    // La fonction pure peut etre parfaite — si le bouton appelle autre chose,
    // le defaut reste entier. C'est CE geste-la qui echouait en production, et
    // c'est lui que l'etage suivant rejoue.
    const jsx = src("src/modules/verwaltung/components/VerwaltungBereich.jsx");
    expect(jsx, "le bouton passe bien par le repository")
      // n°402 (02.09) : le bouton passe TOUJOURS par le repository — mais par
      // dokumentTypPflichtUmschalten, qui relit la fiche ECRITE et la reenregistre
      // telle quelle (kategorie comprise, ce que n°324 garde), au lieu du `t`
      // capture par la closure qui faisait de deux clics une seule bascule.
      .toContain("vw.dokumentTypPflichtUmschalten(t.id");
    expect(jsx, "et le rendu du bouton lit le meme predicat")
      .toContain("onClick={() => pflichtUmschalten(t)}");
    expect(jsx.slice(jsx.indexOf("const istVoraussetzungTyp")),
      "le predicat de l'ecran EST celui de la logic — pas une copie")
      .toMatch(/^const istVoraussetzungTyp = \(t\) => istVoraussetzung\(t\);/);
  });

  it("bascule ON puis OFF sur la fiche illisible — l'aller-retour tient", async () => {
    await sSet(VERWALTUNG_KEY, ETAT_ILLISIBLE);
    // Le geste EXACT de la l.269, avec le VRAI `istVoraussetzung` de la logic.
    const umschalten = async (t) =>
      verwaltungRepository.dokumentTypSpeichern({ ...t, pflicht: !istVoraussetzung(t) });

    const t0 = (await verwaltungRepository.uebersicht()).dokumentTypen[0];
    expect(istVoraussetzung(t0), "au depart, rien n'est bloque d'office").toBe(false);
    const t1 = await umschalten(t0);
    expect(istVoraussetzung(t1), "un clic : Pflicht").toBe(true);
    const t2 = await umschalten(t1);
    expect(istVoraussetzung(t2), "deux clics : le titre du bouton promet « Klick hebt auf »").toBe(false);
    expect(t2.id, "toujours la meme fiche").toBe("t-aufenthalt");
  });
});

describe("KETTE · aval : le Pflicht ecrit devient un refus prononce", () => {
  /** Le chemin complet, sans un seul voisin simule : on bascule par le geste
   *  de l'ecran, on RELIT le registre, et on demande a la Verwaltung puis a la
   *  porte de planification ce qu'elles en font. */
  const nachBascule = async (pflicht) => {
    const t = (await verwaltungRepository.uebersicht()).dokumentTypen[0];
    if (istVoraussetzung(t) !== pflicht)
      await verwaltungRepository.dokumentTypSpeichern({ ...t, pflicht });
    const u = await verwaltungRepository.uebersicht();
    return { typen: u.dokumentTypen, dokumente: u.maDokumente };
  };

  it("repository -> verwaltung#nichtPlanbar : le Pflicht bloque, et le retrait libere", async () => {
    await sSet(VERWALTUNG_KEY, ETAT_ILLISIBLE);

    const on = await nachBascule(true);
    const bloque = nichtPlanbar([MA], on.dokumente, on.typen, {}, new Date("2026-08-22"), REGIME);
    expect(bloque, "n°75 : un Pflicht manquant bloque le Mitarbeiter").toHaveLength(1);
    expect(bloque[0].name).toBe("Dorian Hellmann");
    expect(bloque[0].gruende[0].typName, "et le motif NOMME le document").toBe("Aufenthaltstitel");
    expect(bloque[0].gruende[0].fehlt, "il manque, il n'est pas perime").toBe(true);

    // DIFFERENTIEL : meme homme, meme jour, meme regime. Seul le Pflicht bouge.
    const off = await nachBascule(false);
    expect(nichtPlanbar([MA], off.dokumente, off.typen, {}, new Date("2026-08-22"), REGIME),
      "Pflicht retire : plus personne n'est bloque").toEqual([]);
    expect(maPlanbar([], off.typen, ["100 SI"], new Date("2026-08-22"), REGIME).planbar).toBe(true);
  });

  it("verwaltung -> einsatzsteuerung#darfEingeplantWerden : la porte refuse, avec le motif", async () => {
    await sSet(VERWALTUNG_KEY, ETAT_ILLISIBLE);
    const on = await nachBascule(true);
    const kontext = {
      stammdaten: REGIME, maDokumente: on.dokumente, dokumentTypen: on.typen,
      maFunktionen: {}, antraege: [], schulungen: [], verfuegbarkeit: {},
    };
    const verdikt = darfEingeplantWerden(MA, { datum: new Date("2026-08-22"), funktion: "100 SI" }, kontext);
    expect(verdikt.erlaubt, "la porte de planification refuse").toBe(false);
    expect(verdikt.gruende[0].code).toBe(SPERRE.DOKUMENT);
    expect(verdikt.gruende[0].text, "le type dont on vient de basculer le Pflicht").toBe("Aufenthaltstitel");

    // Et le texte que l'Einsatzleiter lit reellement — troisieme module.
    expect(sperrText(verdikt.gruende, (x) => x), "le refus se dit en clair")
      .toBe("Aufenthaltstitel (fehlt)");

    const off = await nachBascule(false);
    expect(darfEingeplantWerden(MA, { datum: new Date("2026-08-22"), funktion: "100 SI" },
      { ...kontext, dokumentTypen: off.typen }).erlaubt,
    "et sans Pflicht, la porte le laisse passer").toBe(true);
  });

  it("LE DEFAUT DE BOUT EN BOUT : la regle du n°75 etait devenue inapplicable a ces deux types", async () => {
    // Ce que le defaut coutait vraiment. Le bouton echouait sur « Unbekannte
    // Kategorie », donc `pflicht` restait false, donc la porte laissait passer
    // un homme sans titre de sejour — sans qu'aucun ecran ne dise pourquoi la
    // case ne se cochait pas. La chaine ci-dessous est celle qui ne pouvait
    // PAS s'executer avant le correctif : elle part de la fiche illisible et
    // arrive au refus prononce.
    await sSet(VERWALTUNG_KEY, {
      ...ETAT_ILLISIBLE,
      dokumentTypen: [
        ETAT_ILLISIBLE.dokumentTypen[0],
        { id: "t-erlaubnis", name: "Arbeitserlaubnis", kategorie: "aufenthalt",
          voraussetzungFuerFunktionen: [], pflicht: false, warnungTage: [30, 7] },
      ],
    });
    const u0 = await verwaltungRepository.uebersicht();
    for (const t of u0.dokumentTypen)
      await verwaltungRepository.dokumentTypSpeichern({ ...t, pflicht: !istVoraussetzung(t) });

    const u1 = await verwaltungRepository.uebersicht();
    expect(u1.dokumentTypen.every((t) => t.pflicht),
      "les DEUX fiches nees illisibles sont devenues Pflicht").toBe(true);
    expect(u1.dokumentTypen.every((t) => DOKUMENT_KATEGORIEN.includes(t.kategorie)),
      "et leur categorie est desormais ecrivable en base").toBe(true);

    const verdikt = darfEingeplantWerden(MA, { datum: new Date("2026-08-22"), funktion: "100 SI" },
      { stammdaten: REGIME, maDokumente: u1.maDokumente, dokumentTypen: u1.dokumentTypen,
        maFunktionen: {}, antraege: [], schulungen: [], verfuegbarkeit: {} });
    expect(verdikt.erlaubt).toBe(false);
    expect(sperrText(verdikt.gruende, (x) => x).split(", ").sort(),
      "les deux documents manquants sont nommes, chacun avec sa raison")
      .toEqual(["Arbeitserlaubnis (fehlt)", "Aufenthaltstitel (fehlt)"]);
  });
});
