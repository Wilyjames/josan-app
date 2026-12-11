// ============================================================
//  M3 · 08.12.2026 — correctifs de la lecture complète d'App.jsx, tranche 16900-22520
//  (rapport AUDIT-COMPLET-1208/app-16900-22520.md). Clé read_from["app:fix_tranche4_1208"]
//  (AUS par défaut ; fiche docs/schalter/app-fix-tranche4-1208.md).
//
//  BANC DE SOURCE : chaque geste corrigé est LU dans App.jsx (acorn, aucune copie à la main) et
//  exécuté avec des doublures, clé AUS puis AN. AUS = le geste d'hier (mêmes appels, même ordre) ;
//  AN = le correctif. Aucun montant n'est calculé ni changé (facturation : affichage et saisie).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { Parser } from "acorn";
import jsx from "acorn-jsx";
import { clean } from "../../lib/format.js";
import { isoDay } from "../../lib/dates.js";

const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
const P = Parser.extend(jsx());
/** L'expression qui commence à `vor` + décalage (après le marqueur), telle qu'écrite dans App.jsx. */
function ausdruck(marker, nach = marker.length) {
  const i = APP.indexOf(marker);
  expect(i, "introuvable : " + marker).toBeGreaterThan(16900);
  expect(APP.indexOf(marker, i + 1), "marqueur non unique : " + marker).toBe(-1);
  const n = P.parseExpressionAt(APP, i + nach, { ecmaVersion: "latest", sourceType: "module" });
  return APP.slice(n.start, n.end);
}
const bau = (params, src) => (...args) => new Function(...params, `return (${src});`)(...args);
const tt = (s) => s;
const FIX = { aus: () => false, an: () => true };

describe("clé et aide", () => {
  it("FIX4 lit read_from[\"app:fix_tranche4_1208\"] et rien d'autre", () => {
    expect(APP).toContain('const FIX4=()=>{try{return schalterAn("app:fix_tranche4_1208");}catch{return false;}};');
    expect(APP.match(/FIX4\(\)/g).length).toBeGreaterThan(20);
  });
});

describe("n°1 (BLOQUANT) · Rechnungs-Nr. (Kasten) : le champ suit la Nr. réelle", () => {
  it("AUS : pas de clé React (comme hier) ; AN : la clé change avec la Nr. → le champ se remonte sur la valeur reçue", () => {
    const k = ausdruck('<input key={FIX4()?"kn:"+kastenNr:undefined} className="inp cell" style={{width:130}} defaultValue={kastenNr}', '<input key={'.length);
    const f = bau(["FIX4", "kastenNr"], k);
    expect(f(FIX.aus, "26001")).toBeUndefined();
    expect(f(FIX.an, "")).toBe("kn:");
    expect(f(FIX.an, "26001")).toBe("kn:26001");   // « Vorschlag übernehmen » : nouvelle clé → defaultValue = 26001, le blur ne retire plus rien
  });
});

describe("n°3 · setKasten respecte la semaine abgerechnet", () => {
  const src = ausdruck("const setKasten=(r,nr)=>{", "const setKasten=".length);
  const lauf = (fix, abgerechnet) => {
    const spur = { upd: 0, toast: [], audit: 0, re: 0 };
    const data = { weeks: [{ tag: "KW49", blocks: [{ rechnr: "" }] }] };
    const f = bau(["FIX4", "data", "updateWeek", "abschluss", "toast", "tt", "clean", "stornoNr", "reSync", "reQuellen", "auditZuordnung"], src)(
      fix, data, (wi, fn) => { spur.upd++; fn(data.weeks[wi]); }, abgerechnet ? { KW49: { abgerechnet: true } } : {},
      (t, a) => spur.toast.push([t, a]), tt, clean, () => null, () => { spur.re++; }, () => [], () => { spur.audit++; });
    spur.ok = f({ wi: 0, bi: 0, wtag: "KW49", title: "Bf Muster" }, "26001");
    spur.nr = data.weeks[0].blocks[0].rechnr;
    return spur;
  };
  it("AUS : la Nr. est posée comme hier, même sur une semaine close", () => {
    const s = lauf(FIX.aus, true);
    expect(s).toMatchObject({ ok: true, upd: 1, nr: "26001", re: 1, audit: 1, toast: [] });
  });
  it("AN : semaine close → refus, rien d'écrit, un toast ; semaine ouverte → comme hier", () => {
    const s = lauf(FIX.an, true);
    expect(s).toMatchObject({ ok: false, upd: 0, nr: "", re: 0, audit: 0 });
    expect(s.toast[0][1]).toBe("err");
    expect(lauf(FIX.an, false)).toMatchObject({ ok: true, upd: 1, nr: "26001", re: 1, audit: 1 });
  });
});

