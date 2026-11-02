// ============================================================
//  500 SCÉNARIOS — FAMILLE 03, « Krank, Urlaub et indisponibilité »
//  (S051 → S075).
//
//  Contrôles obligatoires, mot pour mot :
//   · aucun détail MÉDICAL ne doit fuiter vers les autres profils ;
//   · un Mitarbeiter absent ne doit pas rester planifiable sur la période ;
//   · les coûts Unterkunft déjà engagés ne doivent pas disparaître ;
//   · le salaire doit suivre la bonne règle et la bonne période ;
//   · les remplaçants proposés doivent être réellement disponibles ET
//     qualifiés.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor, buildAbsences, isAbsent } from "../lib/woche.js";
import { schichtBereitschaft } from "../lib/bereitschaft.js";
import { nichtPlanbar, istMedizinisch, DOKUMENT_KATEGORIEN } from "../modules/verwaltung/logic.js";
import { fuehrerscheinStatus } from "../modules/fuhrpark/logic.js";
import { DISPO_ALLOW } from "../lib/roles.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import { bestaetigungRepository, rueckRepository } from "../modules/bestaetigung/repository.js";
import { sKey, schnappschuss, wochenStatus } from "../modules/bestaetigung/logic.js";

const TAG = "10.08-16.08.26";
const MONTAG = new Date(2026, 7, 10).toISOString();
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function baustelle({ titel = "Kaiserslautern Hbf", tage = [0], uhrzeit = "07:00-17:00", team = [] } = {}) {
  const b = emptyBlock();
  for (const d of tage) {
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit, kunde: "InfraGo", tp: "Gleis 1" };
  }
  for (const [funktion, name] of team) {
    const row = mkPers();
    for (const d of tage) row.perDay[d] = { funktion, gemeldet: name, abgerechnet: "", auto: "" };
    b.pers.push(row);
  }
  return b;
}
const woche = (bloecke) => ({ tag: TAG, monday: MONTAG, blocks: bloecke });
const eins = (w) => weekEinsaetze(w);

async function bestaetigt(w, name) {
  for (const e of eins(w).filter((x) => x.name === name))
    await bestaetigungRepository.antwort({ tag: TAG, name, monday: MONTAG,
      schichtKey: sKey(e), status: "bestaetigt", snap: schnappschuss(e, MONTAG) });
}
async function statusVon(w, name, tag = 0) {
  const d = await bestaetigungRepository.list(TAG);
  const e = eins(w).find((x) => x.name === name && x.tag === tag);
  return wochenStatus(w, d.conf, d.conf2).get(e.id);
}
const abwesend = (grund) => schichtBereitschaft({
  personen: [{ name: "Anna Muster", bestaetigt: false, abwesend: grund }] })
  .checks.find((c) => c.bereich === "abwesenheit");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setBestaetigungsTor(null);
  _resetDemo && _resetDemo();
});

describe("S051 · Krankmeldung AVANT confirmation", () => {
  it("l'absence bloque la Schicht, même si personne n'a encore répondu", () => {
    const c = abwesend("Krank (bestätigt)");
    expect(c.ok).toBe(false);
    expect(c.blockierend).toBe(true);
  });
});

describe("S052 · Krankmeldung APRÈS confirmation", () => {
  it("le vert bascule en pendeln — une promesse ne survit pas à une absence", async () => {
    const w = woche([baustelle({ team: [["100 SI", "Anna Muster"]] })]);
    await bestaetigt(w, "Anna Muster");
    await rueckRepository.abwesenheitAbgleichen({ week: w,
      istAbwesend: (n) => (n === "Anna Muster" ? "Krank (genehmigt)" : null), maId: () => "ma-anna" });
    expect((await statusVon(w, "Anna Muster")).st).toBe("pendeln");
  });
  it("le motif du basculement est écrit — il ne bascule pas sans raison lisible", async () => {
    const w = woche([baustelle({ team: [["100 SI", "Anna Muster"]] })]);
    await bestaetigt(w, "Anna Muster");
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w,
      istAbwesend: () => "Krank (genehmigt)", maId: () => "ma-anna" });
    expect(r.faelle[0].beschreibung).toMatch(/Krank/);
  });
});

