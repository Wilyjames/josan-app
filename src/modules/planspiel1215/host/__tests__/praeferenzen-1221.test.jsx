// L14 P-V2-PRAEFERENZEN · 21.12.2026 (ordre n°138) — banc de la clé planspiel:v2_praeferenzen_1221.
//  AUS (absente, « aus », illisible) : le modèle des Quartiere (lot L7) est celui d'hier, mêmes clés ; la partie ④ jamais rendue.
//  AN : ④ « Vorlieben (nur bei Gleichstand) » — préférences lues (fonction du lot 22), candidats AVEC l'identifiant du solveur,
//  paramètres exacts des fonctions du lot 22, Projekt refusé, erreurs du serveur dites en allemand, jamais brutes.
//  CORRECTIF K-PS-QUART2 (21.12, garde zeit V2_HOSTS, liste inchangée) : la partie est hors V2 (planspiel1215/host/) ; les mots et la
//  normalisation du lot 22 y sont recopiés (égalité tenue ici) ; le droit vient du modèle (vue « plan » du profil). Lire / ajouter /
//  retirer : BLOQUÉ — la garde planspiel-1215 H4 ③ (garde-serveur, non modifiée) interdit au Planspiel les fonctions serveur du lot 22
//  (absentes du relevé 6346443653) ; la partie dit « Hier nicht verfügbar. », aucun appel. Les fonctions pures restent tenues ici.
//  DONNÉES INVENTÉES (« (erfunden) »). À rejouer en TZ=UTC et TZ=Europe/Berlin.
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import * as T from "../quartiereTeam1221.js";
import * as P from "../praeferenzen1221.js";
import { PraeferenzenTeil, TEXT, TEXT_ECHT, ECRANS_V2_SCHALTER, ecransV2An, RPC_LESEN, RPC_SETZEN, RPC_LOESCHEN, praefRpc, praeferenzenRpcLesen } from "../PraeferenzenTeil1221.jsx";
import { SCHLUESSEL } from "../../../v2/pilot/plan.js";
import { QuartiereTeamBlock } from "../QuartiereTeamBlock1221.jsx";
import { saisieRang, PRAEF_ARTEN, PRAEF_TEXT, PRAEF_REGEL, PROJEKT_OHNE_WIRKUNG, praeferenzenNormal } from "../../../v2/ziel/praeferenzenSaisie1220.js";
import { V2_PRAEFERENZEN, PRAEF_RPC, praeferenzenAn } from "../../../v2/szenario/praeferenzen1220.js";

const K = P.PRAEFERENZEN_SCHALTER, L7 = T.QUARTIERE_TEAM_SCHALTER, WURZEL = path.resolve(__dirname, "../../../../..");
afterEach(() => schalterLeserSetzen(null));
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const SEG = { von: min("2026-12-16T06:00:00Z"), bis: min("2026-12-16T14:00:00Z") };
const LAUF = {
  von: "2026-12-14", bis: "2026-12-20",
  a: {
    eingabe: { bedarfe: [{ engagementId: "e1", baustelle: "Baustelle B (erfunden)", segment: SEG, posten: [] }, { engagementId: "e2", baustelle: "Baustelle A (erfunden)", segment: SEG, posten: [] }],
      ressourcen: [{ typ: "person", id: "m2", name: "Person B (erfunden)" }, { typ: "person", id: "m1", name: "Person A (erfunden)" }, { typ: "fahrzeug", id: "fz-x" }] },
    welt: { fahrzeug: { fahrzeuge: [{ typ: "fahrzeug", id: "fz-1", eigenschaften: { kennzeichen: "FZ-01 (erfunden)" } }] }, material: { artikel: [{ id: "art-1", name: "Artikel A (erfunden)" }] } },
  },
};
const RECHTE = ["plan"];

