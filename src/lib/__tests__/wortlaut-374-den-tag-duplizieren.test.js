// ============================================================
//  07.10.2026 · Wortlaut 374, 375 et 378 — dupliquer un jour à 100 %, puis
//  l'adapter. La règle pure (lib/tagDuplizieren.js) et son câblage à l'écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock, packWeek, unpackWeek } from "../woche.js";
import { markenVon, markeSetzen } from "../tagMarken.js";
import { tagDuplizieren, zielBelegt, zielAnsicht, zielTage, DUP_MODUS } from "../tagDuplizieren.js";
import { schichtLuecken } from "../schichtVollstaendig.js";

const zeile = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Lundi complet : nom, heure, Kunde, A-Nummer, contact, Treffpunkt, Zusatz,
 *  deux personnes (dont un « abgerechnet als »), du matériel, et du vécu. */
function montag() {
  const b = emptyBlock();
  b.titles[0] = "Ludwigshafen";
  Object.assign(b.days[0], { uhrzeit: "22:00-06:00", kunde: "DB InfraGO", anr: "A-4711", ap: "Herr Kern",
    tp: "Bf Ludwigshafen", pnr: "P-9", shareId: "SH-1", sap: "SAP-7",
    status: "Erfolgreich", kritisch: "JA", ln: "x", lo: "x", re: "x", z: { hinweise: [{ text: "Gleis 3" }] } });
  b.pers.push(zeile(), zeile());
  b.pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "Anna Test", maId: "a", abgerechnet: "", auto: "x" };
  b.pers[1].perDay[0] = { funktion: "100 SI", gemeldet: "Bert Test", maId: "b", abgerechnet: "Carl Test", abMaId: "c", auto: "" };
  b.mat = [{ tag: 0, name: "Warnweste", menge: "4", einheit: "Stück", status: "ausgegeben", standort: "LKW" }];
  return b;
}

describe("① ce qui est copié, et ce qui ne l'est jamais", () => {
  it("toutes les infos, toute l'équipe, tout le matériel du jour passent au jour suivant", () => {
    const src = montag();
    const r = tagDuplizieren(src, 0, 1);
    expect(r.refus).toBeUndefined();
    const b = r.block, D = b.days[1];
    expect(b.titles[1]).toBe("Ludwigshafen");
    expect([D.uhrzeit, D.kunde, D.anr, D.ap, D.tp, D.pnr, D.shareId, D.sap])
      .toEqual(["22:00-06:00", "DB InfraGO", "A-4711", "Herr Kern", "Bf Ludwigshafen", "P-9", "SH-1", "SAP-7"]);
    expect(D.z).toEqual({ hinweise: [{ text: "Gleis 3" }] });
    expect(b.pers[0].perDay[1]).toMatchObject({ funktion: "150 SA", gemeldet: "Anna Test", maId: "a", auto: "x" });
    expect(b.pers[1].perDay[1], "« abgerechnet als » part avec (Wortlaut 378)")
      .toMatchObject({ funktion: "100 SI", gemeldet: "Bert Test", abgerechnet: "Carl Test", abMaId: "c" });
    const m = b.mat.filter((x) => x.tag === 1);
    expect(m).toEqual([{ tag: 1, name: "Warnweste", menge: "4", einheit: "Stück", status: "", standort: "LKW" }]);
    expect(r.kopiert).toEqual({ infos: true, personen: 2, material: 1 });
  });

  it("le vécu ne suit pas (Wortlaut 375, réponse 3) et la case garde son identité", () => {
    const src = montag();
    const sidVorher = src.days[1].sid;
    const D = tagDuplizieren(src, 0, 1).block.days[1];
    expect([D.status, D.kritisch, D.ln, D.lo, D.re]).toEqual(["", "", "", "", ""]);
    expect(D.sid).toBe(sidVorher);
  });

  it("la source n'est pas touchée, et la case copiée dit d'où elle vient", () => {
    const src = montag();
    const avant = JSON.stringify(src);
    const D = tagDuplizieren(src, 0, 1).block.days[1];
    expect(JSON.stringify(src)).toBe(avant);
    expect(markenVon(D)).toMatchObject({ geplant: true, kopiertVon: 0 });
  });

  it("le jour copié d'un jour complet est complet, et se relit à l'identique après stockage", () => {
    const src = montag();
    const b = tagDuplizieren(src, 0, 1).block;
    expect(schichtLuecken(b, 1)).toEqual([]);
    const relu = unpackWeek(packWeek({ tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] })).blocks[0];
    expect(markenVon(relu.days[1])).toMatchObject({ kopiertVon: 0 });
    expect(relu.pers[1].perDay[1].abgerechnet).toBe("Carl Test");
  });

  it("les marques « Kein Material nötig » et « Ohne Fahrzeug » suivent les infos", () => {
    const src = montag();
    markeSetzen(src.days[0], "ohneFahrzeug", true);
    expect(markenVon(tagDuplizieren(src, 0, 2).block.days[2]).ohneFahrzeug).toBe(true);
  });
});

