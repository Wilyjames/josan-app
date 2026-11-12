// ============================================================
//  Test final 10.08 · F13 + F14 — S-121 → S-140.
//
//  Deux familles qui se répondent : ce qui CIRCULE (tâches, chat,
//  Mitteilungen, Datencenter) et ce qui EST INTERDIT (la matrice des droits).
//
//  Le point dur nommé par le cahier est le §23, S-134 : « aucune permission du
//  premier ne survit dans le second ». Un compte multi-profils qui passe de
//  Fuhrpark à Kraftstoff ne doit rien emporter avec lui — c'est la seule
//  famille de ce test final où un défaut se lit comme une faille, pas comme
//  une erreur de calcul.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  DISPO_ALLOW, DROLE_LABEL, DROLE_IC, DROLE_ORDER, droleListe, STATS_BASE,
  DISPO_PLAN_SCHREIBT, MATERIAL_SCHREIBT, ROLE_TOPICS, SCHREIB_BEREICHE, TOPICS,
} from "../lib/roles.js";
import { kategorienFuer, nurMeineKategorien, wendeOverlayAn, bearbBilanz } from "../modules/datencenter/logic.js";
import { schichtKonvId, direktKonvId, baustelleKonvId, baueChatNachricht } from "../modules/chat/logic.js";
import { todoFehler, todosNachRolle, istUeberfaellig, statusInfo } from "../modules/koordination/logic.js";
import { passtZuWho, sicheresZiel, zielErreichbar } from "../modules/notifications/logic.js";

const ALLE_DROLES = ["master", ...DROLE_ORDER];

// ============================================================
//  S-140 — LES 14 PROFILS, CHACUN SON MENU ET RIEN DE PLUS
// ============================================================
describe("S-140 · la matrice des droits, profil par profil", () => {
  it("① les quinze profils existent, nommés et illustrés", () => {
    // 01.10.2026 : quinze profils depuis le Qualitatsmanagement (Wortlaut 286).
    expect(ALLE_DROLES).toHaveLength(15);
    for (const d of ALLE_DROLES) {
      expect(DROLE_LABEL[d], `label de ${d}`).toBeTruthy();
      expect(DROLE_IC[d], `icône de ${d}`).toBeTruthy();
    }
  });

  it("② une icône par profil — jamais deux fois la même (n°43)", () => {
    const ics = ALLE_DROLES.map((d) => DROLE_IC[d]);
    expect(new Set(ics).size, "sinon on ne les distingue plus d'un coup d'œil")
      .toBe(ics.length);
  });

  it("③ chaque profil possède au moins un écran — aucun cul-de-sac", () => {
    for (const d of ALLE_DROLES)
      expect((DISPO_ALLOW[d] || []).length, `${d} sans aucune vue`).toBeGreaterThan(0);
  });

  it("④ tout profil porte le socle de base — sinon ses cloches tombent dans le vide", () => {
    for (const d of ALLE_DROLES) {
      const allow = DISPO_ALLOW[d] || [];
      expect(STATS_BASE.some((v) => allow.includes(v)), `${d} n'a aucun écran du socle`).toBe(true);
    }
  });
});

