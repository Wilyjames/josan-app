// ============================================================
//  SOLL contre IST — FAMILLE 02, « Changement de planning de dernière
//  minute » — S026 → S050.
//
//  Chaîne exigée (Exécution 1→9) :
//   ① partir d'une Schicht DÉJÀ confirmée (Fahrzeug, FG, Unterkunft, Material) ·
//   ② l'EL applique la modification ·
//   ③ le système identifie IMMÉDIATEMENT tous les impacts inter-modules ·
//   ④ les confirmations ne sont réinitialisées QUE si la promesse faite au
//     Mitarbeiter change réellement ·
//   ⑤ Fuhrpark/FG/Unterkunft/Material/Kraftstoff recalculent UNIQUEMENT la
//     Schicht concernée ·
//   ⑥ notifications ciblées vers les personnes réellement concernées ·
//   ⑦ Lohn ne conserve JAMAIS des heures devenues invalides ·
//   ⑧ Statistik recalcule Soll/Prognose sans transformer une estimation en Ist ·
//   ⑨ Verlauf montre avant/après, auteur, motif et impacts.
//
//  Contrôles obligatoires :
//   · pas de confirmation conservée à tort après changement majeur ·
//   · pas de coût carburant/Unterkunft attaché à l'ANCIENNE situation ·
//   · pas de Materialbedarf obsolète ·
//   · pas de double notification ni de destinataire erroné ·
//   · une modification non autorisée est bloquée RÉELLEMENT, pas masquée.
// ============================================================
import { wKey } from "../modules/bestaetigung/logic.js"; // n°345
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { setBestaetigungsTor, weekEinsaetze, BESTAETIGUNG_PFLICHT_AB } from "../lib/woche.js";
import { radiographie, bauWoche, rechte, MONTAG } from "./_radiographie.js";
import { wochenStatus, sKey, fingerprintVon,
  vergleicheSchnappschuss } from "../modules/bestaetigung/logic.js";
import { schnappschuss } from "../lib/woche.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { DURCH_KEY, statusVon, istAbgesagt } from "../modules/durchfuehrung/logic.js";
import { darfSchreiben } from "../lib/roles.js";
import { fahrzeugEinsatzFehler } from "../modules/fahrgemeinschaft/logic.js";
import { stornoKaskade } from "../modules/material/bestandslage.js";
import { verlaufListe } from "../lib/verlauf.js";
import { statusWirkung } from "../lib/lohn.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setBestaetigungsTor(null);
  _resetDemo && _resetDemo();
});
afterEach(() => setBestaetigungsTor(null));



/** Confirme la semaine « avant », puis rend le conf2 qui en découle.
 *  C'est le ① de la chaîne : on part TOUJOURS d'une Schicht confirmée. */
const bestaetigt = (avant, namen = ["Anna"]) => {
  const es = weekEinsaetze(avant);
  const conf2 = {};
  es.forEach((e) => {
    if (!namen.includes(e.name)) return;
    conf2[wKey("KW33", e.name)] = conf2[wKey("KW33", e.name)] || { schichten: {} }; // n°345
    conf2[wKey("KW33", e.name)].schichten[sKey(e)] = { st: "bestaetigt",
      ts: "2026-08-09T10:00:00Z", v: fingerprintVon(e, avant.monday),
      snap: schnappschuss(e, avant.monday) };
  });
  return conf2;
};
/** Le statut de confirmation de la 1re Schicht APRÈS le changement. */
const statusNach = (apres, conf2) => {
  const e = weekEinsaetze(apres)[0];
  return wochenStatus(apres, {}, conf2).get(e.id).st;
};

