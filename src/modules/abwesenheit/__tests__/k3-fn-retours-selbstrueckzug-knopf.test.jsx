// ============================================================
//  06.11.2026 · K3/fn-retours (2/2) — « ANTRAG ZURÜCKZIEHEN » : l'écran du
//  Mitarbeiter pour `abwesenheitTor.zurueckziehen`.
//   ① ATTEIGNABLE : MaAntraege (App.jsx, UNE ligne) monte le bouton.
//   ② INTERRUPTEUR `abwesenheit:selbstrueckzug` éteint : pas de bouton ; allumé : il PEINT.
//   ③ pas de bouton en vue empruntée, ni sur une demande déjà tranchée.
//   ④ DEUX ÉTAPES : refus/pas de motif = rien écrit ; « Ja, zurücknehmen » + motif = écrit, tracé.
//   ⑤ LE SERVEUR JUGE : la ligne d'un autre -> refus nommé ; déjà tranchée entre-temps -> nommé.
//   ⑥ MOIS CLOS : la PORTE refuse, texte nommé, rien écrit (et l'écran l'affiche).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { abwesenheitTor, zeilenSchreiber, ABWESENHEIT_KEY } from "../repository.js";

const H = vi.hoisted(() => ({ an: false, antworten: [], gefragt: [], toasts: [] }));
vi.mock("react", async (orig) => ({ ...(await orig()), useState: (v) => [v, () => {}] }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (d) => H.an && d === "abwesenheit:selbstrueckzug" }));
vi.mock("../../../lib/frage.js", () => ({ frage: async (o) => { H.gefragt.push(o); return H.antworten.shift(); } }));

import MaAntragZurueckziehen from "../components/MaAntragZurueckziehen.jsx";

const ICH = "Adem Kılıç";
const antrag = (extra = {}) => ({ id: "s-1", typ: "urlaub", name: ICH, status: "eingereicht",
  von: "2026-11-09", bis: "2026-11-13", ...extra });
const baum = (props = {}) => MaAntragZurueckziehen({ antrag: antrag(), name: ICH,
  toast: (t, a) => H.toasts.push([t, a]), nurLesen: false, ...props });
const magazin = () => sGet(ABWESENHEIT_KEY, []);
const klick = (props) => baum(props).props.onClick();

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  queryClient.clear(); setActiveLang("de");
  H.an = true; H.antworten = []; H.gefragt = []; H.toasts = [];
});
const mit = async (a = antrag()) => { await sSet(ABWESENHEIT_KEY, [a]); };

describe("① atteignable", () => {
  it("App.jsx monte le bouton en UNE ligne de MaAntraege, sans appeler la porte", () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect((app.match(/<AbwesenheitWaechter\.Zurueckziehen /g) || [])).toHaveLength(1);
    expect(readFileSync("src/modules/abwesenheit/components/AbwesenheitWaechter.jsx", "utf8"))
      .toContain("AbwesenheitWaechter.Zurueckziehen = MaAntragZurueckziehen");
  });
});

describe("② l'interrupteur `abwesenheit:selbstrueckzug` (défaut éteint)", () => {
  it("éteint : pas de bouton", () => { H.an = false; expect(baum()).toBeNull(); });
  it("allumé : il PEINT, avec son ancre", () => {
    const el = baum();
    expect(el).not.toBeNull();
    expect(el.props["data-anker"]).toBe("ma-antrag-zurueckziehen");
  });
});

describe("③ où le bouton n'existe pas", () => {
  it("vue empruntée, demande tranchée : rien", () => {
    expect(baum({ nurLesen: true })).toBeNull();
    for (const s of ["genehmigt", "abgelehnt", "storniert"]) expect(baum({ antrag: antrag({ status: s }) })).toBeNull();
  });
});

describe("④ deux étapes", () => {
  it("question refusée / oui sans motif : rien écrit", async () => {
    await mit(); const vor = await magazin();
    H.antworten = [false]; await klick();
    H.antworten = [true, { ok: true, text: " " }]; await klick();
    expect(await magazin()).toEqual(vor);
  });
  it("« Ja, zurücknehmen » + motif : storniert, motif et Verlauf", async () => {
    await mit();
    H.antworten = [true, { ok: true, text: "Plan geändert" }];
    await klick();
    expect(H.gefragt[1].okLabel).toBe("Ja, zurücknehmen");
    expect(H.gefragt[1].eingabe.pflicht).toBe(true);
    const [l] = await magazin();
    expect(l.status).toBe("storniert"); expect(l.zurueckGrund).toBe("Plan geändert");
    expect((await verlaufListe()).filter((e) => e.aktion === "antrag_zurueckgezogen")).toHaveLength(1);
    expect(H.toasts[0][1]).toBeUndefined();
  });
});

