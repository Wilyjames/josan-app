// ============================================================
//  BANC · NETZ P6 (M9, 30.11.2026) — « alles an » (Inhaberin), recadré par la coordination : S47 et R38 SEULS
//  passent au niveau 1 ; les 9 autres liens de paie restent coupés.
//  M9 (30.11, 07:45Z) : Inhaberin « oui les 7 », directement en session M9 — S05, S08, S09, F01, F02, R37 et B05 perdent
//  aussi le schutz « paie » (banc : netz-paie-7.test.js). Il ne reste ICI que S06 et F19 coupés (hier : les 9).
//   ① S47 et R38 : même source, même cible, même effet qu'avant, SANS schutz ; décidés à 1 → niveau 1 ; jamais
//      au-dessus de 1 (STUFE_FREIGEGEBEN) ; à 0 → rien ;
//   ② S06 et F19 (hier : les 9 autres) : définition À L'OCTET de 767d2c0d01, schutz « paie », niveau 0 quel que
//      soit le réglage ; le noyau garde SCHUTZ.paie = 0 ;
//   ③ G2 tient : aucun groupe « antrag » (noyau, edge, migrations) ; un fait « antrag:… » est écarté ;
//   ④ la carte : avec les décisions D1 d'aujourd'hui (les 7 et S47/R38 y sont à 0), EXACTEMENT les 115 lignes
//      d'avant (même empreinte que P4) ; avec S47 et R38 décidés à 1, la différence est EXACTEMENT leurs deux lignes ;
//      S06 et F19, même décidés à 1, ne produisent rien ; toute ligne ≤ 1 ;
//   ⑤ aucun montant, aucun nom : les deux lignes ne portent que le créneau (S47) ou l'id de la demande (R38) ;
//      l'émetteur de R38 ne met que l'id dans l'objet ; témoin : un nom planté se verrait ;
//   ⑥ la décision à écrire (docs/netz/PAIE-LIENS-VORSCHLAG.json) : S47, R38 et les 7 à 1 ; S06 et F19 à 0, F19
//      avec sa raison ; non écrite en base (D1 inchangé).
//  DONNÉES INVENTÉES. Aucun nom.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { netzLauf, ereignisseSammeln, NETZ_EREIGNIS_GRUPPEN } from "../netzLauf.js";
import { DRAHT_VORSCHLAEGE } from "../drahtVorschlaege.js";
import { stufeVon, STUFE, SCHUTZ, STUFE_FREIGEGEBEN } from "../verdrahtungKern.js";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";

const RACINE = process.cwd();
const lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
const sqlCode = (t) => t.split("\n").map((l) => l.replace(/--.*$/, "")).join("\n");
const AN = ["S47", "R38"];
const BLEIBEN = ["S06", "F19"];   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S08, S09, F01, F02, R37, B05 sans schutz paie) : seuls S06 et F19 restent paie (hier : ["S05", "S06", "S08", "S09", "F01", "F02", "F19", "R37", "B05"])
const draht = (id) => DRAHT_VORSCHLAEGE.find((d) => d.id === id);
const plain = (d) => JSON.parse(JSON.stringify(d));