describe("n°14 · computeFuel : un échec ne perd plus les semaines déjà calculées", () => {
  const src = ausdruck("const computeFuel=async()=>{", "const computeFuel=".length);
  const lauf = async (fix) => {
    const spur = { gesetzt: null, toast: [], busy: [] };
    const f = bau(["FIX4", "busyFuel", "setFuelwk", "darfSchreiben", "drole", "sd", "toast", "tt", "setBusyFuel", "fuelwk", "fuelMissing", "calcFuelWeek", "data", "console"], src)(
      fix, false, (v) => { spur.gesetzt = v; }, () => true, "kraftstoff", {}, (t, a) => spur.toast.push([t, a]), tt, (b) => spur.busy.push(b), {},
      [{ tag: "KW48" }, { tag: "KW49" }], async (_d, _s, tag) => { if (tag === "KW49") throw new Error("Netz"); return { liter: 1 }; }, {}, { warn: () => {} });
    try { await f(); spur.ok = true; } catch (e) { spur.fehler = e.message; }
    return spur;
  };
  it("AUS : le rejet d'hier (rien d'enregistré, verrou relâché)", async () => {
    const s = await lauf(FIX.aus);
    expect(s).toMatchObject({ fehler: "Netz", gesetzt: null, toast: [], busy: [true, false] });
  });
  it("AN : KW48 enregistrée, un toast d'erreur, aucune promesse rejetée", async () => {
    const s = await lauf(FIX.an);
    expect(s.ok).toBe(true);
    expect(s.gesetzt).toEqual({ KW48: { liter: 1 } });
    expect(s.toast[0][1]).toBe("err");
    expect(s.busy).toEqual([true, false]);
  });
});

describe("n°10 / n°38 · une suppression demande d'abord", () => {
  const knopf = (marker, nach = marker.length) => ausdruck(marker, nach);
  it("n°10 facture manuelle : AUS sans question ; AN « non » → rien ; AN « oui » → comme hier", async () => {
    const src = knopf('<button className="edp-del" style={{fontSize:"var(--fs-sm)"}} onClick={');
    const lauf = async (fix, ja) => {
      const spur = { fragen: 0, fin: null, re: 0, weg: 0 };
      const F = { rechnungen: [{ id: "x1", nr: "R1", betrag: 100 }, { id: "x2", nr: "R2", betrag: 50 }] };
      await bau(["FIX4", "frage", "tt", "euro", "m", "F", "setFin", "reSync", "reQuellen", "r", "kastenNr", "auditManuellWeg"], src)(
        fix, async () => { spur.fragen++; return ja; }, tt, (x) => x + " €", F.rechnungen[0], F, (v) => { spur.fin = v; }, () => { spur.re++; }, () => [], {}, "", () => { spur.weg++; })();
      return spur;
    };
    expect(await lauf(FIX.aus, false)).toMatchObject({ fragen: 0, re: 1, weg: 1 });
    expect((await lauf(FIX.aus, false)).fin.rechnungen.map((x) => x.id)).toEqual(["x2"]);
    expect(await lauf(FIX.an, false)).toMatchObject({ fragen: 1, fin: null, re: 0, weg: 0 });
    expect(await lauf(FIX.an, true)).toMatchObject({ fragen: 1, re: 1, weg: 1 });
  });
  it("n°38 Pauschale : AUS sans question ; AN « non » → rien", async () => {
    const src = knopf('<button className="edp-del" onClick={async()=>{if(FIX4()&&!(await frage({titel:tt("Pauschale entfernen?")', '<button className="edp-del" onClick={'.length);
    const lauf = async (fix, ja) => {
      const spur = { fragen: 0, fin: null };
      const F = { kostenmodell: [{ id: "k1", kat: "PSA", betrag: 35 }] };
      await bau(["FIX4", "frage", "tt", "euro", "km", "F", "setFin"], src)(fix, async () => { spur.fragen++; return ja; }, tt, String, F.kostenmodell[0], F, (v) => { spur.fin = v; })();
      return spur;
    };
    expect(await lauf(FIX.aus, false)).toMatchObject({ fragen: 0, fin: { kostenmodell: [] } });
    expect(await lauf(FIX.an, false)).toMatchObject({ fragen: 1, fin: null });
  });
});

