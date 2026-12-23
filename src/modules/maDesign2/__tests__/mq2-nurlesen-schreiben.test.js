// ============================================================
//  08.11 · MA-DESIGN-2b (A, C.aud-droits 7wro) — VUE EMPRUNTÉE (nurLesen) : la tuile Stunden « Jetzt nachtragen › »
//  ouvre la feuille du jour. Blindage :
//   ① aucune écriture depuis cette feuille : sous nurLesen, ni « Zeiten erfassen » ni « … korrigieren », aucun champ ;
//     seulement « Im Plan öffnen » (lecture). Dans le Plan, la Schicht : champs en lecture, « speichern » désactivé ET
//     son geste refuse ; la fonction d'écriture d'App.jsx (saveIst, L20582) refuse sous nurLesen (sperrHinweis) ;
//   ② aucune donnée du compte qui regarde : Stunden ne reçoit pas d'identité de l'observateur (props : data, name,
//     befund, onZuSchicht, onUrlaub, nurLesen), n'importe aucune session, et lit tout par `maByName(sd, name)` — le MA
//     regardé (App.jsx : MA({…name…}), le nom de la vue empruntée) ; rendu : un autre `name` → d'autres heures ;
//   ③ semaine vide : « Urlaub beantragen » et « Meine Verfügbarkeit » absents sous nurLesen (Stunden sans semaine ;
//     Plan sans semaine ET semaine sans Schicht).
//  Mutants : la garde nurLesen retirée du pied de la feuille, du bouton, du geste ; une lecture par un autre nom.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { istHM } from "../../../lib/bugs947/zeit.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { Stunden, TagBlatt, zeile } from "../stunden/Stunden.jsx";
import { Plan } from "../plan/Plan.jsx";
import { stundenPalette } from "../seedPalette.stunden.js";
import { PALETTE_ICH } from "../seedPalette.plan.js";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
import { quelle, zeilenIndex } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de novembre 2026 ;
//  sans horloge tenue il rougit dès le 25.11 / 01.12.2026 / 01.01.2027 (rejeu daté). Tenue dès le chargement
//  (le monde du banc peut se calculer à la collecte), rendue à la fin. Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });

const STUNDEN = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");
const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const APP = quelle().split("\n");

const welt = stundenPalette(); const kw = welt.weeks[welt.weeks.length - 1];
const e = { ...weekEinsaetze(kw).find((x) => x.name === PALETTE_ICH), weekTag: kw.tag };
const fehlt = zeile({ ...e, date: new Date("2026-11-05T12:00:00"), sp: { istZeit: false } }, "2026-11-09");      // Ist fehlt
const korr = zeile({ ...e, date: new Date("2026-11-05T12:00:00"), sp: { istZeit: true, pruef: false, von: "07:00", bis: "15:30", echt: 480 } }, "2026-11-09");
const blatt = (r, nurLesen) => renderToStaticMarkup(createElement(TagBlatt, { r, zu: false, nurLesen, onClose: () => {}, onPlan: () => {} }));
const qc = (el) => createElement(QueryClientProvider, { client: new QueryClient() }, el);
const stunden = (p) => renderToStaticMarkup(qc(createElement(Stunden, { befund: null, onZuSchicht: () => {}, ...p })));
const plan = (k) => renderToStaticMarkup(createElement(Plan, { k: { data: { weeks: [], stammdaten: {} }, name: "MA-13", me: { id: "ma-13", name: "MA-13" },
  week: null, wi: 0, abs: new Map(), eins: [], all: [], karten: [], hinweise: [], onProfil: () => {}, wocheFreigegeben: true,
  best: { neueSeit: () => ({ neue: [] }), statusVon: () => ({}), faellige: [] }, ...k } }));
