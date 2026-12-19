// ============================================================
//  Z1 · fix 5 (13.12.2026) — BANC « LES COMPORTEMENTS DU CHAPITRE 6 » (clé zwilling:modul_verhalten_1213).
//   ① AUS = hier : rien rendu, rien lu, les lignes du board dans le même ordre (même tableau) ; les trois écrans hôtes
//      ne changent que sur des lignes existantes, par un ajout qui ne rend rien sous AUS ; App.jsx n'est pas touché
//   ② Bestätigung : confirmations à risque en tête, d'après les habitudes de réponse ; « vor Montag » ; aucun risque
//      inventé sans passé
//   ③ Durchführung : seulement les contradictions ; la constatation en lot ne propose que ce qui concorde
//   ④ Zeitbefund : les écarts seuls ; la Freigabe proposée pour les heures qui concordent et ne sont pas libérées
//   ⑤ le registre : un comportement « codiert » a son fichier et est monté là où le registre le dit ; la phrase passe
//      de « geplant » à fait seulement clé allumée
//  Données INVENTÉES, aucune personne réelle. Aucun montant, aucune donnée de santé.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
const GELESEN = { n: 0 };
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sGet: async (k, d) => { if (k === "state:conf2") GELESEN.n++; return d; } };
});

import { MODUL_VERHALTEN_SCHALTER, modulVerhaltenAn } from "../verhalten/schalter.js";
import { VERHALTEN, VERHALTEN_JE_VIEW, satzStand } from "../verhalten/register.js";
import { antwortGewohnheit, zeileRisiko, risikoBild, wochenEnde } from "../verhalten/bestaetigungRisiko.js";
import BestaetigungRisikoPanel, { RisikoChip } from "../verhalten/BestaetigungRisiko.jsx";
import { useBestaetigungRisiko } from "../verhalten/useBestaetigungRisiko.js";
import { risikoReihe } from "../verhalten/bestaetigungRisiko.js";
import { planIstAbgleich, durchfuehrungAbgleich, zeitbefundAbgleich } from "../verhalten/planIstAbgleich.js";
import { DurchfuehrungAbgleichPanel, ZeitbefundAbgleichPanel } from "../verhalten/PlanIstAbgleich.jsx";
import { bandStand } from "../etape5/gesten.js";
import { MODUL_KARTE } from "../etape5/modulKarte.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const JETZT = new Date("2026-12-13T08:00:00Z");   // dimanche ; la semaine regardée commence lundi 14.12
const WOCHE = { tag: "14.12-20.12.26", monday: "2026-12-14" };
const e = (id, tag, x = {}) => ({ id, tag, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", baustelle: "Baustelle Nord (erfunden)", ...x });
const zeile = (name, x = {}) => ({ name, offen: [], pendeln: [], geaendert: [], abgelehnt: [], erinnerungen: [], ueberfaellig: false, wartend: 1, gesamt: 1, ...x });

beforeEach(() => { KARTE.an = new Set(); GELESEN.n = 0; });

function mitClient(el) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return r(h(QueryClientProvider, { client: qc }, el));
}
function HookProbe({ zeilen, an, conf2 }) {
  const bild = useBestaetigungRisiko({ week: WOCHE, zeilen, waState: {}, an, conf2, jetzt: JETZT.toISOString() });
  const reihe = risikoReihe(bild, zeilen);
  return h("div", { "data-bild": bild ? "ja" : "nein", "data-gleich": reihe === zeilen ? "ja" : "nein" }, h(BestaetigungRisikoPanel, { bild, week: WOCHE }));
}

describe("① AUS = hier", () => {
  it("la clé se lit par schalterAn ; absente : éteinte", () => {
    expect(MODUL_VERHALTEN_SCHALTER).toBe("zwilling:modul_verhalten_1213");
    expect(modulVerhaltenAn()).toBe(false);
    KARTE.an.add(MODUL_VERHALTEN_SCHALTER);
    expect(modulVerhaltenAn()).toBe(true);
  });
  it("Bestätigung : rien rendu, state:conf2 jamais lu, le MÊME tableau de lignes", async () => {
    const zeilen = [zeile("Person A (erfunden)"), zeile("Person B (erfunden)", { abgelehnt: [e("x", 1)] })];
    const html = mitClient(h(HookProbe, { zeilen }));
    expect(html).toBe('<div data-bild="nein" data-gleich="ja"></div>');
    await new Promise((res) => setTimeout(res, 5));
    expect(GELESEN.n).toBe(0);
    expect(r(h(RisikoChip, { bild: null, zeile: zeilen[1] }))).toBe("");
    expect(r(h(BestaetigungRisikoPanel, { bild: null, week: WOCHE }))).toBe("");
  });
  it("Durchführung et Zeitbefund : rien rendu", () => {
    const z = { ...e("w_0_1_0", 1, { name: "Person A (erfunden)", block: 0, pi: 0, weekTag: "w", status: "offen" }) };
    expect(r(h(DurchfuehrungAbgleichPanel, { zeilen: [z], machbar: [z], week: WOCHE, darf: true }))).toBe("");
    expect(r(h(ZeitbefundAbgleichPanel, { zeilen: [{ ist: { von: "07:00", bis: "15:00" }, plan: { von: "07:00", bis: "15:00" }, praesenz: { status: "anwesend" } }], darf: true, onFreigeben: () => {} }))).toBe("");
  });
  it("les écrans hôtes : un ajout sur des lignes existantes, inerte sous AUS ; App.jsx et AbwesenheitenView intacts", () => {
    const HOST = {
      "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx": [
        ' import BestaetigungRisikoPanel, { RisikoChip } from "../../zwillingRegler/verhalten/BestaetigungRisiko.jsx"; import { useBestaetigungRisiko } from "../../zwillingRegler/verhalten/useBestaetigungRisiko.js"; import { risikoReihe } from "../../zwillingRegler/verhalten/bestaetigungRisiko.js";',
        " const zRisiko = useBestaetigungRisiko({ week, zeilen: ub.zeilen, waState });",
        "<BestaetigungRisikoPanel bild={zRisiko} week={week} />",
        "risikoReihe(zRisiko, ub.zeilen)).map(",   // l. 85 (13.12) : enveloppé par ubNachStunden (tri par heures en jeu, AUS = la même liste)
        "<RisikoChip bild={zRisiko} zeile={z} />",
      ],
      "src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx": [
        ' import { DurchfuehrungAbgleichPanel } from "../../zwillingRegler/verhalten/PlanIstAbgleich.jsx";',
        "<DurchfuehrungAbgleichPanel zeilen={df.liste} machbar={machbareOffene} ist={ist} anwesen={anwesen} darf={darf} df={df} week={week} akteur={akteur} maIdVon={maIdVon} toast={toast} />",
      ],
      "src/modules/zeitbefund/components/Zeiterfassung.jsx": [
        ' import { ZeitbefundAbgleichPanel } from "../../zwillingRegler/verhalten/PlanIstAbgleich.jsx";',
        "<ZeitbefundAbgleichPanel zeilen={alleZeilen} darf={darfFreigeben} refus={refusFreigeben} onFreigeben={rolleAus ? null : istFreigeben} sicht={sicht} />",
      ],
    };
    for (const [f, stuecke] of Object.entries(HOST)) {
      const t = lies(f);
      for (const s of stuecke) expect(t.split(s).length - 1, `${f} : ${s}`).toBe(1);
      // chaque ajout est sur une ligne qui porte AUSSI du code d'hier (aucune ligne neuve)
      for (const s of stuecke) { const l = t.split("\n").find((x) => x.includes(s)); expect(l.replace(s, "").replace(/\/\*[^*]*\*\//g, "").trim().length, `${f} : ${s}`).toBeGreaterThan(5); }
    }
    expect(lies("src/legacy/App.jsx")).not.toContain("zwillingRegler/verhalten");
    // C3 K-BANCS-ATTRAPE 19.12 : AbwesenheitenView.jsx est un fichier de PAIE : jamais lu — « n'importe pas zwillingRegler/verhalten » : NON PROUVÉ (déclaré).
    // Jamais un vert sans preuve : l'assertion vit dans un fichier de paie jamais lu → ROUGE tant que C ne la prouve pas.
    expect(false, "NON PROUVÉ (paie) : « AbwesenheitenView.jsx n'importe pas zwillingRegler/verhalten » — fichier de paie jamais lu").toBe(true);
  });
});

describe("② Bestätigung : risque d'abord, d'après les habitudes", () => {
  const nk = "person a (erfunden)";
  const conf2 = {
    // quatre semaines passées : 2 refus sur 4, deux réponses tardives (> 24 h après l'envoi)
    [`30.11-06.12.26_${nk}`]: { schichten: { a: { st: "abgelehnt", ts: "2026-11-29T10:00:00Z" }, b: { st: "bestaetigt", ts: "2026-11-29T10:00:00Z" } } },
    [`23.11-29.11.26_${nk}`]: { schichten: { a: { st: "abgelehnt", ts: "2026-11-23T09:00:00Z" }, b: { st: "pendeln", ts: "2026-11-23T09:00:00Z" } } },
    // la semaine regardée elle-même ne compte pas dans l'habitude
    [`14.12-20.12.26_${nk}`]: { schichten: { a: { st: "abgelehnt", ts: "2026-12-12T09:00:00Z" } } },
  };
  const waState = { [`30.11-06.12.26_${nk}`]: "2026-11-27T08:00:00Z", [`23.11-29.11.26_${nk}`]: "2026-11-21T08:00:00Z" };
  it("les semaines se datent par leur tag ; seules les semaines PASSÉES comptent", () => {
    expect(new Date(wochenEnde("30.11-06.12.26")).toISOString().slice(0, 10)).toBe("2026-12-06");
    expect(new Date(wochenEnde("2026-11-02")).toISOString().slice(0, 10)).toBe("2026-11-08");
    const g = antwortGewohnheit({ conf2, waState, name: "Person A (erfunden)", vorMs: new Date("2026-12-14T00:00:00").getTime() });
    expect(g).toMatchObject({ wochen: 2, antworten: 4, abgelehnt: 2, unsicher: 1, mitVersand: 4, spaet: 4 });
  });
  it("sans passé connu : aucun point, et la ligne le dit", () => {
    const x = zeileRisiko(zeile("Person C (erfunden)", { offen: [e("c1", 4)] }), { conf2: {}, waState: {}, monday: WOCHE.monday, jetzt: JETZT });
    expect(x.stufe).toBe("niedrig");
    expect(x.gruende.join(" ")).toContain("Keine Antworten aus früheren Wochen bekannt");
  });
  it("tri : risque haut d'abord, l'ordre d'hier ensuite ; « vor Montag » liste les Schichten qui ne tiendront pas", () => {
    const ruhig = zeile("Person C (erfunden)", { offen: [e("c1", 4)] });
    const gewohnheit = zeile("Person A (erfunden)", { offen: [e("a1", 0, { von: "06:00" })], pendeln: [e("a2", 3)] });
    const abgelehnt = zeile("Person B (erfunden)", { abgelehnt: [e("b1", 2)], wartend: 0 });
    const bild = risikoBild({ zeilen: [ruhig, gewohnheit, abgelehnt], conf2, waState, monday: WOCHE.monday, jetzt: JETZT });
    expect(bild.sortiert.map((z) => z.name)).toEqual(["Person A (erfunden)", "Person B (erfunden)", "Person C (erfunden)"]);
    const ra = bild.risikoVon(gewohnheit);
    expect(ra.stufe).toBe("hoch");
    expect(ra.gruende.join(" | ")).toMatch(/2 von 4 Schichten abgelehnt/);
    expect(ra.gruende.join(" | ")).toMatch(/weniger als 3 Tagen/);
    expect(bild.haeltNicht.map((x) => x.e.id)).toEqual(["a1", "b1", "a2"]);
    expect(bild.risikoVon(ruhig).stufe).toBe("niedrig");
  });
  it("AN : le panneau et la pastille se rendent ; aucun <select>, aucun champ date ; aucun motif de refus lu", () => {
    KARTE.an.add(MODUL_VERHALTEN_SCHALTER);
    const gewohnheit = zeile("Person A (erfunden)", { offen: [e("a1", 0)], abgelehnt: [{ ...e("a3", 1), grund: "krank (erfunden)" }] });
    const html = mitClient(h(HookProbe, { zeilen: [gewohnheit], conf2 }));
    expect(html).toContain('data-bild="ja"');
    expect(html).toContain("Zwilling · Vor Montag");
    expect(html).toContain("Personen mit hohem Risiko");
    expect(html).not.toContain("krank");
    expect(html).not.toMatch(/<select|type="date"/);
    const bild = risikoBild({ zeilen: [gewohnheit], conf2, waState, monday: WOCHE.monday, jetzt: JETZT });
    const chip = r(h(RisikoChip, { bild, zeile: gewohnheit }));
    expect(chip).toContain("Risiko hoch");
    expect(chip).toContain("Warum?");
  });
});

describe("③ Durchführung : seulement les contradictions, le lot ne prend que ce qui concorde", () => {
  const z = (pi, name) => ({ id: `T_0_1_${pi}`, weekTag: "T", block: 0, tag: 1, pi, name, von: "07:00", bis: "15:00", uhrzeit: "07:00-15:00", baustelle: "Baustelle Nord (erfunden)", status: "offen", datum: new Date(2026, 11, 15) });
  const zA = z(0, "Person A (erfunden)"), zB = z(1, "Person B (erfunden)"), zC = z(2, "Person C (erfunden)"), zD = z(3, "Person D (erfunden)"), zE = { ...z(4, "Person E (erfunden)"), status: "durchgefuehrt" };
  const anwesen = { [zA.id]: { st: "anwesend" }, [zB.id]: { st: "abwesend" }, [zD.id]: { st: "anwesend" } };
  const ist = { [zA.id]: { von: "07:00", bis: "15:10", st: "offen" }, [zD.id]: { von: "07:00", bis: "17:00", st: "offen" } };
  it("A concorde ; B absent = contradiction ; C sans preuve ; D heures hors plan ; E déjà constaté : ignoré", () => {
    const a = durchfuehrungAbgleich({ zeilen: [zA, zB, zC, zD, zE], machbar: [zA, zB, zC, zD], ist, anwesen });
    expect(a.stimmt).toEqual([zA]);
    expect(a.widerspruch.map((x) => x.z)).toEqual([zB, zD]);
    expect(a.widerspruch[0].gruende).toContain("Präsenz: abwesend gemeldet");
    expect(a.widerspruch[1].gruende.join(" ")).toMatch(/Ist-Zeit weicht vom Plan ab/);
    expect(a.ohneBeleg).toEqual([zC]);
  });
  it("une ligne d'un mois clos n'est pas proposée au lot ; une Schicht non confirmée est une contradiction", () => {
    const a = durchfuehrungAbgleich({ zeilen: [zA, { ...zD, unbestaetigt: true }], machbar: [], ist: {}, anwesen });
    expect(a.stimmt).toEqual([]);
    expect(a.widerspruch[0].gruende).toContain("Schicht nicht bestätigt");
  });
  it("AN : le panneau dit les contradictions et le lot ; bouton désactivé = un title qui dit pourquoi", () => {
    const html = r(h(DurchfuehrungAbgleichPanel, { an: true, zeilen: [zA, zB, zC], machbar: [zA, zB, zC], ist, anwesen, darf: false, week: WOCHE, df: { busy: false } }));
    expect(html).toContain("1 Widerspruch zwischen Plan und Ist");
    expect(html).toContain("Präsenz: abwesend gemeldet");
    expect(html).toContain("1 übereinstimmende feststellen");
    expect(html).toMatch(/disabled="" title="Kein Schreibrecht für die Durchführung\."/);
    expect(html).toMatch(/<b>1<\/b><span>stimmen überein<\/span>/);
  });
});

describe("④ Zeitbefund : les écarts seuls, la Freigabe proposée", () => {
  const zl = (x) => ({ tag: "2026-12-15", person: { name: "Person A (erfunden)" }, plan: { von: "07:00", bis: "15:00" }, praesenz: { status: "anwesend" }, durchfuehrung: { status: "offen" }, ist: null, abwesenheit: null, versprechen: null, ...x });
  it("concorde et non libérée → proposée ; déjà libérée → rien ; écart → montré ; absence accordée → écart, sans son type", () => {
    const ok = zl({ ist: { von: "07:00", bis: "15:05", abgleich: "offen" } });
    const frei = zl({ ist: { von: "07:00", bis: "15:00", abgleich: "ok" } });
    const weit = zl({ ist: { von: "06:00", bis: "15:00", abgleich: "offen" } });
    const abw = zl({ ist: { von: "07:00", bis: "15:00", abgleich: "offen" }, abwesenheit: { typ: "krank" } });
    const leer = zl({});
    const a = zeitbefundAbgleich({ zeilen: [ok, frei, weit, abw, leer] });
    expect(a.freigeben).toEqual([ok]);
    expect(a.abweichungen.map((x) => x.z)).toEqual([weit, abw]);
    expect(a.abweichungen[1].gruende).toEqual(["genehmigte Abwesenheit an diesem Tag"]);
    expect(a.ohneBeleg).toEqual([leer]);
    const html = r(h(ZeitbefundAbgleichPanel, { an: true, zeilen: [ok, weit, abw], darf: true, onFreigeben: () => {}, checkins: null, ln: null }));   // F5b : sans check-in ni LN donnés (sinon le panneau les lit)
    expect(html).toContain("2 Abweichungen zu klären");
    expect(html).toMatch(/<b>1<\/b><span>zur Freigabe bereit<\/span>/);
    expect(html).toContain("1 Ist-Zeit freigeben");
    expect(html).not.toContain("krank");
    expect(html).not.toMatch(/€|euro/i);
  });
  it("seulement dans la vue Durchführung (jamais sur un écran de paie)", () => {
    const ok = zl({ ist: { von: "07:00", bis: "15:00", abgleich: "offen" } });
    expect(r(h(ZeitbefundAbgleichPanel, { an: true, zeilen: [ok], darf: true, onFreigeben: () => {}, sicht: "lohn" }))).toBe("");
  });
  it("planIstAbgleich : un constat « nicht durchgeführt » avec des heures est une contradiction", () => {
    expect(planIstAbgleich(zl({ durchfuehrung: { status: "nicht_durchgefuehrt" }, ist: { von: "07:00", bis: "15:00" } })).art).toBe("widerspruch");
  });
});

describe("⑤ le registre et la phrase", () => {
  it("chaque comportement codé a son fichier et est monté là où le registre le dit", () => {
    for (const [id, v] of Object.entries(VERHALTEN)) {
      if (!v.codiert || v.ohneSchalter) continue;
      expect(fs.existsSync(path.join(process.cwd(), v.datei)), id).toBe(true);
      for (const f of v.montiert) expect(lies(f), `${id} → ${f}`).toContain("zwillingRegler/verhalten/");
    }
    for (const [view, ids] of Object.entries(VERHALTEN_JE_VIEW)) { expect(MODUL_KARTE[view], view).toBeTruthy(); for (const id of ids) expect(VERHALTEN[id], id).toBeTruthy(); }
  });
  it("clé éteinte : « geplant » ; clé allumée : la phrase est un fait, seulement là où tout est codé", () => {
    for (const v of ["unbest", "durchfuehrung"]) {
      expect(satzStand(v, { an: false }), v).toBe("geplant");
      expect(satzStand(v, { an: true }), v).toBe("fait");
      expect(bandStand({ profil: "chefin", view: v, faelle: [], verhaltenAn: true }).geplant, v).toBe(false);
      expect(bandStand({ profil: "chefin", view: v, faelle: [], verhaltenAn: false }).geplant, v).toBe(true);
    }
    for (const v of ["abwesenheiten"]) { expect(satzStand(v, { an: false }), v).toBe("geplant"); expect(satzStand(v, { an: true }), v).toBe("fait"); }   // ligne 202 ④ (13.12) : urlaub_wirkung monté devant l'écran (App.jsx l.5839, couche Z1L202), AbwesenheitenView intouché — avant : « geplant » (F5b, garde de paie)
  });
});
