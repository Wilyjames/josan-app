// ============================================================
//  29.10.2026 · K4-BUERO-NAME (Leitstand K4 ; Koordinator #43 6492872660,
//  Antwort des Inhabers : « le panel d'invitation beugait… c'était un
//  mitarbeiter pour le baustelle » — der Doppel-Eintrag ist von Hand gelöscht).
//
//  GEMESSENE URSACHE (Browser-Probe, PGlite, Rolle master, Stammdaten) :
//  ein Doppelklick auf « + Mitarbeiter » legt ZWEI Fichen « Neuer Mitarbeiter »
//  an (zwei uid(), je eine Zeile in `app:stammdaten`, auch nach Neuladen).
//  Die Mutation von `add` ist nur je id idempotent (STAMM-NEUE-FICHE-ZWEIMAL) ;
//  jeder Klick erfindet eine neue id. Daneben hängt das Einladungs-Panel ohne
//  Antwort von `admin-accounts` unbegrenzt auf « … » (keine Frist) — wer dann
//  den MA neu anlegt, trägt denselben Namen zweimal.
//
//  Die Bank spielt die Gesten SO, WIE App.jsx SIE SCHREIBT : die Körper von
//  `add`/`neuerMitarbeiterMitSpur` und `callAdmin`/`inviteMA` werden aus der
//  Quelle geschnitten und mit Doubles ausgeführt (kein DOM in dieser Bank).
//
//  Fälle :
//   ① Doppelklick « + Mitarbeiter », Schreiben läuft noch → EINE Fiche ;
//   ② zweiter Klick, nachdem das Schreiben stand und die Sperre abgelaufen
//     ist → eine zweite Fiche (gewollt : zwei Personen anlegen bleibt möglich) ;
//   ③ Schreiben hängt → nach der Frist ist « + Mitarbeiter » wieder frei ;
//   ④ `admin-accounts` antwortet nicht → `callAdmin` lehnt nach der Frist ab,
//     mit einem Satz, der sagt, was zu tun ist ;
//   ⑤ Einladen ohne Antwort → der Knopf wird wieder frei, der Fehler steht im
//     Toast, die Kontenliste wird neu gelesen (Status statt zweiter Einladung) ;
//   ⑥ Dauer-Sicherung (war grün) : langsame Antwort → EIN Aufruf, kein Abbruch ;
//     500er → Fehler im Toast, Knopf frei.
//
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const PORTEE = APP.slice(APP.indexOf("function Stammdaten({data,setStammdaten,"));
const schnitt = (von, bis) => {
  const i = PORTEE.indexOf(von);
  const j = PORTEE.indexOf(bis, i + von.length);
  if (i < 0 || j < 0) throw new Error(`Schnitt nicht gefunden: ${von} … ${bis}`);
  return PORTEE.slice(i, j);
};
// Die Module, die App.jsx für diese Gesten importiert (vor dem Fix gibt es sie nicht : dann undefined).
const modul = async (p) => { try { return await import(p); } catch { return {}; } };

// ---------- ① ② ③ « + Mitarbeiter » ----------
async function stammGesten({ schreiben }) {
  const nf = await modul("../../modules/verwaltung/neueFiche.js");
  const sperre = nf.neueFicheSperre ? nf.neueFicheSperre() : undefined;
  const koerper = schnitt("const add=()=>{", ";const neueFicheZeigen=");
  let n = 0;
  const fabrik = new Function("mitarbeiterSchreiben", "setMaSuche", "toast", "tt", "schreibFehlerText", "neueFicheZeigen", "uid", "logEreignis", "stammNeueFiche",
    `${koerper};\nreturn { add };`);
  return fabrik(schreiben, () => {}, () => {}, (s) => s, (e) => String(e), () => {}, () => "neu" + (++n),
    () => Promise.resolve(), sperre);
}

describe("K4-BUERO-NAME ①–③ · « + Mitarbeiter » legt bei Doppelklick EINE Fiche an", () => {
  let sd; let offen;
  // Das Double von `mitarbeiterSchreiben` : optimistisch sofort (wie mutiereStammdaten), der Server antwortet später.
  const schreiben = (mutation) => { sd = mutation(sd); return new Promise((r) => offen.push(r)); };
  beforeEach(() => { vi.useFakeTimers(); sd = { mitarbeiter: [{ id: "b1", name: "Bert Bauprobe" }] }; offen = []; });
  afterEach(() => { vi.useRealTimers(); });

  it("① zwei Klicks, das erste Schreiben läuft noch → genau eine « Neuer Mitarbeiter »", async () => {
    const { add } = await stammGesten({ schreiben });
    add(); await vi.advanceTimersByTimeAsync(150); add();
    expect(sd.mitarbeiter.filter((m) => m.name === "Neuer Mitarbeiter").map((m) => m.id)).toHaveLength(1);
  });

  it("② das Schreiben stand, die Sperre ist abgelaufen → ein zweiter Klick legt eine zweite Person an", async () => {
    const { add } = await stammGesten({ schreiben });
    add(); offen.splice(0).forEach((r) => r(true)); await vi.advanceTimersByTimeAsync(5000);
    add();
    expect(sd.mitarbeiter.filter((m) => m.name === "Neuer Mitarbeiter")).toHaveLength(2);
  });

  it("③ das Schreiben hängt → nach der Frist ist « + Mitarbeiter » wieder frei (keine Dauersperre)", async () => {
    const { add } = await stammGesten({ schreiben });
    add(); await vi.advanceTimersByTimeAsync(2000); add();
    expect(sd.mitarbeiter.filter((m) => m.name === "Neuer Mitarbeiter"), "in der Frist : gesperrt").toHaveLength(1);
    await vi.advanceTimersByTimeAsync(25000); add();
    expect(sd.mitarbeiter.filter((m) => m.name === "Neuer Mitarbeiter"), "nach der Frist : frei").toHaveLength(2);
  });
});

