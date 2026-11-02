// ============================================================
//  R02 · BATTERIE V10 JOUEE EN MACHINE — 03.09.2026
//  AXES A5 (les bords), A6 (la repetition), A7 (la panne), A12 (le temps).
//
//  Le dossier (R02.md §III) demande :
//    A5  — « Zeitraum vide, chevauchant, a cheval sur le mois ; LN sans
//           aucune Schicht ; upload de zero fichier ; PDF d un mois vide. »
//    A6  — « double upload du meme fichier, double clic sur bearbeitet,
//           F5 en plein controle. »
//    A7  — « upload coupe a moitie (le LN reste inexistant, entree 110) ;
//           401 pendant le controle ; retour sans doublon. »
//    A12 — « le Zeitraum vient du Sakra (entree 61) ; les bords de mois ;
//           un LN depose apres la cloture du mois (frontiere R5). »
//
//  Tout se joue par les portes reelles sur le magasin en memoire.
// ============================================================
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import { lnRepository, LN_KEY } from "../repository.js";
import { lnManagementRepository } from "../managementRepository.js";
import { deckenderLn, lnEintraege, lnKey } from "../logic.js";
import { lnManagementListe } from "../management.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo(); // la cloche de demo vit hors du magasin : on la vide aussi
});
afterEach(() => { vi.restoreAllMocks(); });

// Semaine a cheval sur le mois : lundi 29.06.2026 → dimanche 05.07.2026.
const TAG = "29.06-05.07.26";
const MONDAY = new Date(2026, 5, 29);
const jour = (d) => new Date(2026, 5, 29 + d);
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function mkWeek() {
  const b0 = emptyBlock();
  for (const d of [0, 1, 2, 3, 4]) {
    b0.titles[d] = "Bad Kreuznach";
    b0.days[d] = { ...b0.days[d], uhrzeit: "06:45-15:20", kunde: "InfraGo", anr: "A-2026" };
  }
  b0.pers = [mkPers()];
  for (const d of [0, 1, 2, 3, 4]) b0.pers[0].perDay[d] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  return { tag: TAG, monday: MONDAY.toISOString(), blocks: [b0] };
}
const mkData = () => ({ weeks: [mkWeek()] });
const K = (d) => lnKey(TAG, 0, d);
const spuren = () => verlaufListe("ln");

