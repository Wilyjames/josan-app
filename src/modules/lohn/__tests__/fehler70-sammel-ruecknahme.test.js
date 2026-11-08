// ============================================================
//  31.10.2026 · FEHLER 70 / B-02 (Entscheid K1E-13) — BANK DER SAMMEL-RÜCKNAHME.
//
//  DER BEFUND (`fix/rueckweg-sammelfreigabe` @ 55905ad2b, Register FEHLER 70) :
//  die Sammel-Freigabe `lohnSammelRepository.sammelFreigeben`
//  (`sammelfreigabe.js:145`) hatte KEINEN Rückweg — `gate-sweep --rot` nannte
//  genau diese Zeile (RÜCKWEG R1). Der Einzel-Rückweg existierte, nur im
//  Nachbarobjekt derselben Domäne : `lohnRepository.freigabeZuruecknehmen`
//  (`repository.js:620`), die genaue Umkehrung — dieselbe Karte
//  `LOHN_FREIGABE_KEY`, derselbe Schlüssel `freigabeSchluessel`, Pflichtgrund.
//  Eine `@rueckweg`-Marke allein hätte nicht gegriffen : `gate-sweep.mjs:2004`
//  verlangt die Schwester im SELBEN Korpus (`tor.geschwister`).
//
//  WAS DIESE BANK HÄLT :
//   ① SCHALTER AUS (Standard) : die Tür rührt nichts an — keine Karte, kein
//     Verlauf, keine Glocke. Der Zustand von Prod ändert sich nicht.
//   ② SCHALTER AN, OHNE GRUND : nichts geschrieben (Pflichtgrund, n°158).
//   ③ SCHALTER AN, MIT GRUND : je Mann DER BESTEHENDE Einzel-Rückweg — die
//     Sammel-Rücknahme hinterlässt Karte, Verlauf und Glocken MOT POUR MOT wie
//     n Einzel-Rücknahmen (dieselbe Schwester-Prüfung wie ① der Bank 15-H1).
//   ④ TEILERFOLG : ein Mann, der nicht freigegeben ist, wird ÜBERSPRUNGEN und
//     GENANNT ; die anderen gehen durch. Kein halbes Schreiben je Mann.
//   ⑤ MONAT ZU : jeder Mann wird genannt, nichts geschrieben.
//   ⑥ Der Schalter heisst `lohn:sammelruecknahme` und ist Standard AUS.
//
//  Vor dem Fix ROT : `sammelZuruecknehmen` gibt es nicht.
//
//  ------------------------------------------------------------
//  31.10.2026 · AUFLAGEN-NACHZUG (Urteil K4-PRÜFER-30, #43 6539961510 —
//  GRÜN mit drei Auflagen). Was die drei Klauseln unten halten, und WARUM
//  sie nötig waren :
//
//   ⑦ AUFLAGE 1 — DAS RECHT AN DER SAMMEL-TÜR HAT KEINEN ZEUGEN.
//     Die Mutation M5 des Prüfers (`lohnRolleFehler` an der Sammel-Tür
//     entfernt, `sammelfreigabe.js`) liess die Bank GRÜN : 9 von 9. Keiner
//     der neun Fälle fuhr die Tür mit einer fremden oder fehlenden Rolle.
//     Kein Geld- und kein Rechte-Loch — die `torWache("lohn")` steht an der
//     Tür und der Einzel-Rückweg prüft `lohnRolleFehler` je Mann noch
//     einmal (`repository.js:621`) —, aber die DRITTE Prüfung hatte keinen
//     Zeugen. ⑦ ist dieser Zeuge.
//     WARUM DIE KLAUSEL M5 WIRKLICH FÄNGT, und nicht nur das Recht nachsagt :
//     die `torWache` liest den AKTEUR DER SITZUNG (`torwache.js:67`,
//     `verlaufAkteur()`), nicht das durchgegebene `drole` — und ausserhalb
//     einer Sitzung SCHWEIGT sie (`if (!drole) return null`, `:69`). In dieser
//     Bank ist kein Sitzungs-Akteur gesetzt. Fällt also die Prüfung an der Tür
//     weg, kommt die fremde Rolle DURCH die Tür ; erst der Einzel-Rückweg
//     weist dann jeden Mann einzeln ab, und das ändert die FORM der Antwort :
//     aus einem REFUS der Tür wird eine Liste `uebersprungen`. Genau diese
//     Form prüft ⑦ — darum ist sie mit M5 rot und ohne M5 grün.
//   ⑧ AUFLAGE 2 — DER EINZIGE ERLAUBTE IMPORTEUR VON
//     `freigabeZuruecknehmenRoh` WIRD FESTGENAGELT. Die rohe Tür ist ein
//     öffentlicher Export ohne `torWache` und ohne Schlange ; auf dem
//     gebauten Weg gedeckt (die Sammel-Tür hat beides), aber ein ZWEITER
//     Aufrufer ausserhalb der Schlange hätte ein unserialisiertes
//     Lese-Schreib-Paar auf der EINEN Karte `state:lohnfreigabe` — genau
//     das Rennen, das ENTSCHIEDEN 3 vermeidet. Bisher stand der Grund nur
//     im Kommentar ; jetzt steht ein Wächter davor.
//   ⑨ KLEINIGKEIT — EIN ZWEIMAL ÜBERGEBENER MANN WIRD GENANNT. Er wurde
//     still verworfen (`if (gesehen.has(id)) continue;`) : weder
//     zurückgenommen noch genannt. Für Geld harmlos, aber es verfehlte das
//     Versprechen der Tür. Vor dem Nachzug ROT.
//
//  ------------------------------------------------------------
//  31.10.2026 · ZWEITER AUFLAGEN-NACHZUG (Urteil K4-PRÜFER-33, #43 6540443067
//  — GRÜN mit drei Auflagen auf `fix/b02-auflagen` @ `a0d38ff38`).
//
//   ⑩ AUFLAGE 1 — DER SCHALTER HATTE KEINEN WÄCHTER. `sammelRuecknahmeAn`
//     trägt dieselbe Überstimmung wie die Tür aus FEHLER 71
//     (`typeof schalter === "boolean"`, K4-PRÜFER-31 A1, #43 6540049690) :
//     ein Aufrufer kann den Schalter ERSETZEN statt ihn zu lesen. ⑥ prüft
//     nur den NAMEN des Schalters ; keine Klausel nagelte fest, dass der
//     Parameter der BANK gehört. Heute ohne Wirkung — die Tür hat NULL
//     Aufrufer —, und genau darum war es eine Auflage und kein ROT ; mit dem
//     ersten Schirm wäre es eines. ⑩ ist dieser Wächter ; der Satz an der
//     Quelle steht in `sammelfreigabe.js` bei `sammelRuecknahmeAn`.
//
//   ⑧ BLEIBT, MIT SEINEM ZUSCHNITT IM NAMEN (Auflage 2). Der Prüfer hat mit
//     einer Sonde belegt, was die Klausel NICHT sieht : ein benannter Import
//     der rohen Tür in `scripts/` bleibt GRÜN, weil `quellen()` auf
//     `join(WURZEL, "src")` läuft. Der Zuschnitt steht jetzt im Namen beider
//     Klauseln und über `ERLAUBT` — dort auch, warum er nicht ausgeweitet
//     wurde, mit der Messung dazu (Auflage 3 ebenso : unten bei ⑧).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { cwd } from "node:process";   // ausdrücklich importiert : `globals.browser` kennt kein `process` (eslint)
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { VERWALTUNG_KEY } from "../../verwaltung/repository.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { lohnRepository, LOHN_FREIGABE_KEY, FREIGEGEBEN, ZURUECKGENOMMEN } from "../repository.js";
import { lohnSammelRepository, SAMMEL_RUECKNAHME_SCHALTER } from "../sammelfreigabe.js";

