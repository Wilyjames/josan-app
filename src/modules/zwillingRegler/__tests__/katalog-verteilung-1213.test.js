// ============================================================
//  Z1 · ÉTAPE 1 (13.12.2026) — BANC « LE CATALOGUE DISTRIBUE » (clé zwilling:katalog_verteilung_1213).
//
//   ① AUS = HIER, À L'OCTET : clé éteinte, même avec un état lu, la file de chacun des 15 profils est celle d'hier.
//   ② AN, RIEN LU : la file d'hier aussi (rien n'est inventé tant que le serveur n'a pas répondu).
//   ③ AN : RIEN N'EST RETIRÉ — chaque profil garde tout ce qu'il recevait ; le catalogue AJOUTE.
//   ④ AN : le profil que le catalogue nomme reçoit le fait (dans sa Lage si l'écran n'est pas à son menu), marqué
//      zwillingVia « katalog » ; un profil que le catalogue ne nomme pas ne reçoit rien de plus.
//   ⑤ VERTRETUNG : le profil qui couvre aujourd'hui un profil absent reçoit ce que recevait le profil couvert.
//   ⑥ LES DROITS RESTENT : un fait que la personne réelle n'a pas le droit de voir ne lui arrive jamais.
//   ⑦ LE RATTACHEMENT : chaque règle de la file a sa ligne, chaque ligne existe, la migration est à jour.
//  Le monde est inventé : aucune personne, aucun chantier réel.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, it, expect, vi, beforeEach } from "vitest";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
}); import { schalterLeserSetzen } from "../../../lib/schalterKarte.js"; schalterLeserSetzen(() => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])));   // DOSSIER (19.12, A61) : zwillingRegler lit le lecteur pur — la même carte que le mock

import { entscheidungenFuer, brauchtQuelle, ENTSCHEIDUNG_REGELN, C2_REGELN, SCHALTER_REGELN, ZWILLING_GESCHUETZT } from "../../../lib/entscheidungen.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { verteilungStandSetzen, VERTEILUNG_SCHALTER, BUERO_PROFILE, katalogVerteilung, empfangsProfile, profileDerZeile } from "../stand.js";
import { REGEL_ANKER, MODELL_ANKER, KETTEN_ANKER } from "../anker.js";
import { verteilungLesen } from "../laden.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../../..");
const KATALOG = JSON.parse(fs.readFileSync(path.join(WURZEL, "docs/ZWILLING-1213/KATALOG-1213.json"), "utf8"));
const KAT_IDS = new Set(KATALOG.map((z) => z.id));

const SCHICHT = { sid: "s1-erfunden", baustelle: "Erfunden", titel: "X1", tag: "2026-12-14", beginn: "2026-12-14T06:00:00.000Z",
  autor: "Dispo (erfunden)", zeit: "2026-12-12T17:30:00.000Z", person: "Person (erfunden)" };
const WELT = {
  jetzt: "2026-12-13T08:00:00.000Z",
  problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 3, belegeFehlen: 2, maNichtPlanbar: 1, todosUeberfaellig: 4,
  einweisungFehlt: [SCHICHT], kontrolleOffen: [], abwesenheitOffen: [], materialNichtBereit: [], unterkunftFehlt: [],
  fahrtNachPlanaenderung: [], lohnIstAbweichung: [],
};
const ids = (l) => l.map((e) => e.id + "→" + e.ziel).sort();

/** L'état « comme le catalogue » : chaque règle rattachée reçoit les profils de sa ligne. */
function standAusKatalog(ueber = {}, vertreten = []) {
  const zeilen = KATALOG.filter((z) => Object.values(REGEL_ANKER).some((a) => a.id === z.id)).map((z) => ({ id: z.id, v: ueber[z.id] || z.v }));
  return { zeilen, vertreten, gelesenAm: "2026-12-13T08:00:00Z" };
}

beforeEach(() => { KARTE.an = new Set(); verteilungStandSetzen(null); });

