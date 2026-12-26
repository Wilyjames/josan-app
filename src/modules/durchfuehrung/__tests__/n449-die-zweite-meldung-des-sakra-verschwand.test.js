// ============================================================
//  n°449 (24.09.2026) — LA SECONDE MELDUNG DU SAKRA DISPARAISSAIT.
//
//  MESURE, campagne BE, ancre `mitarbeiter-sakra-team` (tour 6) : le Sakra
//  pose « 🔴 abwesend » sur son coéquipier, attend que la ligne le relise,
//  puis pose « 🟢 anwesend » et attend de même. Les deux Meldungen se lisent
//  à l'écran. Après un rechargement, la ligne relit « 🔴 » :
//      {"wer":"M02 Emre Kaya","knoepfe":[{"text":"🟢 anwesend","on":false},
//                                        {"text":"🔴 abwesend","on":true}]}
//  La seconde Meldung n'avait jamais existé ailleurs que sur l'écran de
//  celui qui l'avait posée.
//
//  LA CAUSE, et elle n'est pas dans la recette. `state:anwesen` s'écrivait
//  par `spiegelSchreiben` — c'est-à-dire par `sSet` NU, hors file — et en
//  OBJET ENTIER. La première écriture est encore en vol quand la seconde
//  part avec la MÊME version : le serveur la refuse (collision), `sSet`
//  lève, `spiegelSchreiben` pose un toast et rend `false`. Mais `anwesen`
//  est un état React : aucune invalidation de requête ne le rattrape, et le
//  bouton RESTE vert sur un serveur resté rouge. Un écran qui ment jusqu'au
//  prochain chargement est pire qu'un écran qui refuse.
//
//  CE QUE CE BANC TIENT :
//    ① le geste d'AVANT perd la seconde valeur — la preuve que le défaut
//       était réel, jouée contre un serveur qui refuse une fois ;
//    ② le geste d'APRÈS (file par clef + relecture + écriture par ENTRÉE)
//       la garde, et garde AUSSI ce que l'autre plume a posé entre-temps ;
//    ③ les trois plumes de l'application passent par la file, et l'ordre
//       « garde du motif AVANT l'écriture » (S05) n'a pas bougé.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const KEY = "state:anwesen";

// Un serveur versionné, en trois lignes : il refuse une écriture dont la
// version de base n'est plus la sienne. C'est tout ce que fait le vrai.
const SERVER = { wert: {}, version: 0, refus: 0 };
const kollision = () => { const e = new Error("Kollision: " + KEY); e.kollision = true; return e; };

const sGet = async () => JSON.parse(JSON.stringify(SERVER.wert));
/** `basis` est la version que l'écrivain croit à jour. */
const sSet = async (wert, basis) => {
  if (basis !== SERVER.version) { SERVER.refus += 1; throw kollision(); }
  SERVER.wert = JSON.parse(JSON.stringify(wert));
  SERVER.version += 1;
};

vi.mock("../../../lib/storage.js", async (orig) => await orig());
const { sSeriell, istKollision } = await import("../../../lib/storage.js");

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

beforeEach(() => { SERVER.wert = {}; SERVER.version = 0; SERVER.refus = 0; });

describe("① le geste d'AVANT : objet entier, hors file — la seconde valeur se perd", () => {
  it("deux Meldungen de suite : la seconde est refusée et rien ne la rattrape", async () => {
    // L'écran d'avant : il garde l'objet en mémoire et écrit le TOUT, avec la
    // version qu'il avait au chargement. Exactement `setAnwesen`.
    let ecran = {};
    let versionDeLEcran = SERVER.version;
    const alteSchreibweise = async (id, wert) => {
      ecran = { ...ecran, [id]: wert };          // optimiste : l'écran est vert tout de suite
      try { await sSet(ecran, versionDeLEcran); versionDeLEcran = SERVER.version; }
      catch (e) { if (!istKollision(e)) throw e; /* un toast, et rien d'autre */ }
    };
    // Les deux clics partent avant que le premier ait atterri : c'est le cas réel.
    await Promise.all([
      alteSchreibweise("s1", { st: "abwesend" }),
      alteSchreibweise("s1", { st: "anwesend" }),
    ]);
    expect(SERVER.refus, "le serveur a bien refusé une écriture").toBeGreaterThan(0);
    expect(ecran.s1, "l'écran, lui, affiche « anwesend »").toEqual({ st: "anwesend" });
    expect(SERVER.wert.s1, "…mais le serveur a gardé l'autre : c'est le défaut n°449")
      .toEqual({ st: "abwesend" });
  });
});

describe("② le geste d'APRÈS : file par clef, relecture, écriture par ENTRÉE", () => {
  /** La mutation telle que `mutiereAnwesen` la pose (App.jsx). */
  const mutiereAnwesen = (id, wert) => sSeriell(KEY, async () => {
    const frisch = await sGet();
    const neu = { ...frisch, [id]: wert };
    await sSet(neu, SERVER.version);
    return neu;
  });

  it("deux Meldungen de suite : les DEUX tiennent, la dernière gagne", async () => {
    await Promise.all([
      mutiereAnwesen("s1", { st: "abwesend" }),
      mutiereAnwesen("s1", { st: "anwesend" }),
    ]);
    expect(SERVER.wert.s1, "le serveur porte la seconde Meldung").toEqual({ st: "anwesend" });
  });

  it("l'écriture par ENTRÉE n'écrase pas ce qu'une autre plume vient de poser", async () => {
    // La Präsenz-Kontrolle de l'Einsatzleitung écrit la même clef au même
    // instant, sur un AUTRE homme : la file les sérialise, la relecture les
    // additionne. Avec l'objet entier, la dernière écrasait l'autre.
    await Promise.all([
      mutiereAnwesen("s1", { st: "anwesend" }),
      mutiereAnwesen("s2", { st: "abwesend", grund: "Krank (AU)" }),
      mutiereAnwesen("s3", { st: "vorort" }),
    ]);
    expect(SERVER.wert).toEqual({
      s1: { st: "anwesend" },
      s2: { st: "abwesend", grund: "Krank (AU)" },
      s3: { st: "vorort" },
    });
  });

  it("dix Meldungen d'affilée sur le même homme : la dernière est celle qu'on lit", async () => {
    const etats = Array.from({ length: 10 }, (_, i) => (i % 2 ? "anwesend" : "abwesend"));
    await Promise.all(etats.map((st, i) => mutiereAnwesen("s1", { st, i })));
    expect(SERVER.wert.s1.st).toBe(etats[etats.length - 1]);
    expect(Object.keys(SERVER.wert)).toEqual(["s1"]);
  });
});

