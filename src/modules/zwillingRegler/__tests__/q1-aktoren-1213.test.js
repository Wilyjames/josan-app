// ============================================================
//  HF2 · Q1 chantier ③ (13.12.2026) — LES ACTIONNEURS, SOUS zwilling:q1_konzept_1213.
//   ① #17 · chaque option du régulateur nomme sa ligne du catalogue (action / décision), « Jetzt lösen » celle de la
//      règle ; un geste sans ligne propre reste null. Les leviers « meldung » pointent vers un geste du même profil.
//      Clé AUS : les options et les leviers d'hier, à l'octet.
//   ② #22 · pas d'objectif sans levier : chaque objectif a SES leviers (lignes réelles) ; un objectif sans levier est dit,
//      et le Regler refuse d'y poser un Soll (les deux onglets Fristen). Clé AUS : rien de neuf.
//   ③ #48 · chaque action du catalogue (1254) porte ses effets sur les maillons (direct, conditions, effets croisés) ;
//      les options sont classées par leur effet sur la boucle générale (écart MESURÉ au Soll, goulot double). Clé AUS : rien.
//   ④ #3 · la boucle agit à partir de l'écart du goulot : levier proposé, lancé, remesuré ; « wirkt » / « wirkt nicht » →
//      levier suivant / « Lücke geschlossen ». Clé AUS : rien à l'écran.
//   ⑤ #10 · chaque maillon agit : sans exception qui l'aide, le levier du profil qui le tient, dans une vraie vue de l'app.
//   ⑥ #9 · des cloches de plus routées par leur ligne (clé AN) ; jamais une cloche protégée ; migration = la même table.
//   ⑦ #21 · l'onglet Ziele : sous la clé, aucune saisie de Soll sur un maillon non mesuré (la garde serveur : q1-soll-garde-1213-pglite).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const Q1 = "zwilling:q1_konzept_1213";
vi.setConfig({ testTimeout: 180000 });
const KATALOG = JSON.parse(fs.readFileSync("docs/ZWILLING-1213/KATALOG-1213.json", "utf8"));
const BY = new Map(KATALOG.map((z) => [z.id, z]));

async function lade(karte = {}) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const fall = (regel, view) => ({ id: `f-${regel}`, regel, text: regel, aktion: { view } });

