// ============================================================
//  29.09.2026 — B2, ETAGE CHAINE : LES DEUX ECRANS, DE BOUT EN BOUT.
//
//  Update 2 du concept (section 5, ecrans 1 et 2 ; charte 4B). Etage UNITE :
//  b2-zusatz-die-regel-der-zelle.test.js. Les deux, comme la maison l'exige.
//
//  CE QUE CE BANC MESURE, ET POURQUOI IL LE MESURE AINSI.
//  Les composants se rendent par `renderToStaticMarkup`, comme tous les bancs
//  d'ecran de la maison (MonatsAbschluss, DateiVorschau, Wochenplan) : la
//  suite tourne en environnement `node`, sans DOM. On lit donc le HTML rendu,
//  pas une intention ecrite en commentaire.
//
//  LES SEPT CHOSES QU IL EPINGLE :
//   ① l'ecran MONTRE les six familles du contrat, contacts types compris ;
//   ② l'etat vide DIT POURQUOI — il n'affiche pas un tiret ;
//   ③ la propriete inconnue s'affiche « unbekannt », jamais « Josan » ;
//   ④ le texte d'origine d'un import reste A COTE de ce qui en a ete classe ;
//   ⑤ en lecture seule, AUCUNE porte d'ecriture ne se rend ;
//   ⑥ sous 430 px l'ecran passe en une colonne — la classe est posee, et le
//     gabarit la connait ;
//   ⑦ l'apercu d'import ne connait pas le faux succes : chaque cellule non
//     reconnue est montree avec son texte brut, et le bouton reste ferme.
//  Plus : les cinq langues, par le dictionnaire de la maison.
//
//  PIEGE PAYE UNE FOIS, ECRIT ICI. `fensterBreite()` lit `window.innerWidth`.
//  Hors navigateur il n'y a pas de `window` : la mesure vaut 0 et la mise en
//  page reste celle du bureau. Pour mesurer le telephone il faut donc POSER
//  un `window`, et le retirer ensuite — sinon un banc voisin heriterait d'un
//  telephone qu'il n'a pas demande.
//
//  Les fixtures sont INVENTEES : le classeur de Dispo porte des coordonnees
//  personnelles reelles, aucune n'entre dans le depot. Elles n'en reprennent
//  que la grammaire (0900 est une plage de fiction).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AUTO from "../../../i18n.auto.js";
import { setActiveLang, uebersetzungenEinmischen } from "../../../i18n.js";
import {
  KONTAKT_ART, HINWEIS_KATEGORIE, EIGENTUM_WERT, EINWEISUNG_STATUS,
  QUELLE, KLASSIFIZIERUNG, GELTUNG, IMPORT_ZIELE,
} from "../zusatz.js";
import SchichtDetail from "../components/SchichtDetail.jsx";
import ImportVorschau from "../components/ImportVorschau.jsx";

// Le dictionnaire entre TOUT DE SUITE : `setActiveLang` le charge sinon par
// un import asynchrone, et un rendu synchrone partirait en allemand.
beforeAll(() => { uebersetzungenEinmischen(AUTO); });
afterEach(() => { delete globalThis.window; setActiveLang("de"); });

/** Le telephone de chantier, pose puis retire par `afterEach`. */
const amTelefon = (breite = 375) => { globalThis.window = { innerWidth: breite }; };

/** renderToStaticMarkup echappe l'apostrophe et le guillemet. On lit le texte
 *  comme un humain le lit, sinon « Aperçu de l'import » serait introuvable. */
const lisbar = (html) => String(html)
  .replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">");

