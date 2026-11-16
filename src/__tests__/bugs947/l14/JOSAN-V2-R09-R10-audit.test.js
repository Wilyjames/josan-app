// ============================================================
//  BUGS-947 / L14 — LE REGISTRE DES NON-CONFORMITES : LA REOUVERTURE ET LA
//  VERIFICATION D'EFFICACITE PERIMEE.
//
//  JOSAN-V2-R09 — rouvrir n'annulait que `abschluss`. L'efficacite verifiee de
//    la cloture restait debout : le dossier se refermait aussitot sans aucun
//    controle neuf, n'apparaissait dans aucune file et l'Audit-Probe le
//    declarait verifie.
//  JOSAN-V2-R10 — une verification qui conclut NON ne se perimait jamais. Une
//    mesure neuve declaree faite apres elle ne changeait rien : statut
//    « wirksamkeit_fehlgeschlagen » a vie, aucune file ne reclamait le second
//    controle, et la cloture restait impossible pour toujours.
//  S040-1 — trois portes (verification, correction declaree, retrait de mesure)
//    ignoraient `abschluss` : un dossier CLOS se laissait modifier pendant que
//    `nkStatus` continuait d'annoncer « geschlossen ».
//  S040-2 — l'absence de l'avis d'efficacite rendait le refus « ohne_wesentlich »,
//    une phrase sur la question « wesentlich » de l'Auftraggeber.
//  S040-3 — l'identifiant de la cloche d'efficacite etait fixe par dossier : un
//    second echec identique ne se signalait pas comme neuf.
//  S039-7 — le jour se prenait en UTC : entre 00:00 et 02:00 a Berlin, une
//    echeance d'hier n'etait pas en retard et une saisie tombait la veille.
//
//  DONNEES INVENTEES : « Theo Muster », « Gerda Muster », « Musterstadt ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo, notificationsRepository } from "../../../modules/notifications/repository.js";
import {
  nichtkonformitaetenRepository as REG, nkStatus, nkOffeneSchritte, nkFuerProbe,
  nkFehlendeSchritte, nkWirksamkeitVeraltet, NK_REFUS,
} from "../../../lib/audit/nichtkonformitaeten.js";

const ZIEL = { art: "akte", id: "AKTE-2026-0042", bezeichnung: "Musterstadt Hbf" };
const T = (h) => `2026-10-0${h}T08:00:00.000Z`;

const erfassen = () => REG.erfassen({
  herkunft: "kontrolle", herkunftRef: "KON-1", ziel: ZIEL,
  titel: "GSM-R-Gerat fehlte bei der Kontrolle", jetzt: T(1),
});

// AUD-D15-002 (04.11.2026) : la clôture attend les étapes R13 (Bewertung, Sofortmaßnahme, cinq Warum) —
// les dossiers que ce banc mène à la clôture les portent ; ce qu'il mesure (réouverture, refus) ne change pas.
async function sechsSchritte(id, jetzt) {
  await REG.bewerten({ id, schwere: "gering", wesentlich: false, jetzt });
  await REG.sofortmassnahme({ id, text: "Sofort gesichert", jetzt });
  await REG.ursacheFesthalten({ id, warum: ["W1", "W2", "W3", "W4", "W5"], ergebnis: "Ursache", jetzt });
}
/** Un dossier mene jusqu'a la cloture. */
async function bisGeschlossen() {
  const { nichtkonformitaet: n } = await erfassen();
  await sechsSchritte(n.id, T(1));
  const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "Gerat nachgeliefert",
    verantwortlich: "Theo Muster", frist: "2026-10-10", jetzt: T(2) });
  await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, jetzt: T(3) });
  await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto", jetzt: T(4) });
  await REG.schliessen({ id: n.id, jetzt: T(5) });
  return { id: n.id, massnahmeId: m.massnahme.id };
}

const dossier = async (id) => (await sGet("state:nichtkonformitaeten", []))
  .find((x) => x && x.id === id);

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: "Gerda Muster", drole: "chefin" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

