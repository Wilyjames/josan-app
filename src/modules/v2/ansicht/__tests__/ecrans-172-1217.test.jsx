// ============================================================
//  V2 · ÉCRANS · tranche 17.2 (plan 1217, fenêtre V2) — « Zwei Baustellen, ein Mitarbeiter » sur Lage, Wochenplan, Dossier.
//  ① le modèle (moteur V2 personal) : même verdict, même id partout ; contre-épreuves (ordre inversé, dimanche soir,
//    source obligatoire absente) ; renfort fictif ; jamais « bereit » (Fahrzeuge, Betten non lus) ; copie, rien écrit.
//  ② la phrase de la Lage : maillons 2 et 3, « nicht gemessen » au lieu de 0, maillon 6 jamais lu.
//  ③ clés AUS (absente, « aus », « AN », « true », vide, « ein ») : rien rendu ; Wochenplan = l'élément d'hier, à l'octet.
//  ④ clés AN : « neu · V2 », bandeau Kopie, mêmes ids dans la Lage et le Wochenplan, Dossier complet.
//  ⑤ gardes : App.jsx, AssistentFrage.jsx, fichiers épinglés intouchés ; Leitstand.jsx et f5bAppHosts.js sans ligne de plus ;
//    pas de <select>, pas de px hors 1px, « Std. » jamais « h », aucun import supabase ni paie dans v2/ansicht.
//  Données INVENTÉES (A, B, X, Y, R-A, R-B), aucune personne réelle.
// ============================================================
import { ohneReiterEmoji } from "../../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // les compléments nommés d'App.jsx
import fs from "node:fs";
import { vorParcours } from "../../../../__tests__/c2-parcours-1222/_komplemente.js";   // V2 §4.2 (concept:v2_parcours_1222, AUS) : ses ajouts exacts retirés avant de comparer
import { ohneReiterEmoji } from "../../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222, hand/ et lesejournal : mêmes listes fermées que warum-1218
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
vi.mock("../../../../lib/schalterKarte.js", async (o) => { const m = await o(), K = "concept:v2_echte_daten_1217"; return { ...m, readFromKarte: () => ({ ...m.readFromKarte(), [K]: "aus" }), schalterAn: (d) => d !== K && m.schalterAn(d) }; });   // KOPIE-BANK (V2-RECETTE 19.12, rallumage R0–R2) : ce banc affirme la copie → concept:v2_echte_daten_1217 figée AUS
import { dossier172, referenzVerdikte, verdikteZaehlen, eingabe, KOPIE_SATZ } from "../tranche172.js";
import { lageKopf } from "../lageKopf.js";
import { V2_ECRAN_LAGE, V2_ECRAN_WOCHENPLAN, V2_ECRAN_DOSSIER } from "../schalter.js";
import { V2LageKopf } from "../V2LageKopf.jsx";
import { V2WochenplanBand } from "../V2WochenplanBand.jsx";
import { V2Dossier } from "../V2Dossier.jsx";
import { PlanZwilling as PlanHost } from "../planHost.jsx";
import { PlanZwilling as PlanHeute } from "../../../zwillingRegler/verhalten/AppZwilling.jsx";
import * as ZwVh from "../../../zwillingRegler/f5bAppHosts.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const ALLE_AN = { [V2_ECRAN_LAGE]: "an", [V2_ECRAN_WOCHENPLAN]: "an", [V2_ECRAN_DOSSIER]: "an" };
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const KETTE = { glieder: [
  { nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }, { nr: 3, gemessen: true, wirksam: 211.5 },
  { nr: 4, gemessen: true, geschaetzt: true, wirksam: 0 }, { nr: 5, gemessen: false }, { nr: 6, get gemessen() { throw new Error("Lohn gelesen"); } }, { nr: 7, gemessen: false },
] };

