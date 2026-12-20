// V2-MESSWERT (compte 3, 20.12.2026) — concept 19.2 l. 1498 : « Soll / Ist : chacun avec unité, période et source ».
// Clé fix:v2_messwert_luecken_1220 (AUS). Lancé sous bank-wache, 1 worker, TZ=UTC puis Europe/Berlin.
//  ① clé AUS (absente, "aus", "AN", "1", true) = le bandeau de la base À L'OCTET, CALCULÉ à l'exécution (merge-base, _basisAbdruck.js ;
//     aucune empreinte figée) sur 5 scènes ; clé AN sans quellen_zeit / sans droit plan : octet ; contre-épreuves.
//  ② clé AN + echte AN + quellen_zeit AN : Soll et Ist en Std., période TT.MM.JJJJ – TT.MM.JJJJ, source ; valeurs = celles du calcul de la semaine.
//  ③ le calcul pur : ce qui manque s'écrit (« nicht gemessen », « nicht gelesen »), jamais 0 ; messwert inchangé.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeEach, afterEach, beforeAll, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { basisAbdruck } from "./_basisAbdruck.js";
import { zeigen, SZENEN, T0, vorwoche, folgewoche, LUECKEN } from "./_messwertSzenen.jsx";
import { echtStand } from "./_echtWelt.js";
import { lauf, echtLesen } from "../echt.js";
import { tagVon } from "../../kern/zeit.js";
import { datumText } from "../quellenZeitVoll.js";
import { sollIstAusLauf } from "../messwertLuecken1220.js";
import { MesswertBand } from "../MesswertBand1220.jsx";
import { messwert, messwertLuecken, messwertBezug, sollIst, fensterAnzeige } from "../../l0/messung.js";

const WURZEL = process.cwd();
const stellen = (ms) => vi.setSystemTime(new Date(ms));
const bild = (n, extra) => zeigen(n, extra, { stellen });
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/\s+/g, " ");
const block = (html) => { const m = /<div class="v2e-leise" data-v2-messwerte=""[\s\S]*?<\/div>/.exec(html); return m ? m[0] : null; };
const R1 = (x) => (Math.round(x * 10) / 10).toLocaleString("de-DE", { maximumFractionDigits: 1 });

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { vi.useRealTimers(); });

describe("① clé AUS = la base à l'octet (CALCULÉE) ; contre-épreuves", () => {
  let F;
  beforeAll(() => { F = basisAbdruck({ wurzel: WURZEL, szenen: "_messwertSzenen.jsx" }); }, 900000);
  it("la base est calculée (merge-base, aucun sha dans le banc) et rend les scènes", () => {
    expect(F.sha).toMatch(/^[0-9a-f]{40}$/);
    expect(Object.keys(F.html).sort()).toEqual(Object.keys(SZENEN).sort());
  });
  for (const n of Object.keys(SZENEN)) {
    it(`scène ${n} : clé absente, "aus", "AN", "1", true → octet identique à la base`, () => {
      for (const extra of [{}, { [LUECKEN]: "aus" }, { [LUECKEN]: "AN" }, { [LUECKEN]: "1" }, { [LUECKEN]: true }]) {
        const x = bild(n, extra);
        expect(Buffer.compare(Buffer.from(x, "utf8"), Buffer.from(F.html[n], "utf8")), `${n} ${JSON.stringify(extra)}`).toBe(0);
      }
    });
  }
  it("clé AN seule : sans concept:v2_quellen_zeit_1218 (nurEcht) ou sans droit plan (mitarbeiter) → octet de la base", () => {
    expect(bild("nurEcht", { [LUECKEN]: "an" })).toBe(F.html.nurEcht);
    expect(bild("mitarbeiter", { [LUECKEN]: "an" })).toBe(F.html.mitarbeiter);
  });
  it("CONTRE-ÉPREUVE : clé AN + quellen_zeit AN + droit plan → le bandeau change (bloc Soll / Ist), le reste du bandeau non", () => {
    for (const n of ["zeit", "zeitMaxalter48", "zeitAlles"]) {
      const x = bild(n, { [LUECKEN]: "an" });
      expect(x, n).not.toBe(F.html[n]);
      const b = block(x);
      expect(b, n).toBeTruthy();
      expect(x.replace(b, ""), n).toBe(F.html[n]);   // retiré le bloc : la base à l'octet
    }
  });
  it("CONTRE-ÉPREUVE : un écart injecté dans la base (QuellenBand.jsx du worktree) → la comparaison est ROUGE", () => {
    const M = basisAbdruck({ wurzel: WURZEL, szenen: "_messwertSzenen.jsx", mutation: (dir) => {
      const f = path.join(dir, "src/modules/v2/anschluss/QuellenBand.jsx"); const alt = fs.readFileSync(f, "utf8");
      const satz = 'tt("Echte Daten · nur lesen")';
      if (alt.split(satz).length - 1 !== 1) throw new Error("NON PROUVÉ : phrase de repère absente de la base");
      fs.writeFileSync(f, alt.replace(satz, 'tt("Echte Daten · nur lesen") + " X"'));
    } });
    const mitBand = Object.keys(SZENEN).filter((n) => F.html[n].includes("Echte Daten · nur lesen"));
    expect(mitBand.length).toBeGreaterThanOrEqual(4);
    for (const n of mitBand) expect(bild(n), n).not.toBe(M.html[n]);
  }, 900000);
  it("base introuvable → Error « NON PROUVÉ » (jamais un vert)", () => {
    expect(() => basisAbdruck({ wurzel: WURZEL, ref: "origin/reprise/gibt-es-nicht-1220", szenen: "_messwertSzenen.jsx" })).toThrow(/^NON PROUVÉ/);
  });
});

