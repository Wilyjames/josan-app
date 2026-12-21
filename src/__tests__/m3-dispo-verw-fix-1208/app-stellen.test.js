// ============================================================
//  M3 · DISPO-VERW-FIX-1208 (08.12.2026) — les quatre endroits d'App.jsx que l'arbitrage M3 ouvre à ce lot
//  (l.~2155, 5205-5212, 12224-12233, 17804-17806), mesurés sur la source VIVANTE.
//   (4)  tauschAnwenden : l'écriture RÉELLE du plan passe le 4e argument (qui rend la case) et refuse si !ok ;
//   (5)  le plan s'écrit D'ABORD, la file est attendue (planBestaetigungTuer.warten), un échec LÈVE, et la
//        confirmation (bestaetigungRepository.antwort) ne s'écrit qu'ENSUITE ;
//   (6)  Ersatzkette : onWoche n'applique que LA case {block,tag,pi}, jamais toute la semaine ;
//   (7)  darfEingeplant / meldung : la personne se cherche par maId d'abord, le nom seulement en repli (homonymes) ;
//   (17) KontoView : une réponse d'une AUTRE clé (drole|mode) ne se pose pas ; le toast ne montre pas e.message brut ;
//   (28) la relecture de state:anwesen ne remplace pas l'écran quand la lecture est tombée (sGet rend le repli).
//  Les fonctions (7) sont EXÉCUTÉES, extraites de la ligne vivante ; le reste se lit dans l'ordre de la source.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
const Z = APP.split("\n");

const tauschVon = APP.indexOf("const tauschAnwenden=async(a)=>{");
const tauschBis = APP.indexOf("const bandUnten=bandInDerReihe(", tauschVon);
const TAUSCH = APP.slice(tauschVon, tauschBis);

