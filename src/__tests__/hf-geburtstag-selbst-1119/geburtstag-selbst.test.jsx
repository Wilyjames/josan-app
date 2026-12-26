// ============================================================
//  19.11.2026 · HOTFIX (ordre du propriétaire, 00:55 Berlin) — le vœu d'anniversaire s'écrit soi-même.
//  Clé NEUVE chat:glueckwunsch_selbst_1119 (AUS). Monde INVENTÉ : aucun nom réel.
//   ① les propositions : 100 (ordre 00:58), distinctes, ≤ 140 signes, une ligne ; le choix stable par (expéditeur, personne, jour) ;
//      deux expéditeurs ont le plus souvent une proposition différente ; 3 autres propositions distinctes ;
//   ② AN, le VRAI AlleMitarbeiterKanal (petit moteur de hooks, sans DOM) : le clic n'envoie RIEN, le champ est
//      prérempli ; une puce remplace le texte ; l'envoi porte l'id geb-… avec le texte de la personne ;
//      un texte vide ne part pas ; deux expéditeurs voient deux propositions ;
//   ③ AUS : l'écran d'hier — le clic envoie glueckwunschText tel quel, le champ reste vide, pas de puce ;
//   ④ KommTeam (Dispo) branché de la même façon, sa longueur gardée ; la carte AUS est inchangée ; la fiche.
//  Rouge sans le code : geburtstagSelbst.js n'existe pas, et le clic envoie le texte fixe.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";

const rt = { hooks: [], i: 0 };
vi.mock("react", async (orig) => {
  const R = await orig();
  const gleich = (a, b) => a && b && a.length === b.length && a.every((d, k) => Object.is(d, b[k]));
  const useState = (init) => { const i = rt.i++; if (!(i in rt.hooks)) { const h = { v: typeof init === "function" ? init() : init }; h.set = (n) => { h.v = typeof n === "function" ? n(h.v) : n; }; rt.hooks[i] = h; } return [rt.hooks[i].v, rt.hooks[i].set]; };
  const useRef = (init) => { const i = rt.i++; if (!(i in rt.hooks)) rt.hooks[i] = { current: init }; return rt.hooks[i]; };
  const useEffect = (fn, deps) => { const i = rt.i++; const alt = rt.hooks[i]; if (alt && deps && gleich(deps, alt.deps)) return; rt.hooks[i] = { deps }; fn(); };
  const useMemo = (fn, deps) => { const i = rt.i++; const alt = rt.hooks[i]; if (alt && gleich(deps, alt.deps)) return alt.v; const v = fn(); rt.hooks[i] = { v, deps }; return v; };
  const merke = useMemo; const useCallback = (fn, deps) => merke(() => fn, deps);
  return { ...R, default: R, useState, useRef, useEffect, useLayoutEffect: useEffect, useMemo, useCallback };
});
const WELT = { ich: "konto-erfunden-1", feier: [] };
vi.mock("../../modules/chat/geburtstagFeier.js", async (orig) => ({ ...(await orig()),
  geburtstageHeute: async () => WELT.feier, ichSchluessel: async () => WELT.ich }));
vi.mock("../../modules/chat/wiederLesen.js", async (orig) => ({ ...(await orig()), useWiederLesen: () => {} }));
vi.mock("../../modules/chat/alleProfil.js", async (orig) => ({ ...(await orig()), alleProfilRepository: { lesen: async () => null } }));
vi.mock("../../modules/dispoteam/komm/teamNamen.js", async (orig) => ({ ...(await orig()), teamNamen: { lesen: async () => null } }));

