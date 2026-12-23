// P-INNEN-MELDUNGEN · 20.12.2026 (ordre COORD2 n°102, L3) — banc de fix:planspiel_innen_meldungen_1220.
// DONNÉES INVENTÉES. La cloche est une doublure (porten) : aucun module de la cloche n'est chargé, aucune requête, aucune écriture.
//  AUS : aucune porte de la cloche appelée, à l'ouverture d'aucun intérieur ; le rendu des 15 intérieurs = af681c95c5 à l'octet
//        (empreintes de _signale1220Ref.json, référence produite sur af681c95c5).
//  AN  : à l'ouverture de Signale (et, sous L2, des 14 intérieurs) ; l'identité de la session passée en paramètre par le moteur
//        (meldungenWer : profil de la ville, compte connecté ; un appel sans elle ne lit rien) ; le cache de la cloche d'abord (aucune lecture de plus), sinon UNE lecture partagée ; lecture
//        tombée → « meldungen: nicht gelesen » ; avec fix:planspiel_innen_signale_1220 (L2) les 14 intérieurs lisent signale.
import { describe, it, expect, vi, afterEach } from "vitest";
import crypto from "node:crypto";
import * as SK from "../../../../lib/schalterKarte.js";

const STAMM = { mitarbeiter: [{ id: "m1", name: "Testperson 1" }, { id: "m2", name: "Testperson 2" }], baustellenAdr: { "BS Nord": { strasse: "x" } } };
vi.mock("../../../../lib/storage.js", async (orig) => {
  const o = await orig();
  return { ...o, sGet: async (k, fb, ...rest) => (k === "app:stammdaten" ? JSON.parse(JSON.stringify(STAMM)) : o.sGet(k, fb, ...rest)) };
});

const { INNEN_MELDUNGEN_1220_SCHALTER, innenMeldungenAn, innenMeldungenLesen, glockeWerVon, meldungenPortenSetzen, meldungenDomaene } = await import("../innenMeldungen1220.js");
const { INNEN_SIGNALE_1220_SCHALTER } = await import("../innenSignale1220.js");
const { INNEN_MOTOR_SCHALTER } = await import("../innen.js");
const { karteVon, quellenVon, moduleLaden, meldungenVon, allesRendern, LISTE, FALLE } = await import("./_signale1220Szene.js");
const REF = (await import("./_signale1220Ref.json")).default;
const { wocheKw51 } = await import("../../lesen/innen/__tests__/_domaenen-hilfe.js");

const sha = (s) => (s == null ? null : crypto.createHash("sha256").update(s).digest("hex"));
// 23.12 : le catalogue compte un geste de plus que la référence (284, inscrit après lecture du code). Ce seul nombre, là où il est dit (trois endroits), est ramené au 283 d'alors ; tout autre octet reste comparé.
const alsDamals = (t) => (t == null ? t : t.replace("<b>284</b><span>Gesten</span>", "<b>283</b><span>Gesten</span>").replace('Gesten<span class="pi-anz">284</span>', 'Gesten<span class="pi-anz">283</span>').replace("Alle 284 zeigen", "Alle 283 zeigen"));
const fuer = (o) => Object.fromEntries(Object.entries(o).map(([d, v]) => [d, { sha256: sha(alsDamals(v.html)), laenge: v.html == null ? null : v.html.length }]));
afterEach(() => { SK.schalterLeserSetzen(null); meldungenPortenSetzen(null); delete globalThis.window; });

/** Une cloche doublure : { cache: { key: liste }, lesen: (key, who) → … } ; journal des appels. */
function glocke({ cache = {}, lesen = async () => [] } = {}) {
  const j = { schluessel: [], imCache: [], lesen: [] };
  const porten = {
    schluessel: (who) => { j.schluessel.push(who); return (who.art === "dispo" ? `dispo:${who.drole}` : `ma:${who.id}`) + (who.kontoId ? `|konto:${who.kontoId}` : ""); },
    imCache: (key) => { j.imCache.push(key); return cache[key]; },
    lesen: async (key, who) => { j.lesen.push(key); return lesen(key, who); },
  };
  return { porten, j };
}