// Les définitions relevées sur 767d2c0d01 (avant P6), à l'octet.
const VORHER = {
  S05: { id: "S05", von: "glocke:antrag_neu", nach: "abwesenheit_ersatz", wirkung: "startet", serverPruefbar: false, art: "krank", wenn: "Antragsart Krankmeldung", schutz: ["paie"], frage: "Krankmeldung ist ein Abwesenheits-Signal: nur als Name" },   // M9 L5b (30.11) : source corrigée, schutz paie gardé (hier : glocke:antrag_krank)
  S06: { id: "S06", von: "glocke:krank_aus_durchfuehrung", nach: "abwesenheit_ersatz", wirkung: "startet", schutz: ["paie"] },
  S08: { id: "S08", von: "glocke:antrag_neu", nach: "urlaub_antrag", wirkung: "startet", serverPruefbar: false, wenn: "Antragsart Urlaub", schutz: ["paie"] },
  S09: { id: "S09", von: "glocke:antrag_neu", nach: "vorschuss", wirkung: "startet", serverPruefbar: false, art: "vorschuss", wenn: "Antragsart Vorschuss", schutz: ["paie", "geld"] },   // M9 L5b (30.11) : source corrigée, schutz paie gardé (hier : glocke:vorschuss)
  S47: { id: "S47", von: "kalender:monatlich", nach: "monatsabschluss_lohn", wirkung: "startet", schutz: ["paie"] },
  F01: { id: "F01", von: "ende:arbeitsunfall", nach: "abwesenheit_ersatz", wirkung: "startet", wenn: "arbeitsunfähig", schutz: ["paie"] },
  F02: { id: "F02", von: "ende:urlaub_antrag", nach: "abwesenheit_ersatz", wirkung: "startet", wenn: "genehmigt und Schichten geplant", schutz: ["paie"] },
  F19: { id: "F19", von: "ende:monatsabschluss_lohn", nach: "ust_bwa", wirkung: "startet", schutz: ["paie"] },
  R37: { id: "R37", von: "glocke:au_eingegangen", nach: "abwesenheit_ersatz#1", wirkung: "meldet", schutz: ["paie"] },
  R38: { id: "R38", von: "glocke:einsatz_freigabe_angefordert", nach: "urlaub_antrag#2", wirkung: "meldet", schutz: ["paie"] },
  B05: { id: "B05", von: "glocke:urlaub_storniert", nach: "urlaub_antrag", wirkung: "beendet", schutz: ["paie"] },   // M9 L5b (30.11) : source corrigée, schutz paie gardé (hier : glocke:antrag_entfallen)
};

describe("① S47 et R38 : sans schutz, niveau 1 sur décision", () => {
  it("même source, même cible, même effet ; seul le schutz « paie » est retiré", () => {
    for (const id of AN) {
      const { schutz, ...rest } = VORHER[id];
      expect(schutz, id).toEqual(["paie"]);
      expect(plain(draht(id)), id).toEqual(rest);
      expect("schutz" in draht(id), id).toBe(false);
    }
  });
  it("décidé à 1 → 1 ; à 0 → 0 ; au-dessus → ramené à 1 (jamais un départ seul)", () => {
    expect(STUFE_FREIGEGEBEN).toBe(STUFE.VORSCHLAGEN);
    for (const id of AN) {
      expect(stufeVon(draht(id), { [id]: 1 }), id).toEqual({ gewollt: 1, stufe: 1, gruende: [] });
      expect(stufeVon(draht(id), { [id]: 0 }).stufe, id).toBe(STUFE.AUS);
      expect(stufeVon(draht(id), { [id]: 3 }), id).toEqual({ gewollt: 3, stufe: 1, gruende: ["nicht_freigegeben"] });
    }
  });
});

describe("② S06 et F19, les liens de paie qui restent : inchangés, coupés", () => {   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S08, S09, F01, F02, R37, B05 sans schutz paie) (hier : « les 9 autres liens de paie »)
  it("définition à l'octet de 767d2c0d01, schutz « paie »", () => {
    for (const id of BLEIBEN) {
      expect(plain(draht(id)), id).toEqual(VORHER[id]);
      expect(draht(id).schutz, id).toContain("paie");
    }
    expect(DRAHT_VORSCHLAEGE.filter((d) => (d.schutz || []).includes("paie")).map((d) => d.id)).toEqual(BLEIBEN);
  });
  it("le noyau coupe toujours la paie : niveau 0, quel que soit le réglage", () => {
    expect(SCHUTZ.paie).toBe(STUFE.AUS);
    for (const id of BLEIBEN) for (const st of [0, 1, 2, 3]) {
      expect(stufeVon(draht(id), { [id]: st }).stufe, `${id}@${st}`).toBe(STUFE.AUS);
    }
  });
});

