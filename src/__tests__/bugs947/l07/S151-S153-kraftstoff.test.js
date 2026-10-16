// ============================================================
//  BUGS-947 · L07 — LE CARBURANT : L OCR, LA CONSOMMATION, LES PORTES.
//
//  S151-4  `ocrBetragAusText("Datum 12.05.2026 Betrag")` rendait 12,05 : la
//          ligne porte le mot « Betrag », et « 12.05 » a exactement la forme
//          d un montant. Le JOUR etait propose comme montant du plein.
//  S151-5  « Summe 1.234,56 EUR » rendait 234,56 : sans garde a gauche, la
//          lecture repartait un cran plus loin — et le faux montant passait
//          SOUS la borne de 500 € du Q27, qui existe pour rendre un champ
//          VIDE plutot qu un faux.
//  S151-1  un plein sans compteur etait ecarte, et son argent avec : l
//          intervalle suivant couvrait les DEUX distances mais ne comptait
//          qu un seul plein. La consommation sortait trop BASSE — du bon cote
//          pour que personne ne la remarque.
//  S152-5  ni `rueckzahlungAnfordern` ni `rueckzahlungErledigen` ne
//          demandaient le droit, alors que `annehmen` le demande.
//  S152-3  sans l Anfrage, `monatsTor("")` ne verifiait rien.
//  S152-8  `...anfrage` venait APRES `id`, `status` et `createdAt` : une
//          demande pouvait naitre deja « angenommen », avec un `createdAt`
//          recule — c est-a-dire dans le mois de son choix.
//  S153-2  la sortie de la corbeille n avait ni garde de mois, ni objet
//          (`{ok:true}` sur un id inconnu), et son Verlauf lisait deux champs
//          qu un Tankbeleg direct ne porte pas.
//  S153-3  `slice(0,7)` sur une date allemande rendait « 07.10.2 », que
//          `monatsTor` ne reconnait pas : la garde se taisait.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { ocrBetragAusText, ocrFelderAusText, echterVerbrauch } from "../../../modules/kraftstoff/logic.js";

