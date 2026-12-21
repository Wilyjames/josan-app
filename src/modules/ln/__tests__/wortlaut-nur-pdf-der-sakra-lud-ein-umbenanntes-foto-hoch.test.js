// ============================================================
//  23.10.2026 · Wortlaut de Proprietaire — LE SAKRA DÉPOSAIT UN JPEG RENOMMÉ, ET
//  LA MAISON L'APPELAIT LEISTUNGSNACHWEIS.
//
//  « les leistungsnachweis uploade par les sakra doivent uniquement et
//  exclusivement etre en pdf » (Proprietaire, 23.10.2026).
//
//  ------------------------------------------------------------
//  CE QUI ÉTAIT MESURÉ AVANT LE CORRECTIF. Les DEUX chemins par lesquels un
//  Sakra dépose son Nachweis portaient `accept="image/*,application/pdf"` :
//  l'écran du module (`SakraLnBereich`) et la vue Sakra du plan
//  (`MaPlan`/`upLn`, legacy). Aucun des deux ne regardait le format après le
//  choix, et la porte du magasin (`lnRepository.einreichen`) ne le regardait
//  pas non plus — elle refuse un dépôt VIDE depuis la batterie V10 R02, mais
//  elle acceptait n'importe quels octets.
//
//  TROIS FAÇONS DE PASSER, ET LE BANC LES JOUE TOUTES LES TROIS :
//   ① un vrai JPEG, choisi comme tel — l'`accept` ne l'interdisait même pas ;
//   ② un JPEG RENOMMÉ `.pdf` — et c'est le cas qui condamne les deux marques
//     qu'on regarde d'instinct : le navigateur devine le `type` MIME à partir
//     du NOM, donc `foto.pdf` arrive avec `type: "application/pdf"`. Nom et
//     type MIME mentent ENSEMBLE, du même mensonge ;
//   ③ un appel DIRECT à la porte du magasin, sans écran — le glisser-déposer
//     et une console font exactement cela.
//
//  CE QUE LE BANC TIENT. Le verdict vient d'UNE autorité (`lib/dokument/
//  nurPdf.js`), il se prend sur les OCTETS (`%PDF-`), et il est consulté aux
//  QUATRE étages où le dépôt peut encore être arrêté. Un refus se NOMME :
//  la phrase est une clef de traduction, présente dans les cinq langues.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { saveFile } from "../../../lib/files.js";
import { lnRepository, LN_KEY } from "../repository.js";
import {
  NUR_PDF_TEXT, PDF_ACCEPT, PDF_MIME, NUR_PDF_GRUENDE,
  istPdfBytes, istPdfDatenUrl, nurPdfDateiPruefen, nurPdfPruefen,
} from "../../../lib/dokument/nurPdf.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const SAKRA = readFileSync(join(HIER, "..", "components", "SakraLnBereich.jsx"), "utf8");
const HOOKS = readFileSync(join(HIER, "..", "hooks.js"), "utf8");
const REPO = readFileSync(join(HIER, "..", "repository.js"), "utf8");
const APP = readFileSync(join(HIER, "..", "..", "ma", "MaPlan.jsx"), "utf8");   // T36 (12.11, M2.u-app1-a) : MaPlan est sorti d'App.jsx vers src/modules/ma/MaPlan.jsx — même texte, lu là où il vit

// ------------------------------------------------------------
//  LES PIÈCES DU BANC. De VRAIS octets : une signature inventée ne
//  prouverait que l'invention.
// ------------------------------------------------------------
const PDF_OCTETS = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a]); // %PDF-1.7
const JPEG_OCTETS = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
const PNG_OCTETS = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Un `File` comme le navigateur le rend. Le `type` est celui que le
 *  navigateur DEVINE sur l'extension : c'est tout l'objet du cas ②. */
const datei = (octets, name, type) => new File([octets], name, { type });

// `globalThis.Buffer` : la convention du voisin
// (lib/dokument/__tests__/geraet-liest-la-data-url-sans-reseau).
const base64 = (octets) => globalThis.Buffer.from(octets).toString("base64");
const datenUrl = (octets, typ) => `data:${typ};base64,${base64(octets)}`;

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ============================================================
//  ⓪ LE SOCLE DU BANC — le mensonge que le correctif doit déjouer existe
//     bien, et il n'est pas une supposition de ma part.
// ============================================================
describe("⓪ le socle : un JPEG renommé `.pdf` se présente AVEC le type MIME d'un PDF", () => {
  it("le navigateur devine le type sur le NOM : nom et MIME mentent ensemble", () => {
    const menteur = datei(JPEG_OCTETS, "Leistungsnachweis.pdf", PDF_MIME);
    expect(menteur.name.endsWith(".pdf"), "le nom dit PDF").toBe(true);
    expect(menteur.type, "le type MIME dit PDF").toBe(PDF_MIME);
  });

  it("… et ses OCTETS, eux, ne mentent pas", () => {
    expect(istPdfBytes(JPEG_OCTETS)).toBe(false);
    expect(istPdfBytes(PNG_OCTETS)).toBe(false);
    expect(istPdfBytes(PDF_OCTETS)).toBe(true);
  });
});