// ------------------------------------------------------------
describe("JOSAN-V2-R09 — rouvrir annule tout ce que la cloture supposait pose", () => {
  it("l'efficacite verifiee ne survit pas a la reouverture", async () => {
    const { id } = await bisGeschlossen();
    const auf = await REG.wiedereroeffnen({ id, grund: "Derselbe Mangel ist wieder aufgetreten", jetzt: T(6) });
    expect(auf.nichtkonformitaet.wirksamkeit, "① l efficacite est annulee").toBeNull();
    expect(auf.nichtkonformitaet.status, "② le dossier retombe a l etape d avant")
      .toBe("korrektur_gemeldet");
    expect(auf.nichtkonformitaet.fehlendeSchritte, "③ et la verification est reclamee")
      .toContain("wirksamkeit");
  });

  it("le dossier rouvert NE SE REFERME PAS sans un controle neuf", async () => {
    const { id } = await bisGeschlossen();
    await REG.wiedereroeffnen({ id, grund: "Derselbe Mangel ist wieder aufgetreten", jetzt: T(6) });
    const r = await REG.schliessen({ id, jetzt: T(7) });
    expect(r.refus, "la cloche de la cloture refuse").toBeTruthy();
    expect(r.refus.code).toBe("wirksamkeit_offen");
  });

  it("le dossier rouvert REVIENT dans la file de decision", async () => {
    const { id } = await bisGeschlossen();
    await REG.wiedereroeffnen({ id, grund: "Derselbe Mangel ist wieder aufgetreten", jetzt: T(6) });
    const s = nkOffeneSchritte([await dossier(id)], { jetzt: T(7) });
    expect(s.wirksamkeitOffen.map((x) => x.id), "il attend sa verification").toEqual([id]);
  });

  it("l'Audit-Probe ne le declare plus verifie", async () => {
    const { id } = await bisGeschlossen();
    await REG.wiedereroeffnen({ id, grund: "Derselbe Mangel ist wieder aufgetreten", jetzt: T(6) });
    const p = nkFuerProbe([await dossier(id)], { ziel: ZIEL })[0];
    expect(p.wirksamkeitGeprueft).toBe(false);
    expect(p.korrekturGemeldet, "la correction declaree, elle, reste un fait").toBe(true);
  });

  it("apres un controle NEUF, la cloture redevient possible", async () => {
    const { id } = await bisGeschlossen();
    await REG.wiedereroeffnen({ id, grund: "Derselbe Mangel ist wieder aufgetreten", jetzt: T(6) });
    const v = await REG.wirksamkeitPruefen({ id, wirksam: true, nachweis: "Zweites Foto", jetzt: T(7) });
    expect(v.refus).toBeFalsy();
    const z = await REG.schliessen({ id, jetzt: T(8) });
    expect(z.refus).toBeFalsy();
    expect(z.nichtkonformitaet.status).toBe("geschlossen");
  });
});

