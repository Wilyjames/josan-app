// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « anforderungen » — bancs de COMPORTEMENT.
//  Chaque cas joue le geste (tap, double tap, panne réseau) sur le composant
//  réel, avec une porte factice ; aucun ne lit la source.
//   ① Dispo · « Zurückziehen » d'une Anforderung ERLEDIGT : le bouton agit.
//   ② Dispo · double tap « Erinnern » : UNE relance.
//   ③ Dispo · relance refusée par le délai de 10 min du serveur (0) : le toast ne dit pas « gesendet ».
//   ④ Dispo · « Neue Anforderung » : double envoi = UN appel ; panne réseau = phrase allemande, saisie gardée.
//   ⑤ Dispo · lecture en échec : « Erneut versuchen » relit.
//   ⑥ MA · Checkliste : double tap « Senden » = UNE réponse.
//   ⑦ modèles : les deux types du serveur hors menu (erinnerung, dokument_anfordern) ; le but sans `fluss`.
//  Pas de DOM dans la maison (vitest en node) : un petit moteur de hooks rejoue le rendu.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const H = vi.hoisted(() => ({ slots: new Map(), pfad: "", i: 0, effekte: [], frageJa: true, gefragt: 0 }));
vi.mock("react", async (orig) => {
  const R = await orig();
  const slot = (init) => { const k = H.pfad + "#" + H.i++; if (!H.slots.has(k)) H.slots.set(k, { v: init() }); return H.slots.get(k); };
  return { ...R,
    useState: (init) => { const s = slot(() => (typeof init === "function" ? init() : init)); return [s.v, (n) => { s.v = typeof n === "function" ? n(s.v) : n; }]; },
    useRef: (init) => slot(() => ({ current: init })).v,
    useMemo: (fn) => fn(),
    useCallback: (fn) => fn,
    useEffect: (fn, deps) => { const s = slot(() => ({ deps: null, ab: null })); const alt = s.v.deps;
      if (!alt || !deps || deps.some((d, i) => d !== alt[i])) { s.v.deps = deps || []; H.effekte.push(() => { if (s.v.ab) s.v.ab(); s.v.ab = fn() || null; }); } },
  };
});
vi.mock("../../../lib/frage.js", () => ({ frage: async () => { H.gefragt += 1; return H.frageJa; } }));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => { const { createElement } = await import("react"); return { default: ({ children, ...p }) => createElement("select", p, children) }; });
vi.mock("../../../components/DatumFeld.jsx", async () => { const { createElement } = await import("react"); return { default: (p) => createElement("input", { ...p, type: "date" }) }; });

import { createElement } from "react";
import DispoAnforderungen from "../components/DispoAnforderungen.jsx";
import MaFuerDich from "../components/MaFuerDich.jsx";
import { anforderungZeile } from "../dispoAnsicht.js";
import { fuerDichKarte } from "../fuerDichAnsicht.js";

// ---- le petit moteur : appelle les composants, garde l'état par chemin, rend un arbre d'éléments hôtes ----
function baum(el, pfad) {
  if (el == null || typeof el === "boolean") return [];
  if (typeof el === "string" || typeof el === "number") return [String(el)];
  if (Array.isArray(el)) return el.flatMap((e, i) => baum(e, pfad + "/" + ((e && e.key) ?? i)));
  if (typeof el.type === "function") {
    const p = pfad + "/" + (el.type.name || "K") + (el.key != null ? ":" + el.key : "");
    H.pfad = p; H.i = 0;
    return baum(el.type(el.props), p);
  }
  const kinder = baum(el.props && el.props.children, pfad + "/" + (typeof el.type === "string" ? el.type : "f"));
  return typeof el.type === "string" ? [{ typ: el.type, props: el.props || {}, kinder }] : kinder;
}
const alle = (knoten, aus = []) => { for (const k of knoten) if (typeof k !== "string") { aus.push(k); alle(k.kinder, aus); } return aus; };
const text = (knoten) => knoten.map((k) => (typeof k === "string" ? k : text(k.kinder))).join("");
const warten = async () => { for (let i = 0; i < 6; i++) await Promise.resolve(); await new Promise((r) => setTimeout(r, 0)); };

