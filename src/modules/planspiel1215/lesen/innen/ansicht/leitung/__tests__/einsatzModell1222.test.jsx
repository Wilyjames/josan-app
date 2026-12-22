// C2-PS-INTERIEURS-3 · 22.12.2026 — BANC de l'intérieur modèle « Einsatzleitung » (clé planspiel:innen_modell_einsatzleitung_1222).
// Le modèle pur par le VRAI hôte, la vue rendue, le chemin innenLesen, la clé AUS, l'aller et le retour. Semaine inventée : _szene1222.js.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../../../../../../lib/schalterKarte.js";
import { INNEN_MODELL_SCHALTER } from "../../../../../../../lib/planspielInnenModell1222.js";
import { innenLesen, innenQuellen } from "../../../../../host/innen.js";
import { ansichtFuer } from "../../../../../host/innenAnsichten.js";
import { beiRueckkehr, KNOPF_ID, ortGemerkt, ortMerken, rueckkehrFertig, rueckwegDa, rueckwegLeeren, rueckwegOffen, schirmOeffnen } from "../../../../../host/rueckweg1222.js";
import { NG, ficheVon, fristText, objektVon, verbunden } from "../../../leitung/einsatzModell1222.js";
import Ansicht from "../EinsatzLeitstelle1222.jsx";
import { EL_CSS } from "../stil1222.js";
import { basis, HEUTE, KW, modell } from "./_szene1222.js";

const html = (M) => renderToStaticMarkup(<Ansicht innen={{ titel: "Einsatzleitung", einsatz1222: M }} pfad={[{ titel: "Stadt", ziel: "stadt" }, { titel: "Einsatzleitung" }, { titel: "Einsatzleitung" }]} onZiel={() => {}} onZurueck={() => {}} />);
const wort = (h) => h.replace(/<style[^]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\u00AD/g, "").replace(/\s+/g, " ");
const S = (M, id) => objektVon(M, id);
const arten = (o) => o.befunde.map((b) => b.art);
const alle = (M) => [...M.schichten, ...M.personen, ...M.baustellen, ...M.fahrzeuge || [], ...M.haeuser || [], ...M.tage];
afterEach(() => { rueckwegLeeren(); schalterLeserSetzen(null); });

