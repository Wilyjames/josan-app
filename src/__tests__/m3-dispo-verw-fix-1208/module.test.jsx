// ============================================================
//  M3 · DISPO-VERW-FIX-1208 (08.12.2026) — constats 6, 11, 13, 14, 15, 16 et confort 18-25, 27, hors App.jsx.
//  Rendus par le moteur miniHooks (anforderungen/__tests__/miniHooks.js) ; portes pures exécutées. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
vi.setConfig({ testTimeout: 60000 });   // 23.12 : le premier import des écrans dure 15 à 25 s seul (mesuré) ; à côté de la suite, 20 s ne suffisaient plus. Le délai, pas la mesure

const quelle = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const ruhe = () => new Promise((r) => setTimeout(r, 20));

let M;
beforeEach(async () => {
  vi.resetModules();
  const mini = await import("../../modules/anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => mini.miniReact(await vi.importActual("react")));
  const R = await import("react");
  mini.zuruecksetzen();
  M = { ...mini, R };
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.doUnmock("react"); vi.restoreAllMocks(); });
const bild = async (e) => { await M.rendern(e, M.R); await ruhe(); await M.rendern(e, M.R); await ruhe(); return M.rendern(e, M.R); };

describe("(6) ersatzZelleUebernehmen : la case du geste, rien d'autre", () => {
  const woche = (a, b) => ({ blocks: [{ pers: [{ perDay: [{ gemeldet: a, abgerechnet: "" }, { gemeldet: "X" }] }] }, { pers: [{ perDay: [{ gemeldet: b }] }] }] });
  it("seuls les champs `nachher` de {block,tag,pi} changent ; la saisie locale d'un autre Kasten reste", async () => {
    const { ersatzZelleUebernehmen } = await import("../../lib/ketten/planErsatz.js");
    const w = woche("Person A", "Saisie Locale");
    const wo = woche("Person A", "Ancien Serveur");
    wo.blocks[0].pers[0].perDay[0].abgerechnet = "Person B"; wo.blocks[0].pers[0].perDay[0].abMaId = "ma-b";
    wo.blocks[0].pers[0].perDay[0].notiz = "serveur";
    expect(ersatzZelleUebernehmen(w, wo, { block: 0, tag: 0, pi: 0 }, { abgerechnet: "Person B", abMaId: "ma-b" })).toBe(true);
    expect(w.blocks[0].pers[0].perDay[0]).toEqual({ gemeldet: "Person A", abgerechnet: "Person B", abMaId: "ma-b" });
    expect(w.blocks[1].pers[0].perDay[0].gemeldet, "l'autre Kasten garde la saisie locale").toBe("Saisie Locale");
  });
  it("le retour (nachher sans abMaId) efface le champ ; case introuvable : rien ne bouge", async () => {
    const { ersatzZelleUebernehmen } = await import("../../lib/ketten/planErsatz.js");
    const w = woche("Person A", "Y"); w.blocks[0].pers[0].perDay[0].abMaId = "ma-b";
    const wo = woche("Person A", "Y");
    expect(ersatzZelleUebernehmen(w, wo, { block: 0, tag: 0, pi: 0 }, { abgerechnet: "", abMaId: null })).toBe(true);
    expect("abMaId" in w.blocks[0].pers[0].perDay[0]).toBe(false);
    const vorher = JSON.stringify(w);
    expect(ersatzZelleUebernehmen(w, wo, { block: 5, tag: 0, pi: 0 }, null)).toBe(false);
    expect(JSON.stringify(w)).toBe(vorher);
  });
  it("ErsatzKetteHost passe à onWoche l'ort et `uebernehmen`, jamais la semaine seule", () => {
    const s = quelle("src/modules/ketten/components/ErsatzKetteHost.jsx");
    expect(s).not.toContain("onWoche(r.woche);");
    expect(s).toContain("onWoche(r.woche, { ort, nachher, uebernehmen: (w) => ersatzZelleUebernehmen(w, r.woche, ort, nachher) });");
  });
});

describe("(11) Aufgaben non lues ≠ « Keine Aufgabe. »", () => {
  it("TeamAufgaben : leseFehler → « nicht gelesen » + « Erneut laden », jamais « Keine Aufgabe. »", async () => {
    vi.doMock("../../lib/leseFehlerHook.js", () => ({ useLeseFehler: () => null, quelleNeuLaden: async () => {} }));   // miniHooks n'a pas useSyncExternalStore
    const { default: TeamAufgaben } = await import("../../modules/todo/components/TeamAufgaben.jsx");
    const refresh = vi.fn(async () => {});
    const useTodos = () => ({ laedt: false, leseFehler: true, alleTodos: [], refresh, todoSpeichern: vi.fn() });
    const b = await bild(<TeamAufgaben ich={{ drole: "verwaltung", kontoId: "u-1" }} useTodos={useTodos} />);
    expect(M.text(b)).not.toContain("Keine Aufgabe.");
    expect(M.text(b)).toContain("Aufgaben nicht gelesen");
    const knopf = M.finden(b, "type", "button").filter((k) => M.text(k) === "Erneut laden");
    expect(knopf).toHaveLength(1);
    await knopf[0].props.onClick();
    expect(refresh).toHaveBeenCalled();
  });
  it("TeamAufgaben lue et vide : « Keine Aufgabe. » (l'écran d'hier)", async () => {
    const { default: TeamAufgaben } = await import("../../modules/todo/components/TeamAufgaben.jsx");
    const useTodos = () => ({ laedt: false, leseFehler: false, alleTodos: [], refresh: vi.fn() });
    const b = await bild(<TeamAufgaben ich={{ drole: "verwaltung", kontoId: "u-1" }} useTodos={useTodos} />);
    expect(M.text(b)).toContain("Keine Aufgabe.");
  });
  it("(21) TeamAufgaben : l'échec de « übernehmen » est un toast d'ERREUR", () => {
    expect(quelle("src/modules/todo/components/TeamAufgaben.jsx")).toContain(`toast((e && e.message) || tt("Nicht gespeichert"), "err")`);
  });
  it("CockpitMetierAnsicht : nichtGelesen → « Aufgaben nicht gelesen », jamais « Keine fälligen Aufgaben »", async () => {
    const { CockpitMetierAnsicht } = await import("../../modules/cockpitMetier/CockpitMetier.jsx");
    const b = await bild(<CockpitMetierAnsicht kennzahlen={[]} aufgaben={null} nichtGelesen />);
    expect(M.text(b)).toContain("Aufgaben nicht gelesen");
    expect(M.text(b)).not.toContain("Keine fälligen Aufgaben");
  });
  it("koordination.uebersicht expose leseFehler ; useMeineTodos le transmet ; CockpitMetier le lit", () => {
    expect(quelle("src/modules/koordination/repository.js")).toContain("leseFehler: !!leseFehlerFuer(KOORD_KEY) };");
    expect(quelle("src/modules/todo/hooks.js")).toContain("leseFehler: !!(q.isError || daten.leseFehler),");
    expect(quelle("src/modules/cockpitMetier/CockpitMetier.jsx")).toContain("td.laedt || td.leseFehler ? null");
  });
});

describe("(13) Präsenz-Kontrolle : la semaine change, la carte d'avant tombe ; une lecture tombée se dit", () => {
  const s = () => quelle("src/modules/durchfuehrung/components/PraesenzKontrolle.jsx");
  it("la carte des contrôles porte sa semaine (remise à zéro au changement)", () => {
    expect(s()).toContain("const elk = elkStand.tag === wochenTag ? elkStand.m : {};");
    expect(s()).toContain("setElkStand({ tag, m: m || {} })");
    expect(s()).not.toMatch(/\.catch\(\(\) => \{\}\);\n\s*kontrolleRepository\.liste/);
  });
  it("« nicht gelesen » avec « Erneut laden » (nachladen) quand une des trois lectures tombe", () => {
    expect(s()).toContain("leseFehlerFuer([KLAERUNG_KEY, KONTROLLE_KEY, ABSCHLUSS_KEY])");
    expect(s()).toMatch(/nichtGelesen \? <LeseFehlerHinweis fehler className="hint" onErneut=\{\(\) => setNachladen\(\(x\) => x \+ 1\)\}/);
  });
});

describe("(14) bestaetigung.antwort : le KV d'abord, la RPC ensuite", () => {
  it("dans `antwort`, kv.antwort précède le bloc dualSchreiben/rpcAntwort", () => {
    const s = quelle("src/modules/bestaetigung/repository.js");
    const von = s.indexOf("  async antwort(args) {");
    const bis = s.indexOf("  async wocheBestaetigen(args) {", von);
    const f = s.slice(von, bis);
    expect(f.indexOf("await kv.antwort(args)")).toBeGreaterThan(0);
    expect(f.indexOf("rpcAntwort(")).toBeGreaterThan(f.indexOf("await kv.antwort(args)"));
  });
});

describe("(15) checkinAbgleich : la référence du téléphone et celle de l'écran sont la même (vérifié, rien à corriger)", () => {
  it("checkinFuer retrouve la ligne posée sous checkinRef", async () => {
    const { checkinRef } = await import("../../modules/antraege/logic.js");
    const { checkinFuer, checkinKarte, maIdKarte } = await import("../../modules/durchfuehrung/checkinAbgleich.js");
    const week = { tag: "2026-W50" };
    const ref = checkinRef(week, { block: 1, tag: 2 }, "ma-7");
    const karte = checkinKarte([{ ref, vorOrtAm: "2026-12-09T07:00:00Z" }]);
    const maIds = maIdKarte([{ block: 1, tag: 2, pi: 0, maId: "ma-7" }]);
    expect(checkinFuer({ weekTag: week.tag, g: { bi: 1, tag: 2 }, p: { pi: 0 }, maIds, karte })).toMatchObject({ ref });
  });
});

describe("(16) Statistik : une lecture tombée n'est pas 0 €", () => {
  it("useStatistik expose `fehler` ; StatistikBereich le dit avant tout chiffre", () => {
    // M3 (08.12) : une erreur de relecture avec des données en cache n'efface pas l'écran — seule une lecture SANS données le remplace
    expect(quelle("src/modules/statistik/hooks.js")).toContain("fehler: q.isError && !q.data ? (q.error || true) : null,");
    expect(quelle("src/modules/statistik/hooks.js")).not.toContain("fehler: q.isError ? (q.error || true) : null,");
    const s = quelle("src/modules/statistik/components/StatistikBereich.jsx");
    const i = s.indexOf("if (st.fehler) return (");
    expect(i).toBeGreaterThan(s.indexOf("if (st.laedt) return ("));
    expect(i).toBeLessThan(s.indexOf("if (view === \"statzuord\") return ("));
  });
});

describe("(18) NetzSchrittErledigt : un seul geste à la fois, et la relecture", () => {
  it("deux taps du même rendu → UN appel ; la liste est relue", async () => {
    const { default: Netz } = await import("../../modules/tagesbericht/components/NetzSchrittErledigt.jsx");
    let los; const erledigen = vi.fn(() => new Promise((r) => { los = r; }));
    const lesen = vi.fn(async () => ({ schritte: [] }));
    const start = [{ vorgang: "v-1", ablauf: "a", name: "Ablauf", nr: 1, anzahl: 2, titel: "Schritt" }];
    const b = await bild(<Netz start={start} erledigen={erledigen} lesen={lesen} />);
    const [k] = M.finden(b, "data-geste", "netz-erledigt");
    const p1 = k.props.onClick(); const p2 = k.props.onClick();
    await ruhe();
    expect(erledigen).toHaveBeenCalledTimes(1);
    los({ stand: "erledigt" }); await p1; await p2;
    expect(lesen).toHaveBeenCalledTimes(1);
  });
});

describe("(19)(20)(22) aucun mot brut à l'écran", () => {
  for (const an of [false, true]) it(`(19) MeinZwilling, clé netz:audit_fix_1208 ${an ? "AN" : "AUS"} : ${an ? "ni mot brut, « Erneut laden » relit" : "la ligne d'hier"}`, async () => {
    const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");
    try {
      const { default: MZ } = await import("../../modules/tagesbericht/components/MeinZwilling.jsx");
      schalterLeserSetzen(() => (an ? { "netz:audit_fix_1208": "an" } : {}));   // APRÈS l'import : backendFlag pose son lecteur au chargement
      let n = 0;
      const lesen = async () => { n += 1; return { fehler: "PGRST301 roh" }; };
      const b = await bild(<MZ lesen={lesen} ich={{ kontoId: "u", name: "Person", drole: "verwaltung" }} heute="2026-12-08" />);
      expect(M.text(b).includes("PGRST301 roh")).toBe(!an);
      const knopf = M.finden(b, "data-geste", "mz-erneut-laden");
      expect(knopf).toHaveLength(an ? 1 : 0);
      if (an) { const vor = n; await knopf[0].props.onClick(); expect(n).toBe(vor + 1); }
    } finally { schalterLeserSetzen(null); }
  });
  it("(20) ErsatzKetteHost : l'exception passe par fehlerKlartext", () => {
    const s = quelle("src/modules/ketten/components/ErsatzKetteHost.jsx");
    expect(s).not.toContain('text: String((e && e.message) || e)');
    expect(s).toContain('text: fehlerKlartext(e) || FEHLER_WORT.unbekannt');
  });
  it("(22) Fristen : une exception ne reste plus muette (le refus du serveur garde sa phrase, fristen-nachholen)", () => {
    const s = quelle("src/modules/tagesbericht/components/Fristen.jsx");
    expect(s).toMatch(/\} catch \{ setFehler\(tt\("Frist nicht übertragen — bitte erneut versuchen\."\)\); \} finally \{/);
  });
  it("(22) ZielgespraechTermin : try/finally, et l'inscription au Gespräch est vérifiée", () => {
    const s = quelle("src/modules/tagesbericht/components/ZielgespraechTermin.jsx");
    expect(s).toContain("} finally { setLaeuft(false); }");
    expect(s).toContain("ref && ref.fehler ?");
  });
});

describe("(23) krankZurueckMelden : une cloche tombée n'est pas annoncée envoyée", () => {
  it("sende rejette → false", async () => {
    vi.doMock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { sende: async () => { throw new Error("Netz"); } } }));
    vi.doMock("../../data/backendFlag.js", () => ({ schalterAn: () => true }));
    vi.doMock("../../modules/abwesenheit/krankDfSchalter.js", () => ({ krankDfZuruecknehmenAn: () => false }));
    const { krankZurueckMelden } = await import("../../modules/durchfuehrung/krankZurueck.js");
    const r = await krankZurueckMelden({ vorherEintrag: { st: "nicht_durchgefuehrt", grundId: "krank" }, status: "durchgefuehrt", name: "Person A", schichtDatum: "2026-12-07" });
    expect(r).toBe(false);
    vi.doUnmock("../../modules/notifications/repository.js"); vi.doUnmock("../../data/backendFlag.js"); vi.doUnmock("../../modules/abwesenheit/krankDfSchalter.js");
  });
});

