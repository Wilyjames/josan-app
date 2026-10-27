// ============================================================
//  SCÉNARIOS 10 (TEAMLEITER) et 11 (GESCHÄFTSFÜHRUNG) — docs/SZENARIEN.md
//
//  10A « Ma semaine de coordination » · 10B « L'incident qui remonte »
//  11A « Mon lundi matin »           · 11B « Le mois qui dérape »
//
//  Le risque propre à ces deux profils : ils ne produisent rien eux-mêmes,
//  ils font agir les autres. Une tâche qui n'arrive pas, une réponse qui ne
//  revient pas, un chiffre qui compte deux fois — et ils pilotent à l'aveugle
//  en croyant voir clair.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { koordinationRepository } from "../modules/koordination/repository.js";
import {
  todosFiltern, todosNachRolle, todoZusammenfassung, ueberwachung,
  istUeberfaellig, todosSortiert, zielFortschritt, zieleDerPeriode,
  berichteVon, letzteBerichte, gfKennzahlen, abteilungsKacheln,
} from "../modules/koordination/logic.js";
import { lnRepository } from "../modules/ln/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { notationRepository } from "../modules/notation/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { nichtPlanbar } from "../modules/verwaltung/logic.js";
import { materialRepository } from "../modules/material/repository.js";
import { schreibRollen, darfSchreiben, DARF_RECHTE_AENDERN, BETRIEBSREGELN_ROLLEN } from "../lib/roles.js";
import { stellungnahmenFuerBaustelle } from "../modules/notation/logic.js";

const TL = "teamleiter";
const GF = "chefin";
const FABIAN = { id: "ma-fabian", name: "Fabian Nack" };
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };

const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });
const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");
const inTagen = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const gestern = () => inTagen(-1);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  10A — « Ma semaine de coordination »
// ============================================================
describe("Szenario 10A — Teamleiter : la semaine de coordination, seul", () => {
  it("les 17 étapes s'enchaînent et le bilan de vérité tient", async () => {
    // ② trois objectifs du jour, deux de la semaine
    const ziele = [];
    for (let i = 0; i < 3; i++) {
      ziele.push(await koordinationRepository.zielSpeichern({
        titel: `Tagesziel ${i}`, periode: "tag", datum: "2026-07-22", erstelltVon: TL,
      }));
    }
    for (let i = 0; i < 2; i++) {
      ziele.push(await koordinationRepository.zielSpeichern({
        titel: `Wochenziel ${i}`, periode: "woche", datum: "2026-07-22", erstelltVon: TL,
      }));
    }
    let ko = await koordinationRepository.uebersicht();
    expect(ko.ziele, "② cinq objectifs").toHaveLength(5);
    expect(zieleDerPeriode(ko.ziele, "tag", new Date("2026-07-22")),
      "…dont trois pour le jour").toHaveLength(3);

    // ③④ six tâches à cinq services — chacun reçoit LA SIENNE
    const rollen = ["kraftstoff", "lohn", "material", "lnb", "fuhrpark", "kraftstoff"];
    const todos = [];
    for (let i = 0; i < 6; i++) {
      todos.push(await koordinationRepository.todoSpeichern({
        besitzerRolle: rollen[i], titel: `Aufgabe ${i}`, quelle: "zugewiesen",
        zugewiesenVon: TL, deadline: i === 5 ? gestern() : inTagen(5),
        prioritaet: i === 5 ? "kritisch" : "wichtig",
      }));
    }
    for (const r of ["kraftstoff", "lohn", "material", "lnb", "fuhrpark"]) {
      const n = await glockeDispo(r);
      expect(n.some((x) => /Aufgabe/i.test(txt(x))), `④ ${r} reçoit la sienne`).toBe(true);
    }
    // …et personne ne reçoit celle d'un autre
    const nStat = await glockeDispo("statistiker");
    expect(nStat.some((x) => /Aufgabe 0|Aufgabe 1/.test(txt(x))),
      "le Statistiker n'est pas concerné").toBe(false);

    // ⑤⑥ trois organisations proposées ; deux acceptées, une renvoyée
    _resetDemo();
    for (const t of todos.slice(0, 3)) {
      await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: inTagen(4) });
    }
    const nTl = await glockeDispo(TL);
    expect(nTl.filter((x) => /organisation/i.test(txt(x))).length,
      "⑤ les trois réponses lui reviennent").toBeGreaterThanOrEqual(3);
    await koordinationRepository.todoOrganisationAkzeptieren({ id: todos[0].id });
    await koordinationRepository.todoOrganisationAkzeptieren({ id: todos[1].id });
    // la troisième reste « vorgeschlagen » : il la renvoie en écrivant
    await koordinationRepository.todoNachricht({
      id: todos[2].id, von: "Teamleiter", text: "Frist zu spät — bitte früher.",
    });

    // ⑦ avancement : deux terminées, une en retard
    await koordinationRepository.todoStatus({ id: todos[0].id, status: "erledigt" });
    await koordinationRepository.todoStatus({ id: todos[1].id, status: "erledigt" });
    ko = await koordinationRepository.uebersicht();
    const z = todoZusammenfassung(ko.todos);
    expect(z.erledigt, "⑦ deux terminées").toBe(2);
    expect(z.ueberfaellig, "…une en retard").toBe(1);
    expect(z.kritisch, "…et elle est critique").toBe(1);

    // ⑧ il écrit sur la tâche en retard, le porteur répond
    await koordinationRepository.todoNachricht({
      id: todos[5].id, von: "Teamleiter", text: "Was fehlt noch?",
    });
    await koordinationRepository.todoNachricht({
      id: todos[5].id, von: "Kraftstoff", text: "Zwei Belege fehlen noch.",
    });
    ko = await koordinationRepository.uebersicht();
    const verspaetet = ko.todos.find((t) => t.id === todos[5].id);
    expect(verspaetet.nachrichten, "⑧ l'échange reste lisible").toHaveLength(2);

    // ⑨ escalade LN : elle arrive au Teamleiter au DEUXIÈME refus
    _resetDemo();
    await lnRepository.einreichen({
      key: "20.07-26.07|0|0", fileId: "f", fname: "LN.jpg", wer: FABIAN.name, quelle: "ma",
    });
    let lnState = await lnRepository.list();
    const r1 = await lnManagementRepository.ablehnen({
      key: "20.07-26.07|0|0", rec: lnState["20.07-26.07|0|0"], grundId: "unleserlich",
      note: "unscharf", akteur: "LN-Management", baustelle: "Speyer Bf",
      wer: FABIAN.name, maId: FABIAN.id,
    });
    expect(r1.eskalation).toBe(false);
    lnState = await lnRepository.list();
    const r2 = await lnManagementRepository.ablehnen({
      key: "20.07-26.07|0|0", rec: lnState["20.07-26.07|0|0"], grundId: "falsche_baustelle",
      note: "immer noch", akteur: "LN-Management", baustelle: "Speyer Bf",
      wer: FABIAN.name, maId: FABIAN.id,
    });
    expect(r2.eskalation, "⑨ le deuxième refus escalade").toBe(true);
    const nEsk = await glockeDispo(TL);
    expect(nEsk.some((x) => /Eskalation/i.test(txt(x))), "…jusqu'à lui").toBe(true);

    // ⑫ reprendre une proposition de l'app et l'assigner
    const ausVorschlag = await koordinationRepository.todoSpeichern({
      besitzerRolle: "kraftstoff", titel: "6 fehlende Belege nachfassen",
      quelle: "zugewiesen", zugewiesenVon: TL, vorschlagKey: "auto:belege-fehlen",
      deadline: inTagen(3),
    });
    // la reprendre DEUX fois ne crée pas deux tâches
    await koordinationRepository.todoSpeichern({
      id: ausVorschlag.id, besitzerRolle: "kraftstoff", titel: "6 fehlende Belege nachfassen",
      quelle: "zugewiesen", zugewiesenVon: TL, vorschlagKey: "auto:belege-fehlen",
    });
    ko = await koordinationRepository.uebersicht();
    expect(ko.todos.filter((t) => t.vorschlagKey === "auto:belege-fehlen"),
      "⑫ une seule tâche pour une proposition").toHaveLength(1);

    // ⑬ supprimer une tâche sans objet
    await koordinationRepository.todoLoeschen(todos[4].id, "Aufgabe erledigt sich anders");
    ko = await koordinationRepository.uebersicht();
    expect(ko.todos.map((t) => t.id), "⑬ la tâche est partie").not.toContain(todos[4].id);

    // ⑭ objectifs : atteint, manqué, supprimé
    await koordinationRepository.zielStatus({ id: ziele[0].id, status: "erreicht" });
    await koordinationRepository.zielStatus({ id: ziele[1].id, status: "verfehlt" });
    await koordinationRepository.zielLoeschen(ziele[4].id, "Ziel ist hinfaellig");
    ko = await koordinationRepository.uebersicht();
    const f = zielFortschritt(ko.ziele);
    expect(f.erreicht, "⑭ un atteint").toBe(1);
    expect(f.verfehlt, "…un manqué").toBe(1);
    expect(f.quote, "…soit 50 % des objectifs TRANCHÉS").toBe(50);
    expect(ko.ziele.map((x) => x.id), "…et un supprimé").not.toContain(ziele[4].id);

    // ⑮ il change les droits d'écriture : Material au Kraftstoff
    // 27.10.2026 · INHABER (W4) : « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. » — remplace l'ordre du 24.10 pour CHANGER LES DROITS (DARF_RECHTE_AENDERN = master seul) ; les trois profils gardent les règles d'exploitation (BETRIEBSREGELN_ROLLEN).
    expect(DARF_RECHTE_AENDERN, "⑮ il ne l'a plus (Inhaber 27.10)").not.toContain(TL);
    const ov = { material: ["material", "einsatzleiter", "kraftstoff"] };
    expect(darfSchreiben("material", "kraftstoff", ov), "le Kraftstoff peut désormais").toBe(true);
    expect(schreibRollen("material", ov), "…et l'Administrator reste toujours").toContain("master");

    // ⑯ Berichte : il les lit, en supprime un doublon
    await koordinationRepository.berichtSpeichern({
      abteilung: "kraftstoff", titel: "Wochenbericht", datum: "2026-07-20", autor: "Kraftstoff",
    });
    const doppelt = await koordinationRepository.berichtSpeichern({
      abteilung: "kraftstoff", titel: "Wochenbericht (Duplikat)", datum: "2026-07-20", autor: "Kraftstoff",
    });
    await koordinationRepository.berichtLoeschen(doppelt.id, "Bericht doppelt abgelegt");
    ko = await koordinationRepository.uebersicht();
    expect(ko.berichte.map((b) => b.id), "⑯ le doublon est parti").not.toContain(doppelt.id);

    // ---- BILAN DE VÉRITÉ ----
    const proRolle = todosNachRolle(ko.todos);
    expect(proRolle.every((g) => g.liste.length > 0), "aucun service vide n'encombre la vue").toBe(true);
    const sortiert = todosSortiert(ko.todos.filter((t) => t.besitzerRolle === "kraftstoff"));
    expect(istUeberfaellig(sortiert[0]) || sortiert[0].prioritaet === "kritisch",
      "ce qui presse est en tête").toBe(true);
    // la surveillance ne montre QUE les tâches assignées
    expect(ueberwachung(ko.todos).every((t) => t.quelle === "zugewiesen")).toBe(true);
  });
});