describe("① #17 · les actionneurs portent leur ligne du catalogue", () => {
  it("clé AUS (absente, « aus », « AN ») : options et leviers d'hier, sans champ neuf", async () => {
    for (const wert of [undefined, "aus", "AN"]) {
      await lade(wert === undefined ? {} : { [Q1]: wert });
      const { ausnahmen, OPTIONEN } = await import("../leitstand/ausnahmen.js");
      const { profilZieleVoll, HEBEL } = await import("../leitstand/ziele.js");
      const aus = ausnahmen(Object.keys(OPTIONEN).map((r) => fall(r, "plan")), { max: 99 });
      for (const a of aus) for (const o of a.optionen) expect("katalog" in o, `${a.regel} · ${o.text}`).toBe(false);
      for (const p of ["lohn", "kraftstoff", "material", "qm"]) expect(profilZieleVoll(p, { gelesen: true, aufgaben: [], stumm: [] }, { heute: "2026-12-13" }).hebel).toBe(HEBEL[p]);
    }
  });

  it("clé AN : chaque option nommée par la table est une action ou une décision réelle ; « Jetzt lösen » = la ligne de la règle", async () => {
    await lade({ [Q1]: "an" });
    const { ausnahmen, OPTIONEN } = await import("../leitstand/ausnahmen.js");
    const { OPTION_ZEILE } = await import("../q1Konzept/aktoren.js");
    const { REGEL_ANKER } = await import("../anker.js");
    // la table couvre chaque option d'hier, texte pour texte
    for (const [regel, liste] of Object.entries(OPTIONEN)) for (const [text] of liste) expect(text in (OPTION_ZEILE[regel] || {}), `${regel} · ${text}`).toBe(true);
    for (const t of Object.values(OPTION_ZEILE)) for (const id of Object.values(t)) if (id) expect(["aktion", "entscheidung"]).toContain(BY.get(id).art);
    const aus = ausnahmen([...Object.keys(OPTIONEN), "konto_fehlt"].map((r) => fall(r, "todosall")), { max: 99 });
    let mit = 0, ohne = 0;
    for (const a of aus) for (const o of a.optionen) {
      expect("katalog" in o).toBe(true);
      if (o.text === "Jetzt lösen") expect(o.katalog).toBe(REGEL_ANKER[a.regel] ? REGEL_ANKER[a.regel].id : null);
      if (o.katalog) { mit += 1; expect(BY.has(o.katalog), o.katalog).toBe(true); } else ohne += 1;
    }
    // « Projekt informieren », « Rückfrage stellen » et « In die Aufgabenliste » n'ont pas de ligne propre : dit, pas inventé
    expect(mit).toBeGreaterThan(30);
    expect(ohne).toBeGreaterThanOrEqual(1);
    const ln = aus.find((a) => a.regel === "ln_abgelehnt");
    expect(ln.optionen.find((o) => o.text === "Korrektur anfordern").katalog).toBe("08099938b4");
    expect(ln.optionen.find((o) => o.text === "Projekt informieren").katalog).toBe(null);
  });

  it("clé AN : les quatre leviers « meldung » pointent vers un geste du même profil ; plus aucun levier ne pointe une « meldung »", async () => {
    await lade({ [Q1]: "an" });
    const { profilZieleVoll, HEBEL } = await import("../leitstand/ziele.js");
    const vorher = Object.values(HEBEL).flat().filter((x) => x.katalog && BY.get(x.katalog).art === "meldung");
    expect(vorher).toHaveLength(4);   // hier (la table HEBEL elle-même ne bouge pas)
    for (const p of Object.keys(HEBEL)) {
      const hebel = profilZieleVoll(p, { gelesen: true, aufgaben: [], stumm: [] }, { heute: "2026-12-13" }).hebel;
      expect(hebel.map((x) => x.text)).toEqual(HEBEL[p].map((x) => x.text));
      for (const x of hebel.filter((y) => y.katalog)) {
        expect(BY.get(x.katalog).art, `${p} · ${x.text}`).not.toBe("meldung");
        expect(BY.get(x.katalog).v, `${p} · ${x.text}`).toContain(p);
      }
    }
  });
});

const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const kompass = { gelesen: true, aufgaben: [], stumm: [] };
const tab = (T, start) => r(h(T, { daten: { darf_regeln: true, fristen: [] }, P: {}, melden: () => {}, neu: async () => {}, start }));

