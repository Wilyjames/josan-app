// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — BANC DE LA PORTE ET DU CADRE (clé josan:wily_plattform_1224 ; agent APP).
//   ① la clé : absente ou autre valeur = AUS ; « an » = AN ; le banc peut la forcer ;
//   ② les onglets : ids, ordre, ancres ;
//   ③ AUS = hier : `<WilyTor Feld={AssistentFrage} …>` rend le HTML de `<AssistentFrage …>` seul, à l'octet ; aucun `.wpl` ;
//   ④ AN : `.wpl[data-wpl="start"]`, les huit onglets avec leurs ancres, départ `gespraech` avec `startText` ; dans le cadre,
//      l'écran de Wily sans sa tête, sans sa barre, sans l'interrupteur KI ; sur `start` et `smart`, seulement le champ et son pied ;
//      l'ordre : Kopf · Wily · Inhalt — sur `smart` et `auftraege` : Kopf · Inhalt · Wily, et une seule liste des ordres ;
//   ⑤ l'état du cadre (zustand.js) : `stellen()` envoie la question et passe sur l'Unterhaltung, `onReiter` suit, « Stadt » n'est
//      pas un état, la même réponse ne redessine rien ;
//   ⑥ le contrat `ctx` : les 16 clés du plan, ni plus ni moins, avec leurs sortes ;
//   ⑦ le montage : une seule ligne d'App.jsx porte `WilyTor`, les trois autres montages d'AssistentFrage ne changent pas ;
//   ⑧ le retour : on quitte un onglet, la plateforme se démonte, on revient, l'onglet est encore là ; une nouvelle ouverture de l'app
//      commence sur « Start » ;
//   ⑨ l'heure de `ctx` avance avec l'horloge : « Start » reste ouvert des heures.
//   ⑩ une phrase écrite pendant l'attente arrive dans le vrai champ, une question envoyée part une fois.
//  Monde : s8-welt (inventé). Rendu par renderToStaticMarkup, sans navigateur. Le cadre vu dans la vraie app : le banc commun
//  (scripts/planspiel-abnahme-1222/bank.mjs), hors de ce fichier.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import React, { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import AssistentFrage from "../../assistent/components/AssistentFrage.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { welt as s8Welt, EINSATZLEITUNG, MALIK, woche } from "../../../lib/assistent/__tests__/s8-welt.js";
import { WILY_PLATTFORM_SCHALTER, wilyPlattformAn, wilyPlattformSetzen } from "../schalter.js";
import { REITER, ANKER } from "../reiter.js";
import { anfang, schritt } from "../zustand.js";
import { WilyTor } from "../index.js";
import Plattform from "../Plattform.jsx";
import { ctxBauen } from "../ctx.js";

const JETZT = new Date(2026, 8, 28, 19, 5);   // lundi de la KW 40 du monde de banc, le soir
const KONTEXT = { drole: EINSATZLEITUNG.drole, person: { ...EINSATZLEITUNG.person }, kontoId: "konto-banc", schreibRechte: null };
const TUEREN = { gehZu: () => true };
const WELT = () => s8Welt({ jetzt: JETZT });
const basis = (extra = {}) => ({ gross: true, sprache: "de", kontext: KONTEXT, welt: WELT, fileWelt: () => null, aufschuebe: [], meldungen: [], speicher: null, jetzt: JETZT, tueren: TUEREN, ...extra });
const cadre = (extra) => r(h(Plattform, { Feld: AssistentFrage, ...basis(extra) }));
/** Le cadre monté à la main : son état, ses effets, son démontage (renderToStaticMarkup ne joue pas les effets ; le dépôt n'a pas de DOM).
 *  Même méthode que projekte/__tests__/rev-projekte-1111-flach.js, avec la mémoire des hooks en plus. */