describe("(24) Profil-Verteilung : la date de version au jour de Berlin, TT.MM.JJJJ ; confirmation sous la clé", () => {
  it("23:30 UTC le 07.12 = le 08.12.2026 à Berlin", async () => {
    const { default: Karte } = await import("../../modules/tagesbericht/components/ProfilVerteilungKarte.jsx");
    const lesung = { an: true, stand: "s", zaehler: { anwendbar: 0 }, elemente: [], ablaeufe: [], nicht_anwendbar: [], hinweise: [],
      versionen: [{ version: 3, art: "anwenden", anzahl: 2, ablaeufe: 1, geaendert_am: "2026-12-07T23:30:00Z", gilt: true }] };
    const repo = { lesen: async () => lesung };
    let b = await bild(<Karte repo={repo} />);
    const oeffnen = M.finden(b, "type", "button")[0];
    await oeffnen.props.onClick();
    b = await bild(<Karte repo={repo} />);
    const v = M.finden(b, "data-profil-verteilung-version", 3);
    expect(v).toHaveLength(1);
    expect(M.text(v[0])).toContain("08.12.2026");
    expect(M.text(v[0])).not.toContain("2026-12-07");
  });
  it("la confirmation n'existe que sous netz:audit_fix_1208 (AUS : un clic, comme hier)", () => {
    const s = quelle("src/modules/tagesbericht/components/ProfilVerteilungKarte.jsx");
    expect(s).toContain("if (auditFix1208An() && !(await frage(");
  });
});