describe("② #22 · pas d'objectif sans levier", () => {
  it("clé AUS : aucun objectif ne porte de levier, aucun refus neuf (les deux onglets)", async () => {
    await lade({});
    const { profilZieleVoll, zielOhneHebelGrund } = await import("../leitstand/ziele.js");
    for (const z of profilZieleVoll("master", kompass, { heute: "2026-12-13" }).ziele) expect("hebel" in z).toBe(false);
    expect(zielOhneHebelGrund("objektiv", "schalter_fiche")).toBeNull();
    const { FristenTab } = await import("../leitstand/ReglerVoll.jsx");
    expect(text(tab(FristenTab, { art: "objektiv", element: "schalter_fiche", einheit: "tage" }))).not.toContain("Hebel");
  });

  it("clé AN : chaque objectif des 15 profils a ses leviers (lignes réelles, jamais un avis) — sauf la fiche des Schalter, dite « ohne Hebel »", async () => {
    await lade({ [Q1]: "an" });
    const { profilZieleVoll } = await import("../leitstand/ziele.js");
    const { PROFIL_REGELKREISE } = await import("../etape4/profilRegelkreis.js");
    const ohne = [];
    let n = 0;
    for (const p of Object.keys(PROFIL_REGELKREISE)) for (const z of profilZieleVoll(p, kompass, { heute: "2026-12-13" }).ziele) {
      n += 1;
      expect(Array.isArray(z.hebel), `${p}:${z.id}`).toBe(true);
      expect(z.ohneHebel).toBe(z.hebel.length === 0);
      if (!z.hebel.length) ohne.push(`${p}:${z.id}`);
      for (const x of z.hebel) { expect(BY.has(x.katalog), x.katalog).toBe(true); expect(BY.get(x.katalog).art, `${p}:${z.id} · ${x.text}`).not.toBe("meldung"); }
    }
    expect(n).toBeGreaterThanOrEqual(45);
    expect(ohne).toEqual(["master:schalter_fiche"]);
    // le lien est par objectif : deux objectifs du même profil n'ont pas les mêmes leviers
    const lohn = profilZieleVoll("lohn", kompass, { heute: "2026-12-13" }).ziele;
    expect(lohn.find((z) => z.id === "au_3t").hebel.map((x) => x.katalog)).toEqual(["9225f958e5"]);
    expect(lohn.find((z) => z.id === "vorschuss_2t").hebel.map((x) => x.katalog)).not.toContain("9225f958e5");
  });

  it("clé AN : le Regler refuse un Soll sur un objectif sans levier ou inconnu ; les objectifs avec levier passent", async () => {
    await lade({ [Q1]: "an" });
    const { zielOhneHebelGrund } = await import("../leitstand/ziele.js");
    expect(zielOhneHebelGrund("objektiv", "schalter_fiche")).toMatch(/keinen Hebel/);
    expect(zielOhneHebelGrund("objektiv", "erfunden_9")).toMatch(/kennt der Zwilling nicht/);
    expect(zielOhneHebelGrund("relance", "schalter_fiche")).toBeNull();   // une autre sorte n'est pas un objectif
    const { fristenKatalog } = await import("../leitstand/fristenWirken.js");
    for (const f of fristenKatalog().filter((x) => x.art === "objektiv")) expect(zielOhneHebelGrund("objektiv", f.element), f.element).toBeNull();
    const { FristenTab } = await import("../leitstand/ReglerVoll.jsx");
    const html = tab(FristenTab, { art: "objektiv", element: "schalter_fiche", einheit: "tage" });
    expect(text(html)).toContain("Für dieses Ziel gibt es keinen Hebel im Katalog: ohne Hebel wird kein Ziel gesetzt.");
    expect(html).toMatch(/data-geste="frist-speichern" disabled=""/);
    expect(text(tab(FristenTab, { art: "objektiv", element: "plan_bestaetigt", einheit: "tage" }))).not.toContain("keinen Hebel");
    const P = (await import("../reglerPremium/FristenPremium.jsx"));
    const T = P.FristenPremium || P.default;
    expect(text(r(h(T, { daten: { darf_regeln: true, fristen: [] }, P: {}, melden: () => {}, neu: async () => {}, start: { art: "objektiv", element: "schalter_fiche", einheit: "tage" } })))).toContain("keinen Hebel");
  });

  it("clé AN : la vue des objectifs nomme les leviers de chaque objectif", async () => {
    await lade({ [Q1]: "an", "zwilling:leitstand_voll_1213": "an" });
    const { ProfilZieleVollAnsicht } = await import("../leitstand/ProfilZieleVoll.jsx");
    const { profilZieleVoll } = await import("../leitstand/ziele.js");
    const html = r(h(ProfilZieleVollAnsicht, { drole: "lohn", r: profilZieleVoll("lohn", kompass, { heute: "2026-12-13" }) }));
    expect(text(html)).toContain("Hebel: AU-Bescheinigung für den Mitarbeiter hochladen");
    const m = r(h(ProfilZieleVollAnsicht, { drole: "master", r: profilZieleVoll("master", kompass, { heute: "2026-12-13" }) }));
    expect(text(m)).toContain("Dieses Ziel wird nur gemessen, hier gibt es keine Handlung dazu.");
    await lade({ "zwilling:leitstand_voll_1213": "an" });
    const A = (await import("../leitstand/ProfilZieleVoll.jsx")).ProfilZieleVollAnsicht;
    const Z = await import("../leitstand/ziele.js");
    expect(text(r(h(A, { drole: "lohn", r: Z.profilZieleVoll("lohn", kompass, { heute: "2026-12-13" }) })))).not.toContain("Hebel:");
  });
});

