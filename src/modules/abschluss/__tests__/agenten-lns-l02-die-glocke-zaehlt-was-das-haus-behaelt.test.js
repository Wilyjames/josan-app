// ============================================================
//  05.09.2026 · BEFUND LNS-L02 — LA CLOCHE DE CLÔTURE NE COMPTAIT AUCUN
//  FICHIER QUE LA MAISON GARDE.
//
//  LA DÉCISION 28, mot pour mot : « La cloche compte alors ce que la maison
//  garde, plus ce que le journal a vu partir. »
//
//  MESURÉ (VT-LNS, `lohn/vt-lns-lohn-abschluss.test.js`) : `gehalteneExporte`
//  avait été écrit pour cela — et n'avait AUCUN appelant. `schliessen` ne
//  lisait que le compteur du JOURNAL, dont le témoin du n°378 est posé par
//  l'écran et par lui seul. Un DATEV de septembre déposé par la porte du dépôt
//  laissait donc l'avis à « 0 Dateien », alors que la maison le tenait.
//
//  LES DEUX MOITIÉS SE RÉUNISSENT, ELLES NE S'ADDITIONNENT PAS. Un fichier qui
//  est au dépôt ET au journal est UN fichier ; un fichier parti sans passer par
//  le dépôt en est un aussi. Ce qui permet de les réunir, c'est que la pièce et
//  la ligne du journal se nomment par la MÊME clef — celle qui distingue les
//  deux paies depuis LNS-L03.
//
//  CE QUE CE BANC GARDE :
//   ① la pièce que le DÉPÔT tient se compte, même si l'écran n'a rien tracé ;
//   ② le même fichier des deux côtés ne compte QU'UNE fois ;
//   ③ un départ que le dépôt ne tient pas n'est pas oublié pour autant ;
//   ④ chaque cloche compte SON canal — décision 29, aucune fusion ;
//   ⑤ un dépôt illisible fait TAIRE le compte, il ne le remplace pas par zéro,
//     et il ne retient jamais une clôture.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { logEreignis } from "../../../lib/verlauf.js";

const gesendet = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenL02.push(n); return n; } } };
});
globalThis.__glockenL02 = gesendet;

const { abschlussRepository } = await import("../repository.js");
const { bueroRepository, BUERO_ABSCHLUSS_KEY, BUERO_KEY } = await import("../../lohn/buero.js");
const { lohnExportRepository, lohnExportAblegen, glockenDateien }
  = await import("../../dateien/lohnexport.js");

const MONAT = "2026-09";
const FOTO = { monat: MONAT, lohn: { mitarbeiter: 7, brutto: 5380.2 } };
const BAU = { modul: "Lohn-Monat", monat: MONAT, datei: `DATEV_${MONAT}.csv`, mitarbeiter: 7 };
const BUERO = { modul: "Büro-Stunden", monat: MONAT, datei: `DATEV_Buero_${MONAT}.csv`, mitarbeiter: 3 };

/** Le journal tel que le n°378 l'écrit — le module dit de quelle paie il vient. */
const exportSpur = (art, modul) => logEreignis({ domaene: "lohn",
  aktion: `export_${art}`, ref: { modul, monat: MONAT, datei: `x.${art}`, mitarbeiter: 7 } });

/** Un jour de bureau VALIDÉ : sans écriture, la porte refuse de fermer. */
const bueroTag = (datum) => ({ id: "bo-l02", maId: "ma-1", datum, von: "08:00", bis: "16:00",
  stunden: 8, akteur: "Lohnbüro", ts: new Date().toISOString(),
  geprueft: { von: "Lohnbüro", ts: new Date().toISOString() } });

const ablegen = (art, ref) => lohnExportAblegen(art, ref,
  { inhalt: `${art} ${ref.modul}`, akteur: "Uwe Pfaff", drole: "lohn" });

const zuMachen = () => abschlussRepository.schliessen({ monat: MONAT,
  akteur: "Uwe Pfaff", rolle: "lohn", schnappschuss: FOTO });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  gesendet.length = 0;
  MEM[BUERO_KEY] = [bueroTag(`${MONAT}-03`)];
});