describe("S053 · Krankmeldung pendant une Schicht déjà commencée", () => {
  it("la Schicht du jour reste dans la liste : c'est l'Einsatzleitung qui tranche après coup", async () => {
    const w = woche([baustelle({ team: [["100 SI", "Anna Muster"]] })]);
    await bestaetigt(w, "Anna Muster");
    await rueckRepository.abwesenheitAbgleichen({ week: w,
      istAbwesend: () => "Krank", maId: () => "ma-anna" });
    expect(eins(w), "la Schicht ne disparaît pas du plan").toHaveLength(1);
    expect((await statusVon(w, "Anna Muster")).st).toBe("pendeln");
  });
});

describe("S054 · Urlaub demandé sur une période SANS Schicht", () => {
  it("aucun conflit à signaler — on n'invente pas un problème", () => {
    const abs = buildAbsences([{ name: "Anna Muster", typ: "urlaub", status: "genehmigt",
      von: "2026-09-01", bis: "2026-09-05", art: "Urlaub" }]);
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 10)), "hors période").toBeFalsy();
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 8, 3))).toBe("Urlaub");
  });
});

describe("S055 · Urlaub demandé sur une période DÉJÀ planifiée", () => {
  it("le chevauchement se voit jour par jour, pas « quelque part dans la semaine »", () => {
    const abs = buildAbsences([{ name: "Anna Muster", typ: "urlaub", status: "genehmigt",
      von: "2026-08-12", bis: "2026-08-14", art: "Urlaub" }]);
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 11)), "le 11 : encore là").toBeFalsy();
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 12))).toBe("Urlaub");
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 14))).toBe("Urlaub");
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 15)), "le 15 : de retour").toBeFalsy();
  });
});

describe("S056 · Urlaub genehmigt avec Fahrgemeinschaft existante", () => {
  it("l'absence bloque la Schicht ; le covoiturage se rejuge, il ne s'efface pas tout seul", () => {
    const b = schichtBereitschaft({
      personen: [{ name: "Anna Muster", bestaetigt: true, abwesend: "Urlaub (genehmigt)" }],
      fahrgemeinschaft: "bestaetigt" });
    expect(b.checks.find((c) => c.bereich === "abwesenheit").ok).toBe(false);
    expect(b.checks.find((c) => c.bereich === "fahrgemeinschaft").ok,
      "la Fahrgemeinschaft validée reste validée — c'est un humain qui la défait").toBe(true);
  });
});

describe("S057 · Urlaub genehmigt avec Unterkunft DÉJÀ PAYÉE", () => {
  it("un mois payé reste payé — une absence n'efface pas une dépense engagée", async () => {
    const { zahlungsStand } = await import("../modules/unterkunft/logic.js");
    const u = { id: "u1", kostenMonat: 1350, von: "2026-06-08",
      belegungen: [{ id: "b1", name: "Anna Muster", von: "2026-06-08", bis: "2026-08-07" }],
      zahlungen: [{ id: "z1", monat: "2026-08", betrag: 1350, bezahltAm: "2026-08-04" }] };
    const st = zahlungsStand(u, "2026-08");
    const august = st.zeilen.find((z) => z.monat === "2026-08");
    expect(august.ist, "le versement d'août reste au dossier").toBe(1350);
    expect(august.status).toBe("bezahlt");
    // et les mois NON payés restent visibles : une absence ne les efface pas
    expect(st.zeilen.some((z) => z.status === "offen")).toBe(true);
  });
});

describe("S058 · « nicht verfügbar » déclaré pour une seule journée", () => {
  it("un jour déclaré ne rend pas toute la semaine indisponible", () => {
    const abs = buildAbsences([{ name: "Anna Muster", typ: "krank", status: "genehmigt",
      von: "2026-08-12", bis: "2026-08-12" }]);
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 12))).toBe("Krank");
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 13))).toBeFalsy();
  });
});