const SPEICHERN = /<button className="mx-mini gold" disabled=\{nurLesen\} title=\{lesenGrund\(nurLesen\)\} onClick=\{\(\) => \{ if \(nurLesen\) return; Promise\.resolve\(saveIst\(e, dd, von, bis\)\)/;
const KACHEL = '{nurLesen && miss.length ? null : <span>{miss.length ? `${fehltTage(miss.map((r) => isoDay(r.e.date)))} · ${tt("Jetzt nachtragen")} ›` : tt("alles erfasst")}</span>}';   // MA-2 23.12. : die Kachel nennt die Tage, die sie zählt
const FUSS = 'const fuss = nurLesen ? (onPlan ? <button className="mx-btn line" data-anker="ma-stunden-tag-lesen" onClick={onPlan}>{KAL}{tt("Im Plan öffnen")}</button> : null)';

describe("MA-DESIGN-2b · vue empruntée : rien ne s'écrit, rien du compte qui regarde (7wro)", () => {
  it("① feuille du jour : sous nurLesen, aucune saisie proposée ; sinon « Zeiten erfassen »", () => {
    expect(fehlt.src).toBe("plan"); expect(korr.src).toBe("ist");
    expect(blatt(fehlt, false)).toContain("Zeiten erfassen");
    expect(blatt(korr, false)).toContain("korrigieren");
    for (const r of [fehlt, korr]) {
      const h = blatt(r, true);
      expect(h).not.toMatch(/Zeiten erfassen|korrigieren|<input|<textarea|<select/);
      expect(h).toContain('data-anker="ma-stunden-tag-lesen"');
      expect(h).toContain("Im Plan öffnen");
    }
    // la tuile (décision C ③) : sous nurLesen le libellé d'action « Jetzt nachtragen › » ne s'affiche pas, le compte reste
    const d = { weeks: welt.weeks, stammdaten: { mitarbeiter: [welt.mitarbeiter] } };
    const kachel = (nurLesen) => /<button class="mx-kpi[^"]*"><small class="mx-q-titel">Ist-Zeit fehlt<\/small><b>(\d+)<\/b>(.*?)<\/button>/.exec(stunden({ data: d, name: PALETTE_ICH, nurLesen }));
    const offen = kachel(false); const lesen = kachel(true);
    expect(+offen[1]).toBeGreaterThan(0);
    expect(offen[2]).toContain("Jetzt nachtragen");
    expect(lesen[1]).toBe(offen[1]);                 // le compte reste visible
    expect(lesen[2]).toBe("");                       // aucun libellé d'action
    expect(STUNDEN).toContain(KACHEL);
    // App.jsx L20011 (jeton A 11:21Z) : Stunden reçoit nurLesen
    // d9c0e7cda9 (T05) a allongé la ligne : la feuille reçoit aussi onMeldung, gardé par nurLesen lui aussi.
    expect(APP[20010]).toContain('onUrlaub={nurLesen?null:()=>setModal("urlaub")} nurLesen={nurLesen} onMeldung={nurLesen?null:submit}/>');
  });
  it("① Plan : champs en lecture, « speichern » désactivé et son geste refuse ; saveIst d'App refuse", async () => {
    expect(PLAN).toContain('value={von} readOnly={nurLesen}'); expect(PLAN).toContain('value={bis} readOnly={nurLesen}');
    expect(PLAN).toMatch(SPEICHERN);
    expect(PLAN).toContain('<button className="mx-mini gold" disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={() => setIstAuf((v) => !v)}>');
    // le geste, exécuté : sous nurLesen saveIst n'est jamais appelé
    const geste = /onClick=\{(\(\) => \{ if \(nurLesen\) return; Promise\.resolve\(saveIst\(e, dd, von, bis\)\)[\s\S]*?setIstAuf\(false\); \})\}/.exec(PLAN)[1];
    // revue ma-design 11.11 (P002-8) : le geste lit aussi `istHM` (lib/bugs947/zeit.js, la règle de saveIst) — fourni
    // ici ; en plus : une heure illisible n'est jamais fermée par le geste (la porte refuse, la saisie reste).
    for (const nurLesen of [true, false]) for (const an of [false, true]) for (const antwort of [undefined, false]) {   // AUDIT2-1113 A2-ma-19 (OUI M1 08:10Z) : interrupteur zeiten:ist_offen_bis_antwort ; antwort = ce que saveIst rend (false = refus)
      for (const [von, bis, zu] of [["07:00", "15:30", true], ["", "15:30", false]]) {
        const gerufen = [], auf = [];
        new Function("nurLesen", "saveIst", "e", "dd", "von", "bis", "setIstAuf", "console", "istHM", "istBisAntwort", `(${geste})()`)(nurLesen, (...a) => { gerufen.push(a); return antwort; }, {}, "2026-11-05", von, bis, (v) => auf.push(v), console, istHM, () => an);
        expect(gerufen.length).toBe(nurLesen ? 0 : 1);
        expect(auf).toEqual(nurLesen || !zu || an ? [] : [false]);   /* au tap : AUS ferme (avant → après : inchangé) ; EIN attend la réponse */ await new Promise((r) => setTimeout(r, 0)); expect(auf).toEqual(nurLesen || !zu || (an && antwort === false) ? [] : [false]);   /* après la réponse : EIN ferme sauf refus ; AUS ne rouvre ni ne ferme une 2e fois */
      }
    }
    expect(APP[zeilenIndex(20582)]).toMatch(/^\s*const saveIst=async\(e,dd,von,bis\)=>\{if\(nurLesen\)return sperrHinweis\(\);/);
  });
  it("② Stunden ne voit que le MA regardé", () => {
    expect(STUNDEN).toContain("export function Stunden({ data, name, befund, onZuSchicht = null, onUrlaub = null, nurLesen = false, onMeldung = null, lesungAnfang = null })");   // Z1 audit-fix 13.12 : lesungAnfang (bancs seuls, rendu SSR sans effet)
    expect(STUNDEN).not.toMatch(/useAuth|currentUser|getSession|session|whoami|\bme\b\s*[,})]/);
    expect(STUNDEN).toContain("const ma = maByName(sd, name);");
    expect(APP[20010]).toContain("<Stunden data={data} name={name}");
    expect(APP[19529]).toMatch(/^function MA\(\{data:weltRoh,name,/);   // le nom vient des props de MA (la personne regardée)
    const d = { weeks: welt.weeks, stammdaten: { mitarbeiter: [welt.mitarbeiter] } };
    const ich = stunden({ data: d, name: PALETTE_ICH }); const fremd = stunden({ data: d, name: "MA-99" });
    expect(ich).not.toBe(fremd);
    expect(ich).toContain(e.baustelle || "BS-");
  });
  it("③ semaine vide : Urlaub et Meine Verfügbarkeit absents sous nurLesen", () => {
    const leer = { weeks: [], stammdaten: { mitarbeiter: [welt.mitarbeiter] } };
    expect(stunden({ data: leer, name: PALETTE_ICH, onUrlaub: null, nurLesen: true })).not.toContain("Urlaub beantragen");
    expect(stunden({ data: leer, name: PALETTE_ICH, onUrlaub: () => {} })).toContain("Urlaub beantragen");
    const leereWoche = { tag: kw.tag, monday: kw.monday, blocks: [] };
    for (const k of [{ week: null }, { week: leereWoche, data: { weeks: [leereWoche], stammdaten: {} } }]) {
      expect(plan({ ...k, nurLesen: true })).not.toContain("Meine Verfügbarkeit");
      expect(plan({ ...k, nurLesen: false })).toContain("Meine Verfügbarkeit");
    }
  });
  it("mutants : gardes nurLesen retirées, lecture par un autre nom → rouge", () => {
    expect(STUNDEN).toContain(FUSS);
    expect(STUNDEN.replace(FUSS, "const fuss = false ? null")).not.toContain(FUSS);
    expect(STUNDEN.replace(KACHEL, '<span>{miss.length ? tt("Jetzt nachtragen") + " ›" : tt("alles erfasst")}</span>')).not.toContain(KACHEL);
    expect(APP[20010].replace(" nurLesen={nurLesen} onMeldung=", " onMeldung=")).not.toContain("nurLesen={nurLesen} onMeldung=");   // suit d9c0e7cda9 (sinon le mutant ne mord plus)
    expect(PLAN.replace("disabled={nurLesen} title={lesenGrund(nurLesen)} onClick={() => { if (nurLesen) return; ", "onClick={() => { ")).not.toMatch(SPEICHERN);
    expect(PLAN.replace("value={von} readOnly={nurLesen}", "value={von}")).not.toContain("value={von} readOnly={nurLesen}");
    expect(STUNDEN.replace("const ma = maByName(sd, name);", 'const ma = maByName(sd, "MA-2");')).not.toContain("const ma = maByName(sd, name);");
  });
});