describe("③ #48 · chaque action porte ses effets sur les autres maillons", () => {
  it("l'extrait engendré = le catalogue (sorte, domaine, profils) pour chacune des 1254 actions et décisions ; un avis n'agit pas", async () => {
    const { katalogZeile, KATALOG_AKTIONEN } = await import("../q1Konzept/katalogAuszug.js");
    const { katalogWirkung } = await import("../q1Konzept/wirkung.js");
    const aktionen = KATALOG.filter((z) => z.art !== "meldung");
    expect(KATALOG_AKTIONEN).toBe(aktionen.length);
    expect(aktionen).toHaveLength(1254);
    let mitWirkung = 0;
    for (const z of aktionen) {
      expect(katalogZeile(z.id), z.id).toEqual({ id: z.id, art: z.art, d: z.d, v: z.v || [] });
      const w = katalogWirkung(katalogZeile(z.id));
      expect(w, z.id).not.toBeNull();
      if (w.direkt.length || w.bedingungen.length || w.quer.length) mitWirkung += 1;
      else {   // sans effet : la ligne ne va à aucun profil qui tient un maillon ou une condition (Mitarbeiter, Sakra, Leitung…) et son domaine ne déplace rien
        const { PROFIL_REGELKREISE } = await import("../etape4/profilRegelkreis.js");
        const { QUER } = await import("../q1Konzept/wirkung.js");
        expect((z.v || []).some((p) => PROFIL_REGELKREISE[p] && (PROFIL_REGELKREISE[p].glied || PROFIL_REGELKREISE[p].bedingung)), z.id).toBe(false);
        expect(QUER[z.d], z.id).toBeUndefined();
      }
    }
    for (const z of KATALOG.filter((x) => x.art === "meldung").slice(0, 20)) expect(katalogZeile(z.id)).toBeNull();
    expect(katalogWirkung(null)).toBeNull();
    expect(mitWirkung).toBe(1060);   // mesuré : 1060 lignes sur 1254 portent un effet ; les 194 autres vont aux personnes, pas à un maillon
  });

  it("le remplaçant (concept § 3) : couvre la Schicht (Geplant, Bestätigt, Durchgeführt) mais demande un logement… et consomme l'enveloppe LV", async () => {
    const { katalogZeile } = await import("../q1Konzept/katalogAuszug.js");
    const { katalogWirkung, wirkungText } = await import("../q1Konzept/wirkung.js");
    const w = katalogWirkung(katalogZeile("7b53b1dddf"));   // « Ersatz vorschlagen / Ersetzen »
    expect(w.direkt).toEqual(expect.arrayContaining([2, 3, 4]));
    expect(w.quer.filter((q) => q.art === "belastet").map((q) => q.bedingung || q.glied)).toEqual(["unterkunft", "fahrt", "einweisung", 1]);
    expect(wirkungText(w)).toBe("Wirkt auf Geplant, Bestätigt, Durchgeführt · belastet Unterkunft, Fahrt, Person eingewiesen, Beauftragt");
  });

  it("clé AUS : aucune option ne porte d'effet ; l'ordre d'hier", async () => {
    await lade({});
    const { ausnahmen, OPTIONEN } = await import("../leitstand/ausnahmen.js");
    const aus = ausnahmen(Object.keys(OPTIONEN).map((r) => fall(r, "ailleurs")), { max: 99, kette: { sollLuecke: { 2: 50 }, engpass: 2 } });
    for (const a of aus) {
      for (const o of a.optionen) expect("wirkung" in o).toBe(false);
      expect(a.optionen.slice(1).map((o) => o.text)).toEqual(OPTIONEN[a.regel].map(([t]) => t).slice(0, a.optionen.length - 1));
    }
  });

  it("clé AN : les options après « Jetzt lösen » sont classées par effet sur la boucle générale (écart mesuré au Soll ; goulot double)", async () => {
    await lade({ [Q1]: "an" });
    const { ausnahmen, OPTIONEN } = await import("../leitstand/ausnahmen.js");
    const kette = { engpass: 5, sollLuecke: { 5: 40, 2: 3 } };
    const aus = ausnahmen(Object.keys(OPTIONEN).map((r) => fall(r, "ailleurs")), { max: 99, kette });
    for (const a of aus) {
      expect(a.optionen[0].text).toBe("Jetzt lösen");
      const g = a.optionen.slice(1).map((o) => o.gewicht);
      expect(g, a.regel).toEqual([...g].sort((x, y) => y - x));
    }
    // ln_fehlt : « LN vorbereiten » et « Sakra erinnern » agissent sur le goulot Nachgewiesen (40 h × 2)
    const ln = aus.find((a) => a.regel === "ln_fehlt");
    expect(ln.optionen[1].gewicht).toBeGreaterThanOrEqual(80);
    // sans écart mesuré : 1 par maillon aidé, moins ½ par charge — jamais un chiffre inventé
    const ohne = ausnahmen([fall("schicht_problem", "ailleurs")], { kette: null })[0];
    const ersatz = ohne.optionen.find((o) => o.text === "Ersatz vorschlagen");
    expect(ersatz.gewicht).toBe(ersatz.wirkung.direkt.length - 2);   // 3 maillons (2, 3, 4) + 1 via les conditions déjà comptées ; 4 charges
  });
});

