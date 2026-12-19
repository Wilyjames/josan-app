// ============================================================
//  08.10.2026 · Wortlaut 451 : POUR LA CHECKLISTE ET LA BAUSTELLENKONTROLLE,
//  LE TEMPLATE DE PROPRIETAIRE FAIT FOI, PAS CELUI ENGENDRÉ PAR L'APP.
//  « pour ces 3 cathegories de document c est le template que je t ai donné
//  qui fait foi..pas celui erzeugt par l app » (Proprietaire, 08.10.2026).
//
//  Un banc par règle :
//   ① la règle pure (`nurOriginal.js`) nomme les MÊMES identifiants que les
//     modules qui fabriquent ces documents, et chacun a son original relevé ;
//   ② la pièce sort sur l'original SEUL : pas de feuille annexe, rien de
//     « nicht Teil der Vorlage », relu par pdf.js ; ce que la feuille aurait
//     porté est rendu à l'écran (`ausserhalb`) ;
//   ③ sans original, la sortie lève, et ne retombe jamais sur la feuille de
//     la maison (lecture de la source : aucun gabarit de ces catégories n'en
//     manque aujourd'hui) ;
//   ④ la porte qui range la pièce note sur quel papier elle est sortie ;
//   ⑤ une pièce déjà rangée qui n'est pas l'original seul quitte la catégorie
//     au Datencenter, sans rien effacer ; le scan signé y reste ;
//   ⑥ aucune porte d'écran n'appelle plus un chemin qui joint une feuille
//     maison, et l'écran du document dit quand sa pièce est engendrée.
//  Les fixtures sont inventées, et elles le disent.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";
import {
  NUR_ORIGINAL_GABARITE, NUR_ORIGINAL_VORLAGEN, KEIN_ORIGINAL_TEXT, KATEGORIE_SYSTEM_ERZEUGT,
  SYSTEM_ERZEUGT_LABEL, AUSGABE_STAND, nurOriginalGabarit, nurOriginalDokument, ausgabeStand, vomSystemErzeugt,
} from "../nurOriginal.js";
import { originalSchluessel } from "../original/tabelle.js";
import { CHECKLISTE_VORLAGE, checklisteGabarit } from "../../checkliste.js";
import { KONTROLLE_VORLAGE_ID, kontrolleGabarit } from "../../kontrolle.js";
import { neuesDokument } from "../objekt.js";
import { dokumentPdfAusgabe } from "../pdf.js";
import { sammleDokumente, KATEGORIEN } from "../../../modules/datencenter/logic.js";

await import("jspdf");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

async function pdfText(bytes) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
  }).promise;
  const seiten = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const tc = await (await doc.getPage(i)).getTextContent();
    seiten.push(tc.items.map((x) => String(x.str || "")).join(" "));
  }
  return { anzahl: doc.numPages, text: seiten.join("\n") };
}