describe("② les outils de la feuille (Wortlaut 375, réponse 4)", () => {
  it("chaque part se décoche : sans l'équipe, personne n'est copié", () => {
    const b = tagDuplizieren(montag(), 0, 1, { teile: { team: false } }).block;
    expect(b.pers[0].perDay[1].gemeldet).toBe("");
    expect(b.days[1].kunde).toBe("DB InfraGO");
  });

  it("« écraser » remplace la cible ; « compléter » ne remplit que le vide", () => {
    const src = montag();
    Object.assign(src.days[1], { uhrzeit: "06:00-14:00", kunde: "" });
    src.pers[0].perDay[1] = { funktion: "300 SAS", gemeldet: "Dora Test", abgerechnet: "", auto: "" };
    src.mat.push({ tag: 1, name: "Warnweste", menge: "9" });
    const e = tagDuplizieren(src, 0, 1, { modus: DUP_MODUS.ERGAENZEN }).block;
    expect(e.days[1].uhrzeit, "le rempli reste").toBe("06:00-14:00");
    expect(e.days[1].kunde, "le vide se remplit").toBe("DB InfraGO");
    expect(e.pers[0].perDay[1].gemeldet, "une ligne occupée reste").toBe("Dora Test");
    expect(e.pers[1].perDay[1].abgerechnet, "une ligne vide se remplit").toBe("Carl Test");
    expect(e.mat.filter((m) => m.tag === 1).map((m) => m.menge), "le même article n'est pas doublé").toEqual(["9"]);
    const u = tagDuplizieren(src, 0, 1, { modus: DUP_MODUS.UEBERSCHREIBEN }).block;
    expect(u.days[1].uhrzeit).toBe("22:00-06:00");
    expect(u.pers[0].perDay[1].gemeldet).toBe("Anna Test");
    expect(u.mat.filter((m) => m.tag === 1).map((m) => m.menge)).toEqual(["4"]);
  });

  it("l'aperçu d'une cible dit ce qu'elle porte ; une cible libre n'est pas « belegt »", () => {
    const src = montag();
    expect(zielBelegt(src, 1)).toBe(false);
    expect(zielBelegt(src, 0)).toBe(true);
    expect(zielAnsicht(src, 0)).toEqual({ uhrzeit: "22:00-06:00", titel: "Ludwigshafen", personen: 2, material: 1 });
  });

  it("les choix rapides : suivant, jusqu'au vendredi, jusqu'au dimanche, jours ouvrés", () => {
    expect(zielTage(0, "folgetag")).toEqual([1]);
    expect(zielTage(1, "freitag")).toEqual([2, 3, 4]);
    expect(zielTage(3, "sonntag")).toEqual([4, 5, 6]);
    expect(zielTage(3, "werktage")).toEqual([4]);
    expect(zielTage(6, "folgetag")).toEqual([]);
  });

  it("les refus sont nommés : même jour, source vide, jour hors semaine", () => {
    expect(tagDuplizieren(montag(), 0, 0).refus.code).toBe("gleicher_tag");
    expect(tagDuplizieren(montag(), 3, 4).refus.code).toBe("quelle_leer");
    expect(tagDuplizieren(montag(), 0, 7).refus.code).toBe("tag_ungueltig");
  });
});

describe("③ l'écran", () => {
  const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
  it("la carte offre le geste, la feuille porte ses outils, l'annulation vérifie avant de défaire", () => {
    expect(APP).toContain('data-anker="wochenplan.duplizieren"');
    expect(APP).toContain('data-anker="wochenplan.duplizieren-bogen"');
    expect(APP).toContain('"Nur leere Felder ergänzen"');
    expect(APP).toContain('"Diesen Tag überspringen"');
    // comparée sur la forme stockée : la relecture normalise le Kasten
    // A1 23.12 : attendu, le Kasten du geste, ou ce Kasten avec la ligne GSM-R que l'app y ajoute seule ; tout autre écart refuse
    expect(APP).toContain("if(!jetzt||![e.nachher,nachGsmrAbgleich(e.vorher,e.nachher,planMat.inventar)].some(x=>form(w,x)===form(w,jetzt))){");
  });
  it("les états de la feuille vivent avant le retour anticipé de PlanEdit", () => {
    const a = APP.indexOf("\nfunction PlanEdit(");
    expect(APP.indexOf("const [dupBogen,setDupBogen]=useState(null);", a))
      .toBeLessThan(APP.indexOf("if(!week)return nurLesen?", a));
  });
  it("toucher une case dupliquée efface sa mention « ⧉ von … »", () => {
    expect(APP).toContain('markeSetzen(D,"kopiertVon",null);');
  });
});

