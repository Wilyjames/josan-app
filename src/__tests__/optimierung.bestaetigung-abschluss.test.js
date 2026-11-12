// ============================================================
//  §3.4 BESTÄTIGUNG VERSIONNÉE + RELANCES · §5.2 ABSCHLUSS-AMPEL
//  Konzept Optimierung 08.08.
//
//  Les deux modules partagent une idée : ne réclamer que ce qui compte.
//  Redemander une confirmation pour un espace en trop, ou peindre en
//  rouge une Schicht à qui il ne manque qu'un ticket, apprend à cliquer
//  sans lire.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  bestaetigungErneutNoetig, gleicherFingerprint, normZeit, normOrt,
  relanceStufe, relanceRang, bestaetigungDeckt, rueckwirkendFehler,
  ablehnungGrundFehler,
} from "../modules/bestaetigung/versionierung.js";
import {
  abschlussAmpel, korrekturPruefen, abschlussUebersicht, AMPEL_WORT,
} from "../modules/durchfuehrung/abschluss.js";

// ─────────────────────── §3.4 versionnée ───────────────────────
describe("§3.4 — quand faut-il redemander une confirmation ?", () => {
  const S = (o = {}) => ({ d: "2026-08-12", u: "07:00-15:00", b: "Speyer Bf",
    t: "Parkplatz Nord", f: "SIPO", ...o });

  it("rien n'a bougé : on ne redemande rien", () => {
    const r = bestaetigungErneutNoetig({ alt: S(), neu: S() });
    expect(r.noetig).toBe(false);
  });
  it("l'heure change vraiment → RIEN à re-signer, mais le changement est DIT (ordre de le propriétaire du 22.10, 15 h 12)", () => {
    // Avant le 22.10 ce banc exigeait une nouvelle confirmation. L'ordre de
    // le propriétaire (famille clause 553) : un changement d'Uhrzeit n'invalide pas
    // les confirmations des Mitarbeiter déjà planifiés.
    const r = bestaetigungErneutNoetig({ alt: S(), neu: S({ u: "05:00-13:00" }) });
    expect(r.noetig).toBe(false);
    expect(r.unwesentlich).toContain("Uhrzeit");
  });
  it("LA FONCTION change → nouvelle confirmation (elle n'était pas suivie)", () => {
    const r = bestaetigungErneutNoetig({ alt: S(), neu: S({ f: "ATWS" }) });
    expect(r.noetig).toBe(true);
    expect(r.gruende.map((g) => g.wort)).toContain("Funktion");
  });
  it("une CORRECTION ADMINISTRATIVE ne redemande RIEN", () => {
    const r = bestaetigungErneutNoetig({
      alt: S(), neu: S({ u: "7.00 – 15.00", b: "  speyer   bf ", t: "Parkplatz  Nord" }) });
    expect(r.noetig, "trois retouches cosmétiques, zéro impact").toBe(false);
    expect(r.unwesentlich).toEqual(["Uhrzeit", "Baustelle", "Treffpunkt"]);
  });
  it("un vrai changement de lieu n'est pas cosmétique", () => {
    expect(bestaetigungErneutNoetig({ alt: S(), neu: S({ b: "Worms Hbf" }) }).noetig).toBe(true);
  });
  it("plusieurs changements : tous nommés", () => {
    const r = bestaetigungErneutNoetig({ alt: S(), neu: S({ d: "2026-08-13", b: "Worms" }) });
    expect(r.gruende.map((g) => g.wort)).toEqual(["Datum", "Baustelle"]);
  });
  it("une condition importante compte comme le reste", () => {
    expect(bestaetigungErneutNoetig({ alt: S({ bed: "" }), neu: S({ bed: "Nachtsperrung" }) })
      .noetig).toBe(true);
  });

  it("les empreintes déjà enregistrées restent valables", () => {
    expect(normZeit("7.00 – 15.00")).toBe(normZeit("07:00-15:00"));
    expect(normOrt("  Speyer   BF ")).toBe(normOrt("speyer bf"));
    expect(gleicherFingerprint("2026-08-12|07:00-15:00|Speyer Bf|Nord",
      "2026-08-12|7.00 – 15.00|  speyer bf|nord"),
    "sinon un déploiement invaliderait toutes les confirmations d'un coup").toBe(true);
    // 22.10, ordre de le propriétaire (15 h 12) : une Uhrzeit déplacée ne périme plus
    // l'empreinte — le témoin contraire passe donc par la Baustelle.
    expect(gleicherFingerprint("2026-08-12|07:00-15:00|Speyer Bf|Nord",
      "2026-08-12|05:00-13:00|Speyer Bf|Nord")).toBe(true);
    expect(gleicherFingerprint("2026-08-12|07:00-15:00|Speyer Bf|Nord",
      "2026-08-12|07:00-15:00|Worms Hbf|Nord")).toBe(false);
  });
});