const quelle = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("451 ① la règle nomme les deux catégories, et chacune a son original", () => {
  it("les identifiants sont ceux des modules", () => {
    // 08.10.2026 · lot 448 : le Leistungsnachweis a rejoint les deux listes
    // (ses trois modèles, et le Papier-LN, un scan sans original).
    const LNW = ["LNW-FWD", "LNW-FSG", "LNW-INFRAGO", "LNW-PAPIER"];
    expect([...NUR_ORIGINAL_VORLAGEN].sort()).toEqual([CHECKLISTE_VORLAGE, KONTROLLE_VORLAGE_ID, ...LNW].sort());
    expect([...NUR_ORIGINAL_GABARITE].sort()).toEqual([checklisteGabarit().id, kontrolleGabarit(null).id, ...LNW].sort());
    for (const id of NUR_ORIGINAL_GABARITE.filter((x) => x !== "LNW-PAPIER")) expect(originalSchluessel({ id }), id).toBeTruthy();
    expect(originalSchluessel({ id: "LNW-PAPIER" }), "le Papier-LN est un scan : aucun original, aucune feuille").toBe(null);
    expect(nurOriginalGabarit(checklisteGabarit())).toBe(true);
    expect(nurOriginalGabarit({ id: "LNW-FWD" }), "le LNW suit la même règle (lot 448)").toBe(true);
    expect(nurOriginalDokument({ vorlage: KONTROLLE_VORLAGE_ID })).toBe(true);
  });

  it("la pièce rangée : l'original seul, ou « vom System erzeugt » ; rien quand il n'y a pas de pièce", () => {
    const ck = (ausgabe) => ({ vorlage: CHECKLISTE_VORLAGE, ausgabe });
    expect(ausgabeStand(ck(null)), "aucune pièce : on ne qualifie rien").toBe(null);
    expect(ausgabeStand(ck({ dateiId: "dokp-1" })), "avant ce jour, aucun papier noté").toBe(AUSGABE_STAND.VOM_SYSTEM);
    expect(ausgabeStand(ck({ dateiId: "dokp-1", original: "baustellen-checkliste", beiblattSeiten: 1 })),
      "original suivi d'une Beiblatt").toBe(AUSGABE_STAND.VOM_SYSTEM);
    expect(ausgabeStand(ck({ dateiId: "dokp-1", original: "baustellen-checkliste", beiblattSeiten: 0 }))).toBe(AUSGABE_STAND.ORIGINAL);
    expect(ausgabeStand({ vorlage: "LNW-FWD", ausgabe: { dateiId: "x" } }), "lot 448 : la pièce LNW sans marque").toBe(AUSGABE_STAND.VOM_SYSTEM);
    expect(vomSystemErzeugt(ck({ dateiId: "dokp-1" }))).toBe(true);
  });
});

describe("451 ② la pièce sort sur l'original seul", () => {
  it("Kontrolle : deux pages du formulaire, aucune annexe, l'annexe rendue à l'écran", async () => {
    const f = (wert) => ({ wert, schicht: "plan" });
    const dok = neuesDokument({ id: "dok-451-k", vorlage: KONTROLLE_VORLAGE_ID, vorlageVersion: "2.0", akte: "AKTE-2026-0451",
      felder: { baustelle: f("Musterstrecke Erfunden"), datum: f("08.10.2026") },
      tabellen: { personal: [], massnahmen: [], kontakte: [] }, zuErgaenzen: [], jetzt: "2026-10-08T08:00:00.000Z" });
    const a = await dokumentPdfAusgabe(kontrolleGabarit(null), dok);
    expect(a.original).toBe("interne-baustellenkontrolle");
    expect(a.beiblattSeiten).toBe(0);
    const lu = await pdfText(a.bytes);
    expect(lu.anzahl).toBe(a.formularSeiten);
    for (const verboten of ["nicht Teil der Vorlage", "Beiblatt", "automatisch erzeugt", "Josan-Cockpit"]) {
      expect(lu.text.includes(verboten), verboten).toBe(false);
    }
    expect(a.ausserhalb && Array.isArray(a.ausserhalb.abschnitte)).toBe(true);
  }, 60000);
});

describe("451 ③ sans original, rien ne sort", () => {
  it("le moteur lève avant la feuille de la maison", () => {
    const s = quelle("../pdf.js");
    const i = s.indexOf("if (!schluessel && nurDasOriginal) throw new Error(KEIN_ORIGINAL_TEXT);");
    expect(i, "la garde existe").toBeGreaterThan(0);
    expect(i, "elle précède le chemin de la maison").toBeLessThan(s.indexOf("const { doc, plan } = await baueDokumentPdf(gabarit, dokument, opt);"));
    expect(s).toContain("if (!nurDasOriginal && (abschnitte.length || offeneErgaenzungen(D).length))");
    expect(KEIN_ORIGINAL_TEXT).not.toMatch(/Muster|Beispiel/);
  });
});

