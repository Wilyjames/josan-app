// ============================================================
//  EXT-09 · 28.10.2026 — DIE ABLEHNUNG SCHRIEB state:msgs ZWEIMAL, DAS ZWEITE
//  MAL AUS DEM ALTEN BILD.
//
//  Gemessen am echten Körper von `setStatus` (App.jsx, Antraege) mit der
//  echten Suite `abwesenheitWirkung` und dem echten `frischerWert` des
//  App-Schreibers `setMsgs`:
//   · die Suite legte „❌ Urlaub — abgelehnt“ ab (Schreibvorgang 1) ;
//   · n°214 legte danach „❌ Dein Antrag wurde abgelehnt: <Grund>“ ab — als
//     ARRAY aus `msgs` des Renders gebaut (Schreibvorgang 2). Das Array
//     ersetzte die frische Liste: die Nachricht der Suite verschwand wieder,
//     und mit ihr jede Nachricht, die seit dem Render eingetroffen war.
//  Regel des Loses: eine Geste = ein Schreibvorgang. Der Mitarbeiter liest
//  die Entscheidung GENAU EINMAL, mit ihrem Grund, und nichts anderes geht
//  dabei verloren.
// ============================================================
import { berlinDatum } from "../../../lib/dates.js";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abwesenheitWirkung, nachrichtEinfuegen, maVonAntrag } from "../../abwesenheit/wirkung.js";   // u-app1-d : setStatus pose le refus par nachrichtEinfuegen (P095-F2)
import { frischerWert } from "../../../lib/bugs947/frischerWert.js";

const SRC = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
function koerper() {
  const kopf = "const setStatus=async(id,status,grund)=>{";
  const i = SRC.indexOf(kopf);
  expect(i, "setStatus introuvable").toBeGreaterThan(-1);
  const ende = SRC.indexOf("\n  const openAU=", i);
  return SRC.slice(i + kopf.length, SRC.lastIndexOf("};", ende));
}

const MA = { id: "P-E9", name: "Ext Neun", sprache: "de" };
const ANTRAG = { id: "A-ABL", typ: "urlaub", name: MA.name, maId: MA.id, status: "eingereicht", von: "2026-06-02", bis: "2026-06-03" };

async function ablehnen({ dazwischen = null } = {}) {
  const alteNachricht = { id: "m-alt", maId: MA.id, text: "vorher" };
  const box = { current: { msgs: [alteNachricht] } };
  const msgsRender = [alteNachricht];
  let schreibvorgaenge = 0;
  const setMsgs = (v) => { schreibvorgaenge++; frischerWert(box, "msgs", v); };
  const data = { stammdaten: { mitarbeiter: [MA] } };
  const stubs = {
    antraege: [ANTRAG], data, drole: "chefin", msgs: msgsRender, setMsgs,
    toast: () => {}, tt: (x) => x, ttFor: (_l, x) => x, clean: (x) => String(x || "").trim(),
    uid: (() => { let n = 0; return () => "u" + (++n); })(),
    abwesenheitUeberschneidung: () => null, ueberschneidungVerdikt: () => null,
    ueberschneidungZeitraum: () => "", ueberschneidungWort: () => "", RUECKFRAGE_UEBERSCHNEIDUNG: "",
    abwesenheitMonatsWache: async () => {}, frage: async () => ({ ok: false }),
    abwesenheitTor: { entscheiden: async ({ status, grund }) => {
      // eine andere Nachricht trifft ein, während die Tür schreibt
      if (dazwischen) box.current.msgs = [...box.current.msgs, dazwischen];
      const neu = { ...ANTRAG, status, grund, entschieden: "2026-05-21T10:00:00.000Z" };
      return { ok: true, antrag: ANTRAG, antraege: [neu] };
    } },
    setAntraege: async () => true,
    abwesenheitWirkung, nachrichtEinfuegen,
    wirkungKontext: () => ({ data, akteur: "GF", sage: () => {},
      setMsgs: (f) => setMsgs((alt) => f(alt === undefined ? msgsRender : alt)) }),
    ANTRAG_META: { urlaub: { label: "Urlaub / Abwesenheit" } },
    logEreignis: async () => {},
    berlinDatum,   // LOT C 11.11 (P095-F4) : le message de refus dit la date à l'allemande
    nachrichtEinfuegen,   // LOT C 11.11 (P095-F2) : le refus se pose par sa clef dérivée (la vraie fonction du module)
    maByName: (sd, n) => (sd.mitarbeiter || []).find((m) => m.name === n) || null,
    // ma-audit-fix-1208 G3/G4 : le refus se retrouve d'abord par la maId (maVonAntrag, la vraie fonction) et sonne la cloche
    // du Mitarbeiter (notificationsRepository.sende) — la cloche n'écrit pas state:msgs : le compte de ce banc ne bouge pas.
    maVonAntrag, notificationsRepository: { sende: async () => {} },
    ft3: () => false,   // M3 08.12 : app:fix_tranche3_1208 AUS (le refus de setMsgs se tait, comme hier) ; la recherche par maId est celle de G4
  };
  const namen = Object.keys(stubs);
  const setStatus = new Function(...namen,
    `const setStatus=async(id,status,grund)=>{${koerper()}};return setStatus;`)(...namen.map((k) => stubs[k]));
  await setStatus(ANTRAG.id, "abgelehnt", "Besetzung zu knapp");
  return { schreibvorgaenge, liste: box.current.msgs };
}

describe("EXT-09 · Ablehnung: eine Geste, ein Schreibvorgang, eine Nachricht", () => {
  it("① state:msgs wird genau EINMAL geschrieben", async () => {
    const { schreibvorgaenge } = await ablehnen();
    expect(schreibvorgaenge).toBe(1);
  });
  it("② der Mitarbeiter liest die Ablehnung genau einmal — der Grund steht im Antrag, nicht im Chat", async () => {
    const { liste } = await ablehnen();
    const ablehnungen = liste.filter((m) => m.maId === MA.id && /abgelehnt/.test(m.text));
    expect(ablehnungen).toHaveLength(1);
    expect(ablehnungen[0].text).toContain("Grund steht im Antrag");   // Entscheid 23.12.2026 : das ganze Büro liest den Chat
    expect(ablehnungen[0].text).not.toContain("Besetzung zu knapp");
  });
  it("③ eine Nachricht, die seit dem Render eingetroffen ist, überlebt die Ablehnung", async () => {
    const neu = { id: "m-neu", maId: MA.id, text: "Kollege: komme später" };
    const { liste } = await ablehnen({ dazwischen: neu });
    expect(liste.map((m) => m.id)).toContain("m-neu");
    expect(liste.map((m) => m.id)).toContain("m-alt");
  });
});
