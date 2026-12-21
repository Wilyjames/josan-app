// ============================================================
//  S-CHANTIER ln-11 (12.11.2026, M1.ba-13) — la propagation d'un LN aux Baustellenboxen sœurs
//  (hooks.js gleicheBaustellenLnRec) passe par UNE porte groupée : lnManagementRepository.lnHochladenMehrere.
//  Ce banc MESURE la porte dans le monde de démonstration (un sGet/sSet = un accès à MEM["state:ln"]) et
//  vérifie qu'elle rend, clé par clé, le MÊME rec que la porte d'une box (lnHochladen), traces comprises.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { lnRepository } from "../../modules/ln/repository.js";
import { lnManagementRepository as M } from "../../modules/ln/managementRepository.js";

const TAG = "19.10-25.10.26";
const K = (bi) => `${TAG}|${bi}|0`;
const eintrag = (bi) => ({ key: K(bi), fileId: "f-ln", fname: "LN.pdf", akteur: "Erfundene LNB", baustelle: "Erfundenstadt",
  von: "2026-10-19", bis: "2026-10-23", tage: [0, 1, 2, 3, 4] });
const zaehler = (key) => {
  let wert = MEM[key]; const z = { lesen: 0, schreiben: 0 };
  Object.defineProperty(MEM, key, { configurable: true, enumerable: true, get() { z.lesen += 1; return wert; }, set(v) { z.schreiben += 1; wert = v; } });
  return z;
};
const ohneTs = (rec) => JSON.parse(JSON.stringify(rec, (k, v) => (k === "ts" ? undefined : v)));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Erfundener Admin", rolle: "Administrator" });
});

