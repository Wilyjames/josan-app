// ============================================================
//  PERF 03.11 · CORRECTIONS DU COORDINATEUR.
//  ① Material / Mg. / Box / Standort : aucune saisie ne se perd — taper puis
//     changer de vue SANS blur enregistre la valeur ; l'arrière-plan et la
//     pause de frappe aussi (une écriture, pas une par touche).
//  ② Lage, Beifahrer, bouton Josan : leur tic de minute est LOCAL — une
//     minute de plus, et ce qu'ils affichent suit l'heure.
//
//  Pas de DOM dans ces bancs : un petit moteur de hooks (useState, useRef,
//  useEffect, useId) joue le composant VRAI, ses effets et son démontage.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

function moteur() {
  const rt = { hooks: [], i: 0, effets: [], aufraeumen: new Map(), schmutzig: false };
  const api = {
    useState(init) {
      const i = rt.i++;
      if (!(i in rt.hooks)) rt.hooks[i] = { v: typeof init === "function" ? init() : init };
      const h = rt.hooks[i];
      return [h.v, (n) => { h.v = typeof n === "function" ? n(h.v) : n; rt.schmutzig = true; }];
    },
    useRef(init) { const i = rt.i++; if (!(i in rt.hooks)) rt.hooks[i] = { current: init }; return rt.hooks[i]; },
    useId() { rt.i++; return "id"; },
    useEffect(fn, deps) {
      const i = rt.i++;
      const alt = rt.hooks[i];
      const neu = !alt || !deps || deps.length !== alt.deps.length || deps.some((d, k) => !Object.is(d, alt.deps[k]));
      rt.hooks[i] = { deps: deps || [] };
      if (neu) rt.effets.push({ i, fn });
    },
  };
  let komponente, props, baum;
  const effekte = () => {
    const l = rt.effets; rt.effets = [];
    for (const { i, fn } of l) {
      const alt = rt.aufraeumen.get(i); if (typeof alt === "function") alt();
      rt.aufraeumen.set(i, fn());
    }
  };
  const rendern = () => {
    let runde = 0;
    do { rt.schmutzig = false; rt.i = 0; baum = komponente(props); effekte(); } while (rt.schmutzig && ++runde < 10);
    return baum;
  };
  return {
    api,
    montieren(k, p) { komponente = k; props = p; return rendern(); },
    neu(p) { if (p) props = p; return rendern(); },
    nachTimer() { if (rt.schmutzig) rendern(); return baum; },
    demontieren() { for (const f of rt.aufraeumen.values()) if (typeof f === "function") f(); rt.aufraeumen.clear(); },
  };
}

async function mitMoteur() {
  const m = moteur();
  vi.doMock("react", async (orig) => ({ ...(await orig()), ...m.api }));
  return m;
}

afterEach(() => { vi.doUnmock("react"); vi.resetModules(); vi.unstubAllGlobals(); vi.useRealTimers(); });

const eingabe = (baum) => [].concat(baum.props.children).find((k) => k && k.type === "input");
const tippe = (m, text) => { eingabe(m.neu()).props.onChange({ target: { value: text }, nativeEvent: { inputType: "insertText" } }); return m.neu(); };