const S = await import("../../modules/chat/geburtstagSelbst.js");
const { glueckwunschId, glueckwunschText, berlinTag } = await import("../../modules/chat/geburtstagFeier.js");
const { default: AlleMitarbeiterKanal } = await import("../../modules/chat/components/AlleMitarbeiterKanal.jsx");
const { default: GeburtstagKarte } = await import("../../modules/chat/components/GeburtstagKarte.jsx");

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const KIM = { ma: "ma-erfunden-7", name: "Kim Erfunden", vorname: "Kim" };
const tt = (x) => x;
let gesendet; let antwort;
const server = { alleLesen: async () => antwort, alleGelesen: () => {}, alleZitate: async () => null, alleZurueckziehen: async () => {},
  alleSenden: async (id, text) => { gesendet.push({ id, text }); antwort = { ...antwort, nachrichten: [...antwort.nachrichten, { id, text, mein: true, wer: "Du", am: "2026-11-19T08:00:00Z", gelesen: true }] }; return {}; },
  alleZitatSenden: async () => ({}) };
function elemente(k, aus = []) {
  if (Array.isArray(k)) { for (const x of k) elemente(x, aus); return aus; }
  if (!k || typeof k !== "object" || !k.props) return aus;
  if (typeof k.type === "function") { elemente(k.type(k.props), aus); return aus; }   // GeburtstagKarte : un composant sans hook
  aus.push(k); elemente(k.props.children, aus); return aus;
}
const ruhe = () => new Promise((r) => setTimeout(r, 5));
const rendern = () => { rt.i = 0; return elemente(AlleMitarbeiterKanal({ server, tt, anfang: antwort, palette: true })); };
const feld = (b) => b.find((e) => e.type === "textarea" && e.props["data-anker"] === "alle-text");
const knopf = (b, anker) => b.filter((e) => e.type === "button" && e.props["data-anker"] === anker);
async function geoeffnet() { rendern(); await ruhe(); return rendern(); }

beforeEach(() => {
  rt.hooks = []; rt.i = 0; gesendet = []; WELT.ich = "konto-erfunden-1"; WELT.feier = [KIM];
  antwort = { zaehler: { mitglieder: 12 }, nachrichten: [{ id: "n1", wer: "Erfunden Zwei", text: "Guten Morgen", am: "2026-11-19T07:00:00Z", gelesen: true }] };
});
afterEach(() => { S.glueckwunschSelbstSetzen(null); });

