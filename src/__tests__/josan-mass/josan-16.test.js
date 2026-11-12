// ============================================================
//  SMART-JA01 · 12.11.2026 — LE BANC « JOSAN × 16 PROFILS » (mesure d'abord).
//  Plan : docs/PLAN-SMART-1112.md §5 JA1 (porteur M2, fenêtre F5).
//
//  CE QUE CE BANC FAIT. Pour chacun des seize profils (les quinze de bureau de
//  `DROLE_LABEL` + le Mitarbeiter), il pose cinq questions types au Josan
//  Assistant, par les MÊMES portes que l'écran, et il compte cinq chiffres :
//
//   ① deutsch   — « Deutsch zuerst » : une question allemande sur les manuels
//                 cite d'abord l'Unterweisung du profil, ne cite AUCUN manuel
//                 français quand une section allemande répond, et dit « Nur auf
//                 Französisch verfügbar » quand seul le français répond.
//                 Porte : `handbuchAntwort` (modules/assistent/kiFluss.js).
//   ② woher     — la réponse chiffrée du Faktenraum porte, sur CHAQUE phrase
//                 qui contient un nombre, un champ `herkunft` non vide.
//                 Porte : `frageStellen` puis `formulieren`.
//   ③ handeln   — l'ordre type du profil (V5 §5, « trois ordres fréquents »)
//                 devient un travail PRÉPARÉ : une porte que l'hôte offre
//                 (`TUEREN_VORHANDEN`), un oui exigé (`brauchtJa`), et autre
//                 chose qu'ouvrir un écran. Porte : `auftragAusSatz`.
//   ④ vorwarnen — Josan parle le premier : bureau, le matin du poste
//                 (`morgenLage`) compte au moins un fait ouvert dans un monde
//                 où chaque source de la file a un fait ouvert ; Mitarbeiter,
//                 l'onglet Heute monté comme `App.jsx` le monte rend une
//                 réponse avant toute question.
//   ⑤ lernen    — trois « nicht hilfreich » du profil sur son premier exemple
//                 font descendre cet exemple, ou l'écran le dit (« weniger
//                 davon »). Porte : `AssistentFrage` rendu (renderToStaticMarkup).
//
//  DEUX ÉTATS DES INTERRUPTEURS. AUS = la carte vide, c'est la prod ; EIN =
//  tous les interrupteurs `josan.*` du plan à « ein ». Un interrupteur n'ôte
//  jamais rien : EIN ≥ AUS, chiffre par chiffre.
//
//  CE QUI ROUGIT. Un chiffre sous son plancher (`BODEN`), en AUS comme en EIN ;
//  un EIN sous le AUS ; une grille qui n'a plus seize profils × cinq chiffres.
//  La CIBLE (16) est publiée à côté, elle n'est pas une assertion : le banc
//  mesure, chaque étape JA fait monter au moins un chiffre, et c'est elle qui
//  relève le plancher. Aucun skip, aucun it.fails.
//
//  Monde : celui des bancs de l'assistant (`lib/assistent/__tests__/s8-welt.js`,
//  lieux et personnes inventés). Aucune donnée réelle, aucun réseau.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { frageStellen, FRAGEN, FRAGE, woerterDerWelt } from "../../lib/assistent/faktenraum.js";
import { formulieren } from "../../lib/assistent/formulierung.js";
import { auftragAusSatz } from "../../lib/assistent/auftragAusSatz.js";
import { TUER, TUEREN_VORHANDEN } from "../../lib/assistent/auftragKatalog.js";
import { brauchtJa } from "../../lib/assistent/auftraege.js";
import { morgenLage } from "../../lib/assistent/morgen.js";
import { handbuchSuche } from "../../lib/assistent/handbuch.js";
import { HANDBUECHER } from "../../lib/assistent/handbuchIndex.js";
import { rueckmeldungNeu, rueckmeldungMerken, URTEIL } from "../../lib/assistent/rueckmeldung.js";
import { handbuchAntwort } from "../../modules/assistent/kiFluss.js";
import AssistentFrage from "../../modules/assistent/components/AssistentFrage.jsx";
import { welt as s8Welt, MALIK } from "../../lib/assistent/__tests__/s8-welt.js";

// ------------------------------------------------------------ la grille
const MA = "mitarbeiter";
export const PROFILE = Object.freeze([...Object.keys(DROLE_LABEL), MA]);
export const MASSE = Object.freeze(["deutsch", "woher", "handeln", "vorwarnen", "lernen"]);

