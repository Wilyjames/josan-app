// ============================================================
//  VT10F · G5 · MODULE 28 — VERWALTUNG (Stammdaten, Dokumente, Schulung,
//  PSA, Kosten, Personalakte).
//
//  Cadre : docs/AUTOPILOT/VT10F/CONTRAT.md §3 (module 28). Fixtures posées
//  par ce banc (un type de document Pflicht, un MA, une commande PSA) sous
//  un acteur, dans le monde partagé VT10F.
//
//  NOTE D'ADAPTATION : voir la note dans vt10f-g5-material.test.js.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { sGet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository, PERSONALAKTE_KEY, VERWALTUNG_KEY } from "../../../modules/verwaltung/repository.js";
import { weltBauen, alsAkteur, AKTEURE, maVon } from "../welt/welt.js";


const t06 = () => maVon("t06");

let TYP = null;
let DOK = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 25, 8, 0, 0), toFake: ["Date"] });
  await weltBauen();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① STAMMDATEN — le catalogue des types de document, Pflicht compris.
// ============================================================
describe("① Verwaltung · Stammdaten — le type de document se règle et se bascule", () => {
  it("dokumentTypSpeichern crée un type Pflicht, tracé au Verlauf", async () => {
    TYP = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentTypSpeichern({
      name: "VT10F-G5 BÜP-Schein", kategorie: "arbeitserlaubnis", pflicht: true,
      akteur: AKTEURE.verwaltung.name,
    }));
    expect(TYP.pflicht).toBe(true);
    const verlauf = await verlaufListe("verwaltung");
    expect(verlauf.some((e) => e.aktion === "dokumenttyp_angelegt" && e.ref === TYP.id)).toBeTruthy();
  });

  it("dokumentTypPflichtUmschalten bascule net, deux fois = deux bascules", async () => {
    const off = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentTypPflichtUmschalten(TYP.id, AKTEURE.verwaltung.name));
    expect(off.pflicht).toBe(false);
    const on = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentTypPflichtUmschalten(TYP.id, AKTEURE.verwaltung.name));
    expect(on.pflicht).toBe(true);
  });
});

// ============================================================
//  ② DOKUMENTE + PERSONALAKTE — la pièce se dépose, se contrôle,
//     et sa part sensible déménage sur demande (n°403).
// ============================================================
describe("② Verwaltung · Dokumente/Personalakte — sensible se sépare, tracé", () => {
  it("dokumentSpeichern puis dokumentPruefen posent l'exemplaire et son contrôle", async () => {
    DOK = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: t06().id, typId: TYP.id, ausgestelltAm: "2026-01-10",
      ablaufAm: "2027-01-10", dateiId: "vt10f-g5-datei", fname: "buep.pdf",
      notiz: "VT10F-G5 note sensible",
    }));
    expect(DOK.id).toBeTruthy();
    const pruef = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentPruefen({
      id: DOK.id, status: "geprueft", akteur: AKTEURE.verwaltung.name, notiz: "VT10F-G5 contrôle",
    }));
    expect(pruef.status).toBe("geprueft");
  });

  it("n°403 : dateiId/fname/notiz n'ont JAMAIS touché le sidecar VERWALTUNG_KEY — ils sont nés dans la Personalakte", async () => {
    // `uebersicht()` REMERGE la Personalakte pour l'écran Verwaltung (n°403,
    // `zusammenfuehren`) — ce n'est donc pas la bonne lentille pour vérifier
    // la séparation. Le sidecar BRUT est la preuve : il ne porte jamais le
    // fichier, dès l'écriture.
    const brut = await sGet(VERWALTUNG_KEY, null);
    const dBrut = brut.maDokumente.find((x) => x.id === DOK.id);
    expect(dBrut.dateiId, "le sidecar Verwaltung n'a jamais porté le fichier").toBeUndefined();
    expect(dBrut.notiz, "ni la note").toBeUndefined();
    const akte = await sGet(PERSONALAKTE_KEY, null);
    expect(akte.dokumente[DOK.id].fname, "le fichier vit dans la Personalakte, depuis dokumentSpeichern").toBe("buep.pdf");
    // Et la lecture Verwaltung (uebersicht) REMERGE bien ce que la porte a séparé.
    const S = await verwaltungRepository.uebersicht();
    expect(S.maDokumente.find((x) => x.id === DOK.id).fname, "l'écran Verwaltung voit quand même le fichier").toBe("buep.pdf");
  });

  it("personalakteTrennen est un no-op sur un dossier déjà séparé — rien à migrer, rien de faux tracé", async () => {
    const r = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.personalakteTrennen());
    expect(r.verschoben, "aucun document ancien format à migrer ici").toBe(0);
  });
});

