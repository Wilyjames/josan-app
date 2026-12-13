// ============================================================
//  Z1 · D1 (13.12.2026) — BANC « ZWILLING PREMIUM ÜBERALL » (clé zwilling:premium_ueberall_1213).
//   ① les pièces communes : un « non mesuré » ne s'affiche jamais comme 0 ; statut = forme + couleur + mot
//   ② AUS = hier : chaque écran branché rend le rendu d'hier (aucune classe zp-, aucune feuille zp)
//   ③ AN : chaque écran passe au langage commun (racine .zp, en-tête, chiffre fort, action principale)
//   ④ textes : allemand, aucun <select>, aucun champ date, aucun texte technique ; App.jsx et Lage.jsx intouchés
//  Données INVENTÉES, aucune personne réelle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const WURZEL = path.resolve(__dirname, "../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const P = { "zwilling:premium_ueberall_1213": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const sauber = (html) => {
  expect(html).not.toMatch(/<select|type="date"|undefined|NaN|null|\[object/);
  expect(html).not.toMatch(/Error|error|fehler:|42501|PGRST|rpc|tagesbericht_/);
};

describe("① les pièces communes", () => {
  it("ZpZahl / ZpHeld : wert null → « nicht gemessen », jamais 0 ; un vrai 0 reste 0", async () => {
    await lade({});
    const T = await import("../premium/Teile.jsx");
    const leer = r(h("ul", null, h(T.ZpZahl, { label: "Bei dir", wert: null })));
    expect(leer).toContain("nicht gemessen");
    expect(leer).toContain('data-ton="ungemessen"');
    expect(leer).not.toMatch(/>0</);
    const held = r(h(T.ZpHeld, { wert: undefined, einheit: "h", label: "blockiert" }));
    expect(held).toContain("nicht gemessen");
    expect(held).not.toMatch(/>0 h</);
    expect(r(h("ul", null, h(T.ZpZahl, { label: "x", wert: 0, ton: "ok" })))).toContain(">0<");
  });
  it("ZpStatus : chaque état a sa FORME (svg distinct) et sa couleur (data-stand)", async () => {
    await lade({});
    const T = await import("../premium/Teile.jsx");
    const { ZP_STAENDE } = await import("../premium/zahl.js");
    const formen = ZP_STAENDE.map((s) => r(h(T.ZpStatus, { stand: s }, "x")));
    expect(new Set(formen.map((f) => f.replace(/data-stand="[^"]*"/, ""))).size).toBe(ZP_STAENDE.length);
    for (const [i, s] of ZP_STAENDE.entries()) expect(formen[i]).toContain(`data-stand="${s}"`);
  });
  it("la feuille zp n'emploie que les jetons de l'app et l'échelle de police", async () => {
    const { ZP_CSS } = await import("../premium/stil.js");
    for (const [, v] of ZP_CSS.matchAll(/font-size:([^;}]+)/g)) expect(v).toMatch(/^(var\(--fs-[a-z0-9]+\)|38px|inherit)$/);
    expect([...new Set(ZP_CSS.match(/#[0-9a-f]{3,8}\b/gi) || [])]).toEqual([]);   // aucune couleur en dur : le voile prend --schleier
  });
  it("ZP_CSS se lit sans faute : accolades et parenthèses équilibrées, aucune déclaration coupée, aucun sélecteur répété", async () => {
    const { ZP_CSS } = await import("../premium/stil.js");
    const css = ZP_CSS.replace(/\/\*[\s\S]*?\*\//g, "");
    let tiefe = 0;
    for (const c of css) { if (c === "{") tiefe += 1; if (c === "}") tiefe -= 1; expect(tiefe).toBeGreaterThanOrEqual(0); }
    expect(tiefe).toBe(0);
    const bloecke = [...css.matchAll(/([^{}]*)\{([^{}]*)\}/g)];
    expect(bloecke.length).toBeGreaterThan(100);
    for (const [, sel, body] of bloecke) {
      expect(sel.trim(), body).not.toBe("");
      for (const d of body.split(";").map((x) => x.trim()).filter(Boolean)) {
        expect(d, `${sel.trim()} { ${body} }`).toMatch(/^-{0,2}[a-z][a-z0-9-]*\s*:\s*\S/);
        expect((d.match(/\(/g) || []).length, d).toBe((d.match(/\)/g) || []).length);
      }
    }
    // la règle tronquée du 13.12 (lignes 66-68) : la valeur d'un maillon n'est rouge que si le maillon perd
    expect(css).not.toMatch(/(^|\n)\.zp-glied-wert\{color:var\(--st-gefahr\)\}/);
    expect(css).toContain(".zp-glied[data-stand=ok] .zp-glied-wert{color:var(--st-ok)}");
    expect(css).toContain(".zp-glied[data-stand=warn] .zp-glied-wert{color:var(--st-warn)}");
    expect(css).toContain(".zp-glied[data-stand=gefahr] .zp-glied-wert{color:var(--st-gefahr)}");
    const oben = [...css.matchAll(/(?:^|\n)([^@\n{}][^{}]*)\{/g)].map((m) => m[1].trim());
    const doppelt = oben.filter((x, i) => oben.indexOf(x) !== i && !x.startsWith("@"));
    expect(doppelt.filter((x) => x === ".zp-kette-legende" || x.includes("zp-glied[data-stand=gefahr] .zp-kette-legende"))).toEqual([]);
  });
});

describe("Mitarbeiter : bande et tiroir « Mein Zwilling » (raccord7/MaZwilling.jsx)", () => {
  const F = (id, titel, ton, am) => ({ id, bereich: "x", titel, detail: "15.12.2026", zustand: "offen", ton, am, wer: am === "ma" ? "Du" : "Büro", seit: "2026-12-12" });
  const SCH = F("schicht:1", "Schicht bestätigen", "orange", "ma");
  const S = { schicht: [SCH], aufgaben: [SCH, F("dok:1", "Unterweisung", "orange", "ma")], betrifft: [F("u1", "Urlaub", "blau", "buero")], naechste: SCH, nichtLesbar: ["Abläufe"], laedt: 0 };
  const N = { datum: "2026-12-15", baustelle: "Baustelle Nord", uhrzeit: "07:00-15:30" };
  it("AUS : le rendu d'hier (mzw-), aucune pièce zp", async () => {
    await lade({ "zwilling:raccord_7_1213": "an" });
    const { MaZwillingDarstellung } = await import("../raccord7/MaZwilling.jsx");
    const html = r(h(MaZwillingDarstellung, { s: S, naechste: N }));
    expect(html).toContain('class="mzw no-print"');
    expect(html).not.toContain("zp-");
  });
  it("AN : chiffre fort (prochaine Schicht), deux compteurs, UNE action principale ; état de chargement = « nicht gemessen », jamais 0", async () => {
    await lade({ "zwilling:raccord_7_1213": "an", ...P });
    const { MaZwillingDarstellung } = await import("../raccord7/MaZwilling.jsx");
    const html = r(h(MaZwillingDarstellung, { s: S, naechste: N }));
    expect(html).toContain('class="zp"');
    expect(html).toContain("Di 15.12.");
    expect(html).toMatch(/Bei dir<\/span><b>2<\/b>/);
    expect(html.match(/data-art="prim"/g)).toHaveLength(1);
    sauber(html);
    const laden = r(h(MaZwillingDarstellung, { s: null, naechste: N }));
    expect(laden).toContain("nicht gemessen");
    expect(laden).not.toMatch(/<b>0<\/b>/);
  });
  it("AN, tiroir : la tâche de la Schicht n'est plus répétée dans « Bei dir » ; « nicht lesbar » dit en clair", async () => {
    await lade({ "zwilling:raccord_7_1213": "an", ...P });
    const { MaZwillingDarstellung } = await import("../raccord7/MaZwilling.jsx");
    const html = r(h(MaZwillingDarstellung, { s: S, naechste: N, offen: true }));
    expect(html.match(/data-faden="schicht:1"/g)).toHaveLength(1);
    expect(html).toContain("Abläufe: gerade nicht lesbar");
    expect(html).not.toContain("Betrag");
    sauber(html);
  });
  it("carte sans fonction (MeinZwillingPlatz) : AUS = mx-card d'hier ; AN = la même vérité en premium", async () => {
    const karte = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:mein_zwilling_ma_1205": "an" };
    await lade(karte);
    let M = await import("../../maHeute/components/MeinZwillingPlatz.jsx");
    expect(r(h(M.default))).toContain("mx-card mzma");
    await lade({ ...karte, ...P });
    M = await import("../../maHeute/components/MeinZwillingPlatz.jsx");
    const html = r(h(M.default));
    expect(html).toContain('class="zp"');
    expect(html).toContain("Dir ist keine Funktion zugeordnet.");
    sauber(html);
  });
});

describe("Mein digitaler Zwilling · Verteilung nach Katalog (VerteilungRegler.jsx)", () => {
  const V = (profil, vertretung, abwesend) => ({ profil, vertretung, abwesend, konten: 1 });
  const START = { zeilen: [{ id: "z1", d: "planung", m: "Plan", b: "Wochenplan", e: "Plan senden", fr: "", art: "aktion", v: ["einsatzleiter"], herkunft: "inhaberin", geaendert_am: null }],
    vertretungen: [V("qm", null, true), V("fuhrpark", "einsatzleiter", true), V("lohn", null, false), V("material", null, false)], verlauf: [], darf_regeln: true };
  it("AUS : la carte et le panneau d'hier (zvr-), aucune pièce zp", async () => {
    await lade({ "zwilling:katalog_verteilung_1213": "an" });
    const M = await import("../components/VerteilungRegler.jsx");
    expect(r(h(M.VerteilungKarte))).toContain('class="zvr-karte"');
    const p = r(h(M.VerteilungPanel, { start: START }));
    expect(p).toContain('class="zvr-zahlen"');
    expect(p).not.toContain("zp-");
  });
  it("AN : carte = en-tête + action principale ; panneau = tuiles chiffrées, dont « Heute ohne Vertretung » en danger", async () => {
    await lade({ "zwilling:katalog_verteilung_1213": "an", ...P });
    const M = await import("../components/VerteilungRegler.jsx");
    const k = r(h(M.VerteilungKarte));
    expect(k).toContain('class="zp"');
    expect(k).toContain('data-geste="verteilung-oeffnen"');
    const p = r(h(M.VerteilungPanel, { start: START }));
    expect(p).not.toContain('class="zvr-zahlen"');
    expect(p).toMatch(/Heute ohne Vertretung<\/span><b>1<\/b>/);
    expect(p).toContain('data-ton="gefahr"');
    sauber(p.replace(/<style>[\s\S]*?<\/style>/g, ""));
  });
  it("AN, onglet Vertretung : ce qui brûle en tête, puis le réglé, et « keine Vertretung » ×n replié en UNE ligne", async () => {
    await lade({ "zwilling:katalog_verteilung_1213": "an", ...P });
    const G = await import("../premium/VerteilungPremium.jsx");
    const html = r(h(G.VertretungGruppen, { liste: START.vertretungen, karten: (l) => h("ul", null, l.map((x) => h("li", { key: x.profil, "data-p": x.profil }, x.profil))) }));
    const pos = (p) => html.indexOf(`data-p="${p}"`);
    expect(pos("qm")).toBeLessThan(pos("fuhrpark"));
    expect(pos("fuhrpark")).toBeLessThan(pos("lohn"));
    expect(html).toMatch(/<details class="zp-ruhig"[^>]*><summary>.*2<\/span>Profile ohne eingetragene Vertretung/);
  });
});

describe("Lage · Mein Regelkreis (etape4/ProfilRegelkreis.jsx) et Dein Gewicht (raccord7/ZwillingAccueil.jsx)", () => {
  const A = (regel, text, extra = {}) => ({ id: regel + (extra.n || ""), regel, text, rang: 1, aktion: { view: "plan" }, ...extra });
  const K = { gelesen: true, stumm: [], aufgaben: [A("schicht_problem", "Schicht ohne Besetzung", { anzahl: 2 }), A("einweisung_fehlt", "Einweisung fehlt"), A("schicht_unbestaetigt", "Schicht unbestätigt", { anzahl: 3 })] };
  it("AUS : le Regelkreis d'hier (zpr-)", async () => {
    await lade({ "zwilling:profil_regelkreis_1213": "an" });
    const { default: PR } = await import("../etape4/ProfilRegelkreis.jsx");
    const html = r(h(PR, { drole: "einsatzleiter", kompass: K, onGehZu: () => {} }));
    expect(html).toContain("zpr-karte");
    expect(html).not.toContain("zp-");
  });
  it("AN : un chiffre fort, la chaîne avec SES maillons (aria-current), UNE action principale ; non lu = « nicht gemessen », jamais 0", async () => {
    await lade({ "zwilling:profil_regelkreis_1213": "an", ...P });
    const { default: PR } = await import("../etape4/ProfilRegelkreis.jsx");
    const html = r(h(PR, { drole: "einsatzleiter", kompass: K, onGehZu: () => {} }));
    expect(html).toContain('class="zp"');
    expect(html).toMatch(/<b data-ton="gefahr">≈ 48 h<\/b>/);
    expect(html.match(/aria-current="step"/g)).toHaveLength(3);
    expect(html.match(/data-art="prim"/g)).toHaveLength(1);
    expect(html).toContain("Schicht unbestätigt (3)");
    sauber(html);
    const leer = r(h(PR, { drole: "einsatzleiter", kompass: { gelesen: false, aufgaben: [], stumm: [] }, onGehZu: () => {} }));
    expect(leer).toContain("nicht gemessen");
    expect(leer).not.toMatch(/>0 h</);
    expect(leer).not.toContain("Alles erledigt");
  });
  it("AN : « Alles erledigt » seulement si c'est vrai ; une condition (Kraftstoff) se dit par sa puce, pas par une chaîne", async () => {
    await lade({ "zwilling:profil_regelkreis_1213": "an", ...P });
    const { default: PR } = await import("../etape4/ProfilRegelkreis.jsx");
    const k = r(h(PR, { drole: "kraftstoff", kompass: { gelesen: true, aufgaben: [], stumm: [] } }));
    expect(k).toContain("Bedingung: Kraftstoff");
    expect(k).not.toContain("zp-kette");
  });
  it("Dein Gewicht : AUS = trois tuiles d'hier ; AN = UNE part en chiffre fort, plus de « ≈ 48 h » répété ×3", async () => {
    const W = { jetzt: "2026-12-13T08:00:00.000Z", tauschOffen: [], bestaetigungOffen: 4, problemSchichten: [] };
    await lade({ "zwilling:raccord_7_1213": "an" });
    let Z = await import("../raccord7/ZwillingAccueil.jsx");
    const st = await import("../raccord7/stimme.js");
    const g = st.profilGewicht({ profil: "einsatzleiter", welt: W });
    expect(r(h(Z.GewichtKarte, { drole: "einsatzleiter", g }))).toContain("zac-zahlen");
    await lade({ "zwilling:raccord_7_1213": "an", ...P });
    Z = await import("../raccord7/ZwillingAccueil.jsx");
    const html = r(h(Z.GewichtKarte, { drole: "einsatzleiter", g }));
    expect(html).toContain('class="zp"');
    expect(html).not.toContain("zac-zahlen");
    expect((html.match(/zp-held/g) || []).length).toBe(1);
    const nie = r(h(Z.GewichtKarte, { drole: "einsatzleiter", g: { gelesen: false, glied: "" } }));
    expect(nie).toContain("noch nicht gelesen");
    expect(nie).not.toMatch(/>0 ?%?</);
    sauber(html);
  });
});

describe("Lage · Ablauf-Kontrolle (etape6/components/AblaufKontrolle.jsx)", () => {
  const B = (art, kette, nr, extra = {}) => ({ art, kette_id: kette, name: "Abwesenheit · Ersatz finden", nr, anzahl: 3, titel: "Ersatz suchen", traeger: { art: "person", profil: "fuhrpark" }, ursachen: [{ art: "start", am: "2026-12-04T07:00:00Z" }], ...extra });
  const VOLL = { gelesen: true, befunde: [B("verspaetet", "k1", 2, { tage: 3, frist: "2026-12-10" }), B("ohne_vertretung", "k1", 2), B("uebersprungen", "k2", 1)] };
  it("AUS : la carte d'hier (z6k-), une carte par constat", async () => {
    await lade({ "zwilling:ablauf_kontrolle_1213": "an" });
    const { default: AK } = await import("../etape6/components/AblaufKontrolle.jsx");
    const html = r(h(AK, { start: VOLL, lesen: async () => VOLL }));
    expect(html).toContain("z6k-kopf");
    expect(html.match(/class="z6k-li"/g)).toHaveLength(3);
  });
  it("AN : un Schritt = UNE ligne (ses deux constats en statuts), un chiffre fort, trois tuiles", async () => {
    await lade({ "zwilling:ablauf_kontrolle_1213": "an", ...P });
    const { default: AK } = await import("../etape6/components/AblaufKontrolle.jsx");
    const html = r(h(AK, { start: VOLL, lesen: async () => VOLL }));
    expect(html).toContain('class="zp"');
    expect(html.match(/class="zp-zeile"|class="zp-zeile" /g) || html.match(/data-kette=/g)).toHaveLength(2);
    expect(html).toContain('data-befund="verspaetet ohne_vertretung"');
    expect(html).toMatch(/<b data-ton="gefahr">2<\/b><span>Schritte außer Plan/);
    sauber(html);
  });
  it("AN : repos = « im Plan » (vrai 0), échec = message clair + « Erneut laden », en cours = jamais 0", async () => {
    await lade({ "zwilling:ablauf_kontrolle_1213": "an", ...P });
    const { default: KP } = await import("../premium/KontrollePremium.jsx");
    expect(r(h(KP, { d: { gelesen: true, befunde: [] }, laden: () => {} }))).toContain("Alle laufenden Abläufe sind im Plan.");
    const f = r(h(KP, { d: { fehler: true, code: "PGRST" }, laden: () => {} }));
    expect(f).toContain("Die Abläufe konnten nicht geprüft werden.");
    expect(f).toContain('data-geste="zp-erneut"');
    expect(f).not.toContain("PGRST");
    expect(r(h(KP, { d: null, laden: () => {} }))).not.toMatch(/>0</);
  });
});

describe("Lage · Vorausblick (etape6/components/Vorausblick.jsx)", () => {
  const W = (kw, bedarf, kapazitaet, extra = {}) => ({ isoJahr: 2026, kw, bedarf, kapazitaet, defizit: Math.max(0, bedarf - kapazitaet), ton: bedarf > kapazitaet ? "gefahr" : "ok", funktionen: [{ funktion: "SAKRA" }], ...extra });
  const VOLL = { abdeckung: { stand: "gemessen", fehlend: ["verf"], wochen: [W(51, 10, 6), W(52, 8, 8)] }, ablauf: { stand: "gemessen", schichten: 4, treffer: [{ id: "a1", stueck: "G1-Untersuchung", gueltigBis: "2026-12-18", schichten: 4, ersteTag: "2026-12-21" }] } };
  it("AUS : la carte d'hier (z6v-)", async () => {
    await lade({ "zwilling:ablauf_kontrolle_1213": "an" });
    const { default: VB } = await import("../etape6/components/Vorausblick.jsx");
    const html = r(h(VB, { start: VOLL }));
    expect(html).toContain("z6v-kopf");
    expect(html).not.toContain("zp-");
  });
  it("AN : la plus grande lacune en chiffre fort, les KW en tuiles de statut ; « teilweise gemessen » jamais lu comme 0", async () => {
    await lade({ "zwilling:ablauf_kontrolle_1213": "an", ...P });
    const { default: VB } = await import("../etape6/components/Vorausblick.jsx");
    const html = r(h(VB, { start: VOLL }));
    expect(html).toMatch(/<b data-ton="gefahr">−4<\/b><span>größte Lücke · KW 51/);
    expect(html).toContain("Teilweise gemessen");
    expect(html).not.toContain("alle Wochen gedeckt");
    sauber(html);
    const nie = r(h(VB, { start: { abdeckung: { stand: "nicht_gemessen", wochen: [] }, ablauf: { stand: "nicht_gemessen", treffer: [] } } }));
    expect(nie).toContain("Nicht gemessen");
    expect(nie).not.toMatch(/>0</);
  });
  it("AN + zwilling:alle_sinne_1213 : l'enveloppe LV et l'inhabituel en premium ; sans eux, rien de plus", async () => {
    await lade({ "zwilling:ablauf_kontrolle_1213": "an", "zwilling:alle_sinne_1213": "an", ...P });
    const { default: VB } = await import("../etape6/components/Vorausblick.jsx");
    const SINNE = { ...VOLL, lv: { stand: "gemessen", alarme: [{ id: "p1:l2", titel: "Projekt (erfunden) · Los 2: erschöpft", prioritaet: "kritisch" }, { id: "p2:l1", titel: "Projekt B (erfunden) · Los 1: Prognose", geschaetzt: true }] },
      ungewoehnlich: { stand: "gemessen", ausreisser: [{ titel: "KW 50", wert: 48, richtung: "hoch" }], roh: { median: 20.5 } } };
    const html = r(h(VB, { start: SINNE }));
    sauber(html);
    expect(html).toContain('data-anker="zwilling.vorausblick.lv"');
    expect(html).toContain('data-lv="p1:l2"');
    expect(html).toContain("erschöpft");
    expect(html).toContain("Hochrechnung bis Projektende");
    expect(html).toContain('data-anker="zwilling.vorausblick.ungewoehnlich"');
    expect(html).toContain("deutlich mehr als üblich");
    expect(html).toContain("üblich 20,5");
    const kurz = r(h(VB, { start: { ...VOLL, lv: { stand: "nicht_gemessen", alarme: [] }, ungewoehnlich: { stand: "zu_wenig_verlauf", punkte: 3, mindestens: 5, ausreisser: [] } } }));
    expect(kurz).toContain("Die Projekte sind nicht geladen.");
    expect(kurz).toContain("Zu wenig Verlauf für einen Vergleich");
    expect(r(h(VB, { start: VOLL }))).not.toContain("zwilling.vorausblick.lv");
  });
});

describe("Raccords 3 et 6 (r36/*.jsx) : Wirkung, Erfahrung, Lücke, Radar, Gerettete Stunden", () => {
  it("AUS : les cartes z36- d'hier", async () => {
    await lade({ "zwilling:raccord_36_1213": "an" });
    const L = await import("../r36/LehrenNebenan.jsx");
    const R = await import("../r36/RadarKurzKarte.jsx");
    expect(r(h(L.LehrenKarte, { r: { stand: "gelesen", treffen: [], unklar: 0 } }))).toContain("z36-karte");
    expect(r(h(R.default, { recht: true, r: { gelesen: true, gemessen: true, score: 78, luecken: 4, schwaechste: [{ bezeichnung: "Baustelle Ost", score: 50 }] } }))).toContain("z36-karte");
  });
  it("AN, Wirkung : les axes « gleich für alle am Ort » dits UNE fois, pas sous chaque candidat ; le premier porte l'action principale", async () => {
    await lade({ "zwilling:raccord_36_1213": "an", ...P });
    const { default: WP } = await import("../premium/WirkungPremium.jsx");
    const ort = { key: "lv", text: "LV-Rahmen fast ausgeschöpft", stand: "minus", ort: true };
    const liste = [1, 2, 3].map((n) => ({ name: `Testperson ${n}`, rang: n, grund: "Vorne · Ort gilt für alle gleich", achsen: [{ key: "weg", text: "Kurzer Weg", stand: "plus" }, ort] }));
    const html = r(h(WP, { liste, onEinplanen: () => {} }));
    expect(html.match(/LV-Rahmen fast ausgeschöpft/g)).toHaveLength(1);
    expect(html.match(/Kurzer Weg/g)).toHaveLength(3);
    expect(html.match(/data-art="prim"/g)).toHaveLength(1);
    expect(html).not.toContain("Ort gilt für alle gleich");
  });
  it("AN, Radar et Gerettete Stunden : chiffre fort ; non lu = « nicht gemessen », jamais 0 %", async () => {
    await lade({ "zwilling:raccord_36_1213": "an", ...P });
    const R = await import("../r36/RadarKurzKarte.jsx");
    const html = r(h(R.default, { recht: true, r: { gelesen: true, gemessen: true, score: 78, luecken: 4, schwaechste: [{ bezeichnung: "Baustelle Ost", score: 50 }] }, onGehZu: () => {} }));
    expect(html).toMatch(/<b data-ton="gefahr">50 %<\/b>/);
    const nie = r(h(R.default, { recht: true, r: { gelesen: false } }));
    expect(nie).toContain("nicht gemessen");
    expect(nie).not.toMatch(/>0 ?%</);
    const B = await import("../r36/BilanzStunden.jsx");
    const g = r(h(B.default, { bilanz: { angenommen: { gelesen: false } }, vorher: null }));
    expect(g).toContain("nicht gemessen");
    expect(g).not.toMatch(/>0</);
    sauber(html); sauber(g);
  });
});

describe("Bande Zwilling des modules (etape5/ZwillingModulBand.jsx)", () => {
  const fall = (id, x = {}) => ({ id, regel: "einweisung_fehlt", schwere: "orange", impakt: "sicherheit", text: "Einweisung fehlt",
    ursache: "Für die Schicht ist keine Einweisung eingetragen.", ziel: "plan", anker: "plan.x", anzahl: 1, beleg: {}, nichtGemessen: false, ...x });
  it("AUS : la bande d'hier (zmb-)", async () => {
    await lade({ "zwilling:modul_band_1213": "an" });
    const { default: B } = await import("../etape5/ZwillingModulBand.jsx");
    const html = r(h(B, { view: "plan", drole: "einsatzleiter", faelle: [fall("a")] }));
    expect(html).toContain("zmb-kopf");
    expect(html).not.toContain("zp-");
  });
  it("AN : chiffres en tuiles, UNE action principale, statut par forme ; le compte d'un fait dit « ×n », plus une pastille « 1 » ambiguë", async () => {
    await lade({ "zwilling:modul_band_1213": "an", ...P });
    const { default: B } = await import("../etape5/ZwillingModulBand.jsx");
    const html = r(h(B, { view: "plan", drole: "einsatzleiter", faelle: [fall("a", { anzahl: 3 }), fall("b", { schwere: "rot", text: "Schicht ohne Besetzung" })], listeOffen: true }));
    expect(html).toContain('class="zp"');
    expect(html.match(/data-art="prim"/g)).toHaveLength(1);
    expect(html).toContain("Einweisung fehlt ×3");
    expect(html).toContain('data-stand="gefahr"');
    sauber(html);
  });
  it("AN, écran de paie : avancement seul — ni heures, ni compte, ni objet", async () => {
    await lade({ "zwilling:modul_band_1213": "an", ...P });
    const { default: B } = await import("../etape5/ZwillingModulBand.jsx");
    const html = r(h(B, { view: "lohnmonat", drole: "lohn", faelle: [fall("l", { ziel: "lohnmonat", regel: "monat_nicht_abschliessbar", text: "Monat nicht abschließbar", anzahl: 7, baustelle: "B", sid: "s1" })], listeOffen: true }));
    expect(html).not.toContain("×7");
    expect(html).not.toContain("Stunden im Spiel");
    expect(html).not.toContain("Verbunden");
  });
});

describe("Tiroir du Josan-Knopf : la voix du Zwilling (etape5/ZwillingStimme.jsx, raccord7/StimmeGesamt.jsx)", () => {
  const BAND = { anzahl: 3, stunden: 16, ungemessen: 1, schwere: "rot", modul: "Einsatzsteuerung", satz: "Wochenplan", schutz: null,
    beste: { id: "a", regel: "schicht_problem", text: "Schicht ohne Besetzung", ursache: "Für die Schicht fehlt eine Person.", anker: "plan.x", beleg: {} } };
  it("AUS : la section d'hier (zst-)", async () => {
    await lade({ "zwilling:modul_band_1213": "an" });
    const { default: S } = await import("../etape5/ZwillingStimme.jsx");
    expect(r(h(S, { stand: { view: "plan", band: BAND }, onGehZu: () => {} }))).toContain("zst-satz");
  });
  it("AN : en-tête, UN chiffre fort, heures et non-mesuré en statuts, l'action principale avec son pourquoi", async () => {
    await lade({ "zwilling:modul_band_1213": "an", ...P });
    const { default: S } = await import("../etape5/ZwillingStimme.jsx");
    const html = r(h(S, { stand: { view: "plan", band: BAND }, onGehZu: () => {} }));
    expect(html).toContain('class="zp"');
    expect(html).toMatch(/<b data-ton="gefahr">3<\/b>/);
    expect(html).toContain("16 h im Spiel");
    expect(html).toContain('data-stand="ungemessen"');
    expect(html.match(/data-art="prim"/g)).toHaveLength(1);
    sauber(html);
  });
});

describe("Aperçu d'impact (etape5/ImpaktVorschau.jsx)", () => {
  const ANTRAG = { id: "u1", typ: "urlaub", name: "Testperson A", von: "2026-12-15", bis: "2026-12-18" };
  const EIN = [{ baustelle: "Baustelle Nord", datum: "2026-12-15", uhrzeit: "07:00-15:30" }, { baustelle: "Baustelle Ost", datum: "2026-12-17", uhrzeit: "22:00-06:00" }];
  it("AUS : le volet d'hier (ziv-)", async () => {
    await lade({ "zwilling:raccord_7_1213": "an" });
    const { default: I } = await import("../etape5/ImpaktVorschau.jsx");
    const html = r(h(I, { geste: "urlaub", antrag: ANTRAG, einsaetze: EIN, welt: {}, profil: "verwaltung", lektionen: [] }));
    expect(html).toContain("ziv-sum");
    expect(html).not.toContain("zp-");
  });
  it("AN : toujours replié sous le bouton, les chiffres en statuts ; rien n'écrit (aucun bouton dans l'aperçu)", async () => {
    await lade({ "zwilling:raccord_7_1213": "an", ...P });
    const { default: I } = await import("../etape5/ImpaktVorschau.jsx");
    const html = r(h(I, { geste: "urlaub", antrag: ANTRAG, einsaetze: EIN, welt: {}, profil: "verwaltung", lektionen: [] }));
    expect(html).toMatch(/^<details class="zp zp-impakt no-print"/);
    expect(html).not.toMatch(/<details[^>]* open/);
    expect(html).toContain("2 Schichten");
    expect(html).not.toContain("<button");
    sauber(html);
  });
});

describe("Kompass (components/Kompass.jsx)", () => {
  const KA = (id, schwere, extra = {}) => ({ id, regel: "r" + id, text: `Aufgabe ${id}`, schwere, ic: "•", aktion: { view: "plan", anker: null }, verantwortlichLabel: "Einsatzleitung", frist: "2026-12-15", abschluss: "Erledigt.", ...extra });
  const K = { gelesen: true, ohneVerantwortlichen: 1, ohneFrist: 1, aufgaben: [KA("1", "rot", { anzahl: 2 }), KA("2", "orange", { verantwortlichFehlt: true, fristFehlt: true })], vertagt: [KA("3", "info")], stumm: [] };
  it("AUS : le Kompass d'hier (kp-)", async () => {
    await lade({});
    const { default: Ko } = await import("../../../components/Kompass.jsx");
    expect(r(h(Ko, { kompass: K, onGehZu: () => {} }))).toContain('class="kp"');
  });
  it("AN : un chiffre fort, une ligne par tâche, UN « Öffnen » principal, le manque en pointillés ; non lu = « nicht gemessen », jamais 0", async () => {
    await lade(P);
    const { default: Ko } = await import("../../../components/Kompass.jsx");
    const html = r(h(Ko, { kompass: K, onGehZu: () => {}, onVertagen: () => {}, onAblehnen: () => {} }));
    expect(html).toContain('class="zp"');
    expect(html).toMatch(/<b data-ton="gefahr">2<\/b><span>offene Entscheidungen/);
    expect(html.match(/data-art="prim"/g)).toHaveLength(1);
    expect(html).toContain("Aufgabe 1 ×2");
    expect(html).toContain('data-anker="kompass-ohne-verantwortlichen"');
    expect(html).toContain("vertagte Entscheidung");
    sauber(html);
    const nie = r(h(Ko, { kompass: { gelesen: false } }));
    expect(nie).toContain("nicht gemessen");
    expect(nie).not.toMatch(/>0</);
  });
});

describe("Mein digitaler Zwilling, vue Büro hors Fokus (tagesbericht/components/MeinZwilling.jsx)", () => {
  const D = { heute: "2026-12-13", schritte_gelesen: true, funktionen: [{ funktion_id: "f1", name: "Disposition Nord", als: "titular" }],
    schritte: [{ aufgabe_id: "s1", name: "Neue Baustelle", nr: 2, anzahl: 5, titel: "Team einplanen", funktion: "Disposition Nord", frist: "2026-12-12", naechster: { name: "Einsatzplanung Ost", funktion_id: "f2" } }],
    auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };
  const PROPS = { ich: { kontoId: "k", name: "", drole: "einsatzleiter" }, heute: "2026-12-13", lesen: async () => D, gesten: { weitergeben: async () => ({}) }, uebernehmen: async () => ({}) };
  const KARTE = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an" };
  it("AUS : le rendu d'hier (tb-mz)", async () => {
    await lade(KARTE);
    const { default: MZ } = await import("../../tagesbericht/components/MeinZwilling.jsx");
    expect(r(h(MZ, { ...PROPS, start: D }))).toContain("tb-mz-kopf");
  });
  it("AN : chiffre fort, UNE action principale (le premier Schritt), rubriques vides repliées en une ligne (plus de « Kein … » ×3)", async () => {
    await lade({ ...KARTE, ...P });
    const { default: MZ } = await import("../../tagesbericht/components/MeinZwilling.jsx");
    const html = r(h(MZ, { ...PROPS, start: D }));
    expect(html).toContain('class="zp"');
    expect(html.match(/data-art="prim"/g)).toHaveLength(1);
    expect(html).not.toContain("Kein Auftrag für deine Funktionen");
    expect(html).toContain("Aufträge · Signale");
    sauber(html);
  });
  it("AN : échec = message clair + « Erneut laden », jamais le mot brut du serveur ; chargement ≠ 0", async () => {
    await lade({ ...KARTE, ...P });
    const { MeinZwillingD1Tor } = await import("../premium/MeinZwillingD1.jsx");
    const f = r(h(MeinZwillingD1Tor, { daten: { fehler: "PGRST116 permission denied" }, istFehler: (x) => !!x.fehler, laden: async () => {}, setLaeuft: () => {}, titel: "Mein digitaler Zwilling", satz: "" }));
    expect(f).toContain("konnte nicht gelesen werden");
    expect(f).toContain('data-geste="zp-erneut"');
    expect(f).not.toContain("PGRST");
    expect(r(h(MeinZwillingD1Tor, { daten: null, istFehler: () => false, titel: "x", satz: "" }))).not.toMatch(/>0</);
  });
  it("AN, sous la clé Fokus (HOTFIX 2) : « Was bei dir liegt » passe avant ce rendu", async () => {
    await lade({ ...KARTE, ...P, "zwilling:mein_fokus_1208": "an" });
    const { default: MZ } = await import("../../tagesbericht/components/MeinZwilling.jsx");
    const html = r(h(MZ, { ...PROPS, start: D }));
    expect(html).not.toContain('data-zp="1213"');
  });
});

describe("Bilanz der Woche (smart/components/BilanzSchirm.jsx)", () => {
  const B = { stand: "gemessen", vollstaendig: true, zeitraum: { von: "2026-12-07", bis: "2026-12-13" },
    angenommen: { gelesen: true, liste: [{ id: "a1", text: "Schicht ohne Besetzung" }] }, verschwunden: { gelesen: true, liste: [] },
    vertagt: { gelesen: true, liste: [] }, abgelehnt: { gelesen: true, liste: [] }, geschlossen: { gelesen: false, liste: [] } };
  it("AUS : l'écran d'hier (bz)", async () => {
    await lade({});
    const { default: BS } = await import("../../smart/components/BilanzSchirm.jsx");
    expect(r(h(BS, { bilanz: B }))).toContain('class="bz card"');
  });
  it("AN : cinq tuiles (liste non lue = « nicht gemessen », jamais 0), les listes vides en UNE ligne (plus de « Nichts in diesem Zeitraum » ×3)", async () => {
    await lade(P);
    const { default: BS } = await import("../../smart/components/BilanzSchirm.jsx");
    const html = r(h(BS, { bilanz: B }));
    expect(html.match(/class="zp-zahl"/g)).toHaveLength(5);
    expect(html).toMatch(/Mit Entscheidung geschlossen<\/span><b>nicht gemessen<\/b>/);
    expect((html.match(/nichts in diesem Zeitraum/g) || []).length).toBe(1);
    sauber(html);
  });
});

describe("Leitstand et Mein Regelkreis complet (leitstand/Leitstand.jsx, leitstand/ProfilZieleVoll.jsx)", () => {
  const LS = "zwilling:leitstand_voll_1213";
  const JETZT = "2026-12-13T08:00:00.000Z";
  const tag = (i) => ({ uhrzeit: i < 2 ? "06:00-14:00" : "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `sid-${i}` });
  const pers = ["Person A (erfunden)", "Person B (erfunden)"].map((n) => ({ perDay: { 0: { gemeldet: n, funktion: "150" }, 1: { gemeldet: n, funktion: "150" } } }));
  const DATEN = { weeks: [{ tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle A", "Baustelle A", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, i) => tag(i)), pers }] }],
    lnState: {}, istState: {}, projekte: [], soll: { soll: [], darf_regeln: true }, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: JETZT };
  const FAELLE = [{ id: "f1", regel: "einweisung_fehlt", text: "Einweisung fehlt", sid: "sid-0", aktion: { view: "durchfuehrung" } },
    { id: "f2", regel: "kraftstoff_offen", text: "Kraftstoff-Anfrage offen", aktion: { view: "fuel" }, anzahl: 4 }, { id: "f3", regel: "ohne_tuer", text: "Ohne Handlung" }];
  const leit = async (karte, extra = {}) => {
    await lade(karte);
    const { LeitstandAnsicht } = await import("../leitstand/Leitstand.jsx");
    return r(h(LeitstandAnsicht, { daten: DATEN, faelle: FAELLE, heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, onGehZu: () => {}, porten: { autonomieMelden: async () => ({}) }, ...extra }));
  };
  it("AUS : le Leitstand d'hier (zlv), AN : la même chaîne en premium, mêmes gestes, une seule action principale", async () => {
    const aus = await leit({ [LS]: "an" });
    expect(aus).toContain('class="tb-modul zlv"');
    expect(aus).not.toContain("zp-");
    const an = await leit({ [LS]: "an", ...P });
    sauber(an);
    expect(an).not.toContain("zlv");
    expect(an).toContain('data-anker="zwilling.leitstand"');
    expect(an.match(/data-wahl="/g)).toHaveLength(3);
    expect(an.match(/class="zp-glied"/g)).toHaveLength(7);
    expect(an.match(/aria-pressed="(true|false)" aria-label="/g)).toHaveLength(7);
    expect([...an.matchAll(/data-regel="([a-z_]+)"/g)].map((m) => m[1])).toEqual(["einweisung_fehlt", "kraftstoff_offen"]);
    expect(an.match(/data-art="prim"/g)).toHaveLength(1);
    expect(an).toContain("Jetzt lösen");
  });
  it("arbitrage Z1 : les deux clés allumées (premium_ueberall + leitstand_premium de HF3) → un seul Leitstand, celui de HF3", async () => {
    const LP = "zwilling:leitstand_premium_1213";
    const karte = { [LS]: "an", [LP]: "an", ...P };
    await lade(karte);
    const { default: Leitstand, LeitstandAnsicht } = await import("../leitstand/Leitstand.jsx");
    const monte = r(h(Leitstand, { heute: "2026-12-10", lesen: async () => null }));
    expect(monte).toContain('data-anker="zwilling.leitstand.premium"');
    expect(monte).not.toContain('data-d1="leitstand"');
    expect(monte.match(/data-anker="zwilling\.leitstand"/g) || []).toHaveLength(1);
    // la vue pure elle-même ne prend plus la version D1 quand la clé de HF3 est allumée
    const pur = r(h(LeitstandAnsicht, { daten: DATEN, faelle: FAELLE, heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, porten: {} }));
    expect(pur).not.toContain('data-d1="leitstand"');
    // premium_ueberall seul : la version D1 ; leitstand_premium seul : celle de HF3
    await lade({ [LS]: "an", ...P });
    const A = await import("../leitstand/Leitstand.jsx");
    expect(r(h(A.LeitstandAnsicht, { daten: DATEN, faelle: FAELLE, heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, porten: {} }))).toContain('data-d1="leitstand"');
    await lade({ [LS]: "an", [LP]: "an" });
    const B = await import("../leitstand/Leitstand.jsx");
    const nurHf3 = r(h(B.default, { heute: "2026-12-10", lesen: async () => null }));
    expect(nurHf3).toContain('data-anker="zwilling.leitstand.premium"');
    expect(nurHf3).not.toContain('data-d1="leitstand"');
  });
  it("AN : un maillon non mesuré dit « nicht gemessen » (jamais 0) et son Soll reste désactivé avec sa raison", async () => {
    const an = await leit({ [LS]: "an", ...P }, { offenStart: 7, faelle: [] });
    expect(an).toContain('data-anker="zwilling.leitstand.detail"');
    expect(an).toContain("nicht gemessen");
    const knopf = (an.match(/<button[^>]*data-geste="soll-bestaetigen"[^>]*>/) || [""])[0];
    expect(knopf).toContain('disabled=""');
    expect(knopf).toContain('title="Dieses Glied wird noch nicht gemessen."');
  });
  it("Mein Regelkreis complet : AUS d'hier (zpv), AN premium avec seuils, poids et leviers", async () => {
    const zr = async (karte) => {
      await lade(karte);
      const { ProfilZieleVollAnsicht } = await import("../leitstand/ProfilZieleVoll.jsx");
      const { profilZieleVoll } = await import("../leitstand/ziele.js");
      const rr = profilZieleVoll("lohn", { gelesen: true, aufgaben: [], stumm: [] }, { heute: "2026-12-14", quellen: { vorschuss: [{ id: "v", typ: "vorschuss", status: "offen", createdAt: "2026-12-14T07:00:00Z" }] }, gewicht: { gewicht: 0.2, soll_h: 100 } });
      return r(h(ProfilZieleVollAnsicht, { drole: "lohn", r: rr }));
    };
    const aus = await zr({ [LS]: "an" });
    expect(aus).toContain("tb-modul zpv");
    const an = await zr({ [LS]: "an", ...P });
    sauber(an);
    expect(an).not.toContain("zpv");
    expect(an).toContain("Gewicht im Gesamtziel");
    expect(an).toContain("im Takt");
    expect(an).toContain("Gesundheitsdaten werden vom Zwilling nicht gelesen.");
    expect(an).toContain('data-katalog="33e0ec36bd"');
    expect(an).not.toContain("Alles erledigt");
  });
});

describe("④ fichiers de la coque intouchés", () => {
  it("App.jsx ne cite pas la clé ; la clé a sa fiche", () => {
    expect(lies("src/legacy/App.jsx")).not.toContain("premium_ueberall_1213");
    expect(fs.existsSync(path.join(WURZEL, "docs/schalter/zwilling-premium-ueberall-1213.md"))).toBe(true);
  });
});