globalThis.__srGlocken = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__srGlocken.push(n); return n; },
    sendeAlle: async (l) => { globalThis.__srGlocken.push(...l); return l; },
    zurueckziehen: async () => {} } };
});

const MONAT = "2026-09";
const JETZT = new Date("2026-09-30T09:00:00.000Z");
const GRUND = "FEHLER 70, Bank : der Monat wird neu gerechnet";
const ma = (i) => ({ id: `ma-sr-${i}`, name: `SR-MA ${String(i).padStart(2, "0")}` });

/** Die Welt : n MA, keine Sperre — die Freigabe soll ja GELINGEN, damit es
 *  etwas zurückzunehmen gibt. */
async function welt(n) {
  const alle = Array.from({ length: n }, (_, i) => ma(i + 1));
  await sSet(STAMMDATEN_KEY, { mitarbeiter: alle });
  await sSet(VERWALTUNG_KEY, { dokumentTypen: [], maDokumente: [], maFunktionen: {} });
  const sd = await sGet(STAMMDATEN_KEY, null);
  const lohnRes = { rows: alle.map((m) => ({ maId: m.id, name: m.name, ohneSatz: 0, auszahlung: 100, rows: [] })) };
  return { alle, sd, lohnRes };
}

const leeren = () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__srGlocken.length = 0;
  queryClient.clear();
};

beforeEach(() => {
  vi.useRealTimers();
  setDemo(true);
  leeren();
  setActiveLang("de");
});

const kandidatenVon = (alle) => alle.map((m) => ({ name: m.name, mitarbeiterId: m.id }));