const ZUSATZ = {
  kontakte: [
    { art: KONTAKT_ART.ANSPRECHPARTNER, name: "Herr Beispiel", tel: "0900 000001",
      geltung: GELTUNG.BAUSTELLE, quelle: QUELLE.HAND },
    { art: KONTAKT_ART.EINWEISUNG_SAS, name: "Frau Beispiel", tel: "0900 000002",
      zeit: "05:30", quelle: QUELLE.IMPORT, roh: "Einweisung SAS Frau Beispiel 0900 000002 05:30" },
    { art: KONTAKT_ART.EINWEISUNG_FLAPO, name: "Herr Muster", quelle: QUELLE.IMPORT,
      roh: "Einweisung Flapo Herr Muster" },
  ],
  hinweise: [
    { id: "h1", text: "Gefahr: Oberleitung unter Spannung", kategorie: HINWEIS_KATEGORIE.SICHERHEIT,
      kritisch: true, quelle: QUELLE.IMPORT, roh: "Gefahr: Oberleitung unter Spannung" },
    { id: "h2", text: "Maßnahme ist nicht von Josan", kategorie: HINWEIS_KATEGORIE.SONSTIGES,
      klassifizierung: KLASSIFIZIERUNG.VORGESCHLAGEN, quelle: QUELLE.IMPORT,
      roh: "Maßnahme ist nicht von Josan" },
    { id: "h3", text: "Unterlagen mitbringen", kategorie: HINWEIS_KATEGORIE.DOKUMENTE,
      klassifizierung: KLASSIFIZIERUNG.BESTAETIGT, bestaetigtVon: "Disposition",
      bestaetigtAm: "2026-09-29T05:00:00.000Z" },
  ],
  bemerkungen: [{ id: "b1", text: "Nachtschicht, Übergabe am Tor", autor: "Disposition",
    zeit: "2026-09-28T19:00:00.000Z", quelle: QUELLE.HAND }],
  eigentum: { massnahme: EIGENTUM_WERT.FREMD, firma: "Beispielbau GmbH",
    quelle: QUELLE.IMPORT, roh: "Maßnahme ist nicht von Josan" },
  einweisung: { pflicht: true, status: EINWEISUNG_STATUS.GEPLANT, quelle: QUELLE.HAND,
    zeit: "2026-09-28T18:00:00.000Z", akteur: "Disposition" },
  artDerArbeit: "Kabelarbeiten im Gleisbereich",
  sipla: "4711",
  unterlagen: "Ausweis, Nachweis, PSA",
};

const detail = (props = {}) => lisbar(renderToStaticMarkup(createElement(SchichtDetail, {
  z: ZUSATZ, tag: 1, kasten: { name: "Baustelle Beispiel" },
  akteur: "Disposition", jetzt: () => "2026-09-29T05:12:00.000Z",
  onAendern: () => {}, onSchliessen: () => {}, onKopieren: () => {}, ...props,
})));

// Grammaire mesuree du classeur, valeurs inventees.
const VORSCHAU = [{
  week: { tag: "21.09-27.09.26", monday: "2026-09-21" },
  statistik: { uebernommen: 2, duplikate: 1 },
  zellen: [
    { adresse: "M46", roh: "Einweisung SAS Frau Beispiel", ziel: "kontakt" },
    { adresse: "M47", roh: "Einweisung Flapo Herr Muster", ziel: "kontakt" },
    { adresse: "AC23", roh: "abgesagt wegen Sperrpause", ziel: "hinweis", duplikat: true },
    { adresse: "B34", roh: "Maßnahme ist nicht von Josan", unbekannt: true },
    { adresse: "M49", roh: "130m ATWS", unbekannt: true },
    { adresse: "K12", roh: "0900 000005", unbekannt: true },
    { adresse: "G9", roh: "Achtung: Unterlagen mitbringen", unbekannt: true },
  ],
}];

const vorschau = (props = {}) => lisbar(renderToStaticMarkup(createElement(ImportVorschau, {
  ergebnis: VORSCHAU, von: "21.09.2026", bis: "27.09.2026",
  onBestaetigen: () => {}, onAbbrechen: () => {}, ...props,
})));

/** La balise d'un bouton, pour lire son attribut `disabled` plutot que de
 *  deviner l'ordre des attributs que React ecrit. */