describe("① les propositions", () => {
  it("100 vœux (glueckwunschVorschlaege.js) : tous distincts (minuscules, sans emojis), ≤ 140 signes, ≥ 50 avec le prénom, toujours remplacé", async () => {
    const { GLUECKWUNSCH_VORSCHLAEGE: L } = await import("../../modules/chat/glueckwunschVorschlaege.js");
    expect(S.GLUECKWUNSCH_SELBST).toBe("chat:glueckwunsch_selbst_1119");
    expect(S.WUENSCHE).toBe(L);
    expect(L).toHaveLength(100);
    const ohneEmoji = (w) => w.replace(/\p{Extended_Pictographic}|\u200d|\ufe0f/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
    expect(new Set(L.map(ohneEmoji)).size).toBe(100);
    expect(new Set(L.map((w) => ohneEmoji(w.split("{v}").join("")).replace(/[^\p{L}\p{N}]+/gu, " ").trim())).size).toBe(100);   // plus strict : même sans le prénom
    expect(L.filter((w) => w.includes("{v}")).length).toBeGreaterThanOrEqual(50);
    const mitEmoji = L.filter((w) => /\p{Extended_Pictographic}/u.test(w)).length;
    expect(mitEmoji).toBeGreaterThan(20); expect(mitEmoji).toBeLessThan(100);   // des emojis variés, pas dans tous
    for (let i = 0; i < L.length; i++) {
      const t = S.vorschlagText({ ma: "x", name: "Maximiliane Erfunden", vorname: "Maximiliane" }, i);
      expect(t).not.toContain("{v}"); expect(t).not.toMatch(/\n/); expect(t.length).toBeLessThanOrEqual(140);
      if (L[i].includes("{v}")) expect(t).toContain("Maximiliane");
    }
    expect(S.vorschlagText(KIM, 0)).toBe("Alles Gute zum Geburtstag, Kim! 🎂");
    expect(glueckwunschText(KIM).length).toBeGreaterThan(90);   // le texte d'hier, long : la proposition est courte
  });
  it("stable par (expéditeur, personne, jour) ; varié entre expéditeurs ; 3 autres propositions distinctes", () => {
    const a = S.vorschlag(KIM, "20261119", "konto-erfunden-1");
    expect(S.vorschlag(KIM, "20261119", " KONTO-erfunden-1 ")).toEqual(a);   // la même personne revoit la même
    const absender = Array.from({ length: 20 }, (_, i) => "konto-erfunden-" + i);
    const texte = new Set(absender.map((x) => S.vorschlag(KIM, "20261119", x).text));
    expect(texte.size).toBeGreaterThanOrEqual(15);   // deux collègues : le plus souvent une proposition différente
    const tage = new Set(["20261119", "20261120", "20261121", "20261122"].map((t) => S.vorschlag(KIM, t, "konto-erfunden-1").text));
    expect(tage.size).toBeGreaterThan(1);
    for (let i = 0; i < S.WUENSCHE.length; i++) {
      const andere = S.andereVorschlaege(KIM, i);
      expect(andere).toHaveLength(3);
      expect(new Set([S.vorschlagText(KIM, i), ...andere]).size).toBe(4);
    }
    expect(S.wunschZumSenden("   ")).toBe(null);
    expect(S.wunschZumSenden(" Mein Text ")).toBe("Mein Text");
  });
  it("la clé : AUS par défaut, AUS si la lecture échoue, AN seulement sur « an »", () => {
    expect(S.glueckwunschSelbstAn(() => false)).toBe(false);
    expect(S.glueckwunschSelbstAn(() => { throw new Error("x"); })).toBe(false);
    expect(S.glueckwunschSelbstAn((k) => k === "chat:glueckwunsch_selbst_1119")).toBe(true);
  });
});

describe("② AN : le clic ouvre la saisie préremplie, rien ne part", () => {
  beforeEach(() => S.glueckwunschSelbstSetzen(true));
  it("le clic n'envoie rien ; le champ porte la proposition courte ; 3 puces", async () => {
    let b = await geoeffnet();
    const [g] = knopf(b, "alle-geburtstag-gratulieren");
    expect(g.props.children).toContain("Glückwunsch schreiben");
    g.props.onClick(); await ruhe();
    expect(gesendet).toEqual([]);
    b = rendern();
    const erwartet = S.vorschlag(KIM, berlinTag(), WELT.ich).text;
    expect(feld(b).props.value).toBe(erwartet);
    expect(erwartet.length).toBeLessThanOrEqual(140);
    const puces = knopf(b, "alle-geburtstag-vorschlag");
    expect(puces).toHaveLength(3);
    puces[1].props.onClick(); await ruhe();
    b = rendern();
    expect(feld(b).props.value).toBe(puces[1].props.children);   // la puce remplace le texte, n'envoie rien
    expect(gesendet).toEqual([]);
  });
  it("le texte de la personne part, sous l'id geb-… ; ensuite « Gratuliert »", async () => {
    let b = await geoeffnet();
    knopf(b, "alle-geburtstag-gratulieren")[0].props.onClick(); await ruhe();
    b = rendern();
    feld(b).props.onChange({ target: { value: "Alles Gute, Kim – bis Montag auf der Baustelle!" } });
    b = rendern();
    await knopf(b, "alle-senden")[0].props.onClick(); await ruhe();
    expect(gesendet).toEqual([{ id: glueckwunschId(KIM, berlinTag(), WELT.ich), text: "Alles Gute, Kim – bis Montag auf der Baustelle!" }]);
    b = rendern();
    expect(feld(b).props.value).toBe("");
    const g = knopf(b, "alle-geburtstag-gratulieren")[0];
    expect(g.props.disabled).toBe(true);
    expect(knopf(b, "alle-geburtstag-vorschlag")).toHaveLength(0);
  });
  it("un texte vide ne part pas", async () => {
    let b = await geoeffnet();
    knopf(b, "alle-geburtstag-gratulieren")[0].props.onClick(); await ruhe();
    b = rendern();
    feld(b).props.onChange({ target: { value: "   " } });
    b = rendern();
    await knopf(b, "alle-senden")[0].props.onClick(); await ruhe();
    expect(gesendet).toEqual([]);
  });
  it("deux expéditeurs : deux propositions différentes", async () => {
    const vu = [];
    for (const ich of ["konto-erfunden-1", "konto-erfunden-2"]) {
      rt.hooks = []; WELT.ich = ich;
      let b = await geoeffnet();
      knopf(b, "alle-geburtstag-gratulieren")[0].props.onClick(); await ruhe();
      b = rendern(); vu.push(feld(b).props.value);
    }
    expect(vu[0]).toBeTruthy();
    expect(vu[0]).not.toBe(vu[1]);
  });
});

describe("③ AUS : l'écran d'hier", () => {
  it("le clic envoie le texte fixe, sous l'id geb-…, le champ reste vide, aucune puce", async () => {
    let b = await geoeffnet();
    const [g] = knopf(b, "alle-geburtstag-gratulieren");
    expect(g.props.children).toBe("🎂 Glückwunsch senden");
    await g.props.onClick(); await ruhe();
    expect(gesendet).toEqual([{ id: glueckwunschId(KIM, berlinTag(), WELT.ich), text: glueckwunschText(KIM) }]);
    b = rendern();
    expect(feld(b).props.value).toBe("");
    expect(knopf(b, "alle-geburtstag-vorschlag")).toHaveLength(0);
  });
  it("la carte sans `selbst` : le même HTML qu'hier", () => {
    const html = renderToStaticMarkup(createElement(GeburtstagKarte, { liste: [KIM], onGratulieren: () => {} }));
    expect(html).toContain("Glückwunsch senden");
    expect(html).not.toContain("geb-vorschlaege");
    expect(renderToStaticMarkup(createElement(GeburtstagKarte, { liste: [KIM], onGratulieren: () => {}, entwurf: { ma: KIM.ma, andere: ["a", "b", "c"] }, onVorschlag: () => {} }))).toBe(html);
  });
});

describe("④ KommTeam (Dispo) branché de la même façon ; la fiche", () => {
  const K = lies("../../modules/dispoteam/komm/KommTeam.jsx");
  it("AN : le clic remplit la saisie (gebSchreiben), l'envoi d'Alle porte l'id geb-… ; AUS : la ligne d'hier", () => {
    expect(K).toContain("if (gebSelbst) { gebSchreiben(p); return; }");
    expect(K).toContain("const geb = gebAktiv(), aId = geb ? geb.id : stabileId(alleId.current,");
    expect(K).toContain("vorlage={cur === FIX.alle && gebSelbst && gebEntw ? gebEntw.vorlage : null}");
    expect(K).toContain("if (vorlage && vorlage.n !== vorlageN) { setVorlageN(vorlage.n); setFokusN(vorlage.n); setBearb(null); setText(vorlage.text); }");
    expect(K).toContain("fokusAmEnde({ current: el })");
    expect(K).toContain("alleSendenSchritt({ server, zustand: alleZ, text: glueckwunschText(p), id: glueckwunschId(p, gebTag, ichK) })");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const gs = K.slice(K.indexOf("const gebSchreiben"), K.indexOf("const gebVorschlagNehmen"));
    expect(gs).not.toMatch(/alleSenden|kommServer/);   // le clic n'écrit rien
  });
  it("la fiche dit la clé, AUS, l'allumage et le retour", () => {
    const f = lies("../../../docs/schalter/chat-glueckwunsch-selbst-1119.md");
    expect(f).toContain("chat:glueckwunsch_selbst_1119");
    expect(f).toContain("AUS");
    expect(f).toContain("value - 'chat:glueckwunsch_selbst_1119'");
  });
});
