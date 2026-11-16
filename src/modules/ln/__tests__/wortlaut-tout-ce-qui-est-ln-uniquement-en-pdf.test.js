// ============================================================
//  23.10.2026 · Wortlaut de Proprietaire — ET LES DEUX DEPOTS DU LN-MANAGEMENT
//  AUSSI.
//
//  La premiere livraison avait ferme les DEUX chemins du Sakra et LAISSE
//  OUVERTS, nommement, les deux depots de Leistungsnachweis qui ne sont pas
//  ceux d un Sakra — parce que le Wortlaut du matin nommait les Sakra et eux
//  seuls (« les leistungsnachweis uploade par les sakra »). La question lui a
//  ete posee telle quelle, et il a tranche :
//
//      « oui tout ce qui est LN uniquement en pdf » (Proprietaire, 23.10.2026)
//
//  CE QUI RESTAIT OUVERT, ET QUI SE FERME ICI :
//   ⓐ `mgmt.lnSelbstHochladen` — le LN-Manager depose lui-meme le Nachweis
//     d une Baustellenbox (« source c, §92 »), depuis `LnManagementView`.
//   ⓑ le « Papier-Leistungsnachweis erfassen » du `LnPostfach` — le SCAN d un
//     Nachweis papier, que la maison acceptait en image A DESSEIN.
//
//  ⓑ EST LE CAS QUI MERITE D ETRE DIT EN TOUTES LETTRES, parce que la regle
//  lui coute quelque chose : un Nachweis papier arrive par scanner ou par
//  photo de telephone, et l image etait le format naturel de ce geste. Avec
//  cette clause, celui qui range un papier doit le convertir en PDF d abord.
//  Ce n est pas un effet de bord que j aurais laisse passer : c est la
//  consequence de la regle, et Proprietaire l a tranchee en connaissant le mot
//  « tout ».
//
//  L AUTORITE NE CHANGE PAS : `lib/dokument/nurPdf.js`, et le verdict se
//  prend toujours sur les OCTETS (`%PDF-`), pas sur le nom ni sur le type
//  MIME qui mentent ensemble des qu un fichier est renomme.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { MEM, setDemo } from "../../../lib/storage.js";
import { NUR_PDF_TEXT, PDF_ACCEPT, PDF_MIME, nurPdfPruefen } from "../../../lib/dokument/nurPdf.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const MGMT_VUE = readFileSync(join(HIER, "..", "components", "LnManagementView.jsx"), "utf8");
const POSTFACH = readFileSync(join(HIER, "..", "components", "LnPostfach.jsx"), "utf8");
const HOOKS = readFileSync(join(HIER, "..", "hooks.js"), "utf8");