describe("le modèle : l'ÉTAT décide", () => {
  it("chaque état a sa cause, son responsable, son délai, ses heures et son seul geste", async () => {
    const M = await modell();
    const leer = S(M, "schicht:2-3").befunde[0];
    expect(leer).toMatchObject({ art: "luecke", schwere: "blockiert", zustaendig: "Einsatzleitung", fristText: "morgen, 06:00 Uhr" });
    expect(leer.gesten.map((g) => [g.titel, g.pfad])).toEqual([["Schicht besetzen", "/plan/kw51-2026/kasten-2"]]);
    expect(typeof leer.stunden).toBe("number");
    expect(arten(S(M, "schicht:1-3"))).toEqual(["abwesend", "tuev"]);
    expect(S(M, "schicht:2-4").befunde[0]).toMatchObject({ art: "unbestaetigt", schwere: "offen" });
    expect(arten(S(M, "schicht:1-1"))).toContain("durchfuehrung");
    expect(S(M, "schicht:0-0").befunde).toEqual([]); expect(S(M, "schicht:0-0").zustandText).toBe("erledigt");
    expect(ficheVon(M, "schicht:0-0").gesten).toEqual([]);                                     // finie : aucun geste
    expect(ficheVon(M, "schicht:3-5").gesten).toEqual([]);                                     // storniert : aucun geste
    expect(ficheVon(M, "schicht:0-3").gesten.map((g) => g.titel)).toEqual(["Schicht im Plan öffnen"]);
  });
  it("un véhicule sans TÜV arrête les Schichten à venir qu'il porte, jamais les passées, et ne compte qu'une fois", async () => {
    const M = await modell();
    expect(S(M, "schicht:1-2").zustand).toBe("blockiert"); expect(arten(S(M, "schicht:1-1"))).not.toContain("tuev");
    expect(M.befunde.filter((b) => b.art === "tuev")).toHaveLength(1);
    expect(M.zahl).toEqual({ schichten: 13, blockiert: 3, bereit: expect.any(Number) });
    expect(S(M, "schicht:1-2").bedingungen.find((b) => b.key === "fahrzeug").zustand).toBe("fehlt");
  });
  it("sept maillons, huit conditions, une par une, avec leur profil ; un maillon non lu le dit", async () => {
    const s = S(await modell(), "schicht:1-3");
    expect(s.kette).toHaveLength(7); expect(s.bedingungen).toHaveLength(8);
    for (const x of [...s.kette, ...s.bedingungen]) { expect(x.profil).toBeTruthy(); expect(x.text).toBeTruthy(); }
    expect(s.kette.slice(5).map((x) => x.text)).toEqual([NG, NG]);
  });
  it("les liens : la Schicht allume ses personnes, son véhicule, son logement, rien d'autre", async () => {
    const V = verbunden(await modell(), "schicht:1-3");
    expect([...V.ids].sort()).toEqual(["baustelle:1", "fahrzeug:f2", "haus:h1", "mitarbeiter:m3", "mitarbeiter:m4", "mitarbeiter:m5", "schicht:1-3", "tag:3"]);
    expect(V.linien.filter((l) => l.art === "gefahr").map((l) => l.nach).sort()).toEqual(["fahrzeug:f2", "mitarbeiter:m5"]);
  });
  it("sans le droit de l'écran : pas de lien, le nom de celui qui le tient", async () => {
    const M = await modell({ rechte: ["plan"] });
    const g = S(M, "fahrzeug:f2").befunde[0].gesten;
    expect(g.length).toBeGreaterThan(0); for (const x of g) expect(x).toMatchObject({ link: null, pfad: null, wer: "Fuhrpark" });
  });
  it("les délais se disent depuis aujourd'hui", () => {
    expect(fristText(HEUTE, "2026-12-16", "06:00")).toBe("heute, 06:00 Uhr");
    expect(fristText(HEUTE, "2026-12-15")).toBe("seit gestern offen (15.12.2026)");
    expect(fristText(HEUTE, "2026-12-19")).toBe("in 3 Tagen (19.12.2026)");
    expect(fristText(null, "2026-12-19")).toBe(NG);
  });
});

describe("ce qui n'est pas lu se dit, jamais un faux 0", () => {
  it("aucune source sauf le plan : tout le reste « nicht gelesen »", async () => {
    const b = basis(); delete b.lnState; delete b.mitarbeiter;
    const M = await modell({ basisWert: b, quellen: {}, sperren: null });
    expect(M.fahrzeuge).toBeNull(); expect(M.haeuser).toBeNull();
    expect(M.nichtGelesen).toEqual(expect.arrayContaining(["Mitarbeiter", "Abwesenheiten", "Leistungsnachweise", "Fahrzeuge", "Unterkünfte", "Tankanfragen", "Einweisungen"]));
    const s = S(M, "schicht:0-2");
    for (const k of ["person", "fahrzeug", "fahrt", "unterkunft", "kraftstoff"]) expect(s.bedingungen.find((x) => x.key === k).zustand).toBe("ng");
    expect(M.kette[4]).toMatchObject({ stunden: null, text: NG });
    const t = wort(html(M)); expect(t).toContain("Fahrzeuge nicht gelesen"); expect(t).not.toMatch(/\b0 (von|Std)/);
  });
  it("une Schicht sans heure : ses heures ne sont pas comptées, et c'est dit", async () => {
    const b = basis(); b.weeks[0].blocks[2].days[3].uhrzeit = "";
    const M = await modell({ basisWert: b });
    expect(S(M, "schicht:2-3").befunde[0].stunden).toBe(NG); expect(M.ohneDauer).toBe(1);
    expect(wort(html(M))).toContain("1 Schicht ohne vollständige Uhrzeit");
  });
  it("plan non lu, semaine sans plan : la phrase juste, le geste, aucune Schicht inventée", async () => {
    const b = basis(); delete b.weeks;
    expect(wort(html(await modell({ basisWert: b })))).toContain("Der Wochenplan ist nicht gelesen");
    const M = await modell({ kw: "2026-W53" }), t = wort(html(M));
    expect(M.schichten).toEqual([]); expect(t).toContain("Für KW 53 ist noch kein Wochenplan angelegt"); expect(t).toContain("Wochenplan öffnen");
  });
  it("les règles de l'app ne répondent pas : null (la vue d'hier), jamais une semaine vide", async () => {
    expect(await modell({ regeln: async () => { throw new Error("x"); } })).toBeNull();
  });
});