describe("④ #3 · le régulateur agit à partir de l'écart, jusqu'à ce qu'il disparaisse", () => {
  const T0 = new Date("2026-12-14T08:00:00.000Z");
  const plus = (std) => new Date(T0.getTime() + std * 3600000);
  const LN = (luecke) => ({ engpass: 5, engpassLuecke: luecke, sollLuecke: luecke ? { 5: luecke } : {} });

  it("proposé → lancé → remesuré : sans recul deux jours de suite, le levier suivant ; avec recul « wirkt » ; écart nul « geschlossen »", async () => {
    await lade({ [Q1]: "an" });
    const { ausnahmen } = await import("../leitstand/ausnahmen.js");
    const S = await import("../q1Konzept/regelschleife.js");
    const aus = ausnahmen([fall("ln_fehlt", "ailleurs"), fall("schicht_problem", "ailleurs")], { kette: LN(40) });
    let s = S.schleifeSchritt(null, { kette: LN(40), aus, jetzt: T0 });
    expect(s).toMatchObject({ stand: "vorschlag", glied: 5, luecke: 40, hebel: { regel: "ln_fehlt", text: "LN vorbereiten", katalog: "f4cbdba847" }, gestartet: null });
    s = S.schleifeStarten(s, T0);
    expect(s).toMatchObject({ stand: "laeuft", start_luecke: 40 });
    s = S.schleifeSchritt(s, { kette: LN(40), aus, jetzt: plus(1) });   // relu une heure plus tard : pas une nouvelle mesure
    expect(s.stand).toBe("laeuft");
    s = S.schleifeSchritt(s, { kette: LN(40), aus, jetzt: plus(24) });
    expect(s.stand).toBe("laeuft");
    s = S.schleifeSchritt(s, { kette: LN(41), aus, jetzt: plus(48) });
    expect(s).toMatchObject({ stand: "wirkt_nicht", vorheriger: { text: "LN vorbereiten" }, hebel: { text: "Sakra erinnern" }, gestartet: null });
    expect(s.versucht).toEqual(["ln_fehlt|LN vorbereiten"]);
    s = S.schleifeSchritt(s, { kette: LN(41), aus, jetzt: plus(49) });   // pas encore lancé : la proposition reste
    expect(s).toMatchObject({ stand: "wirkt_nicht", hebel: { text: "Sakra erinnern" } });
    s = S.schleifeStarten(s, plus(50));
    s = S.schleifeSchritt(s, { kette: LN(25), aus, jetzt: plus(72) });
    expect(s).toMatchObject({ stand: "wirkt", luecke: 25, start_luecke: 41 });
    s = S.schleifeSchritt(s, { kette: { engpass: null, engpassLuecke: null }, aus: [], jetzt: plus(96) });
    expect(s).toMatchObject({ stand: "geschlossen", luecke: 0 });
    // aucune exception n'aide le goulot : le levier du profil qui tient le maillon (#10) ; tous essayés : « ohne_hebel », dit
    const nurK = ausnahmen([fall("kraftstoff_offen", "ailleurs")], { kette: LN(10) });
    const ohne = S.schleifeSchritt(null, { kette: LN(10), aus: nurK, jetzt: T0 });
    expect(ohne).toMatchObject({ stand: "vorschlag", hebel: { regel: "glied:5", text: "LN freigeben", view: "ln" } });
    const { HEBEL } = await import("../leitstand/ziele.js");
    const alle = HEBEL.lnb.map((x) => `glied:5|${x.text}`);
    expect(S.schleifeSchritt({ stand: "wirkt_nicht", glied: 5, versucht: alle }, { kette: LN(10), aus: nurK, jetzt: T0 })).toMatchObject({ stand: "ohne_hebel", hebel: null });
    // pas d'écart mesuré : rien à régler
    expect(S.schleifeSchritt(null, { kette: { engpass: null, engpassLuecke: null }, aus, jetzt: T0 }).stand).toBe("ruhig");
  });

  it("l'écran : la boucle en allemand, « Hebel starten » ; rien quand il n'y a rien à régler", async () => {
    await lade({ [Q1]: "an" });
    const { ausnahmen } = await import("../leitstand/ausnahmen.js");
    const { RegelSchleife, schleifeTexte } = await import("../q1Konzept/RegelSchleife.jsx");
    const aus = ausnahmen([fall("ln_fehlt", "ailleurs")], { kette: LN(40) });
    const html = text(r(h(RegelSchleife, { kette: LN(40), aus, onGehZu: () => {}, jetzt: T0 })));
    expect(html).toContain("Regelkreis schließt die Lücke");
    expect(html).toContain("„Nachgewiesen“ liegt 40 h unter seinem Soll.");
    expect(html).toContain("Hebel: LN vorbereiten");
    expect(html).toContain("Hebel starten");
    expect(r(h(RegelSchleife, { kette: { engpass: null, engpassLuecke: null }, aus: [], jetzt: T0 }))).toBe("");
    expect(schleifeTexte({ stand: "wirkt_nicht", glied: 5, luecke: 41, vorheriger: { text: "LN vorbereiten" }, hebel: { text: "Sakra erinnern" } }).zeilen[0])
      .toBe("„LN vorbereiten“ hat die Lücke nach zwei Messungen nicht verkleinert.");
  });

  it("clé AUS : le Leitstand ne monte pas la boucle", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    for (const f of ["leitstand/Leitstand.jsx", "premium/LeitstandPremium.jsx", "leitstandPremium/LeitstandPremium.jsx"]) {
      const src = fs.readFileSync(path.resolve(__dirname, "..", f), "utf8");
      expect(src, f).toMatch(/\{r\.bilanz \? <RegelSchleife kette=\{kette\} aus=\{aus\}/);   // r.bilanz n'existe que clé AN
    }
  });
});

