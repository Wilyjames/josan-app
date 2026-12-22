// ============================================================
//  PLANSPIEL · DIE KARTE ANTWORTET (planspiel:karte_fuenf_fragen_1222). Données INVENTÉES (aucune personne, aucun chantier réel).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { InnenSchicht } from "../innenSchicht.jsx";
import { lesenEngagement1221 } from "../../lesen/engagement1221.js";
import { karteFragen, schichtFragen, ablaeufeBei, montagVon, std, ursachenKette, FRAGEN, NG } from "../../lesen/karteFragen1222.js";
import { karteEngagement, engagementVon, karteFragenAn, karteFragenPosen, karteWeg, KARTE_FRAGEN_SCHALTER } from "../karteFragen1222.js";

const HEUTE = "2026-12-16";
const P = (id, iso, baustelle, block, x) => ({ id, iso, baustelle, block, von: "22:00", bis: "06:00", stunden: 8, funktion: "Sipo", besetzt: true, bestaetigt: true, durchgefuehrt: null, ln: false, fahrer: false, ...x });
const SCHICHTEN = [
  P("a1", "2026-12-15", "Probe Nord", 0, { durchgefuehrt: true, ln: true, fahrer: true }),
  P("b1", "2026-12-17", "Probe Nord", 1, { bestaetigt: false }), P("b2", "2026-12-17", "Probe Nord", 1, { besetzt: false, bestaetigt: false }),
  P("c1", "2026-12-18", "Probe Süd", 2, { fahrer: true }),
];
const E = lesenEngagement1221({ schichten: SCHICHTEN, ketteSchichten: SCHICHTEN.map((s) => ({ id: s.id, iso: s.iso, stunden: 8, stufen: { 2: s.besetzt, 3: s.bestaetigt, 4: s.durchgefuehrt === true, 5: s.ln } })), kette: null, gelesen: { plan: true, durch: true, ln: true }, kw: "KW 51" }, { heute: HEUTE });
const q = { engagement: E, dossiers: [{ id: "prof.einsatzleiter", name: "Probe-Ablauf", nr: 2, text: "läuft", zustand: "ok" }], autopilot: true };
const NORD = { id: "bau.nord", art: "baustelle", name: "Probe Nord" };
const antw = (r) => r.fragen.map((f) => f.antwort);