describe("⑤ le serveur juge aussi — refus nommés", () => {
  it("la demande d'un autre : refus nommé, rien écrit", async () => {
    await mit(antrag({ name: "Eva Fremd" })); const vor = await magazin();
    H.antworten = [true, { ok: true, text: "Grund" }];
    await klick({ antrag: antrag({ name: "Eva Fremd" }) });
    expect(await magazin()).toEqual(vor);
    expect(H.toasts[0]).toEqual(["Dieser Antrag gehört nicht dir", "err"]);
  });
  it("tranchée entre-temps : refus nommé", async () => {
    await mit(antrag({ status: "genehmigt" })); const vor = await magazin();
    H.antworten = [true, { ok: true, text: "Grund" }];
    await klick();
    expect(await magazin()).toEqual(vor);
    expect(H.toasts[0]).toEqual(["Über diesen Antrag ist schon entschieden", "err"]);
  });
});

describe("⑥ mois clos — la PORTE refuse, nommé", () => {
  const zu = () => sSet(ABSCHLUSS_KEY, { "2026-11": { monat: "2026-11", status: "geschlossen", geschlossenAm: "2026-12-01T00:00:00.000Z" } });
  it("la porte : { ok:false, monatZu } et rien écrit — même pour une période à cheval", async () => {
    await zu();
    for (const [von, bis] of [["2026-11-09", "2026-11-13"], ["2026-10-28", "2026-11-02"]]) {
      await mit(antrag({ von, bis })); const vor = await magazin();
      const r = await abwesenheitTor.zurueckziehen({ id: "s-1", wer: ICH, grund: "x", schalter: true,
        schreibe: async (l) => { await sSet(ABWESENHEIT_KEY, l); return true; } });
      expect(r.ok).toBe(false);
      expect(r.monatZu).toContain("2026-11"); expect(r.monatZu).toContain("geschlossen");
      expect(await magazin()).toEqual(vor);
    }
  });
  it("un mois ouvert : la porte écrit toujours", async () => {
    await mit();
    const r = await abwesenheitTor.zurueckziehen({ id: "s-1", wer: ICH, grund: "x", schalter: true,
      schreibe: async (l) => { await sSet(ABWESENHEIT_KEY, l); return true; } });
    expect(r.ok).toBe(true);
  });
  it("l'écran affiche le refus de la porte, sans écran blanc", async () => {
    await zu(); await mit(); const vor = await magazin();
    H.antworten = [true, { ok: true, text: "Grund" }];
    await expect(klick()).resolves.toBeUndefined();
    expect(await magazin()).toEqual(vor);
    expect(H.toasts[0][1]).toBe("err");
    expect(H.toasts[0][0]).toContain("geschlossen");
  });
});

// ============================================================
//  TOUR 3 — M3 (plage > 24 mois), (a) perte d'écriture, (c) Verlauf sans « krank ».
// ============================================================

const direkt = (extra = {}) => ({ id: "s-1", wer: ICH, grund: "x", schalter: true,
  schreibe: async (l) => { await sSet(ABWESENHEIT_KEY, l); return true; }, ...extra });

describe("M3 · une plage de plus de 24 mois est refusée, nommée — jamais tronquée", () => {
  it("40 mois : refus nommé, rien écrit, même si le mois 25+ est clos", async () => {
    await sSet(ABSCHLUSS_KEY, { "2029-03": { monat: "2029-03", status: "geschlossen", geschlossenAm: "2029-04-01T00:00:00.000Z" } });
    await sSet(ABWESENHEIT_KEY, [antrag({ von: "2026-11-09", bis: "2029-12-31" })]);
    const vor = await magazin();
    const r = await abwesenheitTor.zurueckziehen(direkt());
    expect(r.ok).toBe(false);
    expect(r.monatZu).toMatch(/24/);
    expect(r.monatZu).toContain("2026-11");
    expect(await magazin()).toEqual(vor);
  });
  it("exactement 24 mois : encore contrôlée (et écrite si tout est ouvert)", async () => {
    await sSet(ABWESENHEIT_KEY, [antrag({ von: "2026-11-09", bis: "2028-10-31" })]);
    expect((await abwesenheitTor.zurueckziehen(direkt())).ok).toBe(true);
  });
});