const knopf = (html, klasse) => {
  const m = new RegExp(`<button[^>]*class="[^"]*${klasse}[^"]*"[^>]*>`).exec(html);
  return m ? m[0] : "";
};

// ------------------------------------------------------------
//  ECRAN 1 — SCHICHT-DETAIL
// ------------------------------------------------------------
describe("① Schicht-Detail montre les six familles du contrat", () => {
  it("les contacts sont TYPES, et les deux Einweisungen ne se confondent pas", () => {
    const h = detail();
    expect(h).toContain("Ansprechpartner");
    // Recette D1 : `21.09!M46` et `M47` sont deux contacts DIFFERENTS.
    expect(h).toContain("Einweisung SAS");
    expect(h).toContain("Einweisung Flapo");
    expect(h).toContain("Herr Beispiel");
    expect(h).toContain("0900 000001");
    expect(h).toContain("05:30");
  });

  it("les consignes portent leur categorie, leur criticite et leur etat de classement", () => {
    const h = detail();
    expect(h).toContain("Gefahr: Oberleitung unter Spannung");
    expect(h).toContain("Sicherheit");
    expect(h, "un critique se lit dans une pastille rouge").toContain('class="wchip red"');
    expect(h, "une proposition attend, et le dit en ambre").toContain("Vorgeschlagen");
    expect(h).toContain("Bestätigt");
    expect(h, "la confirmation porte sa date").toContain("2026-09-29T05:00:00.000Z");
  });

  it("l'ordre est celui de la regle : le critique d'abord", () => {
    const h = detail();
    expect(h.indexOf("Oberleitung")).toBeLessThan(h.indexOf("Unterlagen mitbringen"));
  });

  // 01.10.2026 · Wortlaut 293 — l'Eigentum se LIT ici : la Maßnahme et ce
  // qu'elle entraîne (Personal, Material und Leistung), avec la firme.
  it("la propriete de la mesure se lit, avec ce qu'elle entraine et sa firme", () => {
    const h = detail();
    for (const f of ["Maßnahme", "Personal", "Material", "Leistung"]) expect(h, f).toContain(f);
    expect(h).toContain("Beispielbau GmbH");
    expect(h).toContain("Fremdfirma");
  });

  it("l'Einweisung montre ses cinq etats, son obligation, son heure et sa personne", () => {
    const h = detail();
    for (const mot of ["zu tun", "geplant", "erfolgt", "Unterschrift ausstehend", "Nachweis erhalten"])
      expect(h, mot).toContain(mot);
    expect(h).toContain("Einweisung ist Pflicht");
    expect(h).toContain("2026-09-28T18:00:00.000Z");
    expect(h, "un etat se pose, il ne se lit pas dans une note")
      .toContain("Ein Status wird gesetzt, nie aus einer Notiz gelesen.");
  });

  it("Art der Arbeit, SiPla, documents a emporter et remarques datees sont la", () => {
    const h = detail();
    expect(h).toContain("Kabelarbeiten im Gleisbereich");
    expect(h).toContain("4711");
    expect(h).toContain("Ausweis, Nachweis, PSA");
    expect(h).toContain("Nachtschicht, Übergabe am Tor");
    expect(h).toContain("2026-09-28T19:00:00.000Z");
  });

  it("les pastilles du haut comptent ce qui attend — et aucune n'est nue", () => {
    const h = detail();
    expect(h).toMatch(/class="wchip (slate|amber|red|green)"/);
    expect(h, "une pastille sans ton n'a ni fond ni couleur dans le gabarit")
      .not.toContain('class="wchip"');
  });
});