function montage(Comp, extra = {}) {
  const I = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, props = { Feld: AssistentFrage, ...basis(extra) }, zellen = []; let i = 0, baum = null;
  const gleich = (a, b) => !!a && !!b && a.length === b.length && a.every((x, k) => Object.is(x, b[k]));
  const H = {
    useReducer: (f, a, init) => { const n = i++; zellen[n] ||= { wert: init ? init(a) : a }; return [zellen[n].wert, (e) => { zellen[n].wert = f(zellen[n].wert, e); lauf(); }]; },
    useCallback: (f, d) => { const n = i++; if (!zellen[n] || !gleich(zellen[n].d, d)) zellen[n] = { d, wert: f }; return zellen[n].wert; },
    useState: (a) => { const n = i++; zellen[n] ||= { wert: typeof a === "function" ? a() : a }; return [zellen[n].wert, (x) => { zellen[n].wert = typeof x === "function" ? x(zellen[n].wert) : x; lauf(); }]; },
    useRef: (a) => { const n = i++; zellen[n] ||= { ref: { current: a } }; return zellen[n].ref; },
    useEffect: (f, d) => { const n = i++, alt = zellen[n]; if (!alt || !gleich(alt.d, d)) zellen[n] = { d, neu: f, weg: alt ? alt.weg : null }; },
    useLayoutEffect: (f, d) => H.useEffect(f, d),
  };
  function lauf() {
    const davor = I.H; i = 0; I.H = H; try { baum = Comp(props); } finally { I.H = davor; }
    for (const z of zellen) if (z.neu) { if (z.weg) z.weg(); const f = z.neu; z.neu = null; z.weg = f() || null; }
  }
  lauf();
  const stueck = (key) => baum.props.children.find((x) => x.key === key).props;
  return { reiter: () => baum.props["data-wpl"], folge: () => baum.props.children.map((x) => x.key), kopf: () => stueck("kopf"), wily: () => stueck("wily"), inhalt: () => stueck("inhalt"), zu: () => zellen.forEach((z) => z.weg && z.weg()) };
}
const wily = (extra) => r(h(AssistentFrage, basis(extra)));

afterEach(() => { schalterLeserSetzen(null); wilyPlattformSetzen(null); });

describe("① la clé josan:wily_plattform_1224", () => {
  it("absente, autre valeur, carte illisible : AUS", () => {
    for (const karte of [null, () => ({}), () => ({ [WILY_PLATTFORM_SCHALTER]: "ein" }), () => ({ [WILY_PLATTFORM_SCHALTER]: true }), () => { throw new Error("carte illisible"); }]) {
      schalterLeserSetzen(karte);
      expect(wilyPlattformAn()).toBe(false);
    }
  });
  it("« an » : AN ; le banc force, puis rend la main à la carte", () => {
    schalterLeserSetzen(() => ({ [WILY_PLATTFORM_SCHALTER]: "an" }));
    expect(wilyPlattformAn()).toBe(true);
    wilyPlattformSetzen(false); expect(wilyPlattformAn()).toBe(false);
    wilyPlattformSetzen(null); expect(wilyPlattformAn()).toBe(true);
    schalterLeserSetzen(() => ({})); wilyPlattformSetzen(true); expect(wilyPlattformAn()).toBe(true);
  });
});