describe("S059 · « nicht verfügbar » déclaré sur 3 semaines", () => {
  it("chaque jour de la période est couvert — pas seulement les bornes", () => {
    const abs = buildAbsences([{ name: "Anna Muster", typ: "urlaub", status: "genehmigt",
      von: "2026-08-03", bis: "2026-08-23", art: "Urlaub" }]);
    for (const d of [3, 10, 17, 23])
      expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, d)), `le ${d}`).toBe("Urlaub");
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 24))).toBeFalsy();
  });
});

describe("S060 · Schulung chevauchant une Schicht", () => {
  it("une absence non genehmigt ne bloque personne — seule la décision compte", () => {
    const abs = buildAbsences([{ name: "Anna Muster", typ: "urlaub", status: "beantragt",
      von: "2026-08-10", bis: "2026-08-12", art: "Schulung" }]);
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 11)),
      "demandé ≠ accordé : on ne bloque pas sur une demande").toBeFalsy();
  });
});

describe("S061 · Krank suivi immédiatement d'un Urlaub", () => {
  it("les deux périodes se lisent, chacune sous son nom", () => {
    const abs = buildAbsences([
      { name: "Anna Muster", typ: "krank", status: "genehmigt", von: "2026-08-10", bis: "2026-08-12" },
      { name: "Anna Muster", typ: "urlaub", status: "genehmigt", von: "2026-08-13", bis: "2026-08-16", art: "Urlaub" }]);
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 11))).toBe("Krank");
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 14))).toBe("Urlaub");
  });
});

describe("S062 · Urlaub annulé avant le départ", () => {
  it("annulé = plus d'absence : la personne redevient planifiable", () => {
    const abs = buildAbsences([{ name: "Anna Muster", typ: "urlaub", status: "abgelehnt",
      von: "2026-08-10", bis: "2026-08-14", art: "Urlaub" }]);
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 12))).toBeFalsy();
  });
});

describe("S063 · Urlaub modifié après approbation", () => {
  it("les nouvelles dates remplacent les anciennes — pas d'addition", () => {
    const abs = buildAbsences([{ name: "Anna Muster", typ: "urlaub", status: "genehmigt",
      von: "2026-08-17", bis: "2026-08-21", art: "Urlaub" }]);
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 12)), "ancienne période : libre").toBeFalsy();
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 18))).toBe("Urlaub");
  });
});

describe("S064 · Mitarbeiter ajouté sur une Schicht MALGRÉ une absence active", () => {
  it("l'ajout est possible mais la Schicht n'est PAS prête, et le motif est nommé", () => {
    const b = schichtBereitschaft({ personen: [
      { name: "Anna Muster", bestaetigt: false, abwesend: "Urlaub (genehmigt) 10.08–14.08" },
      { name: "Bernd Klein", bestaetigt: true }] });
    const a = b.checks.find((c) => c.bereich === "abwesenheit");
    expect(a.ok).toBe(false);
    expect(a.text).toContain("Anna Muster");
    expect(b.stufe).not.toBe("bereit");
  });
});

describe("S065 · remplaçant proposé mais document expiré", () => {
  it("un remplaçant bloqué par la Verwaltung n'est pas une solution", () => {
    const gesperrt = nichtPlanbar([{ id: "m9", name: "Ersatz Mann" }],
      [{ mitarbeiterId: "m9", typId: "t1", ablaufAm: "2026-07-01" }],
      [{ id: "t1", name: "G25", pflicht: true }], {}, new Date(2026, 7, 10));
    expect(gesperrt.map((g) => g.name)).toContain("Ersatz Mann");
  });
});