describe("② l'etat vide dit POURQUOI, il n'affiche pas un tiret", () => {
  it("sans contact, sans consigne, sans remarque : trois phrases, pas trois tirets", () => {
    const h = detail({ z: {} });
    expect(h).toContain("Noch kein Kontakt hinterlegt");
    expect(h).toContain("weder die Dispo-Mappe noch eine Hand hat hier einen eingetragen");
    expect(h).toContain("was hier fehlt, stand auch nicht in der Dispo-Mappe");
    expect(h).toContain("Keine Bemerkung für diesen Tag.");
    expect(h, "l'etat vide est le composant nomme de la maison").toContain("empty");
  });

  it("un champ non renseigne le DIT — il ne se remplit pas tout seul", () => {
    const h = detail({ z: {}, nurLesen: true });
    expect(h).toContain("noch einzutragen");
  });
});

describe("③ inconnu reste inconnu — jamais Josan par deduction", () => {
  // 01.10.2026 · Wortlaut 293 — le menu à quatre lignes est retiré ; la
  // règle « inconnu reste inconnu » tient sur la ligne qui le remplace.
  it("sans propriete tranchee, l'Eigentum dit « unbekannt » en ambre, et ou le trancher", () => {
    const h = detail({ z: {} });
    const z = /data-anker="schicht-detail\.eigentum\.stand"[\s\S]*?<\/div>/.exec(h)[0];
    expect(z, "un inconnu attend une decision : il est en ambre").toContain('class="wchip amber"');
    expect(z).toContain("unbekannt");
    expect(z, "jamais Josan par deduction").not.toContain("Josan");
    expect(z, "la phrase dit ou se tranche l'Eigentum").toContain("Im Baustellenkasten noch nicht festgelegt.");
    expect(h, "rien n'en decoule").not.toContain('data-anker="schicht-detail.eigentum.folge"');
  });

  it("le Kasten decide : sa marque bat celle du jour importe, et l'ecran n'offre aucun choix", () => {
    const h = detail({ kastenEigentum: { massnahme: "josan" } });
    const z = /data-anker="schicht-detail\.eigentum\.stand"[\s\S]*?<\/div>/.exec(h)[0];
    expect(z).toContain("Josan");
    expect(z).toContain("Festgelegt im Baustellenkasten.");
    expect(h).not.toMatch(/data-anker="schicht-detail\.eigentum\.wahl\./);
    const f = /data-anker="schicht-detail\.eigentum\.folge"[\s\S]*?<\/div>/.exec(h)[0];
    expect(f, "Personal, Material und Leistung suivent").toContain("Josan");
  });

  it("le composant n'ecrit JAMAIS lui-meme : aucun magasin n'est importe", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(),
      "src/modules/einsatzsteuerung/components/SchichtDetail.jsx"), "utf8");
    const code = src.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(code, "un ecran ne detient pas le droit d'ecrire").not.toMatch(/repository|storage\.js|supabase/i);
    expect(code, "la copie part sans presélection — la portee est un choix")
      .toContain("setKopie({ hinweisId: id, auswahl: [] })");
    expect(code, "le bouton de copie reste ferme tant qu'aucun jour n'est choisi")
      .toContain("disabled={kopie.auswahl.length === 0}");
  });
});

describe("④ le texte d'origine reste a cote de ce qui en a ete classe", () => {
  it("chaque valeur importee porte son brut, en repli, sans remplacer le texte classe", () => {
    const h = detail();
    expect(h, "le repli est un details/summary, pas un remplacement").toContain("Originaltext");
    expect(h).toContain("Einweisung SAS Frau Beispiel 0900 000002 05:30");
    expect(h).toContain("Maßnahme ist nicht von Josan");
    expect(h).toContain("sd-roh");
  });

  it("une valeur saisie a la main n'invente pas de brut", () => {
    const h = detail({ z: { kontakte: [{ art: KONTAKT_ART.ANSPRECHPARTNER, name: "Herr Beispiel", quelle: QUELLE.HAND }] } });
    expect(h).toContain("Von Hand");
    expect(h).not.toContain("Originaltext");
  });
});