describe("③ G2 : pas de groupe « antrag »", () => {
  it("le noyau ne connaît pas le groupe ; un fait « antrag:… » est écarté, même déguisé", () => {
    expect(NETZ_EREIGNIS_GRUPPEN).toEqual(["fuhrpark", "rechnung", "verwaltung", "projektierung", "plan"]);
    expect(NETZ_EREIGNIS_GRUPPEN).not.toContain("antrag");
    const r = ereignisseSammeln([
      { gruppe: "antrag", data: [{ typ: "antrag:urlaub_offen", objekt: "a1" }] },
      { gruppe: "verwaltung", data: [{ typ: "antrag:urlaub_offen", objekt: "a1" }, { typ: "verwaltung:austritt", objekt: "x1" }] },
    ]);
    expect(r.ereignisse).toEqual([{ typ: "verwaltung:austritt", objekt: "x1" }]);
    expect(r.zaehler).toMatchObject({ gruppen: 1, verworfen: 1 });
  });
  it("aucune migration ni l'edge n'appelle ou ne définit un groupe « antrag »", () => {
    const sql = [...fs.readdirSync(path.join(RACINE, "supabase/migrations")).map((n) => `supabase/migrations/${n}`),
      ...fs.readdirSync(path.join(RACINE, "supabase/rollback")).map((n) => `supabase/rollback/${n}`)].filter((p) => p.endsWith(".sql"));
    // n°66 (C3 NP-1220) : une migration ou un inverse dont le NOM est de la paie n'est jamais lu (exclu par le nom AVANT la lecture, compté).
    const sqlOhneLohn = sql.filter((p) => !/lohn/i.test(p));
    // 23.12 (P7-LOHN) : deux de plus, la migration 20261223460000_lohn_feiertag_namen_1223 et son inverse — le nom d'un Feiertag devient écrivable par le
    // groupe « lohn » (une ligne de app_state_feldprojektion) ; ni fonction, ni calcul, ni montant.
    expect(sql.filter((p) => /20261223460000_lohn_feiertag_namen_1223/.test(p))).toHaveLength(2);
    // 24.12 (SRV2) : deux de plus, 20261223638000_dossier_lohn_einmal_1223 et son inverse — une lecture juge chaque étape une seule fois ; le jugement ne change pas.
    expect(sql.filter((p) => /20261223638000_dossier_lohn_einmal_1223/.test(p))).toHaveLength(2);
    expect(sql.length - sqlOhneLohn.length, "migrations et inverses de paie exclus par le nom (limite déclarée, n°66)").toBe(107);   // + 2 : 20261226010500_lohnkosten_ein_monat_nach_dem_anderen_1226 et son inverse (FONCTIONS-1 : le calcul du serveur avance mois par mois ; aucun groupe)   // + 2 : 20261224020000_planung_lohn_angekuendigt_1225 et son inverse (Z4 : une annonce de planification ou de paie attend un Ja ; aucun groupe)   // + 2 : 20261224019900_planung_lohn_nebenan_1225 et son inverse (COORD, ordre du Chef : la paie reste une proposition)   // + 2 : 20261224017000_mein_feiertagslohn_1225 et son inverse (MA-3)   // 24.12 (Z4) : + 2, 20261224015600_lohnpfaendung_lesen_1224 et son inverse (qui lit une Pfändung ; aucun groupe) ; 24.12 (Z4) : + 4, 20261224012000_lohnpfaendung_schreibmatrix_1224 et 20261224015400_lohnkosten_server_abschluss_1224, avec leurs inverses (une ligne de la matrice ; une clé de plus dans la liste lue ; aucun groupe) ; 24.12 (A4) : + 2, 20261224011300_material_lohnabzug_1224 et son inverse (Material propose, le Lohn décide ; aucun groupe) ; 24.12 (A6) : + 2, 20261224003700_lohn_freigegeben_frage_1224 et son inverse (oui ou non ; ni montant, ni groupe) ; 24.12 (Z4) : + 2, 20261224000600_lohn_auszahlung_1224 et son inverse (« Lohn bezahlt », un fait par personne et mois ; aucun groupe) ; + 2 : 20261223638000_dossier_lohn_einmal_1223 et son inverse (SRV2 : une étape jugée une fois par lecture, aucun groupe) ; + 2 : 20261223520400_verlauf_lohnsaetze_1223 et son inverse (écrits, non posés : le Chef les lit d’abord) (24.12 : 520400 sort de la tête, ordre du Chef)
    for (const p of sqlOhneLohn) expect(sqlCode(lies(p)), p).not.toMatch(/tagesbericht_netz_ereignisse_antrag/);
    const edge = lies("supabase/functions/netz-vorschlaege/index.ts");
    expect(edge).toContain("for (const gruppe of NETZ_EREIGNIS_GRUPPEN)");
    expect(edge).not.toMatch(/ereignisse_antrag/);
  });
});