// ------------------------------------------------------------
describe("JOSAN-V2-R10 — un NON se perime quand une mesure neuve est declaree faite", () => {
  /** Un dossier dont la premiere verification a conclu NON. */
  async function bisNichtWirksam() {
    const { nichtkonformitaet: n } = await erfassen();
    const m1 = await REG.massnahmeHinzufuegen({ id: n.id, text: "Erster Versuch",
      verantwortlich: "Theo Muster", frist: "2026-10-10", jetzt: T(2) });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m1.massnahme.id, jetzt: T(3) });
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: false, nachweis: "Foto", jetzt: T(4) });
    return n.id;
  }

  it("le NON tient tant qu'aucune mesure neuve n'est declaree faite", async () => {
    const id = await bisNichtWirksam();
    const n = await dossier(id);
    expect(nkWirksamkeitVeraltet(n), "rien de neuf : le controle vaut encore").toBe(false);
    expect(nkStatus(n)).toBe("wirksamkeit_fehlgeschlagen");
  });

  it("une mesure neuve DECLAREE FAITE apres le NON le perime", async () => {
    const id = await bisNichtWirksam();
    const m2 = await REG.massnahmeHinzufuegen({ id, text: "Zweiter Versuch",
      verantwortlich: "Theo Muster", frist: "2026-10-20", jetzt: T(5) });
    // Posee seulement : le controle d avant vaut encore.
    expect(nkWirksamkeitVeraltet(await dossier(id)), "① posee, pas declaree faite").toBe(false);
    await REG.korrekturMelden({ id, massnahmeId: m2.massnahme.id, jetzt: T(6) });
    const n = await dossier(id);
    expect(nkWirksamkeitVeraltet(n), "② declaree faite APRES le NON : perime").toBe(true);
    expect(nkStatus(n), "③ le dossier attend un controle, il n a plus echoue")
      .toBe("korrektur_gemeldet");
    expect(nkFehlendeSchritte(n), "④ et la verification est reclamee").toContain("wirksamkeit");
  });

  it("le dossier perime REVIENT dans la file de decision", async () => {
    const id = await bisNichtWirksam();
    // Avant : la file ne le reclamait pas (elle exige `!n.wirksamkeit`).
    const m2 = await REG.massnahmeHinzufuegen({ id, text: "Zweiter Versuch",
      verantwortlich: "Theo Muster", frist: "2026-10-20", jetzt: T(5) });
    await REG.korrekturMelden({ id, massnahmeId: m2.massnahme.id, jetzt: T(6) });
    const s = nkOffeneSchritte([await dossier(id)], { jetzt: T(7) });
    expect(s.wirksamkeitOffen.map((x) => x.id)).toEqual([id]);
  });

  it("la cloture refuse avec le mot juste : « offen », non « fehlgeschlagen »", async () => {
    const id = await bisNichtWirksam();
    expect((await REG.schliessen({ id, jetzt: T(5) })).refus.code,
      "① sans rien de neuf : l echec").toBe("wirksamkeit_fehlgeschlagen");
    const m2 = await REG.massnahmeHinzufuegen({ id, text: "Zweiter Versuch",
      verantwortlich: "Theo Muster", frist: "2026-10-20", jetzt: T(5) });
    await REG.korrekturMelden({ id, massnahmeId: m2.massnahme.id, jetzt: T(6) });
    expect((await REG.schliessen({ id, jetzt: T(7) })).refus.code,
      "② mesure neuve declaree faite : la verification est DUE").toBe("wirksamkeit_offen");
  });

  it("une mesure RETIREE ne perime rien", async () => {
    const id = await bisNichtWirksam();
    const m2 = await REG.massnahmeHinzufuegen({ id, text: "Zweiter Versuch",
      verantwortlich: "Theo Muster", frist: "2026-10-20", jetzt: T(5) });
    await REG.korrekturMelden({ id, massnahmeId: m2.massnahme.id, jetzt: T(6) });
    await REG.massnahmeZurueckziehen({ id, massnahmeId: m2.massnahme.id,
      grund: "Doppelt erfasst", jetzt: T(7) });
    expect(nkWirksamkeitVeraltet(await dossier(id)), "retiree : elle ne tient plus rien").toBe(false);
  });

  it("une verification CONFIRMEE ne se perime jamais", async () => {
    const { id, massnahmeId } = await bisGeschlossen();
    await REG.wiedereroeffnen({ id, grund: "Pruefung", jetzt: T(6) });
    await REG.wirksamkeitPruefen({ id, wirksam: true, nachweis: "Foto", jetzt: T(7) });
    expect(nkWirksamkeitVeraltet(await dossier(id))).toBe(false);
    expect(massnahmeId).toBeTruthy();
  });
});

// ------------------------------------------------------------
describe("S040-1 — un dossier CLOS ne se laisse plus modifier", () => {
  it("la verification d'efficacite est refusee", async () => {
    const { id } = await bisGeschlossen();
    const r = await REG.wirksamkeitPruefen({ id, wirksam: false, nachweis: "Foto", jetzt: T(6) });
    expect(r.refus.code).toBe("schon_geschlossen");
    expect((await dossier(id)).wirksamkeit.wirksam, "le verdict d avant est intact").toBe(true);
    expect(nkStatus(await dossier(id))).toBe("geschlossen");
  });

  it("la correction declaree est refusee", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    await sechsSchritte(n.id, T(1));
    const m1 = await REG.massnahmeHinzufuegen({ id: n.id, text: "Eins",
      verantwortlich: "Theo Muster", frist: "2026-10-10", jetzt: T(2) });
    const m2 = await REG.massnahmeHinzufuegen({ id: n.id, text: "Zwei",
      verantwortlich: "Theo Muster", frist: "2026-10-11", jetzt: T(2) });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m1.massnahme.id, jetzt: T(3) });
    // 27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, Punkt 3) : la verification
    // attend que TOUTES les mesures soient declarees faites. Le dossier ne se
    // fermait plus ici avec m2 ouverte ; on retire m2 avant de verifier — elle
    // reste au dossier, et le refus mesure est toujours celui de la CLOTURE
    // (la porte juge `abschluss` avant `schon_zurueckgezogen`).
    await REG.massnahmeZurueckziehen({ id: n.id, massnahmeId: m2.massnahme.id, grund: "Doppelt", jetzt: T(3) });
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto", jetzt: T(4) });
    await REG.schliessen({ id: n.id, jetzt: T(5) });
    expect(nkStatus(await dossier(n.id)), "premisse : le dossier est clos").toBe("geschlossen");
    const r = await REG.korrekturMelden({ id: n.id, massnahmeId: m2.massnahme.id, jetzt: T(6) });
    expect(r.refus.code).toBe("schon_geschlossen");
  });

  it("le retrait d'une mesure est refuse", async () => {
    const { id, massnahmeId } = await bisGeschlossen();
    const r = await REG.massnahmeZurueckziehen({ id, massnahmeId, grund: "Irrtum", jetzt: T(6) });
    expect(r.refus.code).toBe("schon_geschlossen");
    expect((await dossier(id)).massnahmen[0].zurueckgezogenAm, "la mesure est intacte").toBeFalsy();
  });

  it("apres reouverture, les trois gestes repassent", async () => {
    const { id, massnahmeId } = await bisGeschlossen();
    await REG.wiedereroeffnen({ id, grund: "Derselbe Mangel", jetzt: T(6) });
    const r = await REG.massnahmeZurueckziehen({ id, massnahmeId, grund: "Irrtum", jetzt: T(7) });
    expect(r.refus).toBeFalsy();
  });
});

