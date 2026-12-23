// ============================================================
//  HF9 (17.11.2026, ordre du propriétaire : « corriger en profondeur le circuit Tank ») —
//  UNE NOTFALL-TANKUNG ACCEPTÉE RÉCLAMAIT AU MITARBEITER LE TICKET QU'IL A DÉJÀ ENVOYÉ.
//
//  LE FAIT, rejoué sur le vrai kraftstoffRepository : le Mitarbeiter dépose sa Notfall-Tankung AVEC le
//  ticket (obligatoire), le montant et les litres ; le Tank-Manager ouvre le ticket et accepte. La porte
//  `annehmen` (repository.js, l.1337–1340) pose alors, comme pour toute demande, un Tankbeleg vide
//  (`status: "fehlt"`, `dateiId: null`, relance niveau 1) : le téléphone du Mitarbeiter affiche aussitôt
//  « Tankbeleg fehlt », les relances partent, et il doit renvoyer le même ticket.
//
//  LA CORRECTION, sous une clé NEUVE et ÉTEINTE : read_from["kraftstoff:notfall_beleg_uebernehmen"] = "ein".
//  EIN : après l'acceptation d'une demande qui porte `nachtraeglich` et son ticket, le ticket de la demande
//  est déposé comme Tankbeleg par LA MÊME PORTE que l'envoi du Mitarbeiter (`belegEinreichen` : doublons,
//  mois, différence, miroir serveur). Le Tank-Manager le contrôle ensuite comme tout Beleg (« Belege prüfen »).
//  Si ce dépôt échoue, l'acceptation tient et le Beleg reste réclamé, comme aujourd'hui.
//  AUS (absente, autre valeur) : l'app d'aujourd'hui, champ pour champ.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { kraftstoffRepository, FUELREQ_KEY, NOTFALL_BELEG_SCHALTER } = await import("../../modules/kraftstoff/repository.js");
const { notfallEinreichen } = await import("../../modules/kraftstoff/maNachtraeglich.js");
const { belegFehlt } = await import("../../modules/kraftstoff/logic.js");

const MA = "ma-hf9";
const NOTFALL = { maId: MA, name: "Anna Beispiel", betrag: "41,30", liter: "23,4", motiv: "werkstatt",
  grund: "Tankstelle am Treffpunkt geschlossen", dateiIds: ["hf9-ticket-1", "hf9-ticket-2"], getanktAm: "2026-11-17",
  tankstelle: "Autohof Muster", clientRequestId: "ks-notfall:hf9-1" };
const karte = (beleg) => _readFromFuerBank({ "kraftstoff:ma_nachtraeglich": "ein", "kraftstoff:motiv_pflicht": "ein",
  ...(beleg ? { "kraftstoff:notfall_beleg_uebernehmen": beleg } : {}) });
const sicht = async (id) => (await kraftstoffRepository.uebersicht(MA)).anfragen.find((x) => x.id === id);
const annehmen = (a, betrag = 41.3) => kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: betrag, notiz: "Beleg gesehen", bearbeiter: "Kraftstoff-Manager" });
const IN_10_TAGEN = new Date(Date.now() + 10 * 864e5);

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "Kraftstoff-Manager", drole: "kraftstoff" });
});
afterAll(() => _readFromFuerBank(null));

describe("HF9 · EIN : le ticket de la Notfall-Tankung EST son Tankbeleg", () => {
  it("la clé porte son nom, et ne vaut que « ein »", () => {
    expect(NOTFALL_BELEG_SCHALTER).toBe("kraftstoff:notfall_beleg_uebernehmen");
  });
  it("après l'acceptation, plus rien n'est réclamé au Mitarbeiter — ni maintenant, ni dans dix jours", async () => {
    karte("ein");
    const a = await notfallEinreichen(NOTFALL);
    const r = await annehmen(a);
    expect(r.transaktionId).toBeTruthy();
    const v = await sicht(a.id);
    expect(v.status).toBe("beleg_erhalten");
    expect(belegFehlt(v)).toBe(false);
    expect(belegFehlt(v, IN_10_TAGEN)).toBe(false);
  });
  it("le Beleg posé est le ticket de la demande : fichiers, montant du ticket, station — en attente de contrôle", async () => {
    karte("ein");
    const a = await notfallEinreichen(NOTFALL);
    await annehmen(a);
    const b = (await sicht(a.id)).beleg;
    expect(b.status).toBe("eingereicht");
    expect(b.dateiId).toBe("hf9-ticket-1");
    expect(b.dateien).toEqual(["hf9-ticket-1", "hf9-ticket-2"]);
    expect(b.belegBetrag).toBe(41.3);
    expect(b.betragAusgezahlt).toBe(41.3);
    expect(b.tankstelle).toBe("Autohof Muster");
    expect((S.MEM[FUELREQ_KEY].belege || []).length, "un seul Beleg pour la transaction").toBe(1);
  });
  it("ticket = montant accordé : aucune écriture de compte ; le Tank-Manager peut le contrôler", async () => {
    karte("ein");
    const a = await notfallEinreichen(NOTFALL);
    await annehmen(a);
    expect((S.MEM[FUELREQ_KEY].bewegungen || []).filter((x) => x.grund === "tankbeleg_differenz")).toEqual([]);
    const b = (await sicht(a.id)).beleg;
    await kraftstoffRepository.belegPruefen({ belegId: b.id, betragFinal: 41.3, bearbeiter: "Kraftstoff-Manager" });
    expect((await sicht(a.id)).beleg.status).toBe("geprueft");
  });
  it("accordé PLUS que le ticket : la différence suit la règle du Beleg (elle revient à la maison), comme un envoi du Mitarbeiter", async () => {
    karte("ein");
    const a = await notfallEinreichen(NOTFALL);
    await annehmen(a, 50);
    const diff = (S.MEM[FUELREQ_KEY].bewegungen || []).filter((x) => x.grund === "tankbeleg_differenz");
    expect(diff.length).toBe(1);
    expect(diff[0].betrag).toBe(-8.7);
    expect(diff[0].maId).toBe(MA);
  });
});