describe("les cinq questions, partout", () => {
  const orte = [{ id: "g3", art: "bahnhof", nr: 3, name: "Bestätigt", halter: ["prof.einsatzleiter"] }, { id: "g6", art: "bahnhof", nr: 6, name: "Freigegeben" }, NORD,
    { id: "bed.material", art: "bedingung", key: "material", name: "Material", profil: "material", profilName: "Material", offen: null },
    { id: "prof.einsatzleiter", art: "gebaeude", name: "Einsatzleitung", bahnhoefe: [2, 3, 4], bedingungen: [] }, { id: "org.sinne", art: "gebaeude", name: "Sinne", bahnhoefe: [], bedingungen: [] }];
  it("chaque lieu répond dans l'ordre du concept, avec Ursache, Zuständig, Frist et Stunden", () => {
    for (const ort of orte) for (const quelle of [q, {}]) {
      const r = karteFragen(ort, quelle);
      expect(r.fragen.map((f) => f.frage)).toEqual(FRAGEN);
      for (const t of [...antw(r), r.ursache, r.zustaendig, r.frist, r.stunden, r.wirkung]) { expect(typeof t).toBe("string"); expect(t.length).toBeGreaterThan(0); expect(t).not.toMatch(/undefined|null|NaN|€/); }
      expect(r.licht).toContain(ort.id);
    }
  });
  it("rien lu : « nicht gelesen », jamais 0 ni « nichts offen »", () => {
    for (const ort of orte.filter((o) => o.id !== "g6")) { const r = karteFragen(ort, {}); expect(antw(r).join(" ")).toContain(NG); expect(`${antw(r).join(" ")} ${r.stunden}`).not.toMatch(/\b0 Std|nichts offen|Kein Schritt offen/); }
  });
  it("une Baustelle : prévu, fait, preuve, manque, cause, délai et heures viennent du Wochenplan", () => {
    const r = karteFragen(NORD, q);
    expect(antw(r)[0]).toBe("2 Schichten · 3 Funktionen · 24 Std.");
    expect(antw(r)[1]).toBe("1 von 3 Funktionen durchgeführt");
    expect(antw(r)[2]).toBe("Haken „LN“ im Wochenplan: 1 von 1 vergangenen Funktion");
    const morgen = E.engagements.find((x) => x.baustelle === "Probe Süd"); expect(antw(schichtFragen({ ...morgen, posten: morgen.posten.map((p) => ({ ...p, ln: true })) }))[2]).toBe("Leistungsnachweis: noch nicht fällig");   // une coche d'avance n'est pas une preuve
    expect(antw(r)[3]).toContain("Funktion nicht besetzt: 8 Std.");
    expect(r).toMatchObject({ zustaendig: "Einsatzleitung", frist: "vor Beginn am 17.12.2026", stunden: "16 Std." });
    expect(r.schichten.map((s) => s.iso)).toEqual(["2026-12-17", "2026-12-15"]);   // les heures en jeu d'abord
    expect(r.weg).toMatchObject({ view: "plan", montag: "2026-12-14", objekt: { art: "kasten", bi: 1 } });
  });
  it("une Baustelle sans Schicht cette semaine : dite telle quelle", () => {
    expect(antw(karteFragen({ ...NORD, name: "Probe West" }, q))[0]).toBe("Keine Schicht in dieser Woche (KW 51).");
  });
  it("Lohn : visible, jamais joué, aucun écran ouvert d'ici", () => {
    const r = karteFragen({ id: "g6", art: "bahnhof", nr: 6, name: "Freigegeben" }, q);
    expect(antw(r)[0]).toMatch(/Lohn bleibt außen/); expect(r.weg).toBe(null); expect(r.kette).toEqual([]);
  });
});

describe("une Schicht relie les trois plans ; « Warum? » trace la chaîne", () => {
  const e = E.engagements.find((x) => x.iso === "2026-12-17");
  it("ses maillons, ses profils et ses conditions, chacune avec son état", () => {
    const r = schichtFragen(e);
    expect(r.licht).toEqual(expect.arrayContaining(["g2", "g3", "g4", "g5", "prof.einsatzleiter", "prof.fuhrpark", "bed.fahrzeug", "bed.material", "bed.unterkunft"]));
    expect(r.bedingungen.find((b) => b.name === "Funktionen")).toMatchObject({ zustand: "offen", ton: "rot", ort: "g2" });
    expect(r.bedingungen.find((b) => b.name === "Material")).toMatchObject({ zustand: "unbekannt", ton: "kommt" });
  });
  it("la chaîne part du profil qui lève la cause et passe par les maillons, sans la paie", () => {
    const r = schichtFragen(e);
    expect(r.kette).toEqual(["prof.einsatzleiter", "g2", "g3", "g4"]);
    expect(r.pfeile.map((p) => [p.von, p.nach])).toEqual([["prof.einsatzleiter", "g2"], ["g2", "g3"], ["g3", "g4"]]);
    expect(ursachenKette({ glied: 4, profil: "einsatzleiter" }, 7)).toEqual(["prof.einsatzleiter", "g4", "g5", "g7"]);
  });
  it("rien ne manque : aucune chaîne inventée", () => { const r = schichtFragen(E.engagements.find((x) => x.baustelle === "Probe Süd")); expect(r.kette).toEqual([]); expect(r.ursache).toBe("keine"); });
  it("les Abläufe en route des profils allumés ; liste non lue : null", () => {
    expect(ablaeufeBei(["prof.einsatzleiter"], q.dossiers)).toHaveLength(1);
    expect(ablaeufeBei(["prof.material"], q.dossiers)).toEqual([]);
    expect(ablaeufeBei(["prof.material"], null)).toBe(null);
  });
  it("un délai déjà passé se dit « überfällig seit »", () => {
    const X = lesenEngagement1221({ schichten: SCHICHTEN, ketteSchichten: [], kette: null, gelesen: {}, kw: "KW 51" }, { heute: "2026-12-19" });
    expect(schichtFragen(X.engagements.find((x) => x.iso === "2026-12-17")).frist).toBe("überfällig seit 17.12.2026");
    expect(schichtFragen(e).frist).toBe("vor Beginn am 17.12.2026");
  });
  it("semaine et nombres", () => { expect(montagVon("2026-12-20")).toBe("2026-12-14"); expect(montagVon("2027-01-01")).toBe("2026-12-28"); expect(montagVon("x")).toBe(null); expect(std(1234.5)).toBe("1.234,5 Std."); expect(std(null)).toBe(NG); });
});

