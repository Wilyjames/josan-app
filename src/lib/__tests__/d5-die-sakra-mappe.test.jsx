// ============================================================
//  D5 (clause 219, section 5, écran 16) — LA SAKRA-MAPPE, DEUX ÉTAGES.
//
//  PREMIER ÉTAGE, la logique : dix sections depuis le 30.09 (Wortlaut 260 et
//  263 ④⑤, la section « Dokumente »), et chacune dit elle-même si elle
//  a été MESURÉE. C'est tout l'objet de cet écran — un homme sur la voie qui
//  lit « aucune consigne » ne se comporte pas comme celui qui lit « les
//  consignes n'ont pas été chargées », et la différence entre les deux est la
//  seule chose que ce banc défend.
//
//  SECOND ÉTAGE, l'écran RENDU (renderToStaticMarkup) : les ancres, les mots,
//  et le fait qu'un vide MESURÉ ne se dise pas comme un vide NON MESURÉ. Plus
//  la cascade de la feuille CONSTRUITE, résolue à 375 et 1280 px, dans les
//  deux thèmes.
//
//  LE MONDE EST INVENTÉ DE BOUT EN BOUT : la semaine, le chantier, les noms,
//  les numéros. Rien ne vient de l'entreprise.
//
//  CE QU'IL NE PROUVE PAS, ET IL LE DIT : un banc n'est pas un navigateur. Il
//  ne rend aucun pixel et ne sait pas si l'écran est beau. La preuve d'écran
//  reste due au sweep premium.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  MAPPE_ABSCHNITTE, ABSCHNITT_LABEL, NICHT_GEMESSEN,
  sakraMappe, schichtenHeute, zusatzDerSchicht, kontakteDerSchicht, hinweiseDerSchicht,
  eigentumDerSchicht, einweisungDerSchicht, checklisteDerBaustelle,
  nachweisDerSchicht, materialDerSchicht, chatDerSchicht, stummeAbschnitte,
} from "../sakra-mappe.js";
import SakraMappe from "../../components/SakraMappe.jsx";
import { css } from "../../styles.js";
import { resolveur, ohneKommentare } from "../../__tests__/_kaskade.js";

const NAME = "Alpha Erfunden";
const HEUTE = new Date("2026-09-30T05:00:00.000Z");

/** Un monde inventé : une semaine, un bloc, une personne, un jour. Le lundi de
 *  la semaine est choisi pour que le jour 2 tombe sur le 30.09.2026. */
function welt({ mitZusatz = true, uhrzeit = "07:00-16:00" } = {}) {
  const tage = Array.from({ length: 7 }, () => ({}));
  tage[2] = {
    uhrzeit, kunde: "Kunde Erfunden", anr: "A-0000", tp: "Tor 3, Halle Nord",
    ap: "Bravo Erfunden",
    z: mitZusatz ? {
      kontakte: [{ name: "Charlie Erfunden", art: "einweisung_flapo", telefon: "0000 000000" }],
      hinweise: [
        { text: "Zufahrt nur über Tor 3", kategorie: "organisation", kritisch: false },
        { text: "Oberleitung nicht abgeschaltet", kategorie: "sicherheit", kritisch: true },
      ],
      eigentum: { massnahme: "fremd", personal: "josan", material: "josan", leistung: "unbekannt" },
      einweisung: { pflicht: true, status: "unterschrift_ausstehend" },
    } : undefined,
  };
  const pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? { gemeldet: NAME, funktion: "SAS" } : {})) }];
  return {
    weeks: [{ tag: "KW40-erfunden", monday: new Date("2026-09-28T00:00:00.000Z").toISOString(),
      blocks: [{ titles: ["", "", "Baustelle Erfunden", "", "", "", ""], addr: "Erfundenstr. 1", days: tage, pers }] }],
    stammdaten: { mitarbeiter: [{ id: "m1", name: NAME }] },
  };
}

