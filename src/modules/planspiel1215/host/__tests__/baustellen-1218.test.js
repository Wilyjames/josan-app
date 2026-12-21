// ============================================================
//  PLANSPIEL 1215 · BAUSTELLEN 1218 — banc de l'hôte (host/baustellenQuelle.js, appDaten.jsx ; clé planspiel:baustellen_1218).
//  ① les semaines lues par le Leitstand, mesurées par SA fonction (wocheMessenVoll) : le nom de la personne seulement pour un
//    compte du BUREAU (règle du Chef, 18.12. 19:23), rien d'autre d'elle (ni fonction, ni identifiant), jamais la paie ;
//    les 15 profils du Planspiel = BUERO_PROFILE (zwillingRegler/stand.js) ; ② projets lus ou non ; ③ le carnet des Stammdaten : la porte app:stammdaten, seulement des noms (aucun autre champ,
//    aucune adresse), null si la lecture tombe ; ④ appDatenLaden clé AUS : rien lu, aucun champ (la forme d'hier, à l'octet) ;
//    clé AN : app.baustellen, une lecture du carnet, gardée lors d'une relecture ciblée (E2). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));

const STAMM = {
  baustellenAdr: { "Baustelle Nord (erfunden)": "Musterweg 1, 12345 Musterstadt (erfunden)" },
  baustellenAdrFelder: { "Baustelle Ost (erfunden)": { strasse: "Probegasse 3 (erfunden)", plz: "54321", ort: "Probeort (erfunden)" } },
  lohnsaetze: { 150: 99.99 }, personal: [{ name: "Person C (erfunden)", iban: "DE00 1111 (erfunden)" }],
};
const gelesen = [];
vi.mock("../../../../lib/storage.js", async (orig) => {
  const o = await orig();
  return { ...o, sGet: async (k, fb, ...rest) => { gelesen.push(k); if (k === "app:stammdaten") return JSON.parse(JSON.stringify(STAMM)); return o.sGet(k, fb, ...rest); } };
});

const { baustellenWochen, baustellenNamenLesen, baustellenQuellen, montagVon, lesezeit, STAMMDATEN_SCHLUESSEL } = await import("../baustellenQuelle.js");

const tag = (sid, uhrzeit = "06:00-14:00") => ({ uhrzeit, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid });
// une semaine du plan : bloc 0 « Baustelle Nord » lundi et mardi (deux personnes), bloc 1 « Baustelle West » mercredi (une personne)
function woche(monday, kw) {
  const t0 = Array.from({ length: 7 }, (_, i) => tag(`${kw}-0-${i}`, i < 2 ? "06:00-14:00" : ""));
  const t1 = Array.from({ length: 7 }, (_, i) => tag(`${kw}-1-${i}`, i === 2 ? "07:00-15:00" : ""));
  const pers0 = ["Person A (erfunden)", "Person B (erfunden)"].map((n) => ({ perDay: { 0: { gemeldet: n, funktion: "150" }, 1: { gemeldet: n, funktion: "150" } } }));
  return { tag: `${kw}-erfunden`, monday, blocks: [
    { titles: ["Baustelle Nord (erfunden)", "Baustelle Nord (erfunden)", "", "", "", "", ""], days: t0, pers: pers0 },
    { titles: ["", "", "Baustelle West (erfunden)", "", "", "", ""], days: t1, pers: [{ perDay: { 2: { gemeldet: "Person A (erfunden)", funktion: "100" } } }] },
  ] };
}
const PROJEKT = { id: "p1", titel: "Projekt Nord (erfunden)", baustellen: ["Baustelle Nord (erfunden)", "Baustelle Süd (erfunden)"] };
const LEITSTAND = { weeks: [woche("2026-12-07", "KW50"), woche("2026-12-14", "KW51")], projekte: [PROJEKT, { id: "p2", titel: "Alt (erfunden)", archiviert: true, baustellen: ["Baustelle Alt (erfunden)"] }], lvMeldungen: [] };
afterEach(() => { gelesen.length = 0; });