describe("④ la carte du noyau", () => {
  const FIX = JSON.parse(lies("src/modules/tagesbericht/__tests__/fixtures/e1-ablaufvorlagen-staging.json"));
  const ENT = Object.entries(ENTSCHEIDUNGEN.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e }));
  const NEU = ENT.map((e) => (AN.includes(e.draht_id) ? { ...e, stufe: 1 } : e));
  const vons = [...new Set(DRAHT_VORSCHLAEGE.map((d) => d.von))];
  const typen = (q) => vons.filter((v) => v.startsWith(`${q}:`)).map((v) => v.slice(q.length + 1));
  // le même monde que le banc P4 ⑤ (toutes les sources de tous les liens à la fois)
  const dossiers = [
    ...typen("ende").map((m) => ({ id: `funktion_folge:${m}:fertig`, modell: m, anlass: "fertig", schritte: [{ nr: 1, stand: "erledigt" }] })),
    ...typen("schritt").map((s) => { const [m, nr] = s.split("#"); return { id: `funktion_folge:${m}:lauf_${nr}`, modell: m, anlass: `lauf_${nr}`,
      schritte: Array.from({ length: Number(nr) }, (_, i) => ({ nr: i + 1, stand: i + 1 < Number(nr) ? "erledigt" : "offen" })) }; }),
  ];
  const lage = (ent) => ({ heute: "2026-12-01", feiertage: [], funktionen: FIX.funktionen, aufgaben: [],
    ablaeufe: FIX.modelle.map((m) => ({ id: m.id, name: m.id, version: 1, schritte: m.schritte })), entscheidungen: ent,
    glocken: typen("glocke").map((typ) => ({ typ, objekt: "o1" })), ereignisse: typen("ereignis").map((typ) => ({ typ, objekt: "o1" })), dossiers });
  const lauf = (ent) => netzLauf({ lage: lage(ent), register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
  const sj = (z) => JSON.stringify({ ...z });
  const karte = (r) => crypto.createHash("sha256").update(JSON.stringify([...r.zeilen].map((z) => ({ ...z }))
    .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))))).digest("hex");
  const VORHER_KARTE = { zeilen: 115, karte: "38b3dda2f8fffa43fe9227918713eb924f6caf6f7befc7d153616e613fff7a04" };

  it("décisions D1 d'aujourd'hui (S47 et R38 à 0) : les 115 lignes d'avant, même empreinte", () => {
    for (const id of AN) expect(ENTSCHEIDUNGEN.entscheidungen[id], id).toEqual({ entscheidung: "ja", stufe: 0 });
    const r = lauf(ENT);
    expect({ zeilen: r.zeilen.length, karte: karte(r) }).toEqual(VORHER_KARTE);
    expect(r.zeilen.some((z) => AN.includes(z.draht_id))).toBe(false);
  });
  it("S47 et R38 décidés à 1 : EXACTEMENT leurs deux lignes en plus, rien d'autre ne bouge ; tout ≤ 1", () => {
    const vor = lauf(ENT); const nach = lauf(NEU);
    const a = new Set(vor.zeilen.map(sj)); const n = new Set(nach.zeilen.map(sj));
    expect(vor.zeilen.filter((z) => !n.has(sj(z)))).toEqual([]);
    expect(nach.zeilen.filter((z) => !a.has(sj(z))).map((z) => ({ ...z })).sort((x, y) => x.draht_id.localeCompare(y.draht_id))).toEqual([
      { tun: "melden", ablauf_id: "urlaub_antrag", nr: 2, anlass: "einsatz_freigabe_angefordert:o1", quelle: "glocke:einsatz_freigabe_angefordert", draht_id: "R38", stufe: 1 },
      { tun: "starten", ablauf_id: "monatsabschluss_lohn", nr: null, anlass: "monatlich:2026-12", quelle: "kalender:monatlich", draht_id: "S47", stufe: 1 },
    ]);
    expect(nach.zeilen.length).toBe(117);
    for (const z of nach.zeilen) expect(z.stufe <= STUFE.VORSCHLAGEN, z.draht_id).toBe(true);
    expect(nach.zeilen.filter((z) => BLEIBEN.includes(z.draht_id))).toEqual([]);
  });
  it("même décidés à 1 (ou 3), S06 et F19 ne produisent rien", () => {   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S08, S09, F01, F02, R37, B05 sans schutz paie) (hier : « les 9 autres »)
    const alle = ENT.map((e) => ([...AN, ...BLEIBEN].includes(e.draht_id) ? { ...e, stufe: 1 } : e));
    const r = lauf(alle);
    expect(r.zeilen.filter((z) => BLEIBEN.includes(z.draht_id))).toEqual([]);
    expect(r.zeilen.filter((z) => AN.includes(z.draht_id)).map((z) => z.draht_id).sort()).toEqual(["R38", "S47"]);
  });
  it("S47 : déjà ouvert pour le mois → pas reproposé ; un autre mois → proposé", () => {
    const d = [{ id: "funktion_folge:monatsabschluss_lohn:monatlich_2026_12", modell: "monatsabschluss_lohn", anlass: "monatlich_2026_12",
      schritte: [{ nr: 1, stand: "offen" }] }];
    const base = { heute: "2026-12-01", feiertage: [], funktionen: FIX.funktionen, aufgaben: [],
      ablaeufe: FIX.modelle.map((m) => ({ id: m.id, name: m.id, version: 1, schritte: m.schritte })), entscheidungen: NEU, glocken: [], ereignisse: [] };
    const s47 = (l) => netzLauf({ lage: l, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE }).zeilen.filter((z) => z.draht_id === "S47");
    expect(s47({ ...base, dossiers: d })).toEqual([]);
    expect(s47({ ...base, dossiers: [] }).map((z) => z.anlass)).toEqual(["monatlich:2026-12"]);
    expect(s47({ ...base, heute: "2027-01-04", dossiers: d }).map((z) => z.anlass)).toEqual(["monatlich:2027-01"]);
  });
});

