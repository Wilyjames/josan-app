// ============================================================
//  05.09.2026 · DÉCISION 28 (les quatre du 16 h) — LE DÉPÔT DES FICHIERS DE
//  PAIE SORTIS.
//
//  LA DÉCISION, mot pour mot (ENTSCHEIDUNGEN-26-2026-09-05.md, § « Les quatre
//  décisions du 05.09 (16 h) », ligne 28, sur S14) : « Aucun dépôt des
//  fichiers de paie sortis → Construire le dépôt : chaque export s'enregistre
//  comme pièce (mois, type, auteur, horodatage, empreinte) dans le
//  Datencenter ; un second export du même mois remplace le premier et le dit.
//  La cloche compte alors ce que la maison garde, plus ce que le journal a vu
//  partir. »
//
//  CE QUI ÉTAIT MESURÉ (2026-09-05/14.fix.json, `offen` ①) : la paie sortait
//  de la maison et RIEN ne restait. Le n°378 avait donné au geste son témoin
//  au Verlauf — mais un journal est une bande qui défile : il dit qu'un
//  fichier est PARTI, jamais quels fichiers la maison TIENT aujourd'hui pour
//  septembre.
//
//  CE QUE CE BANC GARDE :
//   ① le DÉPÔT — la pièce porte les cinq choses nommées par la décision, plus
//     son origine ;
//   ② LES SIX TYPES — les huit portes d'export se rangent sous les six noms de
//     la décision, et aucune ne disparaît ;
//   ③ le REMPLACEMENT — un second export du même mois et du même type remplace
//     le premier, et la porte REND de quoi le dire à l'écran ;
//   ④ l'ARCHIVAGE — la pièce remplacée passe `archiviert`, jamais détruite, et
//     elle sait par quoi ;
//   ⑤ le COMPTE DE LA CLOCHE — ce que la maison GARDE, à côté de ce que le
//     journal a vu partir : deux nombres, deux faits ;
//   ⑥ la GARDE DE RÔLE — le domaine `dateien`, celui qui existe déjà ;
//   ⑦ la TRACE n°158 — deux codes neufs, tous deux dans AKTION_LABEL ;
//   ⑧ l'EMPREINTE — elle distingue deux fichiers différents, et elle DIT
//     quand elle n'a pesé que la description ;
//   ⑨ le dépôt ne retient JAMAIS un fichier déjà parti.
//
//  À BLANC : aucun navigateur, aucun serveur, aucune capture. Le magasin en
//  mémoire (MEM/DEMO) et les portes réelles, jamais mockées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { AKTION_LABEL, aktionLabel } from "../../verlauf/aktionen.js";
import { exportZaehler } from "../../abschluss/repository.js";
import {
  lohnExportRepository, lohnExportAblegen, lohnExportEintrag, lohnExportName,
  gehalteneExporte, exportBilanz, exportTyp, exportMonat, exportMann, exportPersonen,
  exportSchluessel, pruefsumme, ersetztText, EXPORT_TYPEN, LOHNEXPORT_KEY,
} from "../lohnexport.js";

const MONAT = "2026-09";
/** Ce que la porte du n°378 passe déjà : le `ref` du Lohn-Monat. */
const REF_DATEV = { modul: "Lohn-Monat", monat: MONAT, datei: `Josan_DATEV_Lohn_${MONAT}.csv`,
  mitarbeiter: 7, ohneFreigabe: 2 };
const REF_CSV = { modul: "Lohn-Monat", monat: MONAT, datei: `Josan_Lohn_${MONAT}.csv`, mitarbeiter: 7 };