// ------------------------------------------------------------
describe("S040-2 / S040-3 — le refus et la cloche de l'efficacite", () => {
  it("sans l'avis d'efficacite, le refus parle d'EFFICACITE", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const r = await REG.wirksamkeitPruefen({ id: n.id, nachweis: "Foto", jetzt: T(4) });
    expect(r.refus.code).toBe("ohne_wirksam");
    expect(r.refus.text, "et non la phrase sur le « wesentlich » de l Auftraggeber")
      .toBe(NK_REFUS.ohne_wirksam);
    expect(r.refus.text).not.toBe(NK_REFUS.ohne_wesentlich);
    expect(r.refus.text, "le libelle ne parle plus de l Auftraggeber")
      .not.toMatch(/Auftraggeber/);
  });

  it("deux controles identiques font DEUX cloches distinctes", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m1 = await REG.massnahmeHinzufuegen({ id: n.id, text: "Eins",
      verantwortlich: "Theo Muster", frist: "2026-10-10", jetzt: T(2) });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m1.massnahme.id, jetzt: T(3) });
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: false, nachweis: "Foto", jetzt: T(4) });
    const m2 = await REG.massnahmeHinzufuegen({ id: n.id, text: "Zwei",
      verantwortlich: "Theo Muster", frist: "2026-10-20", jetzt: T(5) });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m2.massnahme.id, jetzt: T(6) });
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: false, nachweis: "Foto", jetzt: T(7) });
    const ids = new Set((await notificationsRepository.meldungenVomTyp(["nichtkonformitaet"]))
      .filter((x) => x && String(x.id).includes("nk-wirksam:"))
      .map((x) => String(x.id).replace(/:[a-z]+$/, "")));
    expect(ids.size, "le second echec n est pas confondu avec le premier")
      .toBeGreaterThanOrEqual(2);
  });
});

// ------------------------------------------------------------
describe("S039-7 — le jour de l'entreprise est celui de BERLIN", () => {
  it("une echeance d'hier est en retard des 00:30 a Berlin", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    await REG.massnahmeHinzufuegen({ id: n.id, text: "Nachliefern",
      verantwortlich: "Theo Muster", frist: "2026-10-07", jetzt: T(2) });
    // 2026-10-07T22:30Z = 08.10.2026 00:30 a Berlin : le 07 est hier.
    const s = nkOffeneSchritte([await dossier(n.id)], { jetzt: "2026-10-07T22:30:00.000Z" });
    expect(s.stichtag, "le jour est celui de Berlin").toBe("2026-10-08");
    expect(s.fristUeberschritten.map((x) => x.frist), "l echeance d hier est en retard")
      .toEqual(["2026-10-07"]);
  });

  it("une NK saisie a 00:30 a Berlin tombe dans le BON mois pour l'Audit-Probe", async () => {
    // 2026-09-30T22:30Z = 01.10.2026 00:30 a Berlin.
    const { nichtkonformitaet: n } = await REG.erfassen({
      herkunft: "kontrolle", herkunftRef: "KON-9", ziel: ZIEL,
      titel: "Nach Mitternacht erfasst", jetzt: "2026-09-30T22:30:00.000Z",
    });
    const oktober = nkFuerProbe([await dossier(n.id)],
      { ziel: ZIEL, zeitraum: { von: "2026-10-01", bis: "2026-10-31" } });
    expect(oktober.map((x) => x.id), "elle est d octobre, le mois de Berlin").toEqual([n.id]);
    const september = nkFuerProbe([await dossier(n.id)],
      { ziel: ZIEL, zeitraum: { von: "2026-09-01", bis: "2026-09-30" } });
    expect(september, "et pas de septembre").toEqual([]);
  });
});
