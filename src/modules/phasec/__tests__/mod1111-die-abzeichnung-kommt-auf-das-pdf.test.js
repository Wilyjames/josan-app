// ============================================================
//  MOD-PHASEC 1 · 11.11.2026 — LA COCHE ARRIVE SUR LE PDF DE SA CHECKLISTE.
//
//  Note 29 (R34, décision du 27.10.2026) : « les coches de SA Checkliste vont
//  sur le PDF », avec le nom, le rôle et l'heure de qui a contrôlé.
//
//  LE FAIT. L'hôte ne trouvait le dossier des coches que par la grappe de
//  l'écran CHECKLISTE (`checklistenGruppe`). Or cet écran n'a aucun geste de
//  PDF : la Checkliste se voit, se descend et s'imprime depuis le panneau
//  DOKUMENT (version cliquée, Akte, Datencenter), dont le descripteur ne
//  porte qu'un `dokumentId`. La grappe y valait toujours `null` : le moteur
//  recevait `pruefungen: null`, et la colonne OK sortait vide alors que
//  chaque point était abgezeichnet dans l'app.
//
//  Ce banc joue les gestes de l'hôte tels que DokumentAnsicht les reçoit, et
//  lit ce que le moteur PDF reçoit. Le moteur lui-même est mesuré ailleurs
//  (src/lib/__tests__/r34-checkliste-abzeichnung-im-pdf.test.js).
//
//  DONNÉES INVENTÉES : « Beispielstrecke Ost », « Beispiel Prüferin », 2099.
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

describe("MOD-PHASEC 1 · le PDF d'une Checkliste ouverte par son id porte ses coches", () => {
  it("« PDF herunterladen » : le moteur reçoit les coches de CETTE A-Nummer, sous la clé de ligne", async () => {
    lesen({ dokumente: [CHECKLISTE()] });
    const props = await panneau("ckl-1", wochen());
    await props.onHerunterladen("ckl-1");
    expect(Q.pdf).toHaveLength(1);
    const p = Q.pdf[0].opt.pruefungen;
    expect(p, "avant : null — la colonne OK sortait vide").not.toBeNull();
    expect(p["A.1.1"].von).toBe("Beispiel Prüferin");
    expect(p["A.1.2"], "la coche d'une autre A-Nummer n'atteste pas ce chantier").toBeUndefined();
    // Une seule A-Nummer dans la grappe : la coche ancienne, sans A-Nummer, est la sienne.
    expect(p["A.2.1"].von).toBe("Alt Beispiel");
  });

  it("« PDF ansehen » et « Drucken » passent les mêmes coches : la feuille vue est la feuille tirée", async () => {
    lesen({ dokumente: [CHECKLISTE()] });
    const props = await panneau("ckl-1", wochen());
    await props.onAnsehen("ckl-1");
    await props.onDrucken("ckl-1");
    expect(Object.keys(Q.pdf[0].opt.pruefungen).sort()).toEqual(["A.1.1", "A.2.1"]);
    expect(Object.keys(Q.druck[0].opt.pruefungen).sort()).toEqual(["A.1.1", "A.2.1"]);
  });

  it("grappe à DEUX A-Nummern : la coche ancienne sans A-Nummer est ambiguë, elle ne sort sur aucune", async () => {
    lesen({ dokumente: [CHECKLISTE()], akten: REGISTER(["a:a-bsp-1", "a:a-bsp-2"]) });
    const props = await panneau("ckl-1", wochen({ zweiteAnr: true }));
    await props.onHerunterladen("ckl-1");
    expect(Object.keys(Q.pdf[0].opt.pruefungen)).toEqual(["A.1.1"]);
  });

  it("le dossier se retrouve par le PLAN quand le document ne porte pas encore son numéro d'Akte", async () => {
    lesen({ dokumente: [CHECKLISTE({ akte: null })] });
    const props = await panneau("ckl-1", wochen());
    await props.onHerunterladen("ckl-1");
    expect(Q.pdf[0].opt.pruefungen["A.1.1"].von).toBe("Beispiel Prüferin");
  });

  it("une Checkliste à Zeitraum choisi ne prend que les coches rangées sous SON Zeitraum", async () => {
    const { pruefAnr, pruefSchluessel } = await import("../../../lib/checkliste.js");
    const { ZEITRAUM_GEWAEHLT } = await import("../../../lib/dokument/zeitraumKette.js");
    const zeitraum = { von: "2099-01-05", bis: "2099-01-05", art: ZEITRAUM_GEWAEHLT };
    expect(pruefAnr(ANR, zeitraum), "le Zeitraum choisi a sa propre clé de coches").not.toBe(ANR);
    const reg = REGISTER();
    reg.eintraege[0].pruefungen[pruefSchluessel(pruefAnr(ANR, zeitraum), "A.3.1")] = COCHE("Zeitraum Beispiel");
    lesen({ dokumente: [CHECKLISTE({ zeitraum })], akten: reg });
    const props = await panneau("ckl-1", wochen());
    await props.onHerunterladen("ckl-1");
    expect(Object.keys(Q.pdf[0].opt.pruefungen), "ni la chaîne standard, ni l'ancienne coche").toEqual(["A.3.1"]);
  });

  it("sans registre lu, ou pour un autre modèle : rien n'est inventé", async () => {
    lesen({ dokumente: [CHECKLISTE()], akten: undefined });
    let props = await panneau("ckl-1", wochen());
    await props.onHerunterladen("ckl-1");
    expect(Q.pdf[0].opt.pruefungen).toBeNull();
    lesen({ dokumente: [CHECKLISTE({ akte: "AKTE-2099-0999", baustelle: "andere|9" })] });
    props = await panneau("ckl-1", wochen());
    await props.onHerunterladen("ckl-1");
    expect(Q.pdf[0].opt.pruefungen, "un dossier inconnu ne prête pas ses coches").toBeNull();
  });
});
