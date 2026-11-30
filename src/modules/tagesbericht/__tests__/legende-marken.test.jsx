// ============================================================
//  TAGESBERICHT · M3 légende (hotfix de la propriétaire, 27.11.2026) : « les légendes doivent être VRAIMENT
//  différenciables — en regardant le tableau, on peut directement savoir ce qui se passe ».
//   ① legende.js : un marqueur UNIQUE par état (signe et libellé distincts) ; la règle du marqueur d'un jour
//   ② Kalender Team (clé design) : chaque case porte le marqueur de son état, son libellé en title ET aria-label
//      (le même), le week-end aucun marqueur ; la légende montre les MÊMES marqueurs (en grand) avec leur libellé
//   ③ Mein / Lesen › Monat et KW, « Diese Woche » : les mêmes marqueurs ; la KW a sa légende
//   ④ clé AUS : aucune trace (ni marqueur, ni title, ni légende neuve) — les empreintes « aus » ne bougent pas
//   ⑤ la feuille : un bloc sous .tb-modul[data-design], sans hex, sans « gold » dans une valeur, sans !important,
//      z-index ni sticky ; tailles en --fs-* ; police var(--jf) ; une teinte par marqueur ; légende ≥ 18 px ;
//      plus de fond vert pâle sous une case saisie du Kalender
//  Données inventées (uuid et noms de démo) ; aucune donnée de paie ni de congés.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { MARKEN, MARKEN_REIHE, MARKE_STATUS, markeVon } from "../legende.js";
import TeamKalender from "../components/TeamKalender.jsx";
import MonatKalender from "../components/MonatKalender.jsx";
import KwLeiste from "../components/KwLeiste.jsx";
import MiniWoche from "../components/MiniWoche.jsx";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";

const M = "tagesbericht:modul", DS = "tagesbericht:design";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
afterEach(() => karte(undefined));

const HEUTE = "2026-11-30";   // lundi : la KW 48 (23.11. – 29.11.) est passée
const KW48 = ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29"];
const tag = (datum, status, text = "") => ({ datum, status, von: null, bis: null, version: 1,
  eintraege: text ? [{ thema_id: "t-1", erledigt: text }] : [] });
/** Une personne inventée : lundi Büro saisi, mardi Urlaub, mercredi Krank, jeudi Schulung, vendredi rien (offen),
 *  samedi rien (week-end), dimanche Frei. */
const TEAM = Object.freeze({ personen: [{
  profil_id: "p-a", email: "person-a@demo.test", person: {}, funktionen: [{ gueltig_ab: "2026-01-01" }],
  tage: [tag(KW48[0], "buero", "Touren geplant"), tag(KW48[1], "urlaub"), tag(KW48[2], "krank"), tag(KW48[3], "schulung"), tag(KW48[6], "frei")],
}, {
  profil_id: "p-b", email: "person-b@demo.test", person: {}, funktionen: [{ gueltig_ab: "2026-01-01" }],
  tage: [tag(KW48[0], "feiertag"), tag(KW48[1], "homeoffice", "Angebote")],
}] });
const ERWARTET_A = ["erfasst", "urlaub", "krank", "schulung", "offen", null, "frei"];

/** Les cases rendues : [datum, data-marke, title, aria-label, signe du marqueur] dans l'ordre. */
function zellen(html, klasse) {
  const out = [];
  const re = new RegExp(`<button[^>]*class="[^"]*${klasse}[^"]*"[^>]*>([\\s\\S]*?)</button>`, "g");
  let m;
  while ((m = re.exec(html))) {
    const kopf = m[0].slice(0, m[0].indexOf(">") + 1);
    const attr = (n) => { const a = new RegExp(` ${n}="([^"]*)"`).exec(kopf); return a ? a[1] : null; };
    const zeichen = /<span class="tb-marke[^"]*"[^>]*>([^<]*)<\/span>/.exec(m[1]);
    out.push({ datum: attr("data-datum"), marke: attr("data-marke"), title: attr("title"), aria: attr("aria-label"), zeichen: zeichen ? zeichen[1] : null, innen: m[1] });
  }
  return out;
}
const legendeVon = (html) => {
  const a = html.indexOf('<ul class="tb-legende tb-marken-legende');
  const ul = html.slice(a, html.indexOf("</ul>", a) + 5);
  return [...ul.matchAll(/<li data-legende="([^"]+)">(?:<span class="([^"]*)"[^>]*>([^<]*)<\/span>)?([^<]*)<\/li>/g)]
    .map((x) => ({ art: x[1], klasse: x[2], zeichen: x[3], text: x[4] }));
};