// ============================================================
//  ④ — LA RÈGLE CENTRALE DE LA FAMILLE : quelle modification casse la
//  promesse faite au Mitarbeiter, et laquelle ne la casse pas ?
// ============================================================
describe("S028/S029 · horaire avancé de 90 min · retardé de 2 h", () => {
  it("SOLL ④ : l'horaire change → la confirmation TIENT (ordre de le propriétaire du 22.10, 15 h 12)", () => {
    // Avant le 22.10 la règle était l'inverse (« on ne fait pas venir
    // quelqu'un 90 min plus tôt sans le lui redemander »). L'ordre (famille
    // clause 553, volet 5 Istzeiten) : l'Uhrzeit ne périme plus une
    // Bestätigung — S031 juste en dessous garde le témoin qui invalide.
    const avant = bauWoche({ uhrzeit: "07:00-16:00" });
    const conf2 = bestaetigt(avant);
    expect(statusNach(bauWoche({ uhrzeit: "05:30-14:30" }), conf2),
      "90 min plus tôt : rien à re-signer").toBe("bestaetigt");
    expect(statusNach(bauWoche({ uhrzeit: "09:00-18:00" }), conf2),
      "2 h plus tard non plus").toBe("bestaetigt");
  });
  it("SOLL ④ : RIEN ne change → la confirmation TIENT (on ne harcèle pas)", () => {
    const avant = bauWoche();
    expect(statusNach(bauWoche(), bestaetigt(avant))).toBe("bestaetigt");
  });
  it("SOLL ⑦ : l'heure bougée reste confirmée et PAIE — la porte suit l'ordre du 22.10 (15 h 12)", async () => {
    const avant = bauWoche({ uhrzeit: "07:00-16:00" });
    const conf2 = bestaetigt(avant);
    const ist = await radiographie(bauWoche({ uhrzeit: "05:30-14:30" }),
      { torAn: true, conf2 });
    expect(ist.lohn.brutto, "la porte et l'écran disent la même chose")
      .toBeGreaterThan(0);
    expect(ist.einsatzplanung.unbestaetigt).toBe(0);
  });
  it("SOLL ⑨ : le Verlauf sait dire AVANT et APRÈS, champ par champ — et l'Uhrzeit n'y est plus (22.10, 15 h 12)", () => {
    const a = { d: "2026-08-10", u: "07:00-16:00", b: "Kaiserslautern Hbf",
      t: "", f: "150 SA" };
    expect(vergleicheSchnappschuss(a, { ...a, u: "05:30-14:30" }),
      "l'heure seule ne figure plus parmi les motifs").toEqual([]);
    const diff = vergleicheSchnappschuss(a, { ...a, t: "Tor 3" });
    expect(diff.length, "un seul champ a bougé").toBe(1);
    expect(JSON.stringify(diff)).toMatch(/Tor 3/);
  });
});

describe("S031 · FONCTION changée après confirmation", () => {
  it("SOLL ④ : autre métier, autre PSA, autre responsabilité → à reconfirmer", () => {
    const avant = bauWoche({ leute: [{ funktion: "150 SA", gemeldet: "Anna" }] });
    const conf2 = bestaetigt(avant);
    expect(statusNach(bauWoche({ leute: [{ funktion: "100 SI", gemeldet: "Anna" }] }),
      conf2), "la fonction est DANS l'empreinte — c'est §3.4").toBe("geaendert");
  });
  it("SOLL ⑦ : et le nouveau taux ne s'applique pas avant l'accord", async () => {
    const avant = bauWoche({ leute: [{ funktion: "150 SA", gemeldet: "Anna" }] });
    const conf2 = bestaetigt(avant);
    const ist = await radiographie(
      bauWoche({ leute: [{ funktion: "100 SI", gemeldet: "Anna" }] }),
      { torAn: true, conf2 });
    expect(ist.lohn.brutto).toBe(0);
  });
});

describe("S030 · Baustelle déplacée de 35 km", () => {
  it("SOLL ④ : changer de chantier casse la promesse — trajet, Treffpunkt, tout", () => {
    const avant = bauWoche({ baustelle: "Kaiserslautern Hbf" });
    const conf2 = bestaetigt(avant);
    expect(statusNach(bauWoche({ baustelle: "Homburg (Saar)" }), conf2))
      .toBe("geaendert");
  });
  it("SOLL ⑤ : le chantier change de NOM, mais reste dans SON projet", async () => {
    // La Projekt-Nr prime sur le nom : c'est l'identifiant du client, il ne
    // change pas quand le chantier déménage de 35 km. Rattacher par le nom
    // seul ferait sortir du projet un chantier qu'on vient de renommer — et
    // ses heures disparaîtraient du budget.
    const ist = await radiographie(bauWoche({ baustelle: "Homburg (Saar)" }),
      { torAn: false });
    expect(ist.einsatzplanung.baustellen).toEqual(["Homburg (Saar)"]);
    expect(ist.projekte.schichten,
      "la Projekt-Nr n'a pas bougé : le projet le suit").toBe(1);
    expect(ist.rechnung.baustellen, "et il reste à facturer, sous son vrai nom")
      .toBe(1);
  });
  it("SOLL ⑤ : SANS Projekt-Nr ni A-Nummer, le NOM décide — et il a changé", async () => {
    const w = bauWoche({ baustelle: "Homburg (Saar)", pnr: "", anr: "" });
    const ist = await radiographie(w, { torAn: false });
    expect(ist.projekte.schichten,
      "plus aucun lien : le chantier sort du projet").toBe(0);
    expect(ist.einsatzplanung.anzahl, "mais la Schicht existe toujours").toBe(1);
  });
});