describe("la vue", () => {
  it("nomme le lieu, les jours, les Baustellen, les personnes, les véhicules, les lits ; ce qui bloque en premier", async () => {
    const t = wort(html(await modell()));
    for (const x of ["3 von 13 Schichten sind blockiert", "Brücke Testtal", "Eva Entwurf ist abwesend", "Niemand eingeteilt", "XX-TE 102", "3 von 4 Betten belegt", "17.12. 2026", "größte Lücke"]) expect(t).toContain(x);
    expect(t.indexOf("sind blockiert")).toBeLessThan(t.indexOf("Mannschaft"));
    expect(t.match(/Einsatzleitung ›|› Einsatzleitung/g)).toHaveLength(1);   // le fil ne répète pas le nom
  });
  it("les cinq questions et les gestes sont dans la fiche de chaque objet", async () => {
    const M = await modell();
    for (const o of alle(M)) {
      ortMerken({ kw: KW, id: o.id, tag: 3 });
      const h = html(M), t = wort(h);
      expect(h, o.id).toContain(`data-el-fiche="${o.id}"`);
      for (const q of ["Was ist geplant?", "Was ist erledigt?", "Welche Nachweise gibt es?", "Was fehlt?", "Was bringt es voran?"]) expect(t, o.id).toContain(q);
      expect(t, o.id).not.toMatch(/undefined|\[object|NaN|null/);
      expect(t, o.id).not.toMatch(/\bKat\b|\bKi\b|Quartier|Verteilung|Kasten|schicht:|\d{4}-\d{2}-\d{2}/);   // ni mot technique, ni date ISO
      expect(h, o.id).not.toMatch(/<select/i);
    }
  });
  it("tailles en rem (1px pour les traits), mouvement coupable, boutons de 44", () => {
    expect(EL_CSS.match(/\d*\.?\d+px/g).filter((x) => x !== "1px")).toEqual([]);
    expect(EL_CSS).toContain("prefers-reduced-motion:no-preference");
    const ohne = EL_CSS.slice(0, EL_CSS.indexOf("@media (prefers-reduced-motion")); expect(ohne).not.toMatch(/transition|animation/);
    expect(EL_CSS).not.toMatch(/(^|\n|\})\.el-/);   // chaque règle bat la remise à zéro de la ville
  });
});