describe("① legende.js — un marqueur unique par état", () => {
  it("sept états, sept signes et sept libellés distincts ; l'ordre de la légende les couvre tous", () => {
    expect([...MARKEN_REIHE].sort()).toEqual(Object.keys(MARKEN).sort());
    const zeichen = MARKEN_REIHE.map((k) => MARKEN[k].zeichen);
    const labels = MARKEN_REIHE.map((k) => MARKEN[k].label);
    expect(new Set(zeichen).size).toBe(7);
    expect(new Set(labels).size).toBe(7);
    expect(zeichen).toEqual(["✓", "!", "U", "K", "S", "F", "FT"]);
    expect(labels).toEqual(["Erfasst", "Offen", "Urlaub", "Krank", "Schulung", "Frei", "Feiertag"]);
  });
  it("la règle : un statut d'absence a SON marqueur (avant ✓) ; ✓ saisi ; FT férié ; ! dû ; rien sinon", () => {
    for (const s of MARKE_STATUS) expect(markeVon({ status: s, erfasst: true })).toBe(s);
    expect(markeVon({ status: "buero", erfasst: true })).toBe("erfasst");
    expect(markeVon({ status: "homeoffice", offen: true })).toBe("offen");
    expect(markeVon({ feiertag: true })).toBe("feiertag");
    expect(markeVon({ feiertag: true, erfasst: true })).toBe("erfasst");
    expect(markeVon({ offen: true })).toBe("offen");
    expect(markeVon({})).toBe(null);
    expect(markeVon()).toBe(null);
  });
});

describe("② Kalender Team (clé design) — la case dit son état d'un coup d'œil", () => {
  it("chaque case porte le marqueur de son état, le week-end aucun ; title = aria-label, avec le libellé du statut", () => {
    karte({ [M]: "an", [DS]: "an" });
    const html = renderToStaticMarkup(<TeamKalender team={TEAM} von={KW48[0]} bis={KW48[6]} heute={HEUTE} />);
    const a = zellen(html, "tb-tk-zelle").slice(0, 7);
    expect(a.map((z) => z.datum)).toEqual(KW48);
    expect(a.map((z) => z.marke)).toEqual(ERWARTET_A);
    for (const z of a) {
      expect(z.title, z.datum).toBe(z.aria);
      expect(z.zeichen).toBe(z.marke ? MARKEN[z.marke].zeichen : null);
      if (z.marke) expect(z.innen).toContain(`class="tb-marke tb-marke--${z.marke}" data-marke="${z.marke}" aria-hidden="true"`);
    }
    expect(a[1].title).toContain("Urlaub");
    expect(a[2].title).toContain("Krank");
    expect(a[3].title).toContain("Schulung");
    expect(a[4].title).toContain("Offen");
    expect(a[5].title).toContain("Wochenende");
    expect(a[0].title).toMatch(/Büro · erfasst$/);
    const b = zellen(html, "tb-tk-zelle").slice(7, 14);
    expect(b.slice(0, 2).map((z) => z.marke)).toEqual(["feiertag", "erfasst"]);
    expect(b[1].title).toMatch(/Homeoffice · erfasst$/);
  });
  it("la liste du téléphone (mini-mois) porte les mêmes marqueurs", () => {
    karte({ [M]: "an", [DS]: "an" });
    const html = renderToStaticMarkup(<TeamKalender team={TEAM} von={KW48[0]} bis={KW48[6]} heute={HEUTE} />);
    const mini = zellen(html, "tb-tk-minitag").slice(0, 7);
    expect(mini.map((z) => z.marke)).toEqual(ERWARTET_A);
    for (const z of mini) expect(z.title).toBe(z.aria);
  });
  it("la légende : les sept marqueurs (les mêmes signes, en grand) avec leur libellé, puis Wochenende et Heute", () => {
    karte({ [M]: "an", [DS]: "an" });
    const html = renderToStaticMarkup(<TeamKalender team={TEAM} von={KW48[0]} bis={KW48[6]} heute={HEUTE} />);
    const l = legendeVon(html);
    expect(l.map((x) => x.art)).toEqual([...MARKEN_REIHE, "we", "heute"]);
    for (const x of l.slice(0, 7)) {
      expect(x.klasse).toBe(`tb-marke tb-marke--${x.art} tb-marke--gross`);
      expect(x.zeichen).toBe(MARKEN[x.art].zeichen);
      expect(x.text).toBe(MARKEN[x.art].label);
    }
    expect(l.slice(7).map((x) => x.text)).toEqual(["Wochenende", "Heute"]);
    expect(html).not.toContain("tb-legende-punkt");
  });
});

