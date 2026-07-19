// Tests du module dateien (P6, Wortlaut §25 + PLAN-V2 §2.9) : classification
// par domaine (Eingang), cycle de vie du statut, et assemblage du dossier
// Baustellen-Postfach (LN/RE, Kraftstoff, Material, Ereignisse).
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import {
  KLASSIFIKATION, klassifikationenFuer, ALLES_ROLLEN,
  statusVon, alleDateien, eingangDateien, nachKlassifikation, eingangBilanz, eingangBadge,
  postfachBaustellen, baustelleAusKey, postfachLn, postfachMaterial, postfachEreignisse,
  zielBaustellen,
} from "../logic.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

// Semaine : 1 bloc « Kaiserslautern Hbf », 2 jours actifs (Mo, Di), équipe + matériel.
function mkWeek() {
  const b = emptyBlock();
  b.titles[0] = "Kaiserslautern Hbf"; b.titles[1] = "Kaiserslautern Hbf"; b.addr = "Bahnhofstr. 1";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-2291", ln: "X", re: "X", status: "Erfolgreich" };
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-2291", ln: "", re: "", status: "Problem" };
  b.pers = [mkPers()];
  b.pers[0].perDay[0] = { funktion: "100 SiPO", gemeldet: "Daniel Hebinger", abgerechnet: "", auto: "X" };
  b.pers[0].perDay[1] = { funktion: "100 SiPO", gemeldet: "Daniel Hebinger", abgerechnet: "", auto: "" };
  b.mat = [{ tag: 0, name: "Absperrgitter", menge: "10", status: "geliefert", standort: "Baustelle" }];
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}
const WEEKS = [mkWeek()];
const KEY = "13.07-19.07.26|0";

const SD = { verbrauch: 8, mitarbeiter: [{ id: "daniel", name: "Daniel Hebinger", tel: "49160", email: "d@x.de" }] };

function mkQuellen(extra = {}) {
  return {
    weeks: WEEKS, sd: SD,
    lnState: { "13.07-19.07.26|0|0": { st: "geprueft", wer: "Daniel Hebinger", ts: "2026-07-13T10:00:00Z", fileId: "ln-1", fname: "LN.jpg" } },
    fuelreq: {
      anfragen: [{ id: "a1", maId: "daniel", name: "Daniel Hebinger", schichtId: "13.07-19.07.26_0_0_0", status: "angenommen", betragFreigegeben: 40, kmBerechnet: 100, createdAt: "2026-07-13T09:00:00Z" }],
      transaktionen: [{ id: "t1", anfrageId: "a1" }],
      belege: [{ id: "b1", transaktionId: "t1", dateiId: "tb-1", belegBetrag: 38, status: "eingereicht", createdAt: "2026-07-13T12:00:00Z" }],
    },
    tbZuordnung: { b1: { baustelleKey: KEY, baustelle: "Kaiserslautern Hbf", note: "Diesel" } },
    antraege: [{ id: "au1", typ: "krank", name: "Mesut Akbas", status: "eingereicht", erstellt: "2026-07-13T08:00:00Z", fileId: "au-1", fname: "AU.pdf" }],
    qualis: [],
    lohn: [],
    fotos: { [KEY]: [{ id: "f1", fileId: "foto-1", name: "Gleis", note: "vorher", von: "Daniel Hebinger", ts: "2026-07-13T07:00:00Z" }] },
    ...extra,
  };
}

