// ============================================================
//  C2-MA-OPTIONEN (compte 2, lot F15, 19.12) — concept 10.5 (l. 804) : « Verhinderung melden » et « Rückfrage stellen »
//  comme options directes de la carte MA, chacune par son geste réel (Anträge : q.onTab("antr") ; Team-Chat : q.onChat()).
//  ① clé AUS (absente, « aus », « AN », « true », vide, « ein ») : relais null ; carte terrain rendue à l'octet comme avant.
//  ② clé AN : deux options, mot + icône, chacune appelle le geste réel ; geste absent → désactivée avec la raison.
//  ③ vue empruntée (nurLesen) : rien.
//  ④ gardes : aucun motif d'absence affiché, pas de <select>, pas de px hors 1px, cibles ≥ 2.75rem, aucune écriture ;
//    hôte V2TerrainMa.jsx sans ligne ajoutée (2 lignes complétées), MaHeute.jsx et App.jsx : aucun commit du lot ne les touche (base calculée).
// ============================================================
import { VERBUNDEN_COMMITS_APP } from "../../../../../__tests__/smart-verbunden-1223/_komplementeVerbunden.js";
import { COMMITS_APP_1223, FUSIONEN_APP_1223, FUSIONEN_MAHEUTE_1223 } from "../../../../../__tests__/c2-parcours-1222/_commitsApp1223.js";
import { TEXTE_APP, TEXTE_COMMITS_APP } from "../../../../../__tests__/texte-1223/_komplemente.js";
import { PLANEN_KOMPLEMENTE_APP, PLANEN_COMMITS_APP } from "../../../../planenSmart/__tests__/_komplemente.js";
import { MA1_HEUTE_PAARE, MA1_REIHE_PAARE, MA_KNOEPFE_PAARE } from "../../../../ma-design/__tests__/_ma1-1223-zeilen.js";
import fs from "node:fs";
import path from "node:path";
import { execFile, execFileSync } from "node:child_process"; import { availableParallelism } from "node:os"; import { createHash } from "node:crypto";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_MA_OPTIONEN, maOptionenAn } from "../schalter.js"; import { automatikHeute } from "../../../../../__tests__/c4-abnahme3-1223/_komplemente.js";
import { maOptionen, maOptionenDazu, MaOptionenKarte, ANTRAG_TAB, MAO_CSS } from "../MaOptionen.jsx";
import { V2_ECRAN_TERRAIN } from "../../terrain/schalter.js";
import { v2TerrainHeld, V2TerrainMa } from "../../terrain/V2TerrainMa.jsx";
import { vorParcours, ohneP7Vorhandene, PARCOURS_KOMPLEMENTE } from "../../../../../__tests__/c2-parcours-1222/_komplemente.js"; import { ohneReiterEmoji, reiterKomplementListe, HAND_APP } from "../../../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)
import { LAGE_APP_WAHR } from "../../../../../__tests__/smart-lage-1223/_wahr.js"; import { LAGE_APP_PLATZ } from "../../../../../__tests__/smart-lage-1223/_platz.js"; import { LAGE_APP, LAGE_APP_LOT2, LAGE_APP_VOR_PLAN } from "../../../../../__tests__/smart-lage-1223/_komplemente.js"; import { STEUERUNG_APP } from "../../../../../__tests__/zwilling-steuerung-1223/_komplemente.js";   // Z2 (23.12, AUS) : un commit d'avant n'a pas ses paires

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const ZEIT = new Date("2026-12-16T06:00:00Z");

describe("concept 10.5 · ① clé AUS = app identique", () => {
  it("toute valeur ≠ « an » : clé éteinte, relais null", () => {
    for (const v of AUS_WERTE) {
      karte(v === undefined ? {} : { [V2_MA_OPTIONEN]: v });
      expect(maOptionenAn(), String(v)).toBe(false);
      expect(maOptionenDazu({ q: { onTab: () => {}, onChat: () => {} } }), String(v)).toBe(null);
    }
  });
  it("carte terrain AN, options AUS : rendu à l'octet comme le relais d'avant", () => {
    for (const v of AUS_WERTE) {
      karte({ [V2_ECRAN_TERRAIN]: "an", ...(v === undefined ? {} : { [V2_MA_OPTIONEN]: v }) });
      const el = h("p", null, "Kopf");
      const p = { q: { onTab: () => {}, onChat: () => {} }, name: "MA-T", zeit: ZEIT };
      expect(r(v2TerrainHeld(el, p))).toBe(r(h(Fragment, null, el, h(V2TerrainMa, p))));
    }
  });
  it("carte terrain AUS : l'hôte reçoit son élément, le MÊME objet, même avec les options AN", () => {
    karte({ [V2_MA_OPTIONEN]: "an" });
    const el = h("p", null, "Kopf");
    expect(v2TerrainHeld(el, { q: { onTab: () => {} } })).toBe(el);
  });
});

