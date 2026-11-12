// ============================================================
//  05.09.2026 · LE PROPRIÉTAIRE — « quand on clique sur les Aufgaben qui sont
//  zugewiesen, ça doit s'ouvrir pour qu'on voie le détail de TOUT ce qui a été
//  écrit pour l'Aufgabe ».
//
//  CE QUE LA CARTE TAISAIT, mesuré avant la réparation : elle montrait le
//  titre, deux chips, une ligne de méta et la description. Le magasin, lui,
//  portait DÉJÀ — et ne montrait nulle part : qui a donné la tâche
//  (`zugewiesenVon`), qui l'a posée (`gesetztVon`), le responsable, les
//  co-porteurs (`mitwirkende`), les sous-tâches (`unteraufgaben`, Bloc 26 :
//  AUCUNE surface jusqu'ici), les DEUX échéances — celle du demandeur et celle
//  qui a été acceptée, la seule opposable (décision 22 du 05.09) —, le motif de
//  renvoi (`nachbesserung`) et le fil des messages.
//
//  COMMENT CE BANC MESURE, et ce qu'il ne prétend pas : la maison rend ses
//  composants en STATIQUE (`renderToStaticMarkup`) — il n'y a pas de DOM
//  interactif au banc. L'état OUVERT est donc un composant à lui (`AufgabeDetail`)
//  et se rend directement ; le GESTE qui l'ouvre (clic, Entrée, Espace) se lit
//  dans la SOURCE, comme les bancs KETTE de la maison lisent leurs portes.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisElementende } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { AufgabeKarte, AufgabeDetail } from "../components/TodoEcke.jsx";

const QUELLE = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "components", "TodoEcke.jsx"), "utf8");
const td = { todoStatus: async () => {}, todoOrganisation: async () => {}, todoNachricht: async () => {}, todoLoeschen: async () => {} };
const wer = { rolle: "teamleiter" };

/** Une tâche assignée qui porte TOUT ce que le magasin sait porter. */
const VOLL = {
  id: "t-voll",
  titel: "Sicherungsposten für KW 38 stellen",
  beschreibung: "Zwei Posten, Gleis 4.\nDer zweite erst ab Mittwoch.",
  prioritaet: "wichtig",
  status: "in_arbeit",
  quelle: "zugewiesen",
  zugewiesenVon: "chefin",
  gesetztVon: "master",
  besitzerRolle: "einsatzleiter",
  besitzerName: "Nadine",
  deadline: "2026-09-22T00:00:00.000Z",
  organisationStatus: "akzeptiert",
  organisationDeadline: "2026-09-21T00:00:00.000Z",
  nachbesserung: "Der zweite Posten fehlt noch.",
  mitwirkende: [{ rolle: "material", name: "Silke" }, { rolle: "fuhrpark" }],
  unteraufgaben: [{ id: "u1", titel: "Posten A melden", erledigt: true }, { id: "u2", titel: "Posten B melden" }],
  vorschlagKey: "kw38-gleis4",
  updatedAt: "2026-09-05T09:00:00.000Z",
  nachrichten: [
    { id: "n1", von: "chefin", text: "Bitte bis Montag melden.", ts: "2026-09-04T08:00:00.000Z" },
    { id: "n2", von: "einsatzleiter", text: "Posten A steht.", ts: "2026-09-04T17:30:00.000Z" },
  ],
};
/** La même, nue : rien que le titre et le nécessaire. */
const NACKT = { id: "t-nackt", titel: "Kurz notiert", prioritaet: "info", status: "offen", quelle: "selbst" };

const detail = (t) => renderToStaticMarkup(<AufgabeDetail t={t} td={td} wer={wer} toast={() => {}} />);
const karte = (t) => renderToStaticMarkup(<AufgabeKarte t={t} td={td} wer={wer} toast={() => {}} />);

// ============================================================
describe("① l'en-tête de la carte est le bouton qui déplie", () => {
  it("il porte le rôle, le focus clavier et son état — au rendu", () => {
    const h = karte(VOLL);
    expect(h, "l'en-tête n'est pas un bouton").toMatch(/class="kf-item-h td-karte-h"/);
    expect(h).toMatch(/role="button"/);
    expect(h).toMatch(/tabindex="0"/i);
    expect(h, "l'état plié/déplié n'est pas annoncé").toMatch(/aria-expanded="false"/);
  });

  it("le clic ET le clavier ouvrent — Entrée comme Espace (source)", () => {
    const i = QUELLE.indexOf('className="kf-item-h td-karte-h"');
    expect(i, "l'en-tête dépliant a disparu").toBeGreaterThan(0);
    const bloc = bisElementende(QUELLE, i);
    expect(bloc).toMatch(/onClick=\{\(\) => setDetailOffen\(\(o\) => !o\)\}/);
    expect(bloc, "Entrée n'ouvre pas").toMatch(/e\.key === "Enter"/);
    expect(bloc, "Espace n'ouvre pas").toMatch(/e\.key === " "/);
    expect(bloc, "la barre d'espace fait défiler la page si on ne l'arrête pas").toMatch(/preventDefault\(\)/);
  });
});

