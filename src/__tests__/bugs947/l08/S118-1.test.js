// ============================================================
//  BUGS-947 · L08 — S118-1, S115-5, S115-6, S115-7
//
//  LA PIECE QUI PART, ET CE QU'ON EN SAIT.
//
//  S118-1 : `senden` archivait la piece sous son numero (decision ⑮) ; quand
//  le registre tombait, la chute n'etait qu'un `console.warn`. L'envoi
//  continuait, rendait `archiv: null`, et l'ecran disait « gesendet » comme
//  pour un envoi complet. Le destinataire ouvrait une piece rattachable a
//  rien, et personne ne l'apprenait (n°158 : une ecriture sans temoin est une
//  faute ; K0 : la source qui n'a pas pu lire se NOMME).
//
//  S115-7 : « Erstellen » reassemblait le livre au clic, au lieu de remettre
//  celui qui venait d'etre LU a l'ecran (Wortlaut 191 : rien ne part sans
//  avoir ete lu). Entre la lecture et le clic, les donnees peuvent bouger :
//  la piece qui partait n'etait alors pas celle qui avait ete approuvee.
//
//  S115-5 : seul l'envoi rafraichissait la liste d'archive ; le
//  telechargement archive aussi, et la liste restait vieille.
//  S115-6 : le Fokus survivait au changement d'Abteilung.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { dokumentationRepository } from "../../../modules/dokumentation/repository.js";
import { periodeSpanne } from "../../../modules/dokumentation/logic.js";
import { setDemo, MEM } from "../../../lib/storage.js";

const SCHIRM = readFileSync("src/modules/dokumentation/components/DokumentationBereich.jsx", "utf8");

const spanne = () => periodeSpanne({ art: "tag", datum: "2026-10-01" });
const stueck = (titel) => ({ titel, dateiname: "Josan_Test.pdf", bloecke: [], kopf: {} });

describe("S118-1 — l'envoi dont le registre est tombe le DIT", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("rend archivFehler quand archivieren chute, et l'envoi a bien eu lieu", async () => {
    // Une chute REELLE du registre, pas un bouchon : l'empreinte du contenu
    // passe par JSON.stringify (archiv.js, inhaltsEmpreinte), et une piece
    // qui se referme sur elle-meme la fait tomber. Le mecanisme importe peu —
    // ce qui est mesure, c'est ce que `senden` fait de la chute.
    const dok = stueck("Dokumentation Einsatzleitung");
    dok.selbst = dok;
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const res = await dokumentationRepository.senden({
        abteilungId: "einsatzleitung", spanne: spanne(), an: "chefin",
        datei: { name: "a.pdf", type: "application/pdf", data: "data:application/pdf;base64,AA==" },
        dok, akteur: "Tester", drole: "master", schreibRechte: null, variante: "",
      });
      // L'envoi n'est PAS bloque : la piece est partie...
      expect(res.dateiId).toBeTruthy();
      expect(res.an.an).toBe("dispo:chefin");
      expect(res.archiv).toBe(null);
      // ...mais la chute VOYAGE avec le resultat (c'est la correction S118-1).
      expect(typeof res.archivFehler).toBe("string");
      expect(res.archivFehler.length).toBeGreaterThan(0);
    } finally { warn.mockRestore(); }
  });

  it("ne porte PAS archivFehler quand le registre a pris la piece", async () => {
    const res = await dokumentationRepository.senden({
      abteilungId: "einsatzleitung", spanne: spanne(), an: "chefin",
      datei: { name: "a.pdf", type: "application/pdf", data: "data:application/pdf;base64,AA==" },
      dok: stueck("Dokumentation Einsatzleitung"),
      akteur: "Tester", drole: "master", schreibRechte: null, variante: "",
    });
    expect(res.archiv).toBeTruthy();
    expect(res.archiv.nummer).toBeTruthy();
    expect("archivFehler" in res).toBe(false);
  });

  it("l'ecran dit la chute au lieu de la taire derriere « gesendet »", () => {
    // La ligne de succes existe toujours, et la chute est dite juste apres.
    expect(SCHIRM).toContain("gesendet`)");
    expect(SCHIRM).toContain("if (res.archivFehler) sagen(res.archivFehler");
    expect(SCHIRM).toContain("if (r.archivFehler) sagen(r.archivFehler");
  });
});

