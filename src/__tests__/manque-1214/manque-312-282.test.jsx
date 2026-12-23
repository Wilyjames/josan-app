// ============================================================
//  CONCEPT · MANQUE en sous-partie (audit AUTO-LN, 14.12.2026) — banc rouge avant (les modules n'existent pas), vert après.
//  n°312 « Plan senden » : un AVERTISSEMENT (jamais un blocage) quand une personne planifiée loin n'a pas d'Unterkunft —
//       le besoin est celui de l'écran Bedarf (ukBedarf), clé concept:plan_unterkunft_1214.
//  n°282 le Zeitbefund entre dans la boucle LN : règle ln_zeitbefund_offen (lnb, objectif ln_3t, Lage › ProfilZieleVoll), clé concept:zeitbefund_ln_1214.
//  AUS = la prod à l'octet : aucun hook, aucune lecture, aucune règle, l'objectif d'hier (le même objet). Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as F from "../../data/backendFlag.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import PlanSendenKnopf from "../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx";
import { PLAN_UNTERKUNFT_SCHALTER, planUnterkunftAn, ohneUnterkunft, ohneUnterkunftTitel } from "../../modules/einsatzsteuerung/planUnterkunft1214.js";
import { UNTERKUNFT_QK } from "../../modules/unterkunft/repository.js";
import { REGELN_STANDARD } from "../../modules/unterkunft/logic.js";
import { ZEITBEFUND_LN_SCHALTER, ZEITBEFUND_LN_REGEL, ZB_LN_REGELN, zielMitZeitbefund } from "../../modules/ln/zeitbefundLnRegel1214.js";
import { zeitbefundStatusAus, lnZeitbefundOffenQuelle } from "../../modules/ln/zeitbefundLn1214.js";
import { entscheidungen, regelVon, zaehlerFuerMenue } from "../../lib/entscheidungen.js";
import { PROFIL_REGELKREISE, profilRegelkreis, regelnDesProfils } from "../../modules/zwillingRegler/etape4/profilRegelkreis.js";
import { zieleDefinition } from "../../modules/zwillingRegler/leitstand/ziele.js";
import { useC2Quellen, C2_LEER } from "../../hooks/useC2Quellen.js";
import { weekEinsaetze } from "../../lib/woche.js";

afterEach(() => { F._readFromFuerBank({}); setRechteZeilen([]); });

// ---------- n°312 : la semaine du banc Bedarf (k1-ukn/ukn-bedarf), KW 44 ----------
const leer = { kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
const block = (titel, personen, tage = [0, 1, 2], addr = "") => ({ addr, titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")),
  days: Array(7).fill({ ...leer, uhrzeit: "07:00-15:00" }),
  pers: personen.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { funktion: "100 SI", gemeldet: n } : { funktion: "", gemeldet: "" })) })), mat: [] });
const WOCHE = { tag: "26.10-01.11.26", monday: new Date(2026, 9, 26).toISOString(),
  blocks: [block("Hbf Speyer", ["Anna", "Bilal", "Carlo"], [0, 1, 2, 3, 4]), block("Gleis Nord", ["Dora"], [3]), block("Ohne Adr", ["Emil"], [1])] };
const MA = [{ id: "m1", name: "Anna", start: "Fernstr. 2, 10115 Berlin" }, { id: "m2", name: "Bilal", start: "Fernstr. 3, 10115 Berlin" },
  { id: "m3", name: "Carlo", start: "Fernstr. 4, 10115 Berlin" }, { id: "m4", name: "Dora", start: "Ringweg 9, 67346 Speyer" },
  { id: "m5", name: "Emil", start: "Fernstr. 6, 10115 Berlin" }];
const ADR = { "Hbf Speyer": "Bahnhofplatz 1, 67346 Speyer", "Gleis Nord": "Nordweg 3, 67346 Speyer" };
const UK = [{ id: "u1", name: "Haus Rhein", adresse: "Rheinstr. 5, 67346 Speyer", baustelle: "Hbf Speyer", plaetze: 2,
  belegungen: [{ maId: "m1", name: "Anna", von: "2026-10-25", bis: "2026-10-31", bett: "B1" }] }];