// ============================================================
//  A5 — LES BORDS
// ============================================================
describe("R02 · A5 — les bords du Nachweis", () => {
  it("Zeitraum VIDE : rien n est invente, et le Nachweis ne couvre que son propre jour", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", fname: "LN.pdf", wer: "Ben", zeitraum: null });
    const ln = await lnRepository.list();
    expect(ln[K(0)].zeitraum, "un Zeitraum vide etait fabrique").toBeUndefined();
    expect(deckenderLn(ln, { tag: TAG, bi: 0, dd: jour(1), key: K(1) }),
      "sans periode, un jour voisin s eteignait quand meme").toBeNull();
    const e = lnEintraege(mkData(), "Ben", ln);
    expect(e.find((x) => x.key === K(0)).status).toBe("eingereicht");
    expect(e.find((x) => x.key === K(1)).status).toBe("angefordert");
  });

  it("Zeitraum a moitie rempli (bis manquant) : pas de couverture ouverte a l infini", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben",
      zeitraum: { von: "2026-06-29", bis: "" } });
    const ln = await lnRepository.list();
    expect(ln[K(0)].zeitraum).toBeUndefined();
    for (const d of [1, 2, 3, 4])
      expect(deckenderLn(ln, { tag: TAG, bi: 0, dd: jour(d), key: K(d) })).toBeNull();
  });

  it("Zeitraum A CHEVAL SUR LE MOIS : les journees de juin ET celles de juillet sont couvertes", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben",
      zeitraum: { von: "2026-06-29", bis: "2026-07-03" } });
    const ln = await lnRepository.list();
    // 29.06 · 30.06 (juin) puis 01.07 · 02.07 · 03.07 (juillet) — un seul Nachweis.
    for (const d of [1, 2, 3, 4]) {
      const dk = deckenderLn(ln, { tag: TAG, bi: 0, dd: jour(d), key: K(d) });
      expect(dk, `la journee ${d} traversait le mois sans etre couverte`).toBeTruthy();
      expect(dk.key).toBe(K(0));
    }
    const liste = lnManagementListe(mkWeek(), ln, null);
    expect(liste.filter((z) => z.lnStatus === "eingereicht")).toHaveLength(5);
    expect(liste.filter((z) => z.lnStatus === "angefordert")).toHaveLength(0);
  });

  it("Zeitraum CHEVAUCHANT deux Nachweise : un jour couvert deux fois ne devient pas double", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben",
      zeitraum: { von: "2026-06-29", bis: "2026-07-01" } });
    await lnRepository.einreichen({ key: K(4), fileId: "f2", wer: "Ben",
      zeitraum: { von: "2026-06-30", bis: "2026-07-03" } });
    const ln = await lnRepository.list();
    const dk = deckenderLn(ln, { tag: TAG, bi: 0, dd: jour(2), key: K(2) });
    expect(dk, "le mercredi tombe dans les deux periodes").toBeTruthy();
    expect([K(0), K(4)]).toContain(dk.key);
    // Le magasin ne porte QUE les deux Nachweise reellement deposes.
    expect(Object.keys(ln).sort()).toEqual([K(0), K(4)].sort());
  });

  it("LN SANS AUCUNE SCHICHT : une clef orpheline ne s invente pas de journee a l ecran", async () => {
    await sSet(LN_KEY, { "gibt-es-nicht|7|6": { st: "hochgeladen", wer: "Niemand", fileId: "fx" } });
    const ln = await lnRepository.list();
    expect(lnEintraege(mkData(), "Ben", ln)).toHaveLength(5);
    expect(lnManagementListe(mkWeek(), ln, null).some((z) => z.rec),
      "un Nachweis sans Schicht s accrochait a une journee du plan").toBe(false);
  });

  it("UPLOAD DE ZERO FICHIER : le Nachweis reste inexistant — la journee continue d etre reclamee", async () => {
    // Entree (61) du Wortlaut : « PAS DE VORSCHLAG SANS UPLOAD ». Un depot
    // sans aucun binaire eteignait la reclamation sans qu il y ait rien a lire.
    const r = await lnRepository.einreichen({ key: K(0), fileId: null, fname: "", wer: "Ben", dateien: [] });
    expect(r.verweigert, "un depot vide etait accepte").toBe(true);
    const ln = await lnRepository.list();
    expect(ln[K(0)], "un Nachweis sans fichier etait ecrit dans le magasin").toBeUndefined();
    expect(lnEintraege(mkData(), "Ben", ln).find((e) => e.key === K(0)).status).toBe("angefordert");
    // Rien ne s est passe : ni journal, ni cloche.
    expect(await spuren()).toHaveLength(0);
    expect((await notificationsRepository.list({ art: "dispo", drole: "lnb" }))
      .filter((n) => n.typ === "ln_eingereicht")).toHaveLength(0);
  });

  it("un depot vide ne DETRUIT pas non plus le Nachweis deja en place", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", fname: "LN.pdf", wer: "Ben" });
    await lnRepository.einreichen({ key: K(0), fileId: null, dateien: [], wer: "Ben" });
    const ln = await lnRepository.list();
    expect(ln[K(0)].fileId, "le depot vide avait ecrase un vrai Nachweis").toBe("f1");
    expect(ln[K(0)].st).toBe("hochgeladen");
  });

  it("MOIS VIDE : aucune Schicht, aucune ligne — et surtout aucune ligne fantome", () => {
    const leer = { tag: TAG, monday: MONDAY.toISOString(), blocks: [emptyBlock()] };
    expect(lnManagementListe(leer, {}, null)).toHaveLength(0);
    expect(lnEintraege({ weeks: [leer] }, "Ben", {})).toHaveLength(0);
  });
});

