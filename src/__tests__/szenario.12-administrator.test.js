// ============================================================
//  SCÉNARIO 12 — ADMINISTRATOR (docs/SZENARIEN.md)
//
//  A : « La maintenance de l'application » — 19 étapes, seul.
//  B : « Le compte cassé et la donnée perdue » — 15 étapes.
//
//  Le risque propre à ce profil : il a tous les pouvoirs, y compris celui de
//  tout casser. Une remise à zéro sans retour possible, une purge qui emporte
//  des données métier, un réglage qui se verrouille lui-même dehors — chacun
//  de ces gestes est irréversible s'il n'a pas été pensé pour l'être.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import {
  sammleBackup, backupDateiname, backupPruefen, backupWiederherstellen,
  dashboardsZuruecksetzen, dashboardResetAudit, letztesResetBackup,
  letztesResetBackupWiederherstellen, adminProtokolleLoeschen,
} from "../lib/backup.js";
import {
  DISPO_ALLOW, DARF_RECHTE_AENDERN, schreibRollen, darfSchreiben,
  schreibRechteFehler, SCHREIB_BEREICHE,
} from "../lib/roles.js";
import { normSd, ZUSCHLAG_DEF, zuschlaegeFuer } from "../lib/lohn.js";
import { matDeepLink, fzDeepLink } from "../lib/qr.js";
import { lnRepository } from "../modules/ln/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { sammleDokumente } from "../modules/datencenter/logic.js";
import { emptyBlock } from "../lib/woche.js";
import { dokumentRegel, DOKUMENT_REGELN } from "../modules/verwaltung/logic.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const ADMIN = "Administrator";
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const FABIAN = { id: "ma-fabian", name: "Fabian Nack" };

function macheWoche() {
  const b = emptyBlock();
  b.addr = "Speyer";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "Speyer Bf";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711" };
  }
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? FABIAN.name : "",
    abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A — « La maintenance de l'application »