// ─────────────────────── §3.4 relances ───────────────────────
describe("§3.4 — l'escalade des relances", () => {
  const r = (o) => relanceStufe(o).stufe;

  it("déjà confirmé : plus aucune relance", () => {
    expect(r({ bestaetigt: true, stundenBisStart: 2 })).toBe("keine");
  });
  it("encore loin : on laisse tranquille", () => {
    expect(r({ stundenBisStart: 200 })).toBe("keine");
  });
  it("simple → prioritaire → alerte EL → remplacement", () => {
    expect(r({ stundenBisStart: 90 })).toBe("einfach");
    expect(r({ stundenBisStart: 40 })).toBe("prioritaer");
    expect(r({ stundenBisStart: 20 })).toBe("el_alarm");
    expect(r({ stundenBisStart: 5 })).toBe("ersatz");
  });
  it("imminente : on ne relance plus, on propose des noms", () => {
    const x = relanceStufe({ stundenBisStart: 4, ersatzKandidaten: ["Anna", "Bernd", "Cem", "Dilek"] });
    expect(x.stufe).toBe("ersatz");
    expect(x.aktion).toContain("Anna");
    expect(x.aktion, "trois noms suffisent à décider").not.toContain("Dilek");
  });
  it("sans remplaçant connu, on le dit au lieu de se taire", () => {
    expect(relanceStufe({ stundenBisStart: 4 }).aktion).toContain("kein Ersatz");
  });
  it("un REFUS ne se relance pas — il se remplace, quel que soit le délai", () => {
    expect(r({ abgelehnt: true, stundenBisStart: 300 })).toBe("ersatz");
  });
  it("après le départ, plus de relance : seul l'EL peut encore inscrire", () => {
    const x = relanceStufe({ stundenBisStart: -3 });
    expect(x.stufe).toBe("keine");
    expect(x.text).toContain("Einsatzleiter");
  });
  it("l'escalade se trie par gravité", () => {
    expect(relanceRang("ersatz")).toBeGreaterThan(relanceRang("einfach"));
  });
  it("les seuils se règlent", () => {
    expect(relanceStufe({ stundenBisStart: 40 }, { prioritaerAb: 12 }).stufe).toBe("einfach");
  });
});