// ============================================================
//  ③ SCHULUNG — une formation, une période, un coût imputable.
// ============================================================
describe("③ Verwaltung · Schulung — la formation se pose avec sa période", () => {
  it("schulungSpeichern refuse sans thème, accepte avec", async () => {
    await expect(alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.schulungSpeichern({
      mitarbeiterId: t06().id, thema: "", von: "2026-09-26",
    }))).rejects.toThrow(/Pflicht/i);
    const s = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.schulungSpeichern({
      mitarbeiterId: t06().id, thema: "VT10F-G5 Erste-Hilfe", von: "2026-09-26", bis: "2026-09-26",
    }));
    expect(s.thema).toBe("VT10F-G5 Erste-Hilfe");
  });
});

// ============================================================
//  ④ PSA + KOSTEN — la livraison bouge le stock ET crée UN SEUL coût.
// ============================================================
describe("④ Verwaltung · PSA/Kosten — un geste d'argent, une seule Kostenposition", () => {
  let ARTIKEL = null;
  let BESTELLUNG = null;

  it("psaArtikelSpeichern crée l'article PSA", async () => {
    ARTIKEL = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.psaArtikelSpeichern({
      name: "VT10F-G5 Warnweste", bestand: 10, mindest: 3,
    }));
    expect(ARTIKEL.id).toBeTruthy();
  });

  it("psaBestellungLiefern incrémente le stock ET crée exactement une kosten_position", async () => {
    BESTELLUNG = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.psaBestellungSpeichern({
      artikelId: ARTIKEL.id, menge: 5, betrag: 60, lieferant: "VT10F-G5 Lieferant",
    }));
    const vorKosten = (await verwaltungRepository.uebersicht()).kostenPositionen.length;
    const livree = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.psaBestellungLiefern(BESTELLUNG.id));
    expect(livree.status).toBe("geliefert");
    const S = await verwaltungRepository.uebersicht();
    expect(S.psaArtikel.find((a) => a.id === ARTIKEL.id).bestand, "le stock monte de la Menge livrée").toBe(15);
    const neuKosten = S.kostenPositionen.filter((k) => k.quelleId === BESTELLUNG.id);
    expect(neuKosten, "une seule Kostenposition pour cette livraison — pas de double écriture").toHaveLength(1);
    expect(vorKosten + 1).toBe(S.kostenPositionen.length);
    // Rejouer la livraison est SANS EFFET (idempotent) — pas une seconde Kostenposition.
    await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.psaBestellungLiefern(BESTELLUNG.id));
    const S2 = await verwaltungRepository.uebersicht();
    expect(S2.kostenPositionen.filter((k) => k.quelleId === BESTELLUNG.id)).toHaveLength(1);
  });

  it("kostenSpeichern refuse sans catégorie valable", async () => {
    await expect(alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.kostenSpeichern({
      kategorie: "inexistant", betrag: 10,
    }))).rejects.toThrow(/Kategorie/i);
  });
});

// ============================================================
//  ⑤ NEGATIVE RIGHT — le retour d'une livraison PSA est réservé.
// ============================================================
describe("⑤ Verwaltung · droit — psaLieferungStornieren refuse hors VERWALTUNG_RUECKWEG_ROLLEN", () => {
  it("un acteur « fahrgemeinschaft » est refusé", async () => {
    const S = await verwaltungRepository.uebersicht();
    const b = S.psaBestellungen.find((x) => x.status === "geliefert");
    await expect(verwaltungRepository.psaLieferungStornieren({
      id: b.id, grund: "tentative refusée", akteur: AKTEURE.fahrgemeinschaft.name, drole: AKTEURE.fahrgemeinschaft.drole,
    })).rejects.toThrow();
  });
});