// ============================================================
//  ① L'AUTORITÉ — une seule, et elle juge sur les octets.
// ============================================================
describe("① `nurPdf` — le verdict se prend sur les octets", () => {
  it("un vrai PDF passe", async () => {
    expect(await nurPdfDateiPruefen(datei(PDF_OCTETS, "LN_Kaiserslautern.pdf", PDF_MIME)))
      .toEqual({ ok: true });
  });

  it("un JPEG choisi comme tel est refusé, motif « signatur »", async () => {
    expect(await nurPdfDateiPruefen(datei(JPEG_OCTETS, "foto.jpg", "image/jpeg")))
      .toEqual({ ok: false, grund: NUR_PDF_GRUENDE.SIGNATUR });
  });

  it("LE CAS QUI COMPTE : un JPEG RENOMMÉ `.pdf`, type MIME compris, est refusé", async () => {
    expect(await nurPdfDateiPruefen(datei(JPEG_OCTETS, "Leistungsnachweis.pdf", PDF_MIME)))
      .toEqual({ ok: false, grund: NUR_PDF_GRUENDE.SIGNATUR });
  });

  it("un fichier dont aucun octet ne se lit est refusé, et le motif le DIT", async () => {
    // Ni `arrayBuffer`, ni `FileReader` : on ne sait pas ce que c'est, donc on
    // ne l'appelle pas Nachweis (en-tête de `nurPdf.js`, ②).
    const illisible = { name: "kaputt.pdf", type: PDF_MIME, slice: () => ({}) };
    expect(await nurPdfDateiPruefen(illisible))
      .toEqual({ ok: false, grund: NUR_PDF_GRUENDE.NICHT_LESBAR });
  });

  it("le refus porte sa phrase, le nom du fichier À CÔTÉ (jamais dedans)", async () => {
    const f = datei(PNG_OCTETS, "scan.pdf", PDF_MIME);
    const fehler = await nurPdfPruefen([f]).then(() => null, (e) => e);
    expect(fehler, "le dépôt devait être refusé").toBeTruthy();
    expect(fehler.message, "la phrase est la CLEF, sans donnée dedans").toBe(NUR_PDF_TEXT);
    expect(fehler.datei).toBe("scan.pdf");
    expect(fehler.nurPdf).toBe(true);
  });

  it("un dépôt de plusieurs pièces (Wortlaut 57) part ENTIER ou ne part pas", async () => {
    const liste = [datei(PDF_OCTETS, "a.pdf", PDF_MIME), datei(JPEG_OCTETS, "b.pdf", PDF_MIME)];
    await expect(nurPdfPruefen(liste)).rejects.toThrow(NUR_PDF_TEXT);
    // et trois vrais PDF passent tous les trois
    const gut = [0, 1, 2].map((i) => datei(PDF_OCTETS, `s${i}.pdf`, PDF_MIME));
    expect(await nurPdfPruefen(gut)).toHaveLength(3);
  });

  it("le binaire RANGÉ se juge aussi, sur ses octets", () => {
    expect(istPdfDatenUrl(datenUrl(PDF_OCTETS, PDF_MIME))).toBe(true);
    // Rangé SOUS LE TYPE D'UN PDF, et pourtant ce n'en est pas un.
    expect(istPdfDatenUrl(datenUrl(JPEG_OCTETS, PDF_MIME))).toBe(false);
    expect(istPdfDatenUrl("")).toBe(false);
  });
});