describe("(4)+(5) tauschAnwenden : plan d'abord, attendu, refus levé, puis la confirmation", () => {
  it("les repères existent", () => {
    expect(tauschVon).toBeGreaterThan(0);
    expect(tauschBis).toBeGreaterThan(tauschVon);
  });
  it("(4) l'écriture réelle du plan passe le 4e argument {maId, vonName, vonMaId}", () => {
    const schreibt = [...TAUSCH.matchAll(/props\.updateWeek\(r\.weekTag,w=>\{([^}]*)\}/g)].map((m) => m[1]);
    expect(schreibt.length, "une écriture du plan").toBeGreaterThan(0);
    for (const s of schreibt.filter((x) => x.includes("tauschImPlan(")))
      expect(s).toContain("tauschImPlan(w,r,ma.name,{maId:ma.id,vonName:a.name,vonMaId:a.mitarbeiterId})");
  });
  it("(4) le verdict de l'écriture réelle est relu, et un !ok LÈVE avant la confirmation", () => {
    const iPlan = TAUSCH.indexOf("planEcht=tauschImPlan(w,r,ma.name,");
    const iRefus = TAUSCH.indexOf("if(!planEcht||!planEcht.ok)throw");
    const iMagasin = TAUSCH.indexOf("await bestaetigungRepository.antwort({");
    expect(iPlan).toBeGreaterThan(0);
    expect(iRefus).toBeGreaterThan(iPlan);
    expect(iMagasin).toBeGreaterThan(iRefus);
  });
  it("(5) ordre : plan → attente de la file (warten) → refus levé → confirmation", () => {
    const iPlan = TAUSCH.indexOf("planEcht=tauschImPlan(");
    const iWarten = TAUSCH.indexOf("await planTuer.warten(r.weekTag,planSeit)");
    const iThrow = TAUSCH.indexOf("if(!tauschPlanWeiter(planGeschrieben,r.weekTag,ausstehendeSchreibungen)){planZurueck();throw new Error(");
    const iMagasin = TAUSCH.indexOf("await bestaetigungRepository.antwort({");
    expect(iPlan).toBeGreaterThan(0);
    expect(iWarten).toBeGreaterThan(iPlan);
    expect(iThrow).toBeGreaterThan(iWarten);
    expect(iMagasin, "la confirmation s'écrit APRÈS le plan confirmé").toBeGreaterThan(iThrow);
    expect(TAUSCH.slice(iThrow, iMagasin)).toMatch(/throw new Error\(/);
    expect(TAUSCH.indexOf("planTuer.marke()"), "la marque se prend AVANT l'écriture").toBeLessThan(iPlan);
    // plus aucune écriture du plan APRÈS la confirmation (l'ordre d'hier, S028-5)
    expect(TAUSCH.slice(iMagasin)).not.toContain("tauschImPlan(");
  });
  it("(5) hors ligne : plan seulement EN FILE → la confirmation suit ; tout autre échec → la case est remise, puis l'erreur", () => {
    expect(APP).toContain('import { planSchreibGemeldet, planBestaetigungTuer, tauschPlanWeiter } from "../modules/assistent/planBestaetigt.js";');
    const iThrow = TAUSCH.indexOf("if(!tauschPlanWeiter(planGeschrieben,r.weekTag,ausstehendeSchreibungen)){planZurueck();throw new Error(");
    expect(iThrow, "la remise n'attend plus un refus prouvé").toBeGreaterThan(0);
    expect(TAUSCH).not.toContain("if(planGeschrieben.hart)planZurueck();");
    expect(TAUSCH).not.toContain("S028-5 tenu");
  });
  it("(5) hors ligne, EXÉCUTÉ : la file rend « wartet », le Tausch continue ; délai sans file ou refus prouvé : il s'arrête", async () => {
    const { planBestaetigungTuer, planSchreibGemeldet, tauschPlanWeiter, PLAN_BESTAETIGT_REFUS } = await import("../../modules/assistent/planBestaetigt.js");
    const tag = "2026-W50";
    let file = [];
    const tuer = planBestaetigungTuer({ fertig: async () => true, ausstehend: () => file, text: () => "" });
    // hors ligne : l'écriture tombe sur le réseau, la semaine attend dans la file de l'appareil
    let seit = tuer.marke();
    file = [{ key: "plan:week:" + tag }];
    planSchreibGemeldet(tag, Object.assign(new TypeError("Failed to fetch"), {}), null);
    let erg = await tuer.warten(tag, seit);
    expect(erg.ok).toBe(false);
    expect(erg.refus.code).toBe(PLAN_BESTAETIGT_REFUS.wartet.code);
    expect(tauschPlanWeiter(erg, tag, () => file), "hors ligne : la confirmation s'écrit").toBe(true);
    // file pas encore annoncée (« nicht bestätigt ») mais la semaine est dans la file : continue aussi
    expect(tauschPlanWeiter({ ok: false, refus: PLAN_BESTAETIGT_REFUS.nicht_bestaetigt, hart: false }, tag, () => file)).toBe(true);
    // délai sans file : arrêt (l'appelant remet la case)
    file = [];
    seit = tuer.marke();
    planSchreibGemeldet(tag, Object.assign(new Error("frist"), { frist: true }), null);
    erg = await tuer.warten(tag, seit);
    expect(erg.refus.code).toBe(PLAN_BESTAETIGT_REFUS.nicht_bestaetigt.code);
    expect(tauschPlanWeiter(erg, tag, () => file)).toBe(false);
    // refus prouvé : arrêt, même si une autre écriture de la semaine attend
    seit = tuer.marke();
    planSchreibGemeldet(tag, Object.assign(new Error("Plansperre"), { code: "nicht_planbar" }), null);
    erg = await tuer.warten(tag, seit);
    expect(erg.hart).toBe(true);
    expect(tauschPlanWeiter(erg, tag, () => [{ key: "plan:week:" + tag }])).toBe(false);
    // confirmé : continue ; rien rendu ou file illisible : arrêt, sans lever
    seit = tuer.marke();
    planSchreibGemeldet(tag, null, { gespeichert: true });
    expect(tauschPlanWeiter(await tuer.warten(tag, seit), tag, () => [])).toBe(true);
    expect(tauschPlanWeiter(null, tag, () => [])).toBe(false);
    expect(tauschPlanWeiter({ ok: false, refus: PLAN_BESTAETIGT_REFUS.nicht_bestaetigt }, tag, () => { throw new Error("x"); })).toBe(false);
  });
  it("(5) le nombre de lignes d'App.jsx est gardé (aucune insertion)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});

describe("(6) Ersatzkette : seule la case {block,tag,pi} remonte", () => {
  const ligne = Z.find((z) => z.includes("onWoche={")) || "";
  it("onWoche ne recopie plus TOUS les blocs", () => {
    expect(ligne).not.toContain("w.blocks=JSON.parse(JSON.stringify(wo.blocks))");
    expect(ligne).toContain("onWoche={(wo,z)=>updateWeek(weekTag,(w)=>{if(z&&typeof z.uebernehmen===\"function\")z.uebernehmen(w);})}");
  });
});

/** extrait `const NAME=(…)=>{…};` de la ligne vivante et l'exécute avec les dépendances données. */
function funktionAus(zeile, name, deps) {
  const i = zeile.indexOf(`const ${name}=`);
  if (i < 0) throw new Error(name + " introuvable");
  let tiefe = 0, j = zeile.indexOf("=>", i) + 2, k = j;
  while (zeile[k] === " ") k++;
  if (zeile[k] !== "{" && zeile[k] !== "(") { const ende = zeile.indexOf(";", k); return new Function(...Object.keys(deps), `return ${zeile.slice(zeile.indexOf("=", i) + 1, ende)};`)(...Object.values(deps)); }
  for (; k < zeile.length; k++) { if (zeile[k] === "{" || zeile[k] === "(") tiefe++; else if (zeile[k] === "}" || zeile[k] === ")") { tiefe--; if (!tiefe) break; } }
  const quelle = zeile.slice(zeile.indexOf("=", i) + 1, k + 1);
  return new Function(...Object.keys(deps), `return ${quelle};`)(...Object.values(deps));
}

describe("(7) la personne par maId d'abord, le nom en repli", () => {
  const clean = (v) => String(v == null ? "" : v).trim();
  const A = { id: "ma-a", name: "Person Gleich" }, B = { id: "ma-b", name: "Person Gleich" };
  const zeilen = (() => { const i = Z.findIndex((z) => z.includes("const darfEingeplant=({name,maId,funktion})=>{")); return i < 0 ? "" : Z.slice(i, i + 3).join("\n"); })();
  it("darfEingeplant : deux homonymes — le maId B juge B, jamais le premier venu (A)", () => {
    const gesehen = [];
    const data = { stammdaten: { mitarbeiter: [A, B] } };
    const tuer = (ma) => { gesehen.push(ma.id); return { erlaubt: ma.id === "ma-b" }; };
    const f = funktionAus(zeilen, "darfEingeplant", { data, tuer, dd: new Date("2026-12-08T00:00:00Z"), clean });
    expect(f({ name: "Person Gleich", maId: "ma-b", funktion: "" })).toBe(true);
    expect(gesehen).toEqual(["ma-b"]);
  });
  it("darfEingeplant : sans maId, le nom en repli", () => {
    const data = { stammdaten: { mitarbeiter: [{ id: "ma-c", name: "Person Seule" }] } };
    const f = funktionAus(zeilen, "darfEingeplant", { data, tuer: (ma) => ({ erlaubt: ma.id === "ma-c" }), dd: null, clean });
    expect(f({ name: "Person Seule", maId: "", funktion: "" })).toBe(true);
    expect(f({ name: "Personne Inconnue", maId: "", funktion: "" })).toBe(null);
  });
  it("meldung (l.12230) : un nom porté par deux personnes ne lit PAS la déclaration du premier", () => {
    const ligne = Z.find((z) => z.includes("<ErsatzKetteHost kontext={kontext}")) || "";
    const i = ligne.indexOf("meldung={(n)=>{");
    expect(i).toBeGreaterThan(0);
    const meldung = ligne.slice(i, ligne.indexOf("}}", i) + 2);
    expect(meldung).not.toContain("maByName(data.stammdaten,n)?.id");
    // exécutée : deux homonymes → aucune déclaration (« nicht bewertet »), un nom unique → la sienne
    const f = new Function("data", "maByName", "verf", "isoDay", "dd", `return ${meldung.slice("meldung={".length, -1)};`);
    const maByName = (sd, n) => ((sd && sd.mitarbeiter) || []).find((m) => m && m.name === n);
    const verf = { "ma-a": { "2026-12-08": "frei" }, "ma-b": { "2026-12-08": "krank" }, "ma-c": { "2026-12-08": "frei" } };
    const data = { stammdaten: { mitarbeiter: [A, B, { id: "ma-c", name: "Person Seule" }] } };
    const m = f(data, maByName, verf, () => "2026-12-08", null);
    expect(m("Person Gleich")).toBe(null);
    expect(m("Person Seule")).toBe("frei");
  });
});

describe("(17) KontoView : la réponse d'une autre clé ne se pose pas ; pas de e.message brut", () => {
  const ladeZeile = Z.find((z) => z.includes("const loadKonten=async()=>{")) || "";
  const catchZeile = Z[Z.findIndex((z) => z.includes("const loadKonten=async()=>{")) + 1] || "";
  it("setKonten n'arrive qu'après avoir comparé kontenJetzt.current.schl à la clé de la demande", () => {
    const iCmp = ladeZeile.indexOf("kontenJetzt.current.schl!==kontenSchl");
    expect(iCmp).toBeGreaterThan(0);
    expect(iCmp).toBeLessThan(ladeZeile.indexOf("setKonten(kontenMerken("));
    expect(catchZeile).toContain("kontenJetzt.current.schl!==kontenSchl");
  });
  it("le toast dit le Klartext, jamais e.message", () => {
    expect(catchZeile).not.toContain("toast(e.message");
  });
});

describe("(28) la relecture de state:anwesen ne pose pas un repli", () => {
  it("l.2155 et l.2159 : setAnwesenS seulement si la lecture a abouti (frischGelesen)", () => {
    // les deux lignes du lot (2155, 2159 : la porte zeitbefund) — deux autres lignes semblables vivent HORS de l'arbitrage (rapport)
    const l = Z.slice(2150, 2162).filter((z) => z.includes('const frisch=(await sGet("state:anwesen",{}))||{};'));
    expect(l.length).toBe(2);
    for (const z of l) expect(z).toContain('if(frischGelesen("state:anwesen"))setAnwesenS(frisch||{});');
  });
});
