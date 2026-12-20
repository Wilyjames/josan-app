// ============================================================
//  BANC M9 · LOT (9) 03.12.2026 — « 1 SAKRA A TOUJOURS 1 GSMR ».
//  Clé `plan:sakra_gsmr_auto_1203`, AUS. Module : src/lib/sakraGsmr.js.
//
//  ① le plan : `gsmrAutoAbgleich` / `sakraGsmrMitAbgleich` (1 Sakra, 2 Sakra,
//    une manuelle déjà là, Sakra retirée, fonction changée, idempotence) ;
//  ② le LN : chaque ligne Sakra porte GSM-R 1, EG/Sh2/Bemerkungen seulement
//    sur la ligne de la Sakra du jour, un matériel inconnu ne change pas la
//    remarque ;
//  ③ clé AUS : rien ne bouge, à l'octet (empreinte des tableaux LN épinglée
//    sur le code d'avant le lot, et la ligne `mut` d'App.jsx qui rend `fn`).
//
//  FIXTURES INVENTÉES : aucune donnée personnelle.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import {
  SAKRA_GSMR_AUTO, sakraGsmrAutoAn, gsmrAutoAbgleich, sakraBild,
  gsmrJeSakraZeile, istGsmrZeile, gsmrArtikelId, GSMR_AUTO_NAME, gsmrPflichtig,
} from "../sakraGsmr.js";
import { geaenderteTage, zuSchreiben } from "../../hooks/useSakraGsmrAbgleich.js";
import { wocheAendern } from "../wocheEntwurf.js";
import { LNW_INFRAGO, LNW_FWD, AUSFALL_NACH_STATUS, normKunde } from "../kunden.js";
import { lnwVorbereiten } from "../lnw.js";

const AN = () => _readFromFuerBank({ [SAKRA_GSMR_AUTO]: "an" });
afterEach(() => _readFromFuerBank({}));

const INVENTAR = [
  { id: "inv-gsmr", name: "GSM-R Funkgerät" },
  { id: "inv-sh2", name: "SH2 Scheibe" },
];

const zelle = (maId, funktion, name = "") => ({ gemeldet: name || `P-${maId}`, maId, funktion });
const leer = () => ({ gemeldet: "", maId: "", funktion: "" });
/** Un Kasten d'une semaine : `reihen` = [[perDay du jour 0..6]] ; seul le jour 0 est rempli ici. */
function kasten(tag0, mat = []) {
  return {
    pers: tag0.map((z) => ({ perDay: [z, leer(), leer(), leer(), leer(), leer(), leer()] })),
    mat,
  };
}
const auto = (m) => m.filter((x) => x.auto);
const gsmrSumme = (m, tag = 0) => m.filter((x) => Number(x.tag ?? 0) === tag && istGsmrZeile(x, INVENTAR))
  .reduce((s, x) => s + (Number(x.menge) || 0), 0);