describe("③ Mein / Lesen (Monat, KW) et « Diese Woche » — les mêmes marqueurs", () => {
  const bericht = Object.freeze({ profil_id: "p-ich", zuordnungen: [{ funktion_id: "f-1", gueltig_ab: "2026-01-01", gueltig_bis: null }],
    tage: TEAM.personen[0].tage });
  it("Monat : la case du jour porte le marqueur, title = aria-label ; la légende est celle du Kalender", () => {
    karte({ [M]: "an", [DS]: "an" });
    const html = renderToStaticMarkup(<MonatKalender bericht={bericht} jahr={2026} monat={11} heute={HEUTE} onTagOeffnen={() => {}} />);
    const z = Object.fromEntries(zellen(html, "tb-monat-tag").map((x) => [x.datum, x]));
    expect(KW48.map((d) => z[d].marke)).toEqual(ERWARTET_A);
    for (const d of KW48) { expect(z[d].title).toBe(z[d].aria); expect(z[d].zeichen).toBe(z[d].marke ? MARKEN[z[d].marke].zeichen : null); }
    expect(z[KW48[1]].title).toContain("Urlaub");
    expect(legendeVon(html).map((x) => x.art)).toEqual([...MARKEN_REIHE, "we", "heute"]);
    expect(html).not.toMatch(/>[●○▶]</);
  });
  it("KW : les sept cartes portent leur marqueur, et la KW a sa légende", () => {
    karte({ [M]: "an", [DS]: "an" });
    const html = renderToStaticMarkup(<KwLeiste bericht={bericht} datum={KW48[2]} heute={HEUTE} onTagOeffnen={() => {}} />);
    expect(zellen(html, "tb-kw-tag").map((x) => x.marke)).toEqual(ERWARTET_A);
    expect(legendeVon(html).map((x) => x.art)).toEqual([...MARKEN_REIHE, "we", "heute"]);
  });
  it("« Diese Woche » : le marqueur devant le mot de l'état (Urlaub = U, Krank = K, Schulung = S, offen = !)", () => {
    karte({ [M]: "an", [DS]: "an" });
    const html = renderToStaticMarkup(<MiniWoche bericht={bericht} datum={KW48[2]} heute={HEUTE} onTagOeffnen={() => {}} />);
    const marken = [...html.matchAll(/data-datum="([^"]+)"[\s\S]*?tb-miniwoche-zustand"(?: data-marken="ja" data-art="[a-z]+")?>(?:<span class="tb-marke tb-marke--([a-z]+)")?/g)].map((x) => [x[1], x[2] || null]);
    expect(marken).toEqual(KW48.map((d, i) => [d, ERWARTET_A[i]]));
  });
});

describe("④ clé AUS — aucune trace", () => {
  it("Kalender Team, Monat, KW : ni marqueur, ni title, ni légende neuve ; l'écran d'hier", () => {
    karte({ [M]: "an" });
    const team = renderToStaticMarkup(<TeamKalender team={TEAM} von={KW48[0]} bis={KW48[6]} heute={HEUTE} />);
    const bericht = { profil_id: "p-ich", zuordnungen: [], tage: TEAM.personen[0].tage };
    const monat = renderToStaticMarkup(<MonatKalender bericht={bericht} jahr={2026} monat={11} heute={HEUTE} onTagOeffnen={() => {}} />);
    const kw = renderToStaticMarkup(<KwLeiste bericht={bericht} datum={KW48[2]} heute={HEUTE} onTagOeffnen={() => {}} />);
    for (const html of [team, monat, kw]) {
      expect(html).not.toContain("tb-marke");
      expect(html).not.toContain("data-marke");
      expect(html).not.toContain('data-marken="ja"');
    }
    expect(team).toContain("tb-legende-punkt tb-monat-tag--erfasst");
    expect(monat).toContain('<span class="tb-legende-punkt tb-monat-tag--erfasst" aria-hidden="true">●</span>');
    expect(zellen(monat, "tb-monat-tag").every((z) => z.title === null)).toBe(true);
  });
});