describe("⑤ en lecture seule, aucune porte d'ecriture ne se rend", () => {
  it("ni ajout, ni retrait, ni confirmation, ni copie", () => {
    const h = detail({ nurLesen: true });
    expect(h).toContain("Nur lesen");
    for (const porte of ["Hinzufügen", "Entfernen", "Vorschlag bestätigen", "Hinweis kopieren", "Umschalten"])
      expect(h, porte).not.toContain(porte);
    expect(h, "aucun champ de saisie non plus").not.toContain("<input");
  });

  it("mais tout ce qui est SU reste lisible", () => {
    const h = detail({ nurLesen: true });
    expect(h).toContain("Beispielbau GmbH");
    expect(h).toContain("Kabelarbeiten im Gleisbereich");
    expect(h).toContain("0900 000001");
  });

  it("et sans onAendern, l'ecran se rend quand meme — il ne tombe pas", () => {
    expect(() => detail({ onAendern: undefined, onSchliessen: undefined })).not.toThrow();
  });
});

describe("⑥ sous 430 px, une colonne — et le gabarit connait la classe", () => {
  it("au bureau, pas de classe telephone", () => {
    expect(detail()).toContain('class="sd"');
    expect(detail()).not.toContain("sd-telefon");
  });

  it("a 375 px, la classe telephone est posee sur les deux ecrans", () => {
    amTelefon(375);
    expect(detail()).toContain("sd sd-telefon");
    expect(vorschau()).toContain("iv iv-telefon");
  });

  it("a 430 px c'est encore un telephone, a 431 ce n'en est plus un", () => {
    amTelefon(430);
    expect(detail()).toContain("sd-telefon");
    delete globalThis.window;
    amTelefon(431);
    expect(detail()).not.toContain("sd-telefon");
  });

  it("le gabarit porte la regle, et elle exige 44 px de cible", () => {
    // Un style absent ne se voit pas dans un HTML : il se mesure sur le
    // fichier. C'est la meme famille que le faux vert du pictogramme.
    const gabarit = fs.readFileSync(path.resolve(process.cwd(), "src/styles.js"), "utf8");
    const entete = gabarit.indexOf("UPDATE 2, MISSION B2");
    expect(entete, "le bloc de l'update 2 doit exister, et une seule fois").toBeGreaterThan(0);
    expect(gabarit.indexOf("UPDATE 2, MISSION B2", entete + 1)).toBe(-1);
    // On coupe APRES la prose : le commentaire, lui, a le droit de citer
    // « zero !important » — ce sont les REGLES qu'on mesure, pas le texte qui
    // les explique. Le premier essai de ce banc s'est fait avoir par sa
    // propre phrase, et c'est exactement le genre de vert (ou de rouge) qui
    // parle d'autre chose que de l'objet mesure.
    // ET ON COUPE AUSSI À LA FIN. 29.09.2026 · C5 : cette tranche allait
    // jusqu'au BOUT DU FICHIER. Tant que l'update 2 fermait le gabarit, cela
    // ne se voyait pas ; la phase C a posé cinq blocs derrière lui (.dka-*,
    // .ckl-*, .kvb-*, .kst-*/.lnwv-*, .akt-*/.phc-*), et ce banc s'est mis à
    // mesurer LEURS règles sous le nom de l'update 2 — il rougissait sur le
    // mot « !important » écrit dans LEUR commentaire. Un banc qui se trompe
    // de tranche ne dit rien de l'objet qu'il prétend garder : il s'arrête
    // désormais au bandeau du bloc suivant.
    const debut = gabarit.indexOf(".sd,.iv{", entete);
    const naechster = gabarit.indexOf("/* ============================================================", debut);
    const bloc = gabarit.slice(debut, naechster > 0 ? naechster : undefined);
    // TÉMOIN : la tranche doit être un vrai bloc, pas le fichier entier.
    expect(bloc.length, "la tranche de l'update 2 doit être bornée").toBeLessThan(
      gabarit.length - debut);
    expect(bloc).toContain("@media (max-width:430px)");
    expect(bloc).toContain(".sd-telefon");
    expect(bloc).toContain(".iv-telefon");
    expect(bloc, "cible de 44 px sur telephone (charte 4B, point 3)").toContain("min-height:44px");
    expect(bloc, "zero !important neuf (charte 4B, point 7)").not.toContain("!important");
    expect(bloc, "le mode sombre est complet, pas partiel (point 10)").toContain("[data-theme=dark] .sd");
    // Point 1 : aucune couleur en dur hors du theme. Les seules exceptions
    // sont les deux fonds sombres, ecrits comme les 4 384-4 385 voisines du
    // gabarit qui font deja exactement cela pour .wchip.amber et .green.
    const enDur = bloc.match(/#[0-9A-Fa-f]{3,6}/g) || [];
    expect(enDur.length, `couleurs en dur : ${enDur.join(" ")}`).toBeLessThanOrEqual(4);
  });
});

// ------------------------------------------------------------
//  ECRAN 2 — IMPORT-VORSCHAU
// ------------------------------------------------------------
describe("⑦ l'apercu d'import ne connait pas le faux succes", () => {
  it("le compte par semaine dit retenus, proposes, inconnus, doublons", () => {
    const h = vorschau();
    expect(h).toContain("Übernommen");
    expect(h).toContain("Vorgeschlagen");
    expect(h).toContain("Unbekannt");
    expect(h).toContain("21.09-27.09.26");
    expect(h).toContain("Gesamt");
  });

  it("chaque cellule non reconnue est MONTREE, avec son texte brut", () => {
    const h = vorschau();
    expect(h).toContain("Nicht erkannte Zellen");
    // Les quatre cas nommes par le concept : une propriete, un materiel, un
    // telephone, une ligne d'avertissement. Aucun ne disparait en silence.
    expect(h, "la propriete").toContain("Maßnahme ist nicht von Josan");
    expect(h, "le materiel").toContain("130m ATWS");
    expect(h, "le telephone").toContain("0900 000005");
    expect(h, "l'avertissement").toContain("Achtung: Unterlagen mitbringen");
    for (const adr of ["B34", "M49", "K12", "G9"]) expect(h, adr).toContain(adr);
  });

  it("chaque ligne offre un choix de type par cellule, et « ignorer » en est un", () => {
    const h = vorschau();
    for (const ziel of IMPORT_ZIELE) expect(h, ziel).toContain(`chip-pick`);
    expect(h).toContain("Ignorieren");
    expect(h).toContain("Kontakt");
    expect(h).toContain("Bemerkung");
    expect(h, "rien n'est preselectionne").toContain('aria-pressed="false"');
    expect(h, "et aucune cible n'est deja prise").not.toContain("chip-pick on");
  });

  it("la porte reste FERMEE tant qu'une cellule attend, et elle dit combien", () => {
    const h = vorschau();
    expect(knopf(h, "iv-ok"), "le bouton de confirmation est desactive").toContain("disabled");
    expect(h).toContain("Erst entscheiden");
    expect(h, "le compte porte son nom, il ne flotte pas nu").toContain("Noch offen");
    expect(h).toMatch(/Noch offen<!-- --> <!-- -->4|Noch offen[^<]*4/);
  });

  it("sans aucune cellule inconnue, la porte s'ouvre — et le dit", () => {
    const propre = [{ week: { tag: "28.09-04.10.26" }, statistik: { uebernommen: 2, duplikate: 0 },
      zellen: [{ adresse: "G9", roh: "Unterlagen mitbringen", ziel: "hinweis" },
        { adresse: "M46", roh: "Einweisung SAS", ziel: "kontakt" }] }];
    const h = vorschau({ ergebnis: propre });
    expect(knopf(h, "iv-ok")).not.toContain("disabled");
    expect(h).toContain("Jede Zelle hat ein Ziel gefunden");
    expect(h).not.toContain("Erst entscheiden");
  });

  it("les doublons se montrent — relire le classeur ne multiplie rien", () => {
    const h = vorschau();
    expect(h).toContain("Doppelte Zellen");
    expect(h).toContain("AC23");
    expect(h, "la cause d'annulation reste lisible").toContain("abgesagt wegen Sperrpause");
  });

  it("rien n'est ecrit avant la confirmation, et l'ecran le promet", () => {
    expect(vorschau()).toContain("Nichts wird geschrieben, bevor du bestätigst.");
  });

  it("un apercu vide dit pourquoi il est vide", () => {
    const h = vorschau({ ergebnis: [] });
    expect(h).toContain("Nichts zu importieren");
    expect(h).toContain("die gewählten Wochen enthalten keine einzige Zelle");
  });

  it("le contrat de dispoLesen est accepte en liste, en objet et en semaine seule", () => {
    const seule = VORSCHAU[0];
    for (const forme of [VORSCHAU, { wochen: VORSCHAU }, seule]) {
      const h = vorschau({ ergebnis: forme });
      expect(h, JSON.stringify(Object.keys(forme))).toContain("130m ATWS");
    }
  });

  it("cet ecran non plus n'ecrit rien", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(),
      "src/modules/einsatzsteuerung/components/ImportVorschau.jsx"), "utf8");
    const code = src.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(code).not.toMatch(/repository|storage\.js|supabase/i);
    expect(code, "il programme contre le contrat, pas contre l'importeur")
      .not.toMatch(/lib\/(excel|dispoImport|woche)\.js/);
  });
});

