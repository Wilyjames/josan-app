// ============================================================
//  TAGESBERICHT · M9 — Design TB.2 n° 13 : le conflit de version en deux colonnes, même sans tagesbericht:schnell.
//  MONDE INVENTÉ (fonctions et tâches de démo, aucune personne). Moteur miniHooks du dépôt (sans navigateur).
//   ① jour, clé design AN (schnell AUS) : 40001 → la relecture part D'ELLE-MÊME ; la saisie qui diffère se montre en
//     deux colonnes « Auf dem Server » | « Deine Eingabe (dieses Gerät) » (champ, heure, statut) ; rien ne part seul ;
//     « Meine übernehmen » → le champ prend la saisie, l'envoi part sur la version RELUE ; « Server behalten » → la
//     saisie quitte aussi le brouillon local (elle ne revient pas) ; aucune frappe perdue ;
//   ② jour, clé design AUS : l'écran d'hier — « Neu laden » au clic seulement, puis « Deine nicht gespeicherte Eingabe » ;
//   ③ Übergabe-Notiz, clé design AN : PT409 avec une saisie locale → deux colonnes (serveur relu | ce qui était tapé),
//     la personne choisit ; « Meine übernehmen » garde la saisie, « Server behalten » revient à la note du serveur ;
//     sans saisie (archiver) : le message d'hier ; clé AUS : le message d'hier, jamais de colonnes.
//   ④ R1 du k97p : un choix OUVERT reste dans le brouillon local jusqu'à ce qu'il soit tranché, champ par champ —
//     deux choix (champs T1 et T2), « Meine übernehmen » sur T2, puis la page recharge (avant l'envoi, ou après l'envoi
//     réussi) : le choix de T1 est toujours là ; tranché à son tour, il quitte le brouillon. Sous design ET sous
//     schnell (le même code).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ schreib: null, neuLaden: null, zuruecksetzen: null, ueb: null, uebSchreib: [], uebAntwort: null }));
vi.mock("../../../lib/frage.js", () => ({ frage: () => Promise.resolve(false) }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../logic.js", () => {
  const gilt = (x, tag) => x.gueltig_ab <= tag && (!x.gueltig_bis || tag <= x.gueltig_bis);
  const themenAmTag = (b, tag) => {
    const raus = [];
    for (const f of [...b.funktionen].sort((x, y) => x.position - y.position)) {
      if (!b.zuordnungen.some((x) => x.funktion_id === f.id && x.art === "haupt" && gilt(x, tag))) continue;
      raus.push({ funktion: f, themen: b.themen.filter((t) => t.funktion_id === f.id && gilt(t, tag)).sort((x, y) => x.position - y.position), vertretung: false });
    }
    return raus;
  };
  const min = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  return {
    themenAmTag,
    tagStunden: (t) => (t && t.von && t.bis ? (min(t.bis) - min(t.von)) / 60 : null),
    zeitVorschlag: () => ({ von: "08:00", bis: "16:30" }),
    kwLabel: () => "KW 48",
    stundenText: (n) => String(n).replace(".", ",") + " Std.",
    zeitRaster: () => { const r = []; for (let m = 300; m <= 1380; m += 15) r.push(String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0")); return r; },
  };
});
vi.mock("../hooks.js", () => ({
  useTagSpeichern: () => ({ speichern: (...a) => D.schreib(...a), laeuft: false, fehler: null, zuruecksetzen: (...a) => D.zuruecksetzen(...a) }),
  tagesberichtNeuLaden: (...a) => D.neuLaden(...a),
}));
vi.mock("../uebergabe.js", async (orig) => ({
  ...(await orig()),
  useUebergabe: () => ({ daten: D.ueb, laedt: false, fehler: null, laeuft: false,
    schreiben: (notiz, version) => { D.uebSchreib.push([notiz, version]); return Promise.resolve(D.uebAntwort ? D.uebAntwort(notiz, version) : { ...notiz, version: (version || 0) + 1 }); } }),
}));

const T1 = "00000000-0000-4000-8000-000000000001", T2 = "00000000-0000-4000-8000-000000000002";
const MO = "2026-11-23";
const PROFIL = "00000000-0000-4000-8000-0000000000aa";
function bericht(tage) {
  return {
    profil_id: PROFIL, standard: { von: "09:00", bis: "17:30" }, person: {},
    funktionen: [{ id: "tank", name: "Tank", position: 1 }],
    zuordnungen: [{ funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }],
    themen: [
      { id: T1, funktion_id: "tank", titel: "Tankkarten prüfen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T2, funktion_id: "tank", titel: "Belege abgleichen", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: null },
    ],
    tage: tage || [{ datum: MO, status: "buero", von: null, bis: null, version: 3, nachgetragen: false, geaendert_am: "2026-11-23T16:00:00Z",
      eintraege: [{ thema_id: T1, erledigt: "Karten geprüft", geplant: null, zielbezug: null }] }],
  };
}
const ANDERES = () => bericht([{ datum: MO, status: "einsatz", von: null, bis: null, version: 5, nachgetragen: false, geaendert_am: "2026-11-23T17:00:00Z",
  eintraege: [{ thema_id: T1, erledigt: "Karten geprüft", geplant: null, zielbezug: null }, { thema_id: T2, erledigt: "Fassung des anderen Geräts", geplant: null, zielbezug: null }] }]);
const KONFLIKT = { fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "40001" };
const gespeichert = (datum, version) => ({ datum, status: null, von: null, bis: null, version, nachgetragen: false, geaendert_am: "2026-11-23T10:00:00Z", eintraege: [] });
let schalterLeserSetzen = null;   // l'instance du module que TagEditor lit (importée APRÈS vi.resetModules)
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const MODUL = { "tagesbericht:modul": "an" };
const DESIGN = { ...MODUL, "tagesbericht:design": "an" };

describe("M9 · Design n° 13 (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  ({ schalterLeserSetzen } = await import("../../../lib/schalterKarte.js"));
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const { default: UebergabeNotiz } = await import("../components/UebergabeNotiz.jsx");

  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const feld = (b, themaId, key) => alle(b, (n) => n.type === "textarea" && String(n.props.id).endsWith("-" + themaId + "-" + key))[0];
  const knopf = (b, wort) => alle(b, (n) => n.type === "button" && text(n).includes(wort))[0];
  const tippen = (n, v) => n.props.onChange({ target: { value: v } });
  const rest = (b, ziel) => finden(b, "data-anker", "tagesbericht.rest." + ziel);
  const restKnopf = (b, ziel, wort) => alle(rest(b, ziel)[0], (n) => n.type === "button" && text(n).includes(wort))[0];
  const spalten = (b, ziel) => alle(rest(b, ziel)[0], (n) => n.props && n.props.className === "tb-konflikt-spalte").map((n) => text(n));
  let ls;
  const umgebung = () => {
    const daten = new Map();
    ls = { getItem: (k) => (daten.has(k) ? daten.get(k) : null), setItem: (k, v) => daten.set(k, String(v)), removeItem: (k) => daten.delete(k),
      get length() { return daten.size; }, key: (i) => [...daten.keys()][i] ?? null };
    const w = new EventTarget();
    Object.defineProperty(w, "localStorage", { get() { return ls; } });
    const d = new EventTarget(); d.visibilityState = "visible";
    vi.stubGlobal("window", w); vi.stubGlobal("document", d); vi.stubGlobal("navigator", { onLine: true });
  };
  const SCHLUESSEL = "tagesbericht:entwurf:" + PROFIL + ":" + MO;
  let onNeuLaden;
  beforeEach(() => {
    zuruecksetzen(); vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-23T10:00:00Z"));
    onNeuLaden = vi.fn(); D.neuLaden = vi.fn(); D.zuruecksetzen = vi.fn(); umgebung();
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); karte(undefined); });
  const el = (b) => <TagEditor bericht={b} datum={MO} onGespeichert={() => {}} onNeuLaden={onNeuLaden} />;

  /** Une frappe (champ T2 et statut), l'envoi après la pause, la réponse 40001. */
  async function bisKonflikt(b0) {
    D.schreib = vi.fn(async () => KONFLIKT);
    let b = await rendern(el(b0), R);
    tippen(feld(b, T2, "erledigt"), "Meine Fassung");
    await rendern(el(b0), R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    return rendern(el(b0), R, 1);
  }

  it("① clé design AN : 40001 → relecture d'elle-même, puis deux colonnes ; « Meine übernehmen » envoie sur la version relue", async () => {
    karte(DESIGN);
    await bisKonflikt(bericht());
    expect(onNeuLaden, "la relecture part sans clic").toHaveBeenCalledTimes(1);
    expect(onNeuLaden).toHaveBeenCalledWith(MO);
    let b = await rendern(el(ANDERES()), R, 2);
    expect(feld(b, T2, "erledigt").props.value, "le serveur fait foi dans le champ").toBe("Fassung des anderen Geräts");
    expect(rest(b, T2 + ":erledigt")).toHaveLength(1);
    const [server, geraet] = spalten(b, T2 + ":erledigt");
    expect(server).toContain("Auf dem Server");
    expect(server).toContain("Fassung des anderen Geräts");
    expect(geraet).toContain("Deine Eingabe (dieses Gerät)");
    expect(geraet).toContain("Meine Fassung");
    expect(text(rest(b, T2 + ":erledigt")[0])).not.toContain("Deine nicht gespeicherte Eingabe");
    vi.advanceTimersByTime(5000); await ruhe();
    expect(D.schreib, "rien ne part seul").toHaveBeenCalledTimes(1);
    D.schreib = vi.fn(async ({ datum, version }) => gespeichert(datum, version + 1));
    restKnopf(b, T2 + ":erledigt", "Meine übernehmen").props.onClick();
    b = await rendern(el(ANDERES()), R, 1);
    expect(feld(b, T2, "erledigt").props.value).toBe("Meine Fassung");
    expect(rest(b, T2 + ":erledigt")).toHaveLength(0);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(D.schreib.mock.calls[0][0]).toMatchObject({ datum: MO, version: 5 });
    expect(D.schreib.mock.calls[0][0].tag.eintraege.find((x) => x.thema_id === T2).erledigt).toBe("Meine Fassung");
  });

  it("① bis · statut en deux colonnes ; « Server behalten » : le champ garde le serveur, la saisie quitte le brouillon", async () => {
    karte(DESIGN);
    D.schreib = vi.fn(async () => KONFLIKT);
    let b = await rendern(el(bericht()), R);
    alle(b, (n) => n.type === "button" && String(n.props.id).endsWith("-status"))[0].props.onClick();   // JosanWahl
    b = await rendern(el(bericht()), R, 1);
    alle(b, (n) => n.props && n.props.role === "option" && n.props["data-wert"] === "homeoffice")[0].props.onClick();
    b = await rendern(el(bericht()), R, 1);
    tippen(feld(b, T2, "erledigt"), "Meine Fassung");
    await rendern(el(bericht()), R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    b = await rendern(el(ANDERES()), R, 2);
    const [server, geraet] = spalten(b, "status");
    expect(server).toContain("Auf dem Server");
    expect(server).toContain("Einsatz");
    expect(geraet).toContain("Homeoffice");
    restKnopf(b, T2 + ":erledigt", "Server behalten").props.onClick();
    b = await rendern(el(ANDERES()), R, 1);
    expect(feld(b, T2, "erledigt").props.value).toBe("Fassung des anderen Geräts");
    expect(rest(b, T2 + ":erledigt")).toHaveLength(0);
    const roh = JSON.parse(ls.getItem(SCHLUESSEL));
    expect(roh.beruehrt).not.toContain(T2 + ":erledigt");
    expect(rest(b, "status"), "l'autre choix reste ouvert").toHaveLength(1);
  });

  // ⑤ Z3 24.12 — l'écriture est arrivée, sa réponse s'est perdue : la version relue est la NÔTRE, pas celle d'un autre appareil.
  const echo = (t2, version = 4) => bericht([{ datum: MO, status: "buero", von: null, bis: null, version, nachgetragen: false, geaendert_am: "2026-11-23T16:01:00Z",
    eintraege: [{ thema_id: T1, erledigt: "Karten geprüft", geplant: null, zielbezug: null }, { thema_id: T2, erledigt: t2, geplant: null, zielbezug: null }] }]);
  async function verlorenDannWeiter() {
    D.schreib = vi.fn(async () => ({ fehler: "Keine Verbindung", code: null, ohneNetz: true }));
    let b = await rendern(el(bericht()), R);
    tippen(feld(b, T2, "erledigt"), "Erster Satz."); await rendern(el(bericht()), R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    b = await rendern(el(bericht()), R, 1);
    D.schreib = vi.fn(async () => KONFLIKT);
    tippen(feld(b, T2, "erledigt"), "Erster Satz. Zweiter Satz."); await rendern(el(bericht()), R, 1);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    return rendern(el(bericht()), R, 1);
  }
  it("⑤ réponse perdue, puis 40001 contre soi-même : le texte reste dans le champ et part sur la version relue, sans question", async () => {
    karte(DESIGN);
    await verlorenDannWeiter();
    D.schreib = vi.fn(async ({ datum, version }) => gespeichert(datum, version + 1));
    let b = await rendern(el(echo("Erster Satz.")), R, 2);
    expect(feld(b, T2, "erledigt").props.value).toBe("Erster Satz. Zweiter Satz.");
    expect(rest(b, T2 + ":erledigt")).toHaveLength(0);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    expect(D.schreib.mock.calls[0][0]).toMatchObject({ datum: MO, version: 4 });
    expect(D.schreib.mock.calls[0][0].tag.eintraege.find((x) => x.thema_id === T2).erledigt).toBe("Erster Satz. Zweiter Satz.");
    await rendern(el(echo("Erster Satz.")), R, 1);
    expect(ls.getItem(SCHLUESSEL), "rien n'attend plus").toBe(null);
  });
  it("⑤ bis · la page est rouverte entre-temps : le texte revient dans le champ et part seul", async () => {
    karte(DESIGN);
    await verlorenDannWeiter();
    zuruecksetzen();
    D.schreib = vi.fn(async ({ datum, version }) => gespeichert(datum, version + 1));
    const b = await rendern(el(echo("Erster Satz.")), R, 2);
    expect(feld(b, T2, "erledigt").props.value).toBe("Erster Satz. Zweiter Satz.");
    expect(rest(b, T2 + ":erledigt")).toHaveLength(0);
    vi.advanceTimersByTime(1500); await ruhe();
    expect(D.schreib.mock.calls[0][0]).toMatchObject({ version: 4 });
  });
  it("⑤ ter · un autre appareil a vraiment écrit autre chose : les deux colonnes, comme avant", async () => {
    karte(DESIGN);
    await verlorenDannWeiter();
    const b = await rendern(el(ANDERES()), R, 2);
    expect(feld(b, T2, "erledigt").props.value).toBe("Fassung des anderen Geräts");
    expect(spalten(b, T2 + ":erledigt")[1]).toContain("Erster Satz. Zweiter Satz.");
  });

  it("② clé design AUS : l'écran d'hier — aucune relecture sans clic, puis « Deine nicht gespeicherte Eingabe »", async () => {
    karte(MODUL);
    let b = await bisKonflikt(bericht());
    expect(onNeuLaden).not.toHaveBeenCalled();
    expect(text(alle(b, (n) => n.props && n.props.role === "alert")[0])).toContain("Ein anderes Gerät war schneller");
    knopf(b, "Neu laden").props.onClick();
    expect(onNeuLaden).toHaveBeenCalledTimes(1);
    b = await rendern(el(ANDERES()), R, 2);
    expect(text(rest(b, T2 + ":erledigt")[0])).toContain("Deine nicht gespeicherte Eingabe");
    expect(spalten(b, T2 + ":erledigt")).toEqual([]);
  });

  describe("④ R1 k97p : un choix ouvert survit au rechargement jusqu'à ce qu'il soit tranché", () => {
    /** Champs T1 et T2 tapés, 40001, relecture : deux choix ouverts (T1, T2). */
    async function zweiOffen(mitSchnell) {
      D.schreib = vi.fn(async () => KONFLIKT);
      let b = await rendern(el(bericht()), R);
      tippen(feld(b, T1, "erledigt"), "Meine Karten");
      b = await rendern(el(bericht()), R, 1);
      tippen(feld(b, T2, "erledigt"), "Meine Fassung");
      await rendern(el(bericht()), R, 1);
      vi.advanceTimersByTime(1500); await ruhe();
      b = await rendern(el(bericht()), R, 1);
      if (mitSchnell) knopf(b, "Neu laden").props.onClick();
      b = await rendern(el(ANDERES()), R, 2);
      expect(rest(b, T1 + ":erledigt")).toHaveLength(1);
      expect(rest(b, T2 + ":erledigt")).toHaveLength(1);
      return b;
    }
    const neuLadenSeite = async (bb) => { zuruecksetzen(); return rendern(el(bb), R, 2); };
    const NACH = () => bericht([{ datum: MO, status: "einsatz", von: null, bis: null, version: 6, nachgetragen: false, geaendert_am: "2026-11-23T17:05:00Z",
      eintraege: [{ thema_id: T1, erledigt: "Karten geprüft", geplant: null, zielbezug: null }, { thema_id: T2, erledigt: "Meine Fassung", geplant: null, zielbezug: null }] }]);

    it.each([["design", false], ["schnell", true]])("clé %s : rechargement AVANT l'envoi → T1 reste à trancher", async (_n, mitSchnell) => {
      karte(mitSchnell ? { ...MODUL, "tagesbericht:schnell": "an" } : DESIGN);
      let b = await zweiOffen(mitSchnell);
      restKnopf(b, T2 + ":erledigt", "Meine übernehmen").props.onClick();
      b = await rendern(el(ANDERES()), R, 1);
      expect(rest(b, T1 + ":erledigt")).toHaveLength(1);
      b = await neuLadenSeite(ANDERES());
      expect(feld(b, T2, "erledigt").props.value, "le champ tranché garde ma saisie").toBe("Meine Fassung");
      expect(rest(b, T2 + ":erledigt")).toHaveLength(0);
      expect(rest(b, T1 + ":erledigt"), "le choix encore ouvert est toujours là").toHaveLength(1);
      expect(spalten(b, T1 + ":erledigt").join(" ")).toContain("Meine Karten");
    });

    it.each([["design", false], ["schnell", true]])("clé %s : rechargement APRÈS l'envoi réussi → T1 reste ; tranché, il part du brouillon", async (_n, mitSchnell) => {
      karte(mitSchnell ? { ...MODUL, "tagesbericht:schnell": "an" } : DESIGN);
      let b = await zweiOffen(mitSchnell);
      D.schreib = vi.fn(async ({ datum, version }) => ({ ...gespeichert(datum, version + 1), status: "einsatz",
        eintraege: [{ thema_id: T1, erledigt: "Karten geprüft", geplant: null, zielbezug: null }, { thema_id: T2, erledigt: "Meine Fassung", geplant: null, zielbezug: null }] }));
      restKnopf(b, T2 + ":erledigt", "Meine übernehmen").props.onClick();
      await rendern(el(ANDERES()), R, 1);
      vi.advanceTimersByTime(1500); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);
      b = await rendern(el(NACH()), R, 2);
      expect(rest(b, T1 + ":erledigt")).toHaveLength(1);
      b = await neuLadenSeite(NACH());
      expect(rest(b, T1 + ":erledigt"), "le choix encore ouvert est toujours là").toHaveLength(1);
      expect(rest(b, T2 + ":erledigt")).toHaveLength(0);
      restKnopf(b, T1 + ":erledigt", "Server behalten").props.onClick();
      b = await rendern(el(NACH()), R, 1);
      expect(rest(b, T1 + ":erledigt")).toHaveLength(0);
      b = await neuLadenSeite(NACH());
      expect(rest(b, T1 + ":erledigt"), "tranché : il ne revient plus").toHaveLength(0);
      expect(ls.getItem(SCHLUESSEL), "plus rien d'ouvert : le brouillon part").toBeNull();
    });
  });

  describe("③ Übergabe-Notiz", () => {
    const PT409 = () => ({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "PT409" });
    const notizFeld = (b) => alle(b, (n) => n.type === "textarea")[0];
    const ueb = (notiz) => ({ eigene: [{ fenster_id: "f-1", von: "2026-11-25", bis: "2026-11-27", funktionen: [{ funktion_id: "tank", name: "Tank", notiz }] }], fuer_mich: [] });
    beforeEach(() => { D.uebSchreib = []; D.uebAntwort = null; D.ueb = ueb({ id: "n-1", text: "Alt.", version: 3 }); });

    async function aendernUndKonflikt() {
      D.uebAntwort = PT409;
      let b = await rendern(<UebergabeNotiz />, R);
      knopf(b, "Ändern").props.onClick();
      b = await rendern(<UebergabeNotiz />, R);
      tippen(notizFeld(b), "Meine Notiz.");
      b = await rendern(<UebergabeNotiz />, R);
      knopf(b, "Speichern").props.onClick(); await ruhe();
      D.ueb = ueb({ id: "n-1", text: "Notiz des anderen Geräts.", version: 4 });   // la relecture (useUebergabe)
      return rendern(<UebergabeNotiz />, R);
    }

    it("clé design AN : deux colonnes (serveur relu | ma saisie) ; « Meine übernehmen » garde ma saisie, sur la version relue", async () => {
      karte(DESIGN);
      let b = await aendernUndKonflikt();
      const [server, geraet] = spalten(b, "uebergabe.tank");
      expect(server).toContain("Notiz des anderen Geräts.");
      expect(geraet).toContain("Meine Notiz.");
      expect(text(b)).not.toContain("bitte neu laden");
      expect(notizFeld(b).props.value, "aucune frappe perdue").toBe("Meine Notiz.");
      restKnopf(b, "uebergabe.tank", "Meine übernehmen").props.onClick();
      b = await rendern(<UebergabeNotiz />, R);
      expect(rest(b, "uebergabe.tank")).toHaveLength(0);
      D.uebAntwort = null;
      knopf(b, "Speichern").props.onClick(); await ruhe();
      expect(D.uebSchreib.at(-1)).toEqual([{ id: "n-1", text: "Meine Notiz." }, 4]);
    });
    it("clé design AN : « Server behalten » → la note du serveur, en lecture", async () => {
      karte(DESIGN);
      let b = await aendernUndKonflikt();
      restKnopf(b, "uebergabe.tank", "Server behalten").props.onClick();
      b = await rendern(<UebergabeNotiz />, R);
      expect(notizFeld(b)).toBeUndefined();
      expect(text(b)).toContain("Notiz des anderen Geräts.");
    });
    it("archiver (aucune saisie) sous la clé, et la clé AUS : le message d'hier, jamais de colonnes", async () => {
      karte(DESIGN);
      D.uebAntwort = PT409;
      let b = await rendern(<UebergabeNotiz />, R);
      knopf(b, "Archivieren").props.onClick(); await ruhe();
      b = await rendern(<UebergabeNotiz />, R);
      expect(text(b)).toContain("Ein anderes Gerät war schneller — bitte neu laden");
      expect(rest(b, "uebergabe.tank")).toHaveLength(0);
      zuruecksetzen(); karte(MODUL); D.ueb = ueb({ id: "n-1", text: "Alt.", version: 3 });
      b = await aendernUndKonflikt();
      expect(text(b)).toContain("Ein anderes Gerät war schneller — bitte neu laden");
      expect(rest(b, "uebergabe.tank")).toHaveLength(0);
    });
  });
});
