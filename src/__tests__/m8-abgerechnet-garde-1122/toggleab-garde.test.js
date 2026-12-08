// ============================================================
//  n°451 (M8, 22.11.2026, OUI CODER M3) — LA CASE « abgerechnet » DE
//  LOHN-MONAT (App.jsx, `LohnMonatView#toggleAb`), derrière la clé client
//  read_from["lohn:toggleab_garde_1119"] (AUS = absente ou toute valeur
//  sauf "an"). Lot NEUF, recalé sur l'idée de m6/hf-oublis-ob01-appjsx-2-1119
//  (L26 + L28), sans la fusionner. Fiche : docs/schalter/lohn-toggleab-garde-1119.md.
//
//  (a) mois clos (Abschluss Lohn `lohnAb[mk].zu` OU Sperre centrale) : sous
//      AN le geste est REFUSÉ (message allemand), rien n'est écrit ; aucun
//      montant, aucune ligne, aucun calcul ne change (la garde ne fait que
//      refuser).
//  (b) l'identité : la fiche se lit dans `sd.mitarbeiter` avec `gleicherName`
//      (exactement ce que lit `maByName`) — maId de la fiche d'abord, nom en
//      repli ; même id qu'aujourd'hui pour tout nom sans homonyme. Deux
//      fiches homonymes : refus, aucune marque ne passe de l'une à l'autre.
//      Le compte des homonymes et l'id viennent de LA MÊME liste.
//
//  On joue la VRAIE fonction : son texte est découpé dans App.jsx et
//  exécuté avec ses dépendances injectées. Les noms sont fictifs.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { gleicherName, namensSchluessel, clean } from "../../lib/format.js"; import { lohnKarteZeile, lohnKarteFiche } from "../../modules/lohn/lohnGruppeMaId.js";   // n°1049 : la ligne toggleAb lit aussi lohnKarteZeile / lohnKarteFiche (lohn:gruppe_maid_1122, merge T3b) — les VRAIES, fournies au contexte

const APP = readFileSync("src/legacy/App.jsx", "utf8").split("\n");
const KEY = "lohn:toggleab_garde_1119";
const ERSTE_HEUTE = '  const toggleAb=async(name)=>{const id=maByName(sd,name)?.id||name;if(!abM[id]&&!darfLohn("lohn_freigabe",drole||"",(sd&&sd.schreibrechte)||null))return toast(tt("Für diesen Bereich hast du kein Schreibrecht."),"warn");';

function toggleText({ heute = false } = {}) {
  const a = APP.findIndex((z) => z.startsWith("  const toggleAb=async(name)=>{"));
  expect(a, "toggleAb dans App.jsx").toBeGreaterThan(0);
  const b = APP.findIndex((z, i) => i > a && z.includes("setLohnAb({...lohnAb,[mk]:{...abM,[id]:abM[id]?null:new Date().toISOString()}});};"));
  expect(b, "fin de toggleAb").toBeGreaterThan(a);
  const zeilen = APP.slice(a, b + 1);
  if (heute) zeilen[0] = ERSTE_HEUTE;   // la ligne d'aujourd'hui (fd93c08627), le reste de la fonction identique
  return zeilen.join("\n");
}

const maByName = (sd, name) => ((sd && sd.mitarbeiter) || []).find((m) => m && gleicherName(m.name, name));

async function fahre({ an = false, heute = false, mitarbeiter = [], name, abM = {}, zentral = "", darf = true, mk = "2026-10" }) {
  const toasts = []; const geschrieben = [];
  const lohnAb = { [mk]: abM };
  const deps = {
    schalterAn: (k) => an && k === KEY, ft3: () => false,   // M3 08.12 : app:fix_tranche3_1208 AUS
    kastenKarte: () => (an ? { [KEY]: "an" } : {}),
    sd: { mitarbeiter }, abM, lohnAb, mk,
    setLohnAb: (x) => geschrieben.push(x),
    toast: (t, k) => { toasts.push([t, k]); return "toast"; },
    tt: (s) => s, maByName, gleicherName, namensSchluessel, clean, lohnKarteZeile, lohnKarteFiche,
    darfLohn: () => darf, drole: "lohn", rows: {},
    vwLohn: { maDokumente: [], dokumentTypen: [] },
    maPlanbarFuerEinsaetze: () => ({ planbar: true }),
    medizinVerdeckt: () => false, medizinVorab: async (f) => f(),
    sperrGruendeText: () => "",
    lohnMonatZentralZu: !!zentral, lohnMonatSperrMotiv: zentral,
  };
  const f = new Function(...Object.keys(deps), `${toggleText({ heute })}\nreturn toggleAb;`)(...Object.values(deps));
  await f(name);
  return { toasts, geschrieben };
}