// ============================================================
describe("Szenario 12A — Administrator : la maintenance, seul", () => {
  it("les 19 étapes s'enchaînent et le bilan de vérité tient", async () => {
    // ① le System-Health est le SEUL écran qui n'appartient qu'à lui
    const mitDiagnose = Object.keys(DISPO_ALLOW).filter((d) => DISPO_ALLOW[d].includes("diagnose"));
    expect(mitDiagnose, "① Diagnose : Administrator, et QM en lecture").toEqual(["master", "qm"]);   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300

    // ④⑤ comptes et multi-profils : un compte peut porter DEUX rôles
    await sSet("state:konten", [
      { email: "a@josan.de", drole: "kraftstoff", drolen: ["kraftstoff"] },
      { email: "b@josan.de", drole: "lohn", drolen: ["lohn", "verwaltung"] },
      { email: "c@josan.de", drole: "einsatzleiter", drolen: ["einsatzleiter"] },
    ]);
    const konten = await sGet("state:konten", []);
    expect(konten, "④ trois comptes").toHaveLength(3);
    const multi = konten.find((k) => k.email === "b@josan.de");
    expect(multi.drolen, "⑤ un compte, deux rôles").toHaveLength(2);
    // …et chaque rôle donne bien SES menus
    for (const r of multi.drolen) {
      expect(DISPO_ALLOW[r], `les menus de ${r} existent`).toBeTruthy();
      expect(DISPO_ALLOW[r], "…avec le socle commun").toContain("plan");
    }
    expect(DISPO_ALLOW.lohn.includes("lohn"), "le rôle Lohn a sa paie").toBe(true);
    expect(DISPO_ALLOW.verwaltung.includes("dokumente"), "le rôle Verwaltung ses dossiers").toBe(true);

    // ⑥ il modifie les droits d'écriture de l'Einsatztabelle
    expect(DARF_RECHTE_AENDERN, "⑥ il en a le droit").toContain("master");
    const ov = { plan: ["einsatzleiter", "kraftstoff"] };
    expect(darfSchreiben("plan", "kraftstoff", ov), "le Kraftstoff peut désormais écrire").toBe(true);
    expect(darfSchreiben("plan", "teamleiter", ov), "…et le Teamleiter ne peut plus").toBe(false);

    // ⑦ il ne peut PAS se retirer lui-même — sinon l'app se verrouille
    const ohneAdmin = { plan: ["einsatzleiter"] };
    expect(schreibRollen("plan", ohneAdmin), "⑦ l'Administrator est toujours là").toContain("master");
    expect(darfSchreiben("plan", "master", ohneAdmin)).toBe(true);
    // une liste vide ou illisible retombe sur la règle standard, jamais sur « personne »
    expect(schreibRollen("plan", { plan: [] })).toEqual(SCHREIB_BEREICHE.plan.standard);
    expect(schreibRechteFehler("plan", ["erfunden"]), "un rôle inconnu est refusé, avec son nom")
      .toMatch(/erfunden/);

    // ⑧⑨ Stammdaten : taux, majorations, consommations — effet IMMÉDIAT
    const sd = normSd({
      mitarbeiter: [{ id: ANNA.id, name: ANNA.name }],
      loehne: { [ANNA.id]: { "150 SA": 20 } },
      pausenregel: [{ h: 5, min: 30 }],
      verbrauch: 7.5, verbrauchBus: 12,
      zuschlaege: {
        ...ZUSCHLAG_DEF,
        regeln: [...ZUSCHLAG_DEF.regeln.map((r) => r.id === "z-sa" ? { ...r, aktiv: true, proz: 20 } : r)],
      },
    });
    const samstag = { von: "07:00", bis: "15:00", net: 450 };
    const z = zuschlaegeFuer(sd, samstag, new Date("2026-07-25"), 20); // un samedi
    expect(z.sum, "⑨ la majoration du samedi s'applique aussitôt").toBeGreaterThan(0);
    expect(sd.verbrauch, "les consommations sont réglées").toBe(7.5);

    // le réglage de la règle documents est lui aussi entre ses mains
    expect(DOKUMENT_REGELN).toContain("auch_fehlend");
    expect(dokumentRegel({ dokumentRegel: "auch_fehlend" })).toBe("auch_fehlend");
    expect(dokumentRegel({}), "…et ne bascule jamais tout seul").toBe("nur_abgelaufen");

    // ⑩ sauvegarde : elle contient les vraies données
    const week = macheWoche();
    await sSet("plan:index", [TAG]);
    await sSet(`plan:week:${TAG}`, week);
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: FABIAN.name, quelle: "ma",
    });
    const backup = await sammleBackup();
    expect(backup, "⑩ la sauvegarde existe").toBeTruthy();
    expect(backupDateiname(new Date("2026-07-24")), "…avec un nom daté").toMatch(/2026-07-24/);

    // ⑫ elle se VÉRIFIE avant d'être restaurée
    // La vérification rend NULL quand tout va bien, et le motif sinon.
    expect(backupPruefen(backup), "⑫ la sauvegarde est jugée valable").toBeNull();
    expect(backupPruefen({ quatsch: true }), "…une pièce douteuse est rejetée AVEC son motif")
      .toMatch(/Josan-Backup/);
    expect(backupPruefen(null), "…et rien ne plante").toBeTruthy();

    // ⑬ remise à zéro des tableaux de bord — AVEC sauvegarde préalable
    const lnVorher = await lnRepository.list();
    expect(lnVorher[`${TAG}|0|0`], "avant : le LN est là").toBeTruthy();
    await dashboardsZuruecksetzen({ rolle: "master",  wer: ADMIN, grund: "Jahreswechsel" });
    const sicherung = await letztesResetBackup();
    expect(sicherung, "⑬ une sauvegarde a été prise AVANT d'effacer").toBeTruthy();

    // …et elle s'annule
    await letztesResetBackupWiederherstellen({ rolle: "master" });
    const lnNachher = await lnRepository.list();
    expect(lnNachher[`${TAG}|0|0`], "…la remise à zéro est réversible").toBeTruthy();

    // ⑭ l'audit dit qui a remis à zéro, quand et pourquoi
    const audit = await dashboardResetAudit();
    expect(audit.length, "⑭ la remise à zéro est tracée").toBeGreaterThan(0);
    const letzter = audit[audit.length - 1];
    expect(letzter.wer || letzter.akteur, "…avec son auteur").toBeTruthy();
    expect(letzter.grund || letzter.notiz, "…et son motif").toBeTruthy();

    // ⑯ les deux QR mènent au bon endroit
    const qrMat = matDeepLink("art-1", "https://josan-cockpit.de", 3);
    const qrFz = fzDeepLink("fz-1", "https://josan-cockpit.de");
    expect(qrMat, "⑯ le QR matériel porte son article").toContain("art-1");
    expect(qrFz, "…et le QR véhicule le sien").toContain("fz-1");
    expect(qrMat).not.toBe(qrFz);

    // ⑮ purge des journaux d'administration — SANS toucher au métier
    // 03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q3) : la purge exige désormais un MOTIF
    // (blancs compris refusés) et le nom RÉEL de la personne, comme la remise
    // à zéro globale. Le scénario les fournit ; ce qu'il mesure ici — « la
    // purge n'emporte aucune donnée métier » — ne change pas.
    await adminProtokolleLoeschen({ rolle: "master",  wer: "Romuald le propriétaire", grund: "Ende der Abnahme" });
    const lnNachPurge = await lnRepository.list();
    expect(lnNachPurge[`${TAG}|0|0`], "⑮ la purge n'emporte AUCUNE donnée métier").toBeTruthy();
    const wochen = await sGet(`plan:week:${TAG}`, null);
    expect(wochen, "…ni la planification").toBeTruthy();

    // ---- BILAN DE VÉRITÉ ----
    // une sauvegarde reste possible après tout cela
    const backupEnde = await sammleBackup();
    expect(backupEnde, "on peut toujours sauvegarder").toBeTruthy();
    expect(backupPruefen(backupEnde), "…et la sauvegarde reste exploitable").toBeNull();
  });
});