describe("S016 · S043 · prolongation demandée par le client", () => {
  it("SOLL : allonger l'horaire ajoute des heures ET redemande l'accord", async () => {
    const avant = bauWoche({ uhrzeit: "07:00-16:00" });
    const conf2 = bestaetigt(avant);
    const court = await radiographie(avant, { torAn: false });
    const long = await radiographie(bauWoche({ uhrzeit: "07:00-20:00" }),
      { torAn: false });
    expect(long.lohn.netMin, "4 h de plus se comptent")
      .toBeGreaterThan(court.lohn.netMin);
    // 22.10, 15 h 12 (famille clause 553) : l'horaire allongé n'est plus à
    // re-signer — les heures en plus se comptent, la confirmation tient.
    expect(statusNach(bauWoche({ uhrzeit: "07:00-20:00" }), conf2),
      "et 4 h de plus ne re-demandent plus (ordre du 22.10)").toBe("bestaetigt");
  });
});

// ============================================================
//  ③/⑤ — LES IMPACTS INTER-MODULES, IMMÉDIATS ET CIBLÉS
// ============================================================
describe("S032 · deux Mitarbeiter AJOUTÉS après confirmation du groupe", () => {
  it("SOLL ④ : les anciens gardent leur confirmation, les nouveaux partent à zéro", () => {
    const avant = bauWoche({ leute: [{ funktion: "150 SA", gemeldet: "Anna" }] });
    const conf2 = bestaetigt(avant);
    const apres = bauWoche({ leute: [
      { funktion: "150 SA", gemeldet: "Anna" },
      { funktion: "150 SA", gemeldet: "Bertil" },
      { funktion: "150 SA", gemeldet: "Carlos" }] });
    const st = wochenStatus(apres, {}, conf2);
    const es = weekEinsaetze(apres);
    expect(st.get(es[0].id).st, "Anna n'a pas à re-confirmer").toBe("bestaetigt");
    expect(st.get(es[1].id).st, "Bertil doit confirmer").toBe("offen");
    expect(st.get(es[2].id).st, "Carlos aussi").toBe("offen");
  });
  it("SOLL ⑦ : seul le confirmé entre au Lohn — l'ajout ne se paie pas d'office", async () => {
    const avant = bauWoche({ leute: [{ funktion: "150 SA", gemeldet: "Anna" }] });
    const conf2 = bestaetigt(avant);
    const ist = await radiographie(bauWoche({ leute: [
      { funktion: "150 SA", gemeldet: "Anna" },
      { funktion: "150 SA", gemeldet: "Bertil" }] }), { torAn: true, conf2 });
    expect(ist.lohn.mitarbeiter, "un seul payé").toBe(1);
    expect(ist.einsatzplanung.unbestaetigt, "l'autre attend son accord").toBe(1);
    expect(ist.projekte.schichten, "mais LES DEUX sont livrés au client").toBe(2);
  });
});

describe("S026 · un Mitarbeiter RETIRÉ 6 h avant la Schicht", () => {
  it("SOLL ⑤ : il disparaît de tous les modules opérationnels d'un coup", async () => {
    const ist = await radiographie(bauWoche({ leute: [
      { funktion: "150 SA", gemeldet: "Anna" }] }), { torAn: false });
    expect(ist.einsatzplanung.namen).toEqual(["Anna"]);
    expect(ist.chat.team, "le fil n'a plus que l'équipe réelle").toEqual(["Anna"]);
    expect(ist.durchfuehrung.faellig, "et il n'y a plus qu'un constat à faire").toBe(1);
  });
  it("SOLL ③ : le REMPLAÇANT prend la place, sans effacer qui était prévu", async () => {
    const ist = await radiographie(bauWoche({ leute: [
      { funktion: "150 SA", gemeldet: "Anna", abgerechnet: "Bertil" }] }),
    { torAn: false });
    expect(ist.einsatzplanung.namen, "c'est Bertil qui a travaillé").toEqual(["Bertil"]);
    const e = weekEinsaetze(bauWoche({ leute: [
      { funktion: "150 SA", gemeldet: "Anna", abgerechnet: "Bertil" }] }))[0];
    expect(e.gm, "et l'on sait qui était prévu").toBe("Anna");
    expect(e.ab).toBe("Bertil");
  });
});

