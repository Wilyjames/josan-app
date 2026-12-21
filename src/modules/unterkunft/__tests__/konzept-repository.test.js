// ============================================================
//  UNTERKUNFT — les quatre clés sœurs du concept 07.08, au banc.
//  (docs/KONZEPT-UNTERKUNFT-2026-08-07.md, §5 et §18)
//
//  Chaque écriture est éprouvée sur ses sept pas : la garde, la capacité
//  (alerte, pas blocage — règle 15), l'écriture, le Verlauf, la
//  notification au seul concerné. Les contrats ne se suppriment pas
//  (règle 13) ; les échéances d'un contrat portent un id DÉTERMINISTE.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, setGlobalDemo } from "../../../lib/storage.js";
import {
  unterkunftRepository, unterkunftZuordnungRepository, unterkunftVertragRepository,
  unterkunftZahlungRepository, unterkunftRegelnRepository, unterkunftProblemMelden,
  UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZAHLUNG_KEY,
  UNTERKUNFT_REGELN_KEY, _ukGlockenRuhe,
} from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { BACKUP_KEYS } from "../../../lib/backup.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo(); // le store démo des notifications vit HORS de MEM
});

const HAUS = { name: "Pension Speyer", plaetze: 4, kostenMonat: 1200 };
const anEL = () => notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });

async function mitHaus() {
  return unterkunftRepository.anlegen(HAUS, "Verwaltung");
}

describe("les Zuordnungen — quelle Baustelle loge combien, où, quand", () => {
  it("anlegen écrit, trace, invalide et prévient l'Einsatzleitung", async () => {
    const u = await mitHaus();
    const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "Speyer Bf", von: "2026-08-01", bis: "2026-08-31", geplant: 3 }, "Verwaltung"); await _ukGlockenRuhe();
    expect(z.id).toBeTruthy();
    const s = await sGet(UNTERKUNFT_ZUORDNUNG_KEY, {});
    expect(s.zuordnungen).toHaveLength(1);
    const v = await verlaufListe();
    expect(v.some((e) => e.aktion === "zuordnung_angelegt")).toBe(true);
    const notifs = await anEL();
    expect(notifs.some((n) => n.typ === "unterkunft_zuordnung_geaendert")).toBe(true);
  });

  it("règle 15 : dépasser la capacité ALERTE l'Einsatzleitung mais n'empêche rien", async () => {
    const u = await mitHaus(); // 4 places
    const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "Speyer Bf", von: "2026-08-01", geplant: 7 }, "Verwaltung"); await _ukGlockenRuhe();
    expect(z.geplant, "l'écriture est PASSÉE").toBe(7);
    const notifs = await anEL();
    const alarm = notifs.filter((n) => n.typ === "unterkunft_kapazitaet_unzureichend");
    expect(alarm).toHaveLength(1);
    expect(alarm[0].text).toContain("7 geplant");
  });

  it("l'alerte capacité se REMPLACE (id déterministe), elle ne s'empile pas", async () => {
    const u = await mitHaus();
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "Speyer Bf", von: "2026-08-01", geplant: 7 }, "V"); await _ukGlockenRuhe();
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "Worms", von: "2026-08-01", geplant: 2 }, "V"); await _ukGlockenRuhe();
    const alarm = (await anEL()).filter((n) => n.typ === "unterkunft_kapazitaet_unzureichend");
    expect(alarm, "une seule alerte par maison").toHaveLength(1);
    expect(alarm[0].text, "à jour du dernier état : 9 têtes").toContain("9 geplant");
  });

  it("une Zuordnung sans Baustelle ou vers une maison inconnue est refusée", async () => {
    const u = await mitHaus();
    await expect(unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      von: "2026-08-01", geplant: 2 }, "V")).rejects.toThrow(/Baustelle/);
    await expect(unterkunftZuordnungRepository.anlegen({ unterkunftId: "uk-fantome",
      baustelle: "X", von: "2026-08-01", geplant: 2 }, "V")).rejects.toThrow(/nicht gefunden/);
  });

  it("aendern trace l'ancien → nouveau ; beenden borne sans effacer", async () => {
    const u = await mitHaus();
    const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id,
      baustelle: "Speyer Bf", von: "2026-08-01", geplant: 3 }, "V"); await _ukGlockenRuhe();
    await unterkunftZuordnungRepository.aendern(z.id, { tatsaechlich: 2 }, "V"); await _ukGlockenRuhe();
    const fin = await unterkunftZuordnungRepository.beenden(z.id, "2026-08-20", "V", "Baustelle vorbei"); await _ukGlockenRuhe();
    expect(fin.beendet).toBe(true);
    expect(fin.bis).toBe("2026-08-20");
    const s = await sGet(UNTERKUNFT_ZUORDNUNG_KEY, {});
    expect(s.zuordnungen, "close, pas supprimée — l'histoire des coûts en vit").toHaveLength(1);
    const v = await verlaufListe();
    expect(v.some((e) => e.aktion === "zuordnung_geaendert" && e.vorher)).toBe(true);
    expect(v.some((e) => e.aktion === "zuordnung_beendet" && e.grund === "Baustelle vorbei")).toBe(true);
  });
});