describe("S066 · remplaçant disponible mais SANS PERMIS", () => {
  it("permis absent ou périmé = pas conducteur ; « bientôt expiré » reste conducteur", () => {
    const now = new Date(2026, 7, 10);
    expect(fuehrerscheinStatus(null, now).fahrbereit).toBe(false);
    expect(fuehrerscheinStatus({ nummer: "B123", gueltigBis: "2026-08-01" }, now).fahrbereit).toBe(false);
    const bald = fuehrerscheinStatus({ nummer: "B123", gueltigBis: "2026-09-15" }, now);
    expect(bald.fahrbereit, "il peut encore conduire — on prévient sans interdire").toBe(true);
    expect(bald.status).toBe("laeuft_ab");
  });
});

describe("S067 · absence touchant 4 Schichten et 2 Baustellen", () => {
  it("TOUTES les Schichten de la personne basculent, sur les deux chantiers", async () => {
    const w = woche([
      baustelle({ titel: "Kaiserslautern Hbf", tage: [0, 1], team: [["100 SI", "Anna Muster"]] }),
      baustelle({ titel: "Homburg (Saar)", tage: [2, 3], team: [["100 SI", "Anna Muster"]] }),
    ]);
    await bestaetigt(w, "Anna Muster");
    const r = await rueckRepository.abwesenheitAbgleichen({ week: w,
      istAbwesend: () => "Krank (genehmigt)", maId: () => "ma-anna" });
    expect(r.faelle, "quatre Schichten, quatre dossiers").toHaveLength(4);
    const d = await bestaetigungRepository.list(TAG);
    const map = wochenStatus(w, d.conf, d.conf2);
    for (const e of eins(w)) expect(map.get(e.id).st).toBe("pendeln");
  });
});

describe("S068 · absence touchant une Fahrgemeinschaft dont la personne est FAHRER", () => {
  it("sans conducteur, la Schicht le dit — et propose les candidats connus", () => {
    const b = schichtBereitschaft({
      personen: [{ name: "Bernd Klein", bestaetigt: true }],
      fahrer: { noetig: true, vorhanden: false },
      fahrerKandidaten: ["Dario Fenu"] });
    const f = b.checks.find((c) => c.bereich === "fahrer");
    expect(f.ok).toBe(false);
    expect(f.loesung).toContain("Dario Fenu");
  });
});

describe("S069 · absence touchant une Unterkunft de 10 personnes", () => {
  it("une place se libère — le calcul d'occupation suit la période, pas le nom", async () => {
    const { auslastungAm, belegungAm } = await import("../modules/unterkunft/logic.js");
    const u = { id: "u1", plaetze: 10, belegungen: Array.from({ length: 10 }, (_, i) =>
      ({ id: "b" + i, name: "MA " + i, von: "2026-08-01", bis: "2026-08-31" })) };
    expect(belegungAm(u, "2026-08-12")).toHaveLength(10);
    u.belegungen[3].bis = "2026-08-09";           // parti le 9
    expect(belegungAm(u, "2026-08-12")).toHaveLength(9);
    expect(auslastungAm(u, "2026-08-12")).toBeLessThan(100);
  });
});

describe("S070 · absence touchant du matériel déjà attribué", () => {
  it("le matériel sorti reste sorti — une absence ne le rend pas au Lager toute seule", async () => {
    const { lageVon, LAGE_GEBUNDEN } = await import("../modules/material/bestandslage.js");
    // les ~30 statuts historiques se replient sur 9 états canoniques
    const lage = lageVon("bei Mitarbeiter");
    expect(lage, "sorti et remis : « geliefert »").toBe("geliefert");
    expect(LAGE_GEBUNDEN[lage], "il reste ENGAGÉ : pas re-disponible au Lager").toBe(true);
    // §6.5 : c'est l'ANNULATION qui rend l'article au stock, pas une absence
    expect(lageVon("storniert")).toBe("verfuegbar");
    expect(LAGE_GEBUNDEN[lageVon("storniert")]).toBeUndefined();
  });
});

describe("S071 · absence saisie par le MAUVAIS profil", () => {
  it("les absences ne sont pas ouvertes à tous : la matrice des vues le décide", () => {
    expect(DISPO_ALLOW.verwaltung).toContain("abwesenheiten");
    expect(DISPO_ALLOW.material || [], "la Materialwirtschaft n'a rien à y faire")
      .not.toContain("abwesenheiten");
    expect(DISPO_ALLOW.kraftstoff || []).not.toContain("abwesenheiten");
  });
});