describe("BEFUND LNS-L02 · ①②③ la cloche réunit les deux moitiés de la décision 28", () => {
  it("① un DATEV rangé par la porte du dépôt se compte, même si l'écran n'a rien tracé", async () => {
    await ablegen("datev", BAU);
    await zuMachen();
    expect(gesendet[0].text, "« 0 Dateien » pour une pièce gardée")
      .toBe("1 Datei · 7 Personen");
  });

  it("② le même fichier au dépôt ET au journal ne compte QU'UNE fois", async () => {
    await ablegen("datev", BAU);
    await exportSpur("datev", "Lohn-Monat");
    await zuMachen();
    expect(gesendet[0].text, "le même DATEV compté deux fois")
      .toBe("1 Datei · 7 Personen");
  });

  it("③ un départ que le dépôt ne tient pas n'est pas oublié", async () => {
    // La moitié « ce que le journal a vu partir » : un fichier sorti avant que
    // le dépôt existe, ou qu'un droit refusé n'a pas laissé ranger.
    await exportSpur("csv", "Lohn-Monat");
    await exportSpur("datev", "Lohn-Monat");
    await zuMachen();
    expect(gesendet[0].text).toBe("2 Dateien · 7 Personen");
  });

  it("…et les deux moitiés ensemble : une gardée, une seulement partie", async () => {
    await ablegen("datev", BAU);
    await exportSpur("csv", "Lohn-Monat");
    await zuMachen();
    expect(gesendet[0].text).toBe("2 Dateien · 7 Personen");
  });
});

describe("BEFUND LNS-L02 · ④ chaque cloche compte SON canal (décision 29)", () => {
  it("la clôture du chantier ne compte pas le DATEV du bureau, et réciproquement", async () => {
    await ablegen("datev", BAU);
    await ablegen("datev", BUERO);
    await bueroRepository.monatSchliessen(MONAT, "Uwe Pfaff", "lohn");
    await zuMachen();
    const buero = gesendet.find((n) => n.typ === "buero_monat_geschlossen");
    const bau = gesendet.find((n) => n.typ === "lohn_monat_geschlossen");
    const personen = MEM[BUERO_ABSCHLUSS_KEY][MONAT].schnappschuss.lohn.mitarbeiter;
    expect(buero.text, "la cloche du bureau annonçait les fichiers du chantier")
      .toBe(`1 Datei · ${personen} Personen`);
    expect(bau.text, "la cloche du chantier annonçait les fichiers du bureau")
      .toBe("1 Datei · 7 Personen");
  });

  it("la porte PURE dit la même chose, sans magasin ni horloge", () => {
    const items = [
      { monat: MONAT, typ: "DATEV", modul: "Lohn-Monat", status: "aktuell" },
      { monat: MONAT, typ: "DATEV", modul: "Büro-Stunden", status: "aktuell" },
      { monat: MONAT, typ: "CSV", modul: "Lohn-Monat", status: "archiviert" },
      { monat: "2026-08", typ: "PDF", modul: "Lohn-Monat", status: "aktuell" },
    ];
    const journal = [
      { aktion: "export_datev", ref: { modul: "Lohn-Monat", monat: MONAT } },
      { aktion: "export csv", ref: { modul: "Lohn-Monat", monat: MONAT } },
      { aktion: "lohn_monat_geschlossen", ref: MONAT },
    ];
    // Le DATEV du chantier est des deux côtés : il ne compte qu'une fois. Le
    // CSV n'est qu'au journal : il compte. Le CSV archivé du dépôt, non.
    expect(glockenDateien(items, journal, MONAT, "baustelle")).toBe(2);
    expect(glockenDateien(items, journal, MONAT, "buero")).toBe(1);
    expect(glockenDateien(items, journal, MONAT), "sans canal, les deux paies").toBe(3);
    expect(glockenDateien(items, journal, "2026-08", "baustelle")).toBe(1);
  });

  it("sans mois, aucune question — et des listes illisibles ne deviennent pas un chiffre faux", () => {
    expect(glockenDateien([{ monat: MONAT, status: "aktuell" }], [], "")).toBe(0);
    expect(glockenDateien(null, null, MONAT)).toBe(0);
    expect(glockenDateien(undefined, undefined, MONAT)).toBe(0);
  });
});

describe("BEFUND LNS-L02 · ⑤ un dépôt illisible se TAIT et ne retient rien", () => {
  it("le compte non lu ne devient pas zéro, et la clôture a lieu quand même", async () => {
    await ablegen("datev", BAU);
    const echt = lohnExportRepository.liste;
    lohnExportRepository.liste = async () => { throw new Error("Speicher voll"); };
    try {
      const rec = await zuMachen();
      expect(rec.status, "la panne du dépôt a fait échouer une clôture").toBe("geschlossen");
      expect(gesendet[0].text, "un « 0 Dateien » affirmerait qu'on a regardé")
        .toBe("7 Personen");
    } finally { lohnExportRepository.liste = echt; }
  });
});