// ============================================================
//  A6 — LA REPETITION
// ============================================================
describe("R02 · A6 — la repetition ne double rien", () => {
  it("DOUBLE UPLOAD du meme fichier : un seul enregistrement, une seule cloche", async () => {
    const args = { key: K(0), fileId: "f1", fname: "LN.pdf", wer: "Ben", baustelle: "Bad Kreuznach", datumLabel: "Mo 29.06." };
    await lnRepository.einreichen(args);
    await lnRepository.einreichen(args);
    const ln = await lnRepository.list();
    expect(Object.keys(ln)).toEqual([K(0)]);
    const cloches = await notificationsRepository.list({ art: "dispo", drole: "lnb" });
    expect(cloches.filter((n) => n.typ === "ln_eingereicht"),
      "le controleur recevait deux fois le meme travail").toHaveLength(1);
  });

  it("DOUBLE CLIC sur « akzeptieren » : le Nachweis reste accepte une fois, avec un seul controleur", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben" });
    let ln = await lnRepository.list();
    await lnManagementRepository.akzeptieren({ key: K(0), rec: ln[K(0)], akteur: "Dora", baustelle: "Bad Kreuznach", wer: "Ben" });
    ln = await lnRepository.list();
    const ts1 = ln[K(0)].pruefTs;
    await lnManagementRepository.akzeptieren({ key: K(0), rec: ln[K(0)], akteur: "Dora", baustelle: "Bad Kreuznach", wer: "Ben" });
    ln = await lnRepository.list();
    expect(ln[K(0)].st).toBe("geprueft");
    expect(ln[K(0)].pruefer).toBe("Dora");
    expect(Object.keys(ln)).toEqual([K(0)]);
    expect(String(ln[K(0)].pruefTs) >= String(ts1)).toBe(true);
  });

  it("DOUBLE REFUS du meme Nachweis SANS redepot : le compteur avance — c est deux jugements", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben" });
    let ln = await lnRepository.list();
    await lnManagementRepository.ablehnen({ key: K(0), rec: ln[K(0)], grundId: "unleserlich", akteur: "Dora", wer: "Ben" });
    ln = await lnRepository.list();
    const r = await lnManagementRepository.ablehnen({ key: K(0), rec: ln[K(0)], grundId: "unleserlich", akteur: "Dora", wer: "Ben" });
    expect(r.anzahl).toBe(2);
    expect(r.eskalation).toBe(true);
  });

  it("F5 EN PLEIN CONTROLE : ce qui a ete ecrit se relit a l identique par la porte de lecture", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", fname: "LN.pdf", wer: "Ben",
      zeitraum: { von: "2026-06-29", bis: "2026-07-01" } });
    const avant = await lnRepository.list();
    // « F5 » : on relit le magasin par la porte, sans rien garder en memoire React.
    const apres = await lnRepository.list();
    expect(apres).toEqual(avant);
    expect(apres[K(0)].zeitraum).toEqual({ von: "2026-06-29", bis: "2026-07-01" });
    // Et l ecran se reconstruit a l identique.
    expect(lnManagementListe(mkWeek(), apres, null).map((z) => z.lnStatus))
      .toEqual(lnManagementListe(mkWeek(), avant, null).map((z) => z.lnStatus));
  });

  it("cinq depots lances ENSEMBLE : les cinq survivent (ecritures serialisees)", async () => {
    await Promise.all([0, 1, 2, 3, 4].map((d) =>
      lnRepository.einreichen({ key: K(d), fileId: "f" + d, fname: `LN${d}.pdf`, wer: "Ben" })));
    const ln = await lnRepository.list();
    expect(Object.keys(ln).sort(), "des depots simultanes se perdaient").toHaveLength(5);
    for (const d of [0, 1, 2, 3, 4]) expect(ln[K(d)].fileId).toBe("f" + d);
  });
});

// ============================================================
//  A7 — LA PANNE
// ============================================================
describe("R02 · A7 — la panne n invente ni n efface un Nachweis", () => {
  it("UPLOAD COUPE : si l ecriture du magasin echoue, aucun Nachweis a moitie ne reste (entree 110)", async () => {
    const echec = new Error("Netzwerk weg");
    const spy = vi.spyOn(await import("../../../lib/storage.js"), "sSet")
      .mockImplementation(async () => { throw echec; });
    await expect(lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben" })).rejects.toThrow("Netzwerk weg");
    spy.mockRestore();
    const ln = await lnRepository.list();
    expect(ln[K(0)], "un Nachweis existait apres un depot echoue").toBeUndefined();
    expect(lnEintraege(mkData(), "Ben", ln).find((e) => e.key === K(0)).status).toBe("angefordert");
  });

  it("CLOCHE MUETTE (401 sur la notification) : le depot tient quand meme — la preuve prime sur l avis", async () => {
    vi.spyOn(notificationsRepository, "sende").mockRejectedValue(new Error("401"));
    await lnRepository.einreichen({ key: K(0), fileId: "f1", fname: "LN.pdf", wer: "Ben" });
    const ln = await lnRepository.list();
    expect(ln[K(0)].st, "une cloche en panne annulait une journee de travail").toBe("hochgeladen");
    // et le journal, lui, a bien vu passer le depot.
    expect((await spuren()).some((x) => x.aktion === "ln_eingereicht")).toBe(true);
  });

  it("401 PENDANT LE CONTROLE : le refus est ecrit et journalise meme si la cloche du Sakra tombe", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben" });
    const ln0 = await lnRepository.list();
    vi.spyOn(notificationsRepository, "sende").mockRejectedValue(new Error("401"));
    const r = await lnManagementRepository.ablehnen({ key: K(0), rec: ln0[K(0)],
      grundId: "unleserlich", akteur: "Dora", wer: "Ben", maId: "MA-1" });
    expect(r.rec.st).toBe("abgelehnt");
    const ln = await lnRepository.list();
    expect(ln[K(0)].motiv).toBeTruthy();
    expect((await spuren()).some((x) => x.aktion === "ln_abgelehnt")).toBe(true);
  });

  it("RETOUR SANS DOUBLON : rejouer le depot apres la panne ne laisse qu un enregistrement et une cloche", async () => {
    const args = { key: K(0), fileId: "f1", fname: "LN.pdf", wer: "Ben", baustelle: "Bad Kreuznach" };
    const spy = vi.spyOn(await import("../../../lib/storage.js"), "sSet")
      .mockImplementationOnce(async () => { throw new Error("weg"); });
    await expect(lnRepository.einreichen(args)).rejects.toThrow();
    spy.mockRestore();
    await lnRepository.einreichen(args);
    const ln = await lnRepository.list();
    expect(Object.keys(ln)).toEqual([K(0)]);
    expect((await notificationsRepository.list({ art: "dispo", drole: "lnb" }))
      .filter((n) => n.typ === "ln_eingereicht")).toHaveLength(1);
  });
});