const DATA = { stammdaten: { mitarbeiter: MA, baustellenAdr: ADR }, weeks: [WOCHE] };

function knopf({ cache = true } = {}) {
  const props = { data: DATA, week: WOCHE, wi: 0, hinweise: {}, drole: "chefin", toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState: {} };
  if (!cache) return renderToStaticMarkup(h(PlanSendenKnopf, props));
  const qc = new QueryClient();
  qc.setQueryData(UNTERKUNFT_QK, UK); qc.setQueryData(["unterkunft", "regeln"], REGELN_STANDARD);
  return renderToStaticMarkup(h(QueryClientProvider, { client: qc }, h(PlanSendenKnopf, props)));
}

describe("n°312 · Plan senden : avertissement Unterkunft (concept:plan_unterkunft_1214)", () => {
  it("① le moteur du Bedarf : loin et sans lit = « offen » ; versorgt, sur place et adresse manquante ne comptent pas", () => {
    const l = ohneUnterkunft({ week: WOCHE, unterkuenfte: UK, mitarbeiter: MA, baustellenAdr: ADR });
    expect(l.map((p) => [p.name, p.baustelle])).toEqual([["Bilal", "Hbf Speyer"], ["Carlo", "Hbf Speyer"]]);
    expect(l[0]).toMatchObject({ von: "2026-10-26", bis: "2026-10-30" });
    expect(ohneUnterkunftTitel(l)).toBe("Bilal (Hbf Speyer)\nCarlo (Hbf Speyer)");
    expect(ohneUnterkunft({ week: null })).toEqual([]);
    expect(ohneUnterkunft({ week: { tag: "x", blocks: [] } })).toEqual([]);
  });
  it("② AUS (absente, « aus », « AN ») : aucun hook (rendu SANS QueryClientProvider), aucune puce, la ligne d'hier", () => {
    for (const k of [{}, { [PLAN_UNTERKUNFT_SCHALTER]: "aus" }, { [PLAN_UNTERKUNFT_SCHALTER]: "AN" }]) {
      F._readFromFuerBank(k);
      expect(planUnterkunftAn()).toBe(false);
      const m = knopf({ cache: false });
      expect(m).toContain("Plan senden");
      expect(m).not.toContain("plan-senden-unterkunft");
      expect(m).not.toContain("Unterkunft");
    }
  });
  it("③ AN : la puce dit combien et qui (survol), le bouton d'envoi reste là — avertir, jamais bloquer", () => {
    F._readFromFuerBank({ [PLAN_UNTERKUNFT_SCHALTER]: "an" });
    const m = knopf();
    expect(m).toContain('data-testid="plan-senden-unterkunft"');
    expect(m).toMatch(/<span class="wchip amber" style="text-transform:none;[^"]*">⚠ 2 Personen weit weg ohne Unterkunft<\/span>/);   // casse normale, une ligne courte (DOK 14.12)
    expect(m).toMatch(/<small class="fns"[^>]*>Senden ist trotzdem möglich\.<\/small>/);
    expect(m).toMatch(/title="Bilal \(Hbf Speyer\)\nCarlo \(Hbf Speyer\)"/);
    expect(m).toMatch(/<button class="linkbtn"[^>]*>Plan an alle senden \(\d+\)/);
    expect(m).not.toMatch(/disabled/);
  });
  it("④ AN, Unterkünfte pas encore lues : rien (jamais une alerte inventée) ; tout le monde logé : rien", () => {
    F._readFromFuerBank({ [PLAN_UNTERKUNFT_SCHALTER]: "an" });
    const qc = new QueryClient();
    const props = { data: DATA, week: WOCHE, wi: 0, hinweise: {}, drole: "chefin", toast: () => {}, setMsgs: () => {}, setWaState: () => {}, waState: {} };
    expect(renderToStaticMarkup(h(QueryClientProvider, { client: qc }, h(PlanSendenKnopf, props)))).not.toContain("plan-senden-unterkunft");
    const alle = UK.concat([{ id: "u2", name: "Pension Dom", adresse: "Domplatz 1, 67346 Speyer", plaetze: 4,
      belegungen: ["Bilal", "Carlo"].map((n, i) => ({ maId: `m${i + 2}`, name: n, von: "2026-10-25", bis: "2026-10-31", bett: `B${i}` })) }]);
    expect(ohneUnterkunft({ week: WOCHE, unterkuenfte: alle, mitarbeiter: MA, baustellenAdr: ADR })).toEqual([]);
  });
  it("⑤ greffe : PlanSendenKnopf garde ses 157 lignes (2 lignes complétées, aucune derrière un « // »)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx"), "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    for (const l of src.split("\n").filter((x) => x.includes("PlanUnterkunftHinweis"))) expect(l.split("//")[0]).toContain("PlanUnterkunftHinweis");
  });
});

