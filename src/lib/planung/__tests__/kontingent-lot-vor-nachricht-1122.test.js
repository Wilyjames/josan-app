// ============================================================
//  HOTFIX 22.11.2026 (4) · PLANUNG NACH VERTRAG × BESTÄTIGUNGEN / COMPTES DES MITARBEITER.
//  Ordre du propriétaire (22.11) : « Cette fonction (Planung nach Vertrag) créait des problèmes au
//  niveau des Bestätigungen et de l'interaction avec les comptes des travailleurs. Corrige. »
//
//  CONSTAT. Les gestes en lot du plan (Tag duplizieren, Übertragen, Team vom Vortag) écrivent par
//  `mut` puis préviennent TOUT DE SUITE chaque personne posée (« bitte bestätigen », cloche dans son
//  compte). Le blocage de Planung nach Vertrag, lui, n'était jugé qu'à l'enregistrement
//  (`kontingentSchreibTor`, 400 ms plus tard) : refusé, rien n'est au serveur — mais le Mitarbeiter
//  a déjà reçu la demande de confirmer une Schicht qui n'existe pas.
//  CORRECTIF (clé planung:vertrag_kontingent_monat_1122) : `kontingentLotSperre` juge le lot AVANT
//  l'écriture et AVANT toute notification ; refusé = rien n'est écrit, personne n'est prévenu.
//  Et un compte Mitarbeiter n'est jamais arrêté par la porte (il ne planifie personne).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock } from "../../woche.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { tagDuplizieren } from "../../tagDuplizieren.js";
import { kontingentWochenMerken, kontingentFreigabeVormerken, _kontingentFreigabenLeeren, _kontingentRegelungLokalLeeren,
  KONTINGENT_SCHALTER, KONTINGENT_SPERRE_SCHALTER, KONTINGENT_DURCHGEHEND_SCHALTER, KONTINGENT_MONAT_SCHALTER } from "../vertragsKontingent.js";
import { kontingentLotSperre, kontingentSchreibTor, kontingentDurchgehendMerken, _durchgehendFuerBank } from "../kontingentDurchgehend.js";

const MINI = "Monat Testperson";
const SD = { mitarbeiter: [{ id: "ma-m-1", name: MINI, vertrag: "geringfuegig_40" }] };
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function kasten() {
  const b = emptyBlock();
  b.titles[0] = "Musterstadt"; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:30", kunde: "Musterbahn" };
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 0 ? { ...leer(), funktion: "100 SI", gemeldet: MINI, maId: "ma-m-1" } : leer())) }];
  return b;
}
const voll = (tage) => { let b = kasten(); for (const d of tage) b = tagDuplizieren(b, 0, d).block; return b; };
const woche = (tag, t, b) => ({ tag, monday: new Date(2026, 10, t).toISOString(), blocks: [b] });
const BASIS = { [KONTINGENT_SCHALTER]: "an", [KONTINGENT_SPERRE_SCHALTER]: "an", [KONTINGENT_DURCHGEHEND_SCHALTER]: "an" };
const AN = { ...BASIS, [KONTINGENT_MONAT_SCHALTER]: "an" };
let karte = {};
const lage = (k, weeks, dispo = true) => { karte = k; kontingentDurchgehendMerken({ sd: SD, weeks, dispo }); kontingentWochenMerken(weeks); };
beforeEach(() => { karte = {}; schalterLeserSetzen(() => karte); _kontingentFreigabenLeeren(); _kontingentRegelungLokalLeeren(); _durchgehendFuerBank({ lesen: async () => [], sd: SD }); });
afterEach(() => { schalterLeserSetzen(null); kontingentWochenMerken(null); _kontingentFreigabenLeeren(); kontingentDurchgehendMerken({ sd: null, weeks: null, dispo: true }); });

/** KW45 et KW46 : 16 h chacune. KW47 : lundi 8 h ; le lot pose mardi + mercredi (→ 24 h, mois 56 h sur 40). */
const welt = () => { const w = woche("KW47", 16, kasten()); return { w, andere: [woche("KW45", 2, voll([1])), woche("KW46", 9, voll([1]))], lot: () => voll([1, 2]) }; };