describe("les Verträge — jamais supprimés (règle 13)", () => {
  it("anlegen valide et trace ; beenden garde la ligne, motivée, notifiée", async () => {
    const u = await mitHaus();
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "H. Berger", von: "2026-01-01", bis: "2026-12-31",
      betrag: 1100, nebenkosten: 100, kuendigungsfristTage: 90 }, "Verwaltung"); await _ukGlockenRuhe();
    expect(v.status).toBe("Aktiv");
    await unterkunftVertragRepository.beenden(v.id, "2026-09-30", "Verwaltung", "Baustelle endet"); await _ukGlockenRuhe();
    const s = await sGet(UNTERKUNFT_VERTRAG_KEY, {});
    expect(s.vertraege).toHaveLength(1);
    expect(s.vertraege[0].status).toBe("Beendet");
    const notifs = await notificationsRepository.list({ art: "dispo", drole: "verwaltung" });
    expect(notifs.some((n) => n.typ === "unterkunft_vertrag_beendet")).toBe(true);
  });

  it("le repository des contrats n'EXPOSE pas de suppression", () => {
    expect(unterkunftVertragRepository.loeschen).toBeUndefined();
  });

  it("un contrat à l'envers est refusé à l'entrée", async () => {
    const u = await mitHaus();
    await expect(unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      von: "2026-12-01", bis: "2026-01-01", betrag: 900 }, "V")).rejects.toThrow(/vor dem Beginn/);
  });
});

describe("les Zahlungen — ids déterministes, acomptes cumulés, In Klärung décidé", () => {
  async function vertragBereit() {
    const u = await mitHaus();
    const v = await unterkunftVertragRepository.anlegen({ unterkunftId: u.id,
      partner: "WEG", von: "2026-06-01", bis: "2026-12-31", betrag: 1000, nebenkosten: 200 }, "V"); await _ukGlockenRuhe();
    return { u, v };
  }

  it("planErzeugen déroule le contrat mois par mois — idempotent (règle 19)", async () => {
    const { v } = await vertragBereit();
    const plan1 = await unterkunftZahlungRepository.planErzeugen(v.id, "2026-08", "V"); await _ukGlockenRuhe();
    expect(plan1.map((z) => z.id)).toEqual([
      `uz:${v.id}:2026-06`, `uz:${v.id}:2026-07`, `uz:${v.id}:2026-08`,
    ]);
    expect(plan1[0].betragSoll, "Miete + Nebenkosten").toBe(1200);
    // Re-générer NE double rien : les ids déterministes font barrage.
    await unterkunftZahlungRepository.planErzeugen(v.id, "2026-08", "V"); await _ukGlockenRuhe();
    const s = await sGet(UNTERKUNFT_ZAHLUNG_KEY, {});
    expect(s.zahlungen).toHaveLength(3);
  });

  it("un acompte fait un Teilbezahlt, le solde un Bezahlt — cumulés, tracés", async () => {
    const { v } = await vertragBereit();
    const [z] = await unterkunftZahlungRepository.planErzeugen(v.id, "2026-06", "V"); await _ukGlockenRuhe();
    await unterkunftZahlungRepository.erfassen(z.id, { betrag: 700, bezahltAm: "2026-06-03" }, "V"); await _ukGlockenRuhe();
    let s = await sGet(UNTERKUNFT_ZAHLUNG_KEY, {});
    expect(s.zahlungen[0].betragIst).toBe(700);
    await unterkunftZahlungRepository.erfassen(z.id, { betrag: 500, bezahltAm: "2026-06-15" }, "V"); await _ukGlockenRuhe();
    s = await sGet(UNTERKUNFT_ZAHLUNG_KEY, {});
    expect(s.zahlungen[0].betragIst, "700 + 500 s'additionnent").toBe(1200);
  });

  it("In Klärung se pose et se lève explicitement, motivé", async () => {
    const { v } = await vertragBereit();
    const [z] = await unterkunftZahlungRepository.planErzeugen(v.id, "2026-06", "V"); await _ukGlockenRuhe();
    await unterkunftZahlungRepository.klaerung(z.id, true, "V", "Betrag strittig"); await _ukGlockenRuhe();
    let s = await sGet(UNTERKUNFT_ZAHLUNG_KEY, {});
    expect(s.zahlungen[0].status).toBe("In Klärung");
    await unterkunftZahlungRepository.klaerung(z.id, false, "V"); await _ukGlockenRuhe();
    s = await sGet(UNTERKUNFT_ZAHLUNG_KEY, {});
    expect(s.zahlungen[0].status).toBe("");
    const verlauf = await verlaufListe();
    expect(verlauf.some((e) => e.aktion === "zahlung_in_klaerung" && e.grund === "Betrag strittig")).toBe(true);
  });

  it("une échéance erronée peut partir — avec motif, tracée", async () => {
    const z = await unterkunftZahlungRepository.planen({ unterkunftId: "x",
      betragSoll: 500, faelligAm: "2026-08-01" }, "V"); await _ukGlockenRuhe();
    expect(await unterkunftZahlungRepository.loeschen(z.id, "V", "Doppelt erfasst")).toBe(true);
    const s = await sGet(UNTERKUNFT_ZAHLUNG_KEY, {});
    expect(s.zahlungen).toHaveLength(0);
  });
});

