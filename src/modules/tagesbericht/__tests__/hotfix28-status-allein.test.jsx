// ============================================================
//  TAGESBERICHT · HOTFIX TB-28 (28.11.2026) — « un tagesbericht est envoyé quand au moins une case est remplie ».
//  Clé tagesbericht:status_allein_1128 (client seul). MONDE INVENTÉ (tâches de démo, aucune personne).
//   ① clé AUS (absente, "aus", autre valeur, "an" sans module) : le rendu d'hier AU MÊME OCTET, pour chaque cas ;
//      sentinelle : clé AN, un statut de travail seul montre la demande.
//   ② clé AN, rendu : un jour de travail (Büro, Homeoffice, Außendienst, Einsatz, Bereitschaft) SANS aucune case remplie
//      → « Bitte füll deinen Tagesbericht aus — ein Status allein gilt nicht als abgegeben. » (role=alert) ; jamais pour
//      Urlaub / Krank / Frei / Schulung / Feiertag, ni sans statut, ni avec un texte, ni en lecture, ni un jour futur.
//   ③ clé AN, geste (miniHooks) : choisir « Büro » sur un jour neuf → la demande paraît ET le statut part (p_tag.status =
//      buero, aucune entrée) ; une case remplie → la demande part. Rien d'autre ne change (même envoi, même version).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const D = vi.hoisted(() => ({ schreib: null, neuLaden: null, zuruecksetzen: null, auth: [], frage: null }));
// A+2 : la boîte de confirmation de la maison (lib/frage.js) — un double qui répond oui/non
vi.mock("../../../lib/frage.js", () => ({ frage: (...a) => D.frage(...a) }));
// le client Supabase : un double (aucun réseau) ; la garde des brouillons s'y inscrit (onAuthStateChange)
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: (f) => { D.auth.push(f); return { data: { subscription: { unsubscribe() {} } } }; } } } }));