describe("la lecture de la cloche", () => {
  it("clé : exactement \"an\" ; illisible = AUS", () => {
    expect(innenMeldungenAn((k) => k === INNEN_MELDUNGEN_1220_SCHALTER)).toBe(true);
    for (const an of [() => false, () => "an", () => { throw new Error("x"); }]) expect(innenMeldungenAn(an)).toBe(false);
  });
  it("l'identité : la forme de la cloche du bureau (glockeWer) ; sans profil : rien", () => {
    expect(glockeWerVon("chefin", "k-1")).toEqual({ art: "dispo", drole: "chefin", kontoId: "k-1" });
    expect(glockeWerVon("qm")).toEqual({ art: "dispo", drole: "qm", kontoId: null });
    expect(glockeWerVon("")).toBe(null);
  });
  it("les portes réelles : les modules et les exports de la cloche existent (lus comme texte, jamais chargés : la cloche tire la paie)", async () => {
    const fs = await import("node:fs"), path = await import("node:path"), url = await import("node:url");
    const hier = path.dirname(url.fileURLToPath(import.meta.url));
    const src = fs.readFileSync(path.join(hier, "../innenMeldungen1220.js"), "utf8");
    for (const [rel, exp] of [["../../../notifications/repository.js", /export const (notifKey|notificationsRepository) =/g], ["../../../notifications/hooks.js", /export function glockeGeteiltLesen\(/g], ["../../../../data/queryClient.js", /export const queryClient =/g]]) {
      expect(src).toContain(`import("${rel.replace(/^\.\.\//, "")}")`);
      expect((fs.readFileSync(path.join(hier, rel), "utf8").match(exp) || []).length, rel).toBeGreaterThan(0);
    }
  });
  it("le cache de la cloche d'abord : aucune lecture de plus", async () => {
    const L = [{ id: "a", typ: "fz_panne" }];
    const { porten, j } = glocke({ cache: { "dispo:chefin|konto:k-1": L } });
    expect(await innenMeldungenLesen(glockeWerVon("chefin", "k-1"), { porten })).toBe(L);
    expect(j.lesen).toEqual([]);
  });
  it("sans cache : UNE lecture partagée, sous la clé de la cloche ; tombée / forme inattendue → null", async () => {
    const { porten, j } = glocke({ lesen: async () => [{ id: "b" }] });
    expect(await innenMeldungenLesen(glockeWerVon("qm"), { porten })).toEqual([{ id: "b" }]);
    expect(j.lesen).toEqual(["dispo:qm"]);
    for (const lesen of [async () => { throw new Error("netz"); }, async () => ({ fehler: "x" }), async () => null]) expect(await innenMeldungenLesen(glockeWerVon("qm"), glocke({ lesen }))).toBe(null);
    expect(await innenMeldungenLesen(null, glocke())).toBe(null);
    expect(await innenMeldungenLesen(glockeWerVon("qm"), { porten: async () => { throw new Error("import"); } })).toBe(null);
  });
});

describe("l'hôte : appDatenLaden → innenLesen (PlanspielTor et appDaten.jsx inchangés)", () => {
  const LEITSTAND = { weeks: wocheKw51(), projekte: [] };
  const laden = async () => ({ soll: null, leitstand: LEITSTAND });
  const KARTE = { [INNEN_MOTOR_SCHALTER]: "an", "planspiel:innen_signale_1218": "an", "planspiel:innen_fuhrpark_1218": "an" };
  it("clé AUS : aucune porte appelée à l'ouverture ; « meldungen: nicht gelesen » comme la prod", async () => {
    const { appDatenLaden } = await import("../PlanspielTor.jsx");
    for (const plus of [{}, { [INNEN_MELDUNGEN_1220_SCHALTER]: "aus" }, { [INNEN_MELDUNGEN_1220_SCHALTER]: true }]) {
      SK.schalterLeserSetzen(() => ({ ...KARTE, ...plus }));
      const { porten, j } = glocke({ cache: { "dispo:chefin": [{ id: "x", typ: "fz_panne" }] } }); meldungenPortenSetzen(porten);
      const app = {};
      await appDatenLaden(app, "chefin", laden);
      const r = await app.innen.lesen({ domaene: "signale" });
      expect([plus, "meldungen" in app._innenQ, j.schluessel.length + j.imCache.length + j.lesen.length, r.modell.stand.quellen.meldungen]).toEqual([plus, false, 0, "nicht gelesen"]);
    }
  });
  it("clé AN : l'identité de la session (profil, compte connecté) ; le cache de la cloche, aucune lecture de plus", async () => {
    globalThis.window = { storage: { kontoId: () => "k-7" } };
    SK.schalterLeserSetzen(() => ({ ...KARTE, [INNEN_MELDUNGEN_1220_SCHALTER]: "an" }));
    const L = [{ id: "n1", typ: "fz_panne", an: "dispo:chefin", created_at: "2026-12-15T08:00:00.000Z", titel: FALLE, text: FALLE }];
    const { porten, j } = glocke({ cache: { "dispo:chefin|konto:k-7": L } }); meldungenPortenSetzen(porten);
    const { appDatenLaden } = await import("../PlanspielTor.jsx");
    const app = {};
    await appDatenLaden(app, "chefin", laden);
    expect(j.schluessel).toEqual([]);   // rien lu tant qu'aucun intérieur n'est ouvert
    const r = await app.innen.lesen({ domaene: "signale" });
    expect(j.schluessel).toEqual([{ art: "dispo", drole: "chefin", kontoId: "k-7" }]);
    expect(j.lesen).toEqual([]);
    expect(r.modell.stand.quellen.meldungen).toBe("gelesen");
    expect(r.modell.objekte.some((o) => o.id === "meldung:n1")).toBe(true);
    expect(JSON.stringify(r.modell)).not.toContain(FALLE);
    // Fuhrpark sans L2 : ne lit pas meldungen
    await app.innen.lesen({ domaene: "fuhrpark" });
    expect(j.schluessel).toHaveLength(1);
  });
  it("clé AN, lecture tombée : « meldungen: nicht gelesen », jamais une liste vide", async () => {
    SK.schalterLeserSetzen(() => ({ ...KARTE, [INNEN_MELDUNGEN_1220_SCHALTER]: "an" }));
    const { porten } = glocke({ lesen: async () => { throw new Error("netz"); } }); meldungenPortenSetzen(porten);
    const { appDatenLaden } = await import("../PlanspielTor.jsx");
    const app = {};
    await appDatenLaden(app, "chefin", laden);
    const r = await app.innen.lesen({ domaene: "signale" });
    expect(r.modell.stand.quellen.meldungen).toBe("nicht gelesen");
  });
  it("les domaines qui la lisent : Signale ; sous L2 les 15 (Projekte depuis le 23.12.) ; jamais Zwilling, Profil", () => {
    const an1 = () => false, an2 = (k) => k === INNEN_SIGNALE_1220_SCHALTER;
    expect(["signale", "fuhrpark", "zwilling"].map((d) => meldungenDomaene(d, an1))).toEqual([true, false, false]);
    expect([...LISTE, "baustelle", "mitarbeiter"].every((d) => meldungenDomaene(d, an2))).toBe(true);
    expect(["zwilling", "profil", "ablauf"].some((d) => meldungenDomaene(d, an2))).toBe(false);
  });
});

describe("la chaîne : meldungen → Signale et les intérieurs (L2)", () => {
  it("AUS : aucune porte appelée ; les 15 rendus = af681c95c5 à l'octet", async () => {
    const karte = karteVon(); SK.schalterLeserSetzen(() => karte);
    const { porten, j } = glocke({ lesen: async () => [{ id: "x", typ: "fz_panne" }] }); meldungenPortenSetzen(porten);
    expect(fuer(await allesRendern(quellenVon(karte), karte, { meldungenWer: glockeWerVon("chefin") }))).toEqual(REF.ohneMeldungen);
    expect(j.schluessel).toEqual([]);
  }, 120000);
  it("AN (L3 + L2) : Signale lit meldungen, les 14 intérieurs lisent signale ; aucun texte de message", async () => {
    const karte = karteVon([INNEN_MELDUNGEN_1220_SCHALTER, INNEN_SIGNALE_1220_SCHALTER]); SK.schalterLeserSetzen(() => karte);
    const q = quellenVon(karte);
    const M = meldungenVon(await moduleLaden(), q.baustellen[0].id);
    const { porten, j } = glocke({ cache: { "dispo:chefin": M } }); meldungenPortenSetzen(porten);
    // un appel de innenLesen SANS l'identité (bancs, autres appelants) : rien n'est lu, même toutes clés AN
    await allesRendern(q, karte);
    expect(j.schluessel).toEqual([]);
    const r = await allesRendern(q, karte, { meldungenWer: glockeWerVon("chefin") });
    expect(j.lesen).toEqual([]);
    expect(r.signale.modell.stand.quellen.meldungen).toBe("gelesen");
    for (const d of [...LISTE, "baustelle", "mitarbeiter"]) {
      expect(r[d].modell.stand.quellen.signale, d).toBe("gelesen");
      expect(r[d].html, d).not.toMatch(/Signale: nicht gelesen/);
    }
    for (const d of Object.keys(r)) expect(r[d].html || "", d).not.toContain(FALLE);
  }, 120000);
});
