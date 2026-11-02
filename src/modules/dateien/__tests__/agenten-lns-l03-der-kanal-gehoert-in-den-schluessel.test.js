// ============================================================
//  05.09.2026 · BEFUND LNS-L03 — LE DÉPÔT CONFONDAIT LES DEUX PAIES.
//
//  MESURÉ (VT-LNS, `lohn/vt-lns-lohn-datev.test.js`) : `exportSchluessel`
//  rangeait une pièce sous (mois, type, homme) — le MODULE n'y entrait pas. Le
//  DATEV du BÜRO et celui du CHANTIER du même mois portaient donc la même
//  clef, et le second ARCHIVAIT le premier : la maison ne gardait plus qu'un
//  des deux fichiers de paie du mois, pendant que l'écran annonçait un
//  remplacement d'une pièce qui parlait d'une AUTRE paie. La décision 29 dit
//  « aucune fusion, aucun geste lié » ; le module voisin savait déjà lire le
//  canal d'une pièce (`exportKanal`), le dépôt ne le regardait pas.
//
//  CE QUE CE BANC GARDE :
//   ① les DEUX paies du même mois survivent — aucune n'archive l'autre ;
//   ② un second export du MÊME canal remplace toujours le sien : le canal a
//     ajouté un terme à la clef, il n'a pas désarmé le remplacement ;
//   ③ la clef du CHANTIER n'a pas bougé d'un caractère — le canal du chantier
//     ne s'écrit pas, c'est le défaut de la maison ;
//   ④ la MIGRATION : une pièce rangée avant que le canal existe retrouve la
//     sienne, parce que c'est son MODULE qui la nomme et qu'il y était déjà ;
//   ⑤ une seule autorité pour le canal — celle de la clôture, à la lettre.
//
//  À BLANC : aucun navigateur, aucun serveur. Le magasin en mémoire
//  (MEM/DEMO) et la porte réelle du dépôt, jamais mockée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { exportKanal } from "../../abschluss/repository.js";
import {
  lohnExportRepository, lohnExportAblegen, lohnExportEintrag, exportSchluessel,
  exportKanalVon, gehalteneExporte, exportBilanz, LOHNEXPORT_KEY,
} from "../lohnexport.js";

const MONAT = "2026-09";
/** Les deux `ref` que les deux portes d'export passent déjà au journal (n°378) :
 *  celle du chantier (LohnBereich.jsx) et celle du bureau (BueroTab.jsx). */
const BAU = { modul: "Lohn-Monat", monat: MONAT, datei: `DATEV_${MONAT}.csv`, mitarbeiter: 7 };
const BUERO = { modul: "Büro-Stunden", monat: MONAT, datei: `DATEV_Buero_${MONAT}.csv`, mitarbeiter: 3 };