const ZU = "2026-04";
const OFFEN = "2026-05";
const CHEFIN = "P-DP-CH Chefin";
const schliesse = (monat) => abschlussRepository.schliessen({
  monat, akteur: CHEFIN, rolle: "chefin", notiz: "BUGS-947 L07 · banc" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("S151-4 — une date n est pas un montant", () => {
  it("le jour ne se propose plus comme montant du plein", () => {
    expect(ocrBetragAusText("Datum 12.05.2026 Betrag")).toBe(null);
    expect(ocrBetragAusText("Summe\n03.10.2026")).toBe(null);
  });

  it("mais une date A COTE d un vrai montant ne le mange pas", () => {
    expect(ocrBetragAusText("Beleg 03.10.2026 Summe 52,10 EUR")).toBe(52.1);
    expect(ocrBetragAusText("03.10.26\nGesamt 45,80 EUR")).toBe(45.8);
  });

  it("et le lecteur de champs complet suit la meme regle", () => {
    const f = ocrFelderAusText("ARAL Speyer\nDatum 12.05.2026 Betrag");
    expect(f.betrag, "aucun montant lu").toBe(null);
    expect(f.unsicher, "et il le DIT").toContain("betrag");
  });
});

describe("S151-5 — un point millier n est pas un point decimal", () => {
  it("« 1.234,56 » ne devient plus « 234,56 »", () => {
    expect(ocrBetragAusText("Summe 1.234,56 EUR"),
      "au-dela de 500 €, champ VIDE — jamais un autre montant du ticket").toBe(null);
  });

  it("la borne du Q27 reprend son sens sur un gros plein de Bus", () => {
    expect(ocrBetragAusText("Total 612,45 EUR")).toBe(null);
    expect(ocrBetragAusText("Summe 1.234,56 EUR\nMwSt 197,23 EUR"),
      "ni la TVA en remplacement du total").toBe(null);
  });

  it("les montants ordinaires se lisent comme avant", () => {
    expect(ocrBetragAusText("Summe 45,80 EUR")).toBe(45.8);
    expect(ocrBetragAusText("Gesamt 12,34")).toBe(12.34);
    expect(ocrBetragAusText("Zu zahlen 499,99 EUR")).toBe(499.99);
  });
});

describe("S151-1 — un plein sans compteur n est pas du carburant perdu", () => {
  const FZ = [{ id: "fz-1", kennzeichen: "KL-JS 100", verbrauch: 9 }];
  /** Pleins dates : { km|null, eur }. */
  const bauen = (pleins) => ({
    anfragen: pleins.map((_, i) => ({ id: "a" + i, name: "Anna", fahrzeugId: "fz-1" })),
    transaktionen: pleins.map((_, i) => ({ id: "t" + i, anfrageId: "a" + i })),
    belege: pleins.map((p, i) => ({ id: "b" + i, transaktionId: "t" + i,
      kmStand: p.km, belegBetrag: p.eur,
      createdAt: `2026-07-${String(10 + i).padStart(2, "0")}T08:00:00.000Z` })),
  });

  it("son argent rejoint l intervalle qui le contient", () => {
    // 10 000 → 11 000 km = 1 000 km. Pleins : 100 € sans compteur, puis 100 €
    // avec compteur → 200 € = 100 L a 2 €/L → 10,0 L/100 km.
    const r = echterVerbrauch(bauen([{ km: 10000, eur: 80 }, { km: null, eur: 100 },
      { km: 11000, eur: 100 }]), { preisEurL: 2, fahrzeuge: FZ });
    expect(r[0].km).toBe(1000);
    expect(r[0].eur, "les DEUX pleins de l intervalle").toBe(200);
    expect(r[0].istVerbrauch, "100 L / 1000 km").toBe(10);
  });

  it("sans lui, la consommation sortait trop basse — c est la mesure du defaut", () => {
    // Le MEME jeu, mais le plein muet n existe pas : 50 L / 1000 km = 5,0.
    const r = echterVerbrauch(bauen([{ km: 10000, eur: 80 }, { km: 11000, eur: 100 }]),
      { preisEurL: 2, fahrzeuge: FZ });
    expect(r[0].istVerbrauch, "le chiffre que l ancienne lecture publiait").toBe(5);
  });

  it("un intervalle ECARTE n emporte pas l argent vers le suivant", () => {
    // Le compteur recule entre le 2e et le 3e : l intervalle est jete, et
    // l argent du plein muet qui le precede avec.
    const r = echterVerbrauch(bauen([{ km: 10000, eur: 80 }, { km: null, eur: 100 },
      { km: 9000, eur: 100 }, { km: 9500, eur: 90 }]), { preisEurL: 2, fahrzeuge: FZ });
    expect(r[0].verworfen).toBe(1);
    expect(r[0].km).toBe(500);
    expect(r[0].eur, "seul le plein du dernier intervalle").toBe(90);
  });

  it("sans dates completes, un plein muet est ecarte — et COMPTE comme ecarte", () => {
    const d = bauen([{ km: 10000, eur: 80 }, { km: 10500, eur: 90 }]);
    d.belege.push({ id: "bx", transaktionId: "t0", kmStand: null, belegBetrag: 50 });
    const r = echterVerbrauch(d, { preisEurL: 2, fahrzeuge: FZ });
    expect(r[0].istVerbrauch, "les pleins renseignes suffisent").toBe(9);
    expect(r[0].verworfen, "un chiffre muet mentirait par omission").toBe(1);
  });
});

describe("S152-8 — la maison pose l identite, pas le client", () => {
  it("une demande ne naît pas deja acceptee, ni avec son propre id", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: "ma-a", name: "Anna", zielAdresse: "Ziel", betragVorschlag: 40,
      id: "gewaehlt-1", status: "angenommen", betragFreigegeben: 999,
    });
    expect(a.status, "elle entre a `eingereicht`, toujours").toBe("eingereicht");
    expect(a.id).not.toBe("gewaehlt-1");
    expect(a.betragFreigegeben).toBe(null);
  });

  // ------------------------------------------------------------
  //  16.10.2026, SECOND TOUR — CETTE CLAUSE EXIGEAIT LE CONTRAIRE DE CE QU IL
  //  FALLAIT, et le lot L13 l a mesure sur l arbre d integration : le banc
  //  `k345-der-demo-samen-doppelt-nichts` (« une demande au-dessus du budget
  //  doit se voir ») rendait 0 au lieu de 1.
  //
  //  J avais range `createdAt` avec `id` et `status`, au motif qu il designe le
  //  mois d une demande sans Schicht. C est LE CONTRAIRE qu il fallait en
  //  tirer : le verrou du mois clos, une ligne plus haut dans `einreichen`,
  //  juge `monatDerAnfrage(anfrage)` — donc le `createdAt` DE L APPELANT.
  //  Reecrire ensuite ce champ avec l heure courante fait que LA PORTE JUGE UN
  //  MOIS ET LA PIECE TOMBE DANS UN AUTRE.
  //
  //  La clause demande donc desormais la PROPRIETE, pas la forme : le verrou et
  //  la piece parlent du MEME mois. Ce qui la rend strictement plus exigeante
  //  qu avant — elle ajoute le refus sur un mois clos, que l ancienne version
  //  ne mesurait pas du tout.
  // ------------------------------------------------------------
  it("un `createdAt` recule dans un mois CLOS est REFUSE — le verrou le juge", async () => {
    await schliesse(ZU);
    await expect(kraftstoffRepository.einreichen({
      maId: "ma-a", name: "Anna", zielAdresse: "Ziel", betragVorschlag: 40,
      createdAt: `${ZU}-15T10:00:00.000Z`,
    })).rejects.toThrow(/geschlossen/);
  });

  it("dans un mois OUVERT il est GARDE : le verrou et la piece parlent du meme mois", async () => {
    await schliesse(ZU);
    const iso = `${OFFEN}-15T10:00:00.000Z`;
    const a = await kraftstoffRepository.einreichen({
      maId: "ma-a", name: "Anna", zielAdresse: "Ziel", betragVorschlag: 40,
      createdAt: iso,
    });
    // C est tout l enjeu : le mois que le verrou a juge est celui ou la piece
    // atterrit. Avant, elle atterrissait dans le mois courant.
    expect(a.createdAt, "l instant annonce est garde").toBe(iso);
    expect(String(a.createdAt).slice(0, 7)).toBe(OFFEN);
    // Et l identite reste posee par la maison — le vrai abus du S152-8.
    expect(a.status).toBe("eingereicht");
    expect(a.id).toBeTruthy();
  });

  it("un `createdAt` ILLISIBLE ne fabrique pas une date : l horloge parle", async () => {
    for (const roh of ["bloed", "", null, "32.13.2026", {}]) {
      const a = await kraftstoffRepository.einreichen({
        maId: "ma-a", name: "Anna", zielAdresse: "Ziel", betragVorschlag: 40,
        createdAt: roh,
      });
      expect(a.createdAt, `« ${String(roh)} » retombe sur l horloge`)
        .toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(new Date(a.createdAt).getFullYear()).toBeGreaterThan(2020);
    }
  });
});

