// ============================================================
//  S4 · 01.10.2026 — LES DEUX ÉCRANS DU KOMPASS, RENDUS.
//  (Concept concret v1, §5 ; concept « entreprise vivante » v1, §9.)
//
//  CE QUE CE BANC TIENT : un geste sans porte n'est PAS rendu, un manque
//  porte une LIGNE et jamais un vide, et un inconnu ne se déguise pas en
//  fait. Plus la cascade de la feuille CONSTRUITE, pour que les classes
//  neuves existent vraiment.
//
//  CE QU'IL NE PROUVE PAS, ET IL LE DIT : un banc n'est pas un navigateur. Il
//  ne rend aucun pixel, il ne mesure aucun rectangle, et il ne dit pas si
//  l'écran est lisible au pouce. La preuve d'écran reste due.
//
//  MONDE INVENTÉ : « Musterstadt Hbf », « Erika Muster », « Theo Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Kompass from "../../components/Kompass.jsx";
import SakraMappe from "../../components/SakraMappe.jsx";
import { css } from "../../styles.js";
import { resolveur, ohneKommentare } from "../../__tests__/_kaskade.js";
import {
  kompassFuerProfil, mappeKopf, NICHT_GEMESSEN, OHNE_FRIST, OHNE_VERANTWORTLICHEN,
} from "../kompass.js";
import { weltFuerKoordination } from "../../modules/koordination/sichten.js";
import { materialNichtErhaltenQuelle, nichtErhaltenSchluessel }
  from "../../modules/material/nichterhalten.js";

const ORT = "Musterstadt Hbf";
const SAKRA = "Erika Muster";
const GERAET = "GSM-R-Gerät";
const TAG = "2026-10-08";
const JETZT = `${TAG}T21:40:00.000Z`;

const meldung = { weekTag: "2026-W41", block: "0", tag: "3", datum: TAG,
  beginn: `${TAG}T22:00:00.000Z`, baustelle: ORT, artikel: GERAET,
  artikelId: "inv-gsmr", person: SAKRA, eigentum: "fremd", firma: "Muster-Bau GmbH",
  gemeldetAm: `${TAG}T21:35:00.000Z`, gemeldetVon: SAKRA, id: "m-1" };

const welt = () => weltFuerKoordination({ jetzt: JETZT,
  nichtErhaltenGemeldet: materialNichtErhaltenQuelle(
    [{ ...meldung, schluessel: nichtErhaltenSchluessel(meldung) }], []),
  einweisungFehlt: [{ name: ORT, baustelle: ORT, tag: TAG, person: SAKRA }] });

const rendern = (el) => renderToStaticMarkup(el);

describe("S4 · écran — le Kompass en tête d'un écran d'accueil", () => {
  const kompass = () => kompassFuerProfil("material", welt(), { jetzt: JETZT });

  it("file non lue : l'écran écrit « nicht gemessen », il ne dit pas « rien à faire »", () => {
    const html = rendern(createElement(Kompass, { kompass: kompassFuerProfil("material", null) }));
    expect(html).toContain('data-anker="kompass-ungelesen"');
    expect(html).toContain(NICHT_GEMESSEN);
    expect(html).not.toContain('data-anker="kompass-leer"');
  });

  it("chaque tâche montre son responsable, son échéance et sa condition de clôture", () => {
    const html = rendern(createElement(Kompass, { kompass: kompass() }));
    expect(html).toContain('data-anker="kompass-aufgabe"');
    expect(html).toContain('data-anker="kompass-aufgabe-verantwortlich"');
    expect(html).toContain('data-anker="kompass-aufgabe-frist"');
    expect(html).toContain('data-anker="kompass-aufgabe-abschluss"');
    expect(html).toContain("Materialwirtschaft");
  });

  it("un geste sans porte n'est PAS rendu", () => {
    const ohne = rendern(createElement(Kompass, { kompass: kompass() }));
    expect(ohne).not.toContain('data-anker="kompass-aufgabe-oeffnen"');
    expect(ohne).not.toContain('data-anker="kompass-aufgabe-vertagen"');
    const mit = rendern(createElement(Kompass, { kompass: kompass(),
      onGehZu: () => {}, onVertagen: () => {}, onAblehnen: () => {} }));
    expect(mit).toContain('data-anker="kompass-aufgabe-oeffnen"');
    expect(mit).toContain('data-anker="kompass-aufgabe-vertagen"');
    expect(mit).toContain('data-anker="kompass-aufgabe-ablehnen"');
  });

  it("une absence d'échéance est une LIGNE, pas un vide", () => {
    const w = weltFuerKoordination({ jetzt: JETZT, materialNichtBereit: 3 });
    const html = rendern(createElement(Kompass,
      { kompass: kompassFuerProfil("material", w, { jetzt: JETZT }) }));
    expect(html).toContain('data-anker="kompass-ohne-frist"');
    expect(html).toContain(OHNE_FRIST);
    expect(html).toContain('data-anker="kompass-luecken"');
  });

  it("les reports non lus se disent à l'écran", () => {
    const html = rendern(createElement(Kompass, { kompass: kompass() }));
    expect(html).toContain('data-anker="kompass-aufschuebe-stumm"');
  });

  it("un refus s'affiche À CÔTÉ de la tâche, qui reste", () => {
    const k = kompassFuerProfil("material", welt(), { jetzt: JETZT, aufschuebe: [
      { id: kompass().aufgaben.find((a) => a.regel === "material_nicht_bereit").id,
        art: "abgelehnt", grund: "Nicht unsere Bereitstellung", wer: "Theo Muster",
        zeit: `${TAG}T21:36:00.000Z` }] });
    const html = rendern(createElement(Kompass, { kompass: k }));
    expect(html).toContain('data-anker="kompass-aufgabe-abgelehnt"');
    expect(html).toContain("Nicht unsere Bereitstellung");
    expect(html).toContain('data-anker="kompass-aufgabe"');
  });

  it("le mot du responsable manquant existe et n'est pas vide", () => {
    expect(OHNE_VERANTWORTLICHEN.length).toBeGreaterThan(5);
  });
});