describe("⑤ #10 · chaque maillon agit pour le Zwilling", () => {
  it("les 7 maillons : un levier du profil qui les tient, ligne d'action réelle allant à ce profil, ouvert dans une vraie vue", async () => {
    await lade({ [Q1]: "an" });
    const { DROLE_LABEL, ansichtenVon } = await import("../../../lib/roles.js");
    const ALLE = new Set(Object.keys(DROLE_LABEL).flatMap((d) => ansichtenVon(d)));
    const { gliedHebel, GLIED_VIEW } = await import("../q1Konzept/regelschleife.js");
    const { GLIEDER } = await import("../stundenKette.js");
    for (const g of GLIEDER) {
      const x = gliedHebel(g.nr);
      expect(x, g.label).toBeTruthy();
      expect(ALLE.has(x.view), `${g.label} → ${x.view}`).toBe(true);
      expect(x.view).toBe(GLIED_VIEW[g.nr]);
      expect(BY.get(x.katalog).art, g.label).not.toBe("meldung");
      expect(BY.get(x.katalog).v, g.label).toContain(g.profil);
    }
    // et chaque règle d'exception (les conditions, leurs modules) : chaque option est une vraie vue (banc #10 d'hier, relancé ici)
    const { OPTIONEN } = await import("../leitstand/ausnahmen.js");
    for (const liste of Object.values(OPTIONEN)) for (const [, v] of liste) expect(ALLE.has(v), v).toBe(true);
  });
});