/** Freigeben, damit es einen Rückweg zu gehen gibt. */
const freigeben = ({ alle, sd, lohnRes }) => lohnSammelRepository.sammelFreigeben({ monat: MONAT,
  kandidaten: kandidatenVon(alle), akteur: "SR-LOHN", drole: "lohn", stammdaten: sd, lohnRes });

const zurueck = ({ alle }, extra = {}) => lohnSammelRepository.sammelZuruecknehmen({ monat: MONAT,
  kandidaten: kandidatenVon(alle), grund: GRUND, akteur: "SR-LOHN", drole: "lohn", schalter: true, ...extra });

/** Was eine Rücknahme hinterlässt, ohne Uhrzeit. */
async function spuren() {
  const karte = await sGet(LOHN_FREIGABE_KEY, {});
  const ohneTs = Object.fromEntries(Object.entries(karte)
    .map(([k, v]) => [k, { ...v, freigabeTs: "*", freigabeZurueckTs: v.freigabeZurueckTs ? "*" : null }]));
  const verlauf = (await verlaufListe()).filter((e) => e.aktion === "lohn_freigabe_zurueckgenommen")
    .map((e) => ({ aktion: e.aktion, domaene: e.domaene, akteur: e.akteur, ref: e.ref, vorher: e.vorher,
      nachher: e.nachher, grund: e.grund || null, details: e.details }))
    .sort((a, b) => a.ref.localeCompare(b.ref));
  const glocken = [...globalThis.__srGlocken].filter((g) => g.id.startsWith("lohn-freigabe-zurueck:"))
    .sort((a, b) => a.id.localeCompare(b.id));
  return { karte: ohneTs, verlauf, glocken };
}

describe("① Schalter AUS — die Tür rührt nichts an", () => {
  it("ohne `schalter` (Standard) : { aus: true }, Karte unverändert, kein Verlauf, keine Glocke", async () => {
    const w = await welt(3);
    await freigeben(w);
    const vorher = await sGet(LOHN_FREIGABE_KEY, {});
    globalThis.__srGlocken.length = 0;

    const r = await lohnSammelRepository.sammelZuruecknehmen({ monat: MONAT,
      kandidaten: kandidatenVon(w.alle), grund: GRUND, akteur: "SR-LOHN", drole: "lohn" });

    expect(r.aus, "Standard AUS").toBe(true);
    expect(r.zurueckgenommen).toEqual([]);
    expect(await sGet(LOHN_FREIGABE_KEY, {}), "nichts geschrieben").toEqual(vorher);
    const s = await spuren();
    expect(s.verlauf, "kein Verlauf").toEqual([]);
    expect(s.glocken, "keine Glocke").toEqual([]);
  });

  it("`schalter: false` ausdrücklich : dasselbe, und der Pflichtgrund wird nicht einmal gefordert", async () => {
    const w = await welt(2);
    await freigeben(w);
    const vorher = await sGet(LOHN_FREIGABE_KEY, {});
    const r = await zurueck(w, { schalter: false, grund: "" });
    expect(r.aus).toBe(true);
    expect(await sGet(LOHN_FREIGABE_KEY, {})).toEqual(vorher);
  });
});

describe("② Schalter AN, ohne Grund — nichts geschrieben", () => {
  it("leerer Grund : Refus mit Phrase, Karte unverändert", async () => {
    const w = await welt(3);
    await freigeben(w);
    const vorher = await sGet(LOHN_FREIGABE_KEY, {});
    globalThis.__srGlocken.length = 0;

    await expect(zurueck(w, { grund: "   " })).rejects.toThrow("Grund ist Pflicht");

    expect(await sGet(LOHN_FREIGABE_KEY, {}), "nichts geschrieben").toEqual(vorher);
    const s = await spuren();
    expect(s.verlauf).toEqual([]);
    expect(s.glocken).toEqual([]);
  });
});