describe("② clé AN : Soll et Ist avec unité, période et source", () => {
  const AN = { [LUECKEN]: "an" };
  const erwartet = (name) => {   // le calcul de la semaine, refait ici dans le même instant
    const s = SZENEN[name]; const st = echtStand(); if (s.nachbarn) st.weeks = [vorwoche(), ...st.weeks, folgewoche()];
    const heute = tagVon(T0 + s.nach);
    const l = lauf(st, { heute }), q = echtLesen(st, { heute });
    const je = l.g.jeEngagement.filter((x) => l.woche.has(x.engagementId));
    return { von: q.von, bis: q.bis, soll: je.reduce((n, x) => n + x.minuten.gefordert, 0) / 60, ist: je.reduce((n, x) => n + x.minuten.bereit, 0) / 60, n: je.length };
  };
  it.each(["zeit", "zeitMaxalter48", "zeitAlles"])("%s : deux lignes, Std., période TT.MM.JJJJ, source ; valeurs du calcul de la semaine", (n) => {
    const x = bild(n, AN); const b = block(x); const t = text(b);
    const e = (vi.setSystemTime(new Date((T0 + SZENEN[n].nach) * 60000)), erwartet(n));
    expect(e.n).toBeGreaterThan(0);
    const zeitraum = `${datumText(e.von)} – ${datumText(e.bis)}`;
    expect(zeitraum).toMatch(/^\d{2}\.\d{2}\.\d{4} – \d{2}\.\d{2}\.\d{4}$/);
    expect(t).toContain(`Soll: ${R1(e.soll)} Std. · Zeitraum: ${zeitraum} · Quelle: Wochenplan`);
    expect(t).toMatch(new RegExp(`Ist: ${R1(e.ist).replace(/[.,]/g, (c) => `\\${c}`)} Std\\. · Zeitraum: ${zeitraum.replace(/\./g, "\\.")} · Quelle: Wochenplan(, [A-Za-zÄÖÜäöüß-]+)*`));
    expect(b).toContain('data-vollstaendig="ja"');
    expect(b).not.toContain("data-messwert-luecken");
    expect(b).not.toMatch(/\d{4}-\d{2}-\d{2}/);   // jamais une date ISO à l'écran
  });
  it("la source du Ist = des sources LUES du même bandeau (chips « gelesen »), jamais une source non lue", () => {
    const x = bild("zeitAlles", AN);
    const gelesen = [...x.matchAll(/data-quelle="([^"]+)"[^>]*data-gelesen="ja"/g)].map((m) => m[1]);
    const ist = /Ist: [^<]*Quelle: ([^<]*)</.exec(block(x))[1].split(", ");
    expect(ist.length).toBeGreaterThan(0);
    for (const q of ist) expect(gelesen, q).toContain(q);
  });
  it("aucun id technique, aucun montant, aucun motif d'absence, aucune ville dans le bloc ; « Std. »", () => {
    for (const n of ["zeit", "zeitAlles"]) {
      const t = text(block(bild(n, AN)));
      expect(t).not.toMatch(/v2·|[0-9a-f]{8}-[0-9a-f]{4}-|MA-0\d|e0\d\b/);
      expect(t).not.toMatch(/€|Urlaub|Krank|Elternzeit|Planspiel/);
      expect(t).not.toMatch(/\b\d+(,\d)? ?h\b/);
      expect(t).toContain("Std.");
    }
  });
});