describe("le lot est jugé AVANT l'écriture", () => {
  it("au-delà du mois : le motif, avec les chiffres et l'endroit où débloquer", () => {
    const { w, andere, lot } = welt(); lage(AN, [...andere, w]);
    const r = kontingentLotSperre({ week: w, bi: 0, block: lot, sd: SD });
    expect(r).toContain(`${MINI}: Woche 24,0 h · Monat 11.2026: 56,0 h / 40,0 h Vertrag (+40 %)`);
    expect(r).toContain("Einplanung gesperrt"); expect(r).toContain("Planung nach Vertrag");
  });
  it("dans le contrat : rien ; avec la Freigabe de la semaine : rien ; blocage éteint : rien", () => {
    const { w, lot } = welt(); lage(AN, [w]);                                   // mois : 24 h sur 40
    expect(kontingentLotSperre({ week: w, bi: 0, block: lot, sd: SD })).toBe("");
    const x = welt(); lage(AN, [...x.andere, x.w]);
    kontingentFreigabeVormerken({ maRef: "ma-m-1", woche: "KW47", name: MINI, von: "Eva Einsatz" });
    expect(kontingentLotSperre({ week: x.w, bi: 0, block: x.lot, sd: SD })).toBe("");
    _kontingentFreigabenLeeren();
    const ohneSperre = { ...AN }; delete ohneSperre[KONTINGENT_SPERRE_SCHALTER]; lage(ohneSperre, [...x.andere, x.w]);
    expect(kontingentLotSperre({ week: x.w, bi: 0, block: x.lot, sd: SD })).toBe("");
  });
  it("il dit la même chose que la porte d'écriture (jamais l'un sans l'autre)", async () => {
    const { w, andere, lot } = welt(); lage(AN, [...andere, w]);
    const neu = { ...w, blocks: [lot()] };
    expect(await kontingentSchreibTor({ tag: w.tag, alt: w, neu, sd: SD, lesen: async () => [] })).toBe(kontingentLotSperre({ week: w, bi: 0, block: lot, sd: SD }));
  });
  it("clé du mois ÉTEINTE : rien n'est calculé (le bloc n'est même pas construit) — l'app d'hier", () => {
    const { w, andere } = welt(); lage(BASIS, [...andere, w]);
    expect(kontingentLotSperre({ week: w, bi: 0, block: () => { throw new Error("ne doit pas être construit"); }, sd: SD })).toBe("");
  });
  it("un bloc qui ne se construit pas, une semaine absente : rien (jamais un blocage inventé)", () => {
    const { w, andere } = welt(); lage(AN, [...andere, w]);
    expect(kontingentLotSperre({ week: w, bi: 0, block: () => { throw new Error("kaputt"); }, sd: SD })).toBe("");
    expect(kontingentLotSperre({ week: null, bi: 0, block: () => kasten(), sd: SD })).toBe("");
  });
});

describe("un compte Mitarbeiter n'est jamais arrêté par la porte d'écriture", () => {
  it("clé allumée : la même écriture, refusée à la Disposition, passe dans un compte Mitarbeiter", async () => {
    const { w, andere, lot } = welt(); const neu = { ...w, blocks: [lot()] };
    lage(AN, [...andere, w], true);
    expect(await kontingentSchreibTor({ tag: w.tag, alt: w, neu, lesen: async () => [] })).toContain("Einplanung gesperrt");
    lage(AN, [...andere, w], false);
    expect(await kontingentSchreibTor({ tag: w.tag, alt: w, neu, lesen: async () => [] })).toBeNull();
    expect(await kontingentSchreibTor({ tag: w.tag, alt: null, neu, lesen: async () => [] })).toBeNull();   // sans base de fusion non plus
  });
  it("clé éteinte : comme hier (le compte Mitarbeiter est jugé comme les autres)", async () => {
    const { w, andere, lot } = welt(); const neu = { ...w, blocks: [lot()] };
    lage(BASIS, [...andere, w], false);
    expect(await kontingentSchreibTor({ tag: w.tag, alt: w, neu, lesen: async () => [] })).toContain("Einplanung gesperrt");
  });
});

describe("le câblage (App.jsx) : les trois gestes en lot demandent AVANT d'écrire", () => {
  const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
  it("Tag duplizieren, Übertragen, Team vom Vortag", () => {
    expect(APP.split("kontingentLotSperre({week,bi,sd:data.stammdaten,tt,block:")).toHaveLength(4);
    expect(APP.split("\n")).toHaveLength(22521);   // 22520 lignes : on remplace, on n'insère pas
  });
});

