// ============================================================
//  T44 · 42 KS-03 — LE MUTANT M4 QUI LIT `status` DANS LA PORTE.
//
//  L'outil statique `docs/…/outils/M4/kraftstoff-sans-source.mjs` (durci par
//  le commit KS-03 c9819e0b9a, cueilli sur cette branche) sort désormais dès
//  qu'une lecture de `status` d'Anfrage disparaît — ou se déplace — dans le
//  corps de `rueckzahlungAnfordern`. Il LIT le source. Ce banc-ci fait l'autre
//  moitié : il EXÉCUTE la porte et tue les mutants qui survivraient à l'outil
//  ET aux bancs déjà posés (`rueckzahlung-nur-genehmigt.test.js`).
//
//  Ce que les bancs d'avant ne pouvaient pas voir : ils ne posent qu'UNE
//  Anfrage. Un filtre glissé dans le `.find` — exactement le mutant que le
//  commentaire de l'outil nomme, « x.status === "angenommen" dans le .find » —
//  trouve alors la même ligne et reste vert. Ici il y a DEUX Anfragen, et la
//  porte doit lire le statut de CELLE QU'ON NOMME.
//
//  Aucune ligne d'application n'est touchée, aucune clé n'est créée : la
//  porte reste sous `kraftstoff:rueckzahlung_nur_genehmigt`, déjà livrée.
//  ERFUNDENE DATEN — aucun nom réel, aucun montant réel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { GENEHMIGT_STATUS } from "../../modules/kraftstoff/logic.js";
import { kraftstoffRepository as R, RUECKZAHLUNG_NUR_GENEHMIGT_SCHALTER } from "../../modules/kraftstoff/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const MA = { id: "ma-ks03-1", name: "Probe Person" };
const T = "2026-11-02T08:00:00.000Z";

/** DEUX Anfragen : celle qu'on NOMME, et une autre qui traîne dans le magasin. */
const mitZwei = (statusGenannt, statusAndere) => {
  MEM["state:fuelreq"] = {
    anfragen: [
      { id: "an-andere", maId: MA.id, name: MA.name, status: statusAndere, betragFreigegeben: 40, createdAt: T },
      { id: "an-ks03", maId: MA.id, name: MA.name, status: statusGenannt, betragFreigegeben: 40, createdAt: T },
    ],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], lohnabzuege: [], rueckzahlungen: [], belegverluste: [],
  };
};
const anfordern = () => R.rueckzahlungAnfordern({ anfrageId: "an-ks03", maId: MA.id, maName: MA.name,
  betrag: 25, grund: "Schicht entfallen", bearbeiter: "Probe Leitung" });
const geschrieben = () => (MEM["state:fuelreq"].rueckzahlungen || []).length;

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Probe Leitung", rolle: "Administrator" });
  _readFromFuerBank({ [RUECKZAHLUNG_NUR_GENEHMIGT_SCHALTER]: "an" });
});

describe("42 KS-03 · le mutant M4 : quel `status`, et de QUELLE Anfrage", () => {
  it("① la porte lit le statut de l'Anfrage NOMMÉE, pas d'une autre qui traîne", async () => {
    mitZwei("eingereicht", "angenommen");   // l'autre est genehmigt : un .find mutant la trouverait
    await expect(anfordern()).rejects.toThrow(/nur für eine genehmigte Anfrage/);
    await expect(anfordern()).rejects.toThrow(/Status eingereicht/);   // et le refus NOMME le bon statut
    expect(geschrieben()).toBe(0);
  });

  it("② l'inverse : la nommée est genehmigt, l'autre non — la créance porte l'id NOMMÉ", async () => {
    mitZwei("angenommen", "abgelehnt");
    const rz = await anfordern();
    expect(rz.anfrageId).toBe("an-ks03");
    expect(geschrieben()).toBe(1);
  });

  it("③ « genehmigt » n'est PAS un statut genehmigt : c'est la LISTE qui fait loi, pas le mot", async () => {
    mitZwei("genehmigt", "abgelehnt");
    expect(GENEHMIGT_STATUS).not.toContain("genehmigt");
    await expect(anfordern()).rejects.toThrow(/nur für eine genehmigte Anfrage/);
    expect(geschrieben()).toBe(0);
  });

  it("④ les QUATRE statuts de la liste passent, et la liste elle-même est gelée", async () => {
    expect(GENEHMIGT_STATUS).toEqual(["angenommen", "ausgezahlt", "beleg_erhalten", "abgeschlossen"]);
    for (const st of GENEHMIGT_STATUS) {
      mitZwei(st, "eingereicht");
      const rz = await anfordern();
      expect(rz.anfrageId, `statut « ${st} »`).toBe("an-ks03");
    }
  });

  it("⑤ c'est le statut de l'ANFRAGE, jamais celui de la Rückzahlung", async () => {
    mitZwei("eingereicht", "abgelehnt");
    // une Rückforderung « storniert » : le premier verrou (bereits angefordert) laisse passer,
    // donc seul le statut de l'Anfrage peut encore refuser. Un mutant qui lirait `r.status`
    // ici trouverait « storniert » et écrirait.
    MEM["state:fuelreq"].rueckzahlungen = [{ id: "rz-alt", anfrageId: "an-ks03", maId: MA.id,
      betrag: 25, status: "storniert", createdAt: T }];
    await expect(anfordern()).rejects.toThrow(/nur für eine genehmigte Anfrage/);
    expect(geschrieben()).toBe(1);   // la storniert d'avant, et rien de plus
  });

  it("⑥ AUS : aucun de ces refus n'existe — la clé seule les tient", async () => {
    _readFromFuerBank({});
    mitZwei("eingereicht", "angenommen");
    await expect(anfordern()).resolves.toMatchObject({ anfrageId: "an-ks03", status: "offen" });
    mitZwei("genehmigt", "abgelehnt");
    await expect(anfordern()).resolves.toMatchObject({ anfrageId: "an-ks03" });
  });
});