describe("D5 — la Schicht du jour, et rien qu'elle", () => {
  it("le plan non lu n'est PAS un plan vide", () => {
    expect(schichtenHeute(null, NAME, HEUTE)).toEqual({ gemessen: false });
    expect(schichtenHeute({ weeks: null }, NAME, HEUTE)).toEqual({ gemessen: false });
    expect(sakraMappe(null, NAME, { jetzt: HEUTE }).gemessen).toBe(false);
  });

  it("une personne sans nom ne reçoit pas la journée de tout le monde", () => {
    expect(schichtenHeute(welt(), "", HEUTE).gemessen).toBe(false);
  });

  it("un plan lu SANS Schicht aujourd'hui est mesuré, et il se dit tel quel", () => {
    const m = sakraMappe(welt(), "Zulu Erfunden", { jetzt: HEUTE });
    expect(m.gemessen, "un plan lu doit se dire lu").toBe(true);
    expect(m.schichten).toEqual([]);
  });

  it("la Schicht du jour porte le chantier, l'heure, le point de rendez-vous et la fonction", () => {
    const m = sakraMappe(welt(), NAME, { jetzt: HEUTE });
    expect(m.schichten).toHaveLength(1);
    const e = m.schichten[0].einsatz;
    expect(e.baustelle).toBe("Baustelle Erfunden");
    expect(e.uhrzeit).toBe("07:00-16:00");
    expect(e.von).toBe("07:00");
    expect(e.treffpunkt).toBe("Tor 3, Halle Nord");
    expect(e.funktion).toBeTruthy();
  });
});

