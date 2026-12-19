// ============================================================
//  FENÊTRE P · H6 — LA LISTE EN COUCHE DEPUIS host/appDaten.jsx (décision COORD (b) : PlanspielTor.jsx intact). Le câblage :
//   ① clé planspiel:liste_1218 AUS (absente, « aus », « ja ») : appDatenLaden ne charge pas schicht.js, ne pose rien, aucun
//      champ app._liste ;
//   ② AN : listeSchichtSetzen(conteneur de la ville, { profil, stadt: la ville }) une seule fois, même à la relecture ;
//   ③ onglet refermé (la ville détachée de son conteneur) puis rouvert : l'ancienne couche est démontée, une neuve est posée
//      dans le nouveau conteneur ; sans ville à l'écran : rien ;
//   ④ les fichiers : appDaten.jsx garde son nombre de lignes (2 lignes complétées), PlanspielTor.jsx n'est pas touché.
//  Le rendu réel (bascule, liste remplie, 390 et 1280) : liste-h6-chromium.test.js. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as SK from "../../../../lib/schalterKarte.js";
import { LISTE_SCHALTER } from "../tor.js";

const gesetzt = [];
vi.mock("../schicht.js", () => ({
  listeSchichtSetzen: (ort, o) => {
    const p = { ort, o, el: { get isConnected() { return ort.verbunden; } }, abgebaut: 0, abbauen() { p.abgebaut += 1; } };
    gesetzt.push(p);
    return p;
  },
}));

const { appDatenLaden } = await import("../../host/appDaten.jsx");
const laden = async () => ({ soll: null, leitstand: { weeks: [], projekte: [] } });
const warten = async () => { await vi.dynamicImportSettled(); await new Promise((r) => setTimeout(r, 0)); };

/** La ville telle que PlanspielTor la pose : la même ville (.ps1215) dans un conteneur [data-anker] neuf à chaque ouverture. */
const stadt = { isConnected: true, parentNode: null };
const platzNeu = () => { const platz = { verbunden: true }; stadt.parentNode = platz; stadt.isConnected = true; return platz; };
const schliessen = (platz) => { platz.verbunden = false; stadt.parentNode = null; stadt.isConnected = false; };
let zeigt = true;
globalThis.document = { querySelector: (s) => (s === ".ps1215" && zeigt && stadt.isConnected ? stadt : null) };

afterEach(() => { SK.schalterLeserSetzen(null); gesetzt.length = 0; zeigt = true; });

describe("① clé AUS", () => {
  it("rien n'est chargé ni posé, aucun champ", async () => {
    for (const karte of [{}, { [LISTE_SCHALTER]: "aus" }, { [LISTE_SCHALTER]: "ja" }]) {
      SK.schalterLeserSetzen(() => karte);
      platzNeu();
      const app = {};
      await appDatenLaden(app, "chefin", laden);
      await warten();
      expect([karte, "_liste" in app, gesetzt.length]).toEqual([karte, false, 0]);
    }
  });
});

describe("② clé AN", () => {
  it("la couche devant la ville, une seule fois, avec le profil et la ville", async () => {
    SK.schalterLeserSetzen(() => ({ [LISTE_SCHALTER]: "an" }));
    const platz = platzNeu();
    const app = {};
    await appDatenLaden(app, "verwaltung", laden);
    await warten();
    expect(gesetzt).toHaveLength(1);
    expect(gesetzt[0].ort).toBe(platz);
    expect(gesetzt[0].o).toEqual({ profil: "verwaltung", stadt });
    expect(app._liste).toBe(gesetzt[0]);
    await appDatenLaden(app, "verwaltung", laden);
    await warten();
    expect(gesetzt).toHaveLength(1);
  });
});

describe("③ onglet refermé puis rouvert", () => {
  it("l'ancienne couche démontée, une neuve dans le nouveau conteneur ; sans ville : rien", async () => {
    SK.schalterLeserSetzen(() => ({ [LISTE_SCHALTER]: "an" }));
    const alt = platzNeu();
    const app = {};
    await appDatenLaden(app, "chefin", laden);
    await warten();
    const p1 = app._liste;
    schliessen(alt);
    const neu = platzNeu();
    await appDatenLaden(app, "chefin", laden);
    await warten();
    expect(p1.abgebaut).toBe(1);
    expect(gesetzt).toHaveLength(2);
    expect(app._liste.ort).toBe(neu);
    // la ville n'est pas à l'écran : rien n'est posé, l'ancienne couche démontée
    schliessen(neu); zeigt = false;
    await appDatenLaden(app, "chefin", laden);
    await warten();
    expect(gesetzt).toHaveLength(2);
    expect(app._liste).toBe(null);
  });
});

describe("④ les fichiers", () => {
  const src = (p) => fs.readFileSync(path.resolve(__dirname, p), "utf8");
  it("appDaten.jsx : 155 lignes (2 complétées par H6), PlanspielTor.jsx sans trace de la Liste", () => {
    expect(src("../../host/appDaten.jsx").split("\n")).toHaveLength(156);   expect(src("../../host/appDaten.jsx").split("\n").filter((l) => /listeAn|_liste|liste\/schicht\.js/.test(l))).toHaveLength(2);   // 155 lignes + la fin de fichier, comme la tête de l'essai 4fc617b767 (148 de #158 spiegel A5 / #230 rôles, + 7 du journal E3 « Seit deinem letzten Blick », FIL #284) ; H6 n'ajoute aucune ligne : ses 2 lignes complétées (import, montage) sont les seules à porter la Liste
    expect(src("../../host/PlanspielTor.jsx")).not.toMatch(/schicht\.js|listeAn|_liste|ps-liste/);
  });
});