describe("① les semaines : la mesure du Leitstand ; le nom de la personne pour le bureau seulement", () => {
  const r = baustellenWochen(LEITSTAND);
  it("chaque semaine lue → son lundi, sa KW et ses Schichten (jour, Baustelle, projet, Geplant, Bestätigt, Std.)", () => {
    expect(r.wochen.map((w) => [w.montag, w.kw])).toEqual([["2026-12-07", "KW 50"], ["2026-12-14", "KW 51"]]);
    const e = r.wochen[1].einsaetze;
    expect(e.length).toBe(5);
    expect(e.filter((x) => x.baustelle === "Baustelle Nord (erfunden)").every((x) => x.projekt === "Projekt Nord (erfunden)")).toBe(true);
    expect(e.find((x) => x.baustelle === "Baustelle West (erfunden)")).toMatchObject({ iso: "2026-12-16", projekt: null, geplant: true });
    for (const x of e) expect(Object.keys(x).sort()).toEqual(["baustelle", "bestaetigt", "geplant", "iso", "projekt", "stunden"]);
  });
  it("sans « namen » : aucun nom de personne, aucune fonction, aucun identifiant de Schicht ne sort", () => {
    const s = JSON.stringify(r);
    for (const v of ["Person A", "Person B", "\"150\"", "\"100\"", "sid", "KW51-0-", "funktion", "maId", "person"]) expect(s).not.toContain(v);
  });
  it("avec « namen » (compte du bureau) : le nom de la personne, et rien d'autre d'elle", () => {
    const n = baustellenWochen(LEITSTAND, { namen: true });
    const e = n.wochen[1].einsaetze;
    for (const x of e) expect(Object.keys(x).sort()).toEqual(["baustelle", "bestaetigt", "geplant", "iso", "person", "projekt", "stunden"]);
    expect(e.map((x) => x.person).sort()).toEqual(["Person A (erfunden)", "Person A (erfunden)", "Person A (erfunden)", "Person B (erfunden)", "Person B (erfunden)"]);
    const s = JSON.stringify(n);
    for (const v of ["\"150\"", "\"100\"", "sid", "KW51-0-", "funktion", "maId"]) expect(s).not.toContain(v);
    expect(JSON.stringify(baustellenWochen(LEITSTAND, { namen: "ja" }))).not.toContain("Person");   // seulement true
  });
  it("les 15 profils du Planspiel sont exactement les profils du bureau (BUERO_PROFILE) : les noms ne sortent pas plus loin", async () => {
    const { PLANSPIEL_PROFILE } = await import("../schalter.js");
    const { BUERO_PROFILE } = await import("../../../zwillingRegler/stand.js");
    expect([...PLANSPIEL_PROFILE].sort()).toEqual([...BUERO_PROFILE].sort());
    expect(PLANSPIEL_PROFILE).not.toContain("mitarbeiter");
  });
  it("Leitstand non lu → null ; une semaine sans lundi lisible est ignorée", () => {
    expect(baustellenWochen(null)).toBeNull();
    expect(baustellenWochen({ weeks: null })).toBeNull();
    expect(baustellenWochen({ weeks: [{ monday: "kein Datum", blocks: [] }] }).wochen).toEqual([]);
    expect(montagVon({ monday: "2026-12-14" })).toBe("2026-12-14");
  });
});

describe("② projets lus ou non", () => {
  it("lvMeldungen lu (même vide) ou projets présents → lus ; seuls les projets actifs donnent leurs Baustellen", () => {
    const r = baustellenWochen(LEITSTAND);
    expect(r.projekteGelesen).toBe(true);
    expect(r.projektBaustellen).toEqual([{ projekt: "Projekt Nord (erfunden)", baustellen: ["Baustelle Nord (erfunden)", "Baustelle Süd (erfunden)"] }]);
  });
  it("profil sans projets (projekte: [], lvMeldungen: null) → non lus : « Projekt: nicht gelesen », aucune liste", () => {
    const r = baustellenWochen({ ...LEITSTAND, projekte: [], lvMeldungen: null });
    expect(r.projekteGelesen).toBe(false);
    expect(r.projektBaustellen).toBeNull();
    expect(r.wochen[1].einsaetze.every((x) => x.projekt === null)).toBe(true);
  });
});