describe("③ Schalter AN, mit Grund — je Mann DER BESTEHENDE Einzel-Rückweg", () => {
  it("4 MA : Sammel-Rücknahme = 4 Einzel-Rücknahmen, Karte / Verlauf / Glocken gleich", async () => {
    vi.useFakeTimers({ now: JETZT, toFake: ["Date"] });

    let w = await welt(4);
    await freigeben(w);
    globalThis.__srGlocken.length = 0;
    for (const m of w.alle) {
      await lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: m.id,
        grund: GRUND, akteur: "SR-LOHN", drole: "lohn" });
    }
    const a = await spuren();
    expect(a.verlauf, "die Einzel-Rückwege haben gespurt").toHaveLength(4);

    leeren();
    w = await welt(4);
    await freigeben(w);
    globalThis.__srGlocken.length = 0;
    const r = await zurueck(w);
    const b = await spuren();

    expect(r.aus).toBe(false);
    expect(r.zurueckgenommen, "alle vier").toHaveLength(4);
    expect(r.uebersprungen).toEqual([]);
    expect(b, "dieselben Daten wie n Einzel-Rücknahmen").toEqual(a);
  });

  it("die Freigabe ist zurückgenommen, der Verlauf steht, und NICHTS ist gelöscht", async () => {
    const w = await welt(2);
    await freigeben(w);
    const r = await zurueck(w);

    const karte = await sGet(LOHN_FREIGABE_KEY, {});
    expect(Object.keys(karte), "die Zeilen bleiben — Markierung, keine Löschung").toHaveLength(2);
    for (const z of Object.values(karte)) {
      expect(z.status).toBe(ZURUECKGENOMMEN);
      expect(z.freigabeZurueckGrund).toBe(GRUND);
      expect(z.freigabeZurueckVon).toBe("SR-LOHN");
      expect(z.freigabeZurueckTs, "datiert").toBeTruthy();
      expect(z.freigegebenVon, "die Freigabe von vorher bleibt am Dossier").toBe("SR-LOHN");
    }
    expect(r.zurueckgenommen.map((z) => z.status)).toEqual([ZURUECKGENOMMEN, ZURUECKGENOMMEN]);
    const s = await spuren();
    expect(s.verlauf, "je Mann eine Zeile, mit Grund").toHaveLength(2);
    expect(s.verlauf.every((e) => e.grund === GRUND && e.vorher === FREIGEGEBEN)).toBe(true);
  });
});

describe("④ Teilerfolg — je Mann einzeln, der gescheiterte wird GENANNT", () => {
  it("3 freigegeben, 1 nie freigegeben : 3 zurückgenommen, 1 übersprungen mit Grund", async () => {
    const w = await welt(4);
    const nur = w.alle.slice(0, 3);
    await lohnSammelRepository.sammelFreigeben({ monat: MONAT, kandidaten: kandidatenVon(nur),
      akteur: "SR-LOHN", drole: "lohn", stammdaten: w.sd, lohnRes: w.lohnRes });
    globalThis.__srGlocken.length = 0;

    const r = await zurueck(w);

    expect(r.zurueckgenommen.map((z) => z.mitarbeiterId).sort()).toEqual(nur.map((m) => m.id).sort());
    expect(r.uebersprungen, "einer, und er wird genannt").toHaveLength(1);
    expect(r.uebersprungen[0].mitarbeiterId).toBe("ma-sr-4");
    expect(r.uebersprungen[0].grund, "mit der Phrase des Einzel-Rückwegs").toContain("nicht freigegeben");

    const karte = await sGet(LOHN_FREIGABE_KEY, {});
    expect(Object.values(karte).filter((z) => z.status === ZURUECKGENOMMEN),
      "die drei sind zurückgenommen").toHaveLength(3);
    const s = await spuren();
    expect(s.verlauf, "drei Zeilen, nicht vier").toHaveLength(3);
  });

  it("zweimal gefahren : der zweite Lauf nimmt nichts zweites zurück und schreibt nicht", async () => {
    const w = await welt(3);
    await freigeben(w);
    await zurueck(w);
    const nach1 = await sGet(LOHN_FREIGABE_KEY, {});
    globalThis.__srGlocken.length = 0;

    const r = await zurueck(w);

    expect(r.zurueckgenommen, "nichts mehr zurückzunehmen").toEqual([]);
    expect(r.uebersprungen, "alle drei genannt").toHaveLength(3);
    expect(await sGet(LOHN_FREIGABE_KEY, {}), "Karte unverändert").toEqual(nach1);
    expect(globalThis.__srGlocken.filter((g) => g.id.startsWith("lohn-freigabe-zurueck:")),
      "keine zweite Glocke").toEqual([]);
  });
});

describe("⑤ Monat zu — jeder wird genannt, nichts geschrieben", () => {
  it("geschlossener Monat : 0 zurückgenommen, 3 übersprungen, Karte unverändert", async () => {
    const w = await welt(3);
    await freigeben(w);
    const vorher = await sGet(LOHN_FREIGABE_KEY, {});
    globalThis.__srGlocken.length = 0;
    await sSet(ABSCHLUSS_KEY, { [MONAT]: { monat: MONAT, status: "geschlossen", geschlossenAm: "2026-10-01T00:00:00.000Z" } });

    const r = await zurueck(w);

    expect(r.zurueckgenommen).toEqual([]);
    expect(r.uebersprungen, "jeder Mann mit seiner Phrase").toHaveLength(3);
    expect(await sGet(LOHN_FREIGABE_KEY, {}), "nichts geschrieben").toEqual(vorher);
    const s = await spuren();
    expect(s.verlauf).toEqual([]);
    expect(s.glocken).toEqual([]);
  });
});

