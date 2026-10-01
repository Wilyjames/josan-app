// ============================================================
//  K1 · 01.10.2026 — LE SEMIS : À BLANC D'ABORD, REJOUABLE, ET QUI COMPTE.
//  (Concept Datencenter, clause 267, version 3, §12 « Le semis ».)
//
//  CE QUE LE CONCEPT EXIGE : « Il se lance d'abord à blanc (--dry), écrit en
//  ajout pur […]. Le rejouer ne crée ni document ni version ; il compte,
//  source par source, les pièces lues, inscrites et laissées à vérifier. Un
//  échec partiel ne s'annonce pas comme une production intacte : on compte ce
//  qui a été écrit. »
//
//  Les trois pièges que ce banc tend, et qui ont déjà coûté cher à la maison :
//   · LE PASSAGE À BLANC QUI ÉCRIT (l'import Excel du 16.09 avait perdu son
//     `--dry`) : après un passage à blanc, les deux magasins du registre
//     doivent être EXACTEMENT comme avant.
//   · LE REJEU QUI DUPLIQUE (« rejouer écrase et duplique », 24.09) : le
//     second passage ne crée ni fiche, ni version, ni Zeiger.
//   · LE RAPPORT QUI MENT (« un PASS qui commente le désastre ») : une source
//     illisible interdit `vollstaendig`, et les pièces douteuses sont NOMMÉES
//     avec leur motif au lieu d'être inscrites comme si de rien n'était.
//
//  DONNÉES INVENTÉES : le monde de K0 (« Beispielstrecke Nord », « ... Muster »).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { registerSaen, saatZeile, ZU_PRUEFEN_GRUND } from "../registerSaat.js";
import { registerRepository, REGISTER_KEY, REGISTER_ZEIGER_KEY } from "../registerRepository.js";
import { weeks, quellen, K0, K1 as KASTEN1 } from "../../../lib/dokument/__tests__/_k0-welt.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";

const JETZT = "2026-10-01T05:00:00.000Z";
const VON = "Semis K1";

/** Le monde de K0, posé dans les VRAIS magasins que la porte du centre lit. */
async function weltLegen() {
  await sSet("state:ln", quellen.lnState);
  await sSet("state:fuelreq", quellen.fuelreq);
  await sSet("state:verwaltung", { maDokumente: quellen.verwaltung.maDokumente, dokumentTypen: [] });
  await sSet("state:antraege", []);
  await sSet("state:qualis", []);
  await sSet("state:lohn", []);
  await sSet("state:baustellenfotos", {});
  await sSet("state:rechnungzuordnung", {});
  await sSet("state:anschlaege", { items: [] });
  await sSet("state:koordination", { berichte: [] });
  await sSet("state:lohnexporte", []);
  await sSet("state:dateien_archiv", quellen.archivierte);
  await sSet("state:dokumentationen", []);
  await sSet("state:dokumente", quellen.ausgangsdokumente);
  await sSet("app:stammdaten", { mitarbeiter: quellen.mitarbeiter });
}

afterEach(() => { vi.restoreAllMocks(); });

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  await weltLegen();
});

describe("K1 · le semis à blanc ne touche à rien", () => {
  it("après un passage à blanc, les deux magasins sont EXACTEMENT comme avant", async () => {
    const avantFichen = await sGet(REGISTER_KEY, null);
    const avantZeiger = await sGet(REGISTER_ZEIGER_KEY, null);
    const b = await registerSaen({ weeks, von: VON, jetzt: JETZT });
    expect(b.trocken).toBe(true);
    expect(b.geschrieben).toBe(false);
    expect(await sGet(REGISTER_KEY, null)).toEqual(avantFichen);
    expect(await sGet(REGISTER_ZEIGER_KEY, null)).toEqual(avantZeiger);
    expect(await registerRepository.liste()).toEqual([]);
    // Et il a bel et bien COMPTÉ ce qu'il ferait.
    expect(b.dokumente.gelesen).toBeGreaterThan(0);
    expect(b.dokumente.neu).toBe(b.dokumente.gelesen - b.dokumente.ergaenzt - b.dokumente.unveraendert);
    expect(b.zeiger.neu).toBeGreaterThan(0);
  });

  it("à blanc puis en vrai : le vrai passage fait exactement ce que le blanc annonçait", async () => {
    const blanc = await registerSaen({ weeks, von: VON, jetzt: JETZT });
    const vrai = await registerSaen({ weeks, dry: false, von: VON, jetzt: JETZT });
    expect(vrai.geschrieben).toBe(true);
    expect(vrai.dokumente.gelesen).toBe(blanc.dokumente.gelesen);
    expect(vrai.dokumente.neu).toBe(blanc.dokumente.neu);
    expect(vrai.zeiger.neu).toBe(blanc.zeiger.neu);
    expect((await registerRepository.liste()).length).toBe(blanc.dokumente.neu);
  });
});