// ============================================================
//  A12 — LE TEMPS
// ============================================================
describe("R02 · A12 — le temps du Nachweis", () => {
  it("le Zeitraum vient du SAKRA (entree 61) : il est stocke tel qu il l a saisi, pas recalcule", async () => {
    await lnRepository.einreichen({ key: K(2), fileId: "f1", wer: "Ben",
      zeitraum: { von: "2026-06-30", bis: "2026-07-02" } });
    const ln = await lnRepository.list();
    expect(ln[K(2)].zeitraum).toEqual({ von: "2026-06-30", bis: "2026-07-02" });
    // et il est LU : c est la lecon du n°207.
    expect(deckenderLn(ln, { tag: TAG, bi: 0, dd: jour(1), key: K(1) }).key).toBe(K(2));
    expect(deckenderLn(ln, { tag: TAG, bi: 0, dd: jour(3), key: K(3) }).key).toBe(K(2));
    expect(deckenderLn(ln, { tag: TAG, bi: 0, dd: jour(0), key: K(0) })).toBeNull();
  });

  it("BORD DE MOIS : le 30.06 et le 01.07 d une meme box se couvrent — la box ne se coupe pas au mois", async () => {
    await lnRepository.einreichen({ key: K(1), fileId: "f1", wer: "Ben",
      zeitraum: { von: "2026-06-30", bis: "2026-07-01" } });
    const ln = await lnRepository.list();
    const d3 = deckenderLn(ln, { tag: TAG, bi: 0, dd: jour(2), key: K(2) }); // mer. 01.07
    expect(d3, "le mois coupait la couverture en deux").toBeTruthy();
    expect(d3.key).toBe(K(1));
    // et le jeudi 02.07, hors periode, reste du.
    expect(deckenderLn(ln, { tag: TAG, bi: 0, dd: jour(3), key: K(3) })).toBeNull();
  });

  it("un Nachweis REFUSE ne couvre plus rien : un refus n eteint pas les journees voisines", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben",
      zeitraum: { von: "2026-06-29", bis: "2026-07-03" } });
    let ln = await lnRepository.list();
    await lnManagementRepository.ablehnen({ key: K(0), rec: ln[K(0)], grundId: "unleserlich", akteur: "Dora", wer: "Ben" });
    ln = await lnRepository.list();
    for (const d of [1, 2, 3, 4])
      expect(deckenderLn(ln, { tag: TAG, bi: 0, dd: jour(d), key: K(d) }),
        "un Nachweis refuse eteignait encore les journees voisines").toBeNull();
    expect(lnManagementListe(mkWeek(), ln, null).filter((z) => z.lnStatus === "angefordert")).toHaveLength(4);
  });

  it("RETIRER le Nachweis rend aussitot leur du aux journees qu il couvrait", async () => {
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben",
      zeitraum: { von: "2026-06-29", bis: "2026-07-03" } });
    await lnRepository.entfernen({ key: K(0), grund: "Banc: Nachweis zurückgezogen" });
    const ln = await lnRepository.list();
    expect(lnManagementListe(mkWeek(), ln, null).every((z) => z.lnStatus === "angefordert")).toBe(true);
  });

  it("un depot APRES COUP (mois deja passe) est accepte et horodate a MAINTENANT — le ts ne ment pas", async () => {
    // Frontiere R5 (le mois clos) : le module LN n a AUCUNE serrure de mois ;
    // il horodate honnetement le depot tardif. Ce que la cloture doit en faire
    // se decide en R5 — ici on prouve seulement que la donnee ne ment pas.
    const avant = new Date().toISOString();
    await lnRepository.einreichen({ key: K(0), fileId: "f1", wer: "Ben",
      zeitraum: { von: "2026-06-29", bis: "2026-06-29" } });
    const rec = (await lnRepository.list())[K(0)];
    expect(String(rec.ts) >= avant).toBe(true);
    expect(rec.zeitraum.von, "la periode couverte reste celle du travail, pas celle du depot").toBe("2026-06-29");
  });
});