function schirm(Komponente, props) {
  let b = [];
  const zeichnen = () => { for (let n = 0; n < 5; n++) { H.effekte = []; b = baum(createElement(Komponente, props), ""); const e = H.effekte; if (!e.length) break; e.forEach((f) => f()); } return api; };
  const api = {
    zeichnen,
    neu: async () => { await warten(); zeichnen(); await warten(); return zeichnen(); },
    anker: (a) => alle(b).find((k) => k.props["data-anker"] === a) || null,
    finde: (f) => alle(b).filter(f),
    text: () => text(b),
  };
  return zeichnen();
}

const A = (id, o = {}) => ({ id, typ: "ln_anfordern", details: {}, gesamt: 2, erledigt: 0, ueberfaellig: 0, erinnert: 0, meine: true, von_name: "Lea",
  faelligkeit: { gruppe: "spaeter", etikett: "12.11.", ueberfaellig: false }, empfaenger: [{ profil: "p1", name: "Ben", status: "offen", erinnert_zahl: 0 }], ...o });
const dispoRepo = (anforderungen, extra = {}) => {
  const r = { rufe: { lesen: 0, erinnern: [], zurueckziehen: [], stellen: [] },
    lesen: async () => { r.rufe.lesen += 1; return { anforderungen }; },
    erinnern: async (ids) => { r.rufe.erinnern.push(ids); return 1; },
    zurueckziehen: async (id) => { r.rufe.zurueckziehen.push(id); return true; },
    stellen: async (a) => { r.rufe.stellen.push(a); return { id: a.id, neu: true, empfaenger: 1, ohne_konto: [] }; }, ...extra };
  return r;
};

beforeEach(() => { H.slots.clear(); H.effekte = []; H.frageJa = true; H.gefragt = 0; });

describe("mod-anforderungen-1111 · Dispo, la liste", () => {
  it("① « Zurückziehen » sur une Anforderung erledigt (la mienne) : la question, puis l'appel au serveur", async () => {
    const repo = dispoRepo([A("a3", { erledigt: 2 })]);
    const toasts = [];
    const s = schirm(DispoAnforderungen, { repo, toast: (t) => toasts.push(t) });
    await s.neu();
    s.anker("team.anforderung.auf.a3").props.onClick(); s.zeichnen();
    const knopf = s.anker("team.anforderung.zurueck.a3");
    expect(knopf, "le bouton est peint").not.toBeNull();
    knopf.props.onClick(); await s.neu();
    expect(H.gefragt).toBe(1);
    expect(repo.rufe.zurueckziehen).toEqual(["a3"]);
    expect(toasts).toEqual(["Zurückgezogen"]);
    expect(repo.rufe.lesen).toBe(2);   // relecture après l'écriture
  });

  it("② double tap « Erinnern » dans le même instant : une seule relance", async () => {
    const repo = dispoRepo([A("a1")]);
    const toasts = [];
    const s = schirm(DispoAnforderungen, { repo, toast: (t) => toasts.push(t) });
    await s.neu();
    s.anker("team.anforderung.auf.a1").props.onClick(); s.zeichnen();
    const knopf = s.anker("team.anforderung.erinnern.a1");
    knopf.props.onClick(); knopf.props.onClick();
    await s.neu();
    expect(repo.rufe.erinnern).toEqual([["a1"]]);
    expect(toasts).toEqual(["Erinnerung gesendet · 1"]);
    // le verrou se rouvre : un tap plus tard repart
    s.anker("team.anforderung.erinnern.a1").props.onClick(); await s.neu();
    expect(repo.rufe.erinnern).toHaveLength(2);
  });

  it("③ le serveur n'a relancé personne (délai de 10 min) : le toast ne prétend pas « gesendet »", async () => {
    const repo = dispoRepo([A("a1")], { erinnern: async () => 0 });
    const toasts = [];
    const s = schirm(DispoAnforderungen, { repo, toast: (t) => toasts.push(t) });
    await s.neu();
    s.anker("team.anforderung.auf.a1").props.onClick(); s.zeichnen();
    s.anker("team.anforderung.erinnern.a1").props.onClick(); await s.neu();
    expect(toasts).toHaveLength(1);
    expect(toasts[0]).not.toMatch(/gesendet/);
    expect(toasts[0]).toMatch(/Keine neue Erinnerung/);
  });

  it("⑤ lecture en échec : phrase allemande, « Erneut versuchen » relit et la liste vient", async () => {
    let n = 0;
    const repo = dispoRepo([A("a1")], { lesen: async () => { n += 1; if (n === 1) throw new Error("TypeError: Failed to fetch"); return { anforderungen: [A("a1")] }; } });
    const s = schirm(DispoAnforderungen, { repo });
    await s.neu();
    expect(s.anker("team.anforderungen.fehler")).not.toBeNull();
    expect(s.text()).not.toMatch(/Failed to fetch|TypeError/);
    expect(s.text()).toMatch(/Verbindung/);
    s.anker("team.anforderungen.nochmal").props.onClick(); await s.neu();
    expect(n).toBe(2);
    expect(s.anker("team.anforderungen.fehler")).toBeNull();
    expect(s.anker("team.anforderung.a1")).not.toBeNull();
  });
});

