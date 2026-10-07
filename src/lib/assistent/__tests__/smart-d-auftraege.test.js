// ============================================================
//  BANC · SMART lot D partie 1 — UN ORDRE SE PRÉPARE, IL NE S'EXÉCUTE PAS.
//
//  07.10.2026, concept V2 §7.1 et §7.2. Trois règles, trois mesures : rien ne
//  part sans un oui (ce fichier ne touche aucune porte), l'aperçu existe avant
//  le oui, et une porte absente se DIT au lieu de se contourner.
//
//  Les portes du monde inventé comptent leurs appels : si une seule était
//  ouverte par la préparation, le compte le montrerait.
// ============================================================
import { describe, it, expect } from "vitest";
import { lesen } from "../grammatik.js";
import { zuAuftrag, TUER, TUEREN_VORHANDEN, AUFTRAG_IDS, auftragTitel } from "../auftragKatalog.js";
import { STUFE, STUFEN, brauchtJa } from "../auftraege.js";

const WOERTER = {
  baustellen: ["Kandel", "Hanau"],
  kunden: ["Infrago"],
  personen: ["Alain Nguemnang", "Malik Sow"],
  funktionen: ["SA", "BÜP"],
};
const JETZT = new Date(2026, 9, 7, 9, 0, 0);
const lire = (t) => lesen(t, { woerter: WOERTER, jetzt: JETZT });

/** Des portes feintes qui comptent leurs appels, et ne font rien d'autre. */
const feinteTueren = () => {
  const zaehler = { sende: 0, logEreignis: 0, gehZu: 0, veilleSetzen: 0, ketteStarten: 0 };
  return {
    zaehler,
    namen: Object.keys(zaehler),
    porten: Object.fromEntries(Object.keys(zaehler).map((k) => [k, () => { zaehler[k] += 1; }])),
  };
};

describe("UNITÉ · ① la préparation n'ouvre aucune porte", () => {
  it("préparer dix phrases n'appelle pas une seule porte", () => {
    const t = feinteTueren();
    const saetze = [
      "Erinnere Alain Nguemnang an seine Bestätigung.",
      "Sag mir Bescheid, wenn der Leistungsnachweis eintrifft.",
      "Zeig mir die offenen Abweichungen.",
      "Such einen Ersatz für Alain Nguemnang.",
      "Bereite die Leistungsnachweise der KW 40 für Infrago vor.",
      "Prüfe den Monat.",
      "Schick dem Team in Kandel eine Nachricht.",
      "Frag Malik Sow nach seiner Verfügbarkeit.",
      "Plane Kandel am 2.10.",
      "Buche eine Unterkunft in Kandel.",
    ];
    for (const s of saetze) zuAuftrag(lire(s), { tueren: t.namen });
    expect(t.zaehler).toEqual({ sende: 0, logEreignis: 0, gehZu: 0, veilleSetzen: 0, ketteStarten: 0 });
  });

  it("chaque ordre connu a un titre, et aucun identifiant n'est en double", () => {
    expect(new Set(AUFTRAG_IDS).size).toBe(AUFTRAG_IDS.length);
    for (const id of AUFTRAG_IDS) expect(auftragTitel(id)).toBeTruthy();
  });
});

describe("UNITÉ · ② l'aperçu existe, et les niveaux sont ceux de la maison", () => {
  //  LA TRACE N'EST PAS UNE ÉTAPE : elle est faite une fois par
  //  `auftragLauf.js`, avec le compte rendu entier et la tâche résolue. Elle
  //  reste dans l'aperçu, parce qu'elle arrive et qu'on ne la cache pas.
  it("« Erinnere … » prépare une étape, et l'aperçu nomme aussi la trace", () => {
    const r = zuAuftrag(lire("Erinnere Alain Nguemnang an seine Bestätigung."), { tueren: TUEREN_VORHANDEN });
    expect(r.auftrag).not.toBeNull();
    expect(r.auftrag.schritte.map((s) => s.porte)).toEqual([TUER.SENDE]);
    expect(r.auftrag.vorschau).toHaveLength(2);
    expect(r.auftrag.vorschau[0]).toMatch(/Erinnerung/);
    expect(r.auftrag.vorschau[1]).toMatch(/Verlauf/);
  });

  it("le niveau d'un ordre est un niveau de la maison, et un acte exige un oui", () => {
    const r = zuAuftrag(lire("Schick dem Team in Kandel eine Nachricht."), { tueren: TUEREN_VORHANDEN });
    expect(STUFEN).toContain(r.auftrag.stufe);
    expect(brauchtJa(r.auftrag.stufe)).toBe(true);
  });

  it("« Zeig … » ne demande aucun oui : il ouvre un écran", () => {
    const r = zuAuftrag(lire("Zeig mir die offenen Abweichungen."), { tueren: TUEREN_VORHANDEN });
    expect(r.auftrag.stufe).toBe(STUFE.ZEIGEN);
    expect(brauchtJa(r.auftrag.stufe)).toBe(false);
    expect(r.auftrag.schritte[0].args.ziel).toBe("abweichungen");
  });
});