describe("① GeduldigesFeld `sichern` — le brouillon ne se perd pas", () => {
  it("taper puis changer de vue sans blur → la valeur est enregistrée (une fois)", async () => {
    const m = await mitMoteur();
    const { default: GeduldigesFeld } = await import("../../components/GeduldigesFeld.jsx");
    const ecrit = [];
    m.montieren(GeduldigesFeld, { value: "4", sichern: true, onCommit: (v) => ecrit.push(v) });
    eingabe(m.neu()).props.onFocus({});
    tippe(m, "41"); tippe(m, "412");
    expect(ecrit).toEqual([]);              // pendant la frappe : rien n'est écrit
    m.demontieren();                        // la vue change, le champ part sans blur
    expect(ecrit).toEqual(["412"]);
  });

  it("sans `sichern`, le comportement de la maison ne change pas (blur seul)", async () => {
    const m = await mitMoteur();
    const { default: GeduldigesFeld } = await import("../../components/GeduldigesFeld.jsx");
    const ecrit = [];
    m.montieren(GeduldigesFeld, { value: "", onCommit: (v) => ecrit.push(v) });
    eingabe(m.neu()).props.onFocus({});     // sans focus, une valeur posée d'un coup s'écrit tout de suite (r35 B3)
    tippe(m, "Bake");
    m.demontieren();
    expect(ecrit).toEqual([]);
  });

  it("la page passe en arrière-plan (visibilitychange → hidden) : envoi", async () => {
    const ecouteurs = {};
    vi.stubGlobal("document", { hidden: false, addEventListener: (t, f) => { ecouteurs[t] = f; }, removeEventListener: () => {} });
    const m = await mitMoteur();
    const { default: GeduldigesFeld } = await import("../../components/GeduldigesFeld.jsx");
    const ecrit = [];
    m.montieren(GeduldigesFeld, { value: "", sichern: true, onCommit: (v) => ecrit.push(v) });
    eingabe(m.neu()).props.onFocus({});
    tippe(m, "Lager 3");
    expect(ecrit).toEqual([]);
    document.hidden = true; ecouteurs.visibilitychange();
    m.nachTimer();
    expect(ecrit).toEqual(["Lager 3"]);
    m.demontieren();                        // déjà envoyé : pas une seconde fois
    expect(ecrit).toEqual(["Lager 3"]);
  });

  it("pause de frappe (800 ms) : UNE écriture pour toute la rafale", async () => {
    vi.useFakeTimers();
    const m = await mitMoteur();
    const { default: GeduldigesFeld } = await import("../../components/GeduldigesFeld.jsx");
    const ecrit = [];
    m.montieren(GeduldigesFeld, { value: "", sichern: true, pauseMs: 800, onCommit: (v) => ecrit.push(v) });
    eingabe(m.neu()).props.onFocus({});
    for (const t of ["1", "12", "123", "1234"]) { tippe(m, t); vi.advanceTimersByTime(200); }
    expect(ecrit).toEqual([]);
    vi.advanceTimersByTime(800); m.nachTimer();
    expect(ecrit).toEqual(["1234"]);
    m.demontieren();
    expect(ecrit).toEqual(["1234"]);
  });

  it("un refus de la porte garde le texte et n'écrit pas", async () => {
    const { entwurfSichern } = await import("../../hooks/useEntwurfSicherung.js");
    const z = { text: "x", extern: "", refus: "", hinweis: "", urteile: 0, schreibungen: [], meldungen: [] };
    expect(entwurfSichern(z, { pruefen: () => "Monat gesperrt" }).wert).toBe(null);
    expect(entwurfSichern(z, {}).wert).toBe("x");
    expect(entwurfSichern({ ...z, text: "" }, {})).toBe(null);
  });

  it("App.jsx : les quatre champs Material portent `sichern pauseMs={800}`", () => {
    for (const f of ["name", "menge", "boxen", "standort"])
      expect(APP).toContain(`sichern pauseMs={800} onCommit={v=>setPlanMaterial(bi,mi,"${f}",v)}/>`);
  });
});

describe("② le tic de minute LOCAL — Lage, Beifahrer, bouton Josan", () => {
  it("MinutenTakt : une minute de plus, l'heure affichée change", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-10-30T06:40:00+01:00"));
    const m = await mitMoteur();
    const { MinutenTakt } = await import("../../hooks/MinutenTakt.js");
    const uhr = () => new Date().toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
    expect(m.montieren(MinutenTakt, { render: uhr })).toBe("06:40");
    vi.advanceTimersByTime(60000);
    expect(m.nachTimer()).toBe("06:41");
    m.demontieren();
  });

  it("la bande Josan : le Beifahrer est recalculé à la minute, la valeur du parent gagne dès qu'il rend", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-10-30T06:40:00+01:00"));
    const m = await mitMoteur();
    const { JosanBandImTakt } = await import("../../hooks/MinutenTakt.js");
    const frisch = () => ({ gelesen: true, saetze: [{ text: new Date().toISOString() }] });
    const vomParent = frisch();
    let el = m.montieren(JosanBandImTakt, { beifahrer: vomParent, frisch, kompakt: true });
    expect(el.props.beifahrer).toBe(vomParent);
    expect(el.props.kompakt).toBe(true);
    vi.advanceTimersByTime(60000);
    el = m.nachTimer();
    expect(el.props.beifahrer.saetze[0].text).toBe(new Date("2026-10-30T05:41:00Z").toISOString());
    const neuerParent = frisch();
    el = m.neu({ beifahrer: neuerParent, frisch });
    expect(el.props.beifahrer).toBe(neuerParent);
    m.demontieren();
  });

  it("App.jsx : la Lage, les deux bandes et le bouton Josan ont leur tic ; le menu reste mémorisé", () => {
    expect(APP).toMatch(/\{view==="lage"&&<MinutenTakt render=\{\(\)=>\{const lageDaten=.*const lageAlt=\(teil=null\)=><div data-anker=\{teil==="rest"\?"lage\.tor-rest":"lage\.tor"\}>.*/);   // S5-LAGE (23.12) : les deux Lagen, l'ancienne et la neuve, dans le même tic
    expect((APP.match(/<JosanBand beifahrer=\{josanBeifahrer\} onGesehen=\{bandZahl\.onGesehen\} frisch=\{lageNeu\?bandNeu:beifahrerJetzt\}/g) || []).length).toBe(2);
    // RECALAGE MOTIVÉ — T44 · 41 SM-04 : l'appel est enveloppé par
    // `bandMitVorwarnen(...)` (clé `josan.vorwarnen`, AUS). L'assertion est
    // RENFORCÉE : elle épingle toujours que la bande est calculée à la
    // demande par `beifahrerFuer`, ET nomme maintenant l'enveloppe. Un
    // appel direct, sans enveloppe, la ferait tomber.
    expect(APP).toContain("const beifahrerJetzt=()=>bandMitVorwarnen(beifahrerFuer(");
    expect(APP).toContain('{allow.includes("assistent")&&<MinutenTakt render={()=>{');
    expect(APP).toContain("return(<GemerkterTeil key={grp} deps={[grp,");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
