// ============================================================
//  Z1 · N3 (13.12) — LIGNE 24 (Q1 #24) « le goulot commande, protégé en premier », domaine Netz / Abläufe. Données INVENTÉES.
//  Clé n3:q2_reste_1213, accrochée au goulot du Soll de HF2 (#47 ketteMitSollEngpass, clé zwilling:q1_konzept_1213).
//   ① le goulot publié : SEULEMENT celui du Soll (engpassLuecke) ; jamais le goulot « par perte » d'hier ; maillons 1 et 6 : rien
//   ② les trois listes : ce qui sert le goulot d'abord, l'ordre d'hier ensuite (stable) ; jamais un Ablauf d'absence ou de paie
//   ③ l'écran (Ablauf-Kontrolle classique et premium, Engpass je Träger, Vom Ereignis gestartet) : « Engpass zuerst »
//   ④ AUS (clé n3 éteinte, ou pas de goulot) : le rendu d'hier, à l'octet ; aucune écriture, aucun appel en plus
//   ⑤ le Leitstand publie le goulot du Soll ; le classement par effet de HF2 (#48) n'est pas touché
// ============================================================
import fs from "node:fs";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import * as EF from "../../modules/zwillingRegler/q2rest/engpassFuehrt.js";
import { ketteMitSollEngpass } from "../../modules/zwillingRegler/q1Konzept/q1Konzept.js";
import AblaufKontrolle from "../../modules/zwillingRegler/etape6/components/AblaufKontrolle.jsx";
import EngpassKarte from "../../modules/zwillingRegler/q2rest/EngpassKarte.jsx";
import EreignisStartKarte from "../../modules/zwillingRegler/q2rest/EreignisStartKarte.jsx";

const CLE = "n3:q2_reste_1213";
const AK = "zwilling:ablauf_kontrolle_1213";
const PREMIUM = "zwilling:premium_ueberall_1213";
function karte(k) { F._readFromFuerBank(k); schalterLeserSetzen(() => k); }
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); setVerlaufAkteur(null); EF._engpassGliedSetzen(null); });

// Une chaîne mesurée : maillon 1 = 100 h ; Soll 95 % partout ; le maillon 5 (Nachgewiesen) est le plus loin sous son Soll.
const glied = (nr, wirksam) => ({ nr, gemessen: true, geschaetzt: false, wirksam, verlust: 0 });
const KETTE = { glieder: [glied(1, 100), glied(2, 98), glied(3, 96), glied(4, 94), glied(5, 70), glied(6, 69), glied(7, 69)], engpass: 2 };
const SOLL = Object.fromEntries([2, 3, 4, 5, 6, 7].map((n) => [n, { wert: n === 6 || n === 7 ? 0 : 0.95 }]));

const B = (name, profil, nr, extra = {}) => ({ art: "verspaetet", kette_id: `k:${name}`, ablauf_id: name, name, nr, anzahl: 4, titel: "Schritt prüfen", tage: 2,
  traeger: { art: "profil", profil }, ursachen: [], ...extra });
const AKD = { gelesen: true, tag: "2026-12-13", alles: true, befunde: [
  B("Neuer Auftrag", "verwaltung", 1, { tage: 5 }),
  B("Abwesenheit · Ersatz", "lnb", 2, { tage: 4 }),
  B("LN-Kontrolle (erfunden)", "lnb", 3, { tage: 1 }),
] };
const T = (s, profil, extra = {}) => ({ schluessel: s, art: "profil", name: null, profil, abwesend: false, offen: 2, verspaetet: 1, max_tage: 2, faelle: 1, folgeschritte: 1,
  wartestunden: 20, aeltester: null, vertretung: null, ...extra });