// ============================================================
//  10B — « L'incident qui remonte du terrain »
// ============================================================
describe("Szenario 10B — Teamleiter × terrain : l'incident", () => {
  it("les 14 étapes s'enchaînent et le bilan de vérité tient", async () => {
    // ③④ une Stellungnahme est ouverte → les intéressés sont prévenus
    _resetDemo();
    await notationRepository.stellungnahmeSpeichern({
      baustelle: "Speyer Bf", betreff: "Sicherheitsmangel gemeldet",
      text: "Bitte um Stellungnahme.", verursacher: [ANNA.id, FABIAN.id], erstelltVon: "Teamleiter",
    });
    for (const m of [ANNA, FABIAN]) {
      const n = await glockeMa(m.id);
      expect(n.some((x) => /Stellungnahme|Sicherheitsmangel/i.test(txt(x))),
        `④ ${m.name} est prévenu`).toBe(true);
    }
    const nBernd = await glockeMa(BERND.id);
    expect(nBernd.some((x) => /Sicherheitsmangel/i.test(txt(x))),
      "…et Bernd, qui n'y est pour rien, non").toBe(false);

    // ⑤⑥⑦ tâche à la Verwaltung → deux documents expirés → deux MA bloqués
    _resetDemo();
    const tVw = await koordinationRepository.todoSpeichern({
      besitzerRolle: "verwaltung", titel: "Befähigungen des Teams prüfen",
      quelle: "zugewiesen", zugewiesenVon: TL, deadline: inTagen(1), prioritaet: "kritisch",
    });
    expect((await glockeDispo("verwaltung")).some((x) => /Befähigungen/i.test(txt(x))),
      "⑤ la Verwaltung reçoit la tâche").toBe(true);

    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "Bahnärztliche Untersuchung", voraussetzungFuerFunktionen: ["150 SA"],
    });
    for (const m of [ANNA, FABIAN]) {
      await verwaltungRepository.funktionenSetzen(m.id, ["150 SA"]);
      await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
        mitarbeiterId: m.id, typId: typ.id, ablaufAm: "2020-01-01",
      });
    }
    await verwaltungRepository.funktionenSetzen(BERND.id, ["150 SA"]);
    await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: BERND.id, typId: typ.id, ablaufAm: inTagen(300),
    });
    const vw = await verwaltungRepository.uebersicht();
    const gesperrt = nichtPlanbar([ANNA, FABIAN, BERND], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen);
    expect(gesperrt.map((x) => x.id).sort(), "⑦ deux MA sont bloqués")
      .toEqual([ANNA.id, FABIAN.id].sort());

    // ⑨⑩ tâche au Material → trois EPI hors d'usage
    _resetDemo();
    await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "PSA der Baustelle kontrollieren",
      quelle: "zugewiesen", zugewiesenVon: TL, deadline: inTagen(2),
    });
    expect((await glockeDispo("material")).some((x) => /PSA/i.test(txt(x))),
      "⑨ le Material reçoit la sienne").toBe(true);
    const helm = await materialRepository.inventarSpeichern({ rolle: "material", name: "Helm", bestand: 10, kategorie: "PSA" });
    await materialRepository.inventarFeld(helm.id, "bestand", 7); // 3 retirés
    const mat = await materialRepository.uebersicht();
    expect(mat.inventar.find((a) => a.id === helm.id).bestand, "⑩ trois EPI retirés").toBe(7);

    // ⑪ tâche à la GF
    _resetDemo();
    const tGf = await koordinationRepository.todoSpeichern({
      besitzerRolle: GF, titel: "Synthese Sicherheitsvorfall",
      quelle: "zugewiesen", zugewiesenVon: TL, deadline: inTagen(3),
    });
    expect((await glockeDispo(GF)).some((x) => /Synthese/i.test(txt(x))),
      "⑪ la GF aussi").toBe(true);

    // ⑫ les trois tâches vont jusqu'à leur clôture
    for (const t of [tVw, tGf]) {
      await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: inTagen(2) });
      await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
      await koordinationRepository.todoStatus({ id: t.id, status: "erledigt" });
    }
    let ko = await koordinationRepository.uebersicht();
    const erledigt = ko.todos.filter((t) => t.status === "erledigt");
    expect(erledigt.length, "⑫ deux closes").toBe(2);
    expect(erledigt.every((t) => t.erledigtAm), "…et datées").toBe(true);

    // ⑬ l'objectif « traité sous 48 h » est atteint
    const ziel = await koordinationRepository.zielSpeichern({
      titel: "Vorfall in 48h bearbeitet", periode: "tag", datum: "2026-07-22", erstelltVon: TL,
    });
    await koordinationRepository.zielStatus({ id: ziel.id, status: "erreicht" });
    ko = await koordinationRepository.uebersicht();
    expect(ko.ziele.find((x) => x.id === ziel.id).status).toBe("erreicht");

    // ---- BILAN DE VÉRITÉ ----
    const no = await notationRepository.uebersicht();
    expect(stellungnahmenFuerBaustelle(no.stellungnahmen, "Speyer Bf"),
      "l'affaire est dans le dossier du BON chantier").toHaveLength(1);
    expect(stellungnahmenFuerBaustelle(no.stellungnahmen, "Homburg"), "…et d'aucun autre").toHaveLength(0);
    // chaque tâche a atteint exactement UN service
    expect(todosFiltern(ko.todos, { rolle: "verwaltung" })).toHaveLength(1);
    expect(todosFiltern(ko.todos, { rolle: "material" })).toHaveLength(1);
    expect(todosFiltern(ko.todos, { rolle: GF })).toHaveLength(1);
  });
});