describe("① le plan — gsmrAutoAbgleich", () => {
  it("1 Sakra → une ligne auto GSM-R, le type seulement (article d'inventaire, menge 1, maId)", () => {
    const b = kasten([zelle("m1", "150 SA"), zelle("m2", "100 SI")]);
    const m = gsmrAutoAbgleich(b, 0, { artikel: INVENTAR });
    expect(m).toEqual([{ tag: 0, artikelId: "inv-gsmr", name: GSMR_AUTO_NAME, menge: 1, auto: "m1" }]);
    expect(Object.keys(m[0])).not.toContain("einheit");
    expect(Object.keys(m[0])).not.toContain("nummer");
  });

  it("sans article GSM-R unique à l'inventaire : artikelId vide", () => {
    expect(gsmrArtikelId([])).toBe("");
    expect(gsmrArtikelId([{ id: "a", name: "GSM-R" }, { id: "b", name: "GSMR Funkgerät" }])).toBe("");
    const m = gsmrAutoAbgleich(kasten([zelle("m1", "150")]), 0, { artikel: [] });
    expect(m[0].artikelId).toBe("");
  });

  it("2 Sakra + 1 SAS le même jour → 3 GSM-R (SAS : oui, propriétaire 04.12) ; le Sakra Weiche (175) n'en déclenche pas", () => {
    const b = kasten([zelle("m1", "150 SA"), zelle("m2", "150 SA"), zelle("m4", "300 SAS"), zelle("m3", "100 SI")]);
    const m = gsmrAutoAbgleich(b, 0, { artikel: INVENTAR });
    expect(auto(m).map((x) => x.auto)).toEqual(["m1", "m2", "m4"]);
    expect(gsmrSumme(m)).toBe(3);
    expect(auto(gsmrAutoAbgleich(kasten([zelle("m1", "175")]), 0, { artikel: INVENTAR }))).toHaveLength(0);
    expect(auto(gsmrAutoAbgleich(kasten([zelle("m1", "300 SAS")]), 0, { artikel: INVENTAR })).map((x) => x.auto)).toEqual(["m1"]);
  });

  it("SAS (propriétaire 04.12) : 300 seul, « 302 SAS/BE », « SAS/BE », « 300 SAS / 250 BE » → oui ; « BE/SAS » selon sa 1ʳᵉ fonction → non ; 175 → non", () => {
    for (const f of ["300", "300 SAS", "SAS", "302 SAS/BE", "302", "SAS/BE", "300 SAS / 250 BE"]) expect(gsmrPflichtig(f), f).toBe(true);
    for (const f of ["BE/SAS", "250 BE / 300 SAS", "175", "175 SAKRA W", "250 BE"]) expect(gsmrPflichtig(f), f).toBe(false);
    //  sur le plan : une ligne auto par SAS, et une manuelle qui couvre n'est jamais doublée
    const manuell = { tag: 0, artikelId: "", name: "GSM-R", menge: 1 };
    const m = gsmrAutoAbgleich(kasten([zelle("m1", "302 SAS/BE"), zelle("m2", "BE/SAS")], [manuell]), 0, { artikel: INVENTAR });
    expect(m).toEqual([manuell]);
    expect(gsmrSumme(m)).toBe(1);
  });

  it("gsmrPflichtig : les lettres « C » (Sakra) et « O » (SAS) ; la lettre portée prime sur la fonction", () => {
    expect(gsmrPflichtig("150 SA")).toBe(true);
    expect(gsmrPflichtig("150")).toBe(true);
    for (const f of ["175", "100 SI", "", null]) expect(gsmrPflichtig(f), String(f)).toBe(false);
    expect(gsmrPflichtig("300 SAS", "C")).toBe(true);        // surcharge perDay.lnwBuchstabe
    expect(gsmrPflichtig("150 SA", "O")).toBe(true);         // « O » = SAS : oui depuis le 04.12
    expect(gsmrPflichtig("100 SI", "o")).toBe(true);
    expect(gsmrPflichtig("100 SI", "C/O")).toBe(true);
    expect(gsmrPflichtig("100 SI", "O/A")).toBe(true);
    expect(gsmrPflichtig("100 SI", "c/a")).toBe(true);
    expect(gsmrPflichtig("150", "A/H")).toBe(false);         // une lettre portée sans C ni O : non, même pour un 150
    expect(gsmrPflichtig("300 SAS", "BO")).toBe(false);      // une part ENTIÈRE, pas une lettre contenue dans un sigle
  });

  it("une manuelle GSM-R menge 1 avec 2 Sakra → +1 auto seulement ; la manuelle reste intacte", () => {
    const manuell = { tag: 0, artikelId: "", name: "GSMR", menge: "1", status: "", standort: "" };
    const b = kasten([zelle("m1", "150"), zelle("m2", "150")], [manuell]);
    const m = gsmrAutoAbgleich(b, 0, { artikel: INVENTAR });
    expect(m[0]).toBe(manuell);
    expect(auto(m)).toHaveLength(1);
    expect(gsmrSumme(m)).toBe(2);
  });

  it("une manuelle qui couvre déjà tout → aucune ligne auto, même référence rendue", () => {
    const mat = [{ tag: 0, artikelId: "inv-gsmr", name: "GSM-R Funkgerät", menge: 3 }];
    const b = kasten([zelle("m1", "150"), zelle("m2", "150")], mat);
    expect(gsmrAutoAbgleich(b, 0, { artikel: INVENTAR })).toBe(mat);
  });

  it("Sakra retirée → SA ligne auto part, la manuelle reste", () => {
    const manuell = { tag: 0, artikelId: "", name: "GSM-R", menge: 1 };
    const b = kasten([zelle("m1", "150"), zelle("m2", "150"), zelle("m3", "150")], [manuell]);
    b.mat = gsmrAutoAbgleich(b, 0, { artikel: INVENTAR });
    expect(auto(b.mat).map((x) => x.auto)).toEqual(["m1", "m2"]);
    b.pers[1].perDay[0] = leer();   // m2 quitte le jour
    const m = gsmrAutoAbgleich(b, 0, { artikel: INVENTAR });
    expect(auto(m).map((x) => x.auto)).toEqual(["m1"]);
    expect(m).toContain(manuell);
    // Toutes les Sakra parties : la manuelle n'est NI retirée NI réduite.
    b.pers.forEach((p) => { p.perDay[0] = leer(); });
    const n = gsmrAutoAbgleich({ ...b, mat: m }, 0, { artikel: INVENTAR });
    expect(n).toEqual([manuell]);
    expect(n[0].menge).toBe(1);
  });

  it("fonction changée en non-Sakra → sa ligne auto part", () => {
    const b = kasten([zelle("m1", "150"), zelle("m2", "150")]);
    b.mat = gsmrAutoAbgleich(b, 0, { artikel: INVENTAR });
    b.pers[0].perDay[0].funktion = "100 SI";
    expect(auto(gsmrAutoAbgleich(b, 0, { artikel: INVENTAR })).map((x) => x.auto)).toEqual(["m2"]);
  });

  it("idempotent : deux passages donnent la même liste (même référence au second)", () => {
    const b = kasten([zelle("m1", "150"), zelle("m2", "300"), zelle("m3", "100")],
      [{ tag: 0, name: "Sh2", menge: 2 }, { tag: 1, name: "GSM-R", menge: 1 }]);
    const eins = gsmrAutoAbgleich(b, 0, { artikel: INVENTAR });
    const zwei = gsmrAutoAbgleich({ ...b, mat: eins }, 0, { artikel: INVENTAR });
    expect(zwei).toBe(eins);
    expect(JSON.stringify(zwei)).toBe(JSON.stringify(eins));
    // Les autres jours ne sont pas touchés.
    expect(eins.filter((x) => x.tag === 1)).toEqual([{ tag: 1, name: "GSM-R", menge: 1 }]);
  });

  it("une ligne auto devenue de trop (une manuelle couvre) repart ; jamais la manuelle", () => {
    const b = kasten([zelle("m1", "150")]);
    b.mat = gsmrAutoAbgleich(b, 0, { artikel: INVENTAR });
    b.mat = [...b.mat, { tag: 0, name: "GSMR", menge: 1 }];
    const m = gsmrAutoAbgleich(b, 0, { artikel: INVENTAR });
    expect(m).toEqual([{ tag: 0, name: "GSMR", menge: 1 }]);
  });
});