describe("HF9 · ce qui ne change pas", () => {
  it("clé AUS : l'app d'aujourd'hui — Beleg « fehlt », réclamé", async () => {
    karte(null);
    const a = await notfallEinreichen(NOTFALL);
    await annehmen(a);
    const v = await sicht(a.id);
    expect(v.status).toBe("angenommen");
    expect(v.beleg.status).toBe("fehlt");
    expect(v.beleg.dateiId).toBeNull();
    expect(belegFehlt(v)).toBe(true);
  });
  it("toute autre valeur que « ein » : AUS", async () => {
    karte("an");
    const a = await notfallEinreichen(NOTFALL);
    await annehmen(a);
    expect((await sicht(a.id)).beleg.status).toBe("fehlt");
  });
  it("EIN, demande ORDINAIRE (sans `nachtraeglich`) : rien ne change, le Beleg est réclamé", async () => {
    karte("ein");
    const a = await kraftstoffRepository.einreichen({ maId: MA, name: "Anna Beispiel", schichtId: null, besonderheit: true,
      motiv: "werkstatt", besonderheitGrund: "Werkstatt", betragVorschlag: 20, dateiIds: ["hf9-anhang"] });
    await annehmen(a, 20);
    const v = await sicht(a.id);
    expect(v.status).toBe("angenommen");
    expect(v.beleg.status).toBe("fehlt");
  });
  it("EIN, accord à 0,00 € : aucun Beleg n'est déposé (rien à justifier), l'acceptation tient", async () => {
    karte("ein");
    const a = await notfallEinreichen(NOTFALL);
    const r = await annehmen(a, 0);
    expect(r.transaktionId).toBeTruthy();
    expect(belegFehlt(await sicht(a.id))).toBe(false);
  });
});

// ============================================================
//  HF9 · LA CARTE DE LA NOTFALL-TANKUNG AU LEITSTAND (vue au navigateur, 1440 px) : elle disait « Berechnung
//  folgt (offline eingereicht) » (faux : une Notfall-Tankung n'a pas de trajet, et elle n'est pas hors ligne),
//  montrait la date du plein en ISO brut (« 2026-11-17 ») et ne montrait pas le Grund choisi par le Mitarbeiter.
// ============================================================
const LT = (await import("node:fs")).readFileSync("src/modules/kraftstoff/components/LeitstandAnfragen.jsx", "utf8");
describe("HF9 · la carte du Leitstand dit vrai pour une Notfall-Tankung", () => {
  it("la date du plein est écrite à l'allemande", async () => {
    const { datumKurz } = await import("../../modules/kraftstoff/maNachtraeglich.js");
    expect(datumKurz("2026-11-17")).toBe("17.11.2026");
    expect(datumKurz("")).toBe("");
    expect(datumKurz("gestern")).toBe("gestern");
    expect(LT).toContain('a.nachtraeglich.getanktAm ? " · " + datumKurz(a.nachtraeglich.getanktAm) : ""');
  });
  it("le Grund choisi par le Mitarbeiter se lit dans la pastille", () => {
    expect(LT).toContain('{motivInfo(a.motiv) ? " · " + tt(motivInfo(a.motiv).wort) : ""}');
  });
  it("aucune phrase de kilomètres sur une Notfall-Tankung ; les autres demandes disent « noch nicht berechnet », jamais « offline » (A4, 23.12)", () => {
    expect(LT).toContain(': a.nachtraeglich ? null : <span>{tt("Kilometer noch nicht berechnet")}</span>}');
  });
  it("la pastille garde ses mots et son ancre", () => {
    expect(LT).toContain('data-anker="kraftstoff.anfrage-nachtraeglich">⚠ {tt("Nachträglich, zu prüfen")}: {euro(a.nachtraeglich.betrag)}');
  });
});