describe("zielBaustellen — ciblage Name/A-Nr choisis (ET), dans le Zeitraum, cross-week (19.07)", () => {
  // 2 semaines : W1 (13.07) Kaiserslautern A-2291 Mo+Di ; W2 (20.07) Kaiserslautern
  // A-2291 Mo (même nom+A-Nr), Mannheim A-2291 Di (même A-Nr, autre nom),
  // Berlin A-9999 Mi (ni nom ni A-Nr).
  function mkW2() {
    const b0 = emptyBlock(); b0.titles[0] = "Kaiserslautern Hbf";
    b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-2291" };
    const b1 = emptyBlock(); b1.titles[1] = "Mannheim Rbf";
    b1.days[1] = { ...b1.days[1], uhrzeit: "07:00-15:00", kunde: "DB", anr: "A-2291" };
    const b2 = emptyBlock(); b2.titles[2] = "Berlin Ost";
    b2.days[2] = { ...b2.days[2], uhrzeit: "07:00-15:00", kunde: "X", anr: "A-9999" };
    return { tag: "20.07-26.07.26", monday: new Date(2026, 6, 20).toISOString(), blocks: [b0, b1, b2] };
  }
  const WK = [mkWeek(), mkW2()];

  it("nom ET A-Nr choisis : cible les Baustellen qui ont LES DEUX (Mannheim exclu, nom ≠)", () => {
    const r = zielBaustellen(WK, { name: "Kaiserslautern Hbf", anr: "A-2291", vonISO: "2026-07-13", bisISO: "2026-07-26" });
    const keys = r.map((x) => x.key).sort();
    expect(keys).toEqual(["13.07-19.07.26|0", "20.07-26.07.26|0"]);
    expect(keys).not.toContain("20.07-26.07.26|1"); // Mannheim : même A-Nr mais nom différent
  });

  it("A-Nummer seule (nom « — alle — ») : toutes les Baustellen de cette A-Nr", () => {
    const r = zielBaustellen(WK, { name: "", anr: "A-2291", vonISO: "2026-07-13", bisISO: "2026-07-26" });
    expect(r.map((x) => x.key).sort()).toEqual(["13.07-19.07.26|0", "20.07-26.07.26|0", "20.07-26.07.26|1"]);
  });

  it("nom seul + Zeitraum : borne la période (semaine 1 exclue dès le 20.07)", () => {
    const r = zielBaustellen(WK, { name: "Kaiserslautern Hbf", anr: "", vonISO: "2026-07-20", bisISO: "2026-07-26" });
    expect(r.map((x) => x.key)).toEqual(["20.07-26.07.26|0"]);
  });

  it("aucun critère (ni nom ni A-Nr) : ne cible rien (garde-fou)", () => {
    expect(zielBaustellen(WK, { name: "", anr: "", vonISO: "2026-07-13", bisISO: "2026-07-26" })).toEqual([]);
  });

  it("renvoie les jours couverts (tage) par cible", () => {
    const r = zielBaustellen(WK, { name: "Kaiserslautern Hbf", anr: "A-2291", vonISO: "2026-07-13", bisISO: "2026-07-26" });
    const w1 = r.find((x) => x.key === "13.07-19.07.26|0");
    expect(w1.tage).toEqual([0, 1]);
  });
});

describe("klassifikationenFuer — routage strict par profil (§25 + 17.07)", () => {
  it("Kraftstoff reçoit tankbeleg + anfrage, pas les LN ni les AU", () => {
    const ks = klassifikationenFuer("kraftstoff");
    expect(ks).toContain("tankbeleg");
    expect(ks).toContain("anfrage");
    expect(ks).not.toContain("ln");
    expect(ks).not.toContain("au");
  });
  it("les Tankbelege vont AUSSI au LN-Management", () => {
    expect(klassifikationenFuer("lnb")).toContain("tankbeleg");
    expect(klassifikationenFuer("lnb")).toContain("ln");
  });
  it("Verwaltung reçoit AU + documents ; Lohn reçoit lohn", () => {
    expect(klassifikationenFuer("verwaltung")).toEqual(expect.arrayContaining(["au", "dokument"]));
    expect(klassifikationenFuer("lohn")).toEqual(["lohn"]);
  });
  it("master/chefin/teamleiter voient TOUTES les klassifikations", () => {
    for (const r of ALLES_ROLLEN)
      expect(klassifikationenFuer(r).sort()).toEqual(Object.keys(KLASSIFIKATION).sort());
  });
});

describe("alleDateien — agrégation des sources existantes", () => {
  it("réunit LN, Tankbeleg, AU et Foto avec leur klassifikation", () => {
    const all = alleDateien(mkQuellen());
    const byId = Object.fromEntries(all.map((d) => [d.id, d]));
    expect(byId["ln:13.07-19.07.26|0|0"].klassifikation).toBe("ln");
    expect(byId["tankbeleg:b1"].klassifikation).toBe("tankbeleg");
    expect(byId["tankbeleg:b1"].baustelleKey).toBe(KEY);
    expect(byId["au:au1"].klassifikation).toBe("au");
    expect(byId["foto:f1"].klassifikation).toBe("foto");
    expect(byId["foto:f1"].baustelleKey).toBe(KEY);
  });
  it("le LN geprüft arrive avec startStatus=bearbeitet", () => {
    const all = alleDateien(mkQuellen());
    const ln = all.find((d) => d.id === "ln:13.07-19.07.26|0|0");
    expect(ln.startStatus).toBe("bearbeitet");
    expect(statusVon(ln, {})).toBe("bearbeitet");
  });
  it("ignore les recs LN sans fileId", () => {
    const q = mkQuellen({ lnState: { "13.07-19.07.26|0|1": { st: "digital", wer: "X" } } });
    expect(alleDateien(q).some((d) => d.klassifikation === "ln")).toBe(false);
  });
});

