// ============================================================
//  Z · ZAHLEN 1215 — LA MESURE DE CHAQUE CHIFFRE DU REGISTRE (docs/zahlen/REGISTER-1215.json), PAR SON MOTEUR.
//  Une entrée par ligne du registre : `id` → async () => { wert, anzeige }. `wert` est ce que le moteur rend (nombre ou
//  texte), `anzeige` ce que l'écran écrit avec son formateur (le même que le composant). Aucun chiffre n'est recalculé
//  ici : on appelle le moteur de l'écran sur le monde fixe (welt.js), sous la carte des clés de la prod (karte-prod-1215.json)
//  et, pour « train », les clés du train à poser (hotfix:machbarkeit_paar_1215, hotfix:lesbar_1215, hotfix:regler_messung_1215)
//  et celle de ce couloir (hotfix:zahlen_1215).
//  PUR côté chiffres ; l'horloge est figée par le banc.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import * as Z from "./welt.js";
import * as NENNER from "../../lib/hotfixAbdeckungNenner1215.js";

const KARTE_PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/zahlen-1215/karte-prod-1215.json"), "utf8")).karte;
export const KARTEN = Object.freeze({
  prod: Object.freeze({ ...KARTE_PROD }),
  train: Object.freeze({ ...KARTE_PROD, "hotfix:machbarkeit_paar_1215": "an", "hotfix:lesbar_1215": "an", "hotfix:regler_messung_1215": "an", "hotfix:zahlen_1215": "an", "hotfix:hebel_beleg_1215": "an", "hotfix:periode_jeton_1215": "an", "hotfix:abdeckung_nenner_1215": "an", "hotfix:pruefen_statt_verlust_1215": "an", "hotfix:ruhe_wochengrenze_1215": "an" }),
});

/** Pose la carte des clés (les deux lecteurs de l'app : backendFlag et schalterKarte). */
export async function karteSetzen(name) {
  const k = KARTEN[name];
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
  return k;
}

const NF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
export const std = (x) => (x == null ? "—" : `${NF.format(Number(x))} Std.`);
/** Un rapport (0–1) arrondi à 4 décimales pour le registre. */
export const r4 = (x) => (x == null ? null : Math.round(x * 10000) / 10000);
export const pz = (a) => `${NF.format(Math.round(a * 1000) / 10)} %`;
/** Un écart signé comme à l'écran : « −3,5 », « +0,9 ». */
export const signiert = (x) => `${x < 0 ? "−" : x > 0 ? "+" : ""}${NF.format(Math.abs(x))}`;
const gl = (kette, key) => kette.glieder.find((g) => g.key === key);