describe("mod-anforderungen-1111 · Dispo, « Neue Anforderung »", () => {
  const MA = [{ id: "m1", name: "Ali" }, { id: "m2", name: "Zora" }];
  const fuellen = (s) => {
    s.anker("team.anforderung.neu.frist").props.onChange({ target: { value: "2030-01-15" } }); s.zeichnen();
    s.finde((k) => k.typ === "input" && k.props.type === "checkbox")[0].props.onChange(); s.zeichnen();
    s.anker("team.anforderung.neu.text").props.onChange({ target: { value: "BS-014" } }); s.zeichnen();
  };
  const absenden = (s) => s.anker("team.anforderung.neu").props.onSubmit({ preventDefault() {} });

  it("④a Entrée + clic dans le même instant : un seul envoi, un seul toast", async () => {
    const repo = dispoRepo([]);
    const toasts = [];
    const s = schirm(DispoAnforderungen, { repo, mitarbeiter: MA, startNeu: true, toast: (t) => toasts.push(t) });
    await s.neu(); fuellen(s);
    absenden(s); absenden(s);
    await s.neu();
    expect(repo.rufe.stellen).toHaveLength(1);
    expect(repo.rufe.stellen[0]).toMatchObject({ typ: "schicht_bestaetigen", an: ["ma:m1"], details: { text: "BS-014" } });
    expect(repo.rufe.stellen[0].frist).toBe(new Date("2030-01-15T12:00").toISOString());
    expect(toasts).toEqual(["Anforderung gesendet · 1"]);
    expect(s.anker("team.anforderung.neu")).toBeNull();   // le formulaire se ferme
  });

  it("④b hors ligne : une phrase allemande, la saisie reste, un second essai part avec la MÊME id", async () => {
    let n = 0;
    const repo = dispoRepo([], { stellen: async (a) => { n += 1; repo.rufe.stellen.push(a); if (n === 1) throw new Error("TypeError: Failed to fetch"); return { id: a.id, neu: true, empfaenger: 1 }; } });
    const s = schirm(DispoAnforderungen, { repo, mitarbeiter: MA, startNeu: true });
    await s.neu(); fuellen(s);
    absenden(s); await s.neu();
    const f = s.anker("team.anforderung.neu.fehler");
    expect(f).not.toBeNull();
    expect(text([f])).not.toMatch(/Failed to fetch|TypeError/);
    expect(text([f])).toMatch(/Verbindung/);
    expect(s.anker("team.anforderung.neu.text").props.value).toBe("BS-014");
    expect(s.anker("team.anforderung.neu.frist").props.value).toBe("2030-01-15");
    expect(s.finde((k) => k.typ === "input" && k.props.type === "checkbox")[0].props.checked).toBe(true);
    absenden(s); await s.neu();
    expect(repo.rufe.stellen).toHaveLength(2);
    expect(repo.rufe.stellen[1].id).toBe(repo.rufe.stellen[0].id);
  });

  it("④c ce qui manque est dit AVANT l'envoi, rien ne part (et le verrou ne reste pas pris)", async () => {
    const repo = dispoRepo([]);
    const s = schirm(DispoAnforderungen, { repo, mitarbeiter: MA, startNeu: true });
    await s.neu();
    absenden(s); await s.neu();
    expect(repo.rufe.stellen).toHaveLength(0);
    expect(text([s.anker("team.anforderung.neu.fehler")])).toBe("Frist ist Pflicht · Mindestens einen Mitarbeiter wählen");
    fuellen(s); absenden(s); await s.neu();
    expect(repo.rufe.stellen).toHaveLength(1);
  });
});