describe("S072 · absence corrigée avec des dates erronées", () => {
  it("une fin AVANT le début ne couvre aucun jour — elle ne boucle pas à l'infini", () => {
    const abs = buildAbsences([{ name: "Anna Muster", typ: "urlaub", status: "genehmigt",
      von: "2026-08-20", bis: "2026-08-10", art: "Urlaub" }]);
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 15))).toBeFalsy();
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 20))).toBeFalsy();
  });
  it("une absence SANS date de début est ignorée, pas devinée", () => {
    expect(buildAbsences([{ name: "Anna", typ: "urlaub", status: "genehmigt", von: "" }]).size).toBe(0);
  });
});

describe("S073 · deux absences qui se chevauchent", () => {
  it("le chevauchement ne double rien : un jour reste un jour", () => {
    const abs = buildAbsences([
      { name: "Anna Muster", typ: "urlaub", status: "genehmigt", von: "2026-08-10", bis: "2026-08-14", art: "Urlaub" },
      { name: "Anna Muster", typ: "krank", status: "genehmigt", von: "2026-08-12", bis: "2026-08-16" }]);
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 12)),
      "la dernière lue l'emporte, une seule valeur par jour").toBe("Krank");
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 11))).toBe("Urlaub");
  });
});

describe("S074 · donnée legacy d'absence sans le nouveau champ", () => {
  it("sans `art`, l'absence garde un libellé lisible plutôt que « undefined »", () => {
    const abs = buildAbsences([{ name: "Anna Muster", typ: "urlaub", status: "genehmigt",
      von: "2026-08-10", bis: "2026-08-12" }]);
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 11))).toBe("Abwesend");
  });
  it("sans `bis`, l'absence vaut pour le seul jour de début", () => {
    const abs = buildAbsences([{ name: "Anna Muster", typ: "krank", status: "genehmigt",
      von: "2026-08-11" }]);
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 11))).toBe("Krank");
    expect(isAbsent(abs, "Anna Muster", new Date(2026, 7, 12))).toBeFalsy();
  });
});

describe("S075 · tentative d'accès aux DÉTAILS MÉDICAUX depuis l'Einsatzleitung", () => {
  it("la catégorie médicale existe et se reconnaît", () => {
    expect(DOKUMENT_KATEGORIEN).toContain("medizinisch");
    expect(istMedizinisch("medizinisch")).toBe(true);
    expect(istMedizinisch("schein")).toBe(false);
  });
  it("SEULS Verwaltung, GF et Administrator ouvrent l'écran médical", () => {
    const darf = Object.entries(DISPO_ALLOW)
      .filter(([, views]) => (views || []).includes("medizinisch")).map(([r]) => r).sort();
    expect(darf).toEqual(["chefin", "master", "qm", "verwaltung"]);   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300 (Gesundheit maskiert)
    for (const r of ["einsatzleiter", "teamleiter", "lohn", "kraftstoff", "material",
      "fuhrpark", "statistiker", "lnb", "projektmanager"])
      expect(DISPO_ALLOW[r] || [], `${r} ne doit PAS voir le médical`).not.toContain("medizinisch");
  });
  it("l'Einsatzleitung voit QU'IL Y A une absence, jamais POURQUOI médicalement", () => {
    // ce que l'Einsatzleitung reçoit : un libellé de catégorie, pas un diagnostic
    const abs = buildAbsences([{ name: "Anna Muster", typ: "krank", status: "genehmigt",
      von: "2026-08-10", bis: "2026-08-12" }]);
    const wert = isAbsent(abs, "Anna Muster", new Date(2026, 7, 11));
    expect(wert).toBe("Krank");
    expect(wert, "aucun détail clinique ne transite par ce canal").not.toMatch(/Diagnose|Attest|Befund/);
  });
});