describe("S115-7 — « Erstellen » remet la piece qui a ete LUE", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

  it("erstellen rend le document prepare, sans le reassembler", async () => {
    const vor = await dokumentationRepository.zusammenstellen({
      abteilungId: "einsatzleitung", art: "tag", datum: "2026-10-01", drole: "master", akteur: "Tester",
    });
    // Ce que l'ecran a montre : on y pose une marque qui n'existe nulle part
    // ailleurs. Si `erstellen` reassemble, la marque disparait.
    vor.dok = { ...vor.dok, bugs947Marke: "gelesen" };
    const r = await dokumentationRepository.erstellen({
      abteilungId: "einsatzleitung", art: "tag", datum: "2026-10-01", drole: "master", akteur: "Tester",
      vorbereitet: vor,
    });
    expect(r.dok.bugs947Marke).toBe("gelesen");
    // ... et c'est CETTE piece qui est entree au registre.
    expect(r.archiv).toBeTruthy();
    expect(r.archivFehler).toBeUndefined();
  });

  it("erstellen ne mute pas l'objet de l'appelant (il est dans l'etat React)", async () => {
    const vor = await dokumentationRepository.zusammenstellen({
      abteilungId: "einsatzleitung", art: "tag", datum: "2026-10-01", drole: "master", akteur: "Tester",
    });
    const dokVorher = vor.dok;
    const r = await dokumentationRepository.erstellen({
      abteilungId: "einsatzleitung", art: "tag", datum: "2026-10-01", drole: "master", akteur: "Tester",
      vorbereitet: vor,
    });
    expect(vor.dok).toBe(dokVorher);        // l'apercu garde ce qu'il montrait
    expect(r.dok).not.toBe(dokVorher);      // le resultat porte le numero
    expect(vor.archiv).toBeUndefined();
  });

  it("sans vorbereitet, erstellen assemble comme avant", async () => {
    const r = await dokumentationRepository.erstellen({
      abteilungId: "einsatzleitung", art: "tag", datum: "2026-10-01", drole: "master", akteur: "Tester",
    });
    expect(r.dok).toBeTruthy();
    expect(r.abteilung.id).toBe("einsatzleitung");
  });

  it("l'ecran garde le resultat entier et le repasse a erstellen", () => {
    expect(SCHIRM).toContain("ergebnis: r,");
    expect(SCHIRM).toContain("erstellen({ ...gemeinsam(), vorbereitet: vorschau.ergebnis })");
    // Deux chemins le font : le telechargement et l'envoi.
    expect(SCHIRM.split("vorbereitet: vorschau.ergebnis").length - 1).toBe(2);
  });
});

describe("S115-5 / S115-6 — l'ecran suit ce qu'il vient de faire", () => {
  it("les deux telechargements rafraichissent l'archive (S115-5)", () => {
    // Avant : seul `senden` appelait ladeArchiv(). Trois chemins archivent.
    expect(SCHIRM.split(/ladeArchiv\(\);/).length - 1).toBeGreaterThanOrEqual(3);
    const pdf = SCHIRM.slice(SCHIRM.indexOf("const herunterladen"), SCHIRM.indexOf("const fuerAuftraggeber"));
    expect(pdf).toContain("ladeArchiv();");
    const kunde = SCHIRM.slice(SCHIRM.indexOf("const fuerAuftraggeber"), SCHIRM.indexOf("const senden"));
    expect(kunde).toContain("ladeArchiv();");
  });

  it("changer d'Abteilung oublie le Fokus de la precedente (S115-6)", () => {
    const i = SCHIRM.indexOf("value={abteilungId}");
    expect(i).toBeGreaterThan(0);
    const wahl = koerperAb(SCHIRM, SCHIRM.indexOf("onChange", i));
    expect(wahl).toContain('setFokus("")');
  });
});