const ablegen = (art, ref, opt = {}) =>
  lohnExportAblegen(art, ref, { akteur: "Uwe Pfaff", drole: "lohn", ...opt });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("Décision 28 · ① le dépôt — un export laisse sa pièce", () => {
  it("la pièce porte le mois, le type, l'auteur, l'horodatage, l'empreinte et l'origine", async () => {
    const r = await ablegen("datev", REF_DATEV, { inhalt: "Satzart;Betrag\n1;100,00\n" });
    const e = r.eintrag;
    expect(e.monat, "le mois").toBe(MONAT);
    expect(e.typ, "le type").toBe("DATEV");
    expect(e.akteur, "l'auteur").toBe("Uwe Pfaff");
    expect(String(e.ts), "l'horodatage").toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.pruefsumme, "l'empreinte").toMatch(/^[0-9a-f]{8}-\d+$/);
    expect(e.herkunft, "l'origine que la décision nomme").toBe("Lohn-Export");
    expect(e.status, "une pièce fraîche vaut").toBe("aktuell");
    expect(e.datei).toBe(REF_DATEV.datei);
    expect(e.personen, "combien de personnes le fichier emporte").toBe(7);
    expect(e.ohneFreigabe, "et combien sont restés dehors (décisions 1 et 27)").toBe(2);
  });

  it("la pièce est vraiment ÉCRITE — le dépôt survit à l'appel", async () => {
    await ablegen("datev", REF_DATEV);
    const S = await sGet(LOHNEXPORT_KEY, { items: [] });
    expect(S.items, "le magasin ne garde rien").toHaveLength(1);
    expect((await lohnExportRepository.liste())[0].typ).toBe("DATEV");
  });

  it("un export d'UN homme nomme l'homme ; un fichier de la maison n'en nomme aucun", () => {
    expect(exportMann({ modul: "Mitarbeiter-Verlauf", mitarbeiter: "P-R01-VOLLZEIT" }))
      .toBe("P-R01-VOLLZEIT");
    // `ref.mitarbeiter` porte un COMPTE au Lohn-Monat : un compte n'est pas un homme.
    expect(exportMann(REF_CSV), "un compte pris pour un nom").toBe("");
    expect(exportPersonen(REF_CSV)).toBe(7);
    expect(exportPersonen({ mitarbeiter: "Krug" }), "un nom pris pour un compte").toBe(null);
  });

  it("le nom lisible : celui du fichier, sinon ce que la pièce sait dire", () => {
    expect(lohnExportName({ datei: "x.csv", typ: "CSV" })).toBe("x.csv");
    expect(lohnExportName({ typ: "Verlauf", monat: MONAT, mitarbeiter: "Krug" }))
      .toBe(`Verlauf ${MONAT} Krug`);
  });
});

describe("Décision 28 · ② les six types — aucune porte ne disparaît", () => {
  it("les huit portes du module se rangent sous les six noms de la décision", () => {
    expect(exportTyp("csv", "Lohn-Monat")).toBe("CSV");
    expect(exportTyp("datev", "Lohn-Monat")).toBe("DATEV");
    expect(exportTyp("pdf", "Lohn-Monat")).toBe("PDF");
    expect(exportTyp("excel", "Lohn-Monat")).toBe("Excel");
    expect(exportTyp("pdf", "Nachweis-Vorlage")).toBe("Nachweis");
    expect(exportTyp("csv", "Mitarbeiter-Verlauf")).toBe("Verlauf");
    expect(exportTyp("pdf", "Mitarbeiter-Verlauf (Uebersicht)")).toBe("Verlauf");
    // La huitième porte, le DATEV du Büro (lohn/components/BueroTab.jsx) :
    // même art, même module de paie — elle se rangerait sous DATEV.
    expect(exportTyp("datev", "Lohn-Buero")).toBe("DATEV");
    for (const t of ["CSV", "DATEV", "PDF", "Excel", "Nachweis", "Verlauf"])
      expect(EXPORT_TYPEN, `${t} manque à la liste de la décision`).toContain(t);
  });

  it("une porte INCONNUE se range sous son propre nom au lieu de se taire", () => {
    // C'est la leçon du n°378 lui-même : le défaut n'était pas une règle
    // fausse, c'était une porte qu'on n'avait pas pensé à câbler.
    expect(exportTyp("xml", "Lohn-Monat")).toBe("XML");
    expect(exportTyp("", "")).toBe("Datei");
  });

  it("le MOIS se lit dans les trois formes que les portes emploient", () => {
    expect(exportMonat({ monat: MONAT })).toBe(MONAT);
    expect(exportMonat({ zeitraum: "2026-09-03" }), "un jour appartient à son mois").toBe(MONAT);
    // Une SÉRIE de Nachweis : son PREMIER mois, celui qui ne bouge plus quand
    // la série s'allonge — sinon chaque réédition ferait une pièce de plus.
    expect(exportMonat({ monate: "2026-07, 2026-08, 2026-09" })).toBe("2026-07");
    // Une période qui n'est pas un mois se garde telle quelle.
    expect(exportMonat({ zeitraum: "2026-W36" })).toBe("2026-W36");
    expect(exportMonat({})).toBe("");
  });
});