const EINER = [{ id: "ma-1", name: "Testa Muster" }, { id: "ma-2", name: "Probe Beispiel" }];
const ZWEI = [{ id: "ma-a", name: "Testa Muster" }, { id: "ma-b", name: "Testa Muster" }];
const ISO = "2026-11-01T08:00:00.000Z";
const ZENTRAL = "Oktober 2026 — Monat abgeschlossen: keine Änderung mehr möglich.";
const norm = (r) => JSON.parse(JSON.stringify(r, (k, v) => (typeof v === "string" && /^\d{4}-\d\d-\d\dT/.test(v) && v !== ISO ? "<jetzt>" : v)));

describe("n°451 (a) · mois clos : sous AN la case « abgerechnet » refuse le geste, rien n'est écrit", () => {
  it("AUS : comme aujourd'hui — un mois clos par Abschluss laisse cocher (c'est le défaut)", async () => {
    const r = await fahre({ mitarbeiter: EINER, name: "Testa Muster", abM: { zu: ISO } });
    expect(r.geschrieben).toHaveLength(1);
  });
  it("AN : Abschluss Lohn (lohnAb[mk].zu) → refus « Monat abgeschlossen — keine Änderung möglich », rien d'écrit", async () => {
    const r = await fahre({ an: true, mitarbeiter: EINER, name: "Testa Muster", abM: { zu: ISO } });
    expect(r.geschrieben).toEqual([]);
    expect(r.toasts).toEqual([["Monat abgeschlossen — keine Änderung möglich", "warn"]]);
  });
  it("AN : Sperre centrale du mois → refus avec son motif (allemand), rien d'écrit", async () => {
    const r = await fahre({ an: true, mitarbeiter: EINER, name: "Testa Muster", zentral: ZENTRAL });
    expect(r.geschrieben).toEqual([]);
    expect(r.toasts).toEqual([[ZENTRAL, "warn"]]);
  });
  it("AN : décocher dans un mois clos est refusé aussi (la marque existante ne bouge pas)", async () => {
    const abM = { zu: ISO, "ma-1": ISO };
    const r = await fahre({ an: true, mitarbeiter: EINER, name: "Testa Muster", abM });
    expect(r.geschrieben).toEqual([]);
    expect(abM).toEqual({ zu: ISO, "ma-1": ISO });
  });
  it("la case est grisée et nomme le motif seulement sous la clé (AUS : disabled false, title absent = DOM d'aujourd'hui)", () => {
    const z = APP.find((l) => l.includes("onChange={()=>toggleAb(n)}"));
    expect(z).toContain(`disabled={(()=>{try{return schalterAn("${KEY}");}catch{return false;}})()&&(!!abM.zu||lohnMonatZentralZu)}`);   // n°1049 : la forme protégée exigée par t41 ④ (try/catch, repli AUS)
    expect(z).toContain(`title={(()=>{try{return schalterAn("${KEY}");}catch{return false;}})()&&(abM.zu||lohnMonatZentralZu)?(abM.zu?tt("Monat abgeschlossen — keine Änderung möglich"):lohnMonatSperrMotiv):undefined}`);
  });
});