describe("(a) l'écrivain ne perd rien : une ligne, sur l'état frais", () => {
  it("une ligne arrivée entre la lecture de la porte et l'écriture survit", async () => {
    await sSet(ABWESENHEIT_KEY, [antrag(), antrag({ id: "s-2", von: "2026-12-01", bis: "2026-12-02" })]);
    const gelesen = await magazin();                       // ce que la porte a lu
    const neu = gelesen.map((x) => (x.id === "s-1" ? { ...x, status: "storniert" } : x));
    await sSet(ABWESENHEIT_KEY, [...gelesen, antrag({ id: "s-3", von: "2027-01-04", bis: "2027-01-05" })]);   // écrivain concurrent
    expect(await zeilenSchreiber("s-1")(neu)).toBe(true);
    const l = await magazin();
    expect(l.map((x) => x.id).sort()).toEqual(["s-1", "s-2", "s-3"]);
    expect(l.find((x) => x.id === "s-1").status).toBe("storniert");
  });
  it("deux reprises en parallèle (deux lignes) : les deux tiennent", async () => {
    await sSet(ABWESENHEIT_KEY, [antrag(), antrag({ id: "s-2", von: "2026-12-01", bis: "2026-12-02" })]);
    const w = (id) => abwesenheitTor.zurueckziehen(direkt({ id, schreibe: zeilenSchreiber(id) }));
    const [a, b] = await Promise.all([w("s-1"), w("s-2")]);
    expect([a.ok, b.ok]).toEqual([true, true]);
    expect((await magazin()).map((x) => x.status)).toEqual(["storniert", "storniert"]);
  });
  it("la ligne a disparu entre-temps : pas d'écriture, ok faux", async () => {
    await sSet(ABWESENHEIT_KEY, []);
    expect(await zeilenSchreiber("s-1")([antrag({ status: "storniert" })])).toBe(false);
    expect(await magazin()).toEqual([]);
  });
});

describe("(M1, relecture K3-t3) une décision Dispo simultanée n'est jamais écrasée", () => {
  // Sonde R5 : la porte a lu « eingereicht » ; ENTRE sa lecture et l'écriture,
  // Dispo tranche LA MÊME demande. L'écrivain doit refuser : la décision reste.
  const dispoEntscheidet = (status, extra = {}) => async (liste, info) => {
    const l = await magazin();
    await sSet(ABWESENHEIT_KEY, l.map((x) => (x.id === "s-1" ? { ...x, status, entschiedenVon: "Dispo Muster", ...extra } : x)));
    return zeilenSchreiber("s-1")(liste, info);
  };
  it("Dispo pose « genehmigt » pendant la reprise : rien d'écrasé, refus « entschieden », aucune trace", async () => {
    await mit();
    const r = await abwesenheitTor.zurueckziehen(direkt({ schreibe: dispoEntscheidet("genehmigt") }));
    expect(r.ok).toBe(false);
    expect(r.entschieden).toBe(true);
    const z = (await magazin()).find((x) => x.id === "s-1");
    expect(z.status).toBe("genehmigt");
    expect(z.entschiedenVon).toBe("Dispo Muster");
    expect(z.zurueckgezogenVon).toBeUndefined();
    expect((await verlaufListe()).filter((e) => e.aktion === "antrag_zurueckgezogen")).toHaveLength(0);
  });
  it("Dispo pose une Rückfrage (encore ouverte, mais AUTRE que ce que la porte a lu) : refus, la Rückfrage reste", async () => {
    await mit();
    const r = await abwesenheitTor.zurueckziehen(direkt({ schreibe: dispoEntscheidet("rueckfrage") }));
    expect(r.ok).toBe(false);
    expect((await magazin()).find((x) => x.id === "s-1").status).toBe("rueckfrage");
  });
  it("l'écrivain seul, sans ce que la porte a lu : une ligne déjà tranchée n'est jamais remplacée", async () => {
    await mit(antrag({ status: "abgelehnt" }));
    expect(await zeilenSchreiber("s-1")([antrag({ status: "storniert" })])).toBe(false);
    expect((await magazin())[0].status).toBe("abgelehnt");
  });
  it("sans concurrence, la reprise passe toujours", async () => {
    await mit();
    expect((await abwesenheitTor.zurueckziehen(direkt({ schreibe: zeilenSchreiber("s-1") }))).ok).toBe(true);
    expect((await magazin())[0].status).toBe("storniert");
  });
});

describe("(c) le Verlauf dit « Abwesenheit », jamais « krank »", () => {
  it("une Krankmeldung reprise : aucune trace de `krank` dans la ligne de Verlauf", async () => {
    await sSet(ABWESENHEIT_KEY, [antrag({ typ: "krank" })]);
    expect((await abwesenheitTor.zurueckziehen(direkt())).ok).toBe(true);
    const v = (await verlaufListe()).filter((e) => e.aktion === "antrag_zurueckgezogen");
    expect(v).toHaveLength(1);
    expect(JSON.stringify(v[0])).not.toMatch(/krank/i);
    expect(v[0].ref.typ).toBe("Abwesenheit");
  });
  it("un Urlaub repris : « Abwesenheit » aussi (un seul libellé)", async () => {
    await sSet(ABWESENHEIT_KEY, [antrag()]);
    await abwesenheitTor.zurueckziehen(direkt());
    const v = (await verlaufListe()).filter((e) => e.aktion === "antrag_zurueckgezogen");
    expect(v[0].ref.typ).toBe("Abwesenheit");
  });
});
