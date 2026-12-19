// ============================================================
//  10.09.2026 · VT10F-G4-001 — LE DROIT REISE BIS ZUR TÜR.
//
//  BEFUND (vt10f-g4-fahrgemeinschaft.test.js, §5 du contrat) : Fuhrpark et
//  Kraftstoff refusent un rôle sans droit À LA FRONTIÈRE REPOSITORY ; ce
//  module ne le faisait nulle part. Deux moitiés, une seule règle :
//   ① le MAGASIN (`repository.js#fahrgemeinschaftRechtFehler`) refuse un rôle
//      NOMMÉ à qui la maison a retiré `fahrgemeinschaft` — et laisse passer
//      un appel SANS rôle (machine, bancs, rejeu), comme ses deux voisins ;
//   ② l'ÉCRAN (`FahrgemeinschaftBereich.jsx`) porte le rôle de la session
//      vivante et la surcharge SCHREIBRECHTE jusqu'à CHAQUE porte — un magasin
//      ne peut refuser que ce qu'il reçoit (S45, Fuhrpark).
//  Un banc n'est pas un navigateur : ② se lit ici au rendu statique et à la
//  source, pas au clic.
// ============================================================
import "../../../__tests__/_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import * as REACT_QUERY from "@tanstack/react-query";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fahrgemeinschaftRepository, FAHRG_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "FG-G4-001-EINSATZ";
const HEUTE = new Date().toISOString().slice(0, 10);
/** La maison a retiré le domaine à tout le monde sauf la Verwaltung. */
const ENTZOGEN = { fahrgemeinschaft: ["verwaltung"] };
const OHNE_RECHT = { rolle: "statistiker", schreibRechte: ENTZOGEN };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Einsatzplanung" });
});

async function eineFahrt() {
  await sSet(FAHRG_KEY, { fahrten: [{
    id: "f-1", datum: HEUTE, baustelle: "Speyer Bf", abfahrtOrt: "Lager",
    abfahrtZeit: "05:45", zielOrt: "Speyer Bf", fahrzeugId: null,
    fahrerId: "ma-fahrer", fahrerName: "Dorian", plaetze: 3,
    mehrfahrzeugGrund: null, mitfahrer: [{ maId: "ma-milan", name: "Milan" }],
    ts: new Date().toISOString() }] });
  return "f-1";
}

// ============================================================
describe("① le magasin — un rôle nommé sans droit est refusé à CHAQUE porte", () => {
  it("einsteigen / aussteigen / aendern / loeschen refusent, rien n'est écrit", async () => {
    await eineFahrt();
    await expect(fahrgemeinschaftRepository.einsteigen("f-1",
      { maId: "ma-timon", name: "Timon", ...OHNE_RECHT }, AKTEUR)).rejects.toThrow(/Schreibrecht/);
    await expect(fahrgemeinschaftRepository.aussteigen("f-1", "ma-milan", AKTEUR, OHNE_RECHT))
      .rejects.toThrow(/Schreibrecht/);
    await expect(fahrgemeinschaftRepository.aendern("f-1", { abfahrtZeit: "06:00", ...OHNE_RECHT }, AKTEUR))
      .rejects.toThrow(/Schreibrecht/);
    await expect(fahrgemeinschaftRepository.loeschen("f-1", AKTEUR, "egal", OHNE_RECHT))
      .rejects.toThrow(/Schreibrecht/);
    const f = (await fahrgemeinschaftRepository.liste()).find((x) => x.id === "f-1");
    expect(f, "la Fahrt est toujours là").toBeTruthy();
    expect(f.abfahrtZeit, "rien n'a bougé").toBe("05:45");
    expect(f.mitfahrer.map((m) => m.maId)).toEqual(["ma-milan"]);
  });

  it("wiederherstellen refuse aussi — la corbeille n'est pas une porte dérobée", async () => {
    await eineFahrt();
    await fahrgemeinschaftRepository.loeschen("f-1", AKTEUR, "Irrtum");
    await expect(fahrgemeinschaftRepository.wiederherstellen("f-1", AKTEUR, "doch", OHNE_RECHT))
      .rejects.toThrow(/Schreibrecht/);
    expect((await fahrgemeinschaftRepository.liste()).some((x) => x.id === "f-1"),
      "la Fahrt reste dans la corbeille").toBe(false);
  });

  it("le rôle qui GARDE le droit passe ; un appel SANS rôle passe comme avant", async () => {
    await eineFahrt();
    // La Verwaltung est la seule que la surcharge laisse écrire.
    await fahrgemeinschaftRepository.einsteigen("f-1",
      { maId: "ma-timon", name: "Timon", rolle: "verwaltung", schreibRechte: ENTZOGEN }, AKTEUR);
    // Le doute ne refuse jamais : la machine n'a personne à nommer.
    await fahrgemeinschaftRepository.aussteigen("f-1", "ma-timon", AKTEUR);
    const f = (await fahrgemeinschaftRepository.liste()).find((x) => x.id === "f-1");
    expect(f.mitfahrer.map((m) => m.maId)).toEqual(["ma-milan"]);
    expect(f.rolle, "le rôle n'entre pas dans le dossier").toBeUndefined();
    expect(f.schreibRechte).toBeUndefined();
  });
});

