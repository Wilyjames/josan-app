// ============================================================
//  L-REFUS-7 · A#5/X5 (12.11.2026) — la note de Kasten (« Hinweis ») était
//  rangée sous `${wi}_${bi}`, `wi` = RANG de la semaine dans la liste. Une
//  semaine ajoutée ou copiée devant décale les rangs : la note passait sur la
//  semaine voisine (WhatsApp, ICS). Clé stable : `${week.tag}|${bi}`.
//   S1  ICS : la note sous clé stable reste sur sa semaine après insertion
//       (addWeek) et copie (copyWeek) d'une semaine devant ;
//   S2  WhatsApp (planNachricht) : idem ;
//   S3  données stockées : l'ancienne clé `wi_bi` se lit encore ; la clé
//       stable gagne quand les deux existent ; hinweiseStabilisieren ajoute la
//       clé stable SANS effacer l'ancienne ;
//   S4  Kaskade (duplication de Kasten) : la clé stable suit son Kasten, avec
//       ou sans rang de semaine ;
//   S5  suppression de semaine (kw41Loeschplan) : la clé stable part avec sa
//       semaine, celle d'une autre semaine reste.
// ============================================================
import { describe, it, expect } from "vitest";
import { demoData } from "../../lib/demoData.js";
import * as W from "../../lib/woche.js";
import { planNachricht } from "../../lib/planNachricht.js";
import { nachDuplikationReindexieren } from "../../lib/baustelleCascade.js";
import { kw41Loeschplan } from "../../lib/dispo/kw41Loeschplan.js";

const NOTE = "Schluessel-Note-7";
const tief = (x) => JSON.parse(JSON.stringify(x));
function bancMonde() {
  const d = demoData();
  // une Schicht « voll » (le texte du Hinweis n'est dit qu'à elle)
  for (const e of W.allEinsaetze(d)) {
    const ics = W.buildICS(e.name, d, { [`${e.wi}_${e.block}`]: NOTE });
    if (ics.includes(NOTE)) return { d, e };
  }
  throw new Error("aucune Schicht pleine dans le monde du banc");
}
const vorne = (d, neu) => { const d2 = tief(d); d2.weeks = [neu, ...d2.weeks]; return d2; };
const leereWoche = (d) => ({ ...tief(d.weeks[0]), tag: "01.01-07.01.24", monday: "01.01.24", blocks: [] });
const kopie = (d, wi) => ({ ...tief(d.weeks[wi]), tag: "08.01-14.01.24", monday: "08.01.24" });

describe("S1 · ICS : la note reste sur sa semaine", () => {
  it("témoin : sans geste, la note sous clé stable est dans le calendrier", () => {
    const { d, e } = bancMonde();
    const h = { [W.hinweisSchluessel(d.weeks[e.wi].tag, e.block)]: NOTE };
    expect(W.buildICS(e.name, d, h)).toContain(`HINWEIS: ${NOTE}`);
  });
  it("après addWeek (semaine vide insérée devant) : la note reste", () => {
    const { d, e } = bancMonde();
    const h = { [W.hinweisSchluessel(d.weeks[e.wi].tag, e.block)]: NOTE };
    expect(W.buildICS(e.name, vorne(d, leereWoche(d)), h)).toContain(`HINWEIS: ${NOTE}`);
  });
  it("après copyWeek (copie insérée devant) : la note n'apparaît qu'UNE fois, sur sa semaine", () => {
    const { d, e } = bancMonde();
    const h = { [W.hinweisSchluessel(d.weeks[e.wi].tag, e.block)]: NOTE };
    const ics = W.buildICS(e.name, vorne(d, kopie(d, e.wi)), h);
    expect(ics.split(`HINWEIS: ${NOTE}`).length - 1).toBe(1);
  });
});

describe("S2 · WhatsApp : la note reste sur sa semaine", () => {
  it("la semaine passe du rang wi au rang wi+1 : planNachricht lit encore la note", () => {
    const { d, e } = bancMonde();
    const h = { [W.hinweisSchluessel(d.weeks[e.wi].tag, e.block)]: NOTE };
    const week = d.weeks[e.wi];
    const msg = planNachricht(e.name, week, W.weekEinsaetze(week), e.wi + 1, h, d.stammdaten);
    expect(msg).toContain(NOTE);
  });
  it("la note d'une AUTRE semaine au même rang ne s'affiche pas", () => {
    const { d, e } = bancMonde();
    const week = d.weeks[e.wi];
    const h = { [`${e.wi}_${e.block}`]: "ALT-RANG", [W.hinweisSchluessel(week.tag, e.block)]: "" };
    const msg = planNachricht(e.name, week, W.weekEinsaetze(week), e.wi, h, d.stammdaten);
    expect(msg).not.toContain("ALT-RANG");
  });
});