describe("Décision 28 · ③④ le remplacement et l'archivage", () => {
  it("un SECOND export du même mois et du même type remplace le premier", async () => {
    const a = await ablegen("datev", REF_DATEV, { inhalt: "erste Fassung" });
    expect(a.ersetzt, "le premier export ne remplace rien").toBe(null);
    const b = await ablegen("datev", REF_DATEV, { inhalt: "zweite Fassung" });
    expect(b.ersetzt && b.ersetzt.id, "le second n'a pas vu le premier").toBe(a.eintrag.id);
    expect(b.anzahlErsetzt).toBe(1);
    const items = await lohnExportRepository.liste();
    expect(items, "la pièce d'hier a été DÉTRUITE").toHaveLength(2);
    expect(items.filter((e) => e.status === "aktuell").map((e) => e.id)).toEqual([b.eintrag.id]);
  });

  it("la pièce remplacée passe `archiviert`, garde tout, et sait par QUOI", async () => {
    const a = await ablegen("datev", REF_DATEV, { inhalt: "erste Fassung" });
    const b = await ablegen("datev", REF_DATEV, { inhalt: "zweite Fassung" });
    const alt = (await lohnExportRepository.liste()).find((e) => e.id === a.eintrag.id);
    expect(alt.status).toBe("archiviert");
    expect(alt.ersetztDurch, "l'archivée ne dit pas par quoi elle a été remplacée")
      .toBe(b.eintrag.id);
    expect(alt.ersetztAm).toBe(b.eintrag.ts);
    // Rien n'est perdu : la date, l'auteur et l'empreinte de la première
    // version restent lisibles — c'est tout l'objet du dépôt.
    expect(alt.pruefsumme).toBe(pruefsumme("erste Fassung"));
    expect(alt.akteur).toBe("Uwe Pfaff");
    expect(alt.datei).toBe(REF_DATEV.datei);
  });

  it("et l'écran le DIT — « ersetzt die Datei vom <date> »", async () => {
    await ablegen("datev", REF_DATEV);
    const b = await ablegen("datev", REF_DATEV);
    const text = ersetztText(b.ersetzt);
    expect(text, "la phrase de la décision ne nomme pas la date").toMatch(/\d/);
    expect(text.length, "une phrase vide ne dit rien").toBeGreaterThan(10);
    // Une pièce sans date ne fait pas mentir la phrase : elle se raccourcit.
    expect(ersetztText(null)).toBeTruthy();
    expect(ersetztText({ ts: "pas une date" })).toBeTruthy();
  });

  it("un AUTRE type du même mois ne remplace rien — ils cohabitent", async () => {
    await ablegen("datev", REF_DATEV);
    const b = await ablegen("csv", REF_CSV);
    expect(b.ersetzt, "le CSV a mangé le DATEV").toBe(null);
    expect(gehalteneExporte(await lohnExportRepository.liste(), MONAT)).toBe(2);
  });

  it("DEUX HOMMES ne se remplacent pas — le Verlauf de l'un n'archive pas celui de l'autre", async () => {
    const ref = (mann) => ({ modul: "Mitarbeiter-Verlauf", mitarbeiter: mann, zeitraum: MONAT });
    const a = await ablegen("csv", ref("Krug"));
    const b = await ablegen("csv", ref("Popescu"));
    expect(b.ersetzt, "le fichier d'un homme a archivé celui d'un autre").toBe(null);
    expect(exportSchluessel(lohnExportEintrag("csv", ref("Krug"))))
      .not.toBe(exportSchluessel(lohnExportEintrag("csv", ref("Popescu"))));
    // …mais le MÊME homme, lui, remplace bien sa propre version d'hier.
    const c = await ablegen("csv", ref("Krug"));
    expect(c.ersetzt && c.ersetzt.id).toBe(a.eintrag.id);
  });

  it("un mois n'archive jamais un AUTRE mois", async () => {
    const a = await ablegen("datev", REF_DATEV);
    await ablegen("datev", { ...REF_DATEV, monat: "2026-08" });
    const alt = (await lohnExportRepository.liste()).find((e) => e.id === a.eintrag.id);
    expect(alt.status, "août a archivé septembre").toBe("aktuell");
  });
});