describe("S4 · écran — l'en-tête de la Sakra-Mappe et le geste « Nicht erhalten »", () => {
  /** La Mappe la plus courte qui porte ce que cet écran rend : une Schicht,
   *  ses sections mesurées, et rien d'inventé ailleurs. */
  const mappe = (extra = {}) => ({
    tag: TAG, gemessen: true,
    schichten: [{
      einsatz: { id: "e-1", weekTag: "2026-W41", block: 0, tag: 3, baustelle: ORT,
        kunde: "Kunde Beispiel", anr: "A-MUSTER-42", funktion: "150 SA",
        zweitfunktion: "", uhrzeit: "22:00-06:00", von: "22:00", bis: "06:00",
        treffpunkt: "Tor 3", ansprechpartner: "Theo Muster" },
      kontakte: { gemessen: true, liste: [] },
      hinweise: { gemessen: true, liste: [] },
      eigentum: { gemessen: false },
      einweisung: { gemessen: true, einweisung: null },
      checkliste: { gemessen: false },
      nachweis: { gemessen: false },
      dokumente: { gemessen: false },
      material: { gemessen: true, erwartet: [GERAET, "Handlampe"],
        posten: [{ name: GERAET, artikelId: "inv-gsmr", menge: 1, einheit: "Stück" },
          { name: "Handlampe", artikelId: null, menge: null, einheit: null }],
        beiMir: [], eigentum: { wert: "fremd", firma: "Muster-Bau GmbH", label: "Fremdfirma" } },
      chat: { gemessen: true, weekTag: "2026-W41", block: 0, tag: 3, baustelle: ORT },
      kopf: mappeKopf(welt(), { schicht: { baustelle: ORT, tag: TAG }, person: SAKRA }),
      ...extra,
    }],
  });

  it("l'en-tête nomme les points encore ouverts avant la vacation", () => {
    const html = rendern(createElement(SakraMappe, { mappe: mappe(), name: SAKRA }));
    expect(html).toContain('data-anker="sakra-mappe-kopfpunkte"');
    expect(html).toContain('data-anker="sakra-mappe-kopfpunkt"');
    expect(html).toContain('data-anker="sakra-mappe-kopfpunkte-anzahl"');
    // Le NOMBRE n'est pas dans la phrase : le titre reste nu.
    expect(html).toContain("Noch offen vor der Schicht");
  });

  it("file non lue : l'en-tête dit « nicht gemessen », jamais « aucun point »", () => {
    const html = rendern(createElement(SakraMappe,
      { mappe: mappe({ kopf: mappeKopf(null, { schicht: { baustelle: ORT }, person: SAKRA }) }),
        name: SAKRA }));
    expect(html).toContain('data-anker="sakra-mappe-kopfpunkte-stumm"');
    expect(html).toContain(NICHT_GEMESSEN);
  });

  it("chaque équipement attendu est une LIGNE, et le geste n'existe qu'avec sa porte", () => {
    const ohne = rendern(createElement(SakraMappe, { mappe: mappe(), name: SAKRA }));
    expect(ohne).toContain('data-anker="sakra-mappe-material-posten"');
    expect(ohne).not.toContain('data-anker="sakra-mappe-material-nicht-erhalten"');
    const mit = rendern(createElement(SakraMappe,
      { mappe: mappe(), name: SAKRA, onNichtErhalten: () => {} }));
    const treffer = mit.split('data-anker="sakra-mappe-material-nicht-erhalten"').length - 1;
    // DEUX équipements, DEUX boutons : deux manques ne font pas une tâche.
    expect(treffer).toBe(2);
  });

  it("la propriété de la mesure se lit AVANT d'appuyer", () => {
    const html = rendern(createElement(SakraMappe, { mappe: mappe(), name: SAKRA }));
    expect(html).toContain('data-anker="sakra-mappe-material-eigentum"');
    expect(html).toContain('data-eigentum="fremd"');
    expect(html).toContain("Muster-Bau GmbH");
  });

  it("propriété non lue : la ligne le dit, elle ne suppose pas Josan", () => {
    const m = mappe();
    m.schichten[0].material = { ...m.schichten[0].material, eigentum: null };
    const html = rendern(createElement(SakraMappe, { mappe: m, name: SAKRA }));
    expect(html).toContain('data-anker="sakra-mappe-material-eigentum-stumm"');
    expect(html).not.toContain('data-eigentum=');
  });
});