describe("① tranche 17.2 — le modèle (moteur V2 personal)", () => {
  it("la question : chaque site seul « machbar mit X », ensemble B·SA reste sans personne, l'équipe B est empêchée (16 Std.)", () => {
    const d = dossier172();
    expect(d.antwort).toBe("nein");
    expect(d.vergleich).toEqual([
      { id: "A", funktion: "SI", einzeln: "machbar mit X", zusammen: "X" },
      { id: "B", funktion: "SA", einzeln: "machbar mit X", zusammen: null },
    ]);
    expect(d.verdikte.A.zustand).toBe("zu_bestaetigen");
    expect(d.verdikte.B.zustand).toBe("nicht_moeglich");
    expect(d.verdikte.B.fehlend).toEqual(["1 × SA"]);
    expect(d.satz).toBe("Nein. Einzeln geprüft ist jede Baustelle besetzbar, beide Male mit Mitarbeiter X. Zusammen auf B bleibt 1 × SA unbesetzt – das ganze Team (16 Std.) kann nicht arbeiten. Mitarbeiter X kann nur an einer Stelle arbeiten.");
    expect(d.bedarf.map((b) => b.posten)).toEqual([[{ funktion: "R", wer: "R-A" }, { funktion: "SI", wer: "X" }], [{ funktion: "R", wer: "R-B" }, { funktion: "SA", wer: null }]]);
    expect(d.kopie).toBe(true);
    expect(d.schreibt).toBe(false);
  });
  it("même verdict, même id : Lage et Wochenplan (referenzVerdikte) = Dossier", () => {
    const d = dossier172();
    const ref = referenzVerdikte();
    expect(ref.map((v) => v.id)).toEqual([d.verdikte.A.id, d.verdikte.B.id]);
    expect(ref.map((v) => v.zustand)).toEqual([d.verdikte.A.zustand, d.verdikte.B.zustand]);
    for (const v of ref) { expect(v.id).toMatch(/^v2-[0-9a-f]{16}$/); expect(v.kurz).toBe(`v2·${v.id.slice(3, 7)}`); }
    expect(verdikteZaehlen(ref)).toBe("1 zu bestätigen · 1 nicht möglich");
  });
  it("renfort fictif Y sur la copie : Y sur A, X sur B, 2 équipes sur 2, 16 → 32 Std., coût « nicht gemessen », reste « zu bestätigen »", () => {
    const d = dossier172({ mitY: true });
    expect(d.vergleich.map((z) => z.zusammen)).toEqual(["Y", "X"]);
    expect(Object.values(d.verdikte).map((v) => v.zustand)).toEqual(["zu_bestaetigen", "zu_bestaetigen"]);
    expect(d.vorherNachher).toEqual([
      { was: "Posten besetzt", ohne: "3 von 4", mit: "4 von 4" },
      { was: "Teams vollständig", ohne: "1 von 2", mit: "2 von 2" },
      { was: "Std. Dienst möglich", ohne: "16 Std.", mit: "32 Std." },
      { was: "Kosten der Verstärkung", ohne: "—", mit: null },
    ]);
    expect(d.verdikte.A.gruende.join(" ")).toMatch(/fiktiver Verstärker: Zusage fehlt/);
  });
  it("jamais « bereit » : Fahrzeuge et Betten non lus, « nur Personal geprüft »", () => {
    for (const szenario of ["normal", "tausch", "sonntag", "quelle"]) for (const mitY of [false, true]) {
      for (const v of Object.values(dossier172({ szenario, mitY }).verdikte)) {
        expect(v.zustand).not.toBe("bereit");
        expect(v.quellen).toMatchObject({ Fahrzeuge: "nicht gelesen", Betten: "nicht gelesen" });
        expect(v.gruende).toContain("Nur Personal geprüft: Fahrzeug, Unterkunft und Material sind in diesem Verdikt nicht enthalten.");
      }
    }
  });
  it("contre-épreuves : ordre inversé = même réponse et mêmes ids ; dimanche soir = autre segment, autres ids, même réponse ; source absente = « Daten fehlen »", () => {
    const n = dossier172(), t = dossier172({ szenario: "tausch" }), s = dossier172({ szenario: "sonntag" }), q = dossier172({ szenario: "quelle" });
    expect(t.antwort).toBe(n.antwort);
    expect(t.verdikte).toEqual(n.verdikte);
    expect(s.antwort).toBe("nein");
    expect(s.tag).toBe("So 13.12., 22–6 Uhr");
    expect(s.verdikte.A.id).not.toBe(n.verdikte.A.id);
    expect(q.quelleFehlt).toBe(true);
    expect(q.verdikte.A.quellen.Abwesenheiten).toBe("nicht gelesen");
    expect(n.quelleFehlt).toBe(false);
  });
  it("copie : l'entrée n'est jamais modifiée, chaque appel repart de l'état de référence", () => {
    const a = JSON.stringify(eingabe());
    dossier172({ mitY: true }); dossier172({ szenario: "tausch", mitY: true });
    expect(JSON.stringify(eingabe())).toBe(a);
    expect(JSON.stringify(dossier172())).toBe(JSON.stringify(dossier172()));
  });
});