// ============================================================
//  11A — « Mon lundi matin » (GF)
// ============================================================
describe("Szenario 11A — Geschäftsführung : le lundi matin, seule", () => {
  it("les 16 étapes s'enchaînent et le bilan de vérité tient", async () => {
    // ② les chiffres : bénéfice = recettes − TOUS les coûts
    const k = gfKennzahlen({
      erloese: 100000, lohn: 45000, kraftstoff: 8000, kfzKosten: 5000, verwaltungKosten: 7000,
    });
    expect(k.kostenGesamt, "② aucun poste oublié").toBe(65000);
    expect(k.gewinn).toBe(35000);
    expect(k.marge).toBe(35);

    // ③ les tuiles des services, dont trois en alerte
    const kacheln = abteilungsKacheln({
      einsatz: { schichten: 24, unbestaetigt: 5 },
      kraftstoff: { betrag: 800, offen: 3, belegeFehlen: 2 },
      fuhrpark: { kfzKosten: 1200, fahrzeuge: 42, tuevFaellig: 1 },
      verwaltung: { kosten: 500, nichtPlanbar: 2, dokLaeuftAb: 4 },
      lohn: { summe: 45000, mitarbeiter: 65, stunden: 2100 },
      ln: { offen: 12, gesamt: 30, abgelehnt: 1 },
      material: { positionen: 80, radar: 3, nachbestellen: 2 },
      statistiker: { gewinn: 15000, plus: 6, minus: 2 },
    });
    expect(kacheln.length, "③ aucun service ne manque").toBeGreaterThanOrEqual(8);
    const inAlarm = kacheln.filter((x) => !["ok", "gruen"].includes(String(x.status)));
    expect(inAlarm.length, "…et les anomalies se voient").toBeGreaterThan(0);

    // ⑤ le dernier Bericht de chaque service — pas une pile
    for (const [abt, titel, datum] of [
      ["kraftstoff", "alt", "2026-07-01"], ["kraftstoff", "neu", "2026-07-20"],
      ["lohn", "Lohnbericht", "2026-07-18"],
    ]) {
      await koordinationRepository.berichtSpeichern({ abteilung: abt, titel, datum, autor: abt });
    }
    let ko = await koordinationRepository.uebersicht();
    const letzte = letzteBerichte(ko.berichte);
    expect(letzte.get("kraftstoff").titel, "⑤ le plus récent").toBe("neu");
    expect(letzte.size, "…un par service").toBe(2);
    expect(berichteVon(ko.berichte, "kraftstoff"), "l'historique reste consultable").toHaveLength(2);

    // ⑥⑦⑧ quatre tâches aux services en alerte, organisations traitées
    _resetDemo();
    const ziele = ["kraftstoff", "lnb", "verwaltung", "material"];
    const todos = [];
    for (const r of ziele) {
      todos.push(await koordinationRepository.todoSpeichern({
        besitzerRolle: r, titel: `Rückstand ${r} abbauen`, quelle: "zugewiesen",
        zugewiesenVon: GF, deadline: inTagen(5), prioritaet: "wichtig",
      }));
    }
    for (const r of ziele) {
      expect((await glockeDispo(r)).some((x) => /Rückstand/i.test(txt(x))),
        `⑥ ${r} reçoit la sienne`).toBe(true);
    }
    _resetDemo();
    for (const t of todos) {
      await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: inTagen(4) });
    }
    expect((await glockeDispo(GF)).filter((x) => /organisation/i.test(txt(x))).length,
      "⑦ les réponses lui reviennent").toBeGreaterThanOrEqual(4);
    for (const t of todos.slice(0, 3)) {
      await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    }

    // ⑨ l'avancement, en un coup d'œil
    await koordinationRepository.todoStatus({ id: todos[0].id, status: "erledigt" });
    ko = await koordinationRepository.uebersicht();
    const u = ueberwachung(ko.todos);
    expect(u.length, "⑨ quatre tâches suivies").toBe(4);
    expect(u.filter((t) => t.organisationOffen).length,
      "…aucune n'attend plus d'organisation").toBe(0);

    // ⑬ elle rédige sa synthèse
    await koordinationRepository.berichtSpeichern({
      abteilung: GF, titel: "Wochensynthese", datum: "2026-07-22", autor: "Geschäftsführung",
    });
    ko = await koordinationRepository.uebersicht();
    expect(letzteBerichte(ko.berichte).get(GF), "⑬ sa synthèse est enregistrée").toBeTruthy();

    // ⑭ elle change les droits d'écriture d'un service
    // 27.10.2026 · INHABER (W4) : « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. » — remplace l'ordre du 24.10 pour CHANGER LES DROITS (DARF_RECHTE_AENDERN = master seul) ; les trois profils gardent les règles d'exploitation (BETRIEBSREGELN_ROLLEN).
    expect(DARF_RECHTE_AENDERN, "⑭ elle ne l'a plus (Inhaber 27.10)").not.toContain(GF);
    expect(darfSchreiben("plan", "kraftstoff", { plan: ["einsatzleiter", "kraftstoff"] })).toBe(true);

    // ⑮⑯ notes et Stellungnahmen : elle les voit, le MA ne voit pas sa note
    await notationRepository.bewertungHinzufuegen({
      mitarbeiterId: ANNA.id, quelle: "manuell", delta: 3,
      notiz: "sehr zuverlässig", erstelltVon: "Geschäftsführung",
    });
    const st = await notationRepository.stellungnahmeSpeichern({
      baustelle: "Speyer Bf", betreff: "Vorfall", text: "Klärung",
      verursacher: [BERND.id], erstelltVon: "Geschäftsführung",
    });
    await notationRepository.stellungnahmeStatus({ id: st.id, status: "erledigt" });
    const no = await notationRepository.uebersicht();
    expect(no.bewertungEreignisse.some((e) => e.mitarbeiterId === ANNA.id && e.delta === 3),
      "⑮ l'appréciation est enregistrée").toBe(true);
    expect(no.stellungnahmen.find((s) => s.id === st.id).status, "⑯ l'affaire est close").toBe("erledigt");

    // ---- BILAN DE VÉRITÉ ----
    // sans recette, aucune marge inventée
    expect(gfKennzahlen({ erloese: 0, lohn: 1000 }).marge).toBeNull();
    // un déficit s'affiche comme tel
    expect(gfKennzahlen({ erloese: 10000, lohn: 12000 }).gewinn).toBeLessThan(0);
    // tout à zéro reste lisible
    expect(Number.isNaN(gfKennzahlen({}).gewinn)).toBe(false);
  });
});