// ─────────────────── §3.4 groupée + rétroactif ───────────────────
describe("§3.4 — « toute la semaine » ne signe pas un blanc-seing", () => {
  it("une Schicht ajoutée APRÈS la confirmation n'est pas couverte", () => {
    const d = bestaetigungDeckt(
      { am: "2026-08-10T09:00:00Z" },
      [{ sKey: "a", angelegtAm: "2026-08-09T08:00:00Z" },
        { sKey: "b", angelegtAm: "2026-08-11T08:00:00Z" }]);
    expect(d.gedeckt).toEqual(["a"]);
    expect(d.offen).toEqual(["b"]);
    expect(d.vollstaendig).toBe(false);
  });
  it("la liste explicite des clés prime sur les dates", () => {
    const d = bestaetigungDeckt({ am: "2026-08-10T09:00:00Z", schluessel: ["a", "b"] },
      [{ sKey: "a" }, { sKey: "b" }, { sKey: "c" }]);
    expect(d.gedeckt).toEqual(["a", "b"]);
    expect(d.offen).toEqual(["c"]);
  });

  it("après la Schicht : seul l'Einsatzleiter, avec motif ET source", () => {
    expect(rueckwirkendFehler({ istEinsatzleiter: false, grund: "x", quelle: "app" }))
      .toMatch(/nur der Einsatzleiter/);
    expect(rueckwirkendFehler({ istEinsatzleiter: true, grund: "", quelle: "app" }))
      .toMatch(/Grund/);
    expect(rueckwirkendFehler({ istEinsatzleiter: true, grund: "telefonisch bestätigt", quelle: "" }))
      .toMatch(/Quelle/);
    expect(rueckwirkendFehler({ istEinsatzleiter: true, grund: "telefonisch bestätigt",
      quelle: "telefon" })).toBe(null);
  });
});

// ─────────────────────── §5.2 Abschluss-Ampel ───────────────────────
describe("§5.2 — l'Abschluss-Ampel", () => {
  const VOLL = { durchgefuehrt: true, statusGesetzt: true, teamErfasst: true, zeitenErfasst: true };

  it("tout est là : vert, et on peut clore", () => {
    const a = abschlussAmpel(VOLL);
    expect(a.ampel).toBe("gruen");
    expect(a.abschliessbar).toBe(true);
    expect(a.punkte).toEqual([]);
    expect(AMPEL_WORT.gruen).toBe("Vollständig");
  });
  it("il manque un ticket : JAUNE — ça passe, mais c'est écrit", () => {
    const a = abschlussAmpel({ ...VOLL, tankbelegeOffen: 2 });
    expect(a.ampel).toBe("gelb");
    expect(a.abschliessbar, "un ticket manquant ne fausse ni la paie ni la facture").toBe(true);
    expect(a.text).toContain("2 Tankbeleg");
  });
  it("les Ist-Zeiten manquent : ROUGE — la Schicht compterait 0 heure", () => {
    const a = abschlussAmpel({ ...VOLL, zeitenErfasst: false });
    expect(a.ampel).toBe("rot");
    expect(a.abschliessbar).toBe(false);
    expect(a.blocker[0].was).toContain("0 Stunden");
  });
  it("des coûts sans Zuordnung bloquent : la Statistik serait fausse", () => {
    expect(abschlussAmpel({ ...VOLL, kostenOhneZuordnung: 3 }).abschliessbar).toBe(false);
  });
  it("chaque point dit OÙ aller le chercher", () => {
    const a = abschlussAmpel({ ...VOLL, lnNoetig: true, lnVorhanden: false, materialOffen: 1 });
    expect(a.punkte.map((p) => p.wo)).toEqual(["Leistungsnachweise", "Material"]);
  });
  it("ce qui n'est pas fourni ne se réclame pas", () => {
    expect(abschlussAmpel({ ...VOLL, lnNoetig: false }).ampel).toBe("gruen");
    expect(abschlussAmpel({ ...VOLL }).punkte).toEqual([]);
  });

  it("la vue d'ensemble nomme le motif QUI REVIENT — un défaut de processus", () => {
    const u = abschlussUebersicht([
      { ...VOLL }, { ...VOLL, tankbelegeOffen: 1 }, { ...VOLL, tankbelegeOffen: 1 },
      { ...VOLL, zeitenErfasst: false }]);
    expect(u.gesamt).toBe(4);
    expect(u.gruen).toBe(1);
    expect(u.gelb).toBe(2);
    expect(u.rot).toBe(1);
    expect(u.quote).toBe(25);
    expect(u.haeufigsteGruende[0].anzahl).toBe(2);
    expect(u.haeufigsteGruende[0].was).toContain("Tankbeleg");
  });
});