describe("③ les trois plumes de l'application passent par la file", () => {
  const APP = quelle();
  const PKX = lire("src/modules/durchfuehrung/components/PraesenzKontrolle.jsx");
  const BOARD = lire("src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx");

  // ============================================================
  //  29.09.2026 · Z4 (clause 226) — CETTE ASSERTION A ÉTÉ RÉÉCRITE, ET
  //  RENFORCÉE. Elle épinglait la SIGNATURE (`useCallback((id,wert)=>{`) ;
  //  la plume a reçu un troisième argument — le contexte de la Meldung du
  //  Sakra (son équipe, son jour), sans lequel `sakraFehler` se tait et ne
  //  garde rien. Épingler une signature, c'est interdire de lui ajouter un
  //  argument : ce n'est pas ce que le n°449 protège.
  //
  //  CE QU'ELLE PROTÈGE VRAIMENT reste mot pour mot le même — la FILE, la
  //  relecture fraîche, l'écriture PAR ENTRÉE — et elle y ajoute ce que Z4
  //  a branché : la même plume passe désormais par les portes du Zeitbefund
  //  quand la case se laisse identifier, et retombe sur la file quand elle
  //  ne le peut pas, EN LE DISANT. Les deux chemins sont épinglés : retirer
  //  l'un rougit ici.
  // ============================================================
  it("`mutiereAnwesen` est une file sur `state:anwesen`, avec relecture et écriture par entrée", () => {
    expect(APP).toMatch(/const mutiereAnwesen=useCallback\(\(id,wert(,[a-zA-Z]+)?\)=>\{/);
    expect(APP).toContain('return sSeriell("state:anwesen",async()=>{');
    expect(APP).toContain('const frisch=(await sGet("state:anwesen",{}))||{};');
    expect(APP).toContain("const neu={...frisch,[k]:wert};");
    expect(APP).toContain('await sSet("state:anwesen",neu);');
  });

  it("…et elle passe par les portes du Zeitbefund quand la case s'identifie", () => {
    expect(APP, "l'ordre est préparé par le module PUR, jamais ici")
      .toContain("const auftrag=anwesenAuftrag({");
    expect(APP, "et joué par la porte que l'ordre a choisie")
      .toContain("return zeitbefundZuerstLegen(auftrag.befehl,auftrag.args,()=>zeitbefundRepository[auftrag.befehl](auftrag.args))");   // Z3 26.12 : gelegt, dann dieselbe Tür
    expect(APP, "le repli sur la file NOMME son motif — jamais un silence")
      .toContain('console.info("[zeitbefund] state:anwesen bleibt beim alten Schreiber —",auftrag.fehlt');
  });

  it("après dix reprises, l'écran redevient la vérité du serveur — plus de vert qui ment", () => {
    const bloc = APP.slice(APP.indexOf("const mutiereAnwesen=useCallback"),
      APP.indexOf("const mutiereAnwesen=useCallback") + 1500);
    expect(bloc).toMatch(/\.catch\(async\(e\)=>\{/);
    expect(bloc).toContain("setAnwesenS(frisch||{})");
    expect(bloc).toContain('toast(tt(schreibFehlerText(e)),"err")');
  });

  it("l'écran du Mitarbeiter : sa présence ET la Meldung du Sakra", () => {
    expect(APP).toContain("mutiereAnwesen(e.id,{st:s,ts:new Date().toISOString(),name})");
    expect(APP).toContain("mutiereAnwesen(k2.id,{st:s,ts:new Date().toISOString(),name,von:\"sakra\",");
    // l'ancienne plume ne sert plus aucune de ces deux lignes
    expect(APP).not.toContain("setAnwesen({...anwesen,[e.id]");
    expect(APP).not.toContain("setAnwesen({...anwesen,[k2.id]");
  });

  it("la Präsenz-Kontrolle écrit par la file, et le tableau de bord la lui donne", () => {
    expect(PKX).toContain("const anwesenSchreiben = (pk, wert) =>");
    expect(PKX).toContain("mutiereAnwesen(pk, wert)");
    expect(PKX).toContain("anwesenSchreiben(pk, {");
    expect(BOARD).toContain("mutiereAnwesen={mutiereAnwesen}");
    expect(APP).toContain("mutiereAnwesen={props.mutiereAnwesen}");
  });

  it("S05 tient toujours : la garde du motif est appelée AVANT l'écriture", () => {
    const iRegel = PKX.indexOf("praesenzGrundFehler(s, grund)");
    const iSchreiben = PKX.indexOf("anwesenSchreiben(pk, {");
    expect(iRegel).toBeGreaterThan(0);
    expect(iSchreiben).toBeGreaterThan(0);
    expect(iRegel).toBeLessThan(iSchreiben);
  });
});