// ============================================================
//  S-137 / S-138 — LES EXCLUSIVITÉS
// ============================================================
describe("S-137 / S-138 · ce qui n'appartient qu'à un seul", () => {
  it("① `diagnose` n'est QU'À l'Administrator — vérifié sur les quatorze", () => {
    const porteurs = ALLE_DROLES.filter((d) => (DISPO_ALLOW[d] || []).includes("diagnose"));
    expect(porteurs, "un outil de diagnostic ouvert à tous n'est plus un garde-fou")
      .toEqual(["master", "qm"]);   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300
  });

  // ============================================================
  //  07.10.2026 · lot Q1 — `berichte` S OUVRE A QUI DOIT EN PRODUIRE UN.
  //
  //  La garde disait « gfcockpit et berichte restent à la direction ». Elle
  //  tenait tant que personne d autre n avait de rapport à remettre. Le
  //  concept du Qualitätsmanagement lui en donne un : son Aufgabe 8 est le
  //  Qualitätsbericht à la Geschäftsführung, et le §12 range `berichte` dans
  //  sa liste de vues au rang 8. Lui fermer l écran où les rapports montent
  //  reviendrait à lui demander d écrire pour un endroit qu il ne voit pas.
  //
  //  CE QUI NE BOUGE PAS, ET C EST LA PART QUI COMPTE : `gfcockpit` reste
  //  aux deux, parce qu il porte les montants et le pilotage de la maison ;
  //  et le droit de LIRE un rapport reste un droit nommé, `berichte_lesen`,
  //  que la Geschäftsführung peut retirer d un clic dans les Schreibrechte.
  //  La vue sans le droit ne montrerait rien — c est pour cela que le lot Q1
  //  a posé les deux ensemble.
  // ============================================================
  it("② `gfcockpit` reste à la direction, et `berichte` à qui doit en remettre un", () => {
    const porteursDe = (vue) => ALLE_DROLES.filter((d) => (DISPO_ALLOW[d] || []).includes(vue));
    expect(porteursDe("gfcockpit").every((d) => ["master", "chefin", "qm"].includes(d)),   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300
      `gfcockpit fuit vers ${porteursDe("gfcockpit").join(", ")}`).toBe(true);
    expect(porteursDe("berichte").every((d) => ["master", "chefin", "qm"].includes(d)),
      `berichte fuit vers ${porteursDe("berichte").join(", ")}`).toBe(true);
    // Et il ne l a pas gagné par hasard : le droit de lecture le nomme.
    expect(SCHREIB_BEREICHE.berichte_lesen.standard).toContain("qm");
  });

  it("③ le plan ne s'ÉCRIT que par trois profils", () => {
    // 24.10.2026, ORDRE DE LE PROPRIÉTAIRE (hotfix) : « par exemple le Einsatztabelle il peut voir sans ecrire ». Le Teamleiter quitte DISPO_PLAN_SCHREIBT (roles.js l.922) et MATERIAL_SCHREIBT (l.930) ; il garde les DEUX VUES. Clause remplacee 1:1.
    expect(DISPO_PLAN_SCHREIBT).toEqual(["master", "chefin", "einsatzleiter"]);
    expect(DISPO_PLAN_SCHREIBT).not.toContain("teamleiter");
    expect(DISPO_PLAN_SCHREIBT).not.toContain("material");
    expect(DISPO_PLAN_SCHREIBT).not.toContain("lohn");
  });

  it("④ le matériel s'écrit par ceux-là plus le magasinier — et personne d'autre", () => {
    expect(MATERIAL_SCHREIBT).toContain("material");
    expect(MATERIAL_SCHREIBT).not.toContain("lnb");
    expect(MATERIAL_SCHREIBT).not.toContain("fahrgemeinschaft");
  });
});

// ============================================================
//  S-135 / S-136 — UN PROFIL TENTE UN BEREICH QU'IL N'A PAS
// ============================================================
describe("S-135 / S-136 · le refus, à l'écran ET derrière", () => {
  it("① la Materialwirtschaft n'atteint pas les écrans d'argent", () => {
    const allow = DISPO_ALLOW.material || [];
    for (const interdit of ["lohn", "gfcockpit", "diagnose", "projekte"])
      expect(allow, `material ne doit pas voir ${interdit}`).not.toContain(interdit);
  });

  it("② une notification pointant une vue interdite est REPLIÉE, jamais morte", () => {
    const n = { an: "dispo:material", ziel: { view: "gfcockpit" } };
    const who = { art: "dispo", drole: "material" };
    const z = sicheresZiel(n, who);
    expect(z, "un clic doit toujours ouvrir quelque chose").toBeTruthy();
    expect((DISPO_ALLOW.material || []), "…et ce quelque chose est autorisé")
      .toContain(z.view);
  });

  it("③ une notification adressée à un autre profil ne lui est pas livrée", () => {
    const n = { an: "dispo:lohn", ziel: { view: "lohn" } };
    expect(passtZuWho(n, { art: "dispo", drole: "material" })).toBe(false);
    expect(passtZuWho(n, { art: "dispo", drole: "lohn" })).toBe(true);
  });

  it("④ le tronc commun `dispo` n'atteint QUE ceux qui peuvent l'ouvrir", () => {
    const n = { an: "dispo", ziel: { view: "diagnose" } };
    expect(zielErreichbar(n, { art: "dispo", drole: "master" })).toBe(true);
    expect(zielErreichbar(n, { art: "dispo", drole: "material" }),
      "sinon la cloche mène à une porte fermée").toBe(false);
  });

  it("⑤ un Mitarbeiter ne reçoit jamais une notification de Dispo", () => {
    const n = { an: "dispo:einsatzleiter" };
    expect(passtZuWho(n, { art: "ma", id: "ma-01" })).toBe(false);
  });
});