describe("⑤ la feuille — bloc « M3 · légende »", () => {
  const a = TAGESBERICHT_CSS.indexOf("/* ====== M3 · légende");
  const b = TAGESBERICHT_CSS.indexOf("/* ====== fin M3 · légende ====== */");
  const block = TAGESBERICHT_CSS.slice(a, b);
  const regeln = block.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").filter((l) => l.trim());
  it("existe, et chaque règle est sous .tb-modul[data-design]", () => {
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    for (const r of regeln) {
      const sel = r.startsWith("@media") ? r.slice(r.indexOf("{") + 1) : r;
      for (const s of sel.slice(0, sel.indexOf("{")).split(/,(?![^(]*\))/)) expect(s.trim(), s).toMatch(/^(\[data-theme=dark\] )?\.tb-modul\[data-design\]/);
    }
  });
  it("sans hex, sans « gold » dans une valeur, sans !important, z-index ni sticky ; tailles en --fs-*, police var(--jf)", () => {
    const ohne = regeln.join("\n");
    expect(ohne).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    const werte = [...ohne.matchAll(/:\s*([^;{}]+)[;}]/g)].map((x) => x[1]);
    for (const w of werte) expect(w).not.toMatch(/gold/i);
    expect(ohne).not.toMatch(/!important|z-index|sticky/);
    for (const f of ohne.matchAll(/font-size:([^;}]+)/g)) expect(f[1]).toMatch(/^var\(--fs-[a-z0-9]+\)$/);
    for (const f of ohne.matchAll(/font-family:([^;}]+)/g)) expect(f[1]).toBe("var(--jf)");
  });
  it("une teinte par marqueur (aucune n'en double une autre), le signe à la couleur de la carte", () => {
    const teinte = Object.fromEntries(MARKEN_REIHE.map((k) => [k, (new RegExp(`span\\.tb-marke--${k}\\{--tbm-c:([^;}]+)`).exec(block) || [])[1]]));
    for (const k of MARKEN_REIHE) expect(teinte[k], k).toBeTruthy();
    expect(new Set(Object.values(teinte)).size).toBe(7);
    expect(block).toMatch(/span\.tb-marke\{[^}]*color:var\(--tbd-card\)/);
    expect(block).toMatch(/span\.tb-marke--offen\{[^}]*background:var\(--tbd-card\);color:var\(--tbm-warn\)/);
    expect(block).toMatch(/span\.tb-marke--erfasst\{[^}]*border-radius:50%/);
  });
  it("légende ≥ 18 px ; plus de point ::after ni de fond vert pâle sous une case saisie ; week-end teinté (voile translucide, aucun dégradé)", () => {
    const gross = Number(/--tbm-gross:(\d+)px/.exec(block)[1]);
    expect(gross).toBeGreaterThanOrEqual(18);
    expect(block).toMatch(/span\.tb-marke--gross\{width:var\(--tbm-gross\);height:var\(--tbm-gross\)/);
    expect(block).toMatch(/\.tb-marke-flaeche\{[^}]*width:var\(--tbm-gross\);height:var\(--tbm-gross\)/);
    expect(block).toMatch(/\.tb-tk \.tb-teamkal-zelle\.tb-tk-zelle::after,[^{]*\{content:none\}/);
    expect(block).toMatch(/\.tb-tk \.tb-teamkal-zelle\.tb-tk-zelle\.tb-monat-tag--erfasst\{background:transparent\}/);
    expect(block).toMatch(/--tbm-we:color-mix\(in oklab,var\(--tbd-neutral\) \d+%,transparent\)/);   // M9 (01.12) : le voile du week-end se mêle au jeton neutre depuis c420ac22fc (charte4b : un jeton de texte, --tbd-muted → --tx-muted, ne peint jamais un fond) ; même voile translucide, même preuve (hier : var(--tbd-muted))
    expect(block).not.toMatch(/gradient/);
  });
});
