// ============================================================
//  REV-PHASEC 3 · 11.11.2026 — L4 : LA CHECKLISTE ENVOYÉE OU EXPORTÉE DANS
//  L'APP PORTE LES MÊMES COCHES QUE CELLE QU'ON VOIT.
//
//  « PDF ansehen / herunterladen / Drucken » passaient déjà les coches de SA
//  Checkliste au moteur (MOD-PHASEC 1). « In der App senden » et « Export »
//  passent par la porte (`dokumentAblage.versenden` / `exportieren`), qui
//  range la pièce : l'hôte ne lui donnait pas les coches, et la pièce RANGÉE
//  sortait avec une colonne OK vide. La porte reçoit l'option `pruefungen`
//  sur a/corr-lib-sous-dossiers-1111 (CORR-LIB 1) ; l'ancienne porte ignore
//  une clé qu'elle ne connaît pas — le client marche avant ET après.
//
//  Fixtures reprises du banc MOD-PHASEC 1. DONNÉES INVENTÉES (2099).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../../lib/woche.js";
import { DOKUMENTE_QK } from "../../../lib/dokument/ablage.js";
import { CHECKLISTE_VORLAGE } from "../../../lib/checkliste.js";
import { PHASEC_SCHIRME } from "../../../lib/phasec.js";

const Q = vi.hoisted(() => ({ antworten: new Map(), ansicht: null, pdf: [], druck: [] }));

vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: ({ queryKey }) => ({ data: Q.antworten.get(JSON.stringify(queryKey)), isError: false }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
}));
vi.mock("../../dateien/components/DokumentAnsicht.jsx", () => ({
  default: (props) => { Q.ansicht = props; return null; },
}));
// Le moteur PDF et l'appareil, doublés : on lit ce que l'hôte LEUR PASSE.
vi.mock("../../../lib/dokument/pdf.js", () => ({
  messeDokumentPdf: async () => ({ ueberlaeufe: [] }),
  dokumentPdfDatei: async (gab, dok, opt) => { Q.pdf.push({ dok, opt }); return { datei: "data:application/pdf;base64,AA==", gekuerzt: [] }; },
  dokumentPdfDrucken: async (gab, dok, opt) => { Q.druck.push({ dok, opt }); },
}));
vi.mock("../../../lib/dokument/geraet.js", () => ({
  pdfTeilen: async () => ({ art: "abgebrochen" }), pdfHerunterladen: async () => {},
  pdfAnsehen: async () => ({ anzahl: 1, seiten: [] }), linkOeffnen: () => {},
}));
vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

const TAG = "05.01-11.01.99";
const KEY = TAG + "|0";
const ANR = "A-BSP-1";
const AKTE = "AKTE-2099-0001";
const COCHE = (name) => ({ geprueft: true, von: name, rolle: "Bauleiter", am: "2099-01-06T09:00:00.000Z" });

/** Un chantier, deux jours. `zweiteAnr` : le mardi porte une AUTRE A-Nummer. */
function wochen({ zweiteAnr = false } = {}) {
  const b = emptyBlock();
  b.titles[0] = "Beispielstrecke Ost";
  for (const d of [0, 1]) {
    b.days[d] = { ...b.days[d], uhrzeit: "06:00-14:00", kunde: "Beispielkunde", anr: zweiteAnr && d === 1 ? "A-BSP-2" : ANR };
  }
  const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
  b.pers = [p()];
  b.pers[0].perDay[0] = { gemeldet: "Anna Beispiel", funktion: "150 SA" };
  b.pers[0].perDay[1] = { gemeldet: "Anna Beispiel", funktion: "150 SA" };
  return [{ tag: TAG, monday: new Date(2099, 0, 5).toISOString(), blocks: [b] }];
}

const CHECKLISTE = (mehr = {}) => ({
  id: "ckl-1", wurzel: "ckl-1", version: 1, vorlage: CHECKLISTE_VORLAGE, zustand: "entwurf",
  akte: AKTE, baustelle: KEY, anr: ANR, zeitraum: null, felder: {}, tabellen: {}, ...mehr,
});