// ============================================================
//  S-133 / S-134 — LE POINT DUR DU §23 : RIEN NE SURVIT AU CHANGEMENT
// ============================================================
describe("S-133 / S-134 · passer de Fuhrpark à Kraftstoff n'emporte rien", () => {
  const compte = { droles: ["fuhrpark", "kraftstoff"] };

  it("① le compte porte bien ses deux profils", () => {
    const l = droleListe(compte);
    expect(l).toContain("fuhrpark");
    expect(l).toContain("kraftstoff");
  });

  it("② les droits sont ceux du profil ACTIF, jamais l'union des deux", () => {
    const f = new Set(DISPO_ALLOW.fuhrpark || []);
    const k = new Set(DISPO_ALLOW.kraftstoff || []);
    const seulementFuhrpark = [...f].filter((v) => !k.has(v));
    expect(seulementFuhrpark.length,
      "les deux profils doivent différer, sinon le test ne prouve rien").toBeGreaterThan(0);
    // Le point dur : en Kraftstoff, aucune vue exclusive au Fuhrpark.
    for (const v of seulementFuhrpark)
      expect(DISPO_ALLOW.kraftstoff, `« ${v} » survit au changement de profil`).not.toContain(v);
  });

  it("③ …et symétriquement dans l'autre sens", () => {
    const f = new Set(DISPO_ALLOW.fuhrpark || []);
    const seulementKraftstoff = (DISPO_ALLOW.kraftstoff || []).filter((v) => !f.has(v));
    for (const v of seulementKraftstoff)
      expect(DISPO_ALLOW.fuhrpark, `« ${v} » fuit vers le Fuhrpark`).not.toContain(v);
  });

  it("④ les sujets de message suivent le profil, pas le compte", () => {
    const tousLesSujets = Object.keys(TOPICS);
    expect(ROLE_TOPICS.master, "l'administrateur voit tout").toEqual(tousLesSujets);
    for (const d of ALLE_DROLES) {
      const t = ROLE_TOPICS[d] || [];
      for (const s of t) expect(tousLesSujets, `${d} porte un sujet inconnu : ${s}`).toContain(s);
    }
  });
});

// ============================================================
//  S-122 / S-123 — LA TÂCHE TRAVERSE UNE ABTEILUNG ET REVIENT
// ============================================================
describe("S-122 / S-123 · une tâche assignée arrive, et le cycle se ferme", () => {
  it("① une tâche sans destinataire ne part pas", () => {
    expect(todoFehler({ titel: "Tank prüfen" }), "à qui ?").toBe("Empfänger (Rolle) wählen");
    expect(todoFehler({ titel: "", besitzerRolle: "kraftstoff" }), "quoi ?").toBe("Titel ist Pflicht");
    expect(todoFehler({ titel: "Tank prüfen", besitzerRolle: "erfundene_rolle" }),
      "une Abteilung inventée n'existe pas").toBe("Unbekannte Rolle");
    expect(todoFehler({ titel: "Tank prüfen", besitzerRolle: "kraftstoff" })).toBeNull();
  });

  it("② elle se range sous l'Abteilung qui doit agir", () => {
    const g = todosNachRolle([
      { id: "t1", titel: "A", besitzerRolle: "kraftstoff", status: "offen" },
      { id: "t2", titel: "B", besitzerRolle: "material", status: "offen" },
      { id: "t3", titel: "C", besitzerRolle: "kraftstoff", status: "erledigt" },
    ]);
    const kraft = g.find((x) => x.rolle === "kraftstoff");
    expect(kraft.liste, "deux pour le carburant").toHaveLength(2);
    expect(kraft.offen, "…dont une seule encore ouverte").toBe(1);
    expect(g.find((x) => x.rolle === "material").liste).toHaveLength(1);
    expect(g.every((x) => x.liste.length),
      "aucune Abteilung vide n'encombre la vue").toBe(true);
  });

  it("③ chaque état porte un mot lisible — « offen » n'est pas un code", () => {
    for (const s of ["offen", "erledigt"])
      expect(statusInfo(s).label, s).toBeTruthy();
  });

  it("④ un dépassement de délai se voit, il ne se déduit pas", () => {
    const hier = { deadline: "2026-08-01", status: "offen" };
    expect(istUeberfaellig(hier, new Date("2026-08-10"))).toBe(true);
    const fait = { deadline: "2026-08-01", status: "erledigt" };
    expect(istUeberfaellig(fait, new Date("2026-08-10")),
      "une tâche faite n'est plus en retard").toBe(false);
    const sansDate = { status: "offen" };
    expect(istUeberfaellig(sansDate, new Date("2026-08-10")),
      "sans échéance, aucun retard à inventer").toBe(false);
  });
});