describe("⑥ Der Schalter", () => {
  it("heisst `lohn:sammelruecknahme`", () => {
    expect(SAMMEL_RUECKNAHME_SCHALTER).toBe("lohn:sammelruecknahme");
  });
});

describe("⑦ Das Recht AN DER SAMMEL-TÜR — der Zeuge für die dritte Prüfung (Auflage 1, M5)", () => {
  it("fremdes Profil : Refus AN DER TÜR, nichts geschrieben, kein Verlauf, keine Glocke", async () => {
    const w = await welt(3);
    await freigeben(w);
    const vorher = await sGet(LOHN_FREIGABE_KEY, {});
    globalThis.__srGlocken.length = 0;

    // `fuhrpark` IST ein Profil der Matrix (also schweigt die `torWache` nicht
    // aus Unkenntnis), aber er steht NICHT in `SCHREIB_BEREICHE.lohn`
    // (`[master, chefin, lohn]`) — genau der Fall, den die Tür abweisen muss.
    const r = zurueck(w, { drole: "fuhrpark" });

    // EIN REFUS, KEINE LISTE : die Tür weist ab, BEVOR der erste Mann
    // angefasst wird. Nimmt man `lohnRolleFehler` an der Tür weg (M5), kommt
    // die fremde Rolle durch und der Einzel-Rückweg weist jeden Mann einzeln
    // ab — dann löst dieser Aufruf AUF und gibt `uebersprungen: [3]` zurück
    // statt zu werfen. Diese Zeile ist deshalb der Zeuge für M5.
    await expect(r, "die Tür selbst weist ab").rejects.toThrow("dürfen den Lohn freigeben");

    expect(await sGet(LOHN_FREIGABE_KEY, {}), "nichts geschrieben").toEqual(vorher);
    const s = await spuren();
    expect(s.verlauf, "kein Verlauf").toEqual([]);
    expect(s.glocken, "keine Glocke").toEqual([]);
  });

  it("Rolle fehlt ganz : derselbe Refus an der Tür, obwohl die `torWache` ohne Sitzung schweigt", async () => {
    const w = await welt(2);
    await freigeben(w);
    const vorher = await sGet(LOHN_FREIGABE_KEY, {});
    globalThis.__srGlocken.length = 0;

    await expect(zurueck(w, { drole: null }), "`lohnRolleFehler` wirft schon bei fehlender Rolle")
      .rejects.toThrow("Rolle fehlt");

    expect(await sGet(LOHN_FREIGABE_KEY, {}), "nichts geschrieben").toEqual(vorher);
    const s = await spuren();
    expect(s.verlauf).toEqual([]);
    expect(s.glocken).toEqual([]);
  });

  it("der Schalter steht VOR dem Recht : AUS heisst auch für ein fremdes Profil kein Refus", async () => {
    const w = await welt(2);
    await freigeben(w);
    const vorher = await sGet(LOHN_FREIGABE_KEY, {});

    // Reihenfolge aus ENTSCHIEDEN 4 : ist die Tür aus, gibt es sie nicht —
    // kein Refus, kein Hinweis auf ihre Existenz, auch nicht für den, der
    // sowieso nicht dürfte.
    const r = await zurueck(w, { schalter: false, drole: "fuhrpark" });

    expect(r.aus).toBe(true);
    expect(await sGet(LOHN_FREIGABE_KEY, {})).toEqual(vorher);
  });
});