describe("⑥ #9 · chaque décision aux bons profils : des cloches de plus routées par leur ligne", () => {
  it("clé AUS : glockeZeileQ1 = glockeZeile d'hier, pour chaque type (ancré, neuf, protégé)", async () => {
    await lade({});
    const { glockeZeileQ1, Q1_GLOCKE_ANKER } = await import("../q1Konzept/glockeAnker.js");
    const A = await import("../anker.js");
    for (const t of [...Object.keys(Q1_GLOCKE_ANKER), ...Object.keys(A.GLOCKE_ANKER), ...A.GLOCKE_GESCHUETZT, "erfunden"]) expect(glockeZeileQ1(t), t).toBe(A.glockeZeile(t));
    for (const t of Object.keys(Q1_GLOCKE_ANKER)) expect(glockeZeileQ1(t), t).toBeNull();
  });

  it("clé AN : chaque type neuf → une ligne réelle allant à un profil du bureau, jamais Lohn ; protégés et anciens inchangés", async () => {
    await lade({ [Q1]: "an" });
    const { glockeZeileQ1, Q1_GLOCKE_ANKER } = await import("../q1Konzept/glockeAnker.js");
    const A = await import("../anker.js");
    const { BUERO_PROFILE } = await import("../stand.js");
    expect(Object.keys(Q1_GLOCKE_ANKER).length).toBe(37);
    for (const [t, id] of Object.entries(Q1_GLOCKE_ANKER)) {
      expect(A.GLOCKE_ANKER[t], t).toBeUndefined();
      expect(A.GLOCKE_GESCHUETZT.includes(t) || A.GLOCKE_ZIEL_VOM_AKT.includes(t), t).toBe(false);
      expect(t).not.toMatch(/krank|lohn|azk|kraftstoff|vorschuss|urlaub|gesund|abwesen|unfall|arzt|tank|kaution/);
      const z = BY.get(id);
      expect(z, t).toBeTruthy();
      expect(z.v.some((p) => BUERO_PROFILE.includes(p)), t).toBe(true);
      expect(z.v).not.toContain("lohn");
      expect(glockeZeileQ1(t)).toBe(id);
    }
    for (const t of A.GLOCKE_GESCHUETZT) expect(glockeZeileQ1(t)).toBeNull();
    for (const t of Object.keys(A.GLOCKE_ANKER).slice(0, 30)) expect(glockeZeileQ1(t)).toBe(A.glockeZeile(t));
    // mesuré : les lignes réellement rattachées passent de 261 à 261 + les lignes neuves
    const avant = new Set([...Object.values(A.REGEL_ANKER).map((a) => a.id), ...Object.values(A.MODELL_ANKER).map((a) => (typeof a === "string" ? a : a.id)),
      ...Object.values(A.KETTEN_ANKER).map((a) => (typeof a === "string" ? a : a.id)), ...Object.values(A.GLOCKE_ANKER)]);
    const neu = new Set(Object.values(Q1_GLOCKE_ANKER).filter((id) => !avant.has(id)));
    expect(avant.size).toBeGreaterThanOrEqual(261);
    expect(neu.size).toBe(22);   // mesuré : 22 lignes neuves (37 types, plusieurs types par ligne)
  });

  it("clé AN : une cloche neuve adressée au bureau part aux profils de sa ligne (même id, même texte)", async () => {
    await lade({ [Q1]: "an" });
    const { glockenUmleiten } = await import("../ueberall.js");
    const n = { id: "ln-kw:1", typ: "ln_kw_geschlossen", an: "dispo:master", text: "Woche geschlossen" };
    const lot = glockenUmleiten([n], { fe89b54d25: { profile: ["lnb"] } }, { ersetzen: true });
    expect(lot.map((x) => x.an)).toEqual(["dispo:lnb"]);
    expect(lot[0]).toMatchObject({ id: "ln-kw:1", text: "Woche geschlossen" });
    await lade({});
    const U = await import("../ueberall.js");
    expect(U.glockenUmleiten([n], { fe89b54d25: { profile: ["lnb"] } }, { ersetzen: true })).toEqual([n]);   // clé AUS : la cloche d'hier
  });

  it("la migration 20261213740100 pose exactement les paires du client (additive : insert on conflict do nothing, aucune fonction)", async () => {
    const { Q1_GLOCKE_ANKER } = await import("../q1Konzept/glockeAnker.js");
    const sql = fs.readFileSync("supabase/migrations/20261213740100_zwilling_q1_glocke_anker.sql", "utf8");
    const json = JSON.parse(sql.slice(sql.indexOf("$q1glocke$") + 10, sql.lastIndexOf("$q1glocke$")));
    expect(Object.fromEntries(json.map((x) => [x.element, x.id]))).toEqual({ ...Q1_GLOCKE_ANKER });
    expect(json.every((x) => x.art === "glocke" && x.sicher === true)).toBe(true);
    expect(sql).toMatch(/on conflict \(art, element\) do nothing/);
    expect(sql).not.toMatch(/create (or replace )?function|drop |delete |update /i);
    expect(fs.existsSync("supabase/rollback/20261213740100_zwilling_q1_glocke_anker_inverse.sql")).toBe(true);
  });
});

