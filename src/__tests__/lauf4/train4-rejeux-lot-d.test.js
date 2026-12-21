// ============================================================
//  TRAIN 4 · LOT D (18.10.2026) — LES REJEUX RESTANTS, RECONNUS.
//
//  Huit reconnaissances, chacune mesurée au banc des 28 jours avant d'être
//  écrite (motifs de la course 7, famille DOUBLE CLICK / IDEMPOTENCE) :
//   ① la question d'une Lohn-Klärung rejouée REMPLACE sa cloche (id
//     déterministe, règle 19) au lieu d'en empiler une (mesuré : 625 → 626) ;
//   ② le retour d'un Leistungszeitraum pareil (mesuré : 634 → 635) ;
//   ③ la même Absage d'une Mitfahrt ne sonne pas deux fois l'équipage
//     (mesuré : 412 → 417 avis au rejeu) et ne réécrit pas la pièce ;
//   ④⑤ un effacement de protocoles / un reset des dashboards rejoué avec la
//     même clef de formulaire rend l'acte déjà fait — une seule entrée
//     d'audit par acte humain (mesuré : state:admin_reset_audit grandissait) ;
//   ⑥ le même périmètre reposé sur une Audit-Mappe n'est pas une version
//     (mesuré : versionen grandissait au rejeu à l'identique) ;
//   ⑦ deux activations de la démo EN VOL ne font qu'une photographie (le
//     drapeau durable Q2 ne couvre que le second clic d'APRÈS) ;
//   ⑧ l'empreinte du juge compare les artefacts à clef tirée au sort
//     (file:doku-…) par GROUPE : même contenu = même monde, un fichier de
//     trop reste un doublon vu (mesuré : six portes de dokumentation
//     accusées sur la loterie du nom).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const GESENDET = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; } } };
});

const S = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  GESENDET.length = 0;
  setVerlaufAkteur({ name: "Témoin Lot D", rolle: "Administrator" });
});