describe("S3 · données stockées : les anciennes clés se lisent, rien n'est effacé", () => {
  it("ancienne clé seule : lue (ICS et WhatsApp)", () => {
    const { d, e } = bancMonde();
    const h = { [`${e.wi}_${e.block}`]: NOTE };
    expect(W.buildICS(e.name, d, h)).toContain(`HINWEIS: ${NOTE}`);
    const week = d.weeks[e.wi];
    expect(planNachricht(e.name, week, W.weekEinsaetze(week), e.wi, h, d.stammdaten)).toContain(NOTE);
  });
  it("hinweisFuer : stable d'abord, puis l'ancienne", () => {
    expect(W.hinweisFuer({ "0_2": "alt" }, { tag: "05.10-11.10.26", wi: 0, bi: 2 })).toBe("alt");
    expect(W.hinweisFuer({ "0_2": "alt", "05.10-11.10.26|2": "neu" }, { tag: "05.10-11.10.26", wi: 0, bi: 2 })).toBe("neu");
    expect(W.hinweisFuer({}, { tag: "05.10-11.10.26", wi: 0, bi: 2 })).toBe("");
  });
  it("hinweiseStabilisieren : ajoute la clé stable, garde l'ancienne, n'écrase pas", () => {
    const weeks = [{ tag: "05.10-11.10.26" }, { tag: "12.10-18.10.26" }];
    const h = { "0_1": "a", "1_0": "b", "12.10-18.10.26|0": "deja", autre: "x" };
    const s = W.hinweiseStabilisieren(h, weeks);
    expect(s).toEqual({ ...h, "05.10-11.10.26|1": "a" });
    expect(h).toEqual({ "0_1": "a", "1_0": "b", "12.10-18.10.26|0": "deja", autre: "x" });
  });
  it("stabilisé PUIS semaine insérée devant : la note reste sur sa semaine", () => {
    const { d, e } = bancMonde();
    const h = W.hinweiseStabilisieren({ [`${e.wi}_${e.block}`]: NOTE }, d.weeks);
    expect(W.buildICS(e.name, vorne(d, leereWoche(d)), h)).toContain(`HINWEIS: ${NOTE}`);
  });
});

describe("S4 · Kaskade : la clé stable suit son Kasten dupliqué", () => {
  const T = "05.10-11.10.26";
  it("avec le rang de semaine", () => {
    const r = nachDuplikationReindexieren({ weekTag: T, wi: 0, speicher: { "state:hinweise": { [`${T}|2`]: "n", "0_0": "a", "12.10-18.10.26|2": "z" } } }, 1);
    expect(r["state:hinweise"]).toEqual({ [`${T}|3`]: "n", "0_0": "a", "12.10-18.10.26|2": "z" });
  });
  it("sans le rang de semaine", () => {
    const r = nachDuplikationReindexieren({ weekTag: T, speicher: { "state:hinweise": { [`${T}|2`]: "n", [`${T}|0`]: "m" } } }, 1);
    expect(r["state:hinweise"]).toEqual({ [`${T}|3`]: "n", [`${T}|0`]: "m" });
  });
});

describe("S5 · suppression de semaine : la clé stable part avec sa semaine", () => {
  it("kw41Loeschplan retire `tag|bi` de la semaine, garde celle d'une autre", () => {
    const T = "05.10-11.10.26";
    const plan = kw41Loeschplan({ tag: T, werte: { "plan:index": [T, "12.10-18.10.26"], "state:hinweise": { "0_1": "a", [`${T}|1`]: "b", "12.10-18.10.26|1": "c", "1_1": "d" } } });
    const f = plan.familien.find((x) => x.key === "state:hinweise");
    expect(f.entfernt).toBe(2);
    expect(f.neu).toEqual({ "12.10-18.10.26|1": "c", "1_1": "d" });
  });
});