/** Le registre : UNE Akte, avec des coches de trois sortes. */
const REGISTER = (schluessel = ["a:a-bsp-1"]) => ({ eintraege: [{
  nummer: AKTE, schluessel, baustelle: "Beispielstrecke Ost",
  pruefungen: {
    "a-bsp-1::A.1.1": COCHE("Beispiel Prüferin"),   // de CETTE A-Nummer
    "a-bsp-2::A.1.2": COCHE("Muster Prüfer"),       // d'une AUTRE A-Nummer
    "A.2.1": COCHE("Alt Beispiel"),                 // ancienne, sans A-Nummer
  },
}] });

function lesen(o) {
  // `akten: undefined` veut dire « le registre n'est pas encore lu » : pas de valeur par défaut qui le remplacerait.
  const dokumente = o.dokumente, akten = "akten" in o ? o.akten : REGISTER();
  Q.antworten.clear();
  Q.antworten.set(JSON.stringify(DOKUMENTE_QK), dokumente);
  Q.antworten.set(JSON.stringify(["akten", "raw"]), akten);
  Q.antworten.set(JSON.stringify(["akten", "zaehler"]), null);
  Q.antworten.set(JSON.stringify(["projekte"]), []);
}

async function panneau(dokumentId, weeks) {
  const { default: PhaseCSchirme } = await import("../PhaseCSchirme.jsx");
  Q.ansicht = null; Q.pdf.length = 0; Q.druck.length = 0;
  renderToStaticMarkup(createElement(PhaseCSchirme, {
    // Le descripteur du panneau DOKUMENT, tel que la porte le fabrique : un id, et rien d'autre.
    ziel: { schirm: PHASEC_SCHIRME.DOKUMENT, baustelleKey: null, dokumentId, tag: null },
    data: { weeks, stammdaten: {} }, drole: "chefin", akteur: "Beispiel Chefin",
    schreibRechte: null, toast: () => {},
  }));
  expect(Q.ansicht, "le panneau DOKUMENT est monté").not.toBeNull();
  return Q.ansicht;
}

afterEach(() => { Q.antworten.clear(); Q.ansicht = null; });

describe("REV-PHASEC 3 · l'envoi et l'export dans l'app passent les coches à la porte", () => {
  it("« In der App senden » : la porte reçoit les coches de CETTE A-Nummer", async () => {
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const spion = vi.spyOn(dokumentAblage, "versenden").mockResolvedValue({ art: "gesendet" });
    lesen({ dokumente: [CHECKLISTE()] });
    const props = await panneau("ckl-1", wochen());
    await props.onAppSenden("ckl-1", [{ name: "Anna Beispiel" }]);
    expect(spion).toHaveBeenCalledTimes(1);
    const opt = spion.mock.calls[0][2];
    expect(opt.empfaenger).toEqual([{ name: "Anna Beispiel" }]);
    expect(opt.pruefungen, "avant : aucune coche — la pièce rangée sortait sans sa colonne OK").toBeTruthy();
    expect(Object.keys(opt.pruefungen).sort()).toEqual(["A.1.1", "A.2.1"]);
    expect(opt.pruefungen["A.1.1"].von).toBe("Beispiel Prüferin");
    spion.mockRestore();
  });

  it("« Export » : la porte reçoit les mêmes coches que « PDF ansehen »", async () => {
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const spion = vi.spyOn(dokumentAblage, "exportieren").mockResolvedValue({ art: "exportiert" });
    lesen({ dokumente: [CHECKLISTE()] });
    const props = await panneau("ckl-1", wochen());
    await props.onAnsehen("ckl-1");
    await props.onExport("ckl-1");
    expect(Object.keys(spion.mock.calls[0][2].pruefungen).sort()).toEqual(Object.keys(Q.pdf[0].opt.pruefungen).sort());
    spion.mockRestore();
  });

  it("un document qui n'est pas une Checkliste : `pruefungen` reste null, rien ne change pour lui", async () => {
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const spion = vi.spyOn(dokumentAblage, "versenden").mockResolvedValue({ art: "gesendet" });
    const { KONTROLLE_VORLAGE_ID } = await import("../../../lib/kontrolle.js");
    lesen({ dokumente: [CHECKLISTE({ vorlage: KONTROLLE_VORLAGE_ID })] });
    const props = await panneau("ckl-1", wochen());
    await props.onAppSenden("ckl-1", []);
    expect(spion).toHaveBeenCalledTimes(1);
    expect(spion.mock.calls[0][2].pruefungen).toBeNull();
    spion.mockRestore();
  });
});