// ============================================================
//  ⑧ AUFLAGE 2 — DER EINZIGE ERLAUBTE IMPORTEUR DER ROHEN TÜR.
//
//  ENTSCHIEDEN (Inhaber-Regel #43 6538721800, „die Variante, die nichts
//  entfernt") : `freigabeZuruecknehmenRoh` bleibt exportiert und wird hier
//  FESTGENAGELT, statt den Export zurückzunehmen. Grund : der Export ist
//  technisch notwendig (`sammelfreigabe.js` ist ein anderes Modul als
//  `repository.js`, und die rohe Form MUSS es sein, weil die Sammel-Tür schon
//  IN der Schlange `LOHN_KONFIG_KEY` läuft — `storage.js:1648`), und ein
//  zurückgenommener Export hätte die Messung von ENTSCHIEDEN 2 wieder
//  aufgerissen (`export const` auf der rohen KARTE nahm dem Gate Sweep 7
//  Schreib-Türen, 538 → 531). Ein Wächter nimmt nichts und verbietet genau
//  das, was ENTSCHIEDEN 3 vermeiden will : einen ZWEITEN Aufrufer ausserhalb
//  der Schlange.
//
//  WAS HIER ROT WIRD : eine vierte Datei UNTER `src/`, die die rohe Tür nennt
//  oder importiert. Das ist kein Verbot, sondern eine Weiche — wer sie
//  wirklich braucht, trägt sie unten mit Grund ein und sagt damit, dass er das
//  Rennen auf `state:lohnfreigabe` bedacht hat.
//
//  31.10.2026 · AUFLAGE 3 (K4-PRÜFER-33, #43 6540443067) — WAS DIESER WÄCHTER
//  NICHT FÄNGT. Er ist TEXTLICH : er fängt NAMEN, keine BERECHNETEN Zugriffe.
//  Die Sonde des Prüfers —
//  `const mod = await import("./repository.js"); return mod[TEIL_A + TEIL_B](arg)`
//  — buchstabiert den Namen nie und bleibt GRÜN, 17/17. Das ist die Grenze
//  jedes textlichen Wächters und eine gesuchte Umgehung, kein Baufehler ; aber
//  wer ⑧ liest, soll ihm nicht mehr zutrauen, als er kann. Was er SEHR WOHL
//  fängt, ebenfalls mit Sonden belegt : den zweiten benannten Import, die
//  Umbenennung beim Import (`… as x`, der `as`-Split in `importe()`) und den
//  Re-Export (`export { … } from`, über ⑧b).
// ============================================================
const ROH_TUER = "freigabeZuruecknehmenRoh";
const WURZEL = cwd();
const SRC = join(WURZEL, "src");

/** Alle Quelldateien unter `src/`, als Pfade relativ zur Wurzel. */
function quellen(dir = SRC, raus = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) { quellen(p, raus); continue; }
    if (/\.(js|jsx|mjs|cjs)$/.test(e)) raus.push(p.slice(WURZEL.length + 1));
  }
  return raus;
}

/** Die BENANNTEN Importe einer Datei : `[{ von, namen }]`. */
function importe(text) {
  const raus = []; const re = /import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    raus.push({ von: m[2], namen: m[1].split(",")
      .map((n) => n.trim().split(/\s+as\s+/)[0].trim()).filter(Boolean) });
  }
  return raus;
}

/** DER ZUSCHNITT DIESES WÄCHTERS IST `src/` — NICHT DAS REPO (Auflage 2,
 *  K4-PRÜFER-33, #43 6540443067). `quellen()` läuft auf `join(WURZEL, "src")`,
 *  also sind die ~1962 weiteren `.js/.jsx/.mjs/.cjs` der Wurzel (`scripts/`,
 *  `supabase/`, `desktop/`, `docs/`) NICHT gemessen. Der Prüfer hat es mit
 *  einer Sonde belegt : ein benannter Import der rohen Tür in
 *  `scripts/p33/sonde-ausserhalb.mjs` liess die Bank 17/17 GRÜN. Wer die
 *  Liste unten liest, liest also « genau EIN Importeur UNTER `src/` », nicht
 *  « repo-weit ».
 *
 *  ENTSCHIEDEN (Inhaber-Regel #43 6538721800) : der Zuschnitt wird
 *  GESCHRIEBEN, nicht ausgeweitet — und zwar nachgemessen, nicht geglaubt.
 *  Dieselben Regeln über die WURZEL statt über `src/` (ohne `node_modules`,
 *  `.git`, `dist`) : 7094 Dateien statt 5132, und die Menge, die die rohe Tür
 *  nennt, ist DIESELBE — genau die drei unten. Ausweiten würde heute also
 *  keine Zeile anders beurteilen. Es würde aber etwas anderes tun : es hängte
 *  die Bank von FEHLER 70 an den GANZEN Baum, und dieser Baum trägt KOPIEN
 *  VON `src/`. `vite.config.js` schliesst dafür `_staging-prod-mirror-*`,
 *  `.codex_*`, `.claude/` (dort liegen die Worktrees) und auf jeder Ebene
 *  `.{idea,git,cache,output,temp}/` aus — ein eigener Lauf mit nur den drei
 *  Ausnahmen sieht sie. Eine solche Kopie neben dem Baum trägt
 *  `src/modules/lohn/repository.js` ein zweites Mal, und ⑧b würde ROT für
 *  etwas, das kein zweiter Aufrufer ist. Dazu +1962 Dateien je Klausel
 *  (gemessen : Lauf 36 → 80 ms, Lesen 303 → 467 ms). Diese Klausel bewacht die
 *  EINE Karte `state:lohnfreigabe`, nicht den Baum ; ihr Zuschnitt bleibt
 *  `src/` und steht jetzt im Namen. Wer ihn später ausweitet, hat die Messung
 *  hier und braucht die Ausnahmeliste von `vite.config.js` dazu.
 *
 *  Wer die rohe Tür nennen darf, und WARUM. Jede Zeile ist eine Entscheidung. */
