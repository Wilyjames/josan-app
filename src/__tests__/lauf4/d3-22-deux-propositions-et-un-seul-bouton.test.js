// ============================================================
//  LAUF 4 · lot D3 — DEUX PROPOSITIONS À L'ÉCRAN, DEUX BOUTONS IDENTIQUES,
//  ET AUCUN MOYEN DE DIRE LEQUEL.
//
//  LA FAUTE, NOMMÉE PAR LA MAISON ELLE-MÊME
//  (`scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md`, obstacle « i ») :
//
//      « répété par ligne .dc-zeile, key=v.zeiger.id — JAMAIS UN ATTRIBUT DOM :
//        la ligne affiche v.eintrag.name OU, à défaut, v.zeiger.wurzel SEUL
//        (sans le ziel ni la rolle) — pas assez pour reconstruire ou viser
//        l'id complet sans le découper. »
//
//  Le `key` de React n'arrive jamais dans le DOM. Les deux boutons d'une ligne
//  portent bien leur ancre (`datencenter.vorschlag.bestaetigen` /
//  `.verwerfen`), mais elles sont RÉPÉTÉES à l'identique sur chaque ligne :
//  avec deux propositions affichées, une recette d'écran voit deux boutons
//  jumeaux et ne peut pas dire lequel répond à SA proposition. L'id, lui, est
//  composite et indivisible — `wurzel>ziel>rolle`, « dr:q:re:RE-VT2609-9001>
//  kasten:VT2609-B01>weistNach » — et le DSL de l'écran n'a pas de primitive
//  pour le découper. Il faut donc que la LIGNE le porte, entier.
//
//  CE QUE LE CORRECTIF DÉBLOQUE, MESURÉ ET PAS SUPPOSÉ : les deux portes dont
//  l'obstacle est exactement celui-là —
//  `dokumentregisterZeigerRepository.vorschlagBestaetigen` (3 gestes) et
//  `vorschlagVerwerfen` (2 gestes). Les autres portes `…Zeiger…` du même
//  relevé sont bloquées par des causes qu'un attribut ne touche pas : aucun
//  appelant du tout (`zeigerSchliessen`, `zeigerWiederOeffnen`,
//  `zeigerSetzenViele` — obstacle « v ») ou un triplet calculé par l'analyse
//  et non saisi (`zeigerSetzen`). CINQ gestes, donc, et c'est la mesure qui a
//  raison.
//
//  LA FORME : l'attribut SUR la ligne qui portait déjà le `key`, par
//  remplacement, SANS COMMENTAIRE — un commentaire est une insertion, et ce
//  fichier est cité par ligne par les relevés (`:112-125`, `:126-127`,
//  `:164`). Le fichier garde son compte de lignes : clause ④.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DatencenterSituationen from "../../modules/datencenter/components/DatencenterSituationen.jsx";

const RACINE = fileURLToPath(new URL("../../../", import.meta.url));
const DATEI = "src/modules/datencenter/components/DatencenterSituationen.jsx";

// Les deux ids sont ceux du relevé : composites, réels, et indivisibles.
const ID_A = "dr:q:re:RE-VT2609-9001>kasten:VT2609-B01>weistNach";
const ID_B = "dr:q:re:RE-VT2609-9002>kasten:VT2609-B02>weistNach";
const zeiger = (id, wurzel) => ({ id, wurzel, ziel: { art: "kasten", id: "VT2609-B01" },
  rolle: "weistNach", indizien: [{ art: "nummer", text: "Rechnungsnummer im Namen" }] });

const markup = () => renderToStaticMarkup(createElement(DatencenterSituationen, {
  situationen: { anzahl: 2, deckung: null, ohneZeiger: [], fehlendeQuellen: null,
    vorschlaege: [
      { zeiger: zeiger(ID_A, "dr:q:re:RE-VT2609-9001"), eintrag: { id: "e1", name: "RE-VT2609-9001.pdf" } },
      { zeiger: zeiger(ID_B, "dr:q:re:RE-VT2609-9002"), eintrag: null },
    ] },
  zielName: (z) => z.id, akteur: "Carla Ihde", weeks: [], toast: () => {}, onFiche: () => {},
  registerFehler: null,
}));

describe("LAUF 4 · D3 · la ligne d'une proposition se laisse viser", () => {
  it("① chaque ligne porte SON id de Zeiger dans le DOM, entier et sans découpage", () => {
    const m = markup();
    expect(m).toContain(`data-zeiger="${ID_A}"`.replace(/>/g, "&gt;"));
    expect(m).toContain(`data-zeiger="${ID_B}"`.replace(/>/g, "&gt;"));
  });

  it("② l'id visé est celui que la porte reçoit : le même texte, pas une reconstruction", () => {
    const m = markup();
    // Le relevé le dit : la ligne n'affiche que `eintrag.name` ou `zeiger.wurzel`
    // SEUL. La seconde ligne n'a pas d'`eintrag` : son texte visible est la
    // racine nue, qui ne contient ni le ziel ni la rolle.
    expect(m).toContain("dr:q:re:RE-VT2609-9002");
    expect(m).not.toContain(`>${ID_B.replace(/>/g, "&gt;")}<`);
    // …et pourtant l'id complet est là, en attribut, pour qui sait le lire.
    const porte = ID_B.replace(/>/g, "&gt;");
    expect(m.split(porte).length - 1, "l'id complet de la seconde ligne, une fois").toBe(1);
  });

  it("③ sans la ligne, rien ne distingue les deux boutons : ils sont jumeaux", () => {
    const m = markup();
    for (const anker of ["datencenter.vorschlag.bestaetigen", "datencenter.vorschlag.verwerfen"]) {
      expect(m.split(`data-anker="${anker}"`).length - 1, `${anker} : un par ligne, à l'identique`).toBe(2);
    }
    // La ligne, elle, est unique par proposition : c'est elle qui scope le clic.
    expect(m.split('data-anker="datencenter.vorschlag"').length - 1).toBe(2);
    expect(m.split("data-zeiger=").length - 1).toBe(2);
  });

  it("④ l'attribut est posé SUR la ligne du key, et le fichier garde son compte de lignes", () => {
    const src = readFileSync(join(RACINE, DATEI), "utf8");
    expect(src.split("\n")).toHaveLength(185);   // 184 lignes + la dernière vide
    const ligne = src.split("\n").find((l) => l.includes("className=\"dc-zeile\""));
    expect(ligne).toContain("key={v.zeiger.id}");
    expect(ligne).toContain("data-zeiger={v.zeiger.id}");
    expect(ligne).toContain('data-anker="datencenter.vorschlag"');
    expect(ligne, "pas de commentaire sur cette ligne : un commentaire est une insertion").not.toContain("//");
  });
});