// ---------- ④ ⑤ ⑥ Einladen ----------
async function kontoGesten({ invoke }) {
  const ef = await modul("../../modules/verwaltung/einladung.js");
  const stand = { busy: [], toasts: [], konten: null, listen: 0 };
  const koerperAdmin = schnitt("const callAdmin=async(body)=>{", "const accOf=");
  const koerperInvite = schnitt("const inviteMA=async(m)=>{", "\n  // ====");
  const fabrik = new Function("supabase", "demoOn", "demoAdmin", "sd", "adminAntwortFehler", "adminMitFrist", "setKonten", "setKontenFehler",
    "toast", "tt", "useEffect", "isAdmin", "darfEinladen", "setBusyK", "logEreignis", "verlaufAkteur", "location",
    `${koerperAdmin};\n${koerperInvite};\nreturn { callAdmin, inviteMA, loadKonten };`);
  const g = fabrik({ functions: { invoke: (name, { body }) => { if (body.action === "list") { stand.listen++; return Promise.resolve({ data: { profiles: [] } }); } return invoke(body); } } },
    false, null, {}, async (e) => e, ef.adminMitFrist, (k) => { stand.konten = k; }, () => {},
    (t, art) => stand.toasts.push([t, art]), (s) => s, () => {}, true, true, (b) => stand.busy.push(b),
    () => Promise.resolve(), () => ({ name: "Master Probe", rolle: "master" }), { origin: "http://bank" });
  return { ...g, stand };
}
const MA = { id: "k1", name: "Kai Kettenprobe", email: "kai@k4p.test" };

describe("K4-BUERO-NAME ④–⑥ · das Einladungs-Panel zeigt den Fehler, statt zu hängen", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it("④ `admin-accounts` antwortet nicht → `callAdmin` lehnt nach der Frist ab, mit Handlungssatz", async () => {
    const { callAdmin } = await kontoGesten({ invoke: () => new Promise(() => {}) });
    let ergebnis = "offen";
    callAdmin({ action: "invite", email: MA.email, role: "mitarbeiter", mitarbeiter_id: MA.id }).then(() => { ergebnis = "ok"; }, (e) => { ergebnis = e; });
    await vi.advanceTimersByTimeAsync(31000);
    expect(ergebnis, "nach 31 s ohne Antwort").not.toBe("offen");
    expect(String(ergebnis && ergebnis.message)).toMatch(/keine Antwort/i);
    expect(String(ergebnis && ergebnis.message)).toMatch(/neu (ge)?laden|Status/i);
  });

  it("⑤ Einladen ohne Antwort → Knopf frei, Fehler im Toast, Kontenliste neu gelesen", async () => {
    const { inviteMA, stand } = await kontoGesten({ invoke: () => new Promise(() => {}) });
    inviteMA(MA);
    await vi.advanceTimersByTimeAsync(31000);
    expect(stand.busy, "der Knopf geht auf « … » und wieder zurück").toEqual([MA.id, ""]);
    expect(stand.toasts.some(([t, a]) => a === "warn" && /keine Antwort/i.test(t))).toBe(true);
    expect(stand.listen, "die Liste wird gelesen : sie sagt, ob das Konto doch entstand").toBeGreaterThan(0);
  });

  it("⑥ Dauer-Sicherung : langsame Antwort (25 s) → EIN Aufruf, Erfolg, Knopf frei", async () => {
    let aufrufe = 0;
    const { inviteMA, stand } = await kontoGesten({ invoke: () => { aufrufe++; return new Promise((r) => setTimeout(() => r({ data: { ok: true, delivery: "smtp_accepted" } }), 25000)); } });
    inviteMA(MA);
    await vi.advanceTimersByTimeAsync(26000);
    expect(aufrufe).toBe(1);
    expect(stand.busy).toEqual([MA.id, ""]);
    expect(stand.toasts.some(([t]) => /Einladung an den E-Mail-Server übergeben/.test(t))).toBe(true);
  });

  it("⑥ Dauer-Sicherung : 500er → Fehler im Toast, Knopf frei", async () => {
    const { inviteMA, stand } = await kontoGesten({ invoke: () => Promise.resolve({ data: null, error: new Error("Edge Function returned a non-2xx status code") }) });
    await inviteMA(MA);
    expect(stand.busy).toEqual([MA.id, ""]);
    expect(stand.toasts.some(([t, a]) => a === "warn" && /non-2xx/.test(t))).toBe(true);
  });
});