describe("eingangDateien — filtrage par profil + overlay de statut", () => {
  it("le profil Kraftstoff ne voit QUE ses domaines (tankbeleg), pas les LN/AU/Foto", () => {
    const all = alleDateien(mkQuellen());
    const eg = eingangDateien(all, "kraftstoff", {});
    expect(eg.every((d) => KLASSIFIKATION[d.klassifikation].rollen.includes("kraftstoff"))).toBe(true);
    expect(eg.some((d) => d.klassifikation === "ln")).toBe(false);
  });
  it("l'overlay écrase le statut de départ ; geloescht est masqué par défaut", () => {
    const all = alleDateien(mkQuellen());
    const overlay = { "tankbeleg:b1": { status: "geloescht" } };
    const eg = eingangDateien(all, "kraftstoff", overlay);
    expect(eg.some((d) => d.id === "tankbeleg:b1")).toBe(false);
    const mit = eingangDateien(all, "kraftstoff", overlay, { mitGeloescht: true });
    expect(mit.find((d) => d.id === "tankbeleg:b1").status).toBe("geloescht");
  });
  it("nachKlassifikation regroupe dans l'ordre de KLASSIFIKATION", () => {
    const all = alleDateien(mkQuellen());
    const g = nachKlassifikation(eingangDateien(all, "master", {}));
    const keys = g.map((x) => x.klassifikation);
    expect(keys).toEqual([...keys].sort((a, b) => Object.keys(KLASSIFIKATION).indexOf(a) - Object.keys(KLASSIFIKATION).indexOf(b)));
  });
  it("eingangBilanz + eingangBadge comptent les fichiers à traiter", () => {
    const all = alleDateien(mkQuellen());
    const eg = eingangDateien(all, "master", {});
    const b = eingangBilanz(eg);
    expect(b.gesamt).toBe(eg.length);
    expect(b.offen).toBe(b.neu + b.in_bearbeitung);
    expect(eingangBadge(all, "kraftstoff", {})).toBeGreaterThanOrEqual(1); // le Tankbeleg est « neu »
  });
});

describe("Baustellen-Postfach — assemblage du dossier", () => {
  it("postfachBaustellen liste les Kästen avec la clé standard", () => {
    const liste = postfachBaustellen(WEEKS);
    expect(liste).toHaveLength(1);
    expect(liste[0].key).toBe(KEY);
    expect(liste[0].title).toBe("Kaiserslautern Hbf");
    expect(liste[0].anrs).toContain("A-2291");
    expect(baustelleAusKey(WEEKS, KEY).title).toBe("Kaiserslautern Hbf");
  });
  it("postfachLn : Mo a LN+RE (komplett), Di manque les deux", () => {
    const ln = postfachLn(WEEKS[0], 0, mkQuellen().lnState);
    expect(ln.tage).toHaveLength(2);
    expect(ln.tage[0].ln).toBe(true);
    expect(ln.tage[0].re).toBe(true);
    expect(ln.tage[1].ln).toBe(false);
    expect(ln.ohneLn).toBe(1);
    expect(ln.ohneRe).toBe(1);
    expect(ln.komplett).toBe(false);
  });
  it("postfachMaterial reprend b.mat", () => {
    const m = postfachMaterial(WEEKS[0], 0);
    expect(m).toHaveLength(1);
    expect(m[0].name).toBe("Absperrgitter");
    expect(m[0].menge).toBe("10");
  });
  it("postfachEreignisse dérive une timeline depuis les statuts", () => {
    const ev = postfachEreignisse(WEEKS[0], 0, []);
    expect(ev.length).toBe(2); // Erfolgreich (ok) + Problem (warn)
    expect(ev.some((e) => e.art === "ok")).toBe(true);
    expect(ev.some((e) => e.art === "warn")).toBe(true);
  });
});