describe("train 4 · lot D — les rejeux restants, reconnus", () => {
  it("① la question d'une Klärung rejouée remplace sa cloche (id déterministe)", async () => {
    const { lohnKlaerungRepository } = await import("../../modules/lohn/klaerung.js");
    const f = await lohnKlaerungRepository.anlegen(
      { name: "Marek Essai", monat: "2026-09", schicht: "B01", grund: "LAUF 4, essai lot D" }, "Sabine");
    await lohnKlaerungRepository.fragen(f.id, "Wo war der Mann am 03.09?", "Sabine");
    const avis1 = GESENDET.filter((n) => n.typ === "lohn_klaerung");
    expect(avis1).toHaveLength(1);
    expect(avis1[0].id, "la cloche porte l'id de son cas").toBe("lohn-klaerung-frage:" + f.id);
    await lohnKlaerungRepository.fragen(f.id, "Wo war der Mann am 03.09?", "Sabine");
    const avis2 = GESENDET.filter((n) => n.typ === "lohn_klaerung");
    // le MODULE réel remplace sur le même id ; ici on prouve que l'id ne
    // change pas au rejeu — c'est lui qui porte le remplacement.
    expect(new Set(avis2.map((n) => n.id)).size).toBe(1);
  });

  it("② le retour d'un Leistungszeitraum rejoué garde le même id de cloche", async () => {
    const { statistikRepository } = await import("../../modules/statistik/repository.js");
    const args = { nr: "RE-LOTD-1", akteur: "Statistiker", drole: "statistiker",
      grund: "LAUF 4, essai lot D", vorher: { von: "2026-09-01", bis: "2026-09-30" } };
    await statistikRepository.rechnungZeitraumZuruecksetzen(args);
    await statistikRepository.rechnungZeitraumZuruecksetzen(args);
    const avis = GESENDET.filter((n) => n.typ === "statistik_zeitraum_zurueck");
    expect(avis.length).toBeGreaterThanOrEqual(1);
    expect(new Set(avis.map((n) => n.id)).size, "un seul id pour le même retour").toBe(1);
    expect(avis[0].id).toBe("statistik-zeitraum-zurueck:RE-LOTD-1");
  });

  it("③ la même Absage ne sonne pas deux fois, et la pièce garde sa première main", async () => {
    const { fahrgemeinschaftenRepository, _fgGlockenRuhe } = await import("../../modules/fahrgemeinschaft/repository.js");
    const fg = await fahrgemeinschaftenRepository.bestaetigen({
      datum: "2026-09-03", baustelle: "B01 Essai", fahrer: { maId: "m01", name: "Fahrer Eins" },
      mitfahrer: [{ maId: "m02", name: "Mitfahrer Zwei" }], fahrzeugId: "privat",
    }, "Témoin Lot D");
    const r1 = await fahrgemeinschaftenRepository.mitfahrtAbsagen(
      fg.id, { maId: "m02", name: "Mitfahrer Zwei" }, "Treffpunkt introuvable", "Témoin Lot D"); await _fgGlockenRuhe();
    expect(r1.status).toBe("Problem");
    const avant = GESENDET.length;
    const r2 = await fahrgemeinschaftenRepository.mitfahrtAbsagen(
      fg.id, { maId: "m02", name: "Mitfahrer Zwei" }, "Treffpunkt introuvable", "Seconde Main"); await _fgGlockenRuhe();
    expect(GESENDET.length, "le rejeu ne sonne personne").toBe(avant);
    expect(r2.absagen.m02.von, "la pièce garde la main qui a décidé").toBe("Témoin Lot D");
    // et un motif DIFFÉRENT reste un acte neuf : il écrit et il sonne
    await fahrgemeinschaftenRepository.mitfahrtAbsagen(
      fg.id, { maId: "m02", name: "Mitfahrer Zwei" }, "Je suis malade", "Mitfahrer Zwei"); await _fgGlockenRuhe();
    expect(GESENDET.length).toBeGreaterThan(avant);
  });

  it("④ l'effacement des protocoles rejoué avec sa clef rend l'acte déjà fait", async () => {
    const { adminProtokolleLoeschen, dashboardResetAudit } = await import("../../lib/backup.js");
    const a = { wer: "Proprietaire", grund: "LAUF 4, essai lot D", rolle: "master", clientRequestId: "lauf4:essai-prot" };
    const r1 = await adminProtokolleLoeschen(a);
    expect(r1.geloescht).toBe(true);
    const n1 = (await dashboardResetAudit()).length;
    const r2 = await adminProtokolleLoeschen(a);
    expect(r2.unveraendert).toBe(true);
    expect((await dashboardResetAudit()).length, "une seule entrée d'audit par acte").toBe(n1);
    // sans clef, le comportement d'hier : l'acte repart (appelant inconnu)
    await adminProtokolleLoeschen({ wer: "Proprietaire", grund: "LAUF 4, essai lot D", rolle: "master" });
    expect((await dashboardResetAudit()).length).toBe(n1 + 1);
  });

  it("⑤ le reset des dashboards pareil : même clef, même acte", async () => {
    const { dashboardsZuruecksetzen, dashboardResetAudit } = await import("../../lib/backup.js");
    const a = { wer: "Proprietaire", grund: "LAUF 4, essai lot D", rolle: "master", clientRequestId: "lauf4:essai-dash" };
    const r1 = await dashboardsZuruecksetzen(a);
    expect(r1.aktion).toBe("dashboards_zurueckgesetzt");
    const n1 = (await dashboardResetAudit()).length;
    const r2 = await dashboardsZuruecksetzen(a);
    expect(r2.unveraendert).toBe(true);
    expect(r2.aktion, "la porte rend l'entrée, comme à la fin").toBe("dashboards_zurueckgesetzt");
    expect((await dashboardResetAudit()).length).toBe(n1);
  });

  it("⑥ le même périmètre reposé n'est pas une version de la Mappe", async () => {
    const { auditMappeRepository } = await import("../../../src/data/repositories/auditMappe.js");
    const an = await auditMappeRepository.anlegen({ titel: "Mappe Lot D", von: "QM Essai", rolle: "qm" });
    const id = an.mappe.id;
    const baustellen = [
      { aNummer: "A-100", name: "B01", kunde: "K", von: "2026-09-01", bis: "2026-09-05" },
      { aNummer: "A-200", name: "B02", kunde: "K", von: "2026-09-02", bis: "2026-09-06" },
    ];
    const auswahl = { graine: "lotd", stichprobe: 1 };
    const r1 = await auditMappeRepository.umfangSetzen({ id, baustellen, auswahl, von: "QM Essai" });
    expect(r1.mappe.versionen.length).toBe(2);
    const r2 = await auditMappeRepository.umfangSetzen({ id, baustellen, auswahl, von: "QM Essai" });
    expect(r2.unveraendert, "le rejeu à l'identique se nomme").toBe(true);
    expect(r2.mappe.versionen.length, "aucune version pour un non-geste").toBe(2);
    // un périmètre DIFFÉRENT reste une version : la graine change le tirage
    const r3 = await auditMappeRepository.umfangSetzen({ id, baustellen, auswahl: { graine: "autre", stichprobe: 1 }, von: "QM Essai" });
    expect(r3.unveraendert).toBeFalsy();
    expect(r3.mappe.versionen.length).toBe(3);
  });

  it("⑦ deux activations de la démo EN VOL ne font qu'une photographie", async () => {
    const { globalDemoAktivieren, globalDemoDeaktivieren } = await import("../../modules/demo/global.js");
    await S.sSet("state:msgs", { fils: [] });
    const [a, b] = await Promise.all([
      globalDemoAktivieren("Proprietaire", "master"),
      globalDemoAktivieren("Proprietaire", "master"),
    ]);
    // la même promesse sert les deux : même réponse, une seule photographie
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    await globalDemoDeaktivieren("Proprietaire", "master").catch(() => {});
  });

  it("⑨ le même décalage de Kasten ne se rejoue pas : la clef du formulaire tranche", async () => {
    const { bestaetigungRepository, CONF2_KEY } = await import("../../modules/bestaetigung/repository.js");
    await S.sSet(CONF2_KEY, { "23.11-29.11.26_marek essai": { schichten: {
      "b7:t5:p0": { quelle: "app", wer: "Marek" } } } });
    const n1 = await bestaetigungRepository.bloeckeVerschieben("23.11-29.11.26", 7, "lauf4:essai-shift");
    expect(n1).toBe(1);
    const apres1 = JSON.stringify((await S.sGet(CONF2_KEY, {}))["23.11-29.11.26_marek essai"].schichten);
    expect(apres1).toContain("b8:t5:p0");
    // le rejeu avec la MÊME clef rend le compte déjà fait et ne décale plus
    const n2 = await bestaetigungRepository.bloeckeVerschieben("23.11-29.11.26", 7, "lauf4:essai-shift");
    expect(n2).toBe(1);
    expect(JSON.stringify((await S.sGet(CONF2_KEY, {}))["23.11-29.11.26_marek essai"].schichten))
      .toBe(apres1);
    // une SECONDE insertion légitime (clef neuve) décale encore — le délta
    // reste un délta, seule la répétition s'éteint
    const n3 = await bestaetigungRepository.bloeckeVerschieben("23.11-29.11.26", 7, "lauf4:essai-shift-2");
    expect(n3).toBe(1);
    expect(JSON.stringify((await S.sGet(CONF2_KEY, {}))["23.11-29.11.26_marek essai"].schichten))
      .toContain("b9:t5:p0");
    // et la cascade de réindexation traverse l'entrée méta sans la casser
    const conf2 = await S.sGet(CONF2_KEY, {});
    expect(conf2.__verschiebungen["23.11-29.11.26"]["lauf4:essai-shift"]).toBe(1);
  });

  it("⑧ l'empreinte du juge groupe les clefs tirées au sort, sans perdre le doublon", async () => {
    const { fussabdruck } = await import("../../../scripts/v10/lauf4/banc/sandkasten.mjs");
    const un = fussabdruck({ mem: { "file:doku-4cfhgqw": { name: "a.pdf", data: "x" } }, meldungen: [] });
    const deux = fussabdruck({ mem: { "file:doku-6b0fl50": { name: "a.pdf", data: "x" } }, meldungen: [] });
    expect(un, "même contenu sous deux clefs tirées = même monde").toEqual(deux);
    const doppel = fussabdruck({ mem: {
      "file:doku-aaa11a1": { name: "a.pdf", data: "x" },
      "file:doku-bbb22b2": { name: "a.pdf", data: "x" },
    }, meldungen: [] });
    expect(doppel["file:<ids>"], "un fichier de trop reste un doublon vu").not.toBe(un["file:<ids>"]);
    const anders = fussabdruck({ mem: { "file:doku-ccc33c3": { name: "a.pdf", data: "y" } }, meldungen: [] });
    expect(anders["file:<ids>"], "un contenu changé reste un écart vu").not.toBe(un["file:<ids>"]);
  });
});
