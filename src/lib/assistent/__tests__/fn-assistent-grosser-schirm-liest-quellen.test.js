// ============================================================
//  BANC · K3/fn-assistent — le GRAND écran lit Zeitbefunde et clôtures.
//  La vraie expression `welt={()=>({…})}` d'App.jsx (lignes 5973-5976 et
//  6167-6170) est extraite du source et évaluée ; les dépôts sont des doublures
//  qui ne laissent passer QUE `list()` (toute autre méthode lève).
//  1re question : « wird gelesen », étapes non lues. 2e question : étapes LUES.
//  Lecture seule : aucune méthode d'écriture n'est jamais appelée.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { frageStellen } from "../faktenraum.js";
import { formulieren } from "../formulierung.js";
import { assistentCtxFuer } from "../assistCtx.js";
import { planungsKontext } from "../../../modules/einsatzsteuerung/logic.js";
import { welt as basisWelt, MITARBEITER, QUALIS, ANTRAEGE, VERF } from "./s8-welt.js";

const SRC = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8").split("\n");
const LOHN = { drole: "lohn", person: { name: "Lo Hn" } };
const ZB = (tag, ist) => ({ id: "zb-" + tag, tag, person: { name: "Malik Beispiel", maId: "ma-malik" },
  ort: { weekTag: "KW40", bi: 2, d: 2, pi: 0 }, praesenz: { status: "anwesend" },
  durchfuehrung: { status: "durchgefuehrt" }, ist, korrekturen: [] });

/** Un dépôt qui ne connaît QUE list() : tout le reste lève. */
function depot(wert, { fehler = false } = {}) {
  const list = vi.fn(() => (fehler ? Promise.reject(new Error("boom")) : Promise.resolve(wert)));
  const r = new Proxy({ list }, { get: (t, k) => { if (k in t) return t[k]; if (typeof k === "symbol" || k === "then") return undefined; throw new Error("écriture/lecture interdite : " + String(k)); } });
  return { r, list };
}

/** La fonction `welt` d'App.jsx, à partir de la ligne n. */
function appWelt(n, repos) {
  const bloc = SRC.slice(n - 1, n + 4).join("\n");
  const m = /welt=\{(\(\)=>\(\{[\s\S]*?ersatzKette:false\}\))\}/.exec(bloc);
  if (!m) return null;
  const data = { stammdaten: { mitarbeiter: MITARBEITER.map((x) => ({ ...x })) }, weeks: basisWelt().data.weeks };
  const props = { verf: VERF, qualis: QUALIS, lnState: {} };
  const f = new Function("data", "props", "antraege", "vwAssistent", "planungsKontext", "abwWelt", "zeitbefundRepository", "abschlussRepository", "assistentCtxFuer", "ukMenueQ", "distMenueQ", "notationAssistent", `return (${m[1]});`);
  return f(data, props, ANTRAEGE, null, planungsKontext, [], repos.z, repos.a, assistentCtxFuer, { isSuccess: true, data: [] }, { isSuccess: true, data: {} }, { bewertungEreignisse: [] })();   // vorschlag-note 07.11 : la ligne lit la notation (V1) ; vide ici, la question du banc ne change pas
}
const flush = () => new Promise((r) => setTimeout(r, 0));
const stand = (e, id) => e.antwort.stand.schritte.find((s) => s.id === id).stand;
const text = (e) => formulieren(e, "de").saetze.map((s) => s.text).join("\n");
const frage = (w) => frageStellen("Monatsabschluss Schritt für Schritt", LOHN, { ...w(), jetzt: new Date(2026, 9, 7, 9) });

for (const n of [5973, 6167]) {
  describe(`App.jsx ligne ${n}`, () => {
    it("pose les dépôts dans welt, sans toucher à la ligne zeitbefunde:null", () => {
      expect(SRC[n - 1]).toContain("zeitbefundeQuelle:zeitbefundRepository");
      expect(SRC[n - 1]).toContain("abschluesseQuelle:abschlussRepository");
    });

    it("1re question : « wird gelesen », rien n'est affirmé ; 2e question : étapes LUES", async () => {
      const z = depot({ a: ZB("2026-09-30", { von: "07:00", bis: "15:00" }) });
      const a = depot({ "2026-09": { status: "geschlossen" } });
      const w = () => appWelt(n, { z: z.r, a: a.r });
      const e1 = frage(w);
      expect(stand(e1, "ist_vollstaendig")).toBe("nicht_geprueft");
      expect(stand(e1, "monat_geschlossen")).toBe("nicht_geprueft");
      expect(text(e1)).toMatch(/werden gerade gelesen/);
      await flush();
      const e2 = frage(w);
      expect(stand(e2, "ist_vollstaendig")).toBe("erledigt");
      expect(stand(e2, "monat_geschlossen")).toBe("erledigt");
      expect(text(e2)).not.toMatch(/werden gerade gelesen/);
      expect(z.list).toHaveBeenCalledTimes(1);   // une fois, pas à chaque question
      expect(a.list).toHaveBeenCalledTimes(1);
    });

    it("Ist fehlt, mois ouvert : étapes « offen » lues", async () => {
      const z = depot({ a: ZB("2026-09-30", null) });
      const a = depot({ "2026-09": { status: "offen" } });
      const w = () => appWelt(n, { z: z.r, a: a.r });
      frage(w); await flush();
      const e = frage(w);
      expect(stand(e, "ist_vollstaendig")).toBe("offen");
      expect(stand(e, "monat_geschlossen")).toBe("offen");
    });

    it("une lecture qui échoue reste « nicht geprüft », nommée, sans écran blanc", async () => {
      const z = depot(null, { fehler: true }), a = depot({}, { fehler: true });
      const w = () => appWelt(n, { z: z.r, a: a.r });
      frage(w); await flush();
      const e = frage(w);
      expect(stand(e, "ist_vollstaendig")).toBe("nicht_geprueft");
      expect(stand(e, "monat_geschlossen")).toBe("nicht_geprueft");
      expect(text(e)).toMatch(/konnten nicht gelesen werden/);
      expect(formulieren(e, "de").art).toBe("antwort");
    });

    it("lecture seule : seul list() est appelé (toute autre méthode lèverait)", async () => {
      const z = depot({}), a = depot({});
      const w = () => appWelt(n, { z: z.r, a: a.r });
      frage(w); await flush(); frage(w);
      expect(z.list.mock.calls.length + a.list.mock.calls.length).toBe(2);
    });
  });
}