const PDF_OCTETS = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a]);
const JPEG_OCTETS = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
const datei = (o, n, t) => new File([o], n, { type: t });

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ============================================================
//  ⓐ LE LN-MANAGER QUI DEPOSE LUI-MEME
// ============================================================
describe("ⓐ `lnSelbstHochladen` — le depot du LN-Manager est en PDF, lui aussi", () => {
  it("son `input` ne propose plus que le PDF", () => {
    const i = MGMT_VUE.indexOf("<input ref={fileInput} type=\"file\"");
    expect(i, "l input du depot direct existe toujours").toBeGreaterThan(0);
    const ligne = MGMT_VUE.slice(i, MGMT_VUE.indexOf("/>", i));
    // RÉÉCRITURE DÉCLARÉE (HOTFIX LN-PAPIER 12.11, propriétaire via M2 16:33Z ① : « photo acceptée, CONVERTIE EN PDF
    // à la source : le stockage reste que du PDF »). Avant : « plus d `image/*` » sans condition. Maintenant : l'image
    // n'est offerte QUE sous AN de ln:vorbereitet_nur_auf_wunsch ; sous AUS, le sélecteur est PDF_ACCEPT seul.
    expect(ligne, "l `image/*` n'existe que sous AN (lnVorbereitetNurAufWunsch)").toMatch(/accept=\{lnVorbereitetNurAufWunsch\(\) \? "image\/\*[^"]*" \+ PDF_ACCEPT : PDF_ACCEPT\}/);
    expect(ligne).toContain(": PDF_ACCEPT}");
    expect(MGMT_VUE, "l autorite est importee").toContain("PDF_ACCEPT");
  });

  it("le format est juge AVANT `prepFile`/`saveFile`, dans le hook", () => {
    const i = HOOKS.indexOf("const lnSelbstHochladen = async (box, file) => {");
    expect(i, "la porte du depot direct existe toujours").toBeGreaterThan(0);
    const bloc = HOOKS.slice(i, HOOKS.indexOf("sync(r.ln);", i));
    const garde = bloc.indexOf("nurPdfPruefen");
    expect(garde, "le hook consulte l autorite").toBeGreaterThan(-1);
    expect(garde, "avant de preparer les octets").toBeLessThan(bloc.indexOf("prepFile("));
    expect(garde, "avant d ecrire au magasin").toBeLessThan(bloc.indexOf("saveFile("));
  });

  it("son refus se nomme a l ecran, traduit", () => {
    const i = MGMT_VUE.indexOf("const onFilePicked = async (ev) => {");
    expect(i).toBeGreaterThan(0);
    const bloc = MGMT_VUE.slice(i, MGMT_VUE.indexOf("uploadBox.current = null;", i));
    expect(bloc, "le message passe par `tt`").toMatch(/tt\(\s*err\.message\s*\)/);
    expect(bloc, "le nom du fichier se dit a cote").toContain("err.datei");
  });
});

// ============================================================
//  ⓑ LE SCAN DU NACHWEIS PAPIER — le cas qui coute
// ============================================================
describe("ⓑ `LnPostfach` — meme le SCAN d un Nachweis papier est en PDF", () => {
  it("son `input` ne propose plus que le PDF", () => {
    const i = POSTFACH.indexOf('data-anker="ln-postfach.papier-datei"');
    expect(i, "l entree du Nachweis papier existe toujours").toBeGreaterThan(0);
    const bloc = POSTFACH.slice(POSTFACH.lastIndexOf("<input", i), i);
    expect(bloc, "plus d `image/*` : un scan se convertit en PDF d abord").not.toContain("image/*");
    expect(bloc).toContain("accept={lnFotoPdfAn() ? LN_FOTO_ACCEPT : PDF_ACCEPT}");   // P75 · QCM D9 (14.11.2026, réécriture déclarée) : sous AUS ln:foto_pdf, PDF_ACCEPT seul ; LN_FOTO_ACCEPT sans image/*
  });

  it("le format est juge AVANT `prepFile` — donc avant que le scan soit range", () => {
    const i = POSTFACH.indexOf('data-anker="ln-postfach.papier-datei"');
    const bloc = POSTFACH.slice(i, POSTFACH.indexOf("</label>", i));
    const garde = bloc.indexOf("nurPdfPruefen");
    expect(garde, "l entree consulte l autorite").toBeGreaterThan(-1);
    expect(garde, "avant de preparer les octets").toBeLessThan(bloc.indexOf("prepFile("));
    expect(POSTFACH, "l autorite est importee").toContain('from "../../../lib/dokument/nurPdf.js"');
  });

  it("le mot de l ecran ne promet plus une photo de telephone", () => {
    expect(POSTFACH, "« gescannten » seul laissait croire qu une image passe")
      .not.toContain("Einen gescannten Leistungsnachweis erfassen, der noch kein Dokument hat.");
  });
});

// ============================================================
//  ⓒ ET LA REGLE RESTE LA MEME REGLE, pour les quatre chemins.
//    Un seul mot, une seule autorite, un seul verdict : si ce point rougit,
//    c est qu un chemin s est fabrique sa propre regle.
// ============================================================
describe("ⓒ les QUATRE depots de Leistungsnachweis lisent la MEME autorite", () => {
  it("le verdict est celui des octets, pour tout le monde", async () => {
    await expect(nurPdfPruefen([datei(JPEG_OCTETS, "scan.pdf", PDF_MIME)]))
      .rejects.toThrow(NUR_PDF_TEXT);
    expect(await nurPdfPruefen([datei(PDF_OCTETS, "scan.pdf", PDF_MIME)])).toHaveLength(1);
  });

  it("aucun des quatre ne garde un `accept` qui propose encore l image", () => {
    const APP = readFileSync(join(HIER, "..", "..", "ma", "MaPlan.jsx"), "utf8");   // T36 (12.11, M2.u-app1-a) : MaPlan (et son upLn) vit désormais dans src/modules/ma/MaPlan.jsx
    const SAKRA = readFileSync(join(HIER, "..", "components", "SakraLnBereich.jsx"), "utf8");
    for (const [nom, src, ancre] of [
      ["SakraLnBereich", SAKRA, "<input ref={fileRef} type=\"file\""],
      ["MaPlan.upLn (legacy)", APP, "<input ref={lnFileRef} type=\"file\""],
      ["LnManagementView", MGMT_VUE, "<input ref={fileInput} type=\"file\""],
      ["LnPostfach", POSTFACH, 'data-anker="ln-postfach.papier-datei"'],
    ]) {
      const i = src.indexOf(ancre);
      expect(i, `${nom} : son entree existe toujours`).toBeGreaterThan(0);
      const fenster = ancre.startsWith("data-anker")
        ? src.slice(src.lastIndexOf("<input", i), i)
        : src.slice(i, src.indexOf("/>", i));
      // RÉÉCRITURE DÉCLARÉE (HOTFIX LN-PAPIER 12.11) : le LN-Management offre l'image sous AN seulement (convertie en PDF à la source, lib/lnPapier.js) ; les trois autres restent PDF seul.
      if (nom === "LnManagementView") expect(fenster, `${nom} : l image seulement sous AN`).toMatch(/lnVorbereitetNurAufWunsch\(\) \? "image\/\*/); else expect(fenster, `${nom} : son \`accept\` propose encore l image`).not.toContain("image/*");
      expect(fenster, `${nom} : son \`accept\` vient de l autorite`).toContain("PDF_ACCEPT");
    }
  });

  it("et `PDF_ACCEPT` ne nomme que le PDF", () => {
    expect(PDF_ACCEPT).toBe("application/pdf,.pdf");
  });
});

// ============================================================
//  HOTFIX LN-PAPIER (12.11.2026) — L'ESPRIT DU 23.10 TIENT (condition M2 16:41Z) :
//  sous AN, une PHOTO déposée (LN-Management, écran 07) est CONVERTIE avant le
//  magasin. Ce qui est STOCKÉ est un PDF (octets `%PDF-`, nom .pdf, type
//  application/pdf), jamais un .jpg ni un .heic. Rouge si l'image passait telle quelle.
// ============================================================
describe("HOTFIX LN-PAPIER · la photo n'entre jamais au magasin : on y range un PDF", () => {
  const PNG_1x1 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
  it("JPG et HEIC (photo WhatsApp) → ce que le hook range est un PDF", async () => {
    const { vi } = await import("vitest");
    vi.resetModules();
    vi.doMock("../../../lib/files.js", async (orig) => ({ ...(await orig()),
      // le navigateur compresse l'image (canvas) ; ici, la même sortie : une data URL d'image
      prepFile: async (file) => ({ name: file.name, type: file.type, data: PNG_1x1 }) }));
    const LP = await import("../../../lib/lnPapier.js");
    LP.lnVorbereitetNurAufWunschSetzen(true);
    try {
      for (const [nom, typ] of [["WhatsApp Image 2026-11-12 at 09.14.jpeg", "image/jpeg"], ["IMG_0412.HEIC", "image/heic"]]) {
        const datei = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], nom, { type: typ });
        const gespeichert = await LP.lnPapierDatei(datei);
        expect(gespeichert.type, nom).toBe(PDF_MIME);
        expect(gespeichert.name, nom).toMatch(/\.pdf$/);
        expect(gespeichert.name, nom).not.toMatch(/\.(jpe?g|heic|heif|png)$/i);
        expect(gespeichert.data.startsWith("data:application/pdf;base64,"), nom).toBe(true);
        expect(Buffer.from(gespeichert.data.split(",")[1], "base64").subarray(0, 5).toString("latin1"), nom).toBe("%PDF-");
        expect(await nurPdfPruefen([new File([Buffer.from(gespeichert.data.split(",")[1], "base64")], gespeichert.name, { type: PDF_MIME })]), nom).toHaveLength(1);
      }
    } finally { LP.lnVorbereitetNurAufWunschSetzen(null); vi.doUnmock("../../../lib/files.js"); vi.resetModules(); }
  });
  it("dans le hook, le fichier rangé est celui de l'autorité (lnPapierDatei), jamais le fichier brut", () => {
    const i = HOOKS.indexOf("const lnSelbstHochladen = async (box, file) => {");
    const bloc = HOOKS.slice(i, HOOKS.indexOf("sync(r.ln);", i));
    expect(bloc).toContain("const lnPf = await lnPapierDatei(file); if (!lnPf) await nurPdfPruefen(file);");
    expect(bloc).toContain("const pf = lnPf || await prepFile(file, 1600);");
    expect(bloc.indexOf("lnPapierDatei(file)")).toBeLessThan(bloc.indexOf("saveFile("));
    expect(bloc).toMatch(/saveFile\(uid\(\), pf,/);
  });
});