describe("② la phrase de la Lage", () => {
  it("69 Std. noch zu klären · 211,5 von 280,5 Std. bestätigt · 75,4 % (maillons 2 et 3) ; le maillon 6 n'est jamais lu", () => {
    expect(lageKopf(KETTE)).toEqual({ gemessen: true, satz: "69 Std. noch zu klären", zahl: "211,5 von 280,5 Std. bestätigt", quote: "75,4 %", folge: "Durchführung geschätzt · Nachweis nicht gemessen", luecke: 69 });
  });
  it("avec des heures offen : la valeur prouvée (Ist), comme la chaîne affichée", () => {
    const k = { glieder: [{ nr: 2, gemessen: true, wirksam: 100 }, { nr: 3, gemessen: true, wirksam: 90, ist: 80, offen: 10 }] };
    expect(lageKopf(k).satz).toBe("20 Std. noch zu klären");
  });
  it("maillon non mesuré ou chaîne absente : « nicht gemessen », jamais 0", () => {
    for (const k of [null, { glieder: [] }, { glieder: [{ nr: 2, gemessen: true, wirksam: 10 }, { nr: 3, gemessen: false }] }]) {
      const x = lageKopf(k);
      expect(x.gemessen).toBe(false);
      expect(x.quote).toBe("nicht gemessen");
      expect(`${x.satz} ${x.zahl}`).not.toMatch(/\b0 Std\./);
    }
  });
});

const PLAN_P = { weeks: [], week: null, sd: { mitarbeiter: [] } };