describe("③ le carnet des Stammdaten : la porte app:stammdaten, des noms seulement", () => {
  it("lit la clé app:stammdaten une fois et ne rend que les noms", async () => {
    const lesen = vi.fn(async () => JSON.parse(JSON.stringify(STAMM)));
    const n = await baustellenNamenLesen({ lesen });
    expect(lesen).toHaveBeenCalledTimes(1);
    expect(lesen.mock.calls[0][0]).toBe(STAMMDATEN_SCHLUESSEL);
    expect(STAMMDATEN_SCHLUESSEL).toBe("app:stammdaten");
    expect(n).toEqual(["Baustelle Nord (erfunden)", "Baustelle Ost (erfunden)"]);
    const s = JSON.stringify(n);
    for (const v of ["Musterweg", "12345", "Probegasse", "54321", "Probeort", "99.99", "Person C", "DE00"]) expect(s).not.toContain(v);
  });
  it("une lecture qui tombe ou rien → null (« nicht gelesen »)", async () => {
    expect(await baustellenNamenLesen({ lesen: async () => { throw new Error("x"); } })).toBeNull();
    expect(await baustellenNamenLesen({ lesen: async () => null })).toBeNull();
  });
  it("baustellenQuellen : ce que reçoit le lecteur, rien d'autre", () => {
    const q = baustellenQuellen({ leitstand: LEITSTAND, namenBuch: ["Baustelle Nord (erfunden)"], standard: "2026-12-14", gelesenAm: "2026-12-18T09:00:00.000Z" });
    expect(Object.keys(q).sort()).toEqual(["gelesenAm", "namen", "namenBuch", "projektBaustellen", "projekteGelesen", "standard", "wochen"]);
    expect(q.namen).toBe(false);   // sans demande explicite : aucun nom
    expect(baustellenQuellen({ leitstand: LEITSTAND, namen: true }).namen).toBe(true);
    expect(baustellenQuellen({ standard: "18.12.2026" }).standard).toBeNull();
    const o = {}; expect(lesezeit(o, () => "A")).toBe("A"); expect(lesezeit(o, () => "B")).toBe("A"); expect(lesezeit(null)).toBeNull();
  });
});