// ------------------------------------------------------------
//  LES CINQ LANGUES
// ------------------------------------------------------------
describe("les cinq langues, par le dictionnaire de la maison", () => {
  // Une phrase par ecran, choisie DISTINCTE dans chaque langue : deux langues
  // qui rendraient le meme mot ne prouveraient rien.
  const DETAIL_PHRASE = {
    fr: "Propriété de la mesure", en: "Ownership of the measure",
    tr: "Tedbirin sahipliği", pl: "Własność przedsięwzięcia", ro: "Proprietatea măsurii",
  };
  const VORSCHAU_PHRASE = {
    fr: "Aperçu de l'import", en: "Import preview",
    tr: "İçe aktarma önizlemesi", pl: "Podgląd importu", ro: "Previzualizarea importului",
  };

  for (const langue of ["fr", "en", "tr", "pl", "ro"]) {
    it(`${langue} : les deux ecrans parlent, et plus un mot d'allemand sur ces phrases`, () => {
      setActiveLang(langue);
      const d = detail();
      expect(d, "Schicht-Detail").toContain(DETAIL_PHRASE[langue]);
      expect(d, "l'allemand ne doit plus etre la").not.toContain("Eigentum der Maßnahme");
      const v = vorschau();
      expect(v, "Import-Vorschau").toContain(VORSCHAU_PHRASE[langue]);
      expect(v).not.toContain("Import-Vorschau<");
    });
  }

  it("les phrases de chaque langue sont bien DISTINCTES — sinon ce banc ne prouverait rien", () => {
    expect(new Set(Object.values(DETAIL_PHRASE)).size).toBe(5);
    expect(new Set(Object.values(VORSCHAU_PHRASE)).size).toBe(5);
  });

  it("un refus leve par la regle est traduit lui aussi — il passe par tt(e.message)", () => {
    for (const langue of ["fr", "en", "tr", "pl", "ro"]) {
      for (const refus of ["Einweisung: ohne Person kein Status",
        "Kopieren: bitte die Tage auswählen", "Hinweis ohne Text"]) {
        expect(AUTO[langue], `${langue} · ${refus}`).toHaveProperty(refus);
        expect(AUTO[langue][refus], `${langue} · ${refus}`).not.toBe(refus);
      }
    }
  });

  it("en allemand, la clef EST le texte — rien ne se perd", () => {
    setActiveLang("de");
    expect(detail()).toContain("Eigentum der Maßnahme");
    expect(vorschau()).toContain("Import-Vorschau");
  });
});
