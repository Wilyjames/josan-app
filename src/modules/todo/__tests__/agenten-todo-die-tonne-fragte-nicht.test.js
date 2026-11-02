// ============================================================
//  03.09.2026 · TODO — LA CORBEILLE QUI NE DEMANDAIT RIEN.
//
//  MESURE (TodoEcke.jsx, l.244 avant correction) :
//
//      <button className="linkbtn"
//        onClick={() => wrap(() => td.todoLoeschen(t.id), "Aufgabe gelöscht")}>🗑</button>
//
//  Un clic, et la tâche partait. C'était le SEUL geste irréversible de
//  l'écran, et le seul qui ne posait aucune question — alors que les voisins
//  (Unterkunft, Fahrgemeinschaft, Diagnose, Fuhrpark) passent tous par la
//  boîte de la maison depuis la décision du 10.08 (« la fenêtre système se
//  valide d'un geste distrait », n°124).
//
//  CE QUI A CHANGÉ LE POIDS DU CLIC : le renvoi #13 du 03.09.2026.
//  `koordination/repository.js#todoLoeschen` prévient désormais le
//  `zugewiesenVon` (`aufgabeGeloeschtNotif`). La suppression ne s'arrête
//  donc plus au bord de l'écran : un pouce distrait n'efface plus seulement
//  chez soi, il écrit chez quelqu'un d'autre — et une cloche partie ne se
//  rattrape pas.
//
//  CE BANC NE LIT PAS UN TEXTE, IL FAIT LE GESTE : il monte un hôte de
//  `lib/frage.js` qui répond NON, et vérifie que la suppression n'est jamais
//  appelée. C'est la seule formulation qui ne peut pas être satisfaite par
//  une confirmation décorative.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { frageHostSetzen, _frageZuruecksetzen } from "../../../lib/frage.js";
import { aufgabeLoeschenMitFrage } from "../components/TodoEcke.jsx";

const QUELLE = new URL("../components/TodoEcke.jsx", import.meta.url)
  .pathname.replace(/^\/([A-Za-z]:)/, "$1");

/** Un hôte de test : il note la question posée et répond ce qu'on lui dit.
 *  `frage()` sans hôte ATTEND (lib/frage.js) — on ne devine jamais un oui. */
function hoteMontieren(antwort) {
  const gestellt = [];
  const ab = frageHostSetzen((e) => { gestellt.push(e); e.aufloesen(antwort); });
  return { gestellt, ab };
}

const AUFGABE = {
  id: "todo-1", titel: "Container bestellen", quelle: "selbst",
  status: "offen", zugewiesenVon: null,
};

describe("todo · la corbeille des Aufgaben demande avant d'effacer", () => {
  beforeEach(() => _frageZuruecksetzen());
  afterEach(() => _frageZuruecksetzen());

  it("① SANS CONFIRMATION, RIEN N'EST SUPPRIMÉ", async () => {
    const { gestellt, ab } = hoteMontieren(false);
    let appels = 0;
    const r = await aufgabeLoeschenMitFrage(AUFGABE, () => { appels += 1; });
    ab();
    expect(gestellt.length, "la question a bien été posée").toBe(1);
    expect(appels, "un NON ne doit RIEN supprimer").toBe(0);
    expect(r, "et l'appelant l'apprend").toBe(false);
  });

  it("② un OUI supprime — la boîte ne bloque pas le geste voulu", async () => {
    const { ab } = hoteMontieren(true);
    const ids = [];
    const r = await aufgabeLoeschenMitFrage(AUFGABE, () => { ids.push(AUFGABE.id); });
    ab();
    expect(ids).toEqual(["todo-1"]);
    expect(r).toBe(true);
  });

  it("③ la question NOMME la tâche et propose un vrai bouton", async () => {
    const { gestellt, ab } = hoteMontieren(false);
    await aufgabeLoeschenMitFrage(AUFGABE, () => {});
    ab();
    const q = gestellt[0];
    expect(q.titel, "un titre, pas une ligne système").toBeTruthy();
    expect(q.text, "ce qu'on efface est nommé — sinon la boîte ne protège rien")
      .toBe("Container bestellen");
    expect(q.details, "et ce qu'on perd est dit").toBeTruthy();
    expect(q.okLabel, "le bouton dit ce qu'il fait").toBeTruthy();
    // Une tâche qu'on s'est donnée à soi-même n'est ni un Werksreset ni une
    // Baustelle : pas de mot magique à taper. On ne durcit pas en passant.
    expect(q.wort, "pas de mot de sécurité pour une Selbst-Aufgabe").toBeFalsy();
  });

  it("④ la cloche du renvoi #13 est ANNONCÉE quand il y a un délégant", async () => {
    const a = hoteMontieren(false);
    await aufgabeLoeschenMitFrage({ ...AUFGABE, zugewiesenVon: "teamleiter" }, () => {});
    a.ab();
    expect(a.gestellt[0].details,
      "supprimer prévient l'autre bout : la boîte doit le dire AVANT le clic")
      .toMatch(/benachrichtigt/i);

    _frageZuruecksetzen();
    const b = hoteMontieren(false);
    await aufgabeLoeschenMitFrage(AUFGABE, () => {});
    b.ab();
    expect(b.gestellt[0].details,
      "sans délégant, aucune cloche ne part : ne l'annonce pas non plus")
      .not.toMatch(/benachrichtigt/i);
  });

  it("⑤ aucun bouton de l'écran n'appelle todoLoeschen sans passer par la question", () => {
    const src = readFileSync(QUELLE, "utf8");
    // Le seul appel autorisé est celui que `aufgabeLoeschenMitFrage` garde.
    const direct = src.split("\n")
      .map((l, i) => ({ l, n: i + 1 }))
      .filter(({ l }) => /td\.todoLoeschen\(/.test(l) && !/aufgabeLoeschenMitFrage/.test(l));
    expect(direct.map((d) => d.n + ": " + d.l.trim()),
      "une corbeille qui court-circuite la boîte est exactement le défaut mesuré")
      .toEqual([]);
    expect(src, "la boîte de la maison, pas une fenêtre système")
      .toMatch(/import \{ frage \} from "\.\.\/\.\.\/\.\.\/lib\/frage\.js"/);
  });
});