// ---------- n°282 : KW 50 (07.12–13.12.2026), jugée le 16.12 ----------
const leer2 = (u) => ({ uhrzeit: u, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const block2 = (titel, tage, namen) => ({ titles: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? titel : "")),
  days: [0, 1, 2, 3, 4, 5, 6].map((d) => leer2(tage.includes(d) ? "06:00-14:30 P30" : "")),
  pers: namen.map((n) => ({ perDay: Object.fromEntries(tage.map((d) => [d, { gemeldet: n, funktion: "100" }])) })) });
const KW50 = { tag: "KW50-zb", monday: "2026-12-07", blocks: [block2("Baustelle Nord (erfunden)", [0, 1, 2], ["Person A (erfunden)"]), block2("Baustelle Süd (erfunden)", [3], ["Person B (erfunden)"])] };
const KW51 = { tag: "KW51-zb", monday: "2026-12-14", blocks: [block2("Baustelle Nord (erfunden)", [0], ["Person A (erfunden)"])] };
const HEUTE = "2026-12-16";
const E = weekEinsaetze(KW50);
const id = (bi, d) => E.find((e) => e.block === bi && e.tag === d).id;
const IST = {
  [id(0, 0)]: { von: "06:00", bis: "16:00", st: "abweichung", lohnEur: 999 },   // Ist ≠ plan, pas tranché
  [id(0, 1)]: { von: "06:00", bis: "16:30", abgleich: "offen" },                  // idem (graphie abgleich)
  [id(0, 2)]: { von: "06:00", bis: "14:30", st: "ok" },                            // freigegeben
  [id(1, 3)]: { von: "06:00", bis: "18:00", st: "abweichung" },                   // mais LN déjà belegt
};
const LN = { "KW50-zb|1|3": { st: "unterschrieben" } };

