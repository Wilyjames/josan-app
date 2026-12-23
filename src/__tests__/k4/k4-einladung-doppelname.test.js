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
//   ② zweiter Klick, nachdem das Schreiben stand (und das Doppelklick-Fenster
//     von 0,8 s vorbei ist) → eine zweite Fiche (zwei Personen anlegen bleibt
//     möglich : die Sperre gilt nur, solange die Anfrage läuft) ;
//   ③ Schreiben hängt → nach der Frist ist « + Mitarbeiter » wieder frei ;
//   ④ `admin-accounts` antwortet nicht → `callAdmin` lehnt nach der Frist ab,
//     mit einem Satz, der sagt, was zu tun ist ;
//   ⑤ Einladen ohne Antwort → der Knopf wird wieder frei, der Fehler steht im
//     Toast, die Kontenliste wird neu gelesen (Status statt zweiter Einladung) ;
//   ⑥ Dauer-Sicherung (war grün) : langsame Antwort → EIN Aufruf, kein Abbruch ;
//     500er → Fehler im Toast, Knopf frei ;
//   ⑨ späte Antwort : Frist abgelaufen, neuer Klick, DANACH kommt die erste
//     Antwort doch → ein Konto, keine zweite Einladung (Auth kennt jede E-Mail
//     einmal ; `admin-accounts` macht aus « already registered » ein 409, VOR
//     jedem Profil) ; die späte Antwort ändert am Schirm nichts mehr ;
//   ⑧ die Kontenliste antwortet nicht (Probe : 40 s) → nach der Frist steht
//     ein Fehler statt « Wird geladen … » ohne Ende ;
//   ⑦ nach der Frist ein neuer Versuch, während der Server das Konto doch
//     angelegt hat → die neu gelesene Liste trägt EIN Konto, der zweite
//     Versuch endet im 409 « besteht schon » — kein zweites Konto, kein Doppel.
//
//  DATEN ERFUNDEN.
// ============================================================
import * as MAIL from "../../modules/stammdaten/mailNichtRaus1223.js";   // P6 23.12
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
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
  const fn = await modul("../../lib/funktionen.js");   // Meldung 10 (30.10) : la fiche neuve naît Helfer — `standardFunktion` est un import de App.jsx
  const an = await modul("../../modules/verwaltung/mitarbeiterAnlegen.js");   // K1-M16-BAU (31.10) : die Anlage ist ein Import von App.jsx (`ficheMitSpurAnlegen`)
  const zs = await modul("../../modules/stammdaten/stammMaZeilenSchalter.js");   // n°453 (22.11, perf:stamm_ma_zeilen) : `stammMaZeileSofort` ist ein Import von StammdatenSchirm.jsx — der Körper von `add` ruft ihn
  const fabrik = new Function("mitarbeiterSchreiben", "setMaSuche", "toast", "tt", "schreibFehlerText", "neueFicheZeigen", "uid", "logEreignis", "stammNeueFiche", "standardFunktion", "ficheMitSpurAnlegen", "stammMaZeileSofort",
    `${koerper};\nreturn { add };`);
  return fabrik(schreiben, () => {}, () => {}, (s) => s, (e) => String(e), () => {}, () => "neu" + (++n),
    () => Promise.resolve(), sperre, fn.standardFunktion, an.neuerMitarbeiterMitSpur, zs.stammMaZeileSofort);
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

  it("② (a) schnelles Schreiben : nach Ende der Anfrage und 1 s legt ein Klick die zweite, gewollte Person an", async () => {
    const { add } = await stammGesten({ schreiben });
    add(); offen.splice(0).forEach((r) => r(true)); await vi.advanceTimersByTimeAsync(1000);
    add(); offen.splice(0).forEach((r) => r(true)); await vi.advanceTimersByTimeAsync(1000);
    add();
    expect(sd.mitarbeiter.filter((m) => m.name === "Neuer Mitarbeiter").map((m) => m.id)).toEqual(["neu1", "neu2", "neu3"]);
  });

  it("① der zweite Klick schreibt nicht ein zweites Mal und legt keine zweite Spur an", async () => {
    let schreibungen = 0;
    const { add } = await stammGesten({ schreiben: (mutation) => { schreibungen++; return schreiben(mutation); } });
    add(); add(); add();
    expect(schreibungen).toBe(1);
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
async function kontoGesten({ invoke, liste = () => [], listeHaengt = false }) {
  const ef = await modul("../../modules/verwaltung/einladung.js");
  const stand = { busy: [], toasts: [], konten: null, listen: 0, fehler: null };
  const koerperAdmin = schnitt("const callAdmin=async(body)=>{", "const accOf=");
  const koerperInvite = schnitt("const inviteMA=async(m)=>{", "\n  // ====");
  const fabrik = new Function("supabase", "demoOn", "demoAdmin", "sd", "adminAntwortFehler", "adminMitFrist", "kontoFristText", "kontenMitStand", "setKonten", "setKontenFehler",
    "toast", "tt", "useEffect", "isAdmin", "darfEinladen", "setBusyK", "logEreignis", "verlaufAkteur", "location",
    "drole", "kontenMerken", "kontenCacheBinden", "kontenAusCache", "klartextBreit", "einladungSatz", "versandTon",   // 04.11.2026 · AUD-D01-G1-012 : la liste gardée 60 s ; T44 I1 : klartextBreit (fehler:klartext_breit, AUS = le texte tel quel)
    `${koerperAdmin};\n${koerperInvite};\nreturn { callAdmin, inviteMA, loadKonten };`);
  const g = fabrik({ functions: { invoke: (name, { body }) => { if (body.action === "list") { stand.listen++; if (listeHaengt) return new Promise(() => {}); return Promise.resolve({ data: { profiles: liste() } }); } return invoke(body); } } },
    false, null, {}, async (e) => e, ef.adminMitFrist, ef.kontoFristText, ef.kontenMitStand, (k) => { stand.konten = typeof k === "function" ? k(stand.konten) : k; /* 11.11.2026 (lot C, C1) : une relecture ratée garde la liste déjà lue ; jamais lue → [] */ }, (f) => { stand.fehler = f; },
    (t, art) => stand.toasts.push([t, art]), (s) => s, () => {}, true, true, (b) => stand.busy.push(b),
    () => Promise.resolve(), () => ({ name: "Master Probe", rolle: "master" }), { origin: "http://bank" },
    "master", (_k, l) => l, () => {}, () => null, (await modul("../../lib/klartextBreit.js")).klartextBreit, MAIL.einladungSatz, MAIL.versandTon);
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

  it("⑦ (b) Frist, dann neuer Versuch : der Server hatte das Konto doch angelegt → EIN Konto, 409, kein Doppel", async () => {
    const konten = []; let aufrufe = 0;
    const invoke = (body) => {
      aufrufe++;
      if (konten.some((k) => k.email === body.email))
        return Promise.resolve({ data: null, error: Object.assign(new Error("Für diese E-Mail besteht schon ein Konto — die Einladung lässt sich erneut senden statt ein zweites Konto anzulegen."), { status: 409 }) });
      konten.push({ id: "u" + aufrufe, email: body.email, role: "mitarbeiter", mitarbeiter_id: body.mitarbeiter_id });
      return new Promise(() => {});   // das Konto steht, die Antwort kommt nie
    };
    const { inviteMA, stand } = await kontoGesten({ invoke, liste: () => konten.slice() });
    inviteMA(MA);
    await vi.advanceTimersByTimeAsync(31000);
    expect(stand.busy, "Knopf wieder frei").toEqual([MA.id, ""]);
    expect(stand.konten, "die neu gelesene Liste zeigt das entstandene Konto").toHaveLength(1);
    await inviteMA(MA);
    expect(konten, "kein zweites Konto").toHaveLength(1);
    expect(stand.toasts.some(([t, a]) => a === "warn" && /besteht schon ein Konto/.test(t))).toBe(true);
  });

  it("⑧ die Kontenliste antwortet nicht → nach der Frist ein lesbarer Fehler statt « Wird geladen … »", async () => {
    const { loadKonten, stand } = await kontoGesten({ invoke: () => new Promise(() => {}), listeHaengt: true });
    loadKonten();
    await vi.advanceTimersByTimeAsync(31000);
    expect(stand.konten, "die Liste ist gelesen-gescheitert, nicht « null »").toEqual([]);
    expect(String(stand.fehler)).toMatch(/keine Antwort/i);
  });

  // ⑨ — das Double hält den Vertrag von `admin-accounts` (index.ts, action "invite") : Auth legt eine E-Mail
  // genau einmal an ; die zweite Anlage scheitert (422 « already registered ») und wird VOR dem Profil-Upsert
  // zu 409 `konto_besteht`. Der Vertrag selbst wird unten an der Quelle gelesen.
  const authDouble = ({ anlegenNachMs, antwortNachMs }) => {
    const konten = []; const mails = []; let n = 0;
    const invoke = (body) => new Promise((antworte) => {
      const erste = n++ === 0;   // nur die erste Anfrage ist langsam ; der zweite Klick kommt sofort an
      setTimeout(() => {
        if (konten.some((k) => k.email === body.email)) {
          antworte({ data: null, error: Object.assign(new Error("Für diese E-Mail besteht schon ein Konto — die Einladung lässt sich erneut senden statt ein zweites Konto anzulegen."), { status: 409 }) });
          return;
        }
        konten.push({ id: "u" + konten.length, email: body.email, role: "mitarbeiter", mitarbeiter_id: body.mitarbeiter_id }); mails.push(body.email);
        setTimeout(() => antworte({ data: { ok: true, delivery: "smtp_accepted" } }), erste ? Math.max(0, antwortNachMs - anlegenNachMs) : 500);
      }, erste ? anlegenNachMs : 500);
    });
    return { konten, mails, invoke };
  };

  for (const [fall, anlegenNachMs] of [["das Konto entstand sofort, nur die Antwort kam spät", 0], ["die erste Anfrage legte erst nach dem zweiten Klick an", 33000]]) {
    it(`⑨ späte Antwort (${fall}) → EIN Konto, EINE Einladungs-Mail, die späte Antwort ändert nichts`, async () => {
      const a = authDouble({ anlegenNachMs, antwortNachMs: 40000 });
      const { inviteMA, stand } = await kontoGesten({ invoke: a.invoke, liste: () => a.konten.slice() });
      inviteMA(MA);
      await vi.advanceTimersByTimeAsync(31000);               // Frist : Fehler im Toast, Knopf frei
      expect(stand.toasts.some(([t, x]) => x === "warn" && /keine Antwort/i.test(t)), "der sichtbare Fehler nach der Frist").toBe(true);
      inviteMA(MA);                                           // der Mensch klickt erneut
      await vi.advanceTimersByTimeAsync(15000);               // jetzt kommt auch die erste Antwort (t = 40 s)
      expect(a.konten, "kein zweites Konto").toHaveLength(1);
      expect(a.mails, "keine zweite Einladungs-Mail").toHaveLength(1);
      expect(stand.busy, "zweimal « … », zweimal wieder frei").toEqual([MA.id, "", MA.id, ""]);
      const erfolg = stand.toasts.filter(([t]) => /übergeben|gesendet/.test(t)).length;
      const besteht = stand.toasts.filter(([t]) => /besteht schon ein Konto/.test(t)).length;
      expect(erfolg + besteht, "der zweite Versuch meldet genau einmal sein Ergebnis ; die späte erste Antwort meldet nichts").toBe(1);
    });
  }

  it("⑨ der Vertrag an der Quelle : « already registered » wird 409 VOR dem Profil-Upsert (kein zweites Profil)", () => {
    const EF = readFileSync(new URL("../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8");
    const invite = EF.slice(EF.indexOf('if (action === "invite") {'), EF.indexOf('if (action === "reinvite") {'));
    const i409 = invite.indexOf('grund: "konto_besteht"');
    expect(i409, "422/already registered → 409 konto_besteht").toBeGreaterThan(-1);
    expect(invite).toMatch(/istDoppelt = status === 422 \|\| \/already \(been \)\?registered/);
    expect(i409, "die Doppel-Antwort kommt vor dem Upsert des Profils").toBeLessThan(invite.indexOf('from("profiles").upsert('));
  });
});
