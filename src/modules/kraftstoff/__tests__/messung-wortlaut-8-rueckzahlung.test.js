// 03.09.2026 · MESUREUR (Sonnet) · Wortlaut 8 — KRAFTSTOFF-RUECKZAHLUNG.
//
// docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md rendait la regle n8 « SANS AUCUNE
// PREUVE » (0 citation « Wortlaut 8 » trouvee par git grep dans src). Mesure :
// LE FAIT SE REPRODUIT DEJA, la regle est prouvee par des portes reelles
// (logic.test.js « Bloc 17 », audit.storno-kraftstoff.test.js, le cycle
// rueckzahlungAnfordern/Erledigen de szenario.03-kraftstoff.test.js et
// agenten-kraftstoff-spur.test.js) — SEUL le detecteur mecanique de
// l abdeckung ne la voit pas : repository.js cite la regle sous la forme
// « Wortlaut 23.07 (8) » (date . revision), et la regex de
// scripts/v10/loi/wortlaut-abdeckung.mjs (`Wortlaut ((n°|no) ?)?[0-9]{1,3}`)
// capture alors « 23 », jamais « 8 ». Ce banc cite le numero SEUL, a la forme
// que la regex attend, et rejoue le TEXTE ENTIER de la regle (a)(b)(c) —
// « le carburant DEJA ENVOYE a un Mitarbeiter doit etre REMBOURSE par lui
// quand (a) son Schicht a ete STORNIERT, (b) c est devenu une AUSFALLSCHICHT,
// ou (c) le Mitarbeiter n est PAS ALLE au Schicht. Ameliorer le systeme :
// detection automatique + demande de remboursement + suivi jusqu au
// remboursement. » — par les portes reelles du repository, jamais par une
// relecture du code. Wortlaut 8.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { rueckzahlungsFaelle } from "../logic.js";
import { kraftstoffRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const ANNA = { id: "ma-anna-w8", name: "Anna Muster" };
const TAG = "10.08-16.08";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const journal = () => verlaufListe("kraftstoff");
const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });

const woche = (status, name = ANNA.name) => ({
  tag: TAG, monday: "10.08.2026",
  blocks: [{
    titles: ["Baustelle W8", "", "", "", "", "", ""],
    days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00", kunde: "DB", anr: "A-1", status })),
    pers: [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" })) }],
  }],
});

describe("Wortlaut 8 — KRAFTSTOFF-RUECKZAHLUNG : les trois motifs (a)(b)(c) sont detectes", () => {
  it("(a) Schicht STORNIERT → candidat au remboursement", () => {
    const anfrage = { id: "a-w8", name: ANNA.name, schichtId: `${TAG}_0_2_0`, status: "angenommen", betragFreigegeben: 42 };
    const f = rueckzahlungsFaelle({ anfragen: [anfrage], weeks: [woche("Storniert")], rueckzahlungen: [] });
    expect(f[0].grund).toBe("storniert");
  });

  it("(b) devenu une AUSFALLSCHICHT (bezahlt et unbezahlt) → candidat au remboursement", () => {
    const anfrage = { id: "a-w8", name: ANNA.name, schichtId: `${TAG}_0_2_0`, status: "angenommen", betragFreigegeben: 42 };
    for (const status of ["Ausfallschicht bezahlt", "Ausfallschicht unbezahlt"]) {
      const f = rueckzahlungsFaelle({ anfragen: [anfrage], weeks: [woche(status)], rueckzahlungen: [] });
      expect(f[0].grund, status).toBe("ausfall");
    }
  });

  it("(c) le Mitarbeiter n est PAS ALLE au Schicht (un autre nom occupe la ligne) → candidat", () => {
    const anfrage = { id: "a-w8", name: ANNA.name, schichtId: `${TAG}_0_2_0`, status: "angenommen", betragFreigegeben: 42 };
    const f = rueckzahlungsFaelle({ anfragen: [anfrage], weeks: [woche("", "Quelqu un d autre")], rueckzahlungen: [] });
    expect(f[0].grund).toBe("nicht_erschienen");
  });
});

describe("Wortlaut 8 — « ameliorer le systeme » : detection automatique + demande + suivi jusqu au remboursement, par les portes reelles", () => {
  it("le cycle complet laisse ses deux lignes au Verlauf et clot la demande", async () => {
    // L argent est deja PARTI (l acceptation reelle du repository, pas une fixture).
    const anfrage = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Baustelle W8", betragVorschlag: 42 });
    await kraftstoffRepository.annehmen({
      anfrageId: anfrage.id, betragFreigegeben: 42, notiz: "ok", bearbeiter: "Kraftstoff-Manager" });

    // DETECTION AUTOMATIQUE (pure, sur le plan reel de la semaine) : Schicht storniert.
    const angenommen = { id: anfrage.id, name: ANNA.name, schichtId: `${TAG}_0_0_0`, status: "angenommen", betragFreigegeben: 42 };
    const cas = rueckzahlungsFaelle({ anfragen: [angenommen], weeks: [woche("Storniert")], rueckzahlungen: [] });
    expect(cas, "la detection automatique doit trouver le cas").toHaveLength(1);
    expect(cas[0].grund).toBe("storniert");

    // DEMANDE DE REMBOURSEMENT, par la vraie porte du repository.
    const rz = await kraftstoffRepository.rueckzahlungAnfordern({
      anfrageId: anfrage.id, maId: ANNA.id, maName: ANNA.name,
      betrag: cas[0].betrag, grund: cas[0].grundLabel, bearbeiter: "Kraftstoff-Manager" });
    expect(rz.status).toBe("offen");
    const demandeLog = (await journal()).find((e) => e.aktion === "rueckzahlung_angefordert" && e.ref === rz.id);
    expect(demandeLog, "la demande doit tracer (n158)").toBeTruthy();
    expect(demandeLog.details.betrag).toMatch(/42/);
    const notifMa = await glockeMa(ANNA.id);
    expect(notifMa.some((n) => n.prioritaet === "kritisch" && /zur.ckzahlen/i.test(n.titel || n.text || "")),
      "le Mitarbeiter est notifie, en kritisch").toBe(true);

    // SUIVI JUSQU AU REMBOURSEMENT.
    await kraftstoffRepository.rueckzahlungErledigen({ id: rz.id, art: "zurückgezahlt" });
    const S = MEM["state:fuelreq"];
    const close = (S.rueckzahlungen || []).find((r) => r.id === rz.id);
    expect(close.status, "la demande est close une fois remboursee").not.toBe("offen");
    const suiviLog = (await journal()).find((e) => e.aktion === "rueckzahlung_erledigt" && e.ref === rz.id);
    expect(suiviLog, "le remboursement effectif doit tracer (n158)").toBeTruthy();
    expect(suiviLog.details.mitarbeiter).toBe(ANNA.name);
  });
});