// ============================================================
//  B — « Le compte cassé et la donnée perdue »
// ============================================================
describe("Szenario 12B — Administrator × Mitarbeiter : réparer", () => {
  it("les 15 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const week = macheWoche();
    await sSet("plan:index", [TAG]);
    await sSet(`plan:week:${TAG}`, week);

    // ①③ Anna ne voit plus rien : son rôle a disparu de son compte
    await sSet("state:konten", [
      { email: "anna@josan.de", drole: "", drolen: [] },
    ]);
    let konten = await sGet("state:konten", []);
    expect(konten[0].drole, "③ son compte n'a plus de rôle").toBe("");

    // ④⑤ il le lui rend → elle retrouve ses écrans
    await sSet("state:konten", [
      { email: "anna@josan.de", drole: "einsatzleiter", drolen: ["einsatzleiter"] },
    ]);
    konten = await sGet("state:konten", []);
    expect(DISPO_ALLOW[konten[0].drole], "⑤ ses menus reviennent").toBeTruthy();
    expect(DISPO_ALLOW[konten[0].drole]).toContain("plan");

    // ⑥⑦⑧ son LN du 14 a disparu — le Verlauf dit qui, quand, pourquoi
    await lnRepository.einreichen({
      key: `${TAG}|0|1`, fileId: "f-ln-14", fname: "LN_14.jpg", wer: FABIAN.name, quelle: "ma",
    });
    let lnState = await lnRepository.list();
    expect(lnState[`${TAG}|0|1`].fileId, "le LN existait").toBe("f-ln-14");

    await lnManagementRepository.dateiLoeschen({
      key: `${TAG}|0|1`, rec: lnState[`${TAG}|0|1`], akteur: "LN-Management",
      baustelle: "Speyer Bf", art: "ln", grund: "Falsche Datei hochgeladen" });
    lnState = await lnRepository.list();
    expect(lnState[`${TAG}|0|1`] && lnState[`${TAG}|0|1`].fileId, "⑥ il a bien disparu").toBeFalsy();

    const verlauf = await lnManagementRepository.verlaufListe();
    const loeschung = verlauf.find((e) => /geloescht/.test(e.aktion));
    expect(loeschung, "⑦ la suppression est au journal").toBeTruthy();
    // n°159 : « LN-Management » est un RÔLE. L'entrée reste imputable — le
    // rôle est dans sa colonne — mais il n'occupe plus la case de la personne.
    expect(loeschung.rolle, "⑧ avec le rôle qui a agi").toBe("LN-Management");
    expect(loeschung.akteur, "…et une case QUI qui n'invente personne").toBe("System");
    expect(loeschung.ts, "…sa date").toBeTruthy();
    expect(new Date(loeschung.ts).toString()).not.toBe("Invalid Date");

    // ⑨⑩ il restaure la pièce — au BON chantier et au BON jour
    await lnRepository.einreichen({
      key: `${TAG}|0|1`, fileId: "f-ln-14", fname: "LN_14.jpg", wer: FABIAN.name, quelle: "ma",
    });
    lnState = await lnRepository.list();
    expect(lnState[`${TAG}|0|1`].fileId, "⑨ le LN est de retour").toBe("f-ln-14");
    const dok = sammleDokumente({ weeks: [week], lnState });
    const wieder = dok.find((d) => d.dateiId === "f-ln-14");
    expect(wieder, "⑩ …et au Datencenter").toBeTruthy();
    expect(wieder.bezug, "…rattaché au bon chantier").toBe("Speyer Bf");

    // ⑪ la cohérence du dossier : un seul LN pour ce jour, pas deux
    expect(Object.values(lnState).filter((r) => r && r.fileId === "f-ln-14"),
      "⑪ un seul exemplaire").toHaveLength(1);

    // ⑬ purge des binaires anciens — les données métier restent
    await sSet("file:alt-1", { data: "x", ts: "2020-01-01" });
    // Q3 (03.09) : motif obligatoire et nom réel — voir ⑮ plus haut.
    await adminProtokolleLoeschen({ rolle: "master",  wer: "Romuald le propriétaire", grund: "Ende der Abnahme" });
    lnState = await lnRepository.list();
    expect(lnState[`${TAG}|0|1`].fileId, "⑬ la purge épargne le métier").toBe("f-ln-14");

    // ⑭ une sauvegarde reste possible, et vérifiable
    const backup = await sammleBackup();
    expect(backup).toBeTruthy();
    expect(backupPruefen(backup), "⑭ elle est jugée valable").toBeNull();

    // …et elle se restaure vraiment
    await backupWiederherstellen(backup, { rolle: "master" });
    const nachRestore = await lnRepository.list();
    expect(nachRestore[`${TAG}|0|1`].fileId, "la restauration remet bien le LN").toBe("f-ln-14");

    // ---- BILAN DE VÉRITÉ ----
    // Anna a récupéré l'accès SANS que rien d'autre n'ait bougé
    const wochen = await sGet(`plan:week:${TAG}`, null);
    expect(wochen, "la planification est intacte").toBeTruthy();
    expect(wochen.blocks[0].titles[0]).toBe("Speyer Bf");
    // le journal permet de reconstituer l'incident dans l'ordre
    const v2 = await lnManagementRepository.verlaufListe();
    expect(v2.every((e) => e.akteur && e.ts), "chaque entrée est imputable").toBe(true);
  });
});