// ------------------------------------------------------------
//  22.11 (5) · L'ÉCRAN NE S'ÉCARTE PLUS DU SERVEUR.
//  Constat : refusée par la porte d'écriture, la semaine restait MODIFIÉE à l'écran. Chaque geste
//  suivant renvoyait la semaine entière, toujours refusée : plus rien ne s'enregistrait, et tout
//  disparaissait au rechargement (« des Schichten ont disparu de la planification »).
//  `kontingentWocheSperre` juge la semaine d'AVANT contre celle d'APRÈS dans `updateWeek` (toute
//  écriture de l'écran du plan) et dans « Woche kopieren » : refusé = l'écran ne change pas.
// ------------------------------------------------------------
import { kontingentWocheSperre } from "../kontingentDurchgehend.js";

describe("22.11 (5) · l'écran ne change pas quand la porte refuserait", () => {
  it("même motif que la porte ; rien quand rien ne monte ; rien dans un compte Mitarbeiter ; rien clé éteinte", async () => {
    const { w, andere, lot } = welt(); const neu = { ...w, blocks: [lot()] };
    lage(AN, [...andere, w]);
    const r = kontingentWocheSperre({ alt: w, neu, sd: SD });
    expect(r).toBe(await kontingentSchreibTor({ tag: w.tag, alt: w, neu, sd: SD, lesen: async () => [] }));
    expect(r).toContain("Einplanung gesperrt");
    expect(kontingentWocheSperre({ alt: neu, neu, sd: SD })).toBe("");                 // déjà au-delà, rien ne monte : jamais bloqué
    expect(kontingentWocheSperre({ alt: neu, neu: w, sd: SD })).toBe("");              // un retrait
    lage(AN, [...andere, w], false);
    expect(kontingentWocheSperre({ alt: w, neu, sd: SD })).toBe("");
    lage(BASIS, [...andere, w]);
    expect(kontingentWocheSperre({ alt: w, neu, sd: SD })).toBe("");
  });
  it("Woche kopieren (aucune semaine d'avant) : la copie qui dépasse le mois est refusée avant d'apparaître", () => {
    const { w, andere } = welt(); lage(AN, [...andere, w]);                              // mois : 16 + 16 + 8 = 40 h
    const kopie = { tag: "KW48", monday: new Date(2026, 10, 23).toISOString(), blocks: [voll([1])] };   // + 16 h = 56 h
    expect(kontingentWocheSperre({ alt: null, neu: kopie, sd: SD })).toContain("Monat 11.2026: 56,0 h / 40,0 h Vertrag");
  });
  it("TÉMOIN : le jugement n'efface ni ne modifie aucune Schicht — ni la semaine d'avant, ni celle d'après, ni les Stammdaten", () => {
    const { w, andere, lot } = welt(); const neu = { ...w, blocks: [lot()] }; lage(AN, [...andere, w]);
    const vorher = JSON.stringify([w, neu, andere, SD]);
    expect(kontingentWocheSperre({ alt: w, neu, sd: SD })).not.toBe("");
    expect(kontingentLotSperre({ week: w, bi: 0, block: lot, sd: SD })).not.toBe("");
    expect(JSON.stringify([w, neu, andere, SD])).toBe(vorher);
  });
  it("TÉMOIN : refusé, l'écran rend la semaine d'AVANT telle quelle (la ligne d'updateWeek : `return d`) — rien d'enregistré n'est retiré", () => {
    const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    const zeile = APP.split("\n").find((l) => l.includes("kontingentWocheSperre({alt:weeks[ix],neu:w"));
    expect(zeile.indexOf("if(ks){toast(ks,\"err\");return d;}")).toBeLessThan(zeile.indexOf("weeks[ix]=w;saveWeekDebounced(w);"));   // le refus sort AVANT toute affectation et tout envoi
    expect(APP).toContain("if(!r2.refus&&!(()=>{const ks=kontingentWocheSperre({alt:w2,neu:{...w2,blocks:neu?");   // dimanche → lundi de la semaine suivante
  });
  it("le câblage : updateWeek et copyWeek demandent avant de changer l'écran", () => {
    const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).toContain("const ks=kontingentWocheSperre({alt:weeks[ix],neu:w,sd:d.stammdaten,tt});if(ks){toast(ks,\"err\");return d;}");
    expect(APP).toContain("const ks=kontingentWocheSperre({alt:null,neu:w,sd:d.stammdaten,tt});if(ks){toast(ks,\"err\");return d;}");
  });
});