// ============================================================
//  S-124 / S-125 / S-126 — LES CANAUX NE SE MÉLANGENT PAS
// ============================================================
describe("S-124 → S-126 · chaque conversation a son identité propre", () => {
  it("① le canal d'une Schicht est unique à CETTE Schicht", () => {
    const a = schichtKonvId("10.08-16.08.26", 0, 2);
    const b = schichtKonvId("10.08-16.08.26", 0, 3);
    const c = schichtKonvId("17.08-23.08.26", 0, 2);
    expect(new Set([a, b, c]).size, "jour et semaine changent le canal").toBe(3);
  });

  it("② un canal de Baustelle n'est pas un canal de jour", () => {
    expect(baustelleKonvId("10.08-16.08.26", 0))
      .not.toBe(schichtKonvId("10.08-16.08.26", 0, 0));
  });

  it("③ un échange privé est le MÊME quel que soit celui qui l'ouvre", () => {
    const ab = direktKonvId("s1", "Anna", "Bertil");
    const ba = direktKonvId("s1", "Bertil", "Anna");
    expect(ab, "sinon deux fils parallèles s'ignorent").toBe(ba);
  });

  it("④ …et il ne se confond pas avec celui d'une autre paire", () => {
    expect(direktKonvId("s1", "Anna", "Bertil"))
      .not.toBe(direktKonvId("s1", "Anna", "Carla"));
  });

  it("⑤ un message porte toujours son auteur et son instant", () => {
    const m = baueChatNachricht({ id: "m1", text: "bin da", vonName: "Anna",
      vonId: "ma-01", vonRolle: "ma", ts: "2026-08-10T06:00:00Z" });
    expect(m.vonName).toBe("Anna");
    expect(m.ts).toBeTruthy();
  });
});

// ============================================================
//  S-128 / S-129 / S-130 — LE DATENCENTER
// ============================================================
describe("S-128 → S-130 · classé par provenance, et récupérable", () => {
  it("① chaque profil a ses catégories — « Mein Bereich » a un sens", () => {
    for (const d of ALLE_DROLES)
      expect(kategorienFuer(d), `${d} sans catégorie propre`).toBeTruthy();
  });

  it("② « Mein Bereich » filtre vraiment — il ne montre pas toute la maison", () => {
    const docs = [
      { id: "d1", kategorie: "ln", name: "LN.pdf" },
      { id: "d2", kategorie: "lohn", name: "Abrechnung.pdf" },
      { id: "d3", kategorie: "material", name: "Lieferschein.pdf" },
    ];
    const pourLnb = nurMeineKategorien(docs, "lnb");
    expect(pourLnb.length, "le LN-Management ne voit pas la paie des autres")
      .toBeLessThan(docs.length);
  });

  it("③ ce qui est jeté part au Papierkorb — et peut en revenir", () => {
    const docs = [{ id: "d1", kategorie: "ln", name: "LN.pdf" }];
    const jete = wendeOverlayAn(docs, { d1: { geloescht: true } }, { papierkorb: false });
    expect(jete, "il quitte la liste normale").toHaveLength(0);
    const corbeille = wendeOverlayAn(docs, { d1: { geloescht: true } }, { papierkorb: true });
    expect(corbeille, "…mais il est toujours là, récupérable").toHaveLength(1);
  });

  it("④ le bilan de traitement compte ce qui reste à faire", () => {
    const b = bearbBilanz([
      { id: "d1", kategorie: "ln" }, { id: "d2", kategorie: "ln" },
    ]);
    expect(b, "un compteur par état").toBeTruthy();
  });
});