describe("S4 · écran — la feuille CONSTRUITE porte le bloc du Kompass", () => {
  const R = resolveur(css);
  const HTML = { tag: "html", classes: [], attrs: {} };
  const HTML_D = { tag: "html", classes: [], attrs: { "data-theme": "dark" } };
  const pile = (thema, ...els) => [thema === "dunkel" ? HTML_D : HTML, ...els];
  const messen = (thema, breite, ...els) => R.rechnen(pile(thema, ...els), { thema, breite });
  const el = (cls) => ({ tag: "div", classes: cls, attrs: {} });

  const BLOC = (() => {
    const a = css.indexOf("== ANKER-S4-KOMPASS ==");
    const b = css.indexOf("---- fin ANKER-S4-KOMPASS ----");
    if (!(a > -1 && b > a)) return "";
    const debut = css.lastIndexOf("/*", a);
    return css.slice(debut > -1 ? debut : a, b);
  })();

  it("le bloc existe et se ferme par ses deux ancres", () => {
    expect(BLOC.length, "le bloc S4-KOMPASS est introuvable").toBeGreaterThan(1000);
  });

  it("AUCUNE COULEUR EN DUR, aucun `!important`, aucun dégradé", () => {
    const nu = ohneKommentare(BLOC);
    const hex = nu.match(/#[0-9a-fA-F]{3,8}(?![0-9a-fA-F])/g) || [];
    expect(hex, "couleurs littérales : " + hex.join(", ")).toEqual([]);
    expect((nu.match(/!important/g) || []).length).toBe(0);
    expect((nu.match(/linear-gradient|radial-gradient/g) || []).length).toBe(0);
    expect((nu.match(/--sh-[3-9]/g) || []).length).toBe(0);
  });

  it("UNE COLONNE au téléphone : les quatre champs ne se serrent pas à 375 px", () => {
    const m = messen("hell", 375, el(["kp-a-felder"]));
    expect(R.wert(m, "grid-template-columns")).toBe("minmax(0,1fr)");
    const d = messen("hell", 1280, el(["kp-a-felder"]));
    expect(R.wert(d, "grid-template-columns")).toBe("auto minmax(0,1fr)");
  });

  it("un manque porte un trait : il ne se confond pas avec une valeur", () => {
    const m = messen("hell", 375, el(["kp-fehlt"]));
    expect(String(R.wert(m, "border") || "")).toContain("dashed");
  });

  it("le dépliant des reports a une cible au pouce", () => {
    const nu = ohneKommentare(BLOC);
    expect(nu).toContain(".kp-vertagt-box>summary");
    expect(nu).toContain("min-height:var(--tap)");
  });
});