describe("① le plan — le crochet de PlanEdit (image des Sakra, puis rapprochement des seuls jours changés)", () => {
  const woche = () => ({ tag: "2026-W24", blocks: [kasten([zelle("m1", "100"), zelle("m2", "100")])] });
  /** Ce que fait le crochet entre deux rendus : comparer les images, écrire par le brouillon de semaine. */
  const nachDemGeste = (w0, geste, opt = {}) => {
    const w1 = wocheAendern(w0, geste);
    const tage = zuSchreiben(w1, geaenderteTage(sakraBild(w0), sakraBild(w1)), { artikel: INVENTAR, ...opt });
    if (!tage.length) return w1;
    return wocheAendern(w1, (w) => { for (const [bi, d] of tage) { const n = gsmrAutoAbgleich(w.blocks[bi], d, { artikel: INVENTAR }); if (n !== w.blocks[bi].mat) w.blocks[bi].mat = n; } });
  };

  it("poser une Sakra ajoute sa ligne ; un geste sans Sakra n'écrit rien (même objet)", () => {
    const w0 = woche();
    const w1 = nachDemGeste(w0, (w) => { w.blocks[0].pers[0].perDay[0].funktion = "150 SA"; });
    expect(auto(w1.blocks[0].mat).map((x) => x.auto)).toEqual(["m1"]);
    expect(w0.blocks[0].mat).toEqual([]);   // l'original n'est jamais écrit
    expect(geaenderteTage(sakraBild(w1), sakraBild(w1))).toEqual([]);
    // Une ligne auto retirée à la main reste retirée tant que les Sakra ne bougent pas.
    const w3 = wocheAendern(w1, (w) => { w.blocks[0].mat.splice(0, 1); });
    const w4 = nachDemGeste(w3, (w) => { w.blocks[0].pers[1].perDay[0].gemeldet = "P-x"; });
    expect(w4.blocks[0].mat).toEqual([]);
    // Sakra retirée : sa ligne part (et rien d'autre).
    const w5 = nachDemGeste(w1, (w) => { w.blocks[0].pers[0].perDay[0] = leer(); });
    expect(w5.blocks[0].mat).toEqual([]);
  });

  it("un jour d'un mois clos n'est pas écrit", () => {
    const w1 = nachDemGeste(woche(), (w) => { w.blocks[0].pers[0].perDay[0].funktion = "150"; }, { gesperrt: (d) => d === 0 });
    expect(w1.blocks[0].mat).toEqual([]);
  });

  it("un jour déjà rapproché (un autre poste a écrit) : rien à écrire", () => {
    const w0 = woche();
    w0.blocks[0].pers[0].perDay[0].funktion = "150";
    w0.blocks[0].mat = gsmrAutoAbgleich(w0.blocks[0], 0, { artikel: INVENTAR });
    expect(zuSchreiben(w0, [[0, 0]], { artikel: INVENTAR })).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ② LE LEISTUNGSNACHWEIS
// ------------------------------------------------------------
const INFRA = normKunde({ name: "Alpha Schiene AG", lnwTyp: LNW_INFRAGO, vorlageVersion: "SiLei (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS });
const FWD = normKunde({ name: "Muster Bahn Nord GmbH", lnwTyp: LNW_FWD, vorlageVersion: "FB B1-02-01 (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS });
const KOPF = { baustelle: "P-Bahnhof Musterstadt", anr: "A-999001", pnr: "P-2026-77", sapIh: "133000001", interneNr: "4711" };
const MATERIAL = [
  { artikel: "gsmr", menge: 2, von: "2026-06-15", bis: "2026-06-16", modus: "aufenthalt" },
  { artikel: "eg", menge: 2, von: "2026-06-15", bis: "2026-06-16", modus: "aufenthalt" },
  { artikel: "sh2", menge: 4, von: "2026-06-15", bis: "2026-06-16", modus: "aufenthalt" },
];
function einsaetze() {
  const out = [];
  for (const d of ["2026-06-15", "2026-06-16"]) {
    out.push({ id: `S1-${d}`, sid: `s-a-${d}`, datum: d, name: "P-Sakra Eins", funktion: "150 SA", von: "22:00", bis: "06:30", status: "" });
    out.push({ id: `S2-${d}`, sid: `s-b-${d}`, datum: d, name: "P-Sakra Zwei", funktion: "300 SAS", von: "22:00", bis: "06:30", status: "" });
    out.push({ id: `A-${d}`, sid: `s-c-${d}`, datum: d, name: "P-01 Muster", funktion: "100 SI", von: "22:00", bis: "06:30", status: "" });
  }
  return out;
}
function bauen(kunde = INFRA, material = MATERIAL) {
  const r = lnwVorbereiten({ kunde, einsaetze: einsaetze(), kopf: KOPF, material, sakraProTag: {}, akte: "AKTE-2026-0099", heute: "2026-06-30" });
  expect(r.refus).toBeNull();
  return r.vorbereitungen[0];
}
/** Les lignes du premier jour, rangées Sakra Eins, Sakra Zwei, P-01. */
const zeilenTag = (v) => {
  const l = v.entwurf.tabellen.blatt1.filter((z) => !z.leer && z.datumLang === v.entwurf.tabellen.blatt1[0].datumLang);
  return ["P-Sakra Eins", "P-Sakra Zwei", "P-01 Muster"].map((n) => l.find((z) => z.name === n));
};

describe("② le LN — clé AN : GSM-R 1 sur CHAQUE ligne Sakra", () => {
  it("chaque Sakra (lettre C) ET chaque SAS (lettre O, propriétaire 04.12) porte GSM-R 1 ; EG, Sh2 et la remarque seulement sur la Sakra du jour", () => {
    AN();
    expect(sakraGsmrAutoAn()).toBe(true);
    const v = bauen();
    const tag = zeilenTag(v);
    const [s1, s2, a] = tag;
    expect(s1.name).toBe("P-Sakra Eins");
    expect(s2.name).toBe("P-Sakra Zwei");
    expect(s1.gsmr).toBe("1");
    expect(s2.gsmr).toBe("1");                        // SAS (300, « O ») : GSM-R 1 (propriétaire 04.12)
    expect(s2.frei || []).not.toContain("gsmr");
    expect(s1.eg).toBe("2");
    expect(s1.sh2).toBe("4");
    expect(s2.eg).toBeNull();
    expect(s2.sh2).toBeNull();
    expect(s2.bemerkungen).toBeNull();
    expect(s2.frei).toEqual(expect.arrayContaining(["eg", "sh2", "bemerkungen"]));
    expect(a.gsmr).toBeNull();
    expect(a.frei).toContain("gsmr");
    // La remarque de la Sakra du jour : celle d'hier (GSM-R n'y entre jamais).
    _readFromFuerBank({});
    const aus = zeilenTag(bauen());
    expect(s1.bemerkungen).toBe(aus[0].bemerkungen);
    expect(s1.bemerkungen).not.toMatch(/GSM/);
    expect(aus[1].gsmr).toBeNull();
    expect(aus[0].gsmr).toBe("2");
  });

  it("un matériel inconnu : la remarque est la même qu'à clé AUS", () => {
    const mat = [...MATERIAL, { artikel: "Kabeltrommel blau", menge: 1, von: "2026-06-15", bis: "2026-06-16", modus: "aufenthalt" }];
    const aus = zeilenTag(bauen(INFRA, mat));
    AN();
    const an = zeilenTag(bauen(INFRA, mat));
    expect(an[0].bemerkungen).toBe(aus[0].bemerkungen);
    expect(an[0].bemerkungen).toMatch(/Kabeltrommel/);
    expect(an[1].bemerkungen).toBeNull();
  });

  it("le FWD (pas de colonne GSM-R) ne change pas ; une Ausfall ne reçoit pas d'appareil ; une ligne vide reste vide", () => {
    const aus = JSON.stringify(bauen(FWD).entwurf.tabellen);
    AN();
    expect(JSON.stringify(bauen(FWD).entwurf.tabellen)).toBe(aus);
    const zeile = { gsmr: null, frei: ["gsmr"] };
    expect(gsmrJeSakraZeile({ funktionJosan: "150", ausfall: "krank" }, zeile, true)).toBe(zeile);
    expect(gsmrJeSakraZeile({ leer: true }, zeile, true)).toBe(zeile);
    expect(gsmrJeSakraZeile({ funktionJosan: "100 SI" }, zeile, true)).toBe(zeile);
    expect(gsmrJeSakraZeile({ funktionJosan: "150 / 400" }, zeile, true)).toEqual({ gsmr: "1", frei: [] });
    //  SAS (propriétaire 04.12) : une ligne SAS reçoit 1 ; une Ausfall SAS rien ; « BE/SAS » rien ; le 175 rien
    expect(gsmrJeSakraZeile({ funktionJosan: "300 SAS" }, zeile, true)).toEqual({ gsmr: "1", frei: [] });
    expect(gsmrJeSakraZeile({ funktionJosan: "302 SAS/BE", taetigkeit: "O" }, zeile, true)).toEqual({ gsmr: "1", frei: [] });
    expect(gsmrJeSakraZeile({ funktionJosan: "300 SAS", ausfall: "krank" }, zeile, true)).toBe(zeile);
    expect(gsmrJeSakraZeile({ funktionJosan: "BE/SAS" }, zeile, true)).toBe(zeile);
    expect(gsmrJeSakraZeile({ funktionJosan: "175" }, zeile, true)).toBe(zeile);
    expect(gsmrJeSakraZeile({ funktionJosan: "300 SAS" }, zeile, false)).toBe(zeile);   // clé AUS : rien
  });
});

// ------------------------------------------------------------
//  ③ CLÉ AUS — À L'OCTET
// ------------------------------------------------------------
describe("③ clé AUS : rien ne bouge", () => {
  it("toute valeur autre que \"an\" est AUS", () => {
    for (const v of [undefined, "ein", "AN", true, "aus"]) {
      _readFromFuerBank(v === undefined ? {} : { [SAKRA_GSMR_AUTO]: v });
      expect(sakraGsmrAutoAn()).toBe(false);
    }
  });

  it("les tableaux LN InfraGO sont ceux d'avant le lot (empreinte épinglée sur 75379f8d45)", () => {
    const v = bauen();
    for (const z of v.entwurf.tabellen.blatt1) expect(gsmrJeSakraZeile(z, z)).toBe(z);
    const h = createHash("sha256").update(JSON.stringify(v.entwurf.tabellen)).digest("hex");
    expect(h).toBe(TABELLEN_SHA_VOR_DEM_LOS);
  });

  it("App.jsx : la porte `mut` reste celle d'hier ; le crochet ne lit que la clé et n'écrit rien à AUS", () => {
    const src = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(src).toContain("  const mut=(fn)=>{if(nurLesen)return;updateWeek(weekTag,fn);};\n");
    const z = src.split("\n").filter((l) => l.includes("useSakraGsmrAbgleich("));
    expect(z).toHaveLength(1);
    expect(z[0]).toContain('useEffect(()=>()=>ortMelden("kasten",null),[]); useSakraGsmrAbgleich({week,artikel:planMat.inventar,darf:kannMaterial&&!nurLesen,schreiben:(fn)=>mut(fn),gesperrt:(d)=>!!matUrteil(d)});');
    // Le crochet vit AVANT le retour `if(!week)` (règle des crochets).
    const zeilen = src.split("\n");
    const hier = zeilen.findIndex((l) => l.includes("useSakraGsmrAbgleich({"));
    const ret = zeilen.findIndex((l, i) => i > 6900 && l.startsWith("  if(!week)return nurLesen?"));
    expect(hier).toBeGreaterThan(0);
    expect(hier).toBeLessThan(ret);
    expect(src).toContain('import { useSakraGsmrAbgleich } from "../hooks/useSakraGsmrAbgleich.js";');
    // Le crochet : AUS → il oublie l'image et sort avant toute écriture.
    const h = readFileSync(new URL("../../hooks/useSakraGsmrAbgleich.js", import.meta.url), "utf8");
    expect(h).toContain("if (!darf || !week || !Array.isArray(week.blocks) || !sakraGsmrAutoAn()) { vorher.current = null; return; }");
    // Le seul autre point de contact : lnw.js, la ligne des tableaux.
    const lnw = readFileSync(new URL("../lnw.js", import.meta.url), "utf8");
    expect(lnw).toContain("bl.zeilen.map((z, k) => gsmrJeSakraZeile(z, zeileFuerTabelle(typ, z, k + 1, materialProTag)))");
  });
});

const TABELLEN_SHA_VOR_DEM_LOS = "99cd8d7dc97b3c47f2b71f8e6fad3ba6b9b923a02151d833b05e95ba3ce6f828";
