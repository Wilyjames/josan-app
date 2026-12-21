// K-MESSEN-ECHT (compte 3, 19.12) — les faits réels du §18.6 dans l'écran Nutzen : sans lecture → « nicht gelesen » /
// « nicht gemessen » (jamais 0) ; avec lecture → Autopilot et Wirtschaft mesurés ; paie jamais lue ; migration en lecture seule.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { NutzenAnsicht, nutzenDazu } from "../../../ansicht/nutzen/V2Nutzen.jsx";
import { nutzenVoll } from "../../nutzenVoll.js";
import { eingabenAusAntwort, messenLesen, FEHLT_ECHT, RPC } from "../lesen.js";
import { MessenEchtHost, messenEchtDazu } from "../MessenEcht.jsx";
import { V2_MESSEN_ECHT_SCHALTER } from "../schalter.js";

afterEach(() => schalterLeserSetzen(null));
const ANTWORT = {
  spur: [{ id: 1, am: "2026-12-14T08:00:00Z", art: "tausch_umgesetzt", profil: "dispo:einsatzleiter", anzahl: 1 },
    { id: 2, am: "2026-12-15T08:00:00Z", art: "planungsfall_erinnert", profil: "dispo:einsatzleiter", anzahl: 3 }],
  register: [{ id: "e1", bereich: "fuhrpark", status: "Wirkung bestätigt", verantwortlich_profil: "fuhrpark", potenzial_kosten: 100, potenzial_erloes: 0, erreicht: 80, wirkung: null, vertrauen: "hoch", created_at: "2026-12-01T10:00:00Z" }],
  verlauf: [{ entscheidung_id: "e1", status: "Gemeldet", ts: "2026-12-10T10:00:00Z", mit_grund: false }],
};
const KARTE = { "concept:v2_ecran_nutzen_1219": "an", "concept:v2_messen_1219": "an" };
const zeile = (html, key) => (html.match(new RegExp(`data-indikator="${key}" data-stand="([^"]+)"`)) || [])[1];

describe("lecteur", () => {
  it("réponse → spur et register assainis ; erreur ou forme fausse → null (jamais une liste vide inventée)", () => {
    const e = eingabenAusAntwort(ANTWORT);
    expect(e.spur.gelesen).toBe(true); expect(e.spur.eintraege).toHaveLength(2);
    expect(e.register.gelesen).toBe(true); expect(e.register.lohnNichtGelesen).toBe(0); expect(e.register.text).not.toMatch(/Lohn/);
    expect(eingabenAusAntwort({ ...ANTWORT, register: [...ANTWORT.register, { id: "l1", bereich: "lohn" }] }).register.entscheidungen.map((x) => x.id)).toEqual(["e1"]);
    // relecture A5 — contre-épreuve : « lohn » n'importe où, sans casse, est exclu ; un bereich normal (ou absent) passe
    const mit = (bereiche) => eingabenAusAntwort({ ...ANTWORT, register: [...ANTWORT.register, ...bereiche.map((b, i) => ({ id: `x${i}`, bereich: b }))] }).register.entscheidungen.map((x) => x.id);
    expect(mit(["Lohn/Projekte", "lohnkosten", "Lohn", "Personal-LOHN"])).toEqual(["e1"]);
    expect(mit(["Material"]).sort()).toEqual(["e1", "x0"]);
    expect(eingabenAusAntwort({ fehler: true })).toEqual({ spur: null, register: null });
    expect(eingabenAusAntwort({ spur: null, register: null })).toEqual({ spur: null, register: null });
    expect(eingabenAusAntwort(null)).toEqual({ spur: null, register: null });
  });
  it("messenLesen : appelle la seule fonction de lecture ; sans rpc ou en erreur → rien de mesuré", async () => {
    const appels = [];
    const r1 = await messenLesen({ rpc: async (n, a) => { appels.push([n, a]); return ANTWORT; } });
    expect(appels).toEqual([[RPC, {}]]); expect(r1.gelesen).toBe(true);
    expect(await messenLesen({})).toEqual({ gelesen: false, eingaben: { spur: null, register: null } });
    expect((await messenLesen({ rpc: async () => { throw new Error("x"); } })).gelesen).toBe(false);
  });
  it("nutzenVoll : sans lecture, Autopilot et Wirtschaft « nicht gemessen » ; avec lecture, mesurés ; les autres jamais 0", () => {
    const leer = nutzenVoll(eingabenAusAntwort(null));
    expect(leer.indikatoren.every((i) => i.stand === "nicht gemessen")).toBe(true);
    const voll = nutzenVoll(eingabenAusAntwort(ANTWORT));
    const st = Object.fromEntries(voll.indikatoren.map((i) => [i.key, i.stand]));
    expect(st.autopilot).toBe("teilweise"); expect(st.wirtschaft).toBe("teilweise");
    for (const k of Object.keys(FEHLT_ECHT)) expect(st[k]).toBe("nicht gemessen");
    expect(JSON.stringify(voll.indikatoren.filter((i) => i.stand === "nicht gemessen").map((i) => i.wert))).not.toMatch(/\b0\b/);
  });
});