describe("n°11 · « Deaktivieren » demande d'abord ; « Aktivieren » non", () => {
  const src = ausdruck("const toggleActive=async(p)=>{", "const toggleActive=".length);
  const lauf = async (fix, ja, aktiv) => {
    const spur = { fragen: 0, admin: [] };
    await bau(["FIX4", "frage", "tt", "setBusyK", "callAdmin", "toast", "meldeZugangEntzug", "dispoName", "verlaufAkteur", "loadKonten"], src)(
      fix, async () => { spur.fragen++; return ja; }, tt, () => {}, async (b) => { spur.admin.push(b.action + ":" + b.aktiv); }, () => {}, () => {}, () => "", () => null, async () => {})({ id: "p1", email: "zugang@muster.test", aktiv });
    return spur;
  };
  it("AUS : coupe sans question, comme hier", async () => expect(await lauf(FIX.aus, false, true)).toMatchObject({ fragen: 0, admin: ["setActive:false"] }));
  it("AN : « non » → aucun appel ; « oui » → la coupure ; réactiver → sans question", async () => {
    expect(await lauf(FIX.an, false, true)).toMatchObject({ fragen: 1, admin: [] });
    expect(await lauf(FIX.an, true, true)).toMatchObject({ fragen: 1, admin: ["setActive:false"] });
    expect(await lauf(FIX.an, false, false)).toMatchObject({ fragen: 0, admin: ["setActive:true"] });
  });
});

describe("n°12 · FirstLogin annonce le verdict, pas un succès d'office", () => {
  const src = ausdruck("  const save=()=>{\n    const zusage=patch(", "  const save=".length);
  const lauf = async (fix, verdict) => {
    const toasts = [];
    const r = bau(["FIX4", "patch", "clean", "normTel", "nfName", "nfTel", "gb", "toast", "tt", "rueckmeldung", "WARTET_TEXT", "console"], src)(
      fix, () => Promise.resolve(verdict), clean, String, "Notfall Muster", "0171", "", (t, a) => toasts.push([t, a]), tt,
      async (z) => ((await z) === false ? { ok: false } : { ok: true, wartet: false }), "wartet", { warn: () => {} })();
    await r;
    return toasts;
  };
  it("AUS : « Willkommen » même sur un refus (comme hier)", async () => expect((await lauf(FIX.aus, false)).length).toBe(1));
  it("AN : refus → pas de « Willkommen » ; accepté → « Willkommen »", async () => {
    expect(await lauf(FIX.an, false)).toEqual([]);
    expect((await lauf(FIX.an, true))[0][0]).toMatch(/Willkommen an Bord/);
  });
});

