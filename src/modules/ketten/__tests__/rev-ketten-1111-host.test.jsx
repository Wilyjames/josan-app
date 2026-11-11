// ============================================================
//  REVUE DU DOMAINE « ketten » (11.11.2026) — L'HÔTE, PAR SES GESTES.
//  Même gabarit que mod-ketten-1111-host : les hooks de React remplacés par
//  un petit registre, l'hôte appelé comme une fonction, les VRAIS
//  gestionnaires lus dans l'arbre rendu, la vraie porte (magasin de démo).
//   ① deux taps du même rendu (double tap) n'envoient qu'UN appel à la porte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const H = { st: [], i: 0, eff: [], ei: 0, faellig: [], schmutzig: false };
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => {
    const k = H.i++;
    if (!(k in H.st)) H.st[k] = typeof init === "function" ? init() : init;
    return [H.st[k], (v) => {
      const neu = typeof v === "function" ? v(H.st[k]) : v;
      if (!Object.is(neu, H.st[k])) { H.st[k] = neu; H.schmutzig = true; }
    }];
  };
  const useEffect = (fn, deps) => {
    const k = H.ei++;
    const alt = H.eff[k];
    const gleich = alt && deps && alt.deps && deps.length === alt.deps.length
      && deps.every((d, j) => Object.is(d, alt.deps[j]));
    if (!gleich) H.faellig.push({ k, fn, deps });
  };
  const useCallback = (fn) => fn;
  const useMemo = (fn) => fn();
  return { ...R, useState, useEffect, useCallback, useMemo, default: { ...R.default, useState, useEffect, useCallback, useMemo } };
});