const ERLAUBT = Object.freeze({
  "src/modules/lohn/repository.js":
    "die Definition selbst",
  "src/modules/lohn/sammelfreigabe.js":
    "DER EINE Importeur — läuft IN der Schlange LOHN_KONFIG_KEY, mit torWache(\"lohn\") davor",
  "src/modules/lohn/__tests__/fehler70-sammel-ruecknahme.test.js":
    "dieser Wächter",
});

describe("⑧ `freigabeZuruecknehmenRoh` — genau EIN Importeur UNTER `src/` (Auflage 2)", () => {
  it("nur `sammelfreigabe.js` importiert die rohe Tür — gemessen unter `src/`, nicht repo-weit", () => {
    const importeure = quellen().filter((f) => importe(readFileSync(join(WURZEL, f), "utf8"))
      .some((i) => i.namen.includes(ROH_TUER)));
    expect(importeure.sort(), "ein zweiter Importeur wäre ein unserialisiertes Lese-Schreib-Paar auf state:lohnfreigabe")
      .toEqual(["src/modules/lohn/sammelfreigabe.js"]);
  });

  it("und niemand sonst UNTER `src/` NENNT sie — auch nicht per dynamischem `import()`", () => {
    const nennen = quellen().filter((f) => readFileSync(join(WURZEL, f), "utf8").includes(ROH_TUER));
    expect(nennen.sort(), "wer sie braucht, trägt sich in ERLAUBT ein — mit Grund")
      .toEqual(Object.keys(ERLAUBT).sort());
  });

  it("sie wird genau einmal exportiert, und zwar aus `repository.js`", () => {
    const quelle = readFileSync(join(WURZEL, "src/modules/lohn/repository.js"), "utf8");
    const treffer = quelle.match(new RegExp(`export\\s+const\\s+${ROH_TUER}\\b`, "g")) || [];
    expect(treffer, "eine Definition, nicht zwei").toHaveLength(1);
    // Die UMWICKELTE Tür bleibt, wo sie war : die rohe Form tritt NEBEN sie,
    // sie ersetzt sie nicht (`lohnRepository.freigabeZuruecknehmen`, :620).
    expect(quelle).toContain("async freigabeZuruecknehmen({ monat, mitarbeiterId, grund, akteur");
  });
});

describe("⑨ Doppelt übergeben — er wird GENANNT, nicht still verworfen", () => {
  it("derselbe Mann zweimal in der Liste : einmal zurückgenommen, einmal genannt, EIN Schreibvorgang", async () => {
    const w = await welt(2);
    await freigeben(w);
    globalThis.__srGlocken.length = 0;
    const doppelt = [...kandidatenVon(w.alle), { name: w.alle[0].name, mitarbeiterId: w.alle[0].id }];

    const r = await lohnSammelRepository.sammelZuruecknehmen({ monat: MONAT, kandidaten: doppelt,
      grund: GRUND, akteur: "SR-LOHN", drole: "lohn", schalter: true });

    expect(r.zurueckgenommen.map((z) => z.mitarbeiterId), "jeder Mann genau einmal")
      .toEqual(["ma-sr-1", "ma-sr-2"]);
    expect(r.uebersprungen, "der doppelte wird GENANNT, nicht still verworfen").toHaveLength(1);
    expect(r.uebersprungen[0].mitarbeiterId).toBe("ma-sr-1");
    expect(r.uebersprungen[0].grund).toBe("doppelt übergeben");
    expect(r.uebersprungen[0].status, "er wurde nicht angefasst").toBe(null);

    // KEIN ZWEITES SCHREIBEN : eine Spur und eine Glocke je Mann, nicht zwei.
    const s = await spuren();
    expect(s.verlauf, "zwei Zeilen, nicht drei").toHaveLength(2);
    expect(s.glocken, "zwei Glocken, nicht drei").toHaveLength(2);
    const karte = await sGet(LOHN_FREIGABE_KEY, {});
    expect(Object.values(karte).filter((z) => z.status === ZURUECKGENOMMEN)).toHaveLength(2);
  });

  it("die Namen-Reihenfolge der Ergebnisliste bleibt die der Kandidaten", async () => {
    const w = await welt(1);
    await freigeben(w);
    const id = w.alle[0].id;
    const r = await lohnSammelRepository.sammelZuruecknehmen({ monat: MONAT,
      kandidaten: [{ name: "A", mitarbeiterId: id }, { name: "B", mitarbeiterId: id }],
      grund: GRUND, akteur: "SR-LOHN", drole: "lohn", schalter: true });

    expect(r.zurueckgenommen).toHaveLength(1);
    expect(r.uebersprungen[0].name, "der zweite Eintrag, mit SEINEM Namen").toBe("B");
    expect(r.uebersprungen[0].monat, "und seinem Monat").toBe(MONAT);
  });
});