describe("K1 · le semis se rejoue sans rien dupliquer", () => {
  it("le second passage ne crée ni fiche, ni version, ni Zeiger", async () => {
    const un = await registerSaen({ weeks, dry: false, von: VON, jetzt: JETZT });
    const fichen = await registerRepository.liste();
    const zeiger = await registerRepository.zeiger();

    const deux = await registerSaen({ weeks, dry: false, von: VON, jetzt: "2026-10-02T05:00:00.000Z" });
    expect(deux.dokumente.neu).toBe(0);
    expect(deux.dokumente.ergaenzt).toBe(0);
    expect(deux.dokumente.unveraendert).toBe(un.dokumente.gelesen);
    expect(deux.zeiger.neu).toBe(0);
    expect(deux.zeiger.ergaenzt).toBe(0);
    expect((await registerRepository.liste()).length).toBe(fichen.length);
    expect((await registerRepository.zeiger()).length).toBe(zeiger.length);
    // Et les fiches n'ont pas bougé d'un champ : un rejeu n'écrase pas.
    expect(await registerRepository.liste()).toEqual(fichen);
  });

  it("un passage à blanc APRÈS le vrai n'annonce plus rien à inscrire", async () => {
    await registerSaen({ weeks, dry: false, von: VON, jetzt: JETZT });
    const blanc = await registerSaen({ weeks, von: VON, jetzt: JETZT });
    expect(blanc.dokumente.neu).toBe(0);
    expect(blanc.dokumente.unveraendert).toBe(blanc.dokumente.gelesen);
    expect(blanc.zeiger.neu).toBe(0);
  });

  it("une source qui s'enrichit entre deux passages AJOUTE, elle n'écrase pas", async () => {
    await registerSaen({ weeks, dry: false, von: VON, jetzt: JETZT });
    const avant = await registerRepository.liste();
    // Un troisième Kasten reçoit le MÊME papier : un Zeiger de plus, pas un
    // document de plus (défaut C1).
    await sSet("state:ln", {
      ...quellen.lnState,
      [`${K0}|3`]: { st: "akzeptiert", quelle: "ln_manager", fileId: "f-ln", fname: "LN KW40.pdf",
        wer: "Sakra Muster", tage: [3], ts: "2026-09-30T10:00:00.000Z" },
    });
    const deux = await registerSaen({ weeks, dry: false, von: VON, jetzt: "2026-10-02T05:00:00.000Z" });
    expect(deux.dokumente.neu).toBe(0);
    expect(deux.dokumente.ergaenzt).toBeGreaterThan(0);
    expect((await registerRepository.liste()).length).toBe(avant.length);
    const fiche = await registerRepository.fuerWurzel("dr:datei:f-ln");
    expect(fiche.herkunft.quelleIds.length).toBe(3);
    expect(fiche.erstelltAm, "la première inscription a gardé sa date").toBe(JETZT);
  });
});