describe("toute la semaine en cours, pas seulement les jours clos", () => {
  const e = (tag, x) => ({ id: `w_${tag}`, tag, block: 0, name: "Max Muster", baustelle: "Probe Nord", von: "22:00", bis: "06:00", net: 450, funktion: "Sipo", wirk: { zaehlt: true }, ...x });
  const o = (fenster) => ({ kette: () => ({ fenster, kw: "KW 51", kette: { glieder: [] }, einsaetze: [] }), einsaetze: (w) => (w.monday === "2026-12-14" ? [e(0), e(4, { unbestaetigt: true })] : [e(1)]), offen: () => [] });
  const D = { weeks: [{ monday: "2026-12-07" }, { monday: "2026-12-14" }] };
  it("la Schicht de vendredi est là le mercredi ; le Leitstand garde les siennes", () => {
    const r = karteEngagement(D, HEUTE, o({ montag: "2026-12-14", bis: "2026-12-15" }));
    expect(r.engagements.map((x) => x.iso)).toEqual(["2026-12-14", "2026-12-18"]); expect(r.ketteEngagements.map((x) => x.iso)).toEqual(["2026-12-14"]);
    expect(r).toMatchObject({ kw: "KW 51", kettenKw: "KW 51" }); expect(JSON.stringify(r)).not.toMatch(/Muster/);
    expect(karteFragen(NORD, { engagement: r })).toMatchObject({ frist: "vor Beginn am 18.12.2026", ursache: "nicht bestätigt (7,5 Std.)", stunden: "7,5 Std.", wirkung: "7,5 Std. zurück, wenn je Schicht nur eine Ursache gelöst wird · 7,5 Std., wenn alle gelöst sind." });   // net : les mêmes heures partout
  });
  it("le lundi, le Leitstand montre la semaine close : la carte montre la semaine qui commence", () => {
    const r = karteEngagement(D, "2026-12-14", o({ montag: "2026-12-07", bis: "2026-12-13" }));
    expect(r.engagements.map((x) => x.iso)).toEqual(["2026-12-14", "2026-12-18"]); expect(r.ketteEngagements.map((x) => x.iso)).toEqual(["2026-12-08"]);
  });
  it("rien lu : null", () => { expect(karteEngagement(D, HEUTE, { kette: () => null })).toBe(null); expect(engagementVon(null)).toBe(null); expect(engagementVon({ _q: {} })).toBe(null); });
});