describe("Décision 28 · ⑤ le compte de la cloche", () => {
  it("« ce que la maison GARDE » : deux exports du même type ne font qu'une pièce", async () => {
    await ablegen("datev", REF_DATEV);
    await ablegen("datev", REF_DATEV);   // la correction du soir
    await ablegen("csv", REF_CSV);
    const items = await lohnExportRepository.liste();
    expect(items, "rien n'a été détruit").toHaveLength(3);
    expect(gehalteneExporte(items, MONAT), "la maison garde deux fichiers, pas trois").toBe(2);
    expect(exportBilanz(items, MONAT)).toEqual({ gehalten: 2, ersetzt: 1, typen: ["CSV", "DATEV"] });
  });

  it("…et « ce que le journal a vu PARTIR » reste un autre nombre", () => {
    // Le compteur de la décision 10 (abschluss/repository.js) lit le domaine
    // `lohn` du Verlauf : deux DATEV de septembre y font DEUX départs, et
    // c'est juste — deux fichiers sont bien sortis de la maison. Les deux
    // nombres disent deux faits ; aucun ne remplace l'autre.
    const journal = [
      { aktion: "export_datev", ref: { monat: MONAT } },
      { aktion: "export_datev", ref: { monat: MONAT } },
      { aktion: "export_csv", ref: { monat: MONAT } },
      { aktion: "export_pdf", ref: { monat: "2026-08" } },
    ];
    expect(exportZaehler(journal, MONAT), "le journal compte les DÉPARTS").toBe(3);
    const items = [
      { monat: MONAT, typ: "DATEV", status: "archiviert" },
      { monat: MONAT, typ: "DATEV", status: "aktuell" },
      { monat: MONAT, typ: "CSV", status: "aktuell" },
      { monat: "2026-08", typ: "PDF", status: "aktuell" },
    ];
    expect(gehalteneExporte(items, MONAT), "le dépôt compte ce qui RESTE").toBe(2);
    expect(gehalteneExporte(items, "2026-08")).toBe(1);
  });

  it("sans mois, aucune question — et une liste illisible ne devient pas un chiffre faux", () => {
    expect(gehalteneExporte([{ monat: MONAT, status: "aktuell" }], "")).toBe(0);
    expect(gehalteneExporte(null, MONAT)).toBe(0);
    expect(gehalteneExporte(undefined, MONAT)).toBe(0);
    expect(exportBilanz(null, MONAT)).toEqual({ gehalten: 0, ersetzt: 0, typen: [] });
  });
});

describe("Décision 28 · ⑥ la garde de rôle — le domaine `dateien`", () => {
  it("un profil ABSENT de la matrice n'écrit rien, et le refus est silencieux", async () => {
    const r = await lohnExportAblegen("datev", REF_DATEV, { akteur: "Marek", drole: "material" });
    expect(r, "la porte a laissé écrire un profil sans droit").toBe(null);
    expect(await lohnExportRepository.liste()).toHaveLength(0);
  });

  it("les profils de la paie écrivent — et l'appelant MUET passe (n°250 ⑥)", async () => {
    expect((await ablegen("datev", REF_DATEV)).eintrag.rolle).toBe("lohn");
    for (const d of ["master", "chefin", "lohn"]) {
      const r = await lohnExportAblegen("csv", { ...REF_CSV, monat: "2026-0" + (1 + ["master", "chefin", "lohn"].indexOf(d)) },
        { akteur: d, drole: d });
      expect(r, `${d} ne peut plus déposer`).toBeTruthy();
    }
    const muet = await lohnExportAblegen("pdf", { modul: "Lohn-Monat", monat: "2026-05" }, {});
    expect(muet, "on a fermé un écran qui marchait").toBeTruthy();
  });
});