/** Les interrupteurs du plan §5 (fiches docs/schalter/josan-*.md). */
export const JOSAN_SCHALTER = Object.freeze([
  "josan.deutsch_zuerst", "josan.woher", "josan.arbzg_tor", "josan.handeln",
  "josan.zustaendig", "josan.vorwarnen", "josan.lernen", "josan.ma_heute",
]);

/** Le plancher mesuré le 12.11 sur origin/coord/train-ecrans-5 (@bcf6e6d236).
 *  Une étape JA qui fait monter un chiffre relève SON plancher ici. */
export const BODEN = Object.freeze({
  AUS: { deutsch: 5, woher: 0, handeln: 3, vorwarnen: 10, lernen: 0 },
  EIN: { deutsch: 5, woher: 0, handeln: 3, vorwarnen: 10, lernen: 0 },
});
export const ZIEL = 16;

const JETZT = new Date(2026, 8, 30, 8, 0);
const PERSON = MALIK.person;
const kontextFuer = (p) => ({ drole: p === MA ? null : p, person: { ...PERSON }, sprache: "de" });
const weltS8 = () => s8Welt({ jetzt: JETZT });

/** Un stockage d'appareil en mémoire (jamais `localStorage`). */
function speicherNeu() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } };
}

// ------------------------------------------------------------ ① deutsch
/** Une question allemande par profil, sur son métier (V5 §5). */
export const HANDBUCH_FRAGE = Object.freeze({
  master: "Wie lade ich einen Benutzer ein und setze seine Rechte?",
  chefin: "Wie lese ich die Zahlen der Geschäftsführung?",
  teamleiter: "Wie verteile ich Aufgaben im Team?",
  einsatzleiter: "Wie plane ich eine Schicht im Wochenplan?",
  statistiker: "Wie lese ich die Statistik?",
  kraftstoff: "Wie prüfe ich einen Tankbeleg?",
  fuhrpark: "Wie weise ich ein Fahrzeug zu?",
  verwaltung: "Wie lege ich einen Mitarbeiter an?",
  lohn: "Wie prüfe ich den Lohn des Monats?",
  material: "Wie gebe ich Material aus?",
  lnb: "Wie bereite ich einen Leistungsnachweis vor?",
  projektmanager: "Wie lege ich einen Nachtrag an?",
  unterkunft: "Wie buche ich eine Unterkunft?",
  fahrgemeinschaft: "Wie stelle ich eine Fahrgemeinschaft zusammen?",
  qm: "Wie erfasse ich eine Abweichung?",
  mitarbeiter: "Wie unterschreibe ich meinen Leistungsnachweis?",
});