describe("concept 10.5 · ② clé AN : options directes par les gestes réels", () => {
  it("« Verhinderung melden » ouvre les Anträge (onTab(\"antr\")), « Rückfrage stellen » le Team-Chat (onChat())", () => {
    const q = { onTab: vi.fn(), onChat: vi.fn() };
    const [v, f] = maOptionen(q);
    expect([v.id, v.wort, f.id, f.wort]).toEqual(["verhinderung", "Verhinderung melden", "rueckfrage", "Rückfrage stellen"]);
    v.geste(); expect(q.onTab).toHaveBeenCalledTimes(1); expect(q.onTab).toHaveBeenCalledWith(ANTRAG_TAB); expect(ANTRAG_TAB).toBe("antr");
    f.geste(); expect(q.onChat).toHaveBeenCalledTimes(1); expect(q.onChat).toHaveBeenCalledWith();
    expect(q.onTab).toHaveBeenCalledTimes(1);
  });
  it("rendu AN sous la carte terrain : deux boutons, mot + icône, ancre v2.ma.optionen", () => {
    karte({ [V2_ECRAN_TERRAIN]: "an", [V2_MA_OPTIONEN]: "an" });
    const html = r(v2TerrainHeld(h("p", null, "Kopf"), { q: { onTab: () => {}, onChat: () => {} }, name: "MA-T", zeit: ZEIT }));
    expect(html).toContain('data-anker="v2.ma.optionen"');
    expect(html.match(/data-geste="v2mao-/g)).toHaveLength(2);
    expect(html).toContain("Verhinderung melden"); expect(html).toContain("Rückfrage stellen");
    expect(html.match(/<svg viewBox="0 0 20 20" aria-hidden="true">/g).length).toBeGreaterThanOrEqual(2);
    expect(html.indexOf("v2.terrain.ma")).toBeLessThan(html.indexOf("v2.ma.optionen"));   // sous la carte : zone du pouce
  });
  it("geste absent → bouton désactivé avec la raison ; rien n'est appelé", () => {
    const html = r(h(MaOptionenKarte, { optionen: maOptionen({}) }));
    expect(html.match(/disabled=""/g)).toHaveLength(2);
    expect(html).toContain('title="Gerade nicht möglich"');
    expect(maOptionen(null).every((o) => o.geste === null)).toBe(true);
  });
});

describe("concept 10.5 · ③ vue empruntée", () => {
  it("nurLesen (prop ou q) : rien", () => {
    karte({ [V2_MA_OPTIONEN]: "an" });
    expect(maOptionenDazu({ nurLesen: true, q: { onTab: () => {} } })).toBe(null);
    expect(maOptionenDazu({ q: { nurLesen: true, onTab: () => {} } })).toBe(null);
    karte({ [V2_ECRAN_TERRAIN]: "an", [V2_MA_OPTIONEN]: "an" });
    const el = h("p", null, "Kopf");
    expect(v2TerrainHeld(el, { nurLesen: true })).toBe(el);
  });
});

describe("concept 10.5 · ④ gardes", () => {
  const src = lies("src/modules/v2/ansicht/maoptionen/MaOptionen.jsx");
  it("aucun motif d'absence affiché (rendu AN)", () => {
    karte({ [V2_MA_OPTIONEN]: "an" });
    const html = r(maOptionenDazu({ q: { onTab: () => {}, onChat: () => {} } }));
    for (const w of ["krank", "Krank", "Urlaub", "Grund", "Arzt", "Kind", "privat"]) expect(html, w).not.toContain(w);
  });
  it("pas de <select>, pas de px hors 1px, cibles ≥ 2.75rem, « Std. » jamais « h »", () => {
    expect(src).not.toMatch(/<select/);
    expect(src.replace(/(^|[^0-9.])1px/g, "$1")).not.toMatch(/\d px|\dpx/);
    expect(MAO_CSS).toMatch(/\.v2mao-k\{[^}]*min-height:2\.75rem/);
  });
  it("aucune écriture ni envoi : ni supabase, ni fetch, ni storage, ni repository", () => {
    for (const w of ["supabase", "fetch(", "localStorage", "repository", "insert", "upsert", "rpc("]) expect(src, w).not.toContain(w);
  });
  it("hôte V2TerrainMa.jsx : même nombre de lignes, 2 lignes complétées ; MaHeute.jsx et App.jsx sans trace du lot", async () => {
    const p = "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
    // C2-CODIERT-GETESTET (I77) : la pose n a modifié l'hôte et les deux écrans d'avant par d'autres lots (MaEcht, quellen, pose n) — la
    // base figée 21031e1076 ne vaut plus. Preuve : nos deux compléments, une fois chacun ; l'hôte SANS eux n'a aucune trace du lot,
    // autant de lignes, deux lignes différentes seulement ; MaHeute.jsx et App.jsx ne nomment pas le lot.
    const b = lies(p);
    const NOS = [[' import { maOptionenDazu } from "../maoptionen/MaOptionen.jsx";   // C2-MA-OPTIONEN (19.12) : concept:v2_ma_optionen_1219 — AUS : null', ""],
      ["{maOptionenDazu(p)}</>;   // C2-MA-OPTIONEN : « Verhinderung melden » / « Rückfrage stellen » sous la carte (AUS : null)", "</>;"]];
    let a = b;
    for (const [x, y] of NOS) { expect(a.split(x).length - 1, x).toBe(1); a = a.replace(x, y); }
    expect(a).not.toMatch(/maOptionen|MaOptionen|v2_ma_optionen/);
    const al = a.split("\n"), bl = b.split("\n");
    expect(bl.length).toBe(al.length);
    // R3 (C3-BANCS-R1) : plus de nombre de lignes écrit (131) — il rougissait dès qu'un autre lot ajoutait une ligne à l'hôte. Le lot
    // n'ajoute aucune ligne : bl.length === al.length ci-dessus, l'hôte sans les deux blocs ayant le même nombre de lignes que l'hôte testé.
    const diff = bl.map((l, i) => (l === al[i] ? null : i)).filter((i) => i !== null);
    expect(diff).toHaveLength(2);
    expect(al[diff[0]]).toBe('import { V2T_CSS } from "./stil.js";');
    // Plus de sha figé (C3-BANCS-R1) : l'ancienne assertion « les 2 lignes complétées existaient à 21031e1076 » faisait double emploi
    // avec la preuve ci-dessus (l'hôte SANS les deux blocs du lot, chacun trouvé exactement 1 fois sinon échec, a 0 trace et autant
    // de lignes). Ici : les deux lignes complétées, une fois les blocs retirés, sont EXACTEMENT les lignes d'avant le lot — la
    // première (import du CSS) est testée plus haut, la seconde est le retour d'origine ; toute autre modification est rouge.
    expect(al[diff[1]]).toBe("  return <>{el}<V2TerrainMa {...p} /></>;");
    expect(al[diff[1]]).toMatch(/^ {2}return <>\{el\}<V2TerrainMa \{\.\.\.p\} \/><\/>;/);
    const EPINGLES = ["src/modules/ma-design/MaHeute.jsx", "src/legacy/App.jsx"];
    for (const q of EPINGLES) expect(lies(q), q).not.toMatch(/maOptionen|MaOptionen|v2_ma_optionen/);
    // BASE CALCULÉE (C3-BANCS-R1, D2 de K-REVUE-4) — aucun sha figé : MaHeute.jsx a changé après la pose n par d'autres lots
    // (dossier_audit, R-MA1, fusions de train) et l'ancienne égalité « à l'octet de 5b7489ad20 » était rouge pour une mauvaise raison.
    // Ce que le banc prouve (et ce qu'il ne prouve pas) :
    //  ① histoire complète exigée : clone superficiel → NON PROUVÉ ;
    //  ② aucune modification non commitée de ces fichiers : une ligne non commitée ne s'attribue pas → NON PROUVÉ ;
    //  ③ LOT = commits non-fusion qui touchent maoptionen/ : pour chacun, MaHeute.jsx et App.jsx sont inchangés (parent → commit) et l'hôte
    //    V2TerrainMa.jsx garde autant de lignes (ajoutées = retirées) ;
    //  ④ FENÊTRE M..HEAD, M = merge-base avec la référence NOMMÉE origin/reprise/pose-1218-n-essai (absente → NON PROUVÉ). Tout commit
    //    de la fenêtre qui touche ces fichiers est examiné, FUSIONS COMPRISES (git log -m, diff contre chaque parent) : un commit
    //    non-fusion y est inattribuable (NON PROUVÉ), sur la ligne principale ou apporté par le côté latéral d'une fusion ; une fusion qui
    //    touche aussi maoptionen/ dans le MÊME diff contre un parent PORTEUR du lot l'est aussi ; les autres fusions (celles de train,
    //    sans commit non-fusion sur ces fichiers) ne passent que par le contrôle ④bis ;
    //  ⑤ aucune trace du lot par son nom (plus haut).
    //  ④bis D4 : toute fusion de la fenêtre qui touche ces fichiers est comparée à la fusion AUTOMATIQUE de ses 2 parents
    //    (git merge-tree --write-tree) : conflit sur ces fichiers, écart, ou plus de 2 parents → NON PROUVÉ.
    // LIMITE écrite : le lot est déjà posé dans l'essai : ce qui s'y est passé AVANT M n'est couvert que par ③ et ⑤.
    // 24.12 : MÉMOIRE des réponses de git, pour cet essai seulement (rien sur le disque). Une même commande rend la même réponse, ou la même
    // erreur. `show` n'est pas gardé (des textes de plusieurs Mo). `vorab` remplit cette mémoire avec les MÊMES commandes, plusieurs à la
    // fois ; ce qui n'y est pas est demandé comme avant. La mesure ci-dessous ne change pas.
    const OPT = { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }, antworten = new Map();
    const git = (...a) => {
      const k = a.join("\0"); let x = antworten.get(k);
      if (!x) { try { x = { o: execFileSync("git", a, OPT).toString("utf8") }; } catch (e) { x = { e }; } if (a[0] !== "show") antworten.set(k, x); }
      if (x.e) throw x.e;
      return x.o;
    };
    const holen = (...a) => new Promise((fertig) => { execFile("git", a, { ...OPT, encoding: "buffer" }, (e, out) => {
      // seul un code de sortie de git est gardé (conflit de merge-tree, objet absent) ; toute autre panne sera redemandée
      if (!e) antworten.set(a.join("\0"), { o: out.toString("utf8") });
      else if (typeof e.code === "number") antworten.set(a.join("\0"), { e: Object.assign(e, { status: e.code, stdout: out }) });
      const x = antworten.get(a.join("\0")); fertig(!x ? "" : x.e ? String(x.e.stdout || "") : x.o);
    }); });
    // 23.12 : le parent d'un commit est l'enfant d'un autre. Le texte ramené à la base n'est calculé qu'une fois par révision, gardé par son sha256 ;
    // un texte que l'aide refuse lève à chaque demande, comme avant.
    const einmal = (f) => { const da = new Map(); return (rev) => { if (!da.has(rev)) { try { da.set(rev, { h: createHash("sha256").update(f(rev)).digest("hex") }); } catch (e) { da.set(rev, { e }); } }
      const x = da.get(rev); if (x.e) throw x.e; return x.h; }; };
    const LOT_DIR = "src/modules/v2/ansicht/maoptionen";
    if (git("rev-parse", "--is-shallow-repository").trim() !== "false") throw new Error("NON PROUVÉ : clone superficiel (histoire incomplète)");
    expect(git("diff", "--name-only", "HEAD", "--", ...EPINGLES, p).trim(), "MaHeute.jsx / App.jsx / hôte non commités : lignes inattribuables (NON PROUVÉ)").toBe("");
    const lot = git("log", "--no-merges", "--format=%H", "--", LOT_DIR, `:(exclude)${LOT_DIR}/__tests__`).split("\n").filter(Boolean);
    // P7-LOHN 23.12 : le CODE du lot, comme pour les fusions plus bas — un commit qui ne complète que ce banc n'est pas un commit du lot ;
    // s'il touche App.jsx, la règle ④ (fenêtre) le juge.
    if (lot.length === 0) throw new Error("NON PROUVÉ : aucun commit du lot trouvé dans l'histoire");
    for (const c of lot) {
      let eltern;
      try { eltern = git("rev-parse", `${c}^`).trim(); } catch { throw new Error(`NON PROUVÉ : le commit ${c} du lot n'a pas de parent lisible`); }
      expect(git("diff", "--name-only", eltern, c, "--", ...EPINGLES).trim(), `commit ${c} du lot : MaHeute.jsx / App.jsx inchangés`).toBe("");
      // R3 : le lot n'ajoute aucune LIGNE à l'hôte (il en complète 2 : autant d'ajoutées que de retirées), calculé commit par commit
      for (const z of git("diff", "--numstat", eltern, c, "--", p).split("\n").filter(Boolean)) { const [plus, minus] = z.split("\t"); expect(plus, `commit ${c} du lot : lignes ajoutées à l'hôte = lignes retirées`).toBe(minus); }
    }
    const REF = "origin/reprise/pose-1218-n-essai";
    let M;
    try { git("rev-parse", "--verify", "--quiet", `${REF}^{commit}`); M = git("merge-base", "HEAD", REF).trim(); } catch { throw new Error(`NON PROUVÉ : référence ${REF} (ou merge-base) introuvable`); }
    const fenster = [...new Set(git("log", "-m", "--format=%H", `${M}..HEAD`, "--", ...EPINGLES).split("\n").filter(Boolean))];
    // 22.12 (réunion de h94, C4-PLAN-SOFORT) : App.jsx SANS les compléments des listes fermées, mot pour mot — ceux des onglets, de « Übernehmen »
    // et du Lesejournal (ohneReiterEmoji), ceux des Wege (vorParcours), et la PREMIÈRE écriture de l'appel « Übernehmen » (93bdd43fbc9,
    // complétée par 432967d09ab : `wocheFertig` en plus). Un seul mot hors de ces listes → l'écart reste, ou l'aide lève : NON PROUVÉ.
    const HAND_ERST = HAND_APP.auf.replace("wocheFertig:props.wocheFertig,", "");
    // 23.12 (réunion « app entière ») : LISTE FERMÉE des écritures PROVISOIRES d'App.jsx, faites par un commit et défaites par le suivant du même
    // lot, mot pour mot [provisoire, avant]. Une révision en porte une fois ou aucune ; la tête n'en porte aucune (vérifié). Un mot de plus reste un écart.
    const ZWISCHEN = [
      ['<div key={vi} className="fns">→ {tt(v.text)}</div>', '<div key={vi} className="fns" style={{opacity:.85}}>→ {tt(v.text)}</div>'],   // Anträge f45b04402ab → 049bdae7342
      ['color:"var(--tx-muted)"}}> {tt("· noch keine Rechnung zu den', 'color:"#8894A2"}}> {tt("· noch keine Rechnung zu den'],   // CSS-BUERO ae1f0fa9d84 → e8082671003
      ['result?.delivery==="nicht_gesendet_testadresse"?tt("Konto angelegt, keine E-Mail gesendet (Test-Adresse)"):tt("Einladung gesendet"));   /* P6 23.12 */', 'tt("Einladung gesendet"));'],   // P6 0b99c101d6e → ed85b34fd10
      ['e&&["mail_versand","ms_versand","mail_unklar"].includes(e.grund)?"err":"warn"', '"warn"'],   // P6, les mêmes
      ['lnRecMitInhalt, lnSchichtBeendet } from', 'lnRecMitInhalt } from'],   // S5-LAGE 7827dea1bdf → e80f86c92b1 (l'import à part, dans LN_APP)
      ['onOpen={(n)=>oeffneZiel(sicheresZiel(n,{art:"dispo",drole,menu:allow}))}', 'onOpen={(n)=>oeffneZiel(sicheresZiel(n,{art:"dispo",drole}))}'],   // A5 lot 3 2c55740f8b4 → lot 6 71a14393ef4 (l'appel complet est dans A5_APP)
      ['if(!automatik||nurLesen||!week||!week.tag||best.laedt)return;', 'if(nurLesen||!week||!week.tag||best.laedt)return;if(!automatik)return;'],   // C4-ABNAHME-3 83d8378b484 → 3d8cdf88660 : la même garde, déplacée ; l'écriture finale est dans vorAutomatik
      ["medizinStand, sichereGruende } from", "medizinStand, nurSicher } from"],   // A1 → baafecc3901 (24.12) : le filtre de la porte posé une ligne plus tôt
      ["sperreVon={(pd,dd)=>{const u=tuer(personDerZelle(data.stammdaten,pd).ma,dd,pd.funktion,clean(pd.abgerechnet)||clean(pd.gemeldet),clean(pd.zweitfunktion));return u.erlaubt?null:sperrText(sichereGruende(u.gruende),tt,dateLabel)||null;}}", "sperreVon={(pd,dd)=>{const u=nurSicher(tuer(personDerZelle(data.stammdaten,pd).ma,dd,pd.funktion,clean(pd.abgerechnet)||clean(pd.gemeldet),clean(pd.zweitfunktion)));return u.erlaubt?null:sperrText(u.gruende,tt,dateLabel);}}"],
      ["const u=tuer(personDerZelle(data.stammdaten,pd).ma,dd,pd.funktion,\n                    clean(pd.abgerechnet)||clean(pd.gemeldet),clean(pd.zweitfunktion),nachtEnde(bi,d));\n                    return u.erlaubt?null:sperrText(sichereGruende(u.gruende),tt,dateLabel)||null;})(),", "const u=nurSicher(tuer(personDerZelle(data.stammdaten,pd).ma,dd,pd.funktion,\n                    clean(pd.abgerechnet)||clean(pd.gemeldet),clean(pd.zweitfunktion),nachtEnde(bi,d)));\n                    return u.erlaubt?null:sperrText(u.gruende,tt,dateLabel);})(),"],
      ["in(drole)||drole===\"chefin\")&&schalterAn(\"josan:wily_lernt_1224\")===true&&<div data-anker=\"wily-lernt.", "in(drole)||drole===\"chefin\")&&(()=>{try{return schalterAn(\"josan:wily_lernt_1224\")===true;}catch{return false;}})()&&<div data-anker=\"wily-lernt."],   // Z3 25.12, 8f3e3599c84 : la clé « wily_lernt » lue avec un filet, le reste est dans la liste fermée
    ];
    for (const [neu] of ZWISCHEN) expect(git("show", "HEAD:src/legacy/App.jsx").includes(neu), `écriture provisoire encore dans la tête : ${neu.slice(0, 60)}`).toBe(false);
    const ohneZwischen = (q) => ZWISCHEN.reduce((s, [neu, alt]) => { const x = s.split(neu); if (x.length > 2) throw new Error(`écriture provisoire trouvée ${x.length - 1} fois : ${neu.slice(0, 60)}`); return x.join(alt); }, q);
    // Une révision d'avant ne porte pas toutes les listes de PARCOURS_KOMPLEMENTE : celles de la Lage (440648f453c en a la première écriture), de la
    // Zwilling-Steuerung et de S6-PLANEN (23.12, clés éteintes) ne sont exigées que si elle les porte. Exactes, elles aussi.
    const ohneBekannt = einmal((rev) => { const A = "src/legacy/App.jsx", t = ohneP7Vorhandene(A, ohneZwischen(git("show", `${rev}:${A}`))).replace(HAND_ERST, () => HAND_APP.auf);   // P7-LOHN 23.12 : sa liste fermée, à part
      const p = PARCOURS_KOMPLEMENTE[A]; if (!t.includes(p[0][0])) return ohneReiterEmoji(t, A);
      const platz = [LAGE_APP_WAHR, LAGE_APP_PLATZ].flatMap((l) => (l.every(([neu]) => t.includes(neu)) ? l : []));
      const ohnePlatz = platz.reduce((x, [neu, alt]) => x.replace(neu, () => alt), t);
      const lage = t.includes(LAGE_APP[0][0]) ? (LAGE_APP.every(([neu]) => ohnePlatz.includes(neu)) ? LAGE_APP : LAGE_APP_VOR_PLAN) : t.includes(LAGE_APP_LOT2[0][0]) ? LAGE_APP_LOT2 : [];
      const liste = [...p.filter((x) => ![...LAGE_APP_WAHR, ...LAGE_APP_PLATZ].some((y) => y[0] === x[0]) && !LAGE_APP.some((y) => y[0] === x[0]) && !STEUERUNG_APP.includes(x) && ![...PLANEN_KOMPLEMENTE_APP, ...TEXTE_APP].some((y) => y[0] === x[0])), ...platz, ...lage,
        ...(t.includes(STEUERUNG_APP[0][0]) ? STEUERUNG_APP : []), ...(PLANEN_KOMPLEMENTE_APP.every(([neu]) => t.includes(neu)) ? PLANEN_KOMPLEMENTE_APP : []), ...(TEXTE_APP.every(([neu]) => t.includes(neu)) ? TEXTE_APP : [])];
      return ohneReiterEmoji(vorParcours(A, t, { p7: false, liste }), A); });
    // 22.12 (K8, planspiel:ville_terrain_1222, AUS : DeinStandKette ne lit pas `offen`) : LE complément de MaHeute.jsx, mot pour mot ; un autre mot → l'écart reste.
    const MA_OFFEN = [[" offen={{ liste, gelesen }} /> : null;", " /> : null;"],
      [" ; `offen` (planspiel:ville_terrain_1222) : la même liste que « Noch offen », lue seulement clé AN", ""]];
    // 24.12 (MA-TELEFON 8036fd18588, ma:platz_1223, AUS : place de l'information en bas) : ses morceaux de MaHeute.jsx, mot pour mot, défaits les premiers.
    // 24.12 (ordre du Chef : l'assistant s'appelle Wily, c9571579777) : ses deux mots de MaHeute.jsx, défaits avant les autres.
    const MA_WILY = [['tt("Frag Wily")', 'tt("Frag Josan")'], ['tt("Wily denkt mit:")', 'tt("Josan denkt mit:")']];
    const MA_PLATZ = [['import { maPlatzAn } from "../../lib/maPlatz1223.js"; ', ""],
      ["  const breit = useBreit(), platz = !breit && maPlatzAn(), [standUnten, setStandUnten] = useState(null);   // ma:platz_1223 : l'information en bas\n", "  const breit = useBreit();\n"],
      [" platz={platz} unten={standUnten} /> : null;", " /> : null;"], ["bestaetigung: MA_BESTAETIGUNG, platz });", "bestaetigung: MA_BESTAETIGUNG });"],
      ["  const leiseKern = ((onAbweichung || q)", "  const leise = ((onAbweichung || q)"],
      ['</div> : null, leise = platz ? <><div ref={setStandUnten} data-anker="heute.stand-unten" />{leiseKern}</> : leiseKern;', "</div> : null;"]];
    const maOhne = einmal((rev) => [...MA_KNOEPFE_PAARE, ...MA_WILY, ...MA1_REIHE_PAARE, ...MA_PLATZ, ...MA1_HEUTE_PAARE /* MA-1 23.12, mot pour mot */, ...MA_OFFEN].reduce((t, [neu, alt]) => { const x = t.split(neu); return x.length === 2 ? x.join(alt) : t; }, git("show", `${rev}:src/modules/ma-design/MaHeute.jsx`)));
    // 23.12 (gardes Z2) : ALLER-RETOUR. Un lot a touché App.jsx, puis l'a rendu tel quel : App.jsx et MaHeute.jsx sont, après le second commit, ceux d'avant
    // le premier, à l'octet (prouvé ici, à chaque passage). Paires nommées une par une ; un reste d'un seul caractère → NON PROUVÉ, comme avant.
    const HIN_UND_ZURUECK = [
      ["f45b04402ab96ae92ec2ff3a3e7f76b891b43b1b", "049bdae73422511b477389a64d20c867bcfdfaf8"],   // Anträge : une transparence ôtée, puis rendue ; la correction vit dans la feuille du téléphone
      ["0b99c101d6e43f2dfd81b06b351d7f144a9622d8", "ed85b34fd106a3fab29f0505e07fd4615a4f902b"],   // P6-MAIL-KONTO lot 1
      ["ae1f0fa9d848c36df6955f3947e95b8f52a40ad7", "e808267100377397b16e365b28b08f51be42f434"],   // CSS-BUERO lots 1 et 2
    ];
    for (const [hin, zurueck] of HIN_UND_ZURUECK) expect(git("diff", "--name-only", `${hin}^`, zurueck, "--", ...EPINGLES).trim(), `aller-retour ${hin} … ${zurueck}`).toBe("");
    const offen = [...fenster], vorab = async () => { for (let c = offen.pop(); c; c = offen.pop()) {
      const eltern = (await holen("rev-list", "--parents", "-n", "1", c)).trim().split(" ").slice(1);
      if (eltern.length !== 2) continue;
      for (const par of eltern) if ((await holen("diff", "--name-only", par, c, "--", ...EPINGLES)).trim()) {
        await holen("cat-file", "-e", `${par}:${LOT_DIR}/MaOptionen.jsx`); await holen("diff", "--name-only", par, c, "--", LOT_DIR, `:(exclude)${LOT_DIR}/__tests__`); }
      const baum = (await holen("merge-tree", "--write-tree", "--name-only", eltern[0], eltern[1])).split("\n")[0].trim();
      if (baum) await holen("diff", "--name-only", baum, c, "--", ...EPINGLES);
    } };
    await Promise.all(Array.from({ length: availableParallelism() }, vorab));
    for (const c of fenster) {
      const eltern = git("rev-list", "--parents", "-n", "1", c).trim().split(" ").slice(1);
      // règle STRICTE (D5) : tout commit non-fusion de la fenêtre qui touche ces fichiers, sur la ligne principale OU apporté par le côté
      // latéral d'une fusion, est inattribuable (autre lot ? lot ? ligne sans nom ?) → NON PROUVÉ. Voulu : une fusion honnête qui apporte
      // MaHeute.jsx / App.jsx par un commit latéral est donc NON PROUVÉ aussi.
      // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12) : SEULE exemption nommée — un commit dont l'écart sur App.jsx n'est que
      // les compléments de la liste fermée (c2-reiter-emoji-1222/_komplemente.js ; sinon l'aide lève) et qui laisse MaHeute.jsx intact.
      const nurReiter = (x) => { try { const A = "src/legacy/App.jsx"; return maOhne(c) === maOhne(x[0])
        && (git("rev-parse", `${c}:${A}`) === git("rev-parse", `${x[0]}:${A}`) /* MA-1 24.12 : App.jsx identique à l'octet, rien à attribuer (2a87aac4644) */ || ohneBekannt(c) === ohneBekannt(x[0])); } catch { return false; } };
      if (eltern.length === 1 && PLANEN_COMMITS_APP.includes(c) && maOhne(c) === maOhne(eltern[0])) continue;   // S6-PLANEN 23.12 : commits nommés un par un, MaHeute.jsx intact ; l'état final d'App.jsx est prouvé à l'octet par la liste fermée
      if (eltern.length === 1 && TEXTE_COMMITS_APP.includes(c) && maOhne(c) === maOhne(eltern[0])) continue;   // S2 · Texte 23.12 : même règle
      if (eltern.length === 1 && VERBUNDEN_COMMITS_APP.includes(c) && maOhne(c) === maOhne(eltern[0])) continue;   // S4-VERBUNDEN 23.12 : même règle
      if (eltern.length === 1 && COMMITS_APP_1223.includes(c) && maOhne(c) === maOhne(eltern[0])) continue;   // réunion du 23.12 : même règle
      if (eltern.length === 1 && nurReiter(eltern)) continue;   // après les listes nommées : la mesure la plus longue
      if (eltern.length === 1 && HIN_UND_ZURUECK.some((x) => x.includes(c))) continue;
      if (eltern.length === 1) throw new Error(`NON PROUVÉ : le commit ${c} (hors fusion, hors lot) touche MaHeute.jsx / App.jsx : ligne inattribuable`);
      if (eltern.length > 2) throw new Error(`NON PROUVÉ : la fusion ${c} a ${eltern.length} parents (pas de cas attendu)`);
      for (const par of eltern) {
        const dateien = git("diff", "--name-only", par, c, "--", ...EPINGLES).trim();
        if (dateien === "") continue;
        // un parent SANS le lot (ex. la prod fusionnée au train) donne un diff qui contient tout le lot : il ne dit rien
        try { git("cat-file", "-e", `${par}:${LOT_DIR}/MaOptionen.jsx`); } catch { continue; }
        // 22.12 (h93, fusion 7a7af36d749) : le CODE du lot. Ce banc-ci (son dossier __tests__) a été complété par C2-CSS-RESSOURCEN P6b pour
        // connaître les compléments d'App.jsx : un banc n'écrit aucune ligne dans App.jsx ; tout fichier livré du lot reste jugé.
        expect(git("diff", "--name-only", par, c, "--", LOT_DIR, `:(exclude)${LOT_DIR}/__tests__`).trim(), `NON PROUVÉ : la fusion ${c} (parent ${par}) touche ${dateien.replace(/\n/g, ", ")} ET le lot dans le même diff`).toBe("");
      }
      // D4 (K-REVUE-4) : une fusion qui touche ces fichiers doit être la fusion AUTOMATIQUE de ses deux parents, sans une ligne écrite
      // dedans : git merge-tree --write-tree p1 p2 ; un conflit sur ces fichiers (résolution à la main) ou un écart → NON PROUVÉ.
      if (eltern.length === 2) {
        let ausgabe = "", konflikt = false;
        try { ausgabe = git("merge-tree", "--write-tree", "--name-only", eltern[0], eltern[1]); } catch (e) { if (e.status !== 1 || !e.stdout) throw new Error(`NON PROUVÉ : merge-tree de la fusion ${c} n'a pas répondu (${e.status})`); ausgabe = e.stdout.toString("utf8"); konflikt = true; }
        const zeilen = ausgabe.split("\n"), baum = zeilen[0].trim();
        const konfl = zeilen.slice(1).filter((z) => EPINGLES.includes(z.trim()));
        // un conflit résolu à la main n'est attribuable que si App.jsx, sans les compléments connus, est le MÊME texte que chez les DEUX parents
        const maWieAutomatisch = () => git("diff", "--name-only", baum, c, "--", ...EPINGLES).trim().split("\n").filter((z) => z && z !== "src/legacy/App.jsx").length === 0;
        const nurBekannte = () => { try { return konfl.every((z) => z.trim() === "src/legacy/App.jsx") && eltern.every((e) => ohneBekannt(e) === ohneBekannt(c)); } catch { return false; } };
        if (konfl.length && nurBekannte()) continue;
        if (konfl.length && FUSIONEN_APP_1223.includes(c) && konfl.every((z) => z.trim() === "src/legacy/App.jsx") && maWieAutomatisch()) continue;   // nommée ; MaHeute.jsx : la fusion automatique, à l'octet
        if (konfl.length && FUSIONEN_MAHEUTE_1223.includes(c) && !/maoptionen/i.test(git("show", `${c}:src/modules/ma-design/MaHeute.jsx`))) continue;   // nommée : le lot n'y a aucune trace
        if (konfl.length) throw new Error(`NON PROUVÉ : la fusion ${c} est en CONFLIT sur ${konfl.join(", ")} : résolution à la main, inattribuable`);
        // nommée : la fusion a retiré à la main une ligne que ses deux parents écrivaient chacun ; App.jsx seul, MaHeute.jsx intact
        if (FUSIONEN_APP_1223.includes(c) && git("diff", "--name-only", baum, c, "--", ...EPINGLES).trim() === "src/legacy/App.jsx") continue;
        if (FUSIONEN_MAHEUTE_1223.includes(c) && git("diff", "--name-only", baum, c, "--", ...EPINGLES).trim() === "src/modules/ma-design/MaHeute.jsx" && !/maoptionen/i.test(git("show", `${c}:src/modules/ma-design/MaHeute.jsx`))) continue;   // Z3 24.12 : le lot écrit ses deux lignes dans la fusion ; nommée, sans trace des Optionen
        expect(/^[0-9a-f]{40,64}$/.test(baum), `arbre de fusion automatique de ${c} (${konflikt ? "conflit ailleurs" : "sans conflit"})`).toBe(true);
        expect(git("diff", "--name-only", baum, c, "--", ...EPINGLES).trim(), `NON PROUVÉ : la fusion ${c} écrit des lignes dans MaHeute.jsx / App.jsx qui ne viennent pas de ses parents`).toBe("");
      }
    }
  }, 900000);   // 22.12 : 125 commits dans la fenêtre depuis la réunion de h94 (3 à 6 appels git chacun, 19 s seul) ; le délai, pas la mesure
});