describe("D5 — chaque section dit si elle a été mesurée, et jamais l'inverse", () => {
  const m = sakraMappe(welt(), NAME, { jetzt: HEUTE });
  const s = m.schichten[0];

  // 30.09.2026 · M1 (Wortlaut 260, 263 ④⑤) — LA DIXIÈME SECTION. « Dokumente »
  // entre APRÈS « nachweis » : c'est là que la SA, la Sakra ouvre la feuille
  // qui la concerne et signe sa zone. Le banc n'est pas affaibli — il compte
  // une section de plus, et il vérifie qu'elle se tait quand rien n'est lu.
  it("les dix sections du concept sont là, et dans son ordre", () => {
    expect(MAPPE_ABSCHNITTE).toEqual([
      "schicht", "kontakte", "hinweise", "eigentum", "einweisung",
      "checkliste", "nachweis", "dokumente", "material", "chat"]);
    for (const a of MAPPE_ABSCHNITTE) if (a !== "schicht") expect(s[a], a).toBeTruthy();
  });

  it("DOKUMENTE : sans magasin lu, la Mappe ne dit pas « rien à signer »", () => {
    expect(s.dokumente, "une source non lue rendue comme une absence de document")
      .toEqual({ gemessen: false });
    expect(stummeAbschnitte(s), "et le manque se NOMME au pied de la carte").toContain("dokumente");
    // Une source LUE et vide, elle, est mesurée — et ce n'est pas la même chose.
    const mitDok = sakraMappe(welt(), NAME, { jetzt: HEUTE, dokumente: [], person: { name: NAME } });
    expect(mitDok.schichten[0].dokumente).toEqual({ gemessen: true, liste: [] });
    expect(stummeAbschnitte(mitDok.schichten[0])).not.toContain("dokumente");
  });

  it("CONTACTS : celui du Kasten ET ceux du Zusatz, et la sorte porte son MOT", () => {
    expect(s.kontakte.gemessen).toBe(true);
    expect(s.kontakte.liste.map((k) => k.name)).toEqual(["Bravo Erfunden", "Charlie Erfunden"]);
    expect(s.kontakte.liste[1].label, "un jeton de code montré à l'écran").toBe("Einweisung Flapo");
  });

  it("CONSIGNES : l'ordre du module, la critique d'abord, et le MOT de la catégorie", () => {
    expect(s.hinweise.liste[0].kritisch).toBe(true);
    expect(s.hinweise.liste[0].kategorieLabel).toBe("Sicherheit");
  });

  it("PROPRIÉTÉ : quatre champs, et « unbekannt » n'est pas une firme étrangère", () => {
    const je = Object.fromEntries(s.eigentum.liste.map((x) => [x.feld, x]));
    expect(je.massnahme.fremd).toBe(true);
    expect(je.leistung.wert).toBe("unbekannt");
    expect(je.leistung.fremd, "une question sans réponse comptée comme un fait").toBe(false);
    expect(je.massnahme.wertLabel).toBe("Fremdfirma");
    expect(je.massnahme.label).toBe("Maßnahme");
  });

  it("EINWEISUNG : son état, son mot, et « offen » tant que le compte n'est pas soldé", () => {
    expect(s.einweisung.einweisung.pflicht).toBe(true);
    expect(s.einweisung.einweisung.label).toBe("Unterschrift ausstehend");
    expect(s.einweisung.einweisung.offen).toBe(true);
  });

  it("CHECKLISTE : elle n'existe pas encore (clause 235) et la Mappe LE DIT", () => {
    expect(s.checkliste).toEqual({ gemessen: false });
    // Et le jour où la source existera, une seule ligne changera ici.
    expect(checklisteDerBaustelle({ punkte: [{ text: "Absperrung", erledigt: false }] }))
      .toEqual({ gemessen: true, liste: [{ text: "Absperrung", erledigt: false }], offen: 1 });
  });

  it("NACHWEIS : sans magasin, la Mappe ne dit pas « rien à signer »", () => {
    expect(s.nachweis).toEqual({ gemessen: false });
    const mitLn = sakraMappe(welt(), NAME, { jetzt: HEUTE, lnState: {} });
    expect(mitLn.schichten[0].nachweis.gemessen).toBe(true);
    expect(mitLn.schichten[0].nachweis.zustand,
      "une case jamais touchée est rendue comme une absence, pas comme un état").toBeNull();
  });

  it("MATÉRIEL : deux faits, et chaque moitié absente se nomme séparément", () => {
    expect(materialDerSchicht(null, null)).toEqual({ gemessen: false });
    const a = materialDerSchicht(null, [{ id: "x" }]);
    expect(a.gemessen).toBe(true);
    expect(a.erwartet, "une moitié non lue rendue comme une liste vide").toBeNull();
    expect(a.beiMir).toHaveLength(1);
  });

  it("CHAT : la Mappe porte son ADRESSE, jamais une copie du fil", () => {
    expect(s.chat).toEqual({ gemessen: true, weekTag: "KW40-erfunden", block: 0, tag: 2,
      baustelle: "Baustelle Erfunden" });
    expect(Object.keys(s.chat)).not.toContain("nachrichten");
  });

  it("SANS ZUSATZ, quatre sections se taisent — et elles se NOMMENT", () => {
    const ohne = sakraMappe(welt({ mitZusatz: false }), NAME, { jetzt: HEUTE });
    const s2 = ohne.schichten[0];
    expect(zusatzDerSchicht(welt({ mitZusatz: false }), s2.einsatz),
      "un Zusatz absent rendu comme un objet vide").toBeNull();
    expect(s2.hinweise).toEqual({ gemessen: false });
    expect(s2.eigentum).toEqual({ gemessen: false });
    expect(s2.einweisung).toEqual({ gemessen: false });
    // Les contacts, eux, restent mesurés : le Kasten porte l'Ansprechpartner.
    expect(s2.kontakte.gemessen).toBe(true);
    expect(stummeAbschnitte(s2).sort())
      .toEqual(["checkliste", "dokumente", "eigentum", "einweisung", "hinweise", "material", "nachweis"]);
  });

  it("chaque section a un NOM en allemand — jamais un jeton de code à l'écran", () => {
    for (const a of MAPPE_ABSCHNITTE) {
      expect(ABSCHNITT_LABEL[a], a).toBeTruthy();
      expect(ABSCHNITT_LABEL[a], a).not.toBe(a);
    }
  });

  it("les fonctions de section refusent un argument nul sans jamais rendre `{}`", () => {
    expect(kontakteDerSchicht(null, null)).toEqual({ gemessen: false });
    expect(hinweiseDerSchicht(null)).toEqual({ gemessen: false });
    expect(eigentumDerSchicht(null)).toEqual({ gemessen: false });
    expect(einweisungDerSchicht(null)).toEqual({ gemessen: false });
    expect(nachweisDerSchicht(null, null)).toEqual({ gemessen: false });
    expect(chatDerSchicht(null)).toEqual({ gemessen: false });
  });
});