// ─────────────────── §5.2 correction après clôture ───────────────────
describe("§5.2 — corriger une Schicht close", () => {
  const BASIS = { rolle: "einsatzleiter", grund: "Stunden falsch erfasst",
    schichtDatum: "2026-07-20" };

  it("le bon profil avec un motif : autorisé, et on dit ce que ça touche", () => {
    const k = korrekturPruefen(BASIS);
    expect(k.erlaubt).toBe(true);
    expect(k.art).toBe("normal");
    expect(k.wirktAuf).toEqual(["Lohn", "Statistik", "Verlauf"]);
  });
  it("sans motif, rien ne passe", () => {
    expect(korrekturPruefen({ ...BASIS, grund: "" }).fehler[0]).toMatch(/Grund/);
  });
  it("un profil non autorisé ne corrige pas", () => {
    const k = korrekturPruefen({ ...BASIS, rolle: "mitarbeiter" });
    expect(k.erlaubt).toBe(false);
    expect(k.fehler[0]).toMatch(/Profil/);
  });
  it("après le Monatsabschluss ET sur de l'argent : c'est un NACHTRAG", () => {
    const k = korrekturPruefen({ ...BASIS, monatsabschlussBis: "2026-07-31", betrifftGeld: true });
    expect(k.art).toBe("nachtrag");
    expect(k.hinweis).toContain("nicht still korrigieren");
  });
  it("après le Monatsabschluss sans effet argent : correction tardive", () => {
    const k = korrekturPruefen({ ...BASIS, monatsabschlussBis: "2026-07-31", betrifftGeld: false });
    expect(k.art).toBe("spaet");
    expect(k.wirktAuf).not.toContain("Lohn");
  });
  it("une Schicht du mois EN COURS reste une correction normale", () => {
    expect(korrekturPruefen({ ...BASIS, schichtDatum: "2026-08-05",
      monatsabschlussBis: "2026-07-31" }).art).toBe("normal");
  });
});

// ─────────────── Test final 09.08 §4 — le motif de refus ───────────────
//  Le refus d'une Fahrgemeinschaft exigeait déjà son motif ; celui d'une
//  Schicht, non — alors qu'il est plus lourd de conséquence : il fait
//  passer la relance directement au niveau `ersatz`.
describe("un refus de Schicht sans motif", () => {
  it("est refusé — et la phrase dit pourquoi, pas seulement que", () => {
    const f = ablehnungGrundFehler({ status: "abgelehnt", grund: "" });
    expect(f).toBeTruthy();
    expect(f).toContain("Pflicht");
    expect(f).toContain("Ersatz");
  });
  it("l'est aussi quand le motif n'est que des espaces", () => {
    expect(ablehnungGrundFehler({ status: "abgelehnt", grund: "   " })).toBeTruthy();
  });
  it("passe dès qu'un motif est donné", () => {
    expect(ablehnungGrundFehler({ status: "abgelehnt", grund: "Privater Termin." })).toBe(null);
  });
  it("ne s'applique NI à la confirmation NI à « noch unsicher »", () => {
    // « unsicher » est la porte de sortie de celui qui ne sait pas encore :
    // lui réclamer un motif la refermerait, et il refuserait à la place.
    expect(ablehnungGrundFehler({ status: "bestaetigt", grund: "" })).toBe(null);
    expect(ablehnungGrundFehler({ status: "pendeln", grund: "" })).toBe(null);
  });
  it("est cohérent avec l'escalade : un refus part au niveau `ersatz`", () => {
    // C'est la raison d'être de la règle — le motif sert à CHERCHER.
    expect(relanceStufe({ stundenBisStart: 300, abgelehnt: true }).stufe).toBe("ersatz");
  });
});