describe("③ clés AUS : rien rendu, Wochenplan identique à l'octet", () => {
  it.each(AUS_WERTE.map((v) => [String(v)]))("valeur %s : Lage, Wochenplan, Dossier rendent \"\"", (v) => {
    const val = v === "undefined" ? undefined : v;
    karte(val === undefined ? {} : { [V2_ECRAN_LAGE]: val, [V2_ECRAN_WOCHENPLAN]: val, [V2_ECRAN_DOSSIER]: val });
    expect(r(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14" }))).toBe("");
    expect(r(h(V2WochenplanBand))).toBe("");
    expect(r(h(V2Dossier))).toBe("");
    expect(r(h(PlanHost, PLAN_P))).toBe(r(h(PlanHeute, PLAN_P)));
    expect(r(h(ZwVh.PlanZwilling, PLAN_P))).toBe(r(h(PlanHeute, PLAN_P)));
  });
  it("le relais rend l'élément d'hier (même type) clé AUS", () => {
    karte({});
    const el = PlanHost(PLAN_P);
    expect(el.type).toBe(PlanHeute);
    expect(ZwVh.PlanZwilling).toBe(PlanHost);
  });
});

describe("④ clés AN", () => {
  it("Lage : la phrase au-dessus, « neu · V2 », Kopie, les deux verdicts avec leurs ids, « Dossier öffnen »", () => {
    karte(ALLE_AN);
    const html = r(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14", onGehZu: () => {} }));
    expect(html).toContain("neu · V2");
    expect(html).toContain("Bestätigung nicht gemessen");   // sans données : jamais un faux 0
    expect(html).toContain("Schichten prüfen");
    expect(html).toContain(KOPIE_SATZ);
    expect(html).toContain("Einsätze auf der Kopie: 1 zu bestätigen · 1 nicht möglich");
    for (const v of referenzVerdikte()) expect(html).toContain(`data-verdikt="${v.id}"`);
    expect(html).toContain("Dossier öffnen: Zwei Baustellen, ein Mitarbeiter");
  });
  it("Lage sans la clé du Dossier : pas de bouton Dossier", () => {
    karte({ [V2_ECRAN_LAGE]: "an" });
    expect(r(h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-14" }))).not.toContain("Dossier öffnen");
  });
  it("Wochenplan : la semaine de référence, les cases du plan, les pastilles avec les MÊMES ids que la Lage", () => {
    karte(ALLE_AN);
    const html = r(h(PlanHost, PLAN_P));
    expect(html.startsWith('<section class="v2e"')).toBe(true);
    expect(html).toContain("Referenzwoche KW 51");
    expect(html).toContain("SI · X");
    expect(html).toContain("SA · offen");
    for (const v of referenzVerdikte()) expect(html).toContain(`data-verdikt-id="${v.id}"`);
    expect(html).toContain(KOPIE_SATZ);
    expect(html.endsWith(r(h(PlanHeute, PLAN_P)))).toBe(true);
  });
  it("Dossier : les cinq étapes, le bouton Verstärkung, les quatre contre-épreuves, la copie", () => {
    karte(ALLE_AN);
    const html = r(h(V2Dossier));
    for (const t of ["Können A und B sich Mitarbeiter X teilen?", "1 · Bedarf", "2 · Wer kommt in Frage?", "3 · Was einzeln gesagt wird, und was zusammen gilt", "4 · Ergebnis", "5 · Gegenproben",
      "machbar mit X", "niemand frei", "1 Posten fehlt: B · 1 × SA.", "Verstärkung auf der Kopie hinzufügen", "Baustellen tauschen", "Sonntagabend", "Eine Pflichtquelle fehlt", KOPIE_SATZ, "nur Personal geprüft"]) expect(html).toContain(t);
    expect(html).toMatch(/aria-pressed="true" data-szenario="normal"/);
    expect(html).not.toContain("bereit<");   // aucun verdict « bereit » à l'écran
  });
});

const ANSICHT = "src/modules/v2/ansicht";
const dateien = fs.readdirSync(path.join(WURZEL, ANSICHT)).filter((f) => /\.(js|jsx)$/.test(f));
const BASIS = "5c0eafa262";   // reprise/sw-assets-1217 (= pose 1217-j + MAX_ASSETS 400)
const basis = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 });
const WC = (s) => (s.match(/\n/g) || []).length;
// RACCORD (19.12, ordre COORD) : App.jsx a reçu, après la base, R7-FIX (reprise/wochenplan-gleichzeitig-1218, ordonné par COORD,
// clé fix:wochenplan_gleichzeitig_1218 AUS → planHinweiseFuerMeldung rend la liste d'hier, titelKonflikt rend null) : 3 lignes
// existantes complétées, aucune ajoutée. Sa base devient 7c9d345f77 ; le test suivant prouve que l'écart avec 5c0eafa262 est
// exactement ces 3 lignes. Les autres fichiers gardent la base 5c0eafa262.
const BASIS_VON = { "src/legacy/App.jsx": "7c9d345f77" };
const basisVon = (p) => (BASIS_VON[p] ? execFileSync("git", ["show", `${BASIS_VON[p]}:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 28 }) : basis(p));

describe("⑤ gardes", () => {
  it("App.jsx, AssistentFrage.jsx et les fichiers épinglés : identiques à la base", () => {
    for (const p of ["src/legacy/App.jsx", "src/modules/assistent/components/AssistentFrage.jsx", "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx",
      "src/modules/zwillingRegler/verhalten/AppZwilling.jsx", "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx", "src/modules/tagesbericht/components/MeinZwilling.jsx",
      "src/modules/tagesbericht/components/NetzCockpit.jsx"]) expect(ohneReiterEmoji(vorParcours(p, lies(p)), p) === basisVon(p) ? "" : `${p} modifié`).toBe("");
  });
  it("App.jsx : depuis la base, seul R7-FIX 7c9d345f77 (3 lignes existantes complétées, AUS = inchangé) ; aucune ligne ajoutée", () => {
    const vorher = basis("src/legacy/App.jsx"); const r7 = basisVon("src/legacy/App.jsx");
    expect(WC(r7)).toBe(WC(vorher));
    const a = vorher.split("\n"); const b = r7.split("\n");
    expect(a.map((z, i) => (z === b[i] ? null : i + 1)).filter(Boolean)).toEqual([96, 9892, 22457]);
  });
  it("Leitstand.jsx et f5bAppHosts.js : aucune ligne ajoutée (une ligne existante complétée)", () => {
    for (const p of ["src/modules/zwillingRegler/leitstand/Leitstand.jsx", "src/modules/zwillingRegler/f5bAppHosts.js"]) expect(WC(lies(p))).toBe(WC(basis(p)));
  });
  it("v2/ansicht : aucun import supabase ni paie ; pas de <select> ; pas de px hors 1px ; « Std. » jamais « h »", () => {
    for (const f of dateien) {
      const s = lies(`${ANSICHT}/${f}`);
      expect(s, f).not.toMatch(/supabase|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle/i);
      expect(s, f).not.toMatch(/<select|createElement\(["']select/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d(\.\d+)?px\b/);
      expect(s, f).not.toMatch(/\d\s?h\b(?![-\w])/);
    }
  });
  it("les trois fiches existent, disent leur Rückweg, et l'index les porte", () => {
    const idx = JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json"));
    for (const k of [V2_ECRAN_LAGE, V2_ECRAN_WOCHENPLAN, V2_ECRAN_DOSSIER]) {
      const f = `docs/schalter/${k.replace(":", "-").replace(/_/g, "-")}.md`;
      expect(lies(f)).toMatch(/Rückweg/);
      expect(idx.keys[k]).toBe(true);
    }
  });
});