describe("le chemin innenLesen et la clé", () => {
  const BASIS_AN = ["planspiel:innen_ansicht_1218", "planspiel:innen_profile_1218"];
  const lesen = (cles, o = {}) => { const an = (k) => cles.includes(k); return innenLesen({ domaene: "profil", ziel: "einsatzleiter" }, { profil: "einsatzleiter", heute: HEUTE, quellen: basis(), an, ...o }); };
  it("AN : la vue modèle ; AUS : la même réponse qu'hier, sans rien de nouveau", async () => {
    const r = await lesen([...BASIS_AN, INNEN_MODELL_SCHALTER]);
    expect(r).toMatchObject({ art: "innen", domaene: "einsatzmodell" }); expect(r.modell.einsatz1222.schichten.length).toBe(14);
    expect(await ansichtFuer("einsatzmodell")).toBe(Ansicht);
    const aus = await lesen(BASIS_AN); expect(aus.domaene).toBe("profil"); expect(JSON.stringify(aus)).not.toContain("einsatz1222");
  });
  it("un autre profil visité : sa vue d'hier, à l'identique", async () => {
    const f = (cles) => innenLesen({ domaene: "profil", ziel: "fuhrpark" }, { profil: "chefin", heute: HEUTE, quellen: basis(), an: (k) => cles.includes(k) });
    expect(JSON.stringify(await f([...BASIS_AN, INNEN_MODELL_SCHALTER]))).toBe(JSON.stringify(await f(BASIS_AN)));
  });
  it("innenQuellen : l'état des LN n'est ajouté que clé AN", () => {
    const q = { karte: {}, schalter: {}, leitstand: { weeks: [], lnState: { a: { st: "akzeptiert" } } } };
    expect("lnState" in innenQuellen(q, { an: () => false })).toBe(false);
    expect(innenQuellen(q, { an: (k) => k === INNEN_MODELL_SCHALTER }).lnState).toEqual(q.leitstand.lnState);
  });
  it("aucune écriture dans les fichiers du lot", () => {
    for (const p of ["host/innenModellEinsatz1222.js", "host/rueckweg1222.js", "lesen/innen/leitung/einsatzModell1222.js", "lesen/innen/ansicht/leitung/EinsatzLeitstelle1222.jsx", "lesen/innen/ansicht/leitung/figuren1222.jsx"]) {
      const t = readFileSync(new URL(`../../../../../${p}`, import.meta.url), "utf8");
      expect(t, p).not.toMatch(/supabase|\.rpc\(|\.(insert|update|upsert)\(|localStorage|sessionStorage|setInterval|fetch\(/);
    }
  });
});

describe("l'aller et le retour", () => {
  const seite = () => {
    const el = () => ({ kinder: [], style: {}, setAttribute() {}, addEventListener(t, f) { this.klick = f; }, append(...k) { this.kinder.push(...k); }, remove() { d.da = d.da.filter((x) => x !== this); } });
    const d = { da: [], createElement: el, getElementById: (id) => d.da.find((x) => x.id === id) || null, body: { appendChild: (x) => d.da.push(x) } };
    const w = { document: d, location: { pathname: "/mein_zwilling" }, wege: [], PopStateEvent: class { constructor(t, o) { this.type = t; Object.assign(this, o); } }, dispatchEvent(e) { w.wege.push(e.type); }, history: { pushState: (s, t, p) => { w.location.pathname = p; } } };
    return w;
  };
  it("ouvre l'écran sans recharger, pose le retour, revient et rend l'endroit jusqu'au premier geste", () => {
    const w = seite(); globalThis.document = w.document;
    try {
      ortMerken({ kw: KW, id: "schicht:1-3", tag: 3, oben: 40 });
      expect(schirmOeffnen("/plan/kw51-2026/kasten-1", { fenster: w })).toBe(true);
      expect(w.location.pathname).toBe("/plan/kw51-2026/kasten-1"); expect(rueckwegOffen()).toBe(true);
      const k = w.document.getElementById(KNOPF_ID); k.kinder[1].klick(); expect(w.location.pathname).toBe("/mein_zwilling"); expect(w.wege).toEqual(["popstate", "popstate"]);
      let n = 0; const ab = beiRueckkehr(() => { n++; }); expect(n).toBe(0);
      expect(rueckwegDa()).toBe(true); expect(n).toBe(1); expect(w.document.getElementById(KNOPF_ID)).toBeNull(); ab();
      beiRueckkehr(() => { n++; })(); expect(n).toBe(2);   // un second remontage retrouve encore l'endroit
      rueckkehrFertig(); beiRueckkehr(() => { n++; })(); expect(n).toBe(2);
      expect(ortGemerkt(KW)).toMatchObject({ id: "schicht:1-3", tag: 3, oben: 40 }); expect(ortGemerkt("2026-W52")).toBeNull();
    } finally { delete globalThis.document; }
  });
  it("une adresse étrangère : le lien normal agit, rien n'est posé", () => {
    const w = seite(); for (const p of ["https://x.test", "//x.test", null, ""]) expect(schirmOeffnen(p, { fenster: w })).toBe(false);
    expect(rueckwegOffen()).toBe(false);
  });
});