describe("n°15 · Geburtstag : le jour de Berlin, pas le jour UTC", () => {
  it("23:30Z le 08.12 = 00:30 le 09.12 à Berlin : AN suit le jour local (isoDay), AUS le jour UTC", () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-08T23:30:00Z"));
    try {
      const src = ausdruck("(pGeb&&String(pGeb)>(FIX4()?isoDay(new Date()):new Date().toISOString().slice(0,10)))", 0);
      const f = (fix) => !!bau(["FIX4", "pGeb", "isoDay"], src)(fix, isoDay(new Date()), isoDay);
      expect(f(FIX.an)).toBe(false);   // le jour même n'est jamais « dans le futur »
      expect(f(FIX.aus)).toBe(isoDay(new Date()) > "2026-12-08");   // hier : vrai sous Berlin (le défaut), faux sous UTC
    } finally { vi.useRealTimers(); }
  });
});

describe("n°16 / n°17 / n°18 · textes", () => {
  it("n°17 : l'année comparée suit selM (AN), « 2025 » figé (AUS)", () => {
    const src = ausdruck("sub={vorjahr?`Vorjahresvergleich", "sub={".length);
    const f = (fix, selM, vorjahr) => bau(["FIX4", "selM", "vorjahr"], src)(fix, selM, vorjahr);
    expect(f(FIX.aus, "2027-03", { ein: 1 })).toBe("Vorjahresvergleich aus dem Register (Blatt 2025).");
    expect(f(FIX.aus, "2027-03", null)).toBe("Vorjahresdaten erscheinen automatisch, wenn das Register 2025-Rechnungen enthält.");
    expect(f(FIX.an, "2027-03", { ein: 1 })).toBe("Vorjahresvergleich aus dem Register (Blatt 2026).");
  });
  it("n°18 : WOCHENBERICHT en mode Woche (AN), MONATSBERICHT toujours (AUS)", () => {
    const src = ausdruck('<Sec n="📄" t={', '<Sec n="📄" t={'.length);
    const f = (fix, mode) => bau(["FIX4", "mode", "label", "monthLabel", "selM"], src)(fix, mode, "Woche KW49", () => "Dezember 2026", "2026-12");
    expect(f(FIX.aus, "woche")).toBe("MONATSBERICHT DEZEMBER 2026");
    expect(f(FIX.an, "woche")).toBe("WOCHENBERICHT WOCHE KW49");
    expect(f(FIX.an, "monat")).toBe("MONATSBERICHT DEZEMBER 2026");
  });
  it("n°16 : « Stammdaten » sous AN, « Daten » sous AUS", () => {
    expect(APP).toContain('tt(FIX4()?"Noch kein Rechnungsausgang geladen — Tab „Stammdaten“');
    expect(APP).toContain('(Marge-Ziel im Tab ${FIX4()?"Stammdaten":"Daten"})');
  });
});

describe("n°7 · MaAntraege : la lecture des LN-Anfragen tombée se dit", () => {
  it("le Lesefehler-Stand de state:lnanfragen (sGet retombe sur [] sans lever) et le rejet, derrière la clé", () => {
    expect(APP).toContain('const lfLn=useLeseFehlerFix4(FIX4()?"state:lnanfragen":null);const lnAnfrFehler=lnAnfrFehler0||!!lfLn;');
    expect(APP).toContain('{FIX4()&&lnAnfrFehler&&!lnAnfragen.length&&<LeseFehlerHinweis fehler className="hint"');
    expect(APP).toContain(".catch(e=>{if(!ab&&FIX4()){");
  });
});

