// ============================================================
//  F1 + UPDATE 15 · 28.09.2026 — LE SECOND CHEMIN D'ENREGISTREMENT.
//
//  `packWeek` n'est pas le seul chemin par lequel une semaine part au magasin :
//  le repository `planung` en a un deuxième, les tables P1 (`weekToRows` /
//  `rowsToWeek`). La leçon est écrite dans le fichier lui-même (U0.1, l.180) :
//  « sans ces deux cases, une semaine passée par le backend perdait en silence
//  ce que la porte d'écriture venait de poser ».
//
//  Ce banc mesure que les deux champs neufs traversent CE chemin-là :
//    · `sid`, l'identité de la Schicht (F1) — y compris celle d'un jour encore
//      VIDE, que les tables ne modélisent pas ;
//    · `boxen`, les Box d'un ATWS (update 15, clause 220).
//
//  DEUX ÉTAGES : l'aller simple (`weekToRows`), puis l'aller-retour complet
//  par le repository en mode démo, tel que l'application l'emprunte.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { planungRepository, weekToRows, rowsToWeek } from "../repositories/planung.js";
import { packWeek, unpackWeek, emptyBlock } from "../../lib/woche.js";
import { istAbgeleiteteSid } from "../../lib/schichtId.js";
import { matAnzeige } from "../../lib/atws.js";
import { setDemo } from "../../lib/storage.js";

const TAG = "14.09-20.09.26";
const MONTAG = new Date(2026, 8, 14).toISOString();
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Deux Kästen, un jour planifié chacun, un ATWS avec ses Box. */
function welt() {
  const b0 = emptyBlock();
  b0.titles[0] = "Köln Süd";
  b0.days[0] = { ...b0.days[0], uhrzeit: "06:00 - 14:30", kunde: "DB InfraGO", anr: "A-4103" };
  b0.pers = [mkPers()];
  b0.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Max Muster", abgerechnet: "", auto: "" };
  b0.mat = [{ tag: 0, name: "ATWS Zollner", menge: "130", einheit: "m",
    status: "auf Baustelle", standort: "Köln", boxen: 4 },
  { tag: 0, name: "Erdungsgarnitur", menge: "2", einheit: "Stück", status: "im Lager", standort: "Lager" }];
  const b1 = emptyBlock();
  b1.titles[1] = "Bonn West";
  b1.days[1] = { ...b1.days[1], uhrzeit: "07:00 - 15:00", kunde: "SPITZKE", anr: "A-4104" };
  b1.pers = [mkPers()];
  b1.pers[0].perDay[1] = { funktion: "300 SAS", gemeldet: "Sam Sakra", abgerechnet: "", auto: "x" };
  return unpackWeek(packWeek({ tag: TAG, monday: MONTAG, blocks: [b0, b1] }));
}

afterEach(() => setDemo(false));

describe("aller simple · ce que les tables emportent", () => {
  it("① chaque Schicht emporte SON identifiant, et les sept du Kasten", () => {
    const w = welt();
    const { schichten } = weekToRows(w);
    expect(schichten).toHaveLength(2);
    const v0 = JSON.parse(schichten[0].notiz).v2kv;
    expect(v0.sid).toBe(w.blocks[0].days[0].sid);
    expect(v0.bsid).toEqual(w.blocks[0].days.map((D) => D.sid));
    const v1 = JSON.parse(schichten[1].notiz).v2kv;
    expect(v1.sid).toBe(w.blocks[1].days[1].sid);
  });

  it("② les Box entrent dans le sidecar, et SEULEMENT pour l'ATWS", () => {
    const { schichten } = weekToRows(welt());
    const m = JSON.parse(schichten[0].notiz).v2kv.m;
    expect(m[0]).toEqual(["ATWS Zollner", "130", "auf Baustelle", "Köln", "m", 4]);
    expect(m[1], "cinq cases : l'Erdungsgarnitur ne porte pas de Box")
      .toEqual(["Erdungsgarnitur", "2", "im Lager", "Lager", "Stück"]);
  });
});

describe("aller-retour · rien ne se perd par les tables", () => {
  it("③ la semaine revient identique, identifiants compris", () => {
    const w = welt();
    const back = rowsToWeek(w.tag, weekToRows(w).schichten);
    expect(packWeek(back)).toEqual(packWeek(w));
  });

  it("④ l'identité d'un jour ENCORE VIDE survit — c'est tout l'objet de `bsid`", () => {
    const w = welt();
    const leererTagSid = w.blocks[0].days[4].sid; // jeudi, rien de planifié
    const back = rowsToWeek(w.tag, weekToRows(w).schichten);
    expect(back.blocks[0].days[4].sid).toBe(leererTagSid);
    // Le jour où quelqu'un le planifiera, ce sera la MÊME Schicht, pas une neuve.
  });

  it("⑤ 130 m et 4 Box reviennent, la position voisine reste sans Box", () => {
    const w = welt();
    const back = rowsToWeek(w.tag, weekToRows(w).schichten);
    expect(back.blocks[0].mat[0].boxen).toBe(4);
    expect(back.blocks[0].mat[0].einheit).toBe("m");
    expect(matAnzeige(back.blocks[0].mat[0])).toBe("130 m · 4 Box");
    expect(Object.prototype.hasOwnProperty.call(back.blocks[0].mat[1], "boxen")).toBe(false);
  });

  it("⑥ une ligne écrite HORS repository (sans sidecar) reste déterministe", () => {
    // Le repli de `rowsToWeek` : pas de `v2kv`, donc pas d'identifiant stocké.
    // Deux reconstructions doivent rendre le même — sinon un rechargement
    // changerait l'identité de la Schicht à chaque fois.
    const zeile = [{ source_key: "plan:t:b0:t0", datum: "2026-07-15", von: "07:00:00",
      bis: "15:00:00", typ: "Köln Süd", status: "abgeschlossen", kritisch: true, notiz: null }];
    const a = rowsToWeek("t", zeile), b = rowsToWeek("t", zeile);
    expect(a.blocks[0].days[2].sid).toBe(b.blocks[0].days[2].sid);
    expect(istAbgeleiteteSid(a.blocks[0].days[2].sid), "le pont de migration, pas un tirage").toBe(true);
    expect(a.blocks[0].days.map((D) => D.sid)).toEqual(b.blocks[0].days.map((D) => D.sid));
  });
});

describe("par le repository, comme l'application l'emprunte", () => {
  beforeEach(() => setDemo(true)); // sGet/sSet en mémoire, zéro réseau

  it("⑦ écrire puis relire une semaine garde identité et Box", async () => {
    const w = welt();
    await planungRepository.writeWeek(w.tag, w);
    const relu = await planungRepository.readWeek(w.tag);
    expect(relu.blocks[0].days[0].sid).toBe(w.blocks[0].days[0].sid);
    expect(relu.blocks[1].days[1].sid).toBe(w.blocks[1].days[1].sid);
    expect(relu.blocks[0].mat[0].boxen).toBe(4);
    expect(Object.prototype.hasOwnProperty.call(relu.blocks[0].mat[1], "boxen")).toBe(false);
  });

  it("⑧ deux écritures de suite ne renomment aucune Schicht", async () => {
    const w = welt();
    await planungRepository.writeWeek(w.tag, w);
    const erste = await planungRepository.readWeek(w.tag);
    await planungRepository.writeWeek(w.tag, erste);
    const zweite = await planungRepository.readWeek(w.tag);
    expect(zweite.blocks.map((b) => b.days.map((D) => D.sid)))
      .toEqual(erste.blocks.map((b) => b.days.map((D) => D.sid)));
  });
});
