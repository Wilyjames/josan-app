// ============================================================
//  PLANSPIEL-FASSUNG 1223 — la décision du passage « /planspiel-fassung-laden » (modules/planspielFassung/laden.js).
//   ① le code : « ?code= » ou « ?fassung= », lettres, chiffres, point, tiret, 4 à 64 signes ; tout le reste : rien ;
//   ② sans code : rien n'est demandé (ni session, ni table) ;
//   ③ sans session : rien n'est lu, retour à « / » ;
//   ④ lecture : la table planspiel_fassung, les colonnes teil et inhalt, CE code ; rien n'est écrit ;
//   ⑤ aucune ligne (pas le droit, ou pas déposé), une ligne manquante ou vide : « leer », rien n'est remis ;
//   ⑥ lecture tombée (erreur rendue ou exception) : « fehler », rien n'est remis ;
//   ⑦ les trois blocs : le paquet {code, d1, d2, d3}, rangé sous la clé du contrat, puis le renvoi à la page ;
//   ⑧ le navigateur refuse le rangement : « voll », aucun renvoi.
//  Aucune donnée réelle : les blocs sont des lettres.
// ============================================================
import { describe, it, expect } from "vitest";
import { codeAus, fassungLesen, fassungUebergeben, fassungAusfuehren, FASSUNG_SPEICHER, FASSUNG_SEITE, FASSUNG_LADEN, FASSUNG_TABELLE, FASSUNG_TEILE } from "../laden.js";

/** Un client de banc : il note ce qu'on lui demande et rend ce qu'on lui a donné. */
function client({ sitzung = { user: { id: "u" } }, zeilen = [], fehler = null, wirft = false, sitzungWirft = false } = {}) {
  const ruf = { getSession: 0, from: [], select: [], eq: [], schreiben: 0 };
  const kette = {
    select(s) { ruf.select.push(s); return kette; },
    eq(sp, w) { ruf.eq.push([sp, w]); if (wirft) return Promise.reject(new Error("netz")); return Promise.resolve({ data: zeilen, error: fehler }); },
    insert() { ruf.schreiben++; return kette; }, update() { ruf.schreiben++; return kette; }, upsert() { ruf.schreiben++; return kette; }, delete() { ruf.schreiben++; return kette; },
  };
  return { ruf, auth: { getSession: async () => { ruf.getSession++; if (sitzungWirft) throw new Error("auth"); return { data: { session: sitzung } }; } }, from(t) { ruf.from.push(t); return kette; } };
}
const DREI = [{ teil: "d1", inhalt: "AAA" }, { teil: "d2", inhalt: "BBB" }, { teil: "d3", inhalt: "CCC" }];
const ort = () => { const z = []; return { z, replace: (u) => z.push(u) }; };
const speicher = (voll = false) => { const m = new Map(); return { m, setItem(k, v) { if (voll) throw new Error("QuotaExceededError"); m.set(k, v); } }; };

describe("PLANSPIEL-FASSUNG 1223 · le contrat", () => {
  it("les noms du contrat avec la page statique", () => {
    expect(FASSUNG_SPEICHER).toBe("josan-planspiel-fassung");
    expect(FASSUNG_SEITE).toBe("/planspiel-fassung/");
    expect(FASSUNG_LADEN).toBe("/planspiel-fassung-laden");
    expect(FASSUNG_TABELLE).toBe("planspiel_fassung");
    expect([...FASSUNG_TEILE]).toEqual(["d1", "d2", "d3"]);
  });
  it("① le code se lit sous « code » ou « fassung » ; une forme étrangère ne passe pas", () => {
    expect(codeAus("?code=ca316418")).toBe("ca316418");
    expect(codeAus("?fassung=ca316418")).toBe("ca316418");
    expect(codeAus("?fassung=aaaa1111&code=bbbb2222")).toBe("aaaa1111");
    expect(codeAus("?von=x&code=V2.1-a_b")).toBe("V2.1-a_b");
    for (const s of ["", "?", "?code=", "?code=abc", "?code=" + "a".repeat(65), "?code=a b c d", "?code=..%2F..%2Fx", "?code=<script>", "?code=a'or'1", null, undefined]) expect(codeAus(s)).toBe(null);
  });
});