describe("D5 — l'écran RENDU : les ancres, et ce qu'on y lit", () => {
  const rendre = (props) => renderToStaticMarkup(createElement(SakraMappe, props));

  it("un plan NON LU ne se dit pas « aucune Schicht »", () => {
    const html = rendre({ mappe: null, name: NAME });
    expect(html).toContain('data-anker="sakra-mappe-ungelesen"');
    expect(html).toContain(NICHT_GEMESSEN);
    expect(html, "un plan non lu annoncé comme une journée libre")
      .not.toContain('data-anker="sakra-mappe-frei"');
  });

  it("un plan LU sans Schicht dit la journée libre, et elle est MESURÉE", () => {
    const html = rendre({ mappe: sakraMappe(welt(), "Zulu Erfunden", { jetzt: HEUTE }), name: "Zulu Erfunden" });
    expect(html).toContain('data-anker="sakra-mappe-frei"');
    expect(html).not.toContain('data-anker="sakra-mappe-ungelesen"');
  });

  it("la Schicht du jour porte ses ancres, et chaque section la sienne", () => {
    const html = rendre({ mappe: sakraMappe(welt(), NAME, { jetzt: HEUTE, lnState: {} }), name: NAME });
    for (const a of [
      "sakra-mappe", "sakra-mappe-kopf", "sakra-mappe-datum", "sakra-mappe-schicht",
      "sakra-mappe-schicht-kopf", "sakra-mappe-zeit", "sakra-mappe-fakten",
      "sakra-mappe-treffpunkt", "sakra-mappe-funktion", "sakra-mappe-kunde", "sakra-mappe-anr",
      "sakra-mappe-kontakte", "sakra-mappe-kontakt", "sakra-mappe-hinweise", "sakra-mappe-hinweis",
      "sakra-mappe-eigentum", "sakra-mappe-eigentum-feld", "sakra-mappe-einweisung",
      "sakra-mappe-einweisung-stand", "sakra-mappe-checkliste-stumm", "sakra-mappe-nachweis",
      "sakra-mappe-nachweis-stand", "sakra-mappe-nachweis-oeffnen", "sakra-mappe-material-stumm",
      "sakra-mappe-chat", "sakra-mappe-chat-oeffnen", "sakra-mappe-stumm-zeile",
    ]) expect(html, "ancre absente : " + a).toContain(`data-anker="${a}"`);
  });

  it("une section NON MESURÉE le dit à sa place ET dans la rangée du bas", () => {
    const html = rendre({ mappe: sakraMappe(welt(), NAME, { jetzt: HEUTE }), name: NAME });
    expect(html).toContain('data-anker="sakra-mappe-checkliste-stumm"');
    expect(html).toContain('data-abschnitt="checkliste"');
    // … et jamais une liste vide qui dirait « rien à cocher ».
    expect(html).not.toContain('data-anker="sakra-mappe-checkliste-punkt"');
  });

  it("un champ absent se NOMME — jamais un tiret muet", () => {
    const html = rendre({ mappe: sakraMappe(welt({ uhrzeit: "" }), NAME, { jetzt: HEUTE }), name: NAME });
    expect(html).toContain("nicht angegeben");
  });

  it("l'écran n'écrit NULLE PART : aucun geste ne vient de la Mappe elle-même", () => {
    const src = ohneKommentare(
      // Le fichier du composant, relu tel quel : une lecture n'est pas un acte.
      String(SakraMappe));
    expect(src).not.toMatch(/Repository\s*\./);
    expect(src).not.toMatch(/logEreignis|sSet\(|\.rpc\(/);
  });
});

describe("D5 — la feuille construite : le bloc de la Mappe, à 375 et 1280 px", () => {
  const R = resolveur(css);
  const HTML = { tag: "html", classes: [], attrs: {} };
  const HTML_D = { tag: "html", classes: [], attrs: { "data-theme": "dark" } };
  const pile = (thema, ...els) => [thema === "dunkel" ? HTML_D : HTML, ...els];
  const messen = (thema, breite, ...els) => R.rechnen(pile(thema, ...els), { thema, breite });
  const el = (cls) => ({ tag: "div", classes: cls, attrs: {} });

  const BLOC = (() => {
    const a = css.indexOf("== ANKER-D5-MAPPE ==");
    const b = css.indexOf("---- fin ANKER-D5-MAPPE ----");
    if (!(a > -1 && b > a)) return "";
    const debut = css.lastIndexOf("/*", a);
    return css.slice(debut > -1 ? debut : a, b);
  })();

  it("le bloc existe et se ferme par ses deux ancres", () => {
    expect(BLOC.length, "le bloc D5-MAPPE est introuvable").toBeGreaterThan(1500);
  });

  it("AUCUNE COULEUR EN DUR, aucun `!important` neuf, aucun dégradé", () => {
    const nu = ohneKommentare(BLOC);
    const hex = nu.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    expect(hex, "couleurs littérales : " + hex.join(", ")).toEqual([]);
    expect((nu.match(/!important/g) || []).length).toBe(0);
    expect((nu.match(/linear-gradient|radial-gradient/g) || []).length).toBe(0);
    expect((nu.match(/--sh-[4-9]/g) || []).length).toBe(0);
  });

  it("UNE COLONNE, TOUJOURS — cet écran vit dans une poche", () => {
    for (const breite of [375, 1280]) {
      const m = messen("hell", breite, el(["sm-mappe"]));
      expect(R.wert(m, "flex-direction"), String(breite)).toBe("column");
    }
    // Clause 311 (01.10.2026, REDESIGN-311 · SAKRA-MAPPE) : au bureau la Mappe
    // ne tient plus dans une colonne de lecture de 575 px au milieu de
    // l'écran ; elle prend la largeur d'un écran de travail et ses sections
    // passent en deux colonnes de cartes. Au téléphone, une colonne, comme
    // avant, et la mesure de lecture tient toujours sous 1 000 px.
    const gross = messen("hell", 1280, el(["sm-mappe"]));
    expect(R.wert(gross, "max-width")).toBe("min(1080px,100%)");
    expect(R.wert(messen("hell", 1280, el(["sm-mappe"]), el(["sm-raster"])), "columns")).toBe("2");
    expect(R.wert(messen("hell", 375, el(["sm-mappe"]), el(["sm-raster"])), "columns")).not.toBe("2");
  });

  it("SOUS 430 px : les faits passent sur une colonne, la propriété aussi", () => {
    const f = messen("hell", 375, el(["sm-mappe"]), el(["sm-fakten"]));
    expect(R.wert(f, "grid-template-columns")).toBe("minmax(0,1fr)");
    const e = messen("hell", 375, el(["sm-mappe"]), el(["sm-eig"]), { tag: "li", classes: [], attrs: {} });
    expect(R.wert(e, "flex-direction")).toBe("column");
  });

  it("UN NUMÉRO SE COMPOSE AU POUCE : le lien tél. atteint 44 px", () => {
    const tap = R.jeton("--tap");
    const a = messen("hell", 375, el(["sm-mappe"]), { tag: "a", classes: ["sm-tel"], attrs: {} });
    expect(R.wert(a, "min-height")).toBe(tap);
    expect(ohneKommentare(BLOC)).toMatch(/\.sm-tel:focus-visible\{outline:2px solid var\(--fokus\)/);
  });

  it("LE BANDEAU « NON MESURÉ » NE RESSEMBLE PAS À UNE CARTE PLEINE", () => {
    for (const thema of ["hell", "dunkel"]) {
      const m = messen(thema, 375, el(["sm-mappe"]), el(["sm-stumm"]));
      expect(String(R.wert(m, "border-style") || R.wert(m, "border") || ""), thema).toContain("dashed");
    }
  });

  it("LES ZONES SÛRES sont comprises, à gauche comme à droite", () => {
    const m = messen("hell", 375, el(["sm-mappe"]));
    expect(R.wert(m, "padding-left")).toBe(R.jeton("--sicher-links"));
    expect(R.wert(m, "padding-right")).toBe(R.jeton("--sicher-rechts"));
  });
});