describe("écran", () => {
  it("hôte : avant lecture « wird gelesen » ; lu → valeurs ; non lu → « nicht gelesen » ; ce qui manque est nommé", () => {
    schalterLeserSetzen(() => KARTE);
    const vor = r(h(MessenEchtHost, { kind: h(NutzenAnsicht, {}) }));
    expect(vor).toContain('data-v2-messen-echt="laedt"'); expect(vor).toContain("wird gelesen");
    const gelesen = r(h(MessenEchtHost, { kind: h(NutzenAnsicht, {}), anfang: { gelesen: true, eingaben: eingabenAusAntwort(ANTWORT) } }));
    expect(zeile(gelesen, "autopilot")).toBe("teilweise"); expect(zeile(gelesen, "wirtschaft")).toBe("teilweise");
    expect(gelesen).toContain("1 Tausch-Einträge von allein");
    expect(gelesen).not.toMatch(/Lohnbereich|lohn_anzahl/); expect(gelesen).toContain("Lohn wird nicht gelesen und nicht freigegeben.");
    const nicht = r(h(MessenEchtHost, { kind: h(NutzenAnsicht, {}), anfang: { gelesen: false, eingaben: { spur: null, register: null } } }));
    expect(zeile(nicht, "autopilot")).toBe("nicht gemessen");
    expect(nicht).toContain("Autopilot-Spur: nicht gelesen");
    for (const t of Object.values(FEHLT_ECHT)) expect(nicht).toContain(t.replace(/„/g, "„"));
  });
  it("clé : AUS → l'élément lui-même ; AN → l'hôte ; MA : rien (relais nutzenDazu)", () => {
    const el = h("p");
    expect(messenEchtDazu(el, { an: () => false })).toBe(el);
    expect(messenEchtDazu(el, { an: () => true }).type).toBe(MessenEchtHost);
    schalterLeserSetzen(() => ({ ...KARTE, [V2_MESSEN_ECHT_SCHALTER]: "an" }));
    expect(r(h("div", null, nutzenDazu(h("i"), { drole: "mitarbeiter" })))).toBe("<div><i></i></div>");
    expect(r(h("div", null, nutzenDazu(h("i"), { drole: "chefin" })))).toContain("data-v2-messen-echt");
  });
});

describe("migration (écrite, non appliquée) et règles", () => {
  const lies = (f) => fs.readFileSync(path.resolve(process.cwd(), f), "utf8");
  it("lecture seule, droit Geschäftsführung/Administrator, aucun texte libre ni nom, domaine lohn seulement compté ; inverse", () => {
    const sql = lies("supabase/migrations/20261219684000_v2_messen_lesen_1219.sql").replace(/^--.*$/gm, "");
    expect(sql).toMatch(/security definer set search_path = ''/);
    expect(sql).toMatch(/zwilling_darf_regeln\(ich\)/);
    expect(sql).toMatch(/revoke all on function public\.v2_messen_lesen_1219\(\) from public, anon/);
    expect(sql).not.toMatch(/\b(insert|update|delete|truncate|alter|drop)\b/i);
    expect(sql).not.toMatch(/baustelle_name|problem|massnahme|'grund'|'objekt'|s\.grund|s\.objekt/);
    expect(sql.match(/notiz/g)).toEqual(["notiz"]); expect(sql).toContain("(v.notiz is not null)");
    // relecture A5 : motif /i partout, plus d'égalité stricte ; null → '' → compté comme avant ; l'ancienne garde (aucun « = 'lohn' »,
    // aucun comptage du domaine lohn, aucun count( ) reste EN CODE.
    const sqlGarde = (t) => {
      expect(t.match(/coalesce\(e\.bereich, ''\) !~\* 'lohn'/g) || []).toHaveLength(2);
      expect(t).not.toMatch(/<> 'lohn'/);
      expect(t).not.toMatch(/= 'lohn'|lohn_anzahl|v_lohn|count\(/);
    };
    sqlGarde(sql);
    // contre-épreuve (relecture A5) : un count( injecté, une égalité stricte rendue → la garde ROUGIT
    expect(sql).toContain("from public.statistik_entscheidungen e where");
    expect(() => sqlGarde(sql.replace("from public.statistik_entscheidungen e where", "from public.statistik_entscheidungen e where (select count(1)) > 0 and"))).toThrow();
    expect(() => sqlGarde(sql.replace("!~* 'lohn'", "= 'lohn'"))).toThrow();
    expect(lies("supabase/rollback/20261219684000_v2_messen_lesen_1219_inverse.sql")).toMatch(/drop function if exists public\.v2_messen_lesen_1219\(\)/);
    expect(lies("src/modules/tagesbericht/__tests__/vertretung-pglite.test.js")).toContain('"20261219684000_v2_messen_lesen_1219.sql"');
  });
  it("pas de lookbehind, pas de <select>, pas de px ; fiche complète", () => {
    for (const f of ["lesen.js", "MessenEcht.jsx", "schalter.js"]) {
      const s = lies(`src/modules/v2/messen/echt/${f}`);
      expect(s).not.toMatch(/\(\?<[!=]/); expect(s).not.toMatch(/<select/); expect(s).not.toMatch(/\d+px\b/);
    }
    const f = lies("docs/schalter/concept-v2-messen-echt-1219.md");
    expect(f).toMatch(/^# concept:v2_messen_echt_1219/);
    for (const m of [/^\*\*Profil\*\* :/m, /Rückweg/, /Empfehlung: an/, /Lohn\/Projekte : manuell, auf Wunsch des Chefs/, /Standardwerte/]) expect(f).toMatch(m);
  });
});
