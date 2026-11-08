// ============================================================
//  BANC · K3/fn-assistent — verfuegbarGelesen suit props.verf (l.5973 et 6167).
//  Règle : « même question, même réponse que le PlanungsPanel ». Le chemin A est
//  la VRAIE ligne 11216 d'App.jsx (le `welt` de l'hôte Wochenplan, avec
//  l'assistCtx réel de la ligne 7872) ; le chemin B, les VRAIES lignes 5973-5976
//  et 6167-6170 (grand écran). Stefan Beispiel est déclaré INDISPONIBLE le
//  2 octobre : il est écarté des deux côtés. `verf` null = « nicht gemessen ».
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { frageStellen } from "../faktenraum.js";
import { formulieren } from "../formulierung.js";
import * as modul from "../assistCtx.js";
import { allEinsaetze, weekAuslastung, buildAbsences } from "../../woche.js";
import { gemerkt, wochenFuerMonate } from "../../planSelektoren.js";
import { wochenMonate } from "../../bugs947/monatsgarde.js";
import { monthKey, dayDate, isoDay } from "../../dates.js";
import { namensSchluessel } from "../../format.js";
import { arbzgMap, qualisMitDokumenten } from "../../planungsAssistent.js";
import { baustellenPersonal } from "../../einsatzbereich.js";
import { maByName } from "../../lohn.js";
import { vorwocheVon } from "../../wochenplanZeilen.js";
import { schulungsSperren } from "../../../modules/verwaltung/logic.js";
import { planungsKontext } from "../../../modules/einsatzsteuerung/logic.js";
import { woche, MITARBEITER, QUALIS, ANTRAEGE, VERF, LN_STATE, EINSATZLEITUNG, FRAGE_1 } from "./s8-welt.js";