describe("(25) NetzLeitung : une relecture tombée ne se cache pas sous « gespeichert »", () => {
  it("la décision passe, la relecture tombe → message d'erreur, pas le seul « OK »", () => {
    const s = quelle("src/modules/tagesbericht/components/NetzLeitung.jsx");
    expect(s).toContain("const neuGelesen = await laden();");
    expect(s).toContain("setMeldung({ fehler: !neuGelesen,");
  });
});

describe("(27) ersatzListe : les Ersatzleute se comptent par id", () => {
  it("deux homonymes distincts = deux personnes ; une personne sur deux jours = une", async () => {
    const { ersatzListe } = await import("../../modules/einsatzsteuerung/ersatzListe.js");
    const zelle = (gm, ab, abMaId) => ({ gemeldet: gm, abgerechnet: ab, abMaId, von: "07:00", bis: "15:00" });
    const week = { tag: "2026-W50", monday: "2026-12-07", blocks: [{ titles: ["Baustelle Muster", "Baustelle Muster"], days: [{ uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }], pers: [
      { perDay: [{ funktion: "MO", ...zelle("Person X", "Person Gleich", "ma-1") }, { funktion: "MO", ...zelle("Person X", "Person Gleich", "ma-1") }] },
      { perDay: [{ funktion: "MO", ...zelle("Person Y", "Person Gleich", "ma-2") }, {}] }] }] };
    const l = ersatzListe(week);
    expect(l.anzahl).toBe(3);
    expect(l.leute).toBe(2);
  });
});