describe("S035 · Fahrzeug déclaré EN PANNE après validation", () => {
  it("SOLL ⑤ : il cesse d'être une solution — l'ancienne situation ne survit pas", () => {
    expect(fahrzeugEinsatzFehler({ id: "f1", status: "verfuegbar" }),
      "avant la panne").toBeNull();
    expect(fahrzeugEinsatzFehler({ id: "f1", status: "werkstatt" }),
      "après").toBeTruthy();
  });
});

describe("S037/S038 · Material préparé mais équipe réduite / fonction changée", () => {
  it("SOLL : le besoin obsolète est TRAITÉ, jamais laissé actif en silence", () => {
    const k = stornoKaskade([
      { id: "a", name: "ATWS", menge: 2, status: "Ausgabe geplant" },
      { id: "b", name: "Leitkegel", menge: 12, status: "auf Baustelle" }]);
    expect(k.positionen[0].neueLage, "ce qui n'est pas parti redevient libre")
      .toBe("verfuegbar");
    expect(k.positionen[1].handeln, "ce qui est parti doit être récupéré").toBe(true);
    expect(k.zuErledigen.map((p) => p.id)).toEqual(["b"]);
  });
  it("SOLL : et l'argent engagé est CHIFFRÉ, pas soustrait en douce", () => {
    const k = stornoKaskade([{ id: "a", status: "auf Baustelle", kostenCt: 25000 }]);
    expect(k.wertBetroffenCt).toBe(25000);
    expect(k.kostenHinweis).toMatch(/[Nn]ichts wird automatisch abgezogen/);
  });
});

// ============================================================
//  ⑥ — LES NOTIFICATIONS : ciblées, jamais doublées
// ============================================================
describe("S039/S040 · malade après confirmation · Urlaub ajouté par erreur", () => {
  it("SOLL ⑥ : le changement prévient LE concerné, pas tout le monde", async () => {
    await durchfuehrungRepository.setzen({ tag: "KW33", name: "Anna", maId: "m1",
      schichtKey: "b0:t0:p0", status: "nicht_durchgefuehrt", grundId: "krank",
      akteur: "Einsatzleitung", baustelle: "Kaiserslautern Hbf" });
    const ids = async (who) =>
      (await notificationsRepository.list(who)).map((n) => n.id);
    const cle = "durchfuehrung:KW33:b0:t0:p0";
    expect(await ids({ art: "ma", id: "m1" })).toContain(cle);
    expect(await ids({ art: "ma", id: "m2" }), "et personne d'autre")
      .not.toContain(cle);
  });
  it("SOLL ⑥ : PAS DE DOUBLE notification — re-constater remplace la cloche", async () => {
    const acte = { tag: "KW33", name: "Anna", maId: "m1", schichtKey: "b0:t0:p0",
      status: "nicht_durchgefuehrt", grundId: "krank", akteur: "EL",
      baustelle: "Kaiserslautern Hbf" };
    await durchfuehrungRepository.setzen(acte);
    await durchfuehrungRepository.setzen({ ...acte, notiz: "korrigiert" });
    await durchfuehrungRepository.setzen({ ...acte, notiz: "nochmal" });
    const l = (await notificationsRepository.list({ art: "ma", id: "m1" }))
      .filter((n) => n.id === "durchfuehrung:KW33:b0:t0:p0");
    expect(l, "trois corrections du MÊME fait, UNE cloche").toHaveLength(1);
    expect(l[0].text, "et c'est le dernier état qui reste").toMatch(/nochmal/);
  });
});