describe("K1 · le rapport ne ment pas", () => {
  it("une source illisible interdit « vollstaendig » et se NOMME", async () => {
    // La Personalakte refuse (RLS) : le centre s'ouvre quand même, mais le
    // semis ne peut plus prétendre avoir tout lu.
    vi.spyOn(verwaltungRepository, "uebersicht").mockRejectedValue(new Error("RLS"));
    const b = await registerSaen({ weeks, von: VON, jetzt: JETZT });
    expect(b.quellen.fehlende).toContain("state:verwaltung");
    expect(b.vollstaendig).toBe(false);
    expect(saatZeile(b)).toMatch(/sources illisibles : state:verwaltung/);
    // Et le semis a tout de même compté ce qu'il voyait : une source perdue ne
    // vide pas le centre.
    expect(b.dokumente.gelesen).toBeGreaterThan(0);
  });

  it("toutes les sources lisibles et rien de refusé : alors seulement « vollstaendig »", async () => {
    const b = await registerSaen({ weeks, dry: false, von: VON, jetzt: JETZT });
    expect(b.quellen.fehlende).toEqual([]);
    expect(b.dokumente.abgelehnt).toEqual([]);
    expect(b.zeiger.abgelehnt).toEqual([]);
    expect(b.vollstaendig).toBe(true);
    expect(saatZeile(b)).toMatch(/toutes les sources ont répondu/);
  });

  it("les pièces douteuses sont nommées avec leur motif, pas inscrites en silence", async () => {
    const b = await registerSaen({ weeks, von: VON, jetzt: JETZT });
    expect(b.zuPruefen.length).toBeGreaterThan(0);
    // La pièce du Kasten supprimé : sa source a disparu, elle n'est PAS
    // reliée par sa position, et le semis le dit.
    const verloren = b.zuPruefen.find((p) => p.gruende.some((g) => g.code === "quelle_verloren"));
    expect(verloren).toBeTruthy();
    expect(verloren.gruende.some((g) => g.code === "ohne_zeiger")).toBe(true);
    for (const p of b.zuPruefen) for (const g of p.gruende) {
      expect(ZU_PRUEFEN_GRUND[g.code], g.code).toBeTruthy();
      expect(g.text).toBe(ZU_PRUEFEN_GRUND[g.code]);
    }
  });

  it("le compte par source nomme chaque magasin, et la somme tombe juste", async () => {
    const b = await registerSaen({ weeks, von: VON, jetzt: JETZT });
    expect(Object.keys(b.jeQuelle).sort()).toContain("ln");
    const somme = Object.values(b.jeQuelle).reduce((n, x) => n + x.gelesen, 0);
    expect(somme).toBe(b.dokumente.gelesen);
    const neufs = Object.values(b.jeQuelle).reduce((n, x) => n + x.neu, 0);
    expect(neufs).toBe(b.dokumente.neu);
    // DEUX documents sous la source « ln » : le papier vivant (deux fiches
    // d'un même fichier, réunies en UN document) et la pièce du Kasten
    // supprimé, dont la source a disparu et qui ne se réunit à rien.
    expect(b.jeQuelle.ln.gelesen).toBe(2);
    expect(b.jeQuelle.ln.neu).toBe(2);
  });

  it("une ligne de rapport dit ce qui a été fait, pas seulement ce qui a réussi", async () => {
    const b = await registerSaen({ weeks, dry: false, von: VON, jetzt: JETZT });
    const ligne = saatZeile(b);
    expect(ligne).toMatch(/^SEMIS ÉCRIT/);
    expect(ligne).toMatch(/documents \d+ lus/);
    expect(ligne).toMatch(/Zeiger \d+ lus/);
    expect(ligne).toMatch(/à vérifier \d+/);
    expect(ligne).toMatch(/refusés 0/);
    expect(saatZeile(null)).toBe("");
  });

  it("aucun magasin source n'est touché par le semis : le registre ne détruit aucun original", async () => {
    const avant = {};
    for (const k of ["state:ln", "state:fuelreq", "state:dokumente", "state:dateien_archiv", "state:verwaltung"]) {
      avant[k] = await sGet(k, null);
    }
    await registerSaen({ weeks, dry: false, von: VON, jetzt: JETZT });
    for (const k of Object.keys(avant)) {
      expect(await sGet(k, null), `${k} a été touché`).toEqual(avant[k]);
    }
  });

  it("le semis prend aussi les pièces à la corbeille : la corbeille est un AFFICHAGE, pas une suppression", async () => {
    const ln = `ln:${KASTEN1}|0`;
    await sSet("state:datencenter", { dokumente: { [ln]: { papierkorb: true } } });
    const b = await registerSaen({ weeks, dry: false, von: VON, jetzt: JETZT });
    expect(b.dokumente.gelesen).toBeGreaterThan(0);
    const fiche = await registerRepository.fuerWurzel(ln);
    expect(fiche, "une pièce à la corbeille a disparu du registre").toBeTruthy();
    expect(fiche.wurzel).toBe("dr:datei:f-ln");
  });
});