// ============================================================
describe("② l'écran — la surcharge des Stammdaten arrive jusqu'au bouton et jusqu'à la porte", () => {
  const korbInhalt = [{ id: "f-1", datum: HEUTE, baustelle: "Speyer Bf",
    fahrerName: "Dorian", mitfahrer: [], geloescht: true,
    deletedAt: "2026-09-10T06:00:00.000Z", geloeschtVon: AKTEUR, geloeschtGrund: "Irrtum" }];

  const rendere = async (drole, schreibRechte) => {
    vi.resetModules();
    vi.doMock("@tanstack/react-query", async () => {
      const echt = REACT_QUERY;   // import statique (garde statique K-WELT-OHNE-PAIE)
      return { ...echt, useQuery: ({ queryKey }) => ({
        data: String(queryKey) === "fahrgemeinschaft,papierkorb" ? korbInhalt : [],
        isLoading: false, refetch: () => {} }) };
    });
    vi.doMock("../../fuhrpark/index.js", () => ({
      useFuhrpark: () => ({ laedt: false, fahrzeuge: [] }),
      fahrzeugNutzungssperre: () => null }));
    const { default: Bereich } = await import("../components/FahrgemeinschaftBereich.jsx");
    const html = renderToStaticMarkup(createElement(Bereich,
      { mitarbeiter: [], baustellen: [], weeks: [], toast: () => {},
        akteur: AKTEUR, drole, schreibRechte, startSeg: "fahrten" }));
    vi.doUnmock("@tanstack/react-query"); vi.doUnmock("../../fuhrpark/index.js");
    vi.resetModules();
    return html;
  };

  it("l'Einsatzleitung voit « Wiederherstellen » au standard — plus quand la maison lui retire le domaine", async () => {
    expect(await rendere("einsatzleiter", null)).toMatch(/Wiederherstellen/);
    const html = await rendere("einsatzleiter", ENTZOGEN);
    expect(html, "la surcharge SCHREIBRECHTE est lue par l'écran").not.toMatch(/Wiederherstellen/);
    expect(html, "la lecture ne change pas").toMatch(/Dorian/);
  });

  it("à la source : les huit écritures de l'écran portent `recht` — aucune porte n'est appelée nue", () => {
    const quelle = readFileSync(fileURLToPath(new URL("../components/FahrgemeinschaftBereich.jsx", import.meta.url)), "utf8");
    expect(quelle).toMatch(/const recht = \{ rolle: drole, schreibRechte \};/);
    expect(quelle).toMatch(/darfSchreiben\("fahrgemeinschaft", drole, schreibRechte\)/);
    const zeilen = quelle.split("\n");
    const tueren = /fahrgemeinschaftRepository\.(anlegen|aendern|loeschen|einsteigen|aussteigen|wiederherstellen)\(/;
    const aufrufe = zeilen.map((z, i) => (tueren.test(z) ? i : -1)).filter((i) => i >= 0);
    expect(aufrufe.length, "huit écritures connues (2× anlegen, 2× einsteigen, aendern, aussteigen, loeschen, wiederherstellen)").toBe(8);
    /** L'appel entier, de la parenthèse ouvrante à celle qui la ferme. */
    const aufrufText = (i) => {
      let tiefe = 0, offen = false, txt = "";
      for (let j = i; j < zeilen.length; j++) {
        for (const c of zeilen[j]) {
          txt += c;
          if (c === "(") { tiefe++; offen = true; }
          else if (c === ")") { tiefe--; if (offen && tiefe === 0) return txt; }
        }
        txt += "\n";
      }
      return txt;
    };
    for (const i of aufrufe) {
      // le patch de `aendern` se construit au-dessus de l'appel ; les autres
      // portent `recht` dans leurs arguments.
      const istAendern = /\.aendern\(/.test(zeilen[i]);
      const fenster = (istAendern ? zeilen.slice(Math.max(0, i - 12), i).join("\n") + "\n" : "") + aufrufText(i);
      expect(fenster, `ligne ${i + 1} : ${zeilen[i].trim()}`).toMatch(/\brecht\b/);
    }
  });
});