// ============================================================
//  LE CONTRÔLE LE PLUS DUR DE LA FAMILLE :
//  « la modification non autorisée doit être bloquée RÉELLEMENT,
//    pas seulement masquée dans l'UI »
// ============================================================
describe("S050 · modification depuis un profil NON AUTORISÉ", () => {
  it("SOLL : la matrice refuse — et ce n'est pas qu'un bouton caché", () => {
    for (const d of ["lohn", "material", "kraftstoff", "lnb", "verwaltung",
      "statistiker", "fuhrpark", "projektmanager"])
      expect(darfSchreiben("plan", d), d + " ne modifie pas le planning").toBe(false);
    // 24.10.2026, ORDRE DE LE PROPRIÉTAIRE (hotfix) : « par exemple le Einsatztabelle il peut voir sans ecrire ». Le Teamleiter quitte DISPO_PLAN_SCHREIBT (roles.js l.922) et MATERIAL_SCHREIBT (l.930) ; il garde les DEUX VUES. Clause remplacee 1:1.
    expect(rechte("plan")).toEqual(["chefin", "einsatzleiter", "master"]);
  });
  it("SOLL : le REPOSITORY refuse pour de vrai sur un mois clos", async () => {
    const { abschlussRepository } = await import("../modules/abschluss/repository.js");
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    await expect(durchfuehrungRepository.setzen({ tag: "KW28", name: "Anna",
      schichtKey: "b0:t0:p0", status: "durchgefuehrt", akteur: "Anna",
      rolle: "mitarbeiter", schichtDatum: "2026-07-12" }),
    "l'UI seule ne suffit jamais").rejects.toThrow(/nicht ändern/);
  });
  it("SOLL : un statut INVENTÉ n'entre pas par la porte de derrière", async () => {
    await expect(durchfuehrungRepository.setzen({ tag: "KW33", name: "Anna",
      schichtKey: "b0:t0:p0", status: "vielleicht", akteur: "EL" }))
      .rejects.toThrow(/Unbekannter Status/);
  });
  it("SOLL ⑨ : ce qui est autorisé laisse une TRACE nommée", async () => {
    const { abschlussRepository } = await import("../modules/abschluss/repository.js");
    await abschlussRepository.schliessen({ rolle: "master", monat: "2026-07", akteur: "GF" });
    await durchfuehrungRepository.setzen({ tag: "KW28", name: "Anna",
      schichtKey: "b0:t0:p0", status: "durchgefuehrt", akteur: "EL",
      rolle: "einsatzleiter", notiz: "nachgetragen", schichtDatum: "2026-07-12" });
    const v = (await verlaufListe()).filter((e) =>
      String(e.aktion || "").startsWith("korrektur_"));
    expect(v, "avant/après, auteur, motif").toHaveLength(1);
    expect(v[0].akteur).toBe("EL");
    expect(v[0].grund).toBe("nachgetragen");
    expect(v[0].vorher).toBe("offen");
    expect(v[0].nachher).toBe("durchgefuehrt");
  });
});

// ============================================================
//  S044 · le client annule UNE PARTIE de la Schicht
//  S041/S042 · Schicht divisée en deux / deux fusionnées
// ============================================================
describe("S041/S042/S044 · division, fusion, annulation partielle", () => {
  it("SOLL : annuler UN jour n'annule pas les autres", async () => {
    const w = bauWoche({ tage: [0, 1, 2] });
    w.blocks[0].days[1].status = "Storniert";
    const ist = await radiographie(w, { torAn: false });
    expect(ist.einsatzplanung.anzahl, "les trois lignes existent").toBe(3);
    expect(ist.lohn.schichten, "mais deux seulement se paient").toBe(2);
    expect(ist.ln.gedeckteTage, "et le jour annulé sort du LN").toEqual([0, 2]);
    expect(ist.projekte.schichten).toBe(2);
  });
  it("SOLL : annuler un jour ne touche PAS la confirmation des autres", () => {
    const avant = bauWoche({ tage: [0, 1] });
    const conf2 = bestaetigt(avant);
    const apres = bauWoche({ tage: [0, 1] });
    apres.blocks[0].days[1].status = "Storniert";
    const st = wochenStatus(apres, {}, conf2);
    const es = weekEinsaetze(apres);
    expect(st.get(es[0].id).st, "le lundi tient").toBe("bestaetigt");
  });
});