// ============================================================
//  ② L'ÉCRAN DU MODULE — `SakraLnBereich`
// ============================================================
describe("② `SakraLnBereich` — l'écran du Sakra ne propose plus que le PDF", () => {
  it("`accept` vient de l'autorité, et ne nomme plus `image/*`", () => {
    expect(SAKRA, "l'autorité est importée").toContain('from "../../../lib/dokument/nurPdf.js"');
    expect(SAKRA, 'l\'`accept` littéral est remplacé par la constante').toContain("accept={lnFotoPdfAn() ? LN_FOTO_ACCEPT : PDF_ACCEPT}");   // P75 · QCM D9 (14.11.2026, réécriture déclarée) : sous AUS ln:foto_pdf, PDF_ACCEPT seul
    expect(SAKRA, "plus aucune photo proposée au sélecteur").not.toContain('accept="image/*,application/pdf"');
    expect(PDF_ACCEPT).toBe("application/pdf,.pdf");
  });

  it("le format est jugé AVANT que le dépôt parte — pas après", () => {
    const i = SAKRA.indexOf("const dateiWaehlen");
    expect(i, "le choix de fichier existe toujours").toBeGreaterThan(0);
    const bloc = SAKRA.slice(i, SAKRA.indexOf("const hochladen", i));
    const garde = bloc.indexOf("nurPdfPruefen");
    const acte = bloc.indexOf("await einreichen(");
    expect(garde, "l'écran consulte l'autorité").toBeGreaterThan(-1);
    expect(acte, "l'acte est toujours là").toBeGreaterThan(-1);
    expect(garde, "la garde passe AVANT l'acte").toBeLessThan(acte);
  });

  it("le refus se NOMME à l'écran, traduit, avec le nom du fichier à côté", () => {
    const i = SAKRA.indexOf("const dateiWaehlen");
    const bloc = SAKRA.slice(i, SAKRA.indexOf("const hochladen", i));
    expect(bloc, "le message passe par `tt` — sinon quatre langues sur cinq lisent l'allemand")
      .toMatch(/tt\(\s*err\.message\s*\)/);
    expect(bloc, "le nom du fichier se dit À CÔTÉ de la phrase").toContain("err.datei");
  });

  it("le texte d'aide ne promet plus une photo", () => {
    expect(SAKRA, "« Lade ein Foto oder PDF hoch » promettait ce qui est refusé")
      .not.toContain("Lade ein Foto oder PDF hoch");
  });
});

// ============================================================
//  ③ LE HOOK QUI RANGE — `useSakraLn.einreichen`
//     L'étage que TOUT écran du module traverse, quel que soit son `accept`.
// ============================================================
describe("③ `hooks.js` — rien n'est rangé au magasin avant le verdict", () => {
  it("l'autorité est consultée AVANT `prepFile`/`saveFile`", () => {
    const i = HOOKS.indexOf("const einreichen = async (eintrag, file");
    expect(i, "la porte du hook existe toujours").toBeGreaterThan(0);
    const bloc = HOOKS.slice(i, HOOKS.indexOf("const entfernen = async", i));
    const garde = bloc.indexOf("nurPdfPruefen");
    const prep = bloc.indexOf("prepFile(");
    const save = bloc.indexOf("saveFile(");
    expect(garde, "le hook consulte l'autorité").toBeGreaterThan(-1);
    expect(garde, "avant de préparer les octets").toBeLessThan(prep);
    expect(garde, "avant d'écrire au magasin").toBeLessThan(save);
  });
});

// ============================================================
//  ④ LA PORTE DU MAGASIN — `lnRepository.einreichen`, JOUÉE POUR DE VRAI.
//     C'est le seul étage qu'un appel direct ne contourne pas : il ne
//     demande rien à l'appelant, il relit ce qui est rangé.
// ============================================================
describe("④ `lnRepository.einreichen` — la porte relit les octets rangés", () => {
  const KEY = "2027-02-15|0|1";

  it("le socle : un vrai PDF rangé est accepté, et le rec s'écrit", async () => {
    await saveFile("f-gut", { name: "LN.pdf", type: PDF_MIME, data: datenUrl(PDF_OCTETS, PDF_MIME) });
    await lnRepository.einreichen({
      key: KEY, fileId: "f-gut", fname: "LN.pdf", wer: "Sverre Morgental",
      dateien: [{ fileId: "f-gut", fname: "LN.pdf" }],
    });
    const ln = await sGet(LN_KEY, {});
    expect(ln[KEY] && ln[KEY].st, "le dépôt d'un PDF passe").toBe("hochgeladen");
  });

  it("UN JPEG RANGÉ SOUS UN NOM `.pdf` EST REFUSÉ PAR LA PORTE, et nommé", async () => {
    await saveFile("f-luege", { name: "LN.pdf", type: PDF_MIME, data: datenUrl(JPEG_OCTETS, PDF_MIME) });
    const fehler = await lnRepository.einreichen({
      key: KEY, fileId: "f-luege", fname: "LN.pdf", wer: "Sverre Morgental",
      dateien: [{ fileId: "f-luege", fname: "LN.pdf" }],
    }).then(() => null, (e) => e);
    expect(fehler, "l'appel direct devait être refusé").toBeTruthy();
    expect(fehler.message).toBe(NUR_PDF_TEXT);
    expect(fehler.nurPdf).toBe(true);
  });

  it("… et le refus N'ÉCRASE RIEN : aucun rec n'est écrit", async () => {
    await saveFile("f-luege2", { name: "x.pdf", type: PDF_MIME, data: datenUrl(PNG_OCTETS, PDF_MIME) });
    await lnRepository.einreichen({
      key: KEY, fileId: "f-luege2", fname: "x.pdf", wer: "Sverre Morgental",
      dateien: [{ fileId: "f-luege2", fname: "x.pdf" }],
    }).catch(() => {});
    const ln = await sGet(LN_KEY, {});
    expect(ln[KEY], "un format refusé ne laisse pas de Nachweis derrière lui").toBeUndefined();
  });

  it("un fileId INTROUVABLE ne reçoit pas ce refus-là : on n'accuse pas sans avoir lu", async () => {
    // L'absence de fichier est un autre défaut, que la porte traite déjà pour
    // son compte. 64 bancs du dépôt déposent un `fileId` sans binaire :
    // leur refuser le format serait accuser à tort (mémoire du 15.10).
    await expect(lnRepository.einreichen({
      key: KEY, fileId: "f-nie-gespeichert", fname: "LN.pdf", wer: "Sverre Morgental",
    })).resolves.toBeTruthy();
  });

  it("la porte lit le magasin elle-même — elle ne croit aucun champ de l'appelant", () => {
    const i = REPO.indexOf("async einreichen({ key, fileId");
    expect(i).toBeGreaterThan(0);
    const bloc = REPO.slice(i, REPO.indexOf("const rec = {", i));
    expect(bloc, "le verdict vient de l'autorité, pas d'une règle recopiée")
      .toContain("nurPdfAblagePruefen");
  });
});