// ---------------------------------------------------------------- W1 : Kette et Ziele (KW 49–50)
async function w1() {
  const W = Z.W1;
  const woche = await import("../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});
  const { ketteBerechnen, standText } = await import("../../modules/zwillingRegler/kettePremium/wahrheit.js");
  const daten = { weeks: W.wochen(), lnState: W.lnState(), soll: { soll: [{ ziel: "glied:5", wert: 0.9, einheit: "anteil", art: "ersetzt" }] }, stand: W.JETZT, durch: {}, ist: {}, anwesen: {}, zukunft: W.zukunft() };
  const r = ketteBerechnen(daten, W.faelle(), W.HEUTE);
  return { r, daten, W, standText };
}
async function w1Ziele() {
  const { r, daten } = await w1();
  const { ketteZiele, gesamtziel } = await import("../../modules/zwillingRegler/reglerPremium/modell.js");
  const { sollJeGlieder } = await import("../../modules/zwillingRegler/components/StundenKette.jsx");
  const { ketteBerechnen } = await import("../../modules/zwillingRegler/kettePremium/wahrheit.js");
  const km = ketteZiele(ketteBerechnen(daten, [], Z.W1.HEUTE), sollJeGlieder(daten.soll.soll));
  return { km, g: gesamtziel(km, null), r };
}

// ---------------------------------------------------------------- W1L : Leitstand / Lage (KW 50, jours clos)
async function w1l(zeitraum = "woche") {
  const W = Z.W1;
  const woche = await import("../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});
  (await import("../../modules/zwillingRegler/q3/SchichtLv.jsx")).schichtLvLeserSetzen(async () => ({ projekte: Z.W1L.PROJEKTE(), sd: null }));
  const { leitstandRechnen, heldSatz } = await import("../../modules/zwillingRegler/leitstandPremium/modell.js");
  const x = leitstandRechnen(Z.W1L.daten(), [], W.HEUTE, zeitraum);
  return { x, h: heldSatz(x), k: Object.fromEntries(x.kacheln.map((c) => [c.key, c])) };
}

/** Le Regelkreis du Leitstand (q1Konzept/regelschleife.js) sur la chaîne de W1L ; `nachher` : l'écart relu après « Hebel starten ». */
async function regelkreis(nachher = null) {
  const { x } = await w1l();
  const R = await import("../../modules/zwillingRegler/q1Konzept/regelschleife.js");
  const s = R.schleifeSchritt(null, { kette: x.kette, aus: [], jetzt: new Date(Z.W1.JETZT) });
  if (nachher == null) return s;
  const g = R.schleifeStarten(s, new Date("2026-12-13T08:00:00.000Z"));
  return R.schleifeSchritt(g, { kette: { ...x.kette, engpassLuecke: nachher }, aus: [], jetzt: new Date("2026-12-14T09:00:00.000Z") });
}

/** La page Lage rendue (LeitstandPremiumAnsicht) sur W1L, en texte. */
export async function lageText() {
  await w1l();
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { LeitstandPremiumAnsicht } = await import("../../modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx");
  const html = renderToStaticMarkup(createElement(LeitstandPremiumAnsicht, { daten: Z.W1L.daten(), faelle: [], heute: Z.W1.HEUTE, jetzt: new Date(Z.W1.JETZT), darf: true, porten: { autonomieMelden: () => {} } }));
  return html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;/g, "'").replace(/\u00a0/g, " ").replace(/\s+/g, " ");
}

// ---------------------------------------------------------------- W11 : la Lage du lundi 14.12. (R51)
async function w11() {
  const woche = await import("../../lib/woche.js");
  woche.setBestaetigungsTor(Z.w11Tor());
  woche.setDurchfuehrung({});
  const { leitstandRechnen, heldSatz } = await import("../../modules/zwillingRegler/leitstandPremium/modell.js");
  const x = leitstandRechnen(Z.w11Daten(), [], Z.HEUTE, "woche");
  return { x, h: heldSatz(x), k: Object.fromEntries(x.kacheln.map((c) => [c.key, c])) };
}

// ---------------------------------------------------------------- W2 : Abläufe (Regler › Ziele)
async function w2() {
  const { ablaufZiele, gesamtziel } = await import("../../modules/zwillingRegler/reglerPremium/modell.js");
  const W2 = Z.W2;
  const ab = ablaufZiele(W2.ZIELE, Object.fromEntries(W2.AKTIV.map((a) => [a.modell, W2.detail(a.modell)])));
  return { ab, g: gesamtziel(null, ab), z: (m) => ab.aktiv.find((x) => x.modell === m) };
}

// ---------------------------------------------------------------- W3 : Machbarkeit, Abdeckung, VorausO2 (KW 52)
async function w3(fall) {
  const w = Z.W3[fall]();
  const { wochePruefen } = await import("../../modules/einsatzsteuerung/wochePruefen.js");
  const { bedarfsprognose } = await import("../../lib/bedarfsprognose.js");
  const { abdeckung4Wochen } = await import("../../modules/zwillingRegler/etape6/vorausblick.js");
  const { machbarkeitJeKw, machbarkeitKachel } = await import("../../modules/zwillingRegler/q3/vorausO2.js");
  const m = wochePruefen(w);
  const ab = abdeckung4Wochen(bedarfsprognose(Z.w3Prognose(w)));
  const o2 = machbarkeitJeKw({ ...Z.w3O2(w), pruefen: wochePruefen });
  return { m, ab, kw: ab.wochen[0], kachel: machbarkeitKachel(o2.wochen[0]) };
}
// la tuile « Deckung je KW » de VorausblickPremium.jsx (l. 49–50) : chiffre · pied ; clé K7 hotfix:abdeckung_nenner_1215 : le pied de deckungFuss (l'unité dite)
const abdTuile = (w) => `${w.defizit > 0 ? `−${w.defizit}` : String(w.kapazitaet)} · ${NENNER.nennerAn() ? NENNER.deckungFuss(w) : w.defizit > 0 ? `fehlen · ${w.funktionen.slice(0, 2).map((f) => f.funktion).join(", ")}` : `verfügbar · Bedarf ${w.bedarf}`}`;

// ---------------------------------------------------------------- W4 : Musterstadt (Unterkunft, Material)
async function w4Unterkunft() {
  const x = Z.musterstadt();
  x.unterkuenfte.entscheidungen[0] = { ...x.unterkuenfte.entscheidungen[0], schritt: "gebucht", von: "2026-10-12", bis: "2026-10-12" };
  const { machbarkeit } = await import("../../lib/zwilling/machbarkeit.js");
  return machbarkeit(x).zeilen.find((z) => z.art === "unterkunft");
}
async function w4Material() {
  const x = Z.musterstadt();
  x.weeks[0].blocks[0].mat = [];
  x.auftrag.material = [{ name: "Funkgerät", menge: 2 }, { name: "Funkgerät", menge: 2 }];
  const { machbarkeit } = await import("../../lib/zwilling/machbarkeit.js");
  return machbarkeit(x).zeilen.find((z) => z.art === "material");
}

// ---------------------------------------------------------------- W5 : Neue Baustelle
async function w5(fall) {
  const { neueBaustelleSimulieren } = await import("../../modules/zwillingRegler/q2/neueBaustelle.js");
  const res = neueBaustelleSimulieren(Z.W5.eingabe, { week: Z.W5[fall]() });
  return { res, zeile: (k) => res.zeilen.find((z) => z.key === k) };
}

// ---------------------------------------------------------------- W6 : Bedingungen (stundenEinmal)
async function w6(faelle) {
  const { bedingungenMessen } = await import("../../modules/zwillingRegler/stundenKette.js");
  const { zustandKacheln } = await import("../../modules/zwillingRegler/leitstand/ausnahmen.js");
  const bed = bedingungenMessen(faelle, [Z.W6.schicht]);
  const k = zustandKacheln({ kette: Z.W6.kette, bed, aus: [] }).find((c) => c.key === "bedingungen");
  return { bed, k, nach: (key) => bed.find((b) => b.key === key) };
}

// ---------------------------------------------------------------- W7 : Wirkung (Q6)
async function w7(umgekehrt = false) {
  const K = await import("../../modules/zwillingRegler/leitstand/kette.js");
  const W = await import("../../modules/zwillingRegler/q6/wirkung.js");
  const D = await import("../../modules/zwillingRegler/q6/wirkungDatum.js");
  const a = K.anteileAusHistorie(Z.w7Historie(umgekehrt));
  const w = W.wirkungGemessen(a, 3, { wirkt: [3, 5] });
  const j = D.gemeinsam(D.datiert(a, 3), D.datiert(a, 5));
  return { w, n: j.wochen.length, r: Math.round(W.korrelation(j.x, j.y) * 100) / 100 };
}

// ---------------------------------------------------------------- W8 : Berichte de l'équipe
async function w8() {
  const L = await import("../../modules/tagesbericht/logic.js");
  const D = await import("../../modules/tagesbericht/digzwLage.js");
  const k = L.teamKennzahlen(Z.w8Team(), "2026-12-01", "2026-12-31", Z.HEUTE);
  return { k: k.gesamt, lage: D.kalenderLage({ gesamt: k.gesamt, personen: 16, periode: "Dezember 2026" }) };
}

// ---------------------------------------------------------------- W10 : Kraftstoff
async function w10(summe) {
  const O = await import("../../modules/zwillingRegler/q3/vorausO2.js");
  const k = O.kraftstoffJeKw({ wochen: [Z.W10_WOCHE], sd: Z.W10_SD, basis: { matrix: {}, fahrzeuge: [] }, prognose: () => ({ summe }) });
  const t = O.kraftstoffKachel(k.wochen[0]);
  const n = (s) => String(s).replace(/ /g, " ");
  return { w: k.wochen[0], wert: n(t.wert), fuss: n(t.fuss) };
}

// ============================================================ LES MESURES, PAR LIGNE DU REGISTRE
export const MESSEN = {
  // ---- Kette (KettePremium) : W1
  "Z-KET-01": async () => { const { r } = await w1(); const g = gl(r.kette, "beauftragt"); return { wert: g.wirksam, anzeige: std(g.wirksam) }; },
  "Z-KET-02": async () => { const { r } = await w1(); const g = gl(r.kette, "geplant"); return { wert: [g.wirksam, g.verlust], anzeige: `${std(g.wirksam)} − ${std(g.verlust)}` }; },
  "Z-KET-03": async () => { const { r } = await w1(); const g = gl(r.kette, "bestaetigt"); return { wert: [g.wirksam, g.verlust], anzeige: `${std(g.wirksam)} − ${std(g.verlust)}` }; },
  "Z-KET-04": async () => { const { r } = await w1(); const g = gl(r.kette, "durchgefuehrt"); return { wert: [g.wirksam, g.offen, g.verlust], anzeige: `${std(g.wirksam)} + ${std(g.offen)} noch nicht erfasst` }; },
  "Z-KET-05": async () => { const { r } = await w1(); const b = gl(r.kette, "beauftragt").wirksam; const g = gl(r.kette, "nachgewiesen"); return { wert: g.wirksam, anzeige: `${std(g.wirksam)} · bis „Nachgewiesen“ · ${pz(g.wirksam / b)}` }; },
  "Z-KET-06": async () => { const { r } = await w1(); const b = gl(r.kette, "beauftragt").wirksam; return { wert: r.kette.luecke, anzeige: `${std(r.kette.luecke)} · ${pz(r.kette.luecke / b)} der beauftragten Stunden` }; },
  "Z-KET-07": async () => { const { r } = await w1(); const g = r.kette.glieder[r.kette.engpass - 1]; return { wert: g.key, anzeige: `Engpass: ${g.label} (− ${std(g.verlust)})` }; },
  "Z-KET-08": async () => { const { r } = await w1(); return { wert: r.zeitraum.text, anzeige: `Zeitraum: ${r.zeitraum.text}` }; },
  "Z-KET-09": async () => { const { standText, W } = await w1(); const t = standText(W.JETZT, new Date(W.JETZT)); return { wert: t, anzeige: t }; },
  "Z-KET-10": async () => { const { r } = await w1(); const b = r.bed.find((x) => x.key === "einweisung"); return { wert: [b.status, b.stunden, b.faelle], anzeige: `${std(b.stunden)} · ${b.faelle} Fälle` }; },
  "Z-KET-11": async () => { const { r } = await w1(); const b = r.bed.find((x) => x.key === "fahrzeug"); return { wert: [b.status, b.stunden, b.faelle], anzeige: `${std(b.stunden)} · ${b.faelle} Fall` }; },
  "Z-KET-12": async () => { const { r } = await w1(); const b = r.bed.find((x) => x.key === "kraftstoff"); return { wert: [b.status, b.faelle], anzeige: `${b.faelle} Fälle` }; },
  "Z-KET-13": async () => { const { r } = await w1(); const b = r.bed.find((x) => x.key === "person_regel"); return { wert: [b.status, b.geprueft], anzeige: `${b.geprueft} Schichten geprüft` }; },
  "Z-KET-14": async () => { const { r } = await w1(); const g = gl(r.kette, "freigegeben"); return { wert: [g.wirksam, g.status, g.offen], anzeige: `noch nicht erfasst · ${std(g.offen)}` }; },
  "Z-KET-15": async () => { const { r } = await w1(); const g = gl(r.kette, "bilanz"); return { wert: [g.wirksam, g.gemessen, g.status], anzeige: "nicht gemessen" }; },
  // ---- Ziele (ZielePremium, héros et Kette) : W1
  "Z-ZIE-01": async () => { const { g, km } = await w1Ziele(); return { wert: [r4(g.zahl), g.ohneVerlustH, g.basis, g.label], anzeige: `${pz(g.zahl)} der Stunden ohne Verlust, bis „${g.label}“ · ${NF.format(g.ohneVerlustH)} von ${NF.format(g.basis)} Std · ${km.zeitraum.kw}` }; },
  "Z-ZIE-02": async () => { const { g } = await w1Ziele(); return { wert: [g.engpass.label, g.engpass.verlustH], anzeige: `Engpass ist „${g.engpass.label}“ (− ${std(g.engpass.verlustH)})` }; },
  "Z-ZIE-03": async () => { const { g } = await w1Ziele(); return { wert: g.luecke, anzeige: `${std(g.luecke)} verloren gegangen` }; },
  "Z-ZIE-04": async () => { const { km } = await w1Ziele(); const z = km.ziele.find((x) => x.nr === 2); return { wert: [z.istH, r4(z.istAnteil)], anzeige: `${std(z.istH)} · ${pz(z.istAnteil)}` }; },
  "Z-ZIE-05": async () => { const { km } = await w1Ziele(); const z = km.ziele.find((x) => x.nr === 4); return { wert: [z.istH, r4(z.istAnteil), z.offenH, z.status], anzeige: `${std(z.istH)} · ${pz(z.istAnteil)} · + ${std(z.offenH)} noch nicht erfasst` }; },
  // ---- Leitstand / Lage (LeitstandPremium) : W1L, KW 50 jours clos
  "Z-LEI-01": async () => { const { h } = await w1l(); const t = await lageText(); const n = t.match(/(\d+ %) in der Bilanz ([\d.,]+ von [\d.,]+ Std\. in der Bilanz · KW \d+) · Stand/); const m = t.match(/(\d+ %) nachgewiesen am Ende der Kette (?:([\d.,]+ von [\d.,]+ Std · KW \d+) · )?Stand/);   // K8 : « in der Bilanz » ; avant : « nachgewiesen am Ende der Kette »
    return { wert: [r4(h.anteil), h.basis], anzeige: n ? `${n[1]} in der Bilanz · ${n[2]}` : m ? `${m[1]} nachgewiesen am Ende der Kette${m[2] ? ` · ${m[2]}` : ""}` : null }; },
  "Z-LEI-12": async () => { const t = await lageText(); const p = t.match(/Gesamter Regelkreis ([\d.,]+ Std\.) zu prüfen\./); if (p) return { wert: ["zu prüfen", p[1]], anzeige: `${p[1]} zu prüfen.` };   // K13 : le héros dit « zu prüfen »
    const m = t.match(/„([^“]+)“ (liegt am weitesten unter seinem Soll|verliert die meisten Stunden): − ?([\d.,]+ Std)\./); return { wert: m ? [m[1], m[2]] : null, anzeige: m ? `„${m[1]}“ ${m[2]}: − ${m[3]}.` : null }; },
  "Z-LEI-13": async () => { const t = await lageText(); const c = t.match(/Stunden zu prüfen ([\d.,]+ Stunden?)/), d = t.match(/Hier hängt es gerade (\S+) ([\d.,]+ Std\.) (zu prüfen|unter dem Soll von „[^“]+“)/);   // K13 : « zu prüfen » (k713b : seulement la tuile ; le goulot « unter dem Soll von … »)
    if (c && d) return { wert: [c[1], d[2]], anzeige: `Stunden zu prüfen ${c[1]} · Hier hängt es gerade: ${d[1]} ${d[2]} ${d[3]}` };
    const a = t.match(/Fehlende Stunden diese Woche ([\d.,]+ Stunden?)/), b = t.match(/Hier hängt es gerade \S+ ([\d.,]+ Stunden?) unter dem Ziel/); return { wert: [a && a[1], b && b[1]], anzeige: a && b ? `Fehlende Stunden diese Woche ${a[1]} · Hier hängt es gerade: ${b[1]} unter dem Ziel` : null }; },
  "Z-LEI-02": async () => { const { x } = await w1l(); const g = gl(x.kette, "beauftragt"); return { wert: g.wirksam, anzeige: std(g.wirksam) }; },
  "Z-LEI-03": async () => { const { x } = await w1l(); const g = gl(x.kette, "bestaetigt"); return { wert: [g.wirksam, g.verlust], anzeige: `${std(g.wirksam)} − ${std(g.verlust)}` }; },
  "Z-LEI-04": async () => { const { x } = await w1l(); const g = gl(x.kette, "durchgefuehrt"); return { wert: [g.ist, g.verlust, g.offen], anzeige: `${std(g.ist)} erfasst · − ${std(g.verlust)} · ${std(g.offen)} offen` }; },
  "Z-LEI-05": async () => { const { x } = await w1l(); const g = gl(x.kette, "nachgewiesen"); return { wert: [g.ist, g.offen], anzeige: `${std(g.ist)} · ${std(g.offen)} offen` }; },
  "Z-LEI-06": async () => { const { x } = await w1l(); const g = gl(x.kette, "bilanz"); return { wert: [g.ist, g.offen], anzeige: `${std(g.ist)} · ${std(g.offen)} offen` }; },
  "Z-LEI-07": async () => { const { k } = await w1l(); return { wert: [k.luecke.wert, k.luecke.einheit], anzeige: `Kachel „Stunden zu prüfen“ ${std(k.luecke.wert)}` }; },
  "Z-LEI-08": async () => { const { k } = await w1l(); return { wert: [k.engpass.wert, k.engpass.unter], anzeige: `Engpass ${k.engpass.wert} · ${k.engpass.unter}` }; },
  "Z-LEI-09": async () => { const { h } = await w1l("vorwoche"); return { wert: [Math.round(h.anteil * 1000) / 1000, h.basis], anzeige: `KW 49: ${Math.round(h.anteil * 100)} %` }; },
  "Z-LEI-10": async () => { const { x } = await w1l(); const e = x.gewichte.einsatzleiter; return { wert: [r4(e.gewicht), e.verlust_h], anzeige: `Einsatzleitung ${pz(e.gewicht)} · ${std(e.verlust_h)}` }; },
  // ---- Abläufe (Regler › Ziele, Abläufe) : W2
  "Z-ABL-01": async () => { const { g } = await w2(); return { wert: [g.zahl, g.schritte, g.spaet], anzeige: `${pz(g.zahl)} fristgerecht · ${g.schritte} Schritte, ${g.spaet} zu spät` }; },
  "Z-ABL-02": async () => { const { ab } = await w2(); return { wert: ab.unterSoll, anzeige: `${ab.unterSoll} unter Soll` }; },
  "Z-ABL-03": async () => { const { z } = await w2(); const a = z("abwesenheit_ersatz"); return { wert: [a.ist, a.soll, a.gap, a.herkunft], anzeige: `${NF.format(a.ist)} % · −1,9 Pkt. · Soll ${a.soll} %` }; },
  "Z-ABL-04": async () => { const { z } = await w2(); const a = z("tankkontrolle"); return { wert: [a.ist, a.soll, a.gap, a.herkunft], anzeige: `${NF.format(a.ist)} % · −28,3 Pkt. · Soll ${a.soll} %` }; },
  "Z-ABL-05": async () => { const { z } = await w2(); const a = z("fahrzeug"); return { wert: [a.ist, a.soll, a.gap], anzeige: `${NF.format(a.ist)} % · +0,9 Pkt. · Soll ${a.soll} %` }; },
  "Z-ABL-06": async () => { const { z } = await w2(); const a = z("tankkontrolle"); return { wert: a.erreichbar, anzeige: `erreichbar ${NF.format(a.erreichbar)} %` }; },
  "Z-ABL-07": async () => { const { z } = await w2(); const a = z("tankkontrolle"); return { wert: a.trend.delta, anzeige: `${signiert(a.trend.delta)} Pkt.` }; },
  "Z-ABL-08": async () => { const { z } = await w2(); const a = z("tankkontrolle"); return { wert: [a.hebel.quote, a.hebel.gewinn], anzeige: a.hebel.text }; },
  "Z-ABL-09": async () => { const { ab } = await w2(); const { ruhigText } = await import("../../modules/zwillingRegler/reglerPremium/modell.js"); return { wert: ab.ruhig.length, anzeige: ruhigText(ab.ruhig.length) }; },
  // ---- Regler : Selbstständigkeit et Szenario
  "Z-REG-01": async () => { const { vorschauSatz } = await import("../../modules/zwillingRegler/selbst/selbst.js"); const t = vorschauSatz({ allein: 661, bleiben: 104, warum: { lohn: 14, projekte: 40, eigene: 50 } }); return { wert: t, anzeige: t }; },
  "Z-REG-03": async () => { const { fristVergleich } = await import("../../modules/zwillingRegler/reglerPremium/modell.js"); const v = fristVergleich(Z.W2.vorschau("frist", { fristen: [{ modell: "abwesenheit_ersatz", nr: 2, wert: 4 }] }).modelle[0]); return { wert: [v.vorher.spaet, v.nachher.spaet, v.deltaQuote], anzeige: `${v.vorher.spaet} zu spät → ${v.nachher.spaet} · +${NF.format(v.deltaQuote)} Pkt.` }; },
  "Z-REG-04": async () => { const s = await regelkreis(); const { schleifeTexte } = await import("../../modules/zwillingRegler/q1Konzept/RegelSchleife.jsx"); return { wert: [s.stand, s.glied, s.luecke], anzeige: schleifeTexte(s).titel.replace(/(\d)(\s)h\b/g, "$1$2Std.") }; }, // « h » → « Std. » : ce que fait hotfix:texte_1214 dans le DOM (AN en prod) ; sous hotfix:hebel_beleg_1215 le texte dit déjà « Std. »
  // ---- Machbarkeit (Woche prüfen) : W3, clé du train hotfix:machbarkeit_paar_1215
  "Z-MAB-01": async () => { const { m } = await w3("ab"); return { wert: [m.posten, m.luecken, m.fehlen], anzeige: `${m.fehlen} Posten fehlt · ${m.posten} offen` }; },
  "Z-MAB-02": async () => { const { m } = await w3("siSa"); return { wert: [m.posten, m.luecken, m.fehlen], anzeige: `${m.fehlen} Posten fehlt · ${m.posten} offen` }; },
  "Z-MAB-03": async () => { const { m } = await w3("einKastenDrei"); return { wert: [m.posten, m.luecken, m.fehlen], anzeige: `${m.fehlen} Posten fehlen · ${m.luecken} Kasten` }; },
  "Z-MAB-04": async () => { const { m } = await w3("dreiKaesten"); return { wert: [m.posten, m.luecken, m.fehlen], anzeige: `${m.fehlen} Posten fehlen · ${m.luecken} Kästen` }; },
  "Z-MAB-09": async () => { const a = (await w3("siSaXY")).m, b = (await w3("siSaYXumgekehrt")).m; return { wert: [a.posten, a.fehlen, b.posten, b.fehlen], anzeige: `${a.fehlen} Posten fehlen · umgekehrt ${b.fehlen}` }; },
  "Z-MAB-05": async () => { const z = await w4Unterkunft(); return { wert: [z.status, z.gedeckteNaechte, z.naechteGesamt, z.fehlendeNaechte.length], anzeige: `${z.gedeckteNaechte} von ${z.naechteGesamt} Nächten · ${z.fehlendeNaechte.length} Nächte fehlen` }; },
  "Z-MAB-06": async () => { const z = await w4Unterkunft(); const n = z.naechte1215.reduce((s, x) => s + x.benoetigt, 0); const f = z.naechte1215.reduce((s, x) => s + x.fehlt, 0); return { wert: [n, n - f, f], anzeige: `${n} Personen-Nächte · ${n - f} gedeckt · ${f} offen` }; },
  "Z-MAB-07": async () => { const z = await w4Material(); return { wert: [z.status, z.positionen[0].menge, z.positionen[0].naechte.map((n) => n.fehlt)], anzeige: z.text }; },
  // ---- Abdeckung / Vorausblick : W3
  "Z-ABD-01": async () => { const { kw } = await w3("ab"); return { wert: [kw.kw, kw.bedarf, kw.kapazitaet, kw.defizit], anzeige: abdTuile(kw) }; },
  "Z-ABD-02": async () => { const { kw } = await w3("siSa"); return { wert: [kw.kw, kw.bedarf, kw.kapazitaet, kw.defizit], anzeige: abdTuile(kw) }; },
  "Z-ABD-03": async () => { const { kw } = await w3("einKastenDrei"); return { wert: [kw.kw, kw.bedarf, kw.kapazitaet, kw.defizit], anzeige: abdTuile(kw) }; },
  "Z-ABD-04": async () => { const { kw } = await w3("dreiKaesten"); return { wert: [kw.kw, kw.bedarf, kw.kapazitaet, kw.defizit], anzeige: abdTuile(kw) }; },
  // ---- VorausO2 (Vorausblick › Machbarkeit je KW) : W3 — correction 7
  "Z-VO2-01": async () => { const { kachel } = await w3("ab"); return { wert: kachel.wert, anzeige: `${kachel.wert} · ${kachel.fuss}` }; },
  // ---- Neue Baustelle (Regler › Vergleich) : W5
  "Z-NBS-01": async () => { const { res } = await w5("revue"); return { wert: [res.bedarf.deckbar, res.bedarf.rest, res.bedarf.stunden], anzeige: `${res.bedarf.deckbar} von ${res.bedarf.schichten} Schichten gemeinsam deckbar · ${res.bedarf.deckbar * 8} von ${res.bedarf.stunden} Std.` }; },
  "Z-NBS-02": async () => { const { zeile } = await w5("revue"); const z = zeile("personentage"); return { wert: z.simuliert, anzeige: `${z.simuliert} Personentage (nur Hinweis)` }; },
  "Z-NBS-03": async () => { const { res, zeile } = await w5("zeuge"); return { wert: [res.bedarf.deckbar, zeile("gemeinsame_tage").simuliert, res.paar.gemeinsam.map((t) => t.iso)], anzeige: `${res.bedarf.deckbar} deckbar · 1 gemeinsamer Tag (21.12.)` }; },
  // ---- Bedingungen (Leitstand, tuile) : W6
  "Z-BED-01": async () => { const { k } = await w6([Z.W6.unterkunft, Z.W6.material]); return { wert: [k.wert, k.einheit, k.unter], anzeige: `${std(k.wert)} · ${k.unter}` }; },
  "Z-BED-02": async () => { const { nach } = await w6([Z.W6.unterkunft, Z.W6.material]); return { wert: [nach("unterkunft").stunden, nach("material").stunden], anzeige: `Unterkunft ${std(nach("unterkunft").stunden)} · Material ${std(nach("material").stunden)}` }; },
  "Z-BED-03": async () => { const { k } = await w6([Z.W6.unterkunft, Z.W6.unterkunft2]); return { wert: [k.wert, k.unter], anzeige: `${std(k.wert)} · ${k.unter}` }; },
  // ---- Wirkung (Leitstand › Kette, « hängt zusammen mit ») : W7
  "Z-WIR-01": async () => { const { w, n, r } = await w7(); return { wert: [w.gemessen, w.wirkt.map((x) => x.nr), r, n], anzeige: `Nachgewiesen nicht als Wirkung angezeigt · r = ${signiert(r)} über ${n} gemeinsame Wochen` }; },
  "Z-WIR-02": async () => { const { w, n, r } = await w7(true); return { wert: [w.gemessen, w.wirkt.map((x) => x.nr), r, n], anzeige: `Nachgewiesen nicht als Wirkung angezeigt · r = ${signiert(r)} über ${n} gemeinsame Wochen` }; },
  // ---- Berichte de l'équipe (Digitaler Zwilling › Kalender) : W8
  "Z-TEAM-01": async () => { const { k, lage } = await w8(); return { wert: [k.erfasst, k.soll, Math.round(k.quote * 100)], anzeige: `${lage.titel} · ${lage.satz}` }; },
  "Z-TEAM-02": async () => { const { k, lage } = await w8(); return { wert: k.offen, anzeige: `${lage.zahlen.find((z) => z.key === "offen").wert} offene Tage` }; },
  "Z-TEAM-03": async () => { const { k, lage } = await w8(); return { wert: Number.isInteger(k.heuteOffen) ? [k.offen - k.heuteOffen, k.heuteOffen] : [k.offen, null], anzeige: lage.status.text }; },   // R53 : hotfix:zahlen_1215
  "Z-TEAM-04": async () => { const { lage } = await w8(); const z = lage.zahlen.find((x) => x.key === "stunden"); return { wert: z.wert, anzeige: `Stunden ${z.wert == null ? "nicht gemessen" : z.wert}` }; },
  // ---- Mein Zwilling (Fokus, compteurs) : W9
  "Z-MZ-01": async () => { const F = await import("../../modules/tagesbericht/meinZwillingFokus.js"); const n = F.fokusZahlen(F.fokusEintraege({ ...Z.W9 }, Z.W9.heute)); return { wert: [n.offen, n.ueberfaellig, n.heute, n.woche], anzeige: `${n.offen} offen · ${n.ueberfaellig} überfällig · ${n.heute} heute · ${n.woche} diese Woche` }; },
  // ---- Lage du lundi (R51) : W11 — correction 13
  "Z-MON-01": async () => { const { x } = await w11(); return { wert: [gl(x.kette, "beauftragt").wirksam, gl(x.kette, "bestaetigt").wirksam], anzeige: `${std(gl(x.kette, "beauftragt").wirksam)} geplant · ${std(gl(x.kette, "bestaetigt").wirksam)} bestätigt` }; },
  "Z-MON-02": async () => { const { x } = await w11(); const b = gl(x.kette, "beauftragt").wirksam, c = gl(x.kette, "bestaetigt").wirksam; return { wert: Math.round((c / b) * 1000) / 10, anzeige: `${pz(c / b)} bestätigt` }; },
  "Z-MON-03": async () => { const { x } = await w11(); const g = gl(x.kette, "durchgefuehrt"); return { wert: [g.wirksam, g.gemessen], anzeige: g.gemessen ? std(g.wirksam) : "nicht gemessen" }; },
};

// ============================================================ LES CHIFFRES EN ATTENTE D'UNE CORRECTION (7–15) : la mesure
//  rend ce que l'écran montre AUJOURD'HUI ; le banc « wartet-auf-korrektur » l'oppose à la valeur d'or CORRIGÉE.
export const WARTET = {
  // correction 7 — VorausO2 : même dénominateur qu'Abdeckung, et dire ce qui est compté
  "Z-VO2-02": async () => { const { kachel, m, kw } = await w3("einKastenDrei"); return { kachel, fehlen: m.fehlen, defizit: kw.defizit }; },
  "Z-VO2-03": async () => { const { kachel, m, kw } = await w3("dreiKaesten"); return { kachel, fehlen: m.fehlen, defizit: kw.defizit }; },
  // correction 8 — Lage et Ziele : fenêtre, base et dernier maillon écrits partout (le héros de la Lage)
  "Z-LEI-11": async () => ({ t: await lageText() }),
  // correction 9 — Kraftstoff « unbekannt » au lieu de 0,00 €
  "Z-KRA-01": async () => w10(Z.W10_OHNE_BETRAG),
  "Z-KRA-02": async () => w10(Z.W10_GEMISCHT),
  // correction 12 — « 765 Katalogeinträge, heute 0 ausgeführt »
  "Z-REG-02": async () => { const { vorschauSatz } = await import("../../modules/zwillingRegler/selbst/selbst.js"); const v = { allein: 661, bleiben: 104, warum: { lohn: 14, projekte: 40, eigene: 50 } }; return { mitSpur: vorschauSatz(v, { autopilot: true, automatisch_heute: 0 }), ohneSpur: vorschauSatz(v, null), nochNicht: vorschauSatz(v) }; }, // contrat K12 : vorschauSatz(v, heute) — trace illisible (null) : « heute: nicht gelesen » ; pas encore lue (undefined) : sans compte ; jamais un 0 inventé
  // correction 10 — « Hebel starten » : proposé, exécuté, vérifié ; aucun gain crédité sans preuve (R21)
  "Z-REG-05": async () => { const s = await regelkreis(50); const { schleifeTexte } = await import("../../modules/zwillingRegler/q1Konzept/RegelSchleife.jsx"); return { s, t: schleifeTexte(s) }; },
  // correction 13 — « 69 Std. zu prüfen », jamais une perte
  "Z-MON-04": async () => w11(),
  // correction 15 — repos vérifié avec la semaine voisine ; durée au changement d'heure
  "Z-MAB-08": async () => {
    const w = Z.w12Grenze();
    const { wochePruefen } = await import("../../modules/einsatzsteuerung/wochePruefen.js");
    return wochePruefen({ week: w.kw53, weeks: w.weeks, sd: w.sd, verf: w.verf, antraege: [], dokumente: w.dokumente, jetzt: w.jetzt });
  },
  "Z-DST-01": async () => { const { zeitfenster } = await import("../../lib/zwilling/paar1215.js"); return Z.W12_DST.map((d) => { const f = zeitfenster(d.nacht, d.uhrzeit); return (f.bis - f.von) / 60; }); },
  // correction 11 (reste) — les jours dus distincts de la journée en cours
};