const { default: ErsatzKetteHost } = await import("../components/ErsatzKetteHost.jsx");
const { default: ErsatzVorbereiten } = await import("../components/ErsatzVorbereiten.jsx");
const { kettenRepository: K } = await import("../../../lib/ketten/repository.js");
const { MEM, setDemo, sSet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { _resetDemo } = await import("../../notifications/repository.js");
const { planungRepository } = await import("../../../data/repositories/planung.js");

const TAG = "KW40-26";
const VON = "Gerda Muster";
const DROLE = "einsatzleiter";
const welt = () => ({ tag: TAG, monday: "2026-09-28",
  blocks: [{ titles: ["", "", "", "", "Musterstadt", "", ""],
    days: [{}, {}, {}, {}, { sid: "sid-muster-1", uhrzeit: "22:00-06:00" }, {}, {}],
    pers: [{ perDay: [{}, {}, {}, {}, { gemeldet: "Karim Muster", maId: "ma-karim", funktion: "150 SA" }, {}, {}] }] }] });

function rendre(props) {
  let t, n = 0;
  do { H.schmutzig = false; H.i = 0; H.ei = 0; H.faellig = []; t = ErsatzKetteHost(props); } while (H.schmutzig && ++n < 10);
  for (const e of H.faellig) {
    const alt = H.eff[e.k];
    if (alt && typeof alt.ab === "function") alt.ab();
    H.eff[e.k] = { deps: e.deps, ab: e.fn() };
  }
  return t;
}
const kinder = (n) => (n && n.props ? [].concat(n.props.children ?? []) : []);
function trouve(n, vrai) {
  if (!n || typeof n !== "object") return null;
  if (Array.isArray(n)) { for (const x of n) { const t = trouve(x, vrai); if (t) return t; } return null; }
  if (vrai(n)) return n;
  return trouve(kinder(n), vrai);
}
const schirm = (t) => trouve(t, (n) => n.type === ErsatzVorbereiten).props;
const ruhe = async () => { for (let i = 0; i < 25; i++) await new Promise((r) => setTimeout(r, 0)); };

let woche;
const props = () => ({ kontext: { weekTag: TAG, block: 0, tag: 4, pi: 0, abwesender: "Karim Muster",
  baustelle: "Musterstadt", datum: "2026-10-02", funktion: "150 SA" }, woche,
  befund: { kandidaten: ["Adel Muster"], gesperrt: null, nachgereiht: null },
  drole: DROLE, von: VON, darfEingeplant: () => true, toast: () => {}, onWoche: (w) => { woche = w; } });

beforeEach(async () => {
  H.st = []; H.eff = [];
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  await planungRepository.writeWeek(TAG, welt());
  woche = await planungRepository.readWeek(TAG);
  await sSet("state:antraege", [{ id: "antrag-muster-1", typ: "Urlaub", name: "Karim Muster", von: "2026-10-02", bis: "2026-10-02", status: "genehmigt" }]);
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-karim", name: "Karim Muster" }, { id: "ma-adel", name: "Adel Muster" }] });
  setVerlaufAkteur({ name: VON, drole: DROLE });
});
afterEach(() => { vi.restoreAllMocks(); setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("rev-ketten ① le double tap", () => {
  it("deux taps sur « Als Ersatz wählen » dans le même rendu : la porte n'est appelée qu'une fois", async () => {
    rendre(props()); await ruhe();
    const spy = vi.spyOn(K, "vorbereiten");
    const s = schirm(rendre(props()));
    const [a, b] = await Promise.all([s.onErsatzWaehlen("Adel Muster"), s.onErsatzWaehlen("Adel Muster")]);
    await ruhe();
    expect(spy).toHaveBeenCalledTimes(1);
    expect([a, b].filter((x) => x === false).length, "le second tap est écarté, pas envoyé").toBe(1);
  });

  it("deux taps sur « Ja geben » : un seul oui part ; après la réponse, un nouveau geste repasse", async () => {
    rendre(props()); await ruhe();
    await schirm(rendre(props())).onErsatzWaehlen("Adel Muster"); await ruhe();
    const spy = vi.spyOn(K, "freigeben");
    const s = schirm(rendre(props()));
    await Promise.all([s.onJa("plan_ersetzen"), s.onJa("plan_ersetzen")]);
    await ruhe();
    expect(spy).toHaveBeenCalledTimes(1);
    // Le verrou se relâche : le geste suivant n'est pas bloqué pour toujours.
    await schirm(rendre(props())).onJa("bestaetigung_anfordern"); await ruhe();
    expect(spy).toHaveBeenCalledTimes(2);
  });
});

// ============================================================
const { SchrittZurueckziehen } = await import("../components/KetteSteuerung.jsx");
const { sGet } = await import("../../../lib/storage.js");
const { KETTEN_ZURUECK_ANKER, KETTEN_ZURUECK_KNOPF_ANKER } = await import("../anker.js");

/** Rend un petit composant à états comme React (registre H, à part de l'hôte). */
function klein(Comp, p) {
  let t, n = 0;
  do { H.schmutzig = false; H.i = 0; H.ei = 0; t = Comp(p); } while (H.schmutzig && ++n < 10);
  return t;
}
const anker = (t, a) => trouve(t, (n) => n.props && n.props["data-anker"] === a);
const ancresDe = (t, acc = []) => {
  if (!t || typeof t !== "object") return acc;
  if (Array.isArray(t)) { t.forEach((x) => ancresDe(x, acc)); return acc; }
  if (t.props && t.props["data-anker"]) acc.push(t.props["data-anker"]);
  kinder(t).forEach((x) => ancresDe(x, acc));
  return acc;
};

describe("rev-ketten ② D-2 TRANCHÉ : « Zurückziehen » demande son oui et son motif", () => {
  it("un tap n'envoie rien : il ouvre la question ; sans motif le « Ja » reste gris ; le motif saisi part", async () => {
    H.st = [];
    const appels = [];
    const p = { code: "plan_ersetzen", onZurueckziehen: async (c, g) => { appels.push([c, g]); return true; } };
    let t = klein(SchrittZurueckziehen, p);
    const knopf = anker(t, KETTEN_ZURUECK_KNOPF_ANKER + "plan_ersetzen");
    expect(knopf, "le bouton de l'étape").toBeTruthy();
    knopf.props.onClick();
    expect(appels, "le premier tap n'appelle pas la porte").toEqual([]);
    t = klein(SchrittZurueckziehen, p);
    expect(anker(t, "kette.zurueckziehen-bestaetigen").props.disabled, "sans motif, pas de Ja").toBe(true);
    anker(t, "kette.zurueckziehen-grund").props.onChange({ target: { value: "  Fehlbuchung im Plan " } });
    t = klein(SchrittZurueckziehen, p);
    expect(anker(t, "kette.zurueckziehen-bestaetigen").props.disabled).toBe(false);
    for (const a of ancresDe(t)) expect(KETTEN_ZURUECK_ANKER.includes(a), `ancre déclarée : ${a}`).toBe(true);
    await anker(t, "kette.zurueckziehen-bestaetigen").props.onClick();
    expect(appels).toEqual([["plan_ersetzen", "Fehlbuchung im Plan"]]);
    t = klein(SchrittZurueckziehen, p);
    expect(anker(t, KETTEN_ZURUECK_KNOPF_ANKER + "plan_ersetzen"), "la question se referme").toBeTruthy();
  });

  it("« Nein » referme sans rien envoyer ; un refus de la porte garde la question ouverte et le motif", async () => {
    H.st = [];
    const appels = [];
    const p = { code: "plan_ersetzen", onZurueckziehen: async (c, g) => { appels.push([c, g]); return false; } };
    let t = klein(SchrittZurueckziehen, p);
    anker(t, KETTEN_ZURUECK_KNOPF_ANKER + "plan_ersetzen").props.onClick();
    t = klein(SchrittZurueckziehen, p);
    anker(t, "kette.zurueckziehen-abbrechen").props.onClick();
    t = klein(SchrittZurueckziehen, p);
    expect(appels).toEqual([]);
    anker(t, KETTEN_ZURUECK_KNOPF_ANKER + "plan_ersetzen").props.onClick();
    t = klein(SchrittZurueckziehen, p);
    anker(t, "kette.zurueckziehen-grund").props.onChange({ target: { value: "Irrtum" } });
    t = klein(SchrittZurueckziehen, p);
    await anker(t, "kette.zurueckziehen-bestaetigen").props.onClick();
    t = klein(SchrittZurueckziehen, p);
    expect(appels.length).toBe(1);
    expect(anker(t, "kette.zurueckziehen-grund").props.value, "le motif est gardé").toBe("Irrtum");
  });

  it("par l'hôte : le motif saisi arrive à la porte et au Verlauf, plus jamais le mot fixe « Zurückgezogen »", async () => {
    rendre(props()); await ruhe();
    await schirm(rendre(props())).onErsatzWaehlen("Adel Muster"); await ruhe();
    await schirm(rendre(props())).onJa("plan_ersetzen"); await ruhe();
    await schirm(rendre(props())).onSchrittAusfuehren("plan_ersetzen"); await ruhe();
    const spy = vi.spyOn(K, "schrittZurueckziehen");
    const ok = await schirm(rendre(props())).onSchrittZurueckziehen("plan_ersetzen", "Fehlbuchung im Plan"); await ruhe();
    expect(ok).toBe(true);
    expect(spy.mock.calls[0][0].grund).toBe("Fehlbuchung im Plan");
    const log = JSON.stringify(await sGet("state:eventlog", []));
    expect(log).toContain("Fehlbuchung im Plan");
  });

  it("par l'hôte : sans motif, la porte refuse, l'écran le dit, rien n'est défait", async () => {
    rendre(props()); await ruhe();
    await schirm(rendre(props())).onErsatzWaehlen("Adel Muster"); await ruhe();
    await schirm(rendre(props())).onJa("plan_ersetzen"); await ruhe();
    await schirm(rendre(props())).onSchrittAusfuehren("plan_ersetzen"); await ruhe();
    const ok = await schirm(rendre(props())).onSchrittZurueckziehen("plan_ersetzen", "   "); await ruhe();
    expect(ok).toBe(false);
    const t = rendre(props());
    expect(trouve(t, (n) => n.props && n.props["data-anker"] === "kette.host-refus")).toBeTruthy();
    expect(schirm(t).kette.schritte.find((s) => s.code === "plan_ersetzen").stand).toBe("erledigt");
  });
});

describe("rev-ketten ③ D-1 TRANCHÉ : la chaîne interrompue dit qu'elle ne se rouvre pas", () => {
  it("après « Kette abbrechen » par l'hôte : la mention, la phrase « nicht wieder geöffnet », et aucun geste", async () => {
    const { ABGEBROCHEN_WEITER } = await import("../wortlaut.js");
    const { KetteAbbrechen } = await import("../components/KetteSteuerung.jsx");
    const { KETTEN_ABGEBROCHEN_WEITER_ANKER } = await import("../anker.js");
    rendre(props()); await ruhe();
    await schirm(rendre(props())).onErsatzWaehlen("Adel Muster"); await ruhe();
    await schirm(rendre(props())).onJa("plan_ersetzen"); await ruhe();
    const ab = trouve(rendre(props()), (n) => n.type === KetteAbbrechen).props;
    expect(await ab.onAbbrechen("Schicht entfällt")).toBe(true); await ruhe();
    const t = rendre(props());
    const kette = schirm(t).kette;
    expect(kette.abgebrochen && kette.abgebrochen.grund).toBe("Schicht entfällt");
    H.st = [];
    const bloc = klein(KetteAbbrechen, { kette, drole: DROLE, onAbbrechen: () => true });
    const w = anker(bloc, KETTEN_ABGEBROCHEN_WEITER_ANKER);
    expect(w, "la phrase est posée").toBeTruthy();
    expect(kinder(w).join("")).toBe(ABGEBROCHEN_WEITER);
    expect(/[0-9]/.test(ABGEBROCHEN_WEITER), "aucun chiffre dans la phrase").toBe(false);
    for (const g of ["onJa", "onStart", "onSchrittAusfuehren", "onSchrittZurueckziehen", "onErsatzWaehlen"])
      expect(schirm(t)[g], g).toBeFalsy();
  });
});

describe("rev-ketten ④ deux homonymes aux Stammdaten : aucun identifiant choisi au hasard", () => {
  it("le dossier s'ouvre sans identifiant (la confirmation dira alors « nicht eindeutig »)", async () => {
    await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-karim", name: "Karim Muster" },
      { id: "ma-adel-1", name: "Adel Muster" }, { id: "ma-adel-2", name: "Adel  Muster" }] });
    rendre(props()); await ruhe();
    await schirm(rendre(props())).onErsatzWaehlen("Adel Muster"); await ruhe();
    const kette = schirm(rendre(props())).kette;
    expect(kette.kontext.ersatz).toBe("Adel Muster");
    expect(kette.kontext.ersatzMaId, "ni ma-adel-1 ni ma-adel-2").toBe("");
  });
  it("un seul porteur du nom : son identifiant, comme avant", async () => {
    rendre(props()); await ruhe();
    await schirm(rendre(props())).onErsatzWaehlen("Adel Muster"); await ruhe();
    expect(schirm(rendre(props())).kette.kontext.ersatzMaId).toBe("ma-adel");
  });
});