describe("les Regeln — les seuils se règlent dans l'app, jamais en dur", () => {
  it("lesen sans écriture rend le standard complet", async () => {
    expect(await unterkunftRegelnRepository.lesen()).toEqual(
      { bedarfAbStufe: "fern", warnAuslastung: 0.5, vertragWarnTage: 60 });
  });

  it("setzen fusionne, valide, trace — et la lecture suit", async () => {
    await unterkunftRegelnRepository.setzen({ vertragWarnTage: 90 }, "Chefin"); await _ukGlockenRuhe();
    const r = await unterkunftRegelnRepository.lesen();
    expect(r.vertragWarnTage).toBe(90);
    expect(r.bedarfAbStufe, "le reste du standard survit").toBe("fern");
    expect(await sGet(UNTERKUNFT_REGELN_KEY, null)).toMatchObject({ vertragWarnTage: 90 });
    await expect(unterkunftRegelnRepository.setzen({ warnAuslastung: 3 }, "X"))
      .rejects.toThrow(/zwischen 0 und 1/);
    await expect(unterkunftRegelnRepository.setzen({ bedarfAbStufe: "egal" }, "X"))
      .rejects.toThrow(/fern/);
  });
});

describe("le signalement de problème et la portée de sauvegarde", () => {
  it("problemMelden trace et prévient Verwaltung ET Einsatzleitung — personne d'autre", async () => {
    const u = await mitHaus();
    await unterkunftProblemMelden({ unterkunftId: u.id, text: "Heizung defekt" }, "Sverre Morgental"); await _ukGlockenRuhe();
    for (const drole of ["verwaltung", "einsatzleiter"]) {
      const notifs = await notificationsRepository.list({ art: "dispo", drole });
      expect(notifs.some((n) => n.typ === "unterkunft_problem" && n.text === "Heizung defekt"),
        drole).toBe(true);
    }
    const anStat = await notificationsRepository.list({ art: "dispo", drole: "statistiker" });
    expect(anStat.some((n) => n.typ === "unterkunft_problem"), "routage strict").toBe(false);
    await expect(unterkunftProblemMelden({ text: "" }, "X")).rejects.toThrow(/Pflicht/);
  });

  it("les quatre clés sœurs sont DANS la sauvegarde — l'acte reste réversible", () => {
    for (const k of [UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_VERTRAG_KEY,
      UNTERKUNFT_ZAHLUNG_KEY, UNTERKUNFT_REGELN_KEY])
      expect(BACKUP_KEYS, k).toContain(k);
  });
});