/** Une fenêtre de banc : l'adresse, les écoutes, la file des minuteries, le bouton de l'onglet Planspiel. */
function fenster() {
  const H = [], Q = [], f = { location: { pathname: "/mein_zwilling" }, scrollY: 120, scrollTo: vi.fn(), gelesen: [], klicks: 0, PopStateEvent: class { constructor(type) { this.type = type; } },
    history: { state: null, pushState: (_s, _t, p) => { f.location.pathname = p; } },
    addEventListener: (_t, h) => H.push(h), removeEventListener: (_t, h) => { const i = H.indexOf(h); if (i >= 0) H.splice(i, 1); },
    dispatchEvent: (e) => [...H].forEach((h) => h(e)), setTimeout: (fn) => Q.push(fn), laufen: () => { for (let n = 0; Q.length && n < 50; n += 1) Q.shift()(); } };
  let auf = false;
  const knopf = { getAttribute: () => String(auf), click: () => { f.klicks += 1; auf = true; } };
  f.document = { querySelector: (q) => (q.includes("planspiel-reiter") ? knopf : auf ? {} : null) };
  H.push(() => f.gelesen.push(f.location.pathname));
  return f;
}
describe("la porte et le chemin", () => {
  it("clé littérale ; absente ou en erreur : AUS", () => {
    expect(KARTE_FRAGEN_SCHALTER).toBe("planspiel:karte_fuenf_fragen_1222");
    expect(karteFragenAn(() => false)).toBe(false); expect(karteFragenAn(() => { throw new Error("x"); })).toBe(false);
    expect(karteFragenAn((k) => k === KARTE_FRAGEN_SCHALTER)).toBe(true);
    const f = {}; expect(karteFragenPosen(f, () => false).an()).toBe(false);
  });
  it("ouvre l'écran réglé sur l'objet, puis le Retour rouvre l'onglet Planspiel au même endroit", () => {
    const f = fenster(), danach = vi.fn();
    expect(karteWeg({ view: "plan", montag: "2026-12-14", objekt: { art: "kasten", bi: 1 } }, { danach, fenster: f })).toBe(true);
    expect(f.location.pathname).toBe("/plan/kw51-2026/kasten-1"); expect(f.gelesen).toEqual(["/plan/kw51-2026/kasten-1"]);
    f.laufen(); expect(danach).not.toHaveBeenCalled(); expect(f.klicks).toBe(0);
    f.location.pathname = "/mein_zwilling"; f.dispatchEvent({ type: "popstate" }); f.laufen();
    expect(f.klicks).toBe(1); expect(danach).toHaveBeenCalledTimes(1); expect(f.scrollTo).toHaveBeenCalledWith({ top: 120 });
    f.dispatchEvent({ type: "popstate" }); f.laufen(); expect(danach).toHaveBeenCalledTimes(1);   // un seul retour
  });
  it("sans écran : rien ne bouge", () => { const f = fenster(); expect(karteWeg(null, { fenster: f })).toBe(false); expect(karteWeg({ view: "" }, { fenster: f })).toBe(false); expect(f.gelesen).toEqual([]); });
  it("la ville : p9-fragen dans le module généré, la porte dans spaet.js, aucune écriture ni <select>", () => {
    const lies = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
    expect(lies("../planspiel.gen.js")).toMatch(/PL_KARTE_FRAGEN/); expect(lies("../spaet.js").replace(/ \/\/.*$/gm, "")).toMatch(/import "\.\/karteFragen1222\.js";/);   // du code, pas un commentaire
    for (const p of ["../karteFragen1222.js", "../../lesen/karteFragen1222.js", "../../../../../docs/planspiel-1215/plan/p9-fragen.js"]) expect(lies(p)).not.toMatch(/supabase|\.rpc\(|upsert|localStorage|sessionStorage|<select/);
  });
});

describe("dans le bâtiment : la fiche est à droite, l'entrée reste celle d'hier", () => {
  const html = (p) => renderToStaticMarkup(createElement(InnenSchicht, { start: "g3", lesen: async () => null, ansichtLaden: async () => null, ...p })).replace(/<style>.*?<\/style>/s, "");
  it("sans fiche (clé AUS) : la couche d'hier, aucune place ; avec : le bâtiment d'abord, la fiche ensuite", () => {
    expect(html({})).not.toMatch(/pli-mitte|pli-seite/); expect(html({ seite: null })).toBe(html({}));
    const m = html({ seite: () => {} }); expect(m).toMatch(/<div class="pli-mitte"><div class="pli-rumpf">.*<\/div><aside class="pli-seite" aria-label="Fünf Fragen"><\/aside><\/div>/s);
    expect(m.replace('<div class="pli-mitte">', "").replace('<aside class="pli-seite" aria-label="Fünf Fragen"></aside></div>', "")).toBe(html({}));
  });
  it("toucher un lieu entre toujours dans son intérieur : p6-seite ne détourne aucun clic", () => {
    const p6 = fs.readFileSync(new URL("../../../../../docs/planspiel-1215/plan/p6-seite.js", import.meta.url), "utf8");
    expect(p6).toContain('K.an("klick", (id, e) => { if (innenAuf(id)) return;'); expect(p6).not.toMatch(/aufKarte|PL\.fragen\.hat/);
  });
});