const TD = { gelesen: true, tag: "2026-12-13", schritte: 5, traeger: [T("aaaaaaaaaaaa", "verwaltung", { offen: 3 }), T("bbbbbbbbbbbb", "lnb")] };
const NAME = { neue_baustelle: "Neue Baustelle", abwesenheit_ersatz: "Abwesenheit · Ersatz", ln_anforderung: "LN anfordern" };
const S = (art, ablauf, extra = {}) => ({ art, ablauf, name: NAME[ablauf], nr: 1, anlass: `zwilling:${art}:x`, stufe: 1, am: "2026-12-13T08:00:00Z", gestartet: false, stand: "offen", ...extra });
const SD = { gelesen: true, starts: [S("neuer_auftrag", "neue_baustelle"), S("ausfall", "abwesenheit_ersatz"), S("ln_abgelehnt", "ln_anforderung")] };

describe("① le goulot publié", () => {
  it("seulement le goulot du Soll (HF2 #47) ; la chaîne d'hier (par perte) ne publie rien", () => {
    const kq = ketteMitSollEngpass(KETTE, SOLL);
    expect(kq.engpass).toBe(5);
    expect(EF.meldbarerGlied(kq)).toBe(5);
    expect(EF.meldbarerGlied(KETTE)).toBe(null);   // clé Q1 AUS : pas d'engpassLuecke
    expect(EF.meldbarerGlied(ketteMitSollEngpass({ glieder: KETTE.glieder.map((g) => ({ ...g, wirksam: 100 })) }, SOLL))).toBe(null);   // rien sous le Soll
  });
  it("les maillons 1 (jamais un goulot) et 6 (la paie) ne commandent rien", () => {
    expect(EF.fuehrendesGlied(1)).toBe(null);
    expect(EF.fuehrendesGlied(6)).toBe(null);
    expect(EF.fuehrendesGlied(2)).toEqual({ nr: 2, label: "Geplant", profil: "einsatzleiter" });
    expect(EF.fuehrendesGlied(5)).toEqual({ nr: 5, label: "Nachgewiesen", profil: "lnb" });
    expect(EF.fuehrendesGlied(null)).toBe(null);
  });
});

describe("② les trois listes", () => {
  it("Ablauf-Kontrolle : le profil du goulot d'abord, stable ; un Ablauf d'absence n'est jamais avancé", () => {
    karte({ [CLE]: "an" });
    const l = EF.befundeNachEngpass(AKD.befunde, 5);
    expect(l.map((b) => b.name)).toEqual(["LN-Kontrolle (erfunden)", "Neuer Auftrag", "Abwesenheit · Ersatz"]);
    expect(l[0].engpass).toBe(true);
    expect(l.filter((b) => b.engpass).length).toBe(1);
  });
  it("Engpass je Träger et Vom Ereignis gestartet : le goulot d'abord ; un Ausfall jamais", () => {
    karte({ [CLE]: "an" });
    expect(EF.traegerNachEngpass(TD.traeger, 5).map((t) => t.profil)).toEqual(["lnb", "verwaltung"]);
    expect(EF.startsNachEngpass(SD.starts, 5).map((s) => s.art)).toEqual(["ln_abgelehnt", "neuer_auftrag", "ausfall"]);
    expect(EF.startsNachEngpass(SD.starts, 2).map((s) => s.art)).toEqual(["neuer_auftrag", "ausfall", "ln_abgelehnt"]);   // goulot 2 : l'Ausfall n'est pas avancé
  });
  it("AUS ou sans goulot : la liste reçue, la même référence", () => {
    karte({});
    expect(EF.befundeNachEngpass(AKD.befunde, 5)).toBe(AKD.befunde);
    karte({ [CLE]: "an" });
    expect(EF.traegerNachEngpass(TD.traeger, null)).toBe(TD.traeger);
    expect(EF.startsNachEngpass(SD.starts, 6)).toBe(SD.starts);
  });
});