// ============================================================
describe("② plié, la carte est exactement celle d'avant", () => {
  it("le titre et la description restent, le détail n'est pas là", () => {
    const h = karte(VOLL);
    expect(h).toMatch(/Sicherungsposten für KW 38/);
    expect(h).toMatch(/Zwei Posten, Gleis 4/);
    expect(h, "le détail est ouvert alors que personne n'a cliqué").not.toMatch(/td-detail-dl/);
    expect(h).not.toMatch(/Teilaufgaben/);
  });
});

// ============================================================
describe("③ déplié, TOUT ce que le magasin porte est à l'écran", () => {
  const d = detail(VOLL);

  it("les personnes : qui a donné, qui a posé, qui porte, qui participe", () => {
    expect(d).toMatch(/Zugewiesen von/);
    expect(d).toMatch(/Gesetzt von/);
    expect(d).toMatch(/Zuständig/);
    expect(d).toMatch(/Nadine/);
    expect(d).toMatch(/Mitwirkende/);
    expect(d, "un co-porteur nommé ne paraît pas").toMatch(/Silke/);
  });

  it("les deux échéances, et laquelle fait foi (décision 22)", () => {
    expect(d).toMatch(/Frist/);
    expect(d).toMatch(/Organisation/);
    expect(d, "l'échéance acceptée ne dit pas qu'elle est celle qui compte").toMatch(/gilt für die Frist/);
  });

  it("le motif de renvoi, et les sous-tâches cochées ou non", () => {
    expect(d).toMatch(/Nachzubessern/);
    expect(d).toMatch(/Der zweite Posten fehlt noch/);
    expect(d).toMatch(/Teilaufgaben/);
    expect(d, "une sous-tâche faite ne se distingue pas").toMatch(/☑ Posten A melden/);
    expect(d).toMatch(/☐ Posten B melden/);
  });

  it("la description entière, ses sauts de ligne préservés", () => {
    expect(d).toMatch(/Der zweite erst ab Mittwoch/);
    expect(QUELLE, "un saut de ligne écrit se perdrait à l'affichage").toMatch(/\.td-detail-text|td-detail-text/);
  });

  it("le fil des messages fait partie du détail — « tout ce qui a été écrit »", () => {
    expect(d).toMatch(/Bitte bis Montag melden/);
    expect(d).toMatch(/Posten A steht/);
  });

  it("priorité, statut et dernière modification", () => {
    expect(d).toMatch(/Priorität/);
    expect(d).toMatch(/Status/);
    expect(d).toMatch(/Zuletzt geändert/);
  });
});

// ============================================================
describe("④ un champ que le magasin ne porte pas n'invente aucune ligne", () => {
  const d = detail(NACKT);

  it("ni assignateur, ni participants, ni sous-tâches, ni renvoi", () => {
    expect(d).not.toMatch(/Zugewiesen von/);
    expect(d).not.toMatch(/Gesetzt von/);
    expect(d).not.toMatch(/Mitwirkende/);
    expect(d).not.toMatch(/Teilaufgaben/);
    expect(d).not.toMatch(/Nachzubessern/);
    expect(d).not.toMatch(/Organisation/);
  });

  it("et l'absence de description SE DIT, au lieu de laisser un trou", () => {
    expect(d).toMatch(/Keine Beschreibung hinterlegt/);
  });
});

// ============================================================
describe("⑤ le fil n'est jamais rendu deux fois", () => {
  it("le bouton « Nachrichten » ne double pas le fil du détail (source)", () => {
    expect(QUELLE, "le fil autonome n'est pas gardé contre le détail ouvert")
      .toMatch(/\{threadOpen && !detailOffen && <Nachrichten/);
  });

  it("le détail rend le fil une seule fois", () => {
    const d = detail(VOLL);
    expect(d.split("td-thread").length - 1, "le fil est rendu plus d'une fois").toBe(1);
  });
});

// ============================================================
describe("⑥ la forme du détail est déclarée, elle n'est pas improvisée", () => {
  it("les classes du détail existent dans la feuille de la maison", () => {
    const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "styles.js"), "utf8");
    for (const k of [".td-karte-h", ".td-karte-caret", ".td-detail", ".td-detail-dl", ".td-detail-text", ".td-detail-sub"])
      expect(css, `classe ${k} employée sans être déclarée`).toContain(k);
  });

  it("l'en-tête cliquable montre un anneau de focus visible", () => {
    const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "styles.js"), "utf8");
    expect(css).toMatch(/\.td-karte-h:focus-visible\{[^}]*var\(--ring\)/);
  });
});