describe("⑤ aucun montant, aucun nom", () => {
  const ENT1 = Object.entries(ENTSCHEIDUNGEN.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e, ...(AN.includes(draht_id) ? { stufe: 1 } : {}) }));
  const FIX = JSON.parse(lies("src/modules/tagesbericht/__tests__/fixtures/e1-ablaufvorlagen-staging.json"));
  const lauf = (glocken) => netzLauf({ lage: { heute: "2026-12-01", feiertage: [], funktionen: FIX.funktionen, aufgaben: [],
    ablaeufe: FIX.modelle.map((m) => ({ id: m.id, name: m.id, version: 1, schritte: m.schritte })), entscheidungen: ENT1, glocken, ereignisse: [], dossiers: [] },
  register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE }).zeilen.filter((z) => AN.includes(z.draht_id));
  const FORM = { S47: /^monatlich:\d{4}-\d{2}$/, R38: /^einsatz_freigabe_angefordert:einsatz-freigabe:(a\d{10,16}|[a-z0-9]{7})$/ };   // id de demande : « a<ms> » (App.jsx) ou uid() (lib/format.js)
  const MONTANT = /\b(betrag\w*|netto|brutto|summe|gehalt|stundensatz|stundenlohn|lohnsatz|zuschlag\w*|preis|kosten|euro)\b|€/i;

  it("l'objet réel de R38 (`einsatz-freigabe:<id de la demande>`) : la ligne ne porte que le créneau ou l'id", () => {
    const z = lauf([{ typ: "einsatz_freigabe_angefordert", objekt: "einsatz-freigabe:a1764572400000" }]);
    expect(z.map((x) => [x.draht_id, x.anlass])).toEqual([
      ["R38", "einsatz_freigabe_angefordert:einsatz-freigabe:a1764572400000"], ["S47", "monatlich:2026-12"]].sort((a, b) => a[0].localeCompare(b[0])));
    for (const x of z) {
      expect(x.anlass, x.draht_id).toMatch(FORM[x.draht_id]);
      expect(JSON.stringify(x).match(MONTANT), x.draht_id).toBe(null);
      expect(Object.keys(x).sort()).toEqual(["ablauf_id", "anlass", "draht_id", "nr", "quelle", "stufe", "tun"]);
    }
  });
  it("témoin : un nom planté dans l'objet se verrait dans la ligne (la garde de forme le refuse)", () => {
    const z = lauf([{ typ: "einsatz_freigabe_angefordert", objekt: "einsatz-freigabe:Erika Beispiel" }]).find((x) => x.draht_id === "R38");
    expect(z.anlass).toContain("Erika_Beispiel");
    expect(z.anlass).not.toMatch(FORM.R38);
    expect(lauf([{ typ: "einsatz_freigabe_angefordert", objekt: "einsatz-freigabe:k3j9x2a" }]).find((x) => x.draht_id === "R38").anlass).toMatch(FORM.R38);
  });
  it("l'émetteur de R38 ne met dans l'objet que l'id de la demande (lecture, sans toucher l'émetteur)", () => {
    const src = lies("src/modules/verwaltung/repository.js");
    const ids = [...src.matchAll(/typ: "einsatz_freigabe_angefordert",\s*id: `([^`]*)`/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThanOrEqual(2);
    for (const i of ids) expect(i).toBe("einsatz-freigabe:${antragId}");
  });
  it("les deux lignes modifiées du code ne lisent aucun montant", () => {
    const zeilen = lies("src/lib/zwilling/drahtVorschlaege.js").split("\n").filter((l) => /^\s*[sm]\("(S47|R38)"/.test(l));
    expect(zeilen.length).toBe(2);
    for (const l of zeilen) expect(l.replace(/\/\/.*$/, "").match(MONTANT), l).toBe(null);
  });
});

describe("⑥ la décision à écrire (non écrite en base)", () => {
  const V = JSON.parse(lies("docs/netz/PAIE-LIENS-VORSCHLAG.json"));
  it("S47, R38 et les 7 à 1 ; S06 et F19 à 0 ; F19 avec la raison du doublon S48 ; la source de la décision", () => {   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S08, S09, F01, F02, R37, B05 sans schutz paie) (hier : « les 9 autres à 0 »)
    expect(V.vorschlag).toEqual({ S05: 1, S06: 0, S08: 1, S09: 1, S47: 1, F01: 1, F02: 1, F19: 0, R37: 1, R38: 1, B05: 1 });   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S08, S09, F01, F02, R37, B05 sans schutz paie) (hier : les 7 à 0)
    expect(V.grund.F19).toMatch(/S48/);
    expect(V.quelle).toMatch(/Inhaberin 30\.11, direkt in der Sitzung M9 : « oui les 7 »/);   // M9 (30.11) : Inhaberin « oui les 7 » (S05, S08, S09, F01, F02, R37, B05 sans schutz paie) (hier : /Inhaberin 30\.11 « alles an »/)
    expect(V._status).toMatch(/NICHT IN DER BASIS/);
    for (const id of Object.keys(V.vorschlag)) expect(ENTSCHEIDUNGEN.entscheidungen[id], id).toEqual({ entscheidung: "ja", stufe: 0 });
  });
});