describe("mod-anforderungen-1111 · Mitarbeiter, Checkliste dans « Für dich »", () => {
  const LESUNG = { offen: [{ id: "anf-c1", typ: "checkliste", fluss: "checkliste", titel: "Baustellen-Checkliste", von_name: "Lea",
    details: { punkte: ["Warnweste", "Absperrung"] }, antwort: null, erinnert_zahl: 0, faelligkeit: { gruppe: "spaeter", etikett: "12.11.", ueberfaellig: false } }], erledigt: [], ueberfaellig: 0 };

  it("⑥ double tap « Senden » : UNE réponse au serveur, un toast ; après une erreur on peut renvoyer", async () => {
    const rufe = []; let scheitert = false;
    const repo = { fuerDich: async () => LESUNG, antworten: async (id, a) => { rufe.push([id, a]); if (scheitert) throw new Error("Zurückgezogen"); return { id, status: "offen" }; } };
    const toasts = [];
    const s = schirm(MaFuerDich, { repo, tauschRepo: { lesen: async () => ({ eintraege: [] }) }, toast: (t, art) => toasts.push([t, art]) });
    await s.neu();
    const karte = () => s.finde((k) => k.props["data-anker"] === "fuer-dich-karte")[0];
    karte().props.onClick(); s.zeichnen();
    s.finde((k) => k.typ === "input" && k.props.type === "checkbox")[1].props.onChange(); s.zeichnen();
    const senden = () => s.finde((k) => k.typ === "button" && String(k.props.className).includes("fd-senden"))[0];
    senden().props.onClick(); senden().props.onClick();
    await s.neu();
    expect(rufe).toEqual([["anf-c1", { punkte: [1] }]]);
    expect(toasts).toEqual([["Gespeichert, noch nicht alle Punkte", undefined]]);
    // après une erreur : le verrou est rendu, le bouton n'est pas resté gris
    scheitert = true;
    karte().props.onClick(); s.zeichnen();
    senden().props.onClick(); await s.neu();
    expect(rufe).toHaveLength(2);
    expect(toasts[1]).toEqual(["Zurückgezogen", "err"]);
    expect(senden().props.disabled).toBe(false);
  });
});

describe("mod-anforderungen-1111 · modèles", () => {
  it("⑦a Dispo : « erinnerung » et « dokument_anfordern » (types du serveur, 260100 / 270100) portent un nom, jamais la clé", () => {
    expect(anforderungZeile(A("e1", { typ: "erinnerung" })).titel).toBe("Erinnerung");
    const d = anforderungZeile(A("d1", { typ: "dokument_anfordern", details: { dokument: "Führerschein", text: "bis Freitag" } }));
    expect(d.titel).toBe("Dokument anfordern");
    expect(d.text).toBe("Führerschein · bis Freitag");
    expect(anforderungZeile(A("x", { details: { text: "nur Hinweis" } })).text).toBe("nur Hinweis");
    expect(anforderungZeile(A("y")).text).toBe("");
  });
  it("⑦b Mitarbeiter : la carte « Dokument senden » dit QUEL document", () => {
    const k = fuerDichKarte({ id: "d1", typ: "dokument_anfordern", titel: "Dokument senden", fluss: null, details: { dokument: "AU-Bescheinigung" }, faelligkeit: { gruppe: "spaeter", etikett: "12.11." } });
    expect(k.titel).toBe("Dokument senden");
    expect(k.text).toBe("AU-Bescheinigung");
    expect(k.ziel).toBe("profil");     // REVUE second tour, TRANCHÉ D1 : le tap mène à Meine Nachweise (Profil)…
    expect(k.gesehen).toBe(false);     // …et aucune réponse ne ferme la demande sans document
  });
  it("⑦c une lecture sans le champ `fluss` : le tap mène quand même au flux du type", () => {
    const k = fuerDichKarte({ id: "t1", typ: "tankbeleg_anfordern", details: {}, faelligkeit: { gruppe: "spaeter", etikett: "12.11." } });
    expect(k.fluss).toBe("kraftstoff");
    expect(k.ziel).toBe("tank");
    expect(fuerDichKarte({ id: "c", typ: "checkliste", details: { punkte: ["A"] }, faelligkeit: { gruppe: "spaeter" } }).ziel).toBeNull();
  });
});