describe("n°25 · un Verlauf non écrit se dit (AN), silence d'hier (AUS)", () => {
  const corps = (name) => { const i = APP.indexOf("\nfunction " + name + "("); const j = APP.indexOf("\n}\n", i); return APP.slice(i + 1, j + 2); };
  const lauf = async (fix) => {
    const toasts = [];
    const { planHinweiseMelden } = new Function("tt", "logEreignis", "FIX4", "console", `${corps("planHinweisSatz")}\n${corps("planHinweiseMelden")}\nreturn { planHinweiseMelden };`)(
      tt, () => Promise.reject(new Error("Netz")), fix, { warn: () => {} });
    planHinweiseMelden(["kv_kopie_misslungen"], "KW49", (t, a) => toasts.push([t, a]));
    await new Promise((r) => setTimeout(r, 0));
    return toasts.map((t) => t[0]);
  };
  it("AUS : un seul toast (celui d'hier)", async () => expect((await lauf(FIX.aus)).length).toBe(1));
  it("AN : + « Verlauf konnte nicht geschrieben werden. »", async () => expect(await lauf(FIX.an)).toContain("Verlauf konnte nicht geschrieben werden."));
  it("hors App (FIX4 absent) : le catch ne lève pas", async () => {
    const { planHinweiseMelden } = new Function("tt", "logEreignis", `${corps("planHinweisSatz")}\n${corps("planHinweiseMelden")}\nreturn { planHinweiseMelden };`)(tt, () => Promise.reject(new Error("Netz")));
    const unbehandelt = vi.fn(); process.on("unhandledRejection", unbehandelt);
    planHinweiseMelden(["x"], "KW49", () => {});
    await new Promise((r) => setTimeout(r, 10));
    process.off("unhandledRejection", unbehandelt);
    expect(unbehandelt).not.toHaveBeenCalled();
  });
});

describe("n°30 / n°41 / n°43 / n°44 / n°39 / n°40 · gestes", () => {
  it("n°30 : sur !tor.ok le modal reste ouvert sous AN", () => {
    // ma-audit-fix-1208 G1 : le refus rend en plus {ok:false,fehler} à la feuille (qui le dit) — la porte n°30 est intacte :
    // AN, le modal reste ouvert ; AUS, il se ferme comme hier.
    expect(APP).toContain('if(!tor.ok){toast(tt("Nicht gespeichert"),"err");if(!FIX4())setModal(null);return{ok:false,fehler:tt("Nicht gespeichert")};}');
  });
  it("n°41 : AN écrit par fonction (un message arrivé entre-temps reste) ; AUS = le tableau d'hier", () => {
    const src = ausdruck("setMsgs(FIX4()?", "setMsgs(".length);
    const neuM = { id: "n" };
    const aus = bau(["FIX4", "msgs", "neuM"], src)(FIX.aus, [{ id: "a" }], neuM);
    expect(aus).toEqual([{ id: "a" }, neuM]);
    const an = bau(["FIX4", "msgs", "neuM"], src)(FIX.an, [{ id: "a" }], neuM);
    expect(an([{ id: "a" }, { id: "b" }])).toEqual([{ id: "a" }, { id: "b" }, neuM]);
  });
  it("n°39 : la proposition compare l'A-Nr. nettoyée sous AN", () => {
    const src = ausdruck("anrArr.includes(FIX4()?clean(x.anr):x.anr)", 0);
    const f = (fix) => bau(["FIX4", "anrArr", "clean", "x"], src)(fix, ["A1"], clean, { anr: " A1 " });
    expect(f(FIX.aus)).toBe(false);
    expect(f(FIX.an)).toBe(true);
  });
  it("n°43 / n°44 / n°40 : présents et derrière la clé", () => {
    expect(APP).toContain("}catch(err){if(!FIX4())throw err;sendetRef.current=false;setBusy(false);return setFehler(");
    expect(APP).toContain('if(FIX4()&&!setDispoProfiles&&!kGleich){toast&&toast(tt("Nicht gespeichert — bitte erneut versuchen."),"err");return;}');
    expect(APP).toContain("[FIX4()?fin:F,pe,mode,sd]");
  });
});