describe("① ② AUS = hier", () => {
  it("clé éteinte, état lu : la file des 15 profils est celle d'hier", () => {
    const hier = Object.fromEntries(BUERO_PROFILE.map((p) => [p, entscheidungenFuer(p, WELT)]));
    verteilungStandSetzen(standAusKatalog());
    expect(katalogVerteilung()).toBe(null);
    for (const p of BUERO_PROFILE) expect(entscheidungenFuer(p, WELT)).toEqual(hier[p]);
  });
  it("clé allumée, rien lu : la file d'hier", () => {
    const hier = Object.fromEntries(BUERO_PROFILE.map((p) => [p, entscheidungenFuer(p, WELT)]));
    KARTE.an.add(VERTEILUNG_SCHALTER);
    expect(katalogVerteilung()).toBe(null);
    for (const p of BUERO_PROFILE) expect(entscheidungenFuer(p, WELT)).toEqual(hier[p]);
  });
  it("brauchtQuelle : clé éteinte, la réponse d'hier", () => {
    const hier = BUERO_PROFILE.map((p) => brauchtQuelle(p, ["kraftstoffOffen"]));
    verteilungStandSetzen(standAusKatalog());
    expect(BUERO_PROFILE.map((p) => brauchtQuelle(p, ["kraftstoffOffen"]))).toEqual(hier);
  });
  it("laden : clé éteinte, aucun appel au serveur", async () => {
    const rpc = vi.fn();
    expect(await verteilungLesen({ rpc, an: () => false })).toBe(null);
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("③ ④ ⑥ AN : le catalogue ajoute, ne retire rien, garde les droits", () => {
  it("chaque profil garde tout ce qu'il recevait hier", () => {
    const hier = Object.fromEntries(BUERO_PROFILE.map((p) => [p, ids(entscheidungenFuer(p, WELT))]));
    KARTE.an.add(VERTEILUNG_SCHALTER);
    verteilungStandSetzen(standAusKatalog());
    for (const p of BUERO_PROFILE) {
      const neu = new Set(entscheidungenFuer(p, WELT).map((e) => e.id));
      for (const x of hier[p]) expect(neu.has(x.split("→")[0])).toBe(true);
    }
  });
  it("le profil nommé reçoit le fait, marqué « katalog » ; les autres rien de plus", () => {
    const zeile = REGEL_ANKER.kraftstoff_offen.id;
    const hier = Object.fromEntries(BUERO_PROFILE.map((p) => [p, ids(entscheidungenFuer(p, WELT))]));
    const kandidaten = BUERO_PROFILE.filter((p) => !entscheidungenFuer(p, WELT).some((e) => e.regel === "kraftstoff_offen"));
    expect(kandidaten.length).toBeGreaterThan(0);
    const ziel = kandidaten[0];
    KARTE.an.add(VERTEILUNG_SCHALTER);
    // une ligne qui ne nomme QUE ce profil, toutes les autres lignes vides de destinataire nouveau
    const st = standAusKatalog();
    st.zeilen = st.zeilen.map((z) => ({ id: z.id, v: z.id === zeile ? [ziel] : ["mitarbeiter"] }));
    verteilungStandSetzen(st);
    const neu = entscheidungenFuer(ziel, WELT).filter((e) => e.regel === "kraftstoff_offen");
    expect(neu.length).toBe(1);
    expect(neu[0].zwillingVia).toBe("katalog");
    for (const p of BUERO_PROFILE.filter((q) => q !== ziel)) expect(ids(entscheidungenFuer(p, WELT))).toEqual(hier[p]);
  });
  it("paie et absence : jamais hors de l'écran d'origine, même si le catalogue nomme « cockpit » et une Vertretung", () => {
    const welt = { ...WELT, lohnIstAbweichung: [{ id: "x", person: "Person (erfunden)", monat: "2026-11" }],
      abwesenheitOffen: [{ id: "a1", person: "Person (erfunden)", von: "2026-12-14", bis: "2026-12-15" }] };
    KARTE.an.add(VERTEILUNG_SCHALTER);
    const st = standAusKatalog({}, [{ profil: "lohn", durch: "fuhrpark" }, { profil: "verwaltung", durch: "fuhrpark" }]);
    st.zeilen = st.zeilen.map((z) => ({ id: z.id, v: ["cockpit"] }));
    verteilungStandSetzen(st);
    const geschuetzt = BUERO_PROFILE.flatMap((p) => entscheidungenFuer(p, welt).filter((x) => ZWILLING_GESCHUETZT.includes(x.regel)).map((x) => x.regel));
    expect(new Set(geschuetzt)).toEqual(new Set(ZWILLING_GESCHUETZT));   // le banc ne passe pas à vide
    for (const p of BUERO_PROFILE) {
      const sicht = new Set(ansichtenVon(p));
      for (const e of entscheidungenFuer(p, welt).filter((x) => ZWILLING_GESCHUETZT.includes(x.regel))) {
        expect(e.zwillingVia, p + " " + e.regel).toBeUndefined();
        expect(sicht.has(e.ziel)).toBe(true);
      }
    }
  });
});

describe("⑤ Vertretung", () => {
  it("empfangsProfile : moi d'abord, puis les profils que je couvre aujourd'hui", () => {
    KARTE.an.add(VERTEILUNG_SCHALTER);
    verteilungStandSetzen(standAusKatalog({}, [{ profil: "fuhrpark", durch: "einsatzleiter" }, { profil: "x", durch: "einsatzleiter" }]));
    expect(empfangsProfile("einsatzleiter")).toEqual(["einsatzleiter", "fuhrpark"]);
    expect(empfangsProfile("lohn")).toEqual(["lohn"]);
  });
  it("le profil qui couvre reçoit les faits que le catalogue donne au profil couvert", () => {
    const zeile = REGEL_ANKER.kraftstoff_offen.id;
    const hier = BUERO_PROFILE.filter((p) => !entscheidungenFuer(p, WELT).some((e) => e.regel === "kraftstoff_offen"));
    const [couvreur] = hier;
    KARTE.an.add(VERTEILUNG_SCHALTER);
    const st = standAusKatalog({}, [{ profil: "kraftstoff", durch: couvreur }]);
    st.zeilen = st.zeilen.map((z) => ({ id: z.id, v: z.id === zeile ? ["kraftstoff"] : ["mitarbeiter"] }));
    verteilungStandSetzen(st);
    expect(entscheidungenFuer(couvreur, WELT).some((e) => e.regel === "kraftstoff_offen")).toBe(true);
    verteilungStandSetzen({ ...st, vertreten: [] });
    expect(entscheidungenFuer(couvreur, WELT).some((e) => e.regel === "kraftstoff_offen")).toBe(false);
  });
});

describe("⑦ le rattachement", () => {
  it("chaque règle de la file a sa ligne, et chaque ligne existe au catalogue", () => {
    const regeln = [...ENTSCHEIDUNG_REGELN, ...C2_REGELN, ...SCHALTER_REGELN].map((r) => r.regel);
    expect(regeln.length).toBe(46);
    for (const r of regeln) expect(REGEL_ANKER[r], r).toBeTruthy();
    for (const a of Object.values(REGEL_ANKER)) expect(KAT_IDS.has(a.id)).toBe(true);
    for (const id of Object.values(MODELL_ANKER)) expect(KAT_IDS.has(id)).toBe(true);
    for (const id of Object.values(KETTEN_ANKER)) expect(KAT_IDS.has(id)).toBe(true);
    expect(Object.keys(MODELL_ANKER).length).toBe(53);
    expect(Object.keys(KETTEN_ANKER).length).toBe(36);
  });
  it("les lignes de la propriétaire (eig) ne sont jamais changées par le rattachement", () => {
    expect(KATALOG.length).toBe(1535);
    expect(KATALOG.filter((z) => z.eig).length).toBe(91);
  });
  it("« cockpit » se déplie en 15 profils, les inconnus sont écartés", () => {
    expect(profileDerZeile(["cockpit"])).toEqual([...BUERO_PROFILE]);
    expect(profileDerZeile(["lohn", "inconnu", "sakra"])).toEqual(["lohn", "sakra"]);
  });
  it("la migration est celle qu'engendrent le catalogue et le rattachement d'aujourd'hui", () => {
    const tmp = path.join(fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), "kat-")), "m.sql");
    execFileSync(process.execPath, [path.join(WURZEL, "scripts/zwilling/katalog-sql.mjs"), tmp], { stdio: "pipe" });
    const echt = fs.readFileSync(path.join(WURZEL, "supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql"), "utf8");
    expect(fs.readFileSync(tmp, "utf8") === echt).toBe(true);
  });
  it("laden : la forme du serveur devient l'état", async () => {
    const rpc = vi.fn(async () => ({ zeilen: [{ id: REGEL_ANKER.ln_fehlt.id, v: ["qm"] }], vertreten: [{ profil: "lohn", durch: "qm" }], gelesen_am: "t" }));
    KARTE.an.add(VERTEILUNG_SCHALTER);
    const st = await verteilungLesen({ rpc, an: () => true });
    expect(rpc).toHaveBeenCalledWith("zwilling_katalog_stand", {});
    expect(st.gelesenAm).toBe("t");
    expect(empfangsProfile("qm")).toEqual(["qm", "lohn"]);
    expect(await verteilungLesen({ rpc: async () => { throw new Error("x"); }, an: () => true })).toBe(null);
  });
});