/** Un manuel français se reconnaît à son titre (« Notice … ») — lu dans l'index. */
const FRANZOESISCH = new Set(HANDBUECHER.filter((h) => /^Notice\b/i.test(String(h.titel || ""))).map((h) => h.h));
/** L'Unterweisung du profil, si l'index en a une. */
const eigeneUnterweisung = (p) => {
  const s = "unterweisung-" + p;
  return HANDBUECHER.some((h) => h.h === s) ? s : null;
};
/** Les mots « porteurs » (même règle que `handbuchAntwort` : 6 lettres et plus). */
const traegt = (x) => (x.woerter || []).some((w) => String(w).length >= 6);
const zitierteHefte = (antwort) => (antwort ? antwort.saetze : [])
  .map((s) => /^Handbuch ([^#\s]+)/.exec(String(s.quelleText || "")))
  .filter(Boolean).map((m) => m[1]);

function deutschMessen(p) {
  const q = HANDBUCH_FRAGE[p];
  const alle = handbuchSuche(q, { max: 10000 }).filter(traegt);
  const deutsche = alle.filter((x) => !FRANZOESISCH.has(x.handbuch));
  const a = handbuchAntwort(q, { erkannt: false }, "de", kontextFuer(p));
  const hefte = zitierteHefte(a);
  if (!alle.length) return { ok: true, grund: "kein Handbuch passt (Schweigen ist richtig)" };
  if (!hefte.length) return { ok: false, grund: "passende Abschnitte, aber keine Zitation" };
  if (deutsche.length) {
    const fr = hefte.filter((h) => FRANZOESISCH.has(h));
    if (fr.length) return { ok: false, grund: `französisch zitiert (${fr.join(", ")}) obwohl deutsch passt` };
    const eigen = eigeneUnterweisung(p);
    if (eigen && deutsche.some((x) => x.handbuch === eigen) && hefte[0] !== eigen) {
      return { ok: false, grund: `zuerst ${hefte[0]}, nicht die eigene ${eigen}` };
    }
    return { ok: true, grund: "deutsch zuerst" };
  }
  const gesagt = (a ? a.saetze : []).some((s) => /Nur auf Französisch/i.test(String(s.schluessel || s.text || "")));
  return gesagt ? { ok: true, grund: "nur französisch, und gesagt" } : { ok: false, grund: "nur französisch, ohne es zu sagen" };
}

// ------------------------------------------------------------ ② woher
/** La question chiffrée type : la journée au bureau, sa Schicht pour le MA. */
const zahlFrageFuer = (p) => (p === MA ? FRAGEN[FRAGE.WAS_FEHLT].beispiel : FRAGEN[FRAGE.TAGESLAGE].beispiel);
const herkunftDa = (h) => !!h && (typeof h === "string" ? !!h.trim() : typeof h === "object" && Object.keys(h).length > 0);

function woherMessen(p) {
  const e = frageStellen(zahlFrageFuer(p), kontextFuer(p), weltS8());
  if (!e.antwort) return { ok: false, grund: e.refus ? "Refus: " + (e.refus.code || "") : "keine Antwort" };
  const saetze = (formulieren(e, "de").saetze || []).filter((s) => /\d/.test(String(s.text || "")));
  if (!saetze.length) return { ok: false, grund: "keine Zahl in der Antwort" };
  const ohne = saetze.filter((s) => !herkunftDa(s.herkunft));
  return ohne.length ? { ok: false, grund: `${ohne.length}/${saetze.length} Zahlensätze ohne herkunft` } : { ok: true, grund: "jede Zahl mit herkunft" };
}

// ------------------------------------------------------------ ③ handeln
/** L'ordre type de chaque profil (V5 §5, premier des « trois ordres fréquents »).
 *  `{P}` = la personne du monde de banc. */
export const AUFTRAG_SATZ = Object.freeze({
  master: "Lade {P} ein",
  chefin: "Prüfe die Machbarkeit des Auftrags",
  teamleiter: "Weise {P} die Aufgabe zu",
  einsatzleiter: "Plane {P} am Montag in Musterstadt Nord ein",
  statistiker: "Erstelle die Tabelle der Kosten",
  kraftstoff: "Bereite die Entscheidung zur Kraftstoff-Anfrage vor",
  fuhrpark: "Weise {P} ein Fahrzeug zu",
  verwaltung: "Fordere bei {P} den Nachweis an",
  lohn: "Fordere bei {P} die Ist-Stunden an",
  material: "Bereite die Materialausgabe für {P} vor",
  lnb: "Mahne den Leistungsnachweis bei {P} an",
  projektmanager: "Lege den Nachtrag an",
  unterkunft: "Buche eine Unterkunft für {P}",
  fahrgemeinschaft: "Stell die Fahrgemeinschaft für morgen zusammen",
  qm: "Erfasse eine Abweichung in Musterstadt Nord",
  mitarbeiter: "Beantrage Urlaub vom 5. bis 9. Oktober",
});
/** Les portes que l'hôte offre aujourd'hui, comme fonctions (rien n'est appelé). */
const HOST_TUEREN = Object.freeze(Object.fromEntries(TUEREN_VORHANDEN.map((t) => [t, () => null])));

function handelnMessen(p) {
  const satz = AUFTRAG_SATZ[p].replace("{P}", PERSON.name);
  const w = weltS8();
  const b = auftragAusSatz(satz, { erkannt: false, tueren: HOST_TUEREN, woerter: woerterDerWelt(w), jetzt: JETZT.toISOString() });
  if (!b) return { ok: false, grund: "nicht als Auftrag gelesen" };
  if (!b.auftrag) return { ok: false, grund: "Tür fehlt: " + (b.fehlt || []).join(", ") };
  if ((b.fehlt || []).length) return { ok: false, grund: "Tür fehlt: " + b.fehlt.join(", ") };
  if (!brauchtJa(b.auftrag.stufe)) return { ok: false, grund: `nur « ${b.auftrag.stufe} » (${b.auftrag.id})` };
  const tueren = (b.auftrag.schritte || []).map((s) => s.porte);
  if (!tueren.some((t) => t !== TUER.GEH_ZU)) return { ok: false, grund: `öffnet nur einen Schirm (${b.auftrag.id})` };
  return { ok: true, grund: `vorbereitet: ${b.auftrag.id}` };
}

// ------------------------------------------------------------ ④ vorwarnen
/** Le monde de la file : chaque source lisible porte UN fait ouvert. */
const WELT_OFFEN = Object.freeze({
  jetzt: "2026-10-02T06:00:00.000Z",
  problemSchichten: [{ id: "p1", weekTag: "KW40", bi: 0, d: 0, titel: "Musterstadt Nord", grund: "Problem" }],
  lnFehlt: [{ id: "l1", weekTag: "KW40", bi: 0, d: 0, titel: "Musterstadt Nord" }],
  lnAbgelehnt2x: [{ id: "l2", titel: "Musterstadt Nord" }],
  schichtUnbestaetigt: [{ id: "s1", weekTag: "KW40", bi: 0, d: 0, titel: "Musterstadt Nord" }],
  kraftstoffOffen: 1, belegeFehlen: 1, maNichtPlanbar: 1, todosUeberfaellig: 1,
  kontrolleOffen: [{ id: "k1", titel: "Kontrolle" }], abwesenheitOffen: [{ id: "a1" }],
  materialNichtBereit: [{ id: "m1", titel: "Material" }], unterkunftFehlt: [{ id: "u1" }],
  berichtKritisch: [{ id: "b1", titel: "Bericht" }], todosBlockiert: [{ id: "t1", titel: "Aufgabe" }],
  einweisungFehlt: [{ id: "e1" }], akten: [],
});

/** L'onglet Heute du Mitarbeiter, monté avec les props d'App.jsx (`tab==="heute"`). */
const maHeuteMarkup = (extra = {}) => renderToStaticMarkup(createElement(AssistentFrage, {
  sprache: "de", beispiele: ["was_fehlt"], kontext: kontextFuer(MA), welt: weltS8, speicher: null, jetzt: JETZT, ...extra,
}));

function vorwarnenMessen(p) {
  if (p === MA) {
    const html = maHeuteMarkup();
    return /data-anker="assistent\.satz"/.test(html)
      ? { ok: true, grund: "Heute spricht zuerst" } : { ok: false, grund: "Heute schweigt bis zur ersten Frage" };
  }
  const l = morgenLage(p, WELT_OFFEN);
  if (!l) return { ok: false, grund: "kein Morgen" };
  const offen = l.lesungen.filter((x) => x.gemessen && x.zahl > 0);
  return offen.length ? { ok: true, grund: offen.map((x) => x.wort).join(" · ") } : { ok: false, grund: "der Morgen meldet nichts" };
}

// ------------------------------------------------------------ ⑤ lernen
const chips = (html) => [...html.matchAll(/data-anker="assistent\.beispiel"[^>]*>([^<]*)</g)].map((m) => m[1]);

function lernenMessen(p) {
  const k = kontextFuer(p);
  const props = p === MA
    ? { sprache: "de", beispiele: ["was_fehlt"], kontext: k, welt: weltS8, jetzt: JETZT }
    : { sprache: "de", gross: true, kontext: k, welt: weltS8, jetzt: JETZT };
  const vorher = renderToStaticMarkup(createElement(AssistentFrage, { ...props, speicher: speicherNeu() }));
  const erste = chips(vorher)[0] || FRAGEN[FRAGE.WAS_FEHLT].beispiel;
  const sp = speicherNeu();
  for (let i = 0; i < 3; i += 1) {
    rueckmeldungMerken(sp, rueckmeldungNeu({ frage: erste, urteil: URTEIL.NICHT, profil: k.drole || MA, erkannt: true,
      zeit: new Date(JETZT.getTime() + i * 60000).toISOString() }));
  }
  const nachher = renderToStaticMarkup(createElement(AssistentFrage, { ...props, speicher: sp }));
  if (/weniger davon/i.test(nachher)) return { ok: true, grund: "sagt « weniger davon »" };
  const c = chips(nachher);
  if (c.length && c[0] !== erste && c.includes(erste)) return { ok: true, grund: "Beispiel abgestiegen" };
  return { ok: false, grund: "3× nicht hilfreich ändert nichts" };
}

// ------------------------------------------------------------ la mesure
const MESSER = { deutsch: deutschMessen, woher: woherMessen, handeln: handelnMessen, vorwarnen: vorwarnenMessen, lernen: lernenMessen };

function messen(stand) {
  _readFromFuerBank(stand === "EIN" ? Object.fromEntries(JOSAN_SCHALTER.map((s) => [s, "ein"])) : null);
  const zeilen = {};
  for (const p of PROFILE) {
    zeilen[p] = {};
    for (const m of MASSE) {
      try { zeilen[p][m] = MESSER[m](p); } catch (err) { zeilen[p][m] = { ok: false, grund: "Fehler: " + (err && err.message) }; }
    }
  }
  const zahlen = Object.fromEntries(MASSE.map((m) => [m, PROFILE.filter((p) => zeilen[p][m].ok).length]));
  return { zeilen, zahlen };
}

const ERGEBNIS = {};
afterAll(() => {
  _readFromFuerBank(null);
  // LE BANC PUBLIE SES CHIFFRES : une ligne par état, puis le détail des rouges.
  const zeilen = [];
  for (const stand of ["AUS", "EIN"]) {
    const r = ERGEBNIS[stand];
    if (!r) continue;
    zeilen.push(`[josan-16] ${stand} · ` + MASSE.map((m) => `${m} ${r.zahlen[m]}/${ZIEL}`).join(" · "));
  }
  const r = ERGEBNIS.EIN || ERGEBNIS.AUS;
  if (r) for (const p of PROFILE) zeilen.push(`[josan-16]   ${p.padEnd(16)} ` + MASSE.map((m) => `${r.zeilen[p][m].ok ? "✓" : "·"} ${m}: ${r.zeilen[p][m].grund}`).join(" | "));
  console.log(zeilen.join("\n"));
});

describe("SMART-JA01 · Josan × 16 Profile — die Grille", () => {
  it("seize profils : les quinze de bureau et le Mitarbeiter, chacun avec ses cinq questions", () => {
    expect(PROFILE).toHaveLength(16);
    expect(new Set(PROFILE).size).toBe(16);
    for (const p of PROFILE) {
      expect(HANDBUCH_FRAGE[p], `${p} : question des manuels`).toBeTruthy();
      expect(AUFTRAG_SATZ[p], `${p} : ordre type`).toBeTruthy();
    }
    expect(Object.keys(HANDBUCH_FRAGE).sort()).toEqual([...PROFILE].sort());
    expect(Object.keys(AUFTRAG_SATZ).sort()).toEqual([...PROFILE].sort());
  });
});

describe.each(["AUS", "EIN"])("SMART-JA01 · Josan × 16 Profile — %s", (stand) => {
  it("chaque profil reçoit un verdict sur chacun des cinq chiffres, avec son motif", () => {
    const r = messen(stand);
    ERGEBNIS[stand] = r;
    for (const p of PROFILE) {
      for (const m of MASSE) {
        expect(typeof r.zeilen[p][m].ok, `${stand} ${p} ${m}`).toBe("boolean");
        expect(String(r.zeilen[p][m].grund || "").trim(), `${stand} ${p} ${m} : un verdict sans motif`).not.toBe("");
      }
    }
  });

  it.each(MASSE)("%s : le chiffre ne descend pas sous son plancher", (m) => {
    const r = ERGEBNIS[stand] || (ERGEBNIS[stand] = messen(stand));
    const rote = PROFILE.filter((p) => !r.zeilen[p][m].ok).map((p) => `${p}: ${r.zeilen[p][m].grund}`);
    expect(r.zahlen[m], `${stand} ${m} = ${r.zahlen[m]}/${ZIEL} — ${rote.join(" | ")}`).toBeGreaterThanOrEqual(BODEN[stand][m]);
    expect(r.zahlen[m]).toBeLessThanOrEqual(ZIEL);
  });
});

describe("SMART-JA01 · un interrupteur n'ôte jamais rien", () => {
  it.each(MASSE)("%s : EIN ≥ AUS, profil par profil", (m) => {
    const aus = ERGEBNIS.AUS || (ERGEBNIS.AUS = messen("AUS"));
    const ein = ERGEBNIS.EIN || (ERGEBNIS.EIN = messen("EIN"));
    const verloren = PROFILE.filter((p) => aus.zeilen[p][m].ok && !ein.zeilen[p][m].ok);
    expect(verloren, `${m} : perdu en EIN — ${verloren.join(", ")}`).toEqual([]);
    _readFromFuerBank(null);
  });
});