describe("451 ④ la porte note le papier de la pièce", () => {
  it("pdfAblegen range `original` et `beiblattSeiten` dans `ausgabe`", () => {
    const s = quelle("../ablage.js");
    expect(s).toContain("const { datei, seiten, original, beiblattSeiten } = await dokumentPdfDatei(gabarit, dok, { plan: mass, pruefungen: pruefungen && typeof pruefungen === \"object\" ? pruefungen : null });");   // CORR-LIB 1 (11.11.2026) : même épingle, la ligne porte en plus les coches (L4)
    expect(s).toContain("original: original || null, beiblattSeiten: Number(beiblattSeiten || 0),");
  });
});

describe("451 ⑤ au Datencenter, la pièce engendrée quitte la catégorie, rien n'est effacé", () => {
  it("rubrique à part, scan signé gardé, LNW intouché", () => {
    expect(KATEGORIEN.find((k) => k.id === KATEGORIE_SYSTEM_ERZEUGT).label).toBe(SYSTEM_ERZEUGT_LABEL);
    const alt = { id: "dok-alt", vorlage: CHECKLISTE_VORLAGE, version: 1, akte: "AKTE-ERFUNDEN",
      ausgabe: { dateiId: "dokp-alt", name: "Josan_alt.pdf", am: "2026-10-01T08:00:00.000Z" },
      rueckgabe: { dateiId: "scan-1", name: "scan.pdf", am: "2026-10-02T08:00:00.000Z" } };
    const neu = { id: "dok-neu", vorlage: KONTROLLE_VORLAGE_ID, version: 2,
      ausgabe: { dateiId: "dokp-neu", name: "Josan_neu.pdf", am: "2026-10-08T08:00:00.000Z", original: "interne-baustellenkontrolle", beiblattSeiten: 0 } };
    const lnw = { id: "dok-lnw", vorlage: "LNW-FWD", version: 1, ausgabe: { dateiId: "dokp-lnw", name: "lnw.pdf" } };
    const out = sammleDokumente({ ausgangsdokumente: [alt, neu, lnw] });
    const kat = (id) => (out.find((d) => d.id === id) || {}).kategorie;
    expect(kat("ausgangsdokument:dok-alt"), "la pièce reste, hors catégorie").toBe(KATEGORIE_SYSTEM_ERZEUGT);
    expect(kat("ausgangsdokument-rueckgabe:dok-alt"), "le scan signé est le papier de Proprietaire").toBe("ausgangsdokument");
    expect(kat("ausgangsdokument:dok-neu")).toBe("ausgangsdokument");
    expect(kat("ausgangsdokument:dok-lnw"), "lot 448 : la pièce LNW sans marque rejoint la rubrique").toBe(KATEGORIE_SYSTEM_ERZEUGT);
  });
});

describe("451 ⑥ aucune porte d'écran ne joint une feuille maison", () => {
  const dateien = [];
  const lauf = (dir) => {
    for (const n of readdirSync(dir)) {
      const p = join(dir, n);
      if (statSync(p).isDirectory()) { if (n !== "__tests__") lauf(p); } else if (p.endsWith(".jsx")) dateien.push(p);
    }
  };
  lauf(new URL("../../../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));

  it("aucun écran n'importe le moteur de la feuille ni son sous-titre", () => {
    expect(dateien.length).toBeGreaterThan(50);
    for (const p of dateien) {
      const s = readFileSync(p, "utf8");
      expect(/\bbaueDokumentPdf\b/.test(s), p).toBe(false);
      expect(/\bBEIBLATT_UNTERTITEL\b/.test(s), p).toBe(false);
    }
  });

  it("l'écran du document dit quand la pièce rangée est engendrée par le système", () => {
    const s = quelle("../../../modules/dateien/components/DokumentAnsicht.jsx");
    expect(s).toContain("vomSystemErzeugt(d) &&");
    expect(s).toContain("tt(SYSTEM_ERZEUGT_LABEL)");
  });
});