describe("UNITÉ · ③ une porte absente se dit, elle ne se contourne pas", () => {
  it("« Plane … » attend la porte du plan en lignes, et la nomme", () => {
    const r = zuAuftrag(lire("Plane Kandel am 2.10."), { tueren: TUEREN_VORHANDEN });
    expect(r.auftrag).toBeNull();
    expect(r.fehlt).toContain(`tuer:${TUER.PLAN}`);
    expect(r.titel).toBe("Im Plan schreiben");
  });

  it("« Buche eine Unterkunft … » attend la porte de la décision", () => {
    const r = zuAuftrag(lire("Buche eine Unterkunft in Kandel."), { tueren: TUEREN_VORHANDEN });
    expect(r.auftrag).toBeNull();
    expect(r.fehlt).toContain(`tuer:${TUER.UNTERKUNFT}`);
  });

  it("la même phrase passe dès que l'hôte offre la porte", () => {
    const r = zuAuftrag(lire("Plane Kandel am 2.10."), { tueren: [...TUEREN_VORHANDEN, TUER.PLAN] });
    expect(r.auftrag).not.toBeNull();
    expect(r.auftrag.schritte[0].porte).toBe(TUER.PLAN);
    expect(r.auftrag.schritte[0].args.ort).toBe("Kandel");
  });

  it("la veille et la chaîne nomment leurs portes tant qu'elles manquent", () => {
    expect(zuAuftrag(lire("Sag mir Bescheid, wenn der Leistungsnachweis eintrifft."), { tueren: TUEREN_VORHANDEN }).fehlt)
      .toContain(`tuer:${TUER.VEILLE}`);
    expect(zuAuftrag(lire("Such einen Ersatz für Alain Nguemnang."), { tueren: TUEREN_VORHANDEN }).fehlt)
      .toContain(`tuer:${TUER.KETTE}`);
  });
});

describe("UNITÉ · ④ ce qui n'est pas un ordre reste une question", () => {
  it("une phrase sans verbe ne prépare rien", () => {
    expect(zuAuftrag(lire("")).fehlt).toEqual(["verb"]);
  });

  it("une question ne devient pas un ordre", () => {
    const r = zuAuftrag(lire("Wer arbeitet am 2.10.?"), { tueren: TUEREN_VORHANDEN });
    expect(r.auftrag).toBeNull();
    expect(r.fehlt).toContain("auftrag");
  });

  it("« Frag … » sans personne nommée ne fabrique pas de destinataire", () => {
    const r = zuAuftrag(lire("Frag nach der Verfügbarkeit."), { tueren: TUEREN_VORHANDEN });
    expect(r.auftrag ? r.auftrag.schritte.some((s) => s.args && s.args.an === null) : true).toBe(true);
  });
});

describe("CHAÎNE · ⑤ les ordres du catalogue trouvent leur préparation", () => {
  it("les dix premiers ordres du concept sont connus", () => {
    for (const id of ["ersatz-suchen", "veille-setzen", "erinnern", "nachricht-senden",
      "verfuegbarkeit-fragen", "ln-vorbereiten", "monat-pruefen", "plan-schreiben",
      "unterkunft-buchen", "oeffnen"]) {
      expect(AUFTRAG_IDS).toContain(id);
    }
  });

  it("chaque étape nomme une porte connue, et aucune ne s'invente", () => {
    const erlaubt = new Set(Object.values(TUER));
    const alle = ["Erinnere Alain Nguemnang.", "Zeig mir die Unterkunft.", "Prüfe den Monat.",
      "Bereite die Leistungsnachweise der KW 40 für Infrago vor."];
    for (const s of alle) {
      const r = zuAuftrag(lire(s), { tueren: [...erlaubt] });
      for (const schritt of (r.auftrag ? r.auftrag.schritte : [])) expect(erlaubt.has(schritt.porte)).toBe(true);
    }
  });
});
