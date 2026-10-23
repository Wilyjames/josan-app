// ===========================================================================
//  SIM5 O1 · (9) + (12) — LE BOUTON QUI ERINNERT SANS DECIDER, ET LA FILE
//  QU IL RELANCE. 23.10.2026
//
//  POURQUOI LES DEUX POINTS SONT UN SEUL GESTE, mesure a l appui. L ordre les
//  donne separes : (9) le bouton, puis (12) la file des Tankanfragen sous QM.
//  Mais un `Fakt` de `qmLage` porte `{id, regel, text, ziel}` — NI `art` NI
//  `refId` — et la porte exige exactement ces deux-la
//  (`nachfassenRepository.nachfassen({ art, refId })`, « Nachfassen ohne
//  Anfrage » si l un manque). Le bouton n a donc RIEN ou s accrocher avant que
//  la file existe. Les faire separement aurait voulu dire poser un bouton sur
//  une demande absente : je les livre ensemble et je dis pourquoi.
//
//  CE QUE L ECRAN NE FAIT PAS, ET C EST L INTERDIT DE WILFRID DU 22.10 21h05 :
//  « le QM pointe, il ne decide rien ». Le seul geste offert est la RELANCE —
//  le domaine lui-meme s appelle « Nachfassen (Erinnerung ohne Entscheidung) »
//  dans `SCHREIB_BEREICHE`. Aucun annehmen, aucun ablehnen, aucun montant.
//
//  CE QU IL LIT, ET CE QU IL NE RECALCULE PAS (faute n°97) :
//  · la file, par `useLeitstand` (kraftstoff/hooks.js) — la lecture en UNE
//    fois que la maison a deja ; un ecran d un module lit le crochet d un
//    autre (precedent : diagnose/components/DiagnoseView.jsx:40).
//  · l age, par `antwortLage` (lib/antwortzeit.js) — qui compte DEPUIS LE
//    DERNIER REGARD (`nachgefasstAm` sinon `ts`), sans quoi une demande
//    pointee hier resonnerait demain a l identique.
//  · le droit, par `darfSchreiben("nachfassen", …)` avec la surcharge que la
//    maison lit (`schreibRechteAktuell`) — la MEME autorite que la porte
//    (`torWache("nachfassen")`), jamais une liste de profils recopiee.
//    Mesure du 23.10 : `SCHREIB_BEREICHE.nachfassen` existe (roles.js:1608)
//    et rend master + chefin + qm. Je la LIS.
//
//  ET LE REFUS SE DIT. Un ecran ne doit pas offrir un geste qui sera refuse
//  (doctrine de fahrgemeinschaft/components/FgProbleme.jsx:78). Quand le
//  profil n a pas le droit, la file se montre en LECTURE et le motif est
//  ecrit — une phrase CONSTANTE, donc une cle, qui nomme LE DROIT et non une
//  liste de roles (meme forme que « Keine Berechtigung: einen Punkt der
//  Checkliste zeichnet nur ab, wer Projekte schreiben darf. »). Le motif que
//  `torWache` fabrique, lui, est INTERPOLE donc intraduisible — c est l ecart
//  TORWACHE-MOTIF-INTERPOLE-INTRADUISIBLE-01 que j ai route : l ecran ne
//  s appuie pas dessus pour parler cinq langues.
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import auto from "../i18n.auto.js";
import { SCHREIB_BEREICHE } from "../lib/roles.js";
import QmUebersicht from "../modules/audit/components/QmUebersicht.jsx";

//  UN BANC QUI NE LIT QUE DU TEXTE NE PROUVE PAS UN ECRAN. On le REND, comme
//  le fait son banc voisin (qm3) : `renderToStaticMarkup` ne joue pas les
//  effets, donc rien ne touche au magasin et le dernier regard reste nul —
//  l age part alors de `createdAt`, ce qui est exactement juste avant toute
//  premiere relance. `JSX` n est pas disponible dans un `.test.js` : on passe
//  par `createElement`, sans renommer le fichier pour si peu.
const rendre = (profil, anfragen) => renderToStaticMarkup(
  createElement(QmUebersicht, { welt: null, profil, anfragen, onGehZu: () => {} }));

//  Une file minimale : une demande ouverte depuis longtemps, une refermee.
const FILE = [
  { id: "a-ouverte", maName: "Alice Muster", status: "eingereicht",
    createdAt: "2026-10-01T08:00:00.000Z" },
  { id: "a-finie", maName: "Bob Beispiel", status: "ausgezahlt",
    createdAt: "2026-10-01T08:00:00.000Z" },
];

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const VUE = fs.readFileSync(
  path.resolve("src/modules/audit/components/QmUebersicht.jsx"), "utf8");

