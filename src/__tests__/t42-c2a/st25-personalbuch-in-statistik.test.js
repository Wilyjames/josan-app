// ST-25 (train 42) · « Personalbuch → Statistik » — règle du propriétaire (QCM n°2, 10.11) :
// « les montants du Personalbuch doivent remonter aux statistiques ».
// TÉMOIN, sans code : chaque montant que le Personalbuch montre (dokumentation/buecher/verwaltung.js)
// vient d'une source que le collecteur de la Statistik (statistikDatenLaden → alleKosten) lit DÉJÀ :
//   · « Kostenpositionen der Verwaltung » ... state:verwaltung.kostenPositionen → ausVerwaltung ;
//   · « PSA-Bestellungen » livrées ......... psaBestellungLiefern écrit UNE Kostenposition (kostenId) ;
//   · « Schulungen » (colonne Kosten) ...... kostenAusSchulungen → « schulung:<id> » ;
//   · « Anträge » (Betrag) ................. Vorschuss : PAS un coût (décision M5 …x50o) — il passe par le Lohn.
// Monde inventé, magasin en mémoire, portes réelles.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { statistikDatenLaden } from "../../modules/statistik/hooks.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";

const MA = { id: "ma-t", name: "Test Person" };
let st, verwaltung;
beforeAll(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setVerlaufAkteur({ name: "Banc ST-25", rolle: "Verwaltung" });
  await sSet("app:stammdaten", { mitarbeiter: [MA] });
  await sSet(VERWALTUNG_KEY, {
    kostenPositionen: [{ id: "kp-1", kategorie: "verpflegung", bezeichnung: "Verpflegung Test", betrag: 120, datum: "2026-10-05", mitarbeiterId: MA.id }],
    schulungen: [{ id: "sch-1", mitarbeiterId: MA.id, thema: "Erste Hilfe", datum: "2026-10-07", kosten: 90 }],
    psaArtikel: [{ id: "psa-a", name: "Sicherheitsschuhe", bestand: 0 }], psaBestellungen: [],
  });
  await sSet("state:sonstige_antraege", { antraege: [{ id: "v-1", typ: "vorschuss", name: MA.name, betrag: 300, status: "genehmigt", createdAt: "2026-10-03T08:00:00Z" }] });
  const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: "psa-a", artikelName: "Sicherheitsschuhe", menge: 2, betrag: 75, datum: "2026-10-06", status: "bestellt", mitarbeiterId: MA.id });
  await verwaltungRepository.psaBestellungLiefern((b && b.id) || (await sGet(VERWALTUNG_KEY, {})).psaBestellungen[0].id);
  verwaltung = await sGet(VERWALTUNG_KEY, {});
  st = await statistikDatenLaden();
});
afterAll(() => { for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("ST-25 · ce que le Personalbuch chiffre, la Statistik le compte", () => {
  it("la Kostenposition de la Verwaltung est dans alleKosten, au même montant", () => {
    const k = st.alleKosten.find((x) => x.id === "kp-1");
    expect(k && k.betrag).toBe(120);
    expect(k.mitarbeiterId).toBe(MA.id);
  });
  it("la commande PSA livrée a écrit UNE Kostenposition, et la Statistik la compte", () => {
    const best = verwaltung.psaBestellungen.find((x) => x.status === "geliefert");
    expect(best && best.kostenId).toBeTruthy();
    const k = st.alleKosten.filter((x) => x.id === best.kostenId);
    expect(k.length).toBe(1);
    expect(k[0].betrag).toBe(75);
  });
  it("la Schulung chiffrée est dans alleKosten (« schulung:<id> »)", () => {
    const k = st.alleKosten.find((x) => x.id === "schulung:sch-1");
    expect(k && k.betrag).toBe(90);
  });
  it("le Vorschuss n'est PAS un coût (il passe par le Lohn)", () => {
    expect(st.alleKosten.some((x) => String(x.id).includes("v-1") || +x.betrag === 300)).toBe(false);
  });
  it("rien de plus : les trois montants, et eux seuls, viennent de la Verwaltung", () => {
    const summe = st.alleKosten.reduce((s, x) => s + (+x.betrag || 0), 0);
    expect(Math.round(summe * 100)).toBe(Math.round((120 + 75 + 90) * 100));
  });
});