describe("PLANSPIEL-FASSUNG 1223 · fassungLesen", () => {
  it("② sans code : rien n'est demandé", async () => {
    const c = client();
    expect(await fassungLesen({ code: null, supabase: c })).toEqual({ art: "ohne-code" });
    expect(c.ruf.getSession).toBe(0); expect(c.ruf.from).toEqual([]);
  });
  it("③ sans session (ou session illisible) : rien n'est lu", async () => {
    for (const c of [client({ sitzung: null }), client({ sitzungWirft: true })]) {
      expect(await fassungLesen({ code: "ca316418", supabase: c })).toEqual({ art: "ohne-sitzung" });
      expect(c.ruf.from).toEqual([]);
    }
  });
  it("④ la lecture : planspiel_fassung, teil et inhalt, CE code ; aucune écriture", async () => {
    const c = client({ zeilen: DREI });
    const r = await fassungLesen({ code: "ca316418", supabase: c });
    expect(c.ruf.from).toEqual(["planspiel_fassung"]);
    expect(c.ruf.select).toEqual(["teil, inhalt"]);
    expect(c.ruf.eq).toEqual([["fassung", "ca316418"]]);
    expect(c.ruf.schreiben).toBe(0);
    expect(r).toEqual({ art: "da", paket: { code: "ca316418", d1: "AAA", d2: "BBB", d3: "CCC" } });
  });
  it("⑤ aucune ligne, une ligne manquante, un bloc vide ou qui n'est pas un texte : « leer »", async () => {
    for (const zeilen of [[], null, DREI.slice(0, 2), [DREI[0], DREI[1], { teil: "d3", inhalt: "" }], [DREI[0], DREI[1], { teil: "d3", inhalt: 7 }], [DREI[0], DREI[1], { teil: "d4", inhalt: "X" }]]) {
      expect(await fassungLesen({ code: "ca316418", supabase: client({ zeilen }) })).toEqual({ art: "leer" });
    }
  });
  it("⑥ lecture tombée : « fehler », qu'elle rende une erreur ou qu'elle lève", async () => {
    expect(await fassungLesen({ code: "ca316418", supabase: client({ zeilen: null, fehler: { message: "x" } }) })).toEqual({ art: "fehler" });
    expect(await fassungLesen({ code: "ca316418", supabase: client({ wirft: true }) })).toEqual({ art: "fehler" });
  });
  it("l'ordre des lignes ne compte pas", async () => {
    const r = await fassungLesen({ code: "ca316418", supabase: client({ zeilen: [DREI[2], DREI[0], DREI[1]] }) });
    expect(r.paket).toEqual({ code: "ca316418", d1: "AAA", d2: "BBB", d3: "CCC" });
  });
});

describe("PLANSPIEL-FASSUNG 1223 · la remise à la page statique", () => {
  const paket = { code: "ca316418", d1: "AAA", d2: "BBB", d3: "CCC" };
  it("⑦ le paquet est rangé sous la clé du contrat, au format du contrat, PUIS la page est rouverte avec « ?von=laden »", () => {
    const o = ort(); const s = speicher();
    expect(fassungUebergeben(paket, { speicher: s, ort: o })).toBe(true);
    expect([...s.m.keys()]).toEqual(["josan-planspiel-fassung"]);
    expect(JSON.parse(s.m.get("josan-planspiel-fassung"))).toEqual(paket);
    expect(o.z).toEqual(["/planspiel-fassung/?von=laden"]);
  });
  it("⑧ rangement refusé : faux, aucun renvoi", () => {
    const o = ort();
    expect(fassungUebergeben(paket, { speicher: speicher(true), ort: o })).toBe(false);
    expect(o.z).toEqual([]);
  });
  it("fassungAusfuehren : sans session → « / » ; paquet → remise ; refus du navigateur → « voll » ; sinon le mot à montrer", () => {
    let o = ort(); let s = speicher();
    expect(fassungAusfuehren({ art: "ohne-sitzung" }, { speicher: s, ort: o })).toBe(null);
    expect(o.z).toEqual(["/"]); expect(s.m.size).toBe(0);
    o = ort(); s = speicher();
    expect(fassungAusfuehren({ art: "da", paket }, { speicher: s, ort: o })).toBe(null);
    expect(o.z).toEqual(["/planspiel-fassung/?von=laden"]); expect(s.m.size).toBe(1);
    o = ort();
    expect(fassungAusfuehren({ art: "da", paket }, { speicher: speicher(true), ort: o })).toBe("voll");
    expect(o.z).toEqual([]);
    for (const [art, zeigen] of [["leer", "leer"], ["ohne-code", "leer"], ["fehler", "fehler"], [undefined, "leer"]]) {
      o = ort(); s = speicher();
      expect(fassungAusfuehren(art ? { art } : null, { speicher: s, ort: o })).toBe(zeigen);
      expect(o.z).toEqual([]); expect(s.m.size).toBe(0);
    }
  });
});