describe("ln-11 · lnHochladenMehrere : une lecture et une écriture de state:ln pour toutes les boxes", () => {
  it("25 boxes sœurs → 1 écriture de state:ln et 1 lecture (le coût d'un sGet+sSet nu), 25 recs, 25 traces ln_hochgeladen", async () => {
    await lnRepository.einreichen({ key: `${TAG}|99|0`, fileId: "f0", fname: "autre.pdf", wer: "Erfundene Person" });   // l'état n'est pas vide
    const vorTraces = (await verlaufListe()).filter((e) => e.aktion === "ln_hochgeladen").length;
    const z = zaehler("state:ln");
    const r = await M.lnHochladenMehrere(Array.from({ length: 25 }, (_, bi) => eintrag(bi)));
    const messung = { ...z };
    // La base : UNE lecture et UNE écriture nues (sGet puis sSet) touchent MEM["state:ln"] 2 fois en lecture
    // (sSet relit la clé, storage.js) et 1 fois en écriture. La porte groupée ne doit pas coûter plus.
    const vorBasis = { ...z }; await sSet("state:ln", { ...(await sGet("state:ln", {})) }); const basis = { lesen: z.lesen - vorBasis.lesen, schreiben: z.schreiben - vorBasis.schreiben };
    expect(basis).toEqual({ lesen: 2, schreiben: 1 });
    expect(messung.schreiben).toBe(basis.schreiben);
    expect(messung.lesen).toBeLessThanOrEqual(basis.lesen);
    expect(r.geschrieben).toHaveLength(25);
    expect(r.uebersprungen).toEqual([]);
    const ln = await lnRepository.list();
    expect(Object.keys(ln).filter((k) => ln[k].fileId === "f-ln")).toHaveLength(25);
    expect(ln[`${TAG}|99|0`].fileId, "l'existant n'est pas perdu").toBe("f0");
    const nachTraces = (await verlaufListe()).filter((e) => e.aktion === "ln_hochgeladen").length;
    expect(nachTraces - vorTraces).toBe(25);
  });

  it("même règle que lnHochladen : rec identique (hors horodatage) à celui d'un dépôt box par box", async () => {
    await lnRepository.einreichen({ key: K(1), fileId: "f-alt", fname: "alt.pdf", wer: "Erfundene Person" });   // une box porte déjà un Nachweis : ersetzt + corbeille
    await M.lnHochladen(eintrag(0)); await M.lnHochladen(eintrag(1));
    const einzeln = await lnRepository.list();
    for (const k of Object.keys(MEM)) delete MEM[k];
    await lnRepository.einreichen({ key: K(1), fileId: "f-alt", fname: "alt.pdf", wer: "Erfundene Person" });
    await M.lnHochladenMehrere([eintrag(0), eintrag(1)]);
    const gruppe = await lnRepository.list();
    expect(ohneTs(gruppe[K(0)])).toEqual(ohneTs(einzeln[K(0)]));
    expect(ohneTs(gruppe[K(1)])).toEqual(ohneTs(einzeln[K(1)]));
    expect(gruppe[K(1)].dateiPapierkorb && gruppe[K(1)].dateiPapierkorb.fileId).toBe("f-alt");
  });

  // La règle du rec est RECOPIÉE de lnHochladen (managementRepository.js, fin de fichier : le fichier est cité par
  // numéro de ligne). Cette matrice tient les deux copies ensemble : même départ, même dépôt, même rec (hors ts).
  const FAELLE = {
    "neuf": async () => {},
    "remplace un Nachweis : ersetzt + billet de corbeille": async (k) => { await lnRepository.einreichen({ key: k, fileId: "f-alt", fname: "alt.pdf", wer: "Erfundene Person" }); },
    "garde le compte des refus (S-085)": async (k) => { await lnRepository.einreichen({ key: k, fileId: "f-alt", fname: "alt.pdf", wer: "Erfundene Person" }); const l = await lnRepository.list(); await M.ablehnen({ key: k, rec: l[k], grundId: "unleserlich", akteur: "Erfundene LNB" }); },
    "billet déjà posé : il ne se réécrit pas": async (k) => { await M.lnHochladen({ ...eintrag(0), key: k, fileId: "f-a" }); await M.lnHochladen({ ...eintrag(0), key: k, fileId: "f-b" }); },
    "même fichier déjà posé : rien": async (k) => { await M.lnHochladen({ ...eintrag(0), key: k }); },
    "même clé d'envoi : rien": async (k) => { await M.lnHochladen({ ...eintrag(0), key: k, fileId: null, clientRequestId: "ruf-1" }); },
  };
  for (const [name, vorbereiten] of Object.entries(FAELLE)) {
    it(`même rec que lnHochladen — ${name}`, async () => {
      const dep = { ...eintrag(0), ...(name.startsWith("même clé") ? { fileId: null, clientRequestId: "ruf-1" } : {}) };
      await vorbereiten(K(0)); await M.lnHochladen(dep);
      const einzeln = (await lnRepository.list())[K(0)];
      for (const k of Object.keys(MEM)) delete MEM[k];
      await vorbereiten(K(0)); await M.lnHochladenMehrere([dep]);
      const gruppe = (await lnRepository.list())[K(0)];
      expect(ohneTs(gruppe)).toEqual(ohneTs(einzeln));
    });
  }
  it("LN geprüft + ersetzenBestaetigt : les deux portes remplacent de la même façon", async () => {
    const vorb = async () => { await lnRepository.einreichen({ key: K(0), fileId: "f-ok", fname: "ok.pdf", wer: "Erfundene Person" }); const l = await lnRepository.list(); await M.akzeptieren({ key: K(0), rec: l[K(0)], akteur: "Erfundene LNB" }); };
    await vorb(); await M.lnHochladen({ ...eintrag(0), ersetzenBestaetigt: true }); const einzeln = (await lnRepository.list())[K(0)];
    for (const k of Object.keys(MEM)) delete MEM[k];
    await vorb(); await M.lnHochladenMehrere([{ ...eintrag(0), ersetzenBestaetigt: true }]); const gruppe = (await lnRepository.list())[K(0)];
    expect(ohneTs(gruppe)).toEqual(ohneTs(einzeln));
    expect(gruppe.fileId).toBe("f-ln");
  });

  it("une box au LN déjà geprüft n'est pas écrasée : elle est sautée et nommée, les autres passent (REV-LN 1111 · P092-3)", async () => {
    await lnRepository.einreichen({ key: K(1), fileId: "f-ok", fname: "ok.pdf", wer: "Erfundene Person" });
    const vor = await lnRepository.list();
    await M.akzeptieren({ key: K(1), rec: vor[K(1)], akteur: "Erfundene LNB" });
    const r = await M.lnHochladenMehrere([eintrag(0), eintrag(1), eintrag(2)]);
    expect(r.geschrieben.map((g) => g.key)).toEqual([K(0), K(2)]);
    expect(r.uebersprungen.map((u) => u.key)).toEqual([K(1)]);
    expect((await lnRepository.list())[K(1)].fileId).toBe("f-ok");
  });

  it("rejouer la même propagation n'écrit rien de plus (même fichier déjà posé)", async () => {
    await M.lnHochladenMehrere([eintrag(0), eintrag(1)]);
    const z = zaehler("state:ln");
    const r = await M.lnHochladenMehrere([eintrag(0), eintrag(1)]);
    expect(r.geschrieben).toEqual([]);
    expect(z.schreiben).toBe(0);
  });
});