describe("② les onglets", () => {
  it("huit onglets, dans l'ordre du plan ; « Digitaler Zwilling » (id « stadt ») est une porte ; « Verlauf » et « Favoriten » à droite", () => {
    expect(REITER.map((x) => x.id)).toEqual(["start", "heute", "gespraech", "smart", "stadt", "auftraege", "verlauf", "favoriten"]);
    expect(REITER.map((x) => x.label)).toEqual(["Start", "Heute", "Unterhaltung", "Smart", "Digitaler Zwilling", "Aufträge", "Verlauf", "Favoriten"]);
    expect(REITER.filter((x) => x.zahl).map((x) => x.id)).toEqual(["heute", "smart"]);
    expect(REITER.filter((x) => x.tuer).map((x) => x.id)).toEqual(["stadt"]);
    expect(REITER.filter((x) => x.rechts).map((x) => x.id)).toEqual(["verlauf", "favoriten"]);
    expect(ANKER("heute")).toBe("assistent.reiter-heute");
  });
  it("aucun mot « Stadt » à l'écran : la porte s'appelle comme la pilule (ordre du Chef, 24.12.2026)", () => {
    const quellen = (ordner) => fs.readdirSync(ordner, { withFileTypes: true }).flatMap((e) => (e.name === "__tests__" ? [] : e.isDirectory() ? quellen(new URL(e.name + "/", ordner)) : /\.jsx?$/.test(e.name) ? [new URL(e.name, ordner)] : []));
    const worte = quellen(new URL("../", import.meta.url)).flatMap((u) => [...fs.readFileSync(u, "utf8").matchAll(/tt\(\s*(["'`])(.*?)\1/g)].map((m) => m[2]));
    expect(worte.length).toBeGreaterThan(20);
    expect(worte.filter((w) => /\bStadt\b/.test(w))).toEqual([]);
    expect(cadre()).toContain("Zwilling öffnen");
  });
});

describe("③ AUS = l'écran d'hier", () => {
  const FAELLE = {
    "écran entier": basis(),
    "écran entier, question de l'hôte": basis({ startText: "Was fehlt heute?" }),
    "écran entier, sans profil": basis({ kontext: null }),
    "champ (Wochenplan, tiroir)": basis({ gross: false, beispiele: ["tageslage", "wer_kann", "ln_vorbereiten"] }),
    "« Heute » du Mitarbeiter": basis({ gross: false, beispiele: ["was_fehlt"], maWochen: [woche()], kontext: { drole: null, person: { ...MALIK.person } } }),
  };
  for (const [name, props] of Object.entries(FAELLE)) {
    it(`${name} : WilyTor rend AssistentFrage lui-même`, () => {
      schalterLeserSetzen(() => ({}));
      const tor = r(h(WilyTor, { Feld: AssistentFrage, ...props })), allein = r(h(AssistentFrage, props));
      expect(allein.length).toBeGreaterThan(200);
      expect(tor).toBe(allein);
      expect(tor).not.toContain("wpl");
    });
  }
  it("sans les props neuves, l'écran de Wily garde sa tête, sa barre et son onglet de départ", () => {
    const html = wily();
    expect(html).toContain('class="ja-buehne"'); expect(html).toContain('class="ja-reiter"'); expect(html).toContain('data-anker="assistent.faden"');
  });
});

describe("④ AN : le cadre autour de l'écran de Wily", () => {
  it("départ sur « start » : .wpl[data-wpl=start], huit onglets avec leurs ancres, le champ et son pied, pas de fil", () => {
    const html = cadre();
    expect(html.startsWith('<div class="wpl" data-wpl="start">')).toBe(true);
    for (const x of REITER) expect(html.split(`data-anker="${ANKER(x.id)}"`).length - 1, x.id).toBe(1);
    expect(html).toMatch(/data-anker="assistent\.reiter-start"[^>]*aria-pressed="true"|aria-pressed="true"[^>]*data-anker="assistent\.reiter-start"/);
    expect(html).toContain('data-anker="assistent.eingabe"'); expect(html).toContain('data-anker="assistent.fragen"'); expect(html).toContain('class="ja-fuss"');
    expect(html).not.toContain('data-anker="assistent.faden"');
    expect(html).not.toContain('data-anker="assistent.buehne"');
    expect(html.split('data-anker="assistent.feld"').length - 1).toBe(1);
  });
  it("avec une question de l'hôte (startText) : départ dans l'Unterhaltung, la question est dans le champ", () => {
    const html = cadre({ startText: "Was fehlt heute?" });
    expect(html.startsWith('<div class="wpl" data-wpl="gespraech">')).toBe(true);
    expect(html).toContain('data-anker="assistent.faden"'); expect(html).toContain('value="Was fehlt heute?"');
  });
  it("l'écran de Wily dans le cadre : ni tête, ni barre, ni interrupteur KI ; un onglet inconnu ne montre que le champ", () => {
    const innen = (reiter) => wily({ ohneKopf: true, ohneReiter: true, ohneKi: true, reiter, onReiter: () => {} });
    for (const id of ["start", "smart"]) {
      const html = innen(id);
      expect(html).not.toContain("ja-buehne"); expect(html).not.toContain("ja-reiter");
      for (const a of ["faden", "favoriten", "verlauf", "beispiele", "heute"]) expect(html, `${id} · ${a}`).not.toContain(`data-anker="assistent.${a}"`);
      expect(html).toContain('data-anker="assistent.eingabe"'); expect(html).toContain('class="ja-fuss"');
    }
    expect(innen("gespraech")).toContain('data-anker="assistent.faden"');
    expect(innen("verlauf")).toContain('data-anker="assistent.verlauf"');
    expect(innen("favoriten")).toContain('data-anker="assistent.favoriten"');
    const abFaden = (s) => s.slice(s.indexOf('<div class="ja-faden"'));
    expect(abFaden(innen("gespraech"))).toBe(abFaden(wily()));   // sous la barre, le fil et le champ sont ceux d'hier
  });
  it("« Smart » et « Aufträge » : la pièce de la plateforme, puis le champ de Wily ; jamais deux listes des ordres", () => {
    const m = montage(Plattform);
    expect(m.folge()).toEqual(["kopf", "wily", "inhalt"]);
    m.kopf().setReiter("smart"); expect(m.folge()).toEqual(["kopf", "inhalt", "wily"]); expect(m.wily().reiter).toBe("smart");
    m.kopf().setReiter("auftraege"); expect(m.folge()).toEqual(["kopf", "inhalt", "wily"]); expect(m.inhalt().reiter).toBe("auftraege");
    const html = wily({ ohneKopf: true, ohneReiter: true, ohneKi: true, reiter: m.wily().reiter, onReiter: () => {} });
    expect(html).not.toContain('data-anker="assistent.auftraege"'); expect(html).toContain('data-anker="assistent.eingabe"');
    expect(wily({ ohneKopf: true, ohneReiter: true, reiter: "auftraege", onReiter: () => {} })).toContain('data-anker="assistent.auftraege"');   // sous son nom, sa liste d'hier serait là
    m.inhalt().stellen("Nimm Enno und schreib es ihm.", { entwurfId: "a7" });   // « Ansehen » d'un brouillon
    expect(m.reiter()).toBe("gespraech"); expect(m.wily()).toMatchObject({ reiter: "gespraech", startFrage: { text: "Nimm Enno und schreib es ihm.", entwurfId: "a7" } });
    m.kopf().setReiter("start"); m.zu();
  });
  it("sans briefing (ohneBriefing) : le fil commence vide", () => {
    expect(wily()).toContain('data-anker="assistent.briefing"');
    expect(wily({ ohneBriefing: true })).not.toContain('data-anker="assistent.briefing"');
  });
});

describe("⑤ l'état du cadre", () => {
  it("départ : « start » ; l'Unterhaltung avec une question de l'hôte", () => {
    expect(anfang("")).toEqual({ reiter: "start", frage: null, antwort: null });
    expect(anfang("Was fehlt heute?").reiter).toBe("gespraech");
  });
  it("stellen() envoie la question et passe sur l'Unterhaltung ; un autre t à chaque fois ; une phrase vide ne fait rien", () => {
    const z0 = anfang("");
    const z1 = schritt(z0, { art: "frage", satz: "  Wer fehlt morgen?  " });
    expect(z1).toEqual({ reiter: "gespraech", frage: { text: "Wer fehlt morgen?", t: 1 }, antwort: null });
    const z2 = schritt(schritt(z1, { art: "reiter", id: "smart" }), { art: "frage", satz: "Wer fehlt morgen?" });
    expect(z2.reiter).toBe("gespraech"); expect(z2.frage).toEqual({ text: "Wer fehlt morgen?", t: 2 });
    expect(schritt(z2, { art: "frage", satz: "Nimm Enno und schreib es ihm.", entwurfId: "a7" }).frage).toEqual({ text: "Nimm Enno und schreib es ihm.", t: 3, entwurfId: "a7" });   // un brouillon qui attend revient avec son « Ja »
    for (const leer of ["", "   ", null, undefined]) expect(schritt(z2, { art: "frage", satz: leer })).toBe(z2);
  });
  it("l'onglet suit (clic dans la barre, ou AssistentFrage par onReiter) ; « Stadt » et un id inconnu ne sont pas des états", () => {
    let z = anfang("");
    for (const id of ["heute", "gespraech", "smart", "auftraege", "verlauf", "favoriten", "start"]) { z = schritt(z, { art: "reiter", id }); expect(z.reiter).toBe(id); }
    for (const id of ["stadt", "irgendwas", null]) expect(schritt(z, { art: "reiter", id })).toBe(z);
    expect(schritt(z, { art: "reiter", id: "start" })).toBe(z);
  });
  it("la réponse de Wily se garde ; la même réponse ne redessine rien", () => {
    const x = { id: "a1", frage: "Wer fehlt morgen?", art: "antwort", text: "Morgen fehlt niemand.", befehl: null };
    const z1 = schritt(anfang(""), { art: "antwort", x });
    expect(z1.antwort).toBe(x);
    expect(schritt(z1, { art: "antwort", x: { ...x } })).toBe(z1);
    expect(schritt(z1, { art: "antwort", x: { ...x, text: "Morgen fehlt 1 Person." } }).antwort.text).toBe("Morgen fehlt 1 Person.");
    expect(schritt(z1, { art: "antwort", x: null })).toBe(z1);
  });
  it("dans le cadre, l'ordre est Kopf · Wily · Inhalt", () => {
    const html = cadre();
    expect(html.indexOf(`data-anker="${ANKER("start")}"`)).toBeLessThan(html.indexOf('data-anker="assistent.feld"'));
  });
});

describe("⑥ le contrat ctx", () => {
  const VERTRAG = ["reiter", "setReiter", "stellen", "name", "gruss", "beruf", "kontext", "welt", "fileWelt", "aufschuebe", "meldungen", "jetzt", "tueren", "sprache", "tt", "letzteAntwort"];
  const bau = (extra = {}) => ctxBauen({ props: basis(extra), reiter: "start", setReiter: () => {}, stellen: () => {}, letzteAntwort: null });
  it("les clés du plan, ni plus ni moins", () => { expect(Object.keys(bau()).sort()).toEqual([...VERTRAG].sort()); });
  it("les sortes : fonctions, textes passés par tt, le monde lu à l'instant", () => {
    const c = bau();
    for (const f of ["setReiter", "stellen", "welt", "fileWelt", "tt"]) expect(typeof c[f], f).toBe("function");
    expect(c.reiter).toBe("start"); expect(c.sprache).toBe("de"); expect(c.letzteAntwort).toBe(null);
    expect(c.name).toBe("Erika"); expect(c.gruss).toBe("Guten Abend"); expect(c.beruf).toMatch(/^Dein Assistent/);
    expect(c.kontext).toBe(KONTEXT); expect(c.tueren).toBe(TUEREN); expect(c.aufschuebe).toEqual([]); expect(c.meldungen).toEqual([]);
    expect(c.jetzt.getTime()).toBe(JETZT.getTime());
    expect(c.welt().data.weeks.length).toBe(1); expect(c.welt().jetzt).toBe(JETZT); expect(c.fileWelt()).toBe(null);
  });
  it("sans profil ni personne : des textes vides ou neutres, jamais une erreur", () => {
    const c = bau({ kontext: null, welt: null, fileWelt: null, tueren: null });
    expect(c.name).toBe(""); expect(typeof c.beruf).toBe("string"); expect(c.welt()).toBe(null); expect(c.fileWelt()).toBe(null);
  });
});

describe("⑦ le montage dans la coque", () => {
  const APP = fs.readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
  it("la vue « assistent » passe par WilyTor, avec le composant de l'hôte ; rien d'autre ne change", () => {
    const tor = APP.filter((z) => z.includes('data-anker="assistent.tor"'));
    expect(tor.length).toBe(1);
    expect(tor[0]).toContain('<div data-anker="assistent.tor"><WilyTor Feld={AssistentFrage} gross ki={kiUmschreiben} sprache={LANG} key={assistentStart.t} startText={assistentStart.text} ');
    expect(APP.filter((z) => z.includes("<WilyTor")).length).toBe(1);
    expect(APP.filter((z) => z.includes('from "../modules/wilyPlattform1224/index.js"')).length).toBe(1);
    expect(APP.filter((z) => /<AssistentFrage(Spaet)? /.test(z)).length).toBe(3);   // le tiroir, le Wochenplan, « Heute » du Mitarbeiter
  });
});

describe("⑧ on part, on revient", () => {
  const frisch = async () => { vi.resetModules(); return (await import("../Plattform.jsx")).default; };   // une ouverture de l'app : les modules se chargent, aucun onglet quitté
  it("un onglet quitté est encore là quand la plateforme se remonte ; une question de l'hôte passe avant", async () => {
    const Rahmen = await frisch(), a = montage(Rahmen);
    expect(a.reiter()).toBe("start");
    a.kopf().setReiter("smart"); a.zu();                      // « Übernehmen » ouvre la feuille de l'app : l'écran de Wily se démonte
    const b = montage(Rahmen); expect(b.reiter()).toBe("smart");
    b.wily().onReiter("heute"); b.zu();                       // AssistentFrage a changé d'onglet lui-même
    const c = montage(Rahmen); expect(c.reiter()).toBe("heute"); c.zu();
    expect(montage(Rahmen, { startText: "Was fehlt heute?" }).reiter()).toBe("gespraech");
  });
  it("une nouvelle ouverture de l'app commence sur « Start »", async () => {
    const a = montage(await frisch()); a.kopf().setReiter("smart"); a.zu();
    expect(montage(await frisch()).reiter()).toBe("start");
  });
});

describe("⑩ ce qui est écrit pendant l'attente (teile/Warten.jsx) arrive dans le vrai champ", () => {
  const mit = async (vorfeld, extra = {}) => { vi.resetModules(); const m = montage((await import("../Plattform.jsx")).default, { vorfeld: { text: "", gesendet: false, fokus: false, ...vorfeld }, ...extra }), aus = { reiter: m.reiter(), start: m.wily().startText, frage: m.wily().startFrage }; m.zu(); return aus; };
  it("une phrase commencée reste dans le champ, sur « Start », et ne part pas", async () => { expect(await mit({ text: "Wer fehlt mor" })).toEqual({ reiter: "start", start: "Wer fehlt mor", frage: null }); });
  it("une question envoyée part une fois, dans l'Unterhaltung ; le champ est vide", async () => { const x = await mit({ text: "  Wer fehlt morgen? ", gesendet: true }); expect(x).toMatchObject({ reiter: "gespraech", start: "", frage: { text: "Wer fehlt morgen?" } }); });
  it("rien d'écrit, ou envoyé vide : l'écran d'hier ; une question de l'hôte passe avant une phrase commencée", async () => {
    expect((await mit({})).frage).toBe(null); expect(await mit({ text: "  ", gesendet: true })).toMatchObject({ reiter: "start", frage: null });
    expect(await mit({ text: "Wer fehlt mor" }, { startText: "Was fehlt heute?" })).toMatchObject({ reiter: "gespraech", start: "Was fehlt heute?" });
  });
  it("le curseur suit la personne ; il ne la ramène pas si elle est déjà ailleurs", async () => {
    const feld = { value: "Wer fehlt mor", focus: vi.fn(), setSelectionRange: vi.fn() }, body = {}, seite = (wo) => vi.stubGlobal("document", { body, activeElement: wo, getElementById: (id) => (id === "assistent-eingabe" ? feld : null), documentElement: {}, addEventListener() {}, removeEventListener() {} });
    try {
      seite(body); await mit({ text: "Wer fehlt mor", fokus: true }); expect(feld.focus).toHaveBeenCalledTimes(1); expect(feld.setSelectionRange).toHaveBeenCalledWith(13, 13);
      await mit({ text: "Wer fehlt mor" }); seite({}); await mit({ text: "Wer fehlt mor", fokus: true }); expect(feld.focus).toHaveBeenCalledTimes(1);
    } finally { vi.unstubAllGlobals(); }
  });
});

describe("⑨ l'heure avance", () => {
  afterEach(() => { vi.useRealTimers(); });
  it("une minute passe : le salut et l'heure de `ctx` suivent, l'onglet reste ; la plateforme partie, l'horloge s'arrête", () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 24, 10, 59, 30) }); const m = montage(Plattform, { jetzt: undefined }), vor = m.kopf().gruss;
    m.kopf().setReiter("smart"); vi.advanceTimersByTime(60000);
    expect([vor, m.kopf().gruss, m.reiter()]).toEqual(["Guten Morgen", "Guten Tag", "smart"]); expect(m.inhalt().jetzt).toEqual(new Date(2026, 11, 24, 11, 0, 30));
    m.zu(); expect(vi.getTimerCount()).toBe(0);
  });
});