describe("Décision 28 · ⑦ la trace n°158", () => {
  it("le dépôt et le remplacement laissent CHACUN leur ligne au journal universel", async () => {
    await ablegen("datev", REF_DATEV);
    await ablegen("datev", REF_DATEV);
    const j = await verlaufListe("dateien");
    const codes = j.map((e) => e.aktion);
    expect(codes.filter((c) => c === "lohn_export_abgelegt"), "deux dépôts, deux lignes")
      .toHaveLength(2);
    expect(codes.filter((c) => c === "lohn_export_ersetzt"), "le remplacement n'a pas de témoin")
      .toHaveLength(1);
    const ers = j.find((e) => e.aktion === "lohn_export_ersetzt");
    expect(ers.vorher).toBe("aktuell");
    expect(ers.nachher).toBe("archiviert");
    expect(ers.ref.monat).toBe(MONAT);
    expect(ers.ref.typ).toBe("DATEV");
    // n°129 : la ligne NOMME la pièce, elle ne dit pas « une pièce a bougé ».
    expect(ers.details.ersetztDurch).toBeTruthy();
  });

  it("les deux codes neufs ont leur libellé allemand, et il se traduit (K-1676)", () => {
    expect(AKTION_LABEL.lohn_export_abgelegt).toBe("Lohn-Export abgelegt");
    expect(AKTION_LABEL.lohn_export_ersetzt).toBe("Lohn-Export ersetzt");
    const ttFalsch = (s) => (s ? `[xx]${s}` : s);
    expect(aktionLabel("lohn_export_abgelegt", ttFalsch)).toBe("[xx]Lohn-Export abgelegt");
    expect(aktionLabel("lohn_export_ersetzt", ttFalsch)).toBe("[xx]Lohn-Export ersetzt");
  });
});

describe("Décision 28 · ⑧ l'empreinte", () => {
  it("deux contenus différents ne portent pas la même empreinte", () => {
    expect(pruefsumme("Satzart;Betrag\n1;100,00\n")).not.toBe(pruefsumme("Satzart;Betrag\n1;100,01\n"));
    expect(pruefsumme("abc")).toBe(pruefsumme("abc"));
    // La LONGUEUR est dans l'empreinte : deux textes de tailles différentes ne
    // se confondent pas, quoi que fassent les 32 bits.
    expect(pruefsumme("abc").endsWith("-3")).toBe(true);
    expect(pruefsumme("")).toBe(pruefsumme(null));
  });

  it("elle DIT quand elle n'a pesé que la description, pas le fichier", async () => {
    const mitInhalt = await ablegen("csv", REF_CSV, { inhalt: "Name;Brutto\nKrug;2100,00\n" });
    expect(mitInhalt.eintrag.summeQuelle).toBe("inhalt");
    expect(mitInhalt.eintrag.pruefsumme).toBe(pruefsumme("Name;Brutto\nKrug;2100,00\n"));
    // Le PDF et l'Excel se fabriquent dans la bibliothèque d'export : la
    // maison n'en voit pas un octet. L'empreinte porte alors sur la seule
    // description — et une empreinte qui prétendrait avoir pesé ce qu'elle
    // n'a pas vu vaudrait moins que rien.
    const ohne = await ablegen("pdf", { modul: "Lohn-Monat", monat: MONAT, datei: "x.pdf" });
    expect(ohne.eintrag.summeQuelle).toBe("angabe");
    expect(ohne.eintrag.pruefsumme).toMatch(/^[0-9a-f]{8}-\d+$/);
  });
});

describe("Décision 28 · ⑨ le dépôt ne retient jamais un fichier déjà parti", () => {
  it("une pièce sans type ne s'écrit pas, et ne lève pas", async () => {
    const r = await lohnExportAblegen("", { modul: "" }, { akteur: "Uwe", drole: "lohn" });
    // `exportTyp("","")` rend « Datei » : la pièce EXISTE, elle ne ment pas
    // sur son type. Ce qui ne s'écrit pas, c'est une pièce vide.
    expect(r).toBeTruthy();
    expect(await lohnExportRepository.hinterlegen(null, { drole: "lohn" })).toBe(null);
    expect(await lohnExportRepository.hinterlegen({ typ: "" }, { drole: "lohn" })).toBe(null);
  });

  it("un magasin en PANNE ne fait pas échouer l'appel — il rend null", async () => {
    const echt = lohnExportRepository.hinterlegen;
    lohnExportRepository.hinterlegen = async () => { throw new Error("Speicher voll"); };
    try {
      await expect(ablegen("datev", REF_DATEV)).resolves.toBe(null);
    } finally { lohnExportRepository.hinterlegen = echt; }
  });

  it("la pièce se fabrique sans horloge ni magasin — `lohnExportEintrag` est PURE", () => {
    const e1 = lohnExportEintrag("datev", REF_DATEV, "x");
    const e2 = lohnExportEintrag("datev", REF_DATEV, "x");
    expect(e1).toEqual(e2);
    expect(e1.id, "une pure ne pose pas d'identifiant").toBeUndefined();
    expect(e1.ts, "une pure ne lit pas l'horloge").toBeUndefined();
    expect(e1.schluessel).toBe(`${MONAT}|DATEV|`);
  });
});