describe("la clé, le plan, la fiche", () => {
  it("littéral ; seul « an » allume ; une ligne plan.js ; une fiche livrée AUS ; dépend du bloc L7", () => {
    expect(K).toBe("planspiel:v2_praeferenzen_1221");
    expect(P.planspielPraeferenzenAn((k) => k === K)).toBe(true);
    for (const an of [() => false, (k) => (k === K ? "an" : false) === true && false, () => { throw new Error("x"); }]) expect(P.planspielPraeferenzenAn(an)).toBe(false);
    const plan = fs.readFileSync(path.join(WURZEL, "src/modules/v2/pilot/plan.js"), "utf8");
    expect(plan.split("\n").filter((l) => l.includes(`"${K}"`)).length).toBe(1);
    const f = fs.readFileSync(path.join(WURZEL, "docs/schalter/planspiel-v2-praeferenzen-1221.md"), "utf8");
    expect(f).toMatch(/livrée AUS/);
    expect(f).toContain(L7);
  });
});

describe("AUS : les Quartiere du lot L7, tels quels", () => {
  it("quartiereTeamDazu : team1221 garde exactement ses deux parties (absente, « aus », illisible)", () => {
    const r = { art: "innen", domaene: "quartiere", modell: { quartiere: [] } };
    for (const an of [(k) => k === L7, (k) => k === L7 || (k === K ? "aus" : false) === true, (k) => { if (k === K) throw new Error("x"); return k === L7; }]) {
      const m = T.quartiereTeamDazu(r, { an, lauf: LAUF, rechte: RECHTE }).modell.team1221;
      expect(Object.keys(m)).toEqual(["ressourcen"]);   // le bloc L7 corrigé (K-PS-QUART2) : ③ seul
    }
    expect(T.quartiereTeamDazu(r, { an: (k) => k === K, lauf: LAUF, rechte: RECHTE })).toBe(r);   // sans le bloc L7 : rien
  });
  it("le bloc sans team.praeferenzen : aucun ④, le HTML d'hier", () => {
    const team = { posten: { aus: "x" }, ressourcen: { gelesen: false, text: "Wochenrechnung: nicht gelesen" } };
    const html = renderToStaticMarkup(<QuartiereTeamBlock team={team} teamAn={false} stand={{}} L={null} />);
    expect(html).not.toContain('data-teil="praeferenzen"');
    expect(html).not.toContain(TEXT.titel);
  });
});