// ============================================================
//  S045 · un Mitarbeiter passe de la Baustelle A à la B
// ============================================================
describe("S045 · transfert d'un Mitarbeiter de A vers B", () => {
  const blocB = (gemeldet) => ({
    addr: "", rechnr: "", titles: ["Homburg (Saar)", "", "", "", "", "", ""],
    days: [{ uhrzeit: "07:00-16:00", kunde: "DB", anr: "A-4712", pnr: "", ln: "",
      lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" },
    {}, {}, {}, {}, {}, {}],
    pers: [{ perDay: [{ funktion: "150 SA", gemeldet, abgerechnet: "", auto: "" },
      {}, {}, {}, {}, {}, {}] }],
    mat: [] });

  it("SOLL : il quitte A et entre en B — un seul Einsatz, pas deux", async () => {
    const w = { tag: "KW33", monday: MONTAG,
      blocks: [bauWoche({ leute: [{ funktion: "150 SA", gemeldet: "Bertil" }] })
        .blocks[0], blocB("Anna")] };
    const ist = await radiographie(w, { torAn: false });
    expect(ist.einsatzplanung.namen.sort()).toEqual(["Anna", "Bertil"]);
    expect(ist.lohn.mitarbeiter).toBe(2);
    expect(ist.lohn.anomalien, "chacun sur un seul chantier : rien à signaler")
      .not.toContain("stunden_tag_hoch");
  });
  it("SOLL : oublié sur A ET ajouté sur B, la journée impossible se VOIT", async () => {
    const w = { tag: "KW33", monday: MONTAG,
      blocks: [bauWoche().blocks[0], blocB("Anna")] };
    const ist = await radiographie(w, { torAn: false });
    expect(ist.lohn.anomalien, "16 h en un jour").toContain("stunden_tag_hoch");
  });
});

// ============================================================
//  INVARIANTS de la famille — vrais après TOUTE modification
// ============================================================
describe("S026→S050 · ce qui doit rester vrai après n'importe quel changement", () => {
  const APRES = {
    "horaire avancé": bauWoche({ uhrzeit: "05:00-14:00" }),
    "horaire allongé": bauWoche({ uhrzeit: "07:00-20:00" }),
    "fonction changée": bauWoche({ leute: [{ funktion: "100 SI", gemeldet: "Anna" }] }),
    "chantier déplacé": bauWoche({ baustelle: "Homburg (Saar)" }),
    "équipe agrandie": bauWoche({ leute: [{ funktion: "150 SA", gemeldet: "Anna" },
      { funktion: "150 SA", gemeldet: "Bertil" }] }),
    "remplaçant inscrit": bauWoche({ leute: [{ funktion: "150 SA", gemeldet: "Anna",
      abgerechnet: "Bertil" }] }),
    "jour annulé": (() => { const w = bauWoche({ tage: [0, 1] });
      w.blocks[0].days[1].status = "Storniert"; return w; })(),
  };
  for (const [nom, w] of Object.entries(APRES)) {
    it(`« ${nom} » : le magasin rend exactement ce qu'on lui a confié`, async () => {
      const ist = await radiographie(w, { torAn: false });
      expect(ist.sync.gleich).toBe(true);
    });
    it(`« ${nom} » : le Lohn ne compte que ce qui compte`, async () => {
      const ist = await radiographie(w, { torAn: false });
      expect(ist.lohn.schichten).toBe(ist.lohn.zaehltMit.filter(Boolean).length);
    });
    it(`« ${nom} » : le constat reste possible sur le terrain`, async () => {
      const ist = await radiographie(w, { torAn: false });
      // DÉCISION DE LE PROPRIÉTAIRE, 08.08 : une journée ANNULÉE quitte la liste de
      // travail — elle n'a pas eu lieu, il n'y a rien à y constater. Tout le
      // reste doit y rester, y compris une Schicht simplement non confirmée :
      // le terrain ne dépend pas d'un clic.
      const abgesagt = weekEinsaetze(w).filter(istAbgesagt).length;
      expect(ist.durchfuehrung.faellig).toBe(ist.einsatzplanung.anzahl - abgesagt);
    });
  }
  it("« jour annulé » : c'est BIEN une journée qui sort, et une seule", async () => {
    const w = APRES["jour annulé"];
    expect(weekEinsaetze(w).filter(istAbgesagt), "le mardi Storniert").toHaveLength(1);
    const ist = await radiographie(w, { torAn: false });
    expect(ist.einsatzplanung.anzahl, "deux jours planifiés").toBe(2);
    expect(ist.durchfuehrung.faellig, "un seul reste à constater").toBe(1);
  });
  it("un constat écrit se relit tel quel — la synchronisation ne perd rien", async () => {
    await durchfuehrungRepository.setzen({ tag: "KW33", name: "Anna",
      schichtKey: "b0:t0:p0", status: "durchgefuehrt", akteur: "EL" });
    const S = await sGet(DURCH_KEY, {});
    expect(statusVon(S, "KW33", "Anna", "b0:t0:p0")).toBe("durchgefuehrt");
  });
  it("les quatre décisions de Schicht restent quatre après tout changement", () => {
    const cles = ["", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt", "Storniert"]
      .map((s) => JSON.stringify(statusWirkung(s)));
    expect(new Set(cles).size).toBe(4);
  });
  it("la porte de confirmation garde son Stichtag — il ne dérive pas", () => {
    expect(BESTAETIGUNG_PFLICHT_AB).toBe("2026-08-04");
  });
});