// ============================================================
//  ⑤ LE SECOND CHEMIN DU SAKRA — la vue Sakra du plan (`MaPlan.upLn`).
//     Elle n'utilise NI le hook NI le repository : elle écrit `state:ln`
//     directement. Un correctif qui l'oublie laisse la porte grande ouverte.
// ============================================================
describe("⑤ `MaPlan.upLn` (legacy) — le second chemin du Sakra est fermé aussi", () => {
  const bloc = () => {
    const i = APP.indexOf("const upLn=async(ev)=>{");
    expect(i, "le dépôt de la vue Sakra existe toujours").toBeGreaterThan(0);
    const j = APP.indexOf("setLnForm(null);};", i);
    expect(j).toBeGreaterThan(i);
    return APP.slice(i, j);
  };

  it("l'autorité y est importée", () => {
    expect(APP).toMatch(/import \{[^}]*nurPdfPruefen[^}]*\} from "\.\.\/\.\.\/lib\/dokument\/nurPdf\.js";/);   // T36 : depuis src/modules/ma, la même autorité est à ../../lib
  });

  it("le format est jugé AVANT `prepFile`/`saveFile`", () => {
    const t = bloc();
    const garde = t.indexOf("nurPdfPruefen");
    expect(garde, "la vue Sakra consulte l'autorité").toBeGreaterThan(-1);
    expect(garde, "avant de préparer les octets").toBeLessThan(t.indexOf("prepFile("));
    expect(garde, "avant d'écrire au magasin").toBeLessThan(t.indexOf("saveFile("));
  });

  // RÉÉCRITURE DÉCLARÉE · 14.11.2026, P3 P75 D9 (M3.ma-b, part C-MA-b de l'item de M3.lnp3).
  // CE QUI CHANGE, ET POURQUOI. Le sélecteur n'est plus écrit en dur : sous l'interrupteur `ln:foto_pdf`
  // (AUS par défaut) il reste `PDF_ACCEPT`, et sous AN il devient `LN_FOTO_ACCEPT` (lib/lnPapier.js), qui
  // ajoute JPG et PNG parce que la photo est convertie en PDF avant d'être jugée.
  // CE QUI NE CHANGE PAS, et que ce test garde : `image/*` n'entre JAMAIS dans le sélecteur du Sakra, et
  // sous AUS l'écran est exactement celui d'aujourd'hui. L'autorité sur les octets (test précédent) juge
  // toujours AVANT prepFile et saveFile : la porte reste fermée, elle accepte seulement un format de plus.
  it("son `input` ne propose que le PDF sous AUS, et jamais `image/*`", () => {
    const i = APP.indexOf("<input ref={lnFileRef} type=\"file\"");
    expect(i, "l'input du dépôt LN de la vue Sakra existe toujours").toBeGreaterThan(0);
    const ligne = APP.slice(i, APP.indexOf("/>", i));
    expect(ligne, "plus d'`image/*` dans le sélecteur du Sakra").not.toContain("image/*");
    expect(ligne, "AUS = l'écran d'aujourd'hui").toContain("PDF_ACCEPT");
    expect(ligne, "AN = le format de plus, derrière l'interrupteur").toContain("lnFotoPdfAn() ? LN_FOTO_ACCEPT : PDF_ACCEPT");
  });

  it("son refus se dit, traduit", () => {
    expect(bloc(), "le message passe par `tt`").toMatch(/tt\(\s*err\.message\s*\)/);
  });
});