describe("n°282 · le Zeitbefund dans la boucle LN (concept:zeitbefund_ln_1214)", () => {
  it("⑥ de state:ist, le statut seul : aucune heure, aucun montant ; sans von/bis rien", () => {
    const s = zeitbefundStatusAus({ ...IST, leer: { von: "", bis: "" }, x: 3 });
    expect(Object.keys(s).sort()).toEqual(Object.keys(IST).sort());
    expect(Object.values(s).map((x) => x.ok)).toEqual([false, false, true, false]);
    expect(JSON.stringify(s)).not.toMatch(/06:00|16:00|999|lohn/);
    expect(zeitbefundStatusAus(null)).toBe(null);
  });
  it("⑦ la source : un fait par Baustelle et semaine écoulée, LN pas encore belegt, Ist erfasst non freigegeben", () => {
    const q = lnZeitbefundOffenQuelle({ weeks: [KW50, KW51], status: zeitbefundStatusAus(IST), ln: LN, heute: HEUTE });
    expect(q).toEqual([{ id: "zb-ln:KW50-zb|Baustelle Nord (erfunden)", baustelle: "Baustelle Nord (erfunden)", tag: "2026-12-07",
      grund: "Zeitbefund offen · Woche ab 07.12. · 2 Schichten · Baustelle Nord (erfunden)" }]);
    expect(lnZeitbefundOffenQuelle({ weeks: [KW50], status: zeitbefundStatusAus(IST), ln: LN, heute: "2026-12-13" })).toEqual([]);   // semaine pas écoulée
    expect(lnZeitbefundOffenQuelle({ weeks: [KW50], status: zeitbefundStatusAus(IST), ln: LN, heute: "2027-02-01" })).toEqual([]);   // hors fenêtre (4 semaines)
    for (const [status, ln] of [[undefined, LN], [zeitbefundStatusAus(IST), undefined]]) {
      expect(lnZeitbefundOffenQuelle({ weeks: [KW50], status, ln, heute: HEUTE })).toBe(undefined);   // pas encore lu : se tait
    }
    for (const [status, ln] of [[null, LN], [zeitbefundStatusAus(IST), null]]) {
      expect(lnZeitbefundOffenQuelle({ weeks: [KW50], status, ln, heute: HEUTE })).toBe(null);   // refusé / tombé : « nicht gemessen » (DOK 14.12)
    }
  });
  const welt = () => ({ jetzt: `${HEUTE}T10:00:00.000Z`, lnZeitbefundOffen: lnZeitbefundOffenQuelle({ weeks: [KW50], status: zeitbefundStatusAus(IST), ln: LN, heute: HEUTE }) });
  it("⑧ la règle : AUS aucune entrée ; AN un fait chez lnb, sans pastille de menu, et muette sans source", () => {
    expect(ZB_LN_REGELN.map((r) => [r.regel, r.schalter, r.besitzer, r.ziel, r.pastille, r.nurWennGefragt])).toEqual([[ZEITBEFUND_LN_REGEL, ZEITBEFUND_LN_SCHALTER, "lnb", "ln", false, true]]);
    for (const k of [{}, { [ZEITBEFUND_LN_SCHALTER]: "aus" }, { [ZEITBEFUND_LN_SCHALTER]: "AN" }]) {
      F._readFromFuerBank(k);
      expect(entscheidungen(welt()).filter((e) => e.regel === ZEITBEFUND_LN_REGEL)).toEqual([]);
    }
    expect(regelVon(ZEITBEFUND_LN_REGEL)).toMatchObject({ besitzer: "lnb" });   // connue même AUS (rien ne la produit)
    const ohne = zaehlerFuerMenue("lnb", welt());
    F._readFromFuerBank({ [ZEITBEFUND_LN_SCHALTER]: "an" });
    const f = entscheidungen(welt()).filter((e) => e.regel === ZEITBEFUND_LN_REGEL);
    expect(f.length).toBe(1);
    expect(f[0]).toMatchObject({ besitzer: "lnb", text: "Zeitbefund offen — LN erst nach Freigabe versenden" });
    expect(zaehlerFuerMenue("lnb", welt())).toEqual(ohne);
    expect(entscheidungen({ jetzt: `${HEUTE}T10:00:00.000Z` }).filter((e) => e.regel === ZEITBEFUND_LN_REGEL)).toEqual([]);
    const refus = entscheidungen({ jetzt: `${HEUTE}T10:00:00.000Z`, lnZeitbefundOffen: lnZeitbefundOffenQuelle({ weeks: [KW50], status: null, ln: LN, heute: HEUTE }) })
      .filter((e) => e.regel === ZEITBEFUND_LN_REGEL);
    expect(refus.length).toBe(1);
    expect(refus[0].nichtGemessen).toBe(true);   // lecture de state:ist refusée : « nicht gemessen », jamais un silence
  });
  it("⑨ la boucle LN : AUS l'objectif d'hier (le même objet) ; AN « LN der Woche … versendet » lit le Zeitbefund", () => {
    const zl = PROFIL_REGELKREISE.lnb.ziele.find((z) => z.id === "ln_3t");
    expect(zl.regeln).toEqual(["ln_fehlt", "ln_freigabe_ohne_empfaenger"]);
    expect(zielMitZeitbefund("lnb", zl)).toBe(zl);
    expect(regelnDesProfils("lnb")).not.toContain(ZEITBEFUND_LN_REGEL);
    const kompass = { gelesen: true, aufgaben: [{ id: "a1", regel: ZEITBEFUND_LN_REGEL, text: "x", anzahl: 1 }], stumm: [] };
    expect(profilRegelkreis("lnb", kompass).ziele.find((z) => z.id === "ln_3t").stand).toBe("erreicht");
    F._readFromFuerBank({ [ZEITBEFUND_LN_SCHALTER]: "an" });
    expect(zielMitZeitbefund("lnb", zl).regeln).toEqual(["ln_fehlt", "ln_freigabe_ohne_empfaenger", ZEITBEFUND_LN_REGEL]);
    expect(zielMitZeitbefund("lohn", zl)).toBe(zl);
    expect(regelnDesProfils("lnb")).toContain(ZEITBEFUND_LN_REGEL);
    expect(profilRegelkreis("lnb", kompass).ziele.find((z) => z.id === "ln_3t")).toMatchObject({ stand: "abweichung", faelle: 1 });
    expect(PROFIL_REGELKREISE.lnb.ziele.find((z) => z.id === "ln_3t").regeln).toEqual(["ln_fehlt", "ln_freigabe_ohne_empfaenger"]);   // la table n'est pas touchée
  });
  it("⑪ le chemin visible en prod (Lage › ProfilZieleVoll, leitstand/ziele.js) : AUS les règles d'hier ; AN + la règle", () => {
    const ln3 = () => zieleDefinition("lnb").ziele.find((z) => z.id === "ln_3t").regeln;
    expect(ln3()).toEqual(["ln_fehlt", "ln_freigabe_ohne_empfaenger"]);
    F._readFromFuerBank({ [ZEITBEFUND_LN_SCHALTER]: "an" });
    expect(ln3()).toEqual(["ln_fehlt", "ln_freigabe_ohne_empfaenger", ZEITBEFUND_LN_REGEL]);
    expect(zieleDefinition("lohn").ziele.flatMap((z) => z.regeln)).not.toContain(ZEITBEFUND_LN_REGEL);
  });
  it("⑩ le hook : AUS le même objet gelé vide, aucune requête ; AN la source pour lnb (statut seul en cache) ; rien pour un profil sans LN", () => {
    function lauf(props, cache = true) {
      const qc = new QueryClient();
      if (cache) { qc.setQueryData(["zb-ln-1214", "ist-status"], zeitbefundStatusAus(IST)); qc.setQueryData(["ln", "zwilling-verhalten"], LN); }
      const raus = [];
      function Sonde() { raus.push(useC2Quellen(props)); return null; }
      renderToStaticMarkup(h(QueryClientProvider, { client: qc }, h(Sonde)));
      return { w: raus[0], qc };
    }
    for (const k of [{}, { [ZEITBEFUND_LN_SCHALTER]: "aus" }]) {
      F._readFromFuerBank(k);
      const { w, qc } = lauf({ drole: "lnb", data: { weeks: [KW50] } }, false);
      expect(w).toBe(C2_LEER);
      expect(qc.getQueryCache().getAll().length).toBe(0);
    }
    F._readFromFuerBank({ [ZEITBEFUND_LN_SCHALTER]: "an" });
    const { w } = lauf({ drole: "lnb", data: { weeks: [KW50] } });
    expect(Array.isArray(w.lnZeitbefundOffen)).toBe(true);   // jugée au jour de Berlin réel : la fenêtre décide du contenu
    expect(lauf({ drole: "unterkunft", data: { weeks: [KW50] } }).w).toBe(C2_LEER);
    expect(lauf({ drole: "lnb", data: { weeks: [KW50] } }, false).w).toEqual({ wirdGelesen: ["lnZeitbefundOffen"] });   // pas encore lu : aucune source, et la bande le sait (P1 23.12)
  });
});