describe("③ le calcul pur (ce qui manque s'écrit, jamais 0)", () => {
  it("messwert reste inchangé : mêmes objets, quelle = null et fenster absent acceptés", () => {
    expect(messwert({ wert: 5, einheit: "Std." })).toEqual({ wert: 5, einheit: "Std.", art: "gemessen", quelle: null, fenster: null });
    expect(messwertLuecken(messwert({ wert: 5, einheit: "Std." }))).toEqual(["Zeitraum", "Quelle"]);
    expect(messwertLuecken(messwert({ wert: 5, einheit: "Std.", quelle: "Wochenplan", fenster: { von: "2026-12-14", bis: "2026-12-20" } }))).toEqual([]);
  });
  it("messwertBezug : période absente → nicht gemessen, source absente → nicht gelesen, valeur absente → « nicht gemessen (Std.) »", () => {
    expect(messwertBezug("Soll", messwert({ wert: 7.5, einheit: "Std." })).text).toBe("Soll: 7,5 Std. · Zeitraum: nicht gemessen · Quelle: nicht gelesen");
    const v = messwertBezug("Ist", messwert({ einheit: "Std.", quelle: "Wochenplan", fenster: { von: "2026-12-14", bis: "2026-12-20" } }));
    expect(v.text).toBe("Ist: nicht gemessen (Std.) · Zeitraum: 14.12.2026 – 20.12.2026 · Quelle: Wochenplan");
    expect(v.luecken).toEqual([]); expect(v.vollstaendig).toBe(true);   // valeur absente ≠ lacune de base : l'unité, la période et la source sont dites
    expect(messwertBezug("Ist", messwert({ wert: 0, einheit: "Std.", quelle: "Wochenplan", fenster: { von: "2026-12-14", bis: "2026-12-20" } })).text).toContain("Ist: 0 Std.");   // un zéro mesuré reste un zéro
    const n = messwertBezug("Soll", null);
    expect(n.luecken).toEqual(["Einheit", "Zeitraum", "Quelle"]); expect(n.einheit).toBe("nicht gemessen"); expect(n.vollstaendig).toBe(false);
  });
  it("une période illisible compte comme absente (jamais écrite telle quelle)", () => {
    expect(fensterAnzeige({ von: "14.12.2026", bis: "x" })).toBeNull();
    const b = messwertBezug("Soll", messwert({ wert: 1, einheit: "Std.", quelle: "Wochenplan", fenster: { von: "kaputt", bis: "2026-12-20" } }));
    expect(b.zeitraum).toBe("nicht gemessen"); expect(b.luecken).toEqual(["Zeitraum"]);
  });
  it("sollIst : les lacunes par rôle", () => {
    const f = { von: "2026-12-14", bis: "2026-12-20" };
    const s = sollIst(messwert({ wert: 10, einheit: "Std.", quelle: "Wochenplan", fenster: f }), messwert({ wert: 8, einheit: "Std.", fenster: f }));
    expect(s.luecken).toEqual(["Ist: Quelle"]); expect(s.vollstaendig).toBe(false);
  });
  it("sollIstAusLauf : rien calculé → nicht gemessen (jamais 0) ; aucune source lue → Quelle absente ; semaine dite", () => {
    const a = sollIstAusLauf(null, { von: "2026-12-14", bis: "2026-12-20", gelesen: [], wochenplanGelesen: false });
    expect(a.soll.wert).toBeNull(); expect(a.ist.wert).toBeNull(); expect(a.soll.quelle).toBeNull(); expect(a.ist.quelle).toBeNull();
    expect(sollIst(a.soll, a.ist).luecken).toEqual(["Soll: Quelle", "Ist: Quelle"]);
    const sansFenster = sollIstAusLauf(null, { gelesen: ["Wochenplan"], wochenplanGelesen: true });
    expect(sollIst(sansFenster.soll, sansFenster.ist).luecken).toEqual(["Soll: Zeitraum", "Ist: Zeitraum"]);
    const l = { woche: new Set(["a", "b"]), g: { jeEngagement: [{ engagementId: "a", minuten: { gefordert: 480, bereit: 240 } }, { engagementId: "b", minuten: { gefordert: 60, bereit: 0 } }, { engagementId: "c", minuten: { gefordert: 999, bereit: 999 } }] } };
    const m = sollIstAusLauf(l, { von: "2026-12-14", bis: "2026-12-20", gelesen: ["Wochenplan", "Stammdaten"], wochenplanGelesen: true });
    expect(m.soll.wert).toBe(9); expect(m.ist.wert).toBe(4); expect(m.ist.quelle).toBe("Wochenplan, Stammdaten");   // « c » n'est pas dans la semaine
    const kaputt = sollIstAusLauf({ woche: new Set(["a"]), g: { jeEngagement: [{ engagementId: "a", minuten: { gefordert: 60 } }] } }, { von: "2026-12-14", bis: "2026-12-20", gelesen: ["Wochenplan"], wochenplanGelesen: true });
    expect(kaputt.soll.wert).toBe(1); expect(kaputt.ist.wert).toBeNull();   // minute « bereit » absente : nicht gemessen, pas 0
  });
  it("MesswertBand : la ligne « Es fehlt » nomme chaque lacune ; complet → pas de ligne", () => {
    const f = { von: "2026-12-14", bis: "2026-12-20" };
    const voll = r(h(MesswertBand, { soll: messwert({ wert: 10, einheit: "Std.", quelle: "Wochenplan", fenster: f }), ist: messwert({ wert: 8, einheit: "Std.", quelle: "Wochenplan", fenster: f }) }));
    expect(voll).not.toContain("data-messwert-luecken"); expect(voll).toContain('data-vollstaendig="ja"');
    const luecke = text(r(h(MesswertBand, { soll: messwert({ wert: 10, einheit: "Std.", fenster: f }), ist: messwert({ wert: 8, einheit: "Std." }) })));
    expect(luecke).toContain("Es fehlt: Soll: Quelle nicht gelesen · Ist: Zeitraum nicht gemessen · Ist: Quelle nicht gelesen");
  });
  it("source : pas de réseau, de stockage ni d'écriture ; pas de px, de select, de lookbehind", () => {
    for (const f of ["src/modules/v2/anschluss/messwertLuecken1220.js", "src/modules/v2/anschluss/MesswertBand1220.jsx"]) {
      const q = fs.readFileSync(path.join(WURZEL, f), "utf8");
      expect(q).not.toMatch(/supabase|fetch\(|localStorage|sessionStorage|\.rpc\(|\.insert\(|\.update\(|\.upsert\(/);
      expect(q).not.toMatch(/(?:^|[^\w])\d+px\b|<select|\(\?<[=!]/);
    }
    const qb = fs.readFileSync(path.join(WURZEL, "src/modules/v2/anschluss/QuellenBand.jsx"), "utf8");
    expect(qb).toMatch(/\{messwertLueckenAn\(\) && v2QuellenZeitAn\(\) && L\.darf\.plan && q\.von \? <MesswertBand /);
  });
});