const REFUS = "Keine Berechtigung: eine Erinnerung schickt nur, wer das Nachfassen schreiben darf.";
const GRENZE = "Nachfassen erinnert — es entscheidet nicht.";
const ATTENTE = "Wird gelesen …";
const VIDE = "Keine offene Tankanfrage gelesen — ob die Liste leer ist oder nicht antwortet, sagt diese Ansicht noch nicht.";

describe("le bouton Nachfassen erinnert, et ne decide rien", () => {
  it("① L ECRAN NE LIT PAS LA FILE — la coque la lit, et c est un banc voisin qui me l a appris", () => {
    //  REPOINTEE SUR SON FAIT, 23.10. Mon premier jet appelait `useLeitstand`
    //  DANS cet ecran. Il devenait consommateur de React Query, et les deux
    //  bancs qui le montent nu sont partis en « No QueryClient set » :
    //  qm3 (17 clauses) et q3 (10). Un geste a moi qui fait rougir le banc
    //  d un autre ne se repare pas en touchant son banc. L ecran redevient
    //  PUR cote file, et la coque — qui a deja la requete pour <Bilanz> —
    //  passe la liste. Rien n est lu deux fois : c est la MEME clef React
    //  Query, donc la meme requete.
    //  La clause porte sur l IMPORT, pas sur le mot : l en-tete de l ecran
    //  RACONTE l erreur (« mon premier jet appelait useLeitstand ici »), et
    //  cette trace doit pouvoir rester. C est le lien de module qui rendrait
    //  l ecran dependant d un QueryClient, pas une phrase de commentaire.
    expect(VUE, "l ecran reste pur : aucun crochet de React Query importe ici")
      .not.toMatch(/^import[^;]*useLeitstand/m);
    expect(VUE, "la file arrive en propriete").toMatch(/anfragen = null/);
    const APPJSX = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
    //  On lit LA LIGNE du montage, pas une expression a trous : la propriete
    //  `onGehZu={(v)=>go(v)}` porte un « > », et un `[^>]*` ne la franchit pas.
    const montage = APPJSX.split("\n").filter((l) => l.includes("<QmUebersicht"));
    expect(montage.length, "un seul montage de cet ecran, dans ma coque").toBe(1);
    expect(montage[0], "et c est la coque qui passe la file qu elle a deja")
      .toContain("anfragen={bilanzLt.anfragen}");
  });

  it("①bis l age vient du dernier regard ECRIT par la porte, pas d un champ devine", () => {
    //  `regardJe` rend { refId: ts } : le dernier regard de CETTE file. Il se
    //  lit dans cet ecran et non dans la coque, parce que dans App.jsx on
    //  REMPLACE et on n INSERE JAMAIS — un `useEffect` neuf la-bas serait une
    //  insertion. Et il ne demande aucun `QueryClient`.
    expect(VUE).toMatch(/nachfassenRepository\.regardJe\("tankanfrage"\)/);
    expect(VUE, "le dernier regard nourrit `nachgefasstAm`")
      .toMatch(/nachgefasstAm:\s*\(regards/);
  });

  it("② l age vient d `antwortLage`, jamais d un second calcul", () => {
    expect(VUE).toMatch(/import \{[^}]*antwortLage[^}]*\} from "\.\.\/\.\.\/\.\.\/lib\/antwortzeit\.js"/);
    expect(VUE, "l age se demande par demande, avec son art")
      .toMatch(/antwortLage\(\s*\{[^}]*art:\s*"tankanfrage"/);
  });

  it("③ le droit se LIT dans la matrice, et aucune liste de roles n est recopiee", () => {
    expect(VUE).toMatch(/darfSchreiben\(\s*"nachfassen"/);
    // La preuve que la lecture a un sens : l autorite existe vraiment.
    expect(SCHREIB_BEREICHE.nachfassen, "le domaine de la relance").toBeTruthy();
    expect(SCHREIB_BEREICHE.nachfassen.standard).toEqual(["master", "chefin", "qm"]);
    // Et la vue ne redit pas la liste : aucun des trois noms n y est ecrit.
    for (const r of ["master", "chefin"])
      expect(VUE, "la vue ne recopie pas le role " + r).not.toContain('"' + r + '"');
  });

  it("④ la porte est appelee avec ce qu elle exige : l art et la reference", () => {
    expect(VUE).toMatch(/nachfassenRepository/);
    expect(VUE, "`{ art, refId }` — sans eux la porte jette « Nachfassen ohne Anfrage »")
      .toMatch(/nachfassen\(\s*\{[^}]*art:\s*"tankanfrage"[^}]*refId:/);
  });

  it("⑤ LE QM POINTE, IL NE DECIDE RIEN — interdit du 22.10, 21h05", () => {
    for (const geste of ["annehmen", "ablehnen", "freigabeKorrigieren", "betragFreigegeben"])
      expect(VUE, "l ecran du QM n offre pas « " + geste + " »").not.toContain(geste);
    expect(VUE, "et la limite est ECRITE a l ecran, pas seulement respectee")
      .toContain(GRENZE);
  });

  it("⑥ le refus se dit, avec une phrase CONSTANTE qui nomme le droit", () => {
    expect(VUE, "le motif est dans la vue").toContain(REFUS);
    expect(VUE, "et il passe par le dictionnaire").toContain("tt(" + JSON.stringify(REFUS) + ")");
  });

  it("⑦ les deux phrases neuves parlent les cinq langues", () => {
    for (const t of [REFUS, GRENZE]) {
      const manque = LANGUES.filter((l) => !auto[l] || !auto[l][t]);
      expect(manque, "phrase sans ses cinq langues : " + t).toEqual([]);
      for (const l of LANGUES) expect(auto[l][t]).not.toBe(t);
    }
  });

  it("⑧ l ancre de la coordination est posee, et c est `qm.nachfassen`", () => {
    // Tranche par la mesure du 23.10 : 41 ancres `qm.*` dans src contre UNE
    // SEULE `qmcockpit.*`, et celle-la est la porte de la coque (App.jsx:5731).
    // Ce qui vit DEDANS porte `qm.*`.
    expect(VUE).toContain('data-anker="qm.nachfassen"');
    expect(VUE, "pas le prefixe de la coque").not.toContain("qmcockpit.nachfassen");
  });

  it("⑨ RENDU — sous QM, la demande ouverte paraît avec son age et son bouton", () => {
    const html = rendre("qm", FILE);
    expect(html, "la section existe").toContain('data-anker="qm.nachfassen"');
    expect(html, "la demande OUVERTE est la").toContain('data-anfrage="a-ouverte"');
    expect(html, "et la demande PAYEE n y est pas : la file ne montre que l ouvert")
      .not.toContain('data-anfrage="a-finie"');
    expect(html, "le bouton est offert a qui a le droit")
      .toContain('data-anker="qm.nachfassen.knopf"');
    expect(html, "l age vit dans sa pastille").toContain('data-anker="qm.nachfassen.alter"');
    expect(html, "et le nom du salarie voyage hors du texte").toContain("Alice Muster");
    expect(html, "la limite est sous les yeux").toContain('data-anker="qm.nachfassen.grenze"');
    expect(html, "et aucun refus n est annonce a qui a le droit")
      .not.toContain('data-anker="qm.nachfassen.verweigert"');
  });

  it("⑩ RENDU — sans le droit, la file reste LISIBLE et le motif est ecrit", () => {
    //  `einsatzleiter` n est pas dans `SCHREIB_BEREICHE.nachfassen`. L ecran ne
    //  doit pas offrir un geste qui sera refuse — et il ne doit pas non plus
    //  cacher la file : on LIT, on ne RELANCE pas.
    expect(SCHREIB_BEREICHE.nachfassen.standard, "premisse de cette clause")
      .not.toContain("einsatzleiter");
    const html = rendre("einsatzleiter", FILE);
    expect(html, "la file se voit toujours").toContain('data-anfrage="a-ouverte"');
    expect(html, "mais aucun bouton n est offert")
      .not.toContain('data-anker="qm.nachfassen.knopf"');
    expect(html, "et le motif est ECRIT, pas devine")
      .toContain('data-anker="qm.nachfassen.verweigert"');
  });

  it("⑪ le commentaire du montage est un commentaire JSX — l app a casse une fois pour ca", () => {
    //  UN BANC QUI LIT DU TEXTE NE VOIT PAS UNE CASSE DE SYNTAXE, et je l ai
    //  paye : pose en clair apres le `}` de la ligne de montage, mon
    //  commentaire etait un ENFANT JSX, et le nom de composant entre chevrons
    //  que j y avais ecrit a ete lu comme une balise ouvrante. App.jsx ne
    //  compilait plus (« Expected corresponding JSX closing tag »), et AUCUNE
    //  de mes autres clauses ne s en apercevait — c est `i18n.coverage`, qui
    //  IMPORTE App.jsx, qui est tombe. La compilation reste tenue par ces
    //  bancs-la ; cette clause-ci tient le piege precis.
    const APPJSX = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
    const ligne = APPJSX.split("\n").filter((l) => l.includes("<QmUebersicht"))[0];
    expect(ligne, "le commentaire est entre accolades").toContain("}{/*");
    expect(ligne.slice(ligne.indexOf("}{/*")), "et il ne porte aucun chevron")
      .not.toMatch(/[<>]/);
  });
  it("⑫ UN ZERO ET UN INCONNU NE SE DISENT PAS PAREIL — trois etats, trois phrases", () => {
    //  Demande ⑥⑦ de la coordination (23.10). La regle B3 de cette maison :
    //  `null` = PAS LU, `[]` = lu et vide. Les confondre ferait taire un vrai
    //  trou — « aucune demande ouverte » rassurerait alors qu on ne sait rien.
    const pasLu = rendre("qm", null);
    expect(pasLu, "non lu : la phrase d attente").toContain('data-anker="qm.nachfassen.laedt"');
    expect(pasLu, "non lu : JAMAIS la phrase du vide")
      .not.toContain('data-anker="qm.nachfassen.leer"');
    expect(pasLu, "non lu : aucune liste").not.toContain('data-anker="qm.nachfassen.liste"');

    const luEtVide = rendre("qm", []);
    expect(luEtVide, "lu et vide : la phrase du vide").toContain('data-anker="qm.nachfassen.leer"');
    expect(luEtVide, "lu et vide : plus d attente")
      .not.toContain('data-anker="qm.nachfassen.laedt"');

    //  LU, NON VIDE, ET RIEN D OUVERT : c est encore le vide de CETTE file,
    //  et il se dit avec la meme phrase que `[]` — parce que le fait est le
    //  meme (« aucune demande ouverte »), contrairement a « pas lu ».
    const luSansOuvert = rendre("qm", [{ id: "a-finie", maName: "Bob Beispiel",
      status: "ausgezahlt", createdAt: "2026-10-01T08:00:00.000Z" }]);
    expect(luSansOuvert, "lu, rien d ouvert : la phrase du vide")
      .toContain('data-anker="qm.nachfassen.leer"');
    expect(luSansOuvert, "et pas d attente")
      .not.toContain('data-anker="qm.nachfassen.laedt"');

    //  ET LA PHRASE DU VIDE DIT SON PROPRE BORD : `useLeitstand` n expose que
    //  `laedt`, donc cet ecran ne peut PAS separer « liste vide » de « la
    //  source ne repond pas ». Il le DIT au lieu de trancher a la place du
    //  lecteur. (Le `fehler` manquant au crochet est route, pas invente ici.)
    expect(VUE, "le vide nomme la frontiere de ce qu il sait")
      .toContain("ob die Liste leer ist oder nicht antwortet");

    //  LES DEUX PHRASES D ETAT PARLENT LES CINQ LANGUES — meme mesure que la
    //  clause ⑦ : la clef EXISTE, et sa traduction n est pas l allemand recopie.
    for (const t of [ATTENTE, VIDE]) {
      const manque = LANGUES.filter((l) => !auto[l] || !auto[l][t]);
      expect(manque, "phrase sans ses cinq langues : " + t).toEqual([]);
      for (const l of LANGUES) expect(auto[l][t]).not.toBe(t);
    }
  });

  it("⑬ LE SECOND CLIC EST BARRE POUR CETTE DEMANDE, ET POUR ELLE SEULE", () => {
    //  Un drapeau GLOBAL aurait eteint tous les boutons de la file pendant une
    //  relance — l autre demande, elle, n a rien lance. Le verrou se porte donc
    //  sur L IDENTIFIANT de la demande en cours.
    expect(VUE, "le bouton est desactive par l identifiant en cours, pas par un drapeau global")
      .toContain("disabled={laeuft === String(a.id)}");
    //  Et deux demandes ouvertes rendent DEUX boutons distincts, chacun avec
    //  sa reference : sans cela, « cette demande » n aurait aucun sens.
    const deux = rendre("qm", [
      { id: "a-un", maName: "Alice Muster", status: "eingereicht", createdAt: "2026-10-01T08:00:00.000Z" },
      { id: "a-deux", maName: "Bob Beispiel", status: "eingereicht", createdAt: "2026-10-02T08:00:00.000Z" },
    ]);
    const boutons = deux.split('data-anker="qm.nachfassen.knopf"').length - 1;
    expect(boutons, "un bouton par demande ouverte").toBe(2);
    expect(deux, "et chacun nomme SA demande").toContain('data-anfrage="a-un"');
    expect(deux, "et chacun nomme SA demande").toContain('data-anfrage="a-deux"');
  });
});