describe("AN : ④ Vorlieben (nur bei Gleichstand)", () => {
  const an = (k) => k === L7 || k === K;
  it("le modèle : candidats avec l'identifiant du solveur, Baustellen de la semaine ; sans droit Plan : verweigert", () => {
    const m = T.quartiereTeamDazu({ art: "innen", modell: {} }, { an, lauf: LAUF, rechte: RECHTE }).modell.team1221.praeferenzen;
    expect(m.kandidaten).toEqual({ fahrzeug: [{ id: "fz-1", name: "FZ-01 (erfunden)" }], material: [{ id: "art-1", name: "Artikel A (erfunden)" }],
      buero: [{ id: "m1", name: "Person A (erfunden)" }, { id: "m2", name: "Person B (erfunden)" }] });
    expect(m.baustellen).toEqual(["Baustelle A (erfunden)", "Baustelle B (erfunden)"]);
    expect(P.praeferenzenModell(LAUF, { rechte: ["unterkunft"] })).toEqual({ verweigert: true });
    expect(P.kandidatenAusLauf(null)).toEqual({ fahrzeug: null, material: null, buero: null });   // non lus : jamais une liste inventée
    expect(P.baustellenAusLauf(null)).toBe(null);
    const k = P.kandidatenAusLauf({ a: { eingabe: { ressourcen: [{ typ: "person", id: "e1" }, { typ: "person", id: "e2" }] } } });
    expect(P.mitNamen(k, { sd: { mitarbeiter: [{ id: "e2", name: "Anna (erfunden)" }] } }).buero).toEqual([{ id: "e2", name: "Anna (erfunden)" }, { id: "e1", name: "e1" }]);   // le nom de la Stammdaten ; sinon l'identifiant
    expect(P.mitNamen(k, null)).toBe(k);
  });
  it("les paramètres exacts de v2_praeferenz_setzen (lot 22) ; Projekt refusé ; saisie incomplète → rien", () => {
    expect(P.setzenParameter({ art: "fahrzeug", ressourceId: "fz-1" })).toEqual({ p_art: "fahrzeug", p_ressource_id: "fz-1", p_engagement_id: null, p_baustelle: null });
    expect(P.setzenParameter({ art: "buero", ressourceId: "m1", baustelle: "Baustelle A (erfunden)" })).toEqual({ p_art: "buero", p_ressource_id: "m1", p_engagement_id: null, p_baustelle: "Baustelle A (erfunden)" });
    expect(P.setzenParameter({ art: "projekt", ressourceId: "x" })).toBe(null);
    expect(P.setzenParameter({ art: "material", ressourceId: " " })).toBe(null);
    expect(P.PLANSPIEL_ARTEN).toEqual(["fahrzeug", "material", "buero"]);
    const sql = fs.readFileSync(path.join(WURZEL, "docs/plan-1217/compte3/besoins/concept_v2_praeferenzen_1220.sql"), "utf8");
    for (const n of [P.SETZEN_RPC, P.LOESCHEN_RPC, "v2_praeferenzen_lesen", "p_art", "p_ressource_id", "p_engagement_id", "p_baustelle", "p_id"]) expect(sql).toContain(n);
  });
  it("une préférence saisie ici est tenue par le départage du solveur (même identifiant, même rôle) — jamais une contrainte", () => {
    const zeile = { art: "fahrzeug", ressource_id: "fz-1" };
    const basis = (a, b) => (a.voll < b.voll ? -1 : a.voll > b.voll ? 1 : 0);   // le dernier départage arbitraire (ordre alphabétique « voll »)
    const cmp = saisieRang([zeile], { engagements: [] }, basis);
    const mit = { voll: "b", abgedeckt: ["e1"], loesung: { zuteilungen: [{ ressourceId: "fz-1", rolle: "fahrzeug", engagementId: "e1" }] } };
    const ohne = { voll: "a", abgedeckt: ["e1"], loesung: { zuteilungen: [{ ressourceId: "fz-2", rolle: "fahrzeug", engagementId: "e1" }] } };
    expect(basis(mit, ohne)).toBeGreaterThan(0);   // sans préférence : « a » d'abord
    expect(cmp(mit, ohne)).toBeLessThan(0);         // avec la préférence saisie : la solution qui la tient passe devant
    expect(cmp({ ...mit, abgedeckt: ["e1", "e2"] }, ohne)).toBe(basis(mit, ohne));   // couvrir d'autres engagements reste une décision, pas une préférence
  });
  it("les lignes lues : noms des candidats, lieu dit, Projekt « ohne Wirkung » ; non lues : « nicht gelesen »", () => {
    const k = P.kandidatenAusLauf(LAUF);
    const z = P.praeferenzenZeilen([{ id: "p1", art: "fahrzeug", ressource_id: "fz-1" }, { id: "p2", art: "buero", ressource_id: "m9", baustelle: "Baustelle A (erfunden)" }, { id: "p3", art: "projekt", ressource_id: "x" }], k);
    expect(z.zeilen.map((x) => [x.id, x.wort, x.ressource, x.bereich])).toEqual([["p1", "Fahrzeug", "FZ-01 (erfunden)", "überall"], ["p2", P.ART_WORT.buero, "Büro (Person für einen Posten) (Name nicht gelesen)", "für die Baustelle Baustelle A (erfunden)"]]);
    expect(z.projektOhneWirkung).toMatch(/ohne Wirkung/);
    expect(P.praeferenzenZeilen(null, k)).toEqual({ gelesen: false, text: "Vorlieben: nicht gelesen" });
  });
  it("la partie, clé fix:planspiel_l14_ecrans_v2_1221 AUS : « Hier nicht verfügbar. », aucune liste, aucun geste, aucune sorte proposée ; sans droit → la ligne", () => {
    schalterLeserSetzen(() => ({ "concept:v2_praeferenzen_1220": "an" }));
    const m = P.praeferenzenModell(LAUF, { rechte: RECHTE });
    const html = renderToStaticMarkup(<PraeferenzenTeil m={m} />);
    expect(html).toContain('data-nicht-verfuegbar="praeferenzen"');
    expect(html).toContain(TEXT.nichtVerfuegbar);
    expect(html).not.toContain('data-geste="planspiel-praeferenz-loeschen"');
    expect(html).not.toContain('data-geste="planspiel-praeferenz-merken"');
    for (const a of [...P.PLANSPIEL_ARTEN, "projekt"]) expect(html).not.toContain(`data-art="${a}"`);
    expect(html).not.toContain("<input");
    expect(renderToStaticMarkup(<PraeferenzenTeil m={P.praeferenzenModell(LAUF, { rechte: ["unterkunft"] })} />)).toContain(TEXT.verweigert);
    expect(renderToStaticMarkup(<PraeferenzenTeil m={{ verweigert: true }} />)).toContain(TEXT.verweigert);
  });
  it("le bloc L7 avec team.praeferenzen : ④ après les trois parties", () => {
    schalterLeserSetzen(() => ({ "concept:v2_praeferenzen_1220": "an" }));
    const team = T.quartiereTeamDazu({ art: "innen", modell: {} }, { an, lauf: LAUF, rechte: RECHTE }).modell.team1221;
    const html = renderToStaticMarkup(<QuartiereTeamBlock team={team} />);
    expect(html).toContain('data-teil="praeferenzen"');
    expect(html).toContain('data-nicht-verfuegbar="praeferenzen"');
    expect(html.indexOf('data-teil="praeferenzen"')).toBeGreaterThan(html.indexOf('data-teil="ressourcen"'));
  });
  it("garde planspiel-1215 H4 ③ : le calcul et le bloc n'appellent rien ; la partie (autorisation du Chef 21.12, L14 §7.3) n'appelle QUE les trois fonctions du lot 22, par leur nom littéral, jamais .from ; erreurs dites en allemand, jamais brutes", () => {
    for (const f of ["../praeferenzen1221.js", "../QuartiereTeamBlock1221.jsx", "../quartiereTeam1221.js"]) {
      const src = fs.readFileSync(path.join(__dirname, f), "utf8");
      expect(src, f).not.toMatch(/\.rpc\s*\(|\.from\s*\(|supabase\.js/);
    }
    const teil = fs.readFileSync(path.join(__dirname, "../PraeferenzenTeil1221.jsx"), "utf8");
    expect(teil).not.toMatch(/\.from\s*\(/);
    expect([...teil.matchAll(/\.rpc\(\s*([A-Za-z_"]+)/g)].map((m) => m[1]).sort()).toEqual(["RPC_LESEN", "RPC_LOESCHEN", "RPC_SETZEN"]);
    expect(P.fehlerText("55000")).toMatch(/concept:v2_praeferenzen_1220/);
    expect(P.fehlerText("42501")).toMatch(/darf den Wochenplan nicht ändern/);
    expect(P.fehlerText("PGRST202")).toMatch(/Server-Funktion fehlt/);
    expect(P.fehlerText("XX")).not.toMatch(/geheim/);
  });
  it("copies du lot 22, mot pour mot et sortie pour sortie (la partie n'importe pas la V2)", () => {
    expect(P.V2_PRAEFERENZEN).toBe(V2_PRAEFERENZEN);
    expect(P.LESEN_RPC).toBe(PRAEF_RPC);
    expect(P.PRAEF_ARTEN).toEqual(PRAEF_ARTEN);
    expect(P.PRAEF_TEXT).toEqual(PRAEF_TEXT);
    expect(P.PRAEF_REGEL).toBe(PRAEF_REGEL);
    expect(P.PROJEKT_OHNE_WIRKUNG).toBe(PROJEKT_OHNE_WIRKUNG);
    const roh = [{ art: "fahrzeug", ressource_id: "fz-1" }, { art: "fahrzeug", ressourceId: " fz-1 " }, { art: "buero", ressource_id: "m1", baustelle: "Baustelle A (erfunden)" },
      { art: "buero", ressource_id: "m1", baustelle: "baustelle a (erfunden)" }, { art: "x", ressource_id: "y" }, { art: "material", ressource_id: "" }, null, { art: "projekt", ressource_id: "p", engagement_id: "e1" }];
    expect(P.praeferenzenNormal(roh)).toEqual(praeferenzenNormal(roh));
    expect(P.praeferenzenNormal(null)).toEqual(praeferenzenNormal(null));
    for (const k of [{ [V2_PRAEFERENZEN]: "an" }, { [V2_PRAEFERENZEN]: "aus" }, {}]) expect(P.praeferenzenAn(k)).toBe(praeferenzenAn(k));
  });
  it("garde zeit V2_HOSTS : la partie, son calcul et le bloc n'importent RIEN de src/modules/v2 (quartiereTeam1221.js : hôte inscrit, SES deux cibles par import() seulement)", () => {
    for (const f of ["../praeferenzen1221.js", "../PraeferenzenTeil1221.jsx", "../QuartiereTeamBlock1221.jsx"]) {
      const src = fs.readFileSync(path.join(__dirname, f), "utf8");
      const ziele = [...src.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)["']([^"']+)["']/gm)].map((m) => path.resolve(path.join(__dirname, ".."), m[1]));
      expect(ziele.filter((z) => z.includes(`${path.sep}modules${path.sep}v2${path.sep}`)), f).toEqual([]);
    }
    // autorisation du Chef 21.12 (LISTE-BLOQUE-HOTES-1221, lot L7) : quartiereTeam1221.js est inscrit dans V2_HOSTS
    const q = fs.readFileSync(path.join(__dirname, "../quartiereTeam1221.js"), "utf8");
    const statisch = [...q.matchAll(/(?:\bfrom\s*|^\s*import\s+)["']([^"']+)["']/gm)].map((m) => path.resolve(path.join(__dirname, ".."), m[1]));
    expect(statisch.filter((z) => z.includes(`${path.sep}modules${path.sep}v2${path.sep}`))).toEqual([]);
    expect([...q.matchAll(/\bimport\s*\(\s*["']([^"']+)["']/g)].map((m) => m[1])).toEqual(["../../v2/ansicht/teamEcran1219/NeueBaustelleKarte.jsx", "../../v2/modell/auftrag.js"]);
  });
  it("règles d'écran : rem et var(--fs-*), 1px seulement ; aucun <select>", () => {
    for (const f of ["../PraeferenzenTeil1221.jsx", "../praeferenzen1221.js"]) {
      const src = fs.readFileSync(path.join(__dirname, f), "utf8");
      expect(src.replace(/1px/g, ""), f).not.toMatch(/\d+px/);
      expect(src, f).not.toMatch(/<select/);
    }
  });
});

describe("⑤ la partie réelle (autorisation du Chef 21.12, L14 §7.3) — clé fix:planspiel_l14_ecrans_v2_1221", () => {
  const AN = { [ECRANS_V2_SCHALTER]: "an", "concept:v2_praeferenzen_1220": "an" };
  const fake = (antwort) => { const vu = []; const sb = { rpc: async (n, a) => { vu.push([n, a]); return typeof antwort === "function" ? antwort(n) : antwort; } }; return { vu, client: () => sb }; };
  it("la clé : littérale, fix:, exactement « an » ; illisible = AUS ; aucune ligne dans plan.js ; les noms = ceux du lot 22", () => {
    expect(ECRANS_V2_SCHALTER).toBe("fix:planspiel_l14_ecrans_v2_1221");
    expect(ecransV2An((k) => k === ECRANS_V2_SCHALTER)).toBe(true);
    for (const f of [() => false, () => "an", () => { throw new Error("x"); }]) expect(ecransV2An(f)).toBe(false);
    expect(SCHLUESSEL.filter((x) => x.key === ECRANS_V2_SCHALTER)).toHaveLength(0);
    expect([RPC_LESEN, RPC_SETZEN, RPC_LOESCHEN]).toEqual([P.LESEN_RPC, P.SETZEN_RPC, P.LOESCHEN_RPC]);
  });
  it("AUS : le HTML d'hier, à l'octet, aucune lecture appelée", () => {
    schalterLeserSetzen(() => ({ "concept:v2_praeferenzen_1220": "an" }));
    const m = P.praeferenzenModell(LAUF, { rechte: RECHTE });
    const vu = [];
    const html = renderToStaticMarkup(<PraeferenzenTeil m={m} lesen={() => { vu.push(1); return []; }} />);
    expect(html).toBe(`<p>${TEXT.was}</p><p class="pq-aus" role="note" data-nicht-verfuegbar="praeferenzen">${TEXT.nichtVerfuegbar}</p>`);
    expect(vu).toEqual([]);
  });
  it("AN : les préférences lues, chacune avec « Entfernen » ; les sortes sans Projekt ; le geste « merken » ; aucun ✓", () => {
    schalterLeserSetzen(() => AN);
    const m = P.praeferenzenModell(LAUF, { rechte: RECHTE });
    const html = renderToStaticMarkup(<PraeferenzenTeil m={m} stand={null} anfang={[{ id: "p1", art: "fahrzeug", ressource_id: "fz-1" }]} />);
    expect(html).toContain("FZ-01 (erfunden)");
    expect(html).toContain('data-geste="planspiel-praeferenz-loeschen"');
    expect(html).toContain('data-geste="planspiel-praeferenz-merken"');
    for (const a of P.PLANSPIEL_ARTEN) expect(html).toContain(`data-art="${a}"`);
    expect(html).not.toContain('data-art="projekt"');
    expect(html).not.toContain(TEXT.nichtVerfuegbar);
    expect(html).not.toMatch(/✓|✔|<select/);
    expect(renderToStaticMarkup(<PraeferenzenTeil m={m} stand={null} anfang={[]} />)).toContain(TEXT_ECHT.keine);
  });
  it("AN : fonction absente au serveur → « nicht gelesen » ; clé du lot 22 AUS → dite ; sans droit → la ligne", () => {
    schalterLeserSetzen(() => AN);
    const m = P.praeferenzenModell(LAUF, { rechte: RECHTE });
    expect(renderToStaticMarkup(<PraeferenzenTeil m={m} stand={null} anfang={null} />)).toContain("Vorlieben: nicht gelesen");
    expect(renderToStaticMarkup(<PraeferenzenTeil m={m} stand={null} anfang={null} an={() => false} />)).toContain(TEXT_ECHT.aus("concept:v2_praeferenzen_1220"));
    expect(renderToStaticMarkup(<PraeferenzenTeil m={{ verweigert: true }} />)).toContain(TEXT_ECHT.verweigert);
  });
  it("la lecture : v2_praeferenzen_lesen ; erreur (fonction absente) ou panne → null", async () => {
    const ok = fake({ data: [{ id: "p1", art: "fahrzeug", ressource_id: "fz-1" }], error: null });
    expect(await praeferenzenRpcLesen({ client: ok.client })).toEqual([{ id: "p1", art: "fahrzeug", ressource_id: "fz-1" }]);
    expect(ok.vu).toEqual([["v2_praeferenzen_lesen", undefined]]);
    expect(await praeferenzenRpcLesen({ client: fake({ data: null, error: { code: "PGRST202" } }).client })).toBeNull();
    expect(await praeferenzenRpcLesen({ client: () => ({ rpc: async () => { throw new Error("netz"); } }) })).toBeNull();
  });
  it("les écritures : setzen / loeschen avec leurs paramètres exacts ; un autre nom n'appelle rien ; erreur du serveur → code, dit en allemand", async () => {
    const f = fake({ data: null, error: null });
    const par = P.setzenParameter({ art: "fahrzeug", ressourceId: "fz-1" });
    expect(await praefRpc(f.client, P.SETZEN_RPC, par)).toEqual({ data: null });
    expect(await praefRpc(f.client, P.LOESCHEN_RPC, { p_id: "p1" })).toEqual({ data: null });
    expect(await praefRpc(f.client, "v2_irgendwas", {})).toEqual({ fehler: "ohne_client" });
    expect(f.vu).toEqual([["v2_praeferenz_setzen", par], ["v2_praeferenz_loeschen", { p_id: "p1" }]]);
    const fehlt = await praefRpc(fake({ data: null, error: { code: "PGRST202" } }).client, P.SETZEN_RPC, par);
    expect(fehlt).toEqual({ fehler: "PGRST202" });
    expect(P.fehlerText(fehlt.fehler)).toMatch(/Server-Funktion fehlt/);
  });
});