describe("S152-5 / S152-3 — les deux portes de la Rueckzahlung", () => {
  const demande = () => kraftstoffRepository.einreichen({
    maId: "ma-a", name: "Anna", zielAdresse: "Ziel", betragVorschlag: 40 });

  it("`rueckzahlungAnfordern` refuse un role sans droit Kraftstoff", async () => {
    const a = await demande();
    await expect(kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: a.id,
      maId: "ma-a", maName: "Anna", betrag: 24, grund: "Schicht entfallen",
      bearbeiter: "X", rolle: "statistiker" })).rejects.toThrow(/Schreibrecht/);
  });

  it("`rueckzahlungErledigen` aussi — solder est une quittance", async () => {
    const a = await demande();
    const r = await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: a.id,
      maId: "ma-a", maName: "Anna", betrag: 24, grund: "Schicht entfallen", bearbeiter: "X" });
    await expect(kraftstoffRepository.rueckzahlungErledigen({ id: r.id,
      art: "mit Lohn aufgerechnet", rolle: "statistiker" })).rejects.toThrow(/Schreibrecht/);
    await kraftstoffRepository.rueckzahlungErledigen({ id: r.id,
      art: "zurückgezahlt", rolle: "kraftstoff" });
    const lt = await kraftstoffRepository.leitstand();
    expect((lt.rueckzahlungen.find((x) => x.id === r.id) || {}).status).toBe("erledigt");
  });

  it("S152-3 — un anfrageId inconnu ne saute plus la garde du mois", async () => {
    await expect(kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: "gibt-es-nicht",
      maId: "ma-a", maName: "Anna", betrag: 24, grund: "x", bearbeiter: "X" }))
      .rejects.toThrow(/Anfrage nicht gefunden/);
  });
});