// ============================================================
//  ⑩ AUFLAGE 1 — DER SCHALTER GEHÖRT DER BANK.
//
//  `sammelRuecknahmeAn` (`sammelfreigabe.js`) trägt eine ÜBERSTIMMUNG :
//  `if (typeof schalter === "boolean") return schalter;`. Wer `schalter`
//  mitgibt, LIEST den Schalter nicht mehr, er ERSETZT ihn — die Entscheidung
//  wäre aus `read_from` (`backendFlag.schalterAn`) und damit aus System-Health
//  heraus. Gebaut ist die Überstimmung für DIESE BANK, die beide Wege spielen
//  muss (⑦-Fall 3 fährt `schalter: false`, ⑨ `schalter: true`) ; ein Schirm
//  lässt sie weg und landet über `schalter = null` auf dem Lesepfad, dessen
//  jeder Lesefehler AUS heißt.
//
//  VERLANGT von K4-PRÜFER-33 (Auflage 1, #43 6540443067 §5) nach
//  K4-PRÜFER-31 A1 (#43 6540049690). ⑥ prüft nur den NAMEN des Schalters ;
//  diese Klausel prüft, WER ihn setzen darf. Heute ist die Tür ohne Aufrufer
//  — darum war es eine Auflage und kein ROT.
//
//  ZUSCHNITT, wie bei ⑧ : `src/`, und `__tests__` ist ausgenommen — die
//  BÄNKE SIND die erlaubten Übergeber. Was ausserhalb `src/` liegt, sieht
//  diese Klausel so wenig wie ⑧ ; der Grund und die Messung stehen oben bei
//  `ERLAUBT`. Die DEFINITION fällt nicht auf : sie schreibt `schalter = null`,
//  nie `schalter:` — und das ist unten mitgemessen, damit die Klausel nicht
//  leer-grün und nicht dauer-rot sein kann.
//
//  DIE TÜR AUS FEHLER 71 trägt dieselbe Überstimmung
//  (`abwesenheit/repository.js:236` auf `fix/rueckweg-abwesenheit`, A1 selbst).
//  Das ist ein FREMDER Zweig und wird von hier aus nicht angefasst.
// ============================================================
const SAMMEL_TUER = "sammelZuruecknehmen";

/** Die Argument-Listen aller `<name>(…)` einer Datei, je als Text. Klammern
 *  werden GEZÄHLT, nicht ein festes Fenster genommen : eine Kandidatenliste
 *  trägt Objekte und Klammern in sich. */
function argumente(text, name) {
  const raus = []; const re = new RegExp(`\\b${name}\\s*\\(`, "g");
  let m;
  while ((m = re.exec(text)) !== null) {
    const auf = m.index + m[0].length - 1;
    let tiefe = 0; let i = auf;
    for (; i < text.length; i += 1) {
      if (text[i] === "(") tiefe += 1;
      else if (text[i] === ")") { tiefe -= 1; if (tiefe === 0) break; }
    }
    raus.push(text.slice(auf + 1, i));
  }
  return raus;
}

describe("⑩ Der Schalter gehört der BANK — kein Aufrufer unter `src/` übergibt ihn (Auflage 1)", () => {
  it("keine Datei ausserhalb von `__tests__` übergibt `schalter:` an `sammelZuruecknehmen`", () => {
    const uebersteuerer = quellen()
      .filter((f) => !f.split("/").includes("__tests__"))
      .filter((f) => argumente(readFileSync(join(WURZEL, f), "utf8"), SAMMEL_TUER)
        .some((a) => /\bschalter\s*:/.test(a)));
    expect(uebersteuerer.sort(),
      "ein Schirm, der `schalter` mitgibt, nimmt die Entscheidung aus `read_from` — er lässt ihn weg (K4-PRÜFER-31 A1)")
      .toEqual([]);
  });

  it("der Wächter greift wirklich : der Aufruf fällt auf, die Definition nicht", () => {
    const aufruf = `await lohnSammelRepository.${SAMMEL_TUER}({ monat: MONAT, `
      + `kandidaten: [{ name: "A", mitarbeiterId: "ma-1" }], grund: GRUND, schalter: true });`;
    expect(argumente(aufruf, SAMMEL_TUER).some((a) => /\bschalter\s*:/.test(a)),
      "sonst wäre die Klausel oben leer-grün").toBe(true);

    const definition = `async ${SAMMEL_TUER}({ monat, kandidaten = [], grund, akteur, `
      + `drole = null, schreibRechte = null, schalter = null }) {`;
    expect(argumente(definition, SAMMEL_TUER).some((a) => /\bschalter\s*:/.test(a)),
      "sonst wäre die Klausel oben dauer-rot, an ihrer eigenen Definition").toBe(false);
  });
});