const SRC = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8").split("\n");
const ZEILE_A = SRC.findIndex((l) => /^\s*const assistCtx=/.test(l)) + 1;
const ZEILE_HOST = SRC.findIndex((l) => /welt=\{\(\)=>\(\{data,ctxFuer:assistCtx,/.test(l)) + 1;
const JETZT = new Date(2026, 9, 1, 9);
const VERF_NEIN = { ...VERF, "ma-stefan": { "2026-10-02": "nein" } };
const VW = { laedt: false, maDokumente: [], dokumentTypen: [], schulungen: [], maFunktionen: undefined };
const data = () => ({ weeks: [woche()], stammdaten: { mitarbeiter: MITARBEITER.map((m) => ({ ...m })) } });

function assistCtxA(d, verf) {
  const week = d.weeks[0];
  const abs = buildAbsences(ANTRAEGE), arbzg = arbzgMap(week);
  const maNames = baustellenPersonal(d.stammdaten.mitarbeiter).map((m) => m.name);
  const monthH = gemerkt(d, "monthH|" + week.monday, () => { const h = {}; allEinsaetze({ ...d, weeks: wochenFuerMonate(d.weeks, wochenMonate(week.monday)) }).forEach((x) => { if (!x.wirk.zaehlt) return; const dd = dayDate(x.monday, x.tag); if (dd && week.monday && wochenMonate(week.monday).includes(monthKey(dd))) { const k = namensSchluessel(x.name); h[k] = (h[k] || 0) + x.net; } }); return h; });
  const qualisPlan = qualisMitDokumenten(QUALIS, VW.maDokumente, VW.dokumentTypen);
  const tuerKontext = planungsKontext({ stammdaten: d.stammdaten, maDokumente: VW.maDokumente, dokumentTypen: VW.dokumentTypen, maFunktionen: VW.maFunktionen, antraege: ANTRAEGE, schulungen: VW.schulungen, verfuegbarkeit: verf, qualis: QUALIS, arbzg, unterkuenfte: [], distanzMatrix: {} });
  const verfAmTag = (n, dd) => { const m = maByName(d.stammdaten, n); return dd && m ? (((verf || {})[m.id] || {})[isoDay(dd)] || "") : ""; };
  const f = new Function("data", "noten", "monthH", "weekH", "qualisPlan", "arbzg", "maNames", "abs", "vorwocheVon", "week", "verfAmTag", "vw", "tuerKontext", "schulungsSperren", "assistentCtx", "notation",
    `${SRC[ZEILE_A - 1]}\nreturn assistCtx;`);
  return f(d, d.stammdaten.noten || {}, monthH, weekAuslastung(week), qualisPlan, arbzg, maNames, abs, vorwocheVon, week, verfAmTag, VW, tuerKontext, schulungsSperren, modul.assistentCtx, { bewertungEreignisse: [] });   // vorschlag-note 07.11 : la ligne lit la notation (V1) ; vide ici, la question du banc ne change pas
}

/** Chemin A : la ligne 11216, tout entière. */
function weltA(verf) {
  const d = data();
  const m = /welt=\{(\(\)=>\(\{.*?ersatzKette:false\}\))\}/.exec(SRC[ZEILE_HOST - 1]);
  const f = new Function("data", "assistCtx", "verf", "lnState", "qualis", "vw", "antraege", "qualisX", `return (${m[1]});`);
  return f(d, assistCtxA(d, verf), verf, LN_STATE, QUALIS, VW, ANTRAEGE, null)();
}
/** Chemin B : le bloc `welt={()=>({…})}` des lignes n à n+3. */
function weltB(n, verf, extra = {}) {
  const d = data();
  const bloc = SRC.slice(n - 1, n + 4).join("\n");
  const m = /welt=\{(\(\)=>\(\{[\s\S]*?ersatzKette:false\}\))\}/.exec(bloc);
  const props = { verf, qualis: QUALIS, lnState: LN_STATE };
  const f = new Function("data", "props", "antraege", "vwAssistent", "planungsKontext", "abwWelt", "zeitbefundRepository", "abschlussRepository", "assistentCtxFuer", "ukMenueQ", "distMenueQ", "notationAssistent", `return (${m[1]});`);
  return f(d, props, ANTRAEGE, VW, planungsKontext, [], null, null, modul.assistentCtxFuer, { isSuccess: true, data: [] }, { isSuccess: true, data: {} }, { bewertungEreignisse: [] }, extra)();   // vorschlag-note 07.11 : la ligne lit la notation (V1) ; vide ici, la question du banc ne change pas
}
const mit = (w) => ({ ...w, jetzt: JETZT });
const text = (e) => formulieren(e, "de").saetze.map((s) => s.text).join("\n");
const FRAGEN_KANN = [FRAGE_1.de, "Wer kann am 2. Oktober?"];

describe("verfuegbarGelesen suit props.verf", () => {
  for (const n of [5973, 6167]) {
    it(`ligne ${n} : verfuegbarGelesen:props.verf!=null`, () => {
      expect(SRC[n - 1]).toContain("verfuegbarGelesen:props.verf!=null");
      expect(SRC[n - 1]).not.toContain("verfuegbarGelesen:false");
    });
    for (const q of FRAGEN_KANN) {
      it(`verf chargé, Stefan indisponible : « ${q.slice(0, 28)}… » identique au Wochenplan (ligne ${n}), Stefan écarté`, () => {
        const a = frageStellen(q, EINSATZLEITUNG, mit(weltA(VERF_NEIN)));
        const b = frageStellen(q, EINSATZLEITUNG, mit(weltB(n, VERF_NEIN)));
        expect(a.erkannt).toBe(true);
        expect(b).toEqual(a);
        expect(text(b)).toBe(text(a));
        // Stefan n'est PAS proposé : ni « verfügbar », ni vorgeschlagen
        const ant = b.antwort;
        const sw = ant.personen && ant.personen.find((p) => p.name === "Stefan Beispiel");
        expect(!sw || sw.situation !== "kompatibel").toBe(true);
        if (ant.vorschlag !== undefined) expect(ant.vorschlag).not.toBe("Stefan Beispiel");
        if (ant.kann) {
          const s = ant.kann.personen.find((p) => p.name === "Stefan Beispiel");
          expect(s && s.meldung).toBe("nein");
        }
      });
    }
    it(`verf null : « nicht gemessen », comme avant (ligne ${n})`, () => {
      const w = mit(weltB(n, null));
      expect(w.verfuegbarGelesen).toBe(false);
      const e = frageStellen("Wer kann am 2. Oktober?", EINSATZLEITUNG, w);
      expect(text(e)).toMatch(/Verfügbarkeit.*nicht gelesen|nicht gelesen.*Verfügbarkeit/s);
    });
  }
});