vi.mock("../logic.js", () => {
  const gilt = (x, tag) => x.gueltig_ab <= tag && (!x.gueltig_bis || tag <= x.gueltig_bis);
  // Un double fidèle à la règle du contrat (§2) : haupt du jour, vertretung les jours de vertretung_aktiv, triés.
  const themenAmTag = (b, tag) => {
    const raus = [];
    const fn = [...b.funktionen].sort((x, y) => x.position - y.position);
    for (const f of fn) {
      const z = b.zuordnungen.filter((x) => x.funktion_id === f.id && gilt(x, tag));
      const haupt = z.some((x) => x.art === "haupt");
      const vertr = !haupt && z.some((x) => x.art === "vertretung") && (b.vertretung_aktiv || []).some((v) => v.funktion_id === f.id && v.datum === tag);
      if (!haupt && !vertr) continue;
      const themen = b.themen.filter((t) => t.funktion_id === f.id && gilt(t, tag)).sort((x, y) => x.position - y.position);
      raus.push({ funktion: f, themen, vertretung: vertr });
    }
    return raus;
  };
  const min = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  return {
    themenAmTag,
    tagStunden: (t) => (t && t.von && t.bis ? (min(t.bis) - min(t.von)) / 60 : null),
    zeitVorschlag: (b) => (b.person && b.person.std_von ? { von: b.person.std_von, bis: b.person.std_bis } : b.standard || { von: "09:00", bis: "17:30" }),
    kwLabel: () => "KW 48",
    stundenText: (n) => String(n).replace(".", ",") + " Std.",
    zeitRaster: () => { const r = []; for (let m = 300; m <= 1380; m += 15) r.push(String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0")); return r; },
  };
});
vi.mock("../hooks.js", () => ({
  // le contrat RÉEL d'A3 : { speichern, laeuft, fehler, zuruecksetzen } ; speichern rend le Tag ou { fehler, code }, ne lève jamais
  useTagSpeichern: () => ({ speichern: (...a) => D.schreib(...a), laeuft: false, fehler: null, zuruecksetzen: (...a) => D.zuruecksetzen(...a) }),
  tagesberichtNeuLaden: (...a) => D.neuLaden(...a),
}));

const T1 = "00000000-0000-4000-8000-000000000001", T2 = "00000000-0000-4000-8000-000000000002";
const T3 = "00000000-0000-4000-8000-000000000003", T4 = "00000000-0000-4000-8000-000000000004";
const MO = "2026-11-23", DI = "2026-11-24";
function demoBericht(tage) {
  return {
    profil_id: "00000000-0000-4000-8000-0000000000aa",
    standard: { von: "09:00", bis: "17:30" },
    person: { std_von: "08:00", std_bis: "16:30", farbe: "saphir" },
    funktionen: [{ id: "verwaltung", name: "Verwaltung", position: 3 }, { id: "tank", name: "Tank", position: 1 }, { id: "ln", name: "LN", position: 2 }],
    zuordnungen: [
      { funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null },
      { funktion_id: "ln", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null },
      { funktion_id: "verwaltung", art: "vertretung", gueltig_ab: "2026-01-01", gueltig_bis: null },
    ],
    themen: [
      { id: T2, funktion_id: "tank", titel: "Belege abgleichen", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T1, funktion_id: "tank", titel: "Tankkarten prüfen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T3, funktion_id: "ln", titel: "LN-Postfach", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T4, funktion_id: "verwaltung", titel: "Post verteilen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
    ],
    tage: tage === undefined ? [{ datum: MO, status: "buero", von: null, bis: null, version: 3, nachgetragen: false, geaendert_am: "2026-11-23T16:00:00Z",
      eintraege: [{ thema_id: T1, erledigt: "Karten geprüft", geplant: null, zielbezug: null }] }] : tage,
    vertretung_aktiv: [{ funktion_id: "verwaltung", datum: MO }],
  };
}
const HEUTE = new Date("2026-11-24T10:00:00Z");   // mardi 24.11.2026, jour de Berlin
const MI = "2026-11-25";                          // demain : un jour futur
const DEMANDE = "Bitte füll deinen Tagesbericht aus — ein Status allein gilt nicht als abgegeben.";
const M = "tagesbericht:modul", S = "tagesbericht:status_allein_1128";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const tag = (datum, status, eintraege = []) => ({ datum, status, von: null, bis: null, version: 2, nachgetragen: false, geaendert_am: "2026-11-23T16:00:00Z", eintraege });
const gespeichert = (datum, version, extra = {}) => ({ datum, status: null, von: null, bis: null, version, nachgetragen: false, geaendert_am: "2026-11-24T10:00:00Z", eintraege: [], ...extra });

describe("① ② rendu (react-dom/server)", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const html = (tage, datum, nurLesen = false) => renderToStaticMarkup(<TagEditor bericht={demoBericht(tage)} datum={datum} nurLesen={nurLesen} onGespeichert={() => {}} />);
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(HEUTE); });
  afterEach(() => { vi.useRealTimers(); karte(undefined); });
  const FAELLE = {
    "büro seul (passé)": () => html([tag(MO, "buero")], MO),
    "büro seul (aujourd'hui)": () => html([tag(DI, "buero")], DI),
    "homeoffice + texte": () => html([tag(MO, "homeoffice", [{ thema_id: T1, erledigt: "Karten geprüft", geplant: null, zielbezug: null }])], MO),
    "urlaub": () => html([tag(MO, "urlaub")], MO),
    "sans statut": () => html([tag(MO, null)], MO),
    "lecture": () => html([tag(MO, "buero")], MO, true),
    "jour neuf": () => html([], DI),
  };

  it("① clé AUS (absente, aus, autre valeur, an sans module) = le rendu d'hier au même octet ; sentinelle AN", () => {
    for (const basis of [{ [M]: "an" }, { [M]: "an", "tagesbericht:schnell": "an", "tagesbericht:design": "an", "tagesbericht:kompakt": "an" }]) {
      for (const [fall, f] of Object.entries(FAELLE)) {
        karte(basis);
        const ohne = f();
        expect(ohne, fall).not.toContain(DEMANDE);
        for (const wert of ["aus", "ja", "AN"]) { karte({ ...basis, [S]: wert }); expect(f(), fall + " · " + wert).toBe(ohne); }
        const { [M]: _m, ...ohneModul } = basis;
        karte(ohneModul); const leer = f();
        karte({ ...ohneModul, [S]: "an" }); expect(f(), fall + " · sans module").toBe(leer);
      }
    }
    karte({ [M]: "an", [S]: "an" });
    expect(FAELLE["büro seul (passé)"]()).toContain(DEMANDE);
  });

  it("② clé AN : un statut de TRAVAIL sans aucune case remplie → la demande ; jamais sinon", () => {
    for (const basis of [{ [M]: "an", [S]: "an" }, { [M]: "an", [S]: "an", "tagesbericht:schnell": "an", "tagesbericht:design": "an", "tagesbericht:kompakt": "an" }]) {
      karte(basis);
      for (const st of ["buero", "homeoffice", "aussendienst", "einsatz", "bereitschaft"]) {
        for (const d of [MO, DI]) {
          const h = html([tag(d, st)], d);
          expect(h, st + d).toContain(DEMANDE);
          expect(h, st + d).toMatch(/<p class="tb-hinweis" role="alert" data-anker="tagesbericht.status-allein">/);
        }
        // une case remplie (Erledigt, Geplant ou Zielbezug d'une Aufgabe) : abgegeben, plus de demande
        for (const f of ["erledigt", "geplant", "zielbezug"]) {
          const e = { thema_id: T1, erledigt: null, geplant: null, zielbezug: null, [f]: "Etwas getan" };
          expect(html([tag(MO, st, [e])], MO), st + f).not.toContain(DEMANDE);
        }
        // une case faite seulement de marques ne compte pas (comme le serveur ne la reçoit pas : null)
        expect(html([tag(MO, st, [{ thema_id: T1, erledigt: "- ", geplant: null, zielbezug: null }])], MO)).toContain(DEMANDE);
      }
      for (const st of ["urlaub", "krank", "frei", "schulung", "feiertag", null]) expect(html([tag(MO, st)], MO), String(st)).not.toContain(DEMANDE);
      expect(html([tag(MO, "buero")], MO, true)).not.toContain(DEMANDE);           // la GF qui lit : jamais
      expect(html([tag(MI, "buero")], MI)).not.toContain(DEMANDE);                  // un jour futur : jamais
      expect(html([], DI)).not.toContain(DEMANDE);                                 // jour neuf, sans statut : rien encore
    }
  });
});