describe("n°451 (b) · l'id de LA fiche : maId d'abord, nom en repli ; deux homonymes ne se prennent rien", () => {
  it("AN : deux fiches homonymes → refus, aucune écriture ; la marque de chacun reste sur SA fiche", async () => {
    const abM = { "ma-b": ISO };
    const r = await fahre({ an: true, mitarbeiter: ZWEI, name: "Testa Muster", abM });
    expect(r.geschrieben).toEqual([]);
    expect(r.toasts).toEqual([["Name nicht eindeutig — Lohn nicht freigebbar", "err"]]);
    expect(abM).toEqual({ "ma-b": ISO });
  });
  it("AN : homonyme à la graphie près (casse, espaces) = même règle que maByName → refus", async () => {
    const r = await fahre({ an: true, mitarbeiter: [{ id: "ma-a", name: "Testa Muster" }, { id: "ma-b", name: " testa  muster".replace("  ", " ") }], name: "TESTA MUSTER" });
    expect(r.geschrieben).toEqual([]);
  });
  it("AUS : comme aujourd'hui — le premier homonyme reçoit la marque (la fuite que la clé ferme)", async () => {
    const r = await fahre({ mitarbeiter: ZWEI, name: "Testa Muster" });
    expect(Object.keys(r.geschrieben[0]["2026-10"])).toEqual(["ma-a"]);
  });
  it("AN, nom sans homonyme : l'id écrit est celui d'aujourd'hui (maId de la fiche)", async () => {
    const r = await fahre({ an: true, mitarbeiter: EINER, name: "testa muster" });
    expect(Object.keys(r.geschrieben[0]["2026-10"])).toEqual(["ma-1"]);
  });
  it("AN, sans fiche : nom en repli, comme aujourd'hui (décocher la marque-nom marche, cocher reste refusé)", async () => {
    const ab = await fahre({ an: true, mitarbeiter: EINER, name: "P-Unbekannt", abM: { "P-Unbekannt": ISO } });
    expect(ab.geschrieben).toEqual([{ "2026-10": { "P-Unbekannt": null } }]);
    const zu = await fahre({ an: true, mitarbeiter: EINER, name: "P-Unbekannt" });
    expect(zu.geschrieben).toEqual([]);
    expect(zu.toasts).toEqual([["Kein Stammdatensatz — Lohn nicht freigebbar", "err"]]);
  });
});

describe("n°451 · AUS = la fonction d'aujourd'hui, et AN = la même hors refus", () => {
  const FAELLE = [
    { mitarbeiter: EINER, name: "Testa Muster" },
    { mitarbeiter: EINER, name: "Testa Muster", abM: { "ma-1": ISO } },
    { mitarbeiter: EINER, name: "Testa Muster", abM: { zu: ISO } },
    { mitarbeiter: EINER, name: "Testa Muster", zentral: ZENTRAL },
    { mitarbeiter: EINER, name: "Testa Muster", darf: false },
    { mitarbeiter: EINER, name: "P-Unbekannt" },
    { mitarbeiter: EINER, name: "P-Unbekannt", abM: { "P-Unbekannt": ISO } },
    { mitarbeiter: ZWEI, name: "Testa Muster" },
    { mitarbeiter: ZWEI, name: "Testa Muster", abM: { "ma-a": ISO } },
    { mitarbeiter: [], name: "Testa Muster" },
  ];
  it("AUS : chaque cas rend exactement ce que rend la ligne de fd93c08627 (écriture et message)", async () => {
    for (const c of FAELLE) {
      expect(norm(await fahre({ ...c })), JSON.stringify(c)).toEqual(norm(await fahre({ ...c, heute: true })));
    }
  });
  it("AN : mois ouvert, nom sans homonyme — exactement le résultat d'aujourd'hui", async () => {
    for (const c of FAELLE.filter((x) => !x.zentral && !(x.abM && x.abM.zu) && x.mitarbeiter !== ZWEI)) {
      expect(norm(await fahre({ ...c, an: true })), JSON.stringify(c)).toEqual(norm(await fahre({ ...c, heute: true })));
    }
  });
  it("la même source : sous AN, le compte des homonymes et l'id lisent la même liste (lohnTreffer)", () => {
    const z = APP.find((l) => l.startsWith("  const toggleAb=async(name)=>{"));
    expect(z).toContain("const lohnTreffer=lohnGarde?((sd&&sd.mitarbeiter)||[]).filter(x=>x&&gleicherName(x.name,name)):null;");
    expect(z).toContain("const id=lohnGarde?((lohnTreffer[0]&&lohnTreffer[0].id)||name):(maByName(sd,name)?.id||name);");
  });
});