// ============================================================
//  07.10.2026 · concept §5.6 et §8.2 — le dimanche se duplique « vers le
//  lundi » de la semaine SUIVANTE, sur la même ligne de Baustelle.
// ============================================================
import { tagUebertragen, zeileInWoche, kastenFortsetzen } from "../tagDuplizieren.js";

describe("④ du dimanche au lundi de la semaine suivante", () => {
  const sonntag = () => {
    const b = montag();
    // la même journée, mais un dimanche (index 6)
    b.titles[6] = b.titles[0]; b.days[6] = { ...b.days[0], sid: b.days[6].sid };
    b.pers.forEach((p) => { p.perDay[6] = { ...p.perDay[0] }; });
    b.mat = [{ ...b.mat[0], tag: 6 }];
    b.zeile = "zl-test-1"; b.spur = "N"; b.soll = [{ funktion: "100 SI", anzahl: 1 }];
    return b;
  };
  it("la ligne se retrouve dans l'autre semaine par sa `zeile`, sinon par le nom et la Spur", () => {
    const q = sonntag();
    const naechste = { blocks: [emptyBlock(), { ...emptyBlock(), zeile: "zl-test-1", spur: "N" }] };
    expect(zeileInWoche(naechste, q)).toBe(1);
    const ohneZeile = { blocks: [{ ...emptyBlock(), titles: ["Ludwigshafen", "", "", "", "", "", ""], spur: "N" }] };
    expect(zeileInWoche(ohneZeile, { ...q, zeile: undefined })).toBe(0);
    expect(zeileInWoche({ blocks: [emptyBlock()] }, q)).toBe(-1);
  });
  it("un Kasten neuf continue la ligne : même zeile, même Spur, même Soll, aucun jour planifié", () => {
    const k = kastenFortsetzen(sonntag(), emptyBlock());
    expect([k.zeile, k.spur, k.soll]).toEqual(["zl-test-1", "N", [{ funktion: "100 SI", anzahl: 1 }]]);
    expect(k.days.some((D) => D.uhrzeit || D.marken)).toBe(false);
  });
  it("le dimanche passe au lundi : infos, équipe, matériel ; la case dit qu'elle vient de la semaine d'avant", () => {
    const q = sonntag();
    const r = tagUebertragen(q, 6, kastenFortsetzen(q, emptyBlock()), 0, { kopiertVon: "05.10-11.10.26:6" });
    expect(r.refus).toBeUndefined();
    const D = r.block.days[0];
    expect([D.uhrzeit, D.kunde, D.anr]).toEqual(["22:00-06:00", "DB InfraGO", "A-4711"]);
    expect(r.block.titles[0]).toBe("Ludwigshafen");
    expect(r.block.pers.map((p) => p.perDay[0].gemeldet)).toEqual(["Anna Test", "Bert Test"]);
    expect(r.block.pers[1].perDay[0].abgerechnet).toBe("Carl Test");
    expect(r.block.mat.map((m) => [m.tag, m.name, m.status])).toEqual([[0, "Warnweste", ""]]);
    expect(markenVon(D)).toMatchObject({ geplant: true, kopiertVon: "05.10-11.10.26:6" });
    expect([D.status, D.kritisch, D.ln]).toEqual(["", "", ""]);
  });
  it("l'écran offre le lundi suivant au départ du dimanche, et l'annulation sait défaire un Kasten né", () => {
    const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
    expect(APP).toContain('data-anker="wochenplan.duplizieren-naechste"');
    expect(APP).toContain("const r2=tagUebertragen(quelleNeu,6,");
    expect(APP).toContain("if(e.neu&&!e.vorher){if(w.blocks.length-1===e.bi)w.blocks.pop();");
  });
});

describe("⑤ la cible n'a jamais de trou dans ses lignes de personnel", () => {
  it("une première ligne vide à la source ne laisse pas de case undefined à la cible", () => {
    const q = emptyBlock();
    q.titles[6] = "X"; q.days[6].uhrzeit = "06:00-14:00";
    const leer = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
    q.pers = [leer(), leer()];
    q.pers[1].perDay[6] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
    const r = tagUebertragen(q, 6, emptyBlock(), 0);
    expect(r.block.pers.length).toBe(2);
    expect(r.block.pers.every((p) => p && Array.isArray(p.perDay))).toBe(true);
    expect(r.block.pers[1].perDay[0].gemeldet).toBe("Anna");
  });
});