describe("⑦ #21 · l'onglet Ziele : pas d'objectif sans mesure", () => {
  const WOCHE = (() => {
    const tag = (i) => ({ uhrzeit: i === 0 ? "06:00-14:00" : "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `sid-${i}` });
    const pers = ["Person A (erfunden)", "Person B (erfunden)"].map((n) => ({ perDay: { 0: { gemeldet: n, funktion: "150" } } }));
    return { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle A", "", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, i) => tag(i)), pers }] };
  })();
  const DATEN = { weeks: [WOCHE], lnState: {}, soll: { soll: [{ ziel: "glied:6", wert: 0.9, einheit: "anteil", art: "ersetzt" }], darf_regeln: true }, stand: "2026-12-13T08:00:00.000Z" };
  const KETTE = "zwilling:stundenkette_1213";

  it("clé AUS : le maillon non mesuré garde sa saisie (d'hier) ; clé AN : la raison, aucune saisie, « Wieder ableiten » reste ; un maillon mesuré garde la saisie", async () => {
    await lade({ [KETTE]: "an" });
    let M = await import("../etape7/KettenZiele.jsx");
    const z6 = M.kettenZieleRechnen(DATEN, "2026-12-10").ziele.find((z) => z.nr === 6);
    expect(z6.gemessen).toBe(false);
    const aus = r(h(M.KettenZieleAnsicht, { daten: DATEN, heute: "2026-12-10", offenStart: 6 }));
    expect(aus).toContain("zrg-eingabe");
    expect(aus).not.toContain("data-q1-ohne-messung");
    expect(r(h(M.KettenZieleAnsicht, { daten: DATEN, heute: "2026-12-10" }))).toBe(r(h(M.KettenZieleAnsicht, { daten: DATEN, heute: "2026-12-10", offenStart: null })));
    await lade({ [KETTE]: "an", [Q1]: "an" });
    M = await import("../etape7/KettenZiele.jsx");
    const an = r(h(M.KettenZieleAnsicht, { daten: DATEN, heute: "2026-12-10", offenStart: 6 }));
    expect(an).toContain("data-q1-ohne-messung");
    expect(an).not.toContain("zrg-eingabe");
    expect(an).toContain("Kein Soll ohne Messung — es lässt sich festlegen, sobald eine Woche gemessen ist.");
    expect(an).toContain("Wieder ableiten");
    const gemessen = M.kettenZieleRechnen(DATEN, "2026-12-10").ziele.find((z) => z.gemessen && z.soll);
    expect(gemessen).toBeTruthy();
    expect(r(h(M.KettenZieleAnsicht, { daten: DATEN, heute: "2026-12-10", offenStart: gemessen.nr }))).toContain("zrg-eingabe");
  });

  it("clé AN : un refus 23514 du serveur se lit en allemand, sans code", async () => {
    await lade({ [KETTE]: "an", [Q1]: "an" });
    const src = fs.readFileSync("src/modules/zwillingRegler/etape7/KettenZiele.jsx", "utf8");
    expect(src).toMatch(/x\.code === "23514" && q1KonzeptAn\(\) \? Q1_OHNE_MESSUNG : refusText\(x\)/);
    const sql = fs.readFileSync("supabase/migrations/20261213740200_zwilling_q1_soll_garde.sql", "utf8");
    expect(sql).toMatch(/p_ziel like 'bedingung:%'[\s\S]*errcode = '23514'/);
  });
});