describe("S153-2 / S153-3 — la corbeille des Tankbelege", () => {
  // `tankbelegDirektAnlegen` rend `{ beleg }`, et dedoublonne par `dateiId` :
  // chaque piece de banc porte donc son propre fichier.
  let n = 0;
  const direkt = async (datum) => (await kraftstoffRepository.tankbelegDirektAnlegen({
    dateiId: "f-" + (++n), belegBetrag: 82.5, note: "Postfach", akteur: CHEFIN,
    von: datum, tankstelle: "ARAL" })).beleg;

  it("S153-2 ② — un belegId inconnu ne rend plus `ok: true`", async () => {
    await expect(kraftstoffRepository.tankbelegDirektLoeschen({
      belegId: "gibt-es-nicht", grund: "Doppelt", akteur: CHEFIN }))
      .rejects.toThrow(/nicht gefunden/);
  });

  it("S153-2 ① — un justificatif d un mois ferme ne part plus en silence", async () => {
    const b = await direkt(ZU + "-10");
    await schliesse(ZU);
    await expect(kraftstoffRepository.tankbelegDirektLoeschen({
      belegId: b.id, grund: "Doppelt", akteur: CHEFIN })).rejects.toThrow(/geschlossen/);
    const korb = await kraftstoffRepository.tankbelegPapierkorb();
    expect(korb, "la piece est restee").toHaveLength(0);
  });

  it("dans un mois OUVERT, le retrait passe — et le Verlauf porte le MONTANT", async () => {
    const b = await direkt(OFFEN + "-10");
    const r = await kraftstoffRepository.tankbelegDirektLoeschen({
      belegId: b.id, grund: "Doppelt erfasst", akteur: CHEFIN });
    expect(r.ok).toBe(true);
    const { EVENTLOG_KEY } = await import("../../../lib/verlauf.js");
    const { sGet } = await import("../../../lib/storage.js");
    const log = await sGet(EVENTLOG_KEY, {});
    const spuren = Array.isArray(log) ? log : (log.ereignisse || log.events || []);
    const zeile = spuren.find((x) => x.aktion === "tankbeleg_geloescht" && x.ref === b.id);
    expect(zeile, "la ligne existe").toBeTruthy();
    expect(zeile.details.betrag, "`belegBetrag`, le nom que la piece porte").toBe(82.5);
    expect(zeile.details.datum, "`von`, le nom que la piece porte").toBe(OFFEN + "-10");
  });

  it("S153-3 — une date ALLEMANDE ne fait plus taire la garde du retour", async () => {
    const b = await direkt(OFFEN + "-10");
    await kraftstoffRepository.tankbelegDirektLoeschen({
      belegId: b.id, grund: "Doppelt", akteur: CHEFIN });
    // La piece porte maintenant une date a l allemande dans un mois FERME —
    // la forme exacte que `slice(0, 7)` rendait illisible pour `monatsTor`.
    const { FUELREQ_KEY } = await import("../../../modules/kraftstoff/repository.js");
    const { sGet, sSet } = await import("../../../lib/storage.js");
    const roh = await sGet(FUELREQ_KEY, {});
    await sSet(FUELREQ_KEY, { ...roh,
      belege: (roh.belege || []).map((x) => (x.id === b.id
        ? { ...x, von: null, datum: "10.04.2026" } : x)) });
    await schliesse(ZU);
    await expect(kraftstoffRepository.tankbelegWiederherstellen({ belegId: b.id,
      grund: "Irrtum", bearbeiter: CHEFIN, rolle: "kraftstoff" }))
      .rejects.toThrow(/geschlossen/);
  });
});