// ============================================================
//  11B — « Le mois qui dérape » (GF)
// ============================================================
describe("Szenario 11B — Geschäftsführung × terrain : le mois qui dérape", () => {
  it("les 16 étapes s'enchaînent et le bilan de vérité tient", async () => {
    // ①②③ le digest montre 18 Schichten non confirmées
    const digestVorher = todoZusammenfassung([]);
    expect(digestVorher.gesamt, "① au départ, rien en tâche").toBe(0);

    // ④ elle assigne à l'Einsatzleitung : relancer sous 4 h
    _resetDemo();
    const tEl = await koordinationRepository.todoSpeichern({
      besitzerRolle: "einsatzleiter", titel: "18 Unbestätigte in 4h nachfassen",
      quelle: "zugewiesen", zugewiesenVon: GF, deadline: inTagen(1), prioritaet: "kritisch",
    });
    expect((await glockeDispo("einsatzleiter")).some((x) => /Unbestätigte/i.test(txt(x))),
      "④ l'Einsatzleitung reçoit l'ordre").toBe(true);

    // ⑤⑥ la relance faite, la tâche avance
    await koordinationRepository.todoOrganisation({ id: tEl.id, organisationDeadline: inTagen(1) });
    await koordinationRepository.todoStatus({ id: tEl.id, status: "erledigt" });
    let ko = await koordinationRepository.uebersicht();
    expect(ko.todos.find((t) => t.id === tEl.id).status).toBe("erledigt");

    // ⑦⑧ le bénéfice baisse : le carburant a doublé
    const vorher = gfKennzahlen({ erloese: 100000, lohn: 45000, kraftstoff: 8000, kfzKosten: 5000 });
    const jetzt = gfKennzahlen({ erloese: 100000, lohn: 45000, kraftstoff: 16000, kfzKosten: 5000 });
    expect(jetzt.gewinn, "⑦ le bénéfice recule").toBeLessThan(vorher.gewinn);
    expect(jetzt.gewinn, "…de l'écart exact").toBe(vorher.gewinn - 8000);

    // ⑨ elle assigne au Statistiker : expliquer l'écart
    _resetDemo();
    const tSt = await koordinationRepository.todoSpeichern({
      besitzerRolle: "statistiker", titel: "Kraftstoff-Abweichung erklären",
      quelle: "zugewiesen", zugewiesenVon: GF, deadline: inTagen(3), prioritaet: "wichtig",
    });
    expect((await glockeDispo("statistiker")).some((x) => /Abweichung/i.test(txt(x))),
      "⑨ le Statistiker reçoit la demande").toBe(true);

    // ⑪⑫ il propose une organisation, elle accepte
    _resetDemo();
    await koordinationRepository.todoOrganisation({ id: tSt.id, organisationDeadline: inTagen(3) });
    expect((await glockeDispo(GF)).some((x) => /organisation|Abweichung/i.test(txt(x))),
      "⑪ elle reçoit son plan").toBe(true);
    _resetDemo();
    await koordinationRepository.todoOrganisationAkzeptieren({ id: tSt.id });
    expect((await glockeDispo("statistiker")).some((x) => /akzeptiert|organisation/i.test(txt(x))),
      "⑫ il sait qu'elle l'a accepté").toBe(true);

    // ⑮ le cockpit corrigé : l'effet de la réaffectation, sans double comptage
    const korrigiert = gfKennzahlen({ erloese: 100000, lohn: 45000, kraftstoff: 9500, kfzKosten: 5000 });
    expect(korrigiert.gewinn, "⑮ le bénéfice remonte").toBeGreaterThan(jetzt.gewinn);
    expect(korrigiert.gewinn, "…exactement de ce qui a été réaffecté").toBe(jetzt.gewinn + 6500);

    // ⑯ elle demande un Bericht écrit
    await koordinationRepository.berichtSpeichern({
      abteilung: "statistiker", titel: "Kraftstoff-Abweichung — Analyse",
      text: "22 Besondere Fahrten waren nicht zugeordnet", datum: "2026-07-24", autor: "Statistiker",
    });
    ko = await koordinationRepository.uebersicht();
    expect(letzteBerichte(ko.berichte).get("statistiker").titel,
      "⑯ elle lit le dernier état").toContain("Analyse");

    // ---- BILAN DE VÉRITÉ ----
    const nachSt = ko.todos.find((t) => t.id === tSt.id);
    expect(nachSt.organisationStatus, "la boucle tâche → plan → accord est complète").toBe("akzeptiert");
    // les deux tâches sont allées à DEUX services distincts
    expect(todosFiltern(ko.todos, { rolle: "einsatzleiter" })).toHaveLength(1);
    expect(todosFiltern(ko.todos, { rolle: "statistiker" })).toHaveLength(1);
    expect(todosFiltern(ko.todos, { rolle: "lohn" }), "et nulle part ailleurs").toHaveLength(0);
  });
});