describe("③ geste (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  // après resetModules, la carte des clés est celle du module NEUF (celle que TagEditor lit)
  const { schalterLeserSetzen: setzen } = await import("../../../lib/schalterKarte.js");
  const karte = (k) => setzen(k === undefined ? null : () => k);
  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const feld = (b, themaId, key) => alle(b, (n) => n.type === "textarea" && String(n.props.id).endsWith("-" + themaId + "-" + key))[0];
  const demande = (b) => finden(b, "data-anker", "tagesbericht.status-allein");
  beforeEach(() => {
    zuruecksetzen(); vi.useFakeTimers(); vi.setSystemTime(HEUTE);
    D.neuLaden = vi.fn(); D.zuruecksetzen = vi.fn();
    D.schreib = vi.fn(async ({ datum, version, tag: t }) => gespeichert(datum, (version || 0) + 1, { status: t.status }));
    vi.stubGlobal("document", { addEventListener() {}, removeEventListener() {} });
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); karte(undefined); });

  for (const an of [false, true]) {
    it(`clé ${an ? "AN" : "AUS"} : « Büro » sur un jour neuf — le statut part ${an ? "et la demande paraît, puis part avec la première case" : "(rien de montré : l'écran d'hier)"}`, async () => {
      karte(an ? { [M]: "an", [S]: "an" } : { [M]: "an" });
      const e = <TagEditor bericht={demoBericht([])} datum={DI} onGespeichert={() => {}} />;
      let b = await rendern(e, R);
      expect(demande(b)).toHaveLength(0);
      alle(b, (n) => n.type === "button" && String(n.props.id).endsWith("-status"))[0].props.onClick();
      b = await rendern(e, R, 1);
      alle(b, (n) => n.props && n.props.role === "option" && n.props["data-wert"] === "buero")[0].props.onClick();
      b = await rendern(e, R, 1);
      expect(demande(b)).toHaveLength(an ? 1 : 0);
      vi.advanceTimersByTime(1500); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(1);
      expect(D.schreib.mock.calls[0][0]).toMatchObject({ datum: DI, version: null, tag: { status: "buero", eintraege: [] } });
      b = await rendern(e, R, 1);
      expect(demande(b)).toHaveLength(an ? 1 : 0);                 // enregistré, toujours pas abgegeben
      feld(b, T1, "erledigt").props.onChange({ target: { value: "Karten geprüft" } });
      b = await rendern(e, R, 1);
      expect(demande(b)).toHaveLength(0);
      vi.advanceTimersByTime(1500); await ruhe();
      expect(D.schreib).toHaveBeenCalledTimes(2);
      expect(D.schreib.mock.calls[1][0]).toMatchObject({ version: 1, tag: { status: "buero", eintraege: [{ thema_id: T1, erledigt: "Karten geprüft" }] } });
    });
  }
});