describe("④ appDatenLaden : AUS rien, AN les Baustellen", () => {
  it("AUS : aucun champ « baustellen », aucune lecture du carnet", async () => {
    const SK = await import("../../../../lib/schalterKarte.js");
    SK.schalterLeserSetzen(() => ({}));
    try {
      const { appDatenLaden } = await import("../PlanspielTor.jsx");
      const app = {};
      await appDatenLaden(app, "chefin", async () => ({ soll: null, leitstand: LEITSTAND }));
      expect(Object.prototype.hasOwnProperty.call(app, "baustellen")).toBe(false);
      expect(Object.prototype.hasOwnProperty.call(app._q, "baustellenNamen")).toBe(false);
      expect(gelesen).not.toContain("app:stammdaten");
      expect(Object.keys(app).filter((k) => k !== "_relesen").sort()).toEqual(["_heute", "_profil", "_q", "einstellen", "einstellenMontieren", "einstellenZusatz", "fiche", "lesen", "meineSchritte", "projekte", "rechte", "werte"].sort());
      if (app._relesen) clearTimeout(app._relesen);
    } finally { SK.schalterLeserSetzen(null); }
  });
  it("AN : toutes les Baustellen de chaque KW, les noms pour le bureau, aucune adresse ; relecture ciblée : le carnet n'est pas relu", async () => {
    const SK = await import("../../../../lib/schalterKarte.js");
    SK.schalterLeserSetzen(() => ({ "planspiel:baustellen_1218": "an" }));
    try {
      const { appDatenLaden } = await import("../PlanspielTor.jsx");
      const app = {};
      await appDatenLaden(app, "chefin", async () => ({ soll: null, leitstand: LEITSTAND }));
      const b = app.baustellen;
      expect(b.stand).toBe("ok");
      expect(b.wochen.map((w) => w.kw)).toEqual(["KW 50", "KW 51"]);
      const w = b.wochen[1];
      expect(w.mit.map((x) => [x.name, x.schichten, x.stunden, x.projekt.text])).toEqual([
        ["Baustelle Nord (erfunden)", 4, 30, "Projekt: Projekt Nord (erfunden)"],   // heures NETTES du plan (8 h − 30 min de pause = 7,5 Std.), comme le Leitstand
        ["Baustelle West (erfunden)", 1, 7.5, "ohne Projekt"],
      ]);
      expect(w.ohne.map((x) => [x.name, x.quellen])).toEqual([["Baustelle Ost (erfunden)", ["adressbuch"]], ["Baustelle Süd (erfunden)", ["projekt"]]]);
      expect(b.quellen.adressbuch).toEqual({ gelesen: true, anzahl: 2 });
      expect(gelesen.filter((k) => k === "app:stammdaten").length).toBe(1);
      // le bureau voit qui travaille où (règle du Chef, 18.12. 19:23) — les noms du PLAN seulement : rien du carnet des
      // personnes des Stammdaten (Person C, IBAN), aucune adresse, aucun montant
      expect(w.mit[0].leute.map((l) => [l.name, l.schichten, l.stunden, l.tage, l.zustand.art])).toEqual([["Person A (erfunden)", 2, 15, [0, 1], "ok"], ["Person B (erfunden)", 2, 15, [0, 1], "ok"]]);
      expect(w.mit[1].leute.map((l) => l.name)).toEqual(["Person A (erfunden)"]);
      expect(w.leute).toBe(2);
      const s = JSON.stringify(b);
      for (const v of ["Musterweg", "Probegasse", "54321", "99.99", "Person C", "DE00", "\"150\"", "funktion"]) expect(s).not.toContain(v);
      // relecture ciblée (E2 : une sonnette du plan) : le Leitstand relu, le carnet gardé
      await appDatenLaden(app, "chefin", Object.assign(async () => ({ ...app._q, leitstand: { ...LEITSTAND, weeks: [woche("2026-12-14", "KW51")] }, _teil: new Set(["leitstand"]) }), { voll: async () => ({}) }));
      expect(gelesen.filter((k) => k === "app:stammdaten").length).toBe(1);
      expect(app.baustellen.wochen.map((x) => x.kw)).toEqual(["KW 51"]);
      expect(app.baustellen.quellen.adressbuch.gelesen).toBe(true);
      if (app._relesen) clearTimeout(app._relesen);
    } finally { SK.schalterLeserSetzen(null); }
  });
  it("AN, un compte hors du bureau (la porte ne lui ouvre jamais la ville) : les Baustellen sans aucun nom de personne", async () => {
    const SK = await import("../../../../lib/schalterKarte.js");
    SK.schalterLeserSetzen(() => ({ "planspiel:baustellen_1218": "an" }));
    try {
      const { appDatenLaden } = await import("../PlanspielTor.jsx");
      const app = {};
      await appDatenLaden(app, "mitarbeiter", async () => ({ soll: null, leitstand: LEITSTAND }));
      const w = app.baustellen.wochen[1];
      expect(w.mit.map((x) => x.name)).toEqual(["Baustelle Nord (erfunden)", "Baustelle West (erfunden)"]);
      expect(w.mit.every((x) => x.leute === null)).toBe(true);
      expect(w.leute).toBeNull();
      expect(JSON.stringify(app.baustellen)).not.toContain("Person");
      if (app._relesen) clearTimeout(app._relesen);
    } finally { SK.schalterLeserSetzen(null); }
  });
});