const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
function sauber(html) {
  expect(html).not.toMatch(/<select|type="date"/);
  expect(text(html)).not.toMatch(/undefined|NaN|\[object|\b[a-z]+_[a-z_]+\b/);
}

describe("③ ④ l'écran", () => {
  const alle = () => r(h("div", null, h(AblaufKontrolle, { start: AKD, engpass: { start: TD, drole: "chefin" }, ereignisStart: { start: SD, drole: "chefin" } })));
  it("AN + goulot 5 : chaque liste commence par le goulot, marqué « Engpass zuerst »", () => {
    karte({ [CLE]: "an", [AK]: "an" });
    EF._engpassGliedSetzen(5);
    const html = alle();
    const t = text(html);
    expect(t.indexOf("LN-Kontrolle (erfunden)")).toBeLessThan(t.indexOf("Neuer Auftrag"));
    expect((html.match(/Engpass zuerst/g) || []).length).toBe(3);   // un écart, un titulaire, un départ
    const k = html.slice(html.indexOf("Engpass je Träger"));
    expect(k.indexOf('data-traeger="bbbbbbbbbbbb"')).toBeLessThan(k.indexOf('data-traeger="aaaaaaaaaaaa"'));
    const st = html.slice(html.indexOf('data-ablauf='));
    expect(st.indexOf('data-art="ln_abgelehnt"')).toBeLessThan(st.indexOf('data-art="neuer_auftrag"'));
    sauber(html);
  });
  it("premium : l'Ablauf-Kontrolle aussi", () => {
    karte({ [CLE]: "an", [AK]: "an", [PREMIUM]: "an" });
    EF._engpassGliedSetzen(5);
    const html = r(h(AblaufKontrolle, { start: AKD, engpass: { start: TD, drole: "chefin" }, ereignisStart: { start: SD, drole: "chefin" } }));
    const t = text(html);
    expect(t.indexOf("LN-Kontrolle (erfunden)")).toBeLessThan(t.indexOf("Neuer Auftrag"));
    sauber(html);
  });
  it("clé n3 AUS : le rendu d'hier, à l'octet, même avec un goulot publié ; AN sans goulot : idem", () => {
    karte({ [AK]: "an" });
    const hier = r(h(AblaufKontrolle, { start: AKD }));
    EF._engpassGliedSetzen(5);
    expect(r(h(AblaufKontrolle, { start: AKD }))).toBe(hier);
    expect(hier).not.toContain("Engpass zuerst");
    karte({ [CLE]: "an", [AK]: "an" });
    EF._engpassGliedSetzen(null);
    const ohne = alle();
    expect(ohne).not.toContain("Engpass zuerst");
    EF._engpassGliedSetzen(6);   // la paie ne commande rien
    expect(alle()).toBe(ohne);
  });
});

describe("⑤ le Leitstand et HF2 #48", () => {
  it("le Leitstand publie r.kette (goulot du Soll sous Q1) ; aucune écriture, aucune autonomie dans le module", () => {
    const ls = fs.readFileSync("src/modules/zwillingRegler/leitstand/Leitstand.jsx", "utf8");
    expect(ls).toMatch(/useEngpassMelden\(r && r\.kette\)/);
    expect(ls).toMatch(/const kq = q1 \? ketteMitSollEngpass\(v\.kette, soll\) : v\.kette;/);
    const code = fs.readFileSync("src/modules/zwillingRegler/q2rest/engpassFuehrt.js", "utf8").split("\n").map((l) => l.replace(/\/\/.*$/, "")).filter((l) => !/^\s*(\/\*\*|\*)/.test(l)).join("\n");
    expect(code).not.toMatch(/\brpc\b|supabase|fetch\(|localStorage|logEreignis|stufe|autonom/);
  });
  it("le classement des options par leur effet (HF2 #48) reste dans ausnahmen.js, intouché par ce lot", () => {
    const a = fs.readFileSync("src/modules/zwillingRegler/leitstand/ausnahmen.js", "utf8");
    expect(a).toMatch(/o\.wirkung = katalogWirkung\(katalogZeile\(o\.katalog\)\); o\.gewicht = wirkungGewicht\(o\.wirkung, kette\);/);
    expect(a).not.toMatch(/engpassFuehrt/);
  });
});