const ablegen = (art, ref, inhalt) =>
  lohnExportAblegen(art, ref, { inhalt, akteur: "Uwe Pfaff", drole: "lohn" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("BEFUND LNS-L03 · ① les deux paies du même mois vivent côte à côte", () => {
  it("le DATEV du bureau n'archive plus celui du chantier", async () => {
    const bau = await ablegen("datev", BAU, "Baustelle");
    const buero = await ablegen("datev", BUERO, "Buero");
    expect(buero.ersetzt, "le bureau a archivé le chantier").toBe(null);
    expect(buero.anzahlErsetzt).toBe(0);
    const items = await lohnExportRepository.liste();
    expect(items.filter((e) => e.status === "aktuell").map((e) => e.modul).sort())
      .toEqual(["Büro-Stunden", "Lohn-Monat"]);
    expect(items.find((e) => e.id === bau.eintrag.id).status).toBe("aktuell");
    expect(gehalteneExporte(items, MONAT), "la maison garde les DEUX").toBe(2);
    expect(exportBilanz(items, MONAT).ersetzt, "rien n'a été remplacé").toBe(0);
  });

  it("…et l'ordre inverse ne change rien — le chantier n'archive pas le bureau", async () => {
    const buero = await ablegen("datev", BUERO, "Buero");
    const bau = await ablegen("datev", BAU, "Baustelle");
    expect(bau.ersetzt).toBe(null);
    const items = await lohnExportRepository.liste();
    expect(items.find((e) => e.id === buero.eintrag.id).status).toBe("aktuell");
  });

  it("chaque canal se compte à part — « chacune avec son compte »", async () => {
    await ablegen("datev", BAU, "Baustelle");
    await ablegen("datev", BUERO, "Buero");
    const items = await lohnExportRepository.liste();
    expect(gehalteneExporte(items, MONAT, "baustelle")).toBe(1);
    expect(gehalteneExporte(items, MONAT, "buero")).toBe(1);
    // Sans canal, la porte répond comme avant : les deux.
    expect(gehalteneExporte(items, MONAT)).toBe(2);
  });
});

describe("BEFUND LNS-L03 · ② le remplacement n'a pas été désarmé", () => {
  it("un second export du MÊME canal remplace toujours le sien", async () => {
    const a = await ablegen("datev", BUERO, "erste Fassung");
    await ablegen("datev", BAU, "Baustelle");
    const b = await ablegen("datev", BUERO, "zweite Fassung");
    expect(b.ersetzt && b.ersetzt.id, "le second du bureau n'a pas vu le premier")
      .toBe(a.eintrag.id);
    expect(b.anzahlErsetzt).toBe(1);
    const items = await lohnExportRepository.liste();
    expect(items.find((e) => e.id === a.eintrag.id).status).toBe("archiviert");
    expect(gehalteneExporte(items, MONAT, "buero")).toBe(1);
    expect(gehalteneExporte(items, MONAT, "baustelle"),
      "…et le chantier n'a rien senti").toBe(1);
  });

  it("les trois autres termes de la clef mordent encore : mois, type, homme", async () => {
    const a = await ablegen("datev", BUERO, "x");
    await ablegen("datev", { ...BUERO, monat: "2026-08" }, "x");   // autre mois
    await ablegen("csv", BUERO, "x");                              // autre type
    await ablegen("csv", { modul: "Mitarbeiter-Verlauf", zeitraum: MONAT,
      mitarbeiter: "Krug" }, "x");                                 // autre homme
    const items = await lohnExportRepository.liste();
    expect(items.find((e) => e.id === a.eintrag.id).status,
      "un voisin a archivé le DATEV du bureau").toBe("aktuell");
  });
});

describe("BEFUND LNS-L03 · ③④ la clef, et ce qu'elle fait des pièces d'hier", () => {
  it("la clef du CHANTIER n'a pas bougé, celle du bureau porte son canal", () => {
    const bau = lohnExportEintrag("datev", BAU);
    const buero = lohnExportEintrag("datev", BUERO);
    expect(bau.kanal).toBe("baustelle");
    expect(buero.kanal).toBe("buero");
    expect(bau.schluessel, "la clef de la décision 28, intacte").toBe(`${MONAT}|DATEV|`);
    expect(buero.schluessel).toBe(`${MONAT}|DATEV||buero`);
    expect(buero.schluessel).not.toBe(bau.schluessel);
    expect(exportSchluessel(bau)).toBe(bau.schluessel);
    expect(exportSchluessel(buero)).toBe(buero.schluessel);
  });

  it("une pièce rangée AVANT le canal retrouve la sienne — son module la nommait déjà", async () => {
    // La forme d'hier, mot pour mot : aucun champ `kanal`, et la clef à trois
    // termes que les DEUX paies partageaient.
    MEM[LOHNEXPORT_KEY] = { items: [
      { id: "alt-bau", monat: MONAT, typ: "DATEV", modul: "Lohn-Monat", mitarbeiter: "",
        datei: "alt-bau.csv", status: "aktuell", schluessel: `${MONAT}|DATEV|` },
      { id: "alt-buero", monat: MONAT, typ: "DATEV", modul: "Büro-Stunden", mitarbeiter: "",
        datei: "alt-buero.csv", status: "aktuell", schluessel: `${MONAT}|DATEV|` },
    ] };
    const r = await ablegen("datev", BUERO, "neue Fassung");
    expect(r.anzahlErsetzt, "la pièce d'hier du bureau n'a pas été retrouvée").toBe(1);
    expect(r.ersetzt.id).toBe("alt-buero");
    const items = await lohnExportRepository.liste();
    expect(items.find((e) => e.id === "alt-buero").status).toBe("archiviert");
    expect(items.find((e) => e.id === "alt-bau").status,
      "le chantier d'hier a été archivé par un fichier du bureau").toBe("aktuell");
    expect(gehalteneExporte(items, MONAT, "baustelle")).toBe(1);
    expect(gehalteneExporte(items, MONAT, "buero")).toBe(1);
  });
});

describe("BEFUND LNS-L03 · ⑤ une seule autorité pour le canal", () => {
  it("le dépôt lit le canal avec la règle de la clôture, à la lettre", () => {
    for (const modul of ["Büro-Stunden", "Buero-Stunden", "Lohn-Monat", "", "Nachweis-Vorlage"])
      expect(exportKanalVon({ modul }), modul || "(sans module)")
        .toBe(exportKanal({ modul }));
    expect(exportKanalVon({}), "ni canal ni module : le chantier").toBe("baustelle");
    expect(exportKanalVon(null)).toBe("baustelle");
  });

  it("le champ écrit prime sur le module — la pièce porte son canal", () => {
    expect(exportKanalVon({ kanal: "buero", modul: "Lohn-Monat" })).toBe("buero");
    expect(exportSchluessel({ monat: MONAT, typ: "DATEV", kanal: "buero" }))
      .toBe(`${MONAT}|DATEV||buero`);
  });
});
