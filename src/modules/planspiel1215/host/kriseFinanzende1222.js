// ============================================================
//  PLANSPIEL · KRISE · FINANZENDE (C2-KONZEPT, 22.12.2026) — concept ch. 09 « Une crise complète, du devis au résultat » :
//  la fin financière (Rechnung zuordnen, verfolgen, Storno, Zahlung, Ergebnis), jouée en automatique jusqu'au niveau 4.
//  Clé planspiel:krise_finanzende_1222, livrée AUS (fiche docs/schalter/planspiel-krise-finanzende-1222.md).
//  Trou relevé par C2-PS-KONZEPT-T5 / COORD2 : la crise du Planspiel (planspiel:konzept_krise_1221) s'arrêtait à la
//  Belastungsprobe et au dossier ; les anciens Abläufe v1 « rechnung_verfolgung » / « storno_ausgangsrechnung » ont été retirés
//  (K8, hotfix:alt_weg_1217 : « aucun geste »). Ici, RIEN N'EST INVENTÉ :
//   · les Rechnungen = le Rechnungsausgang déjà lu par le Planspiel (state:rechnreg, host/innenFinanzenLesen1220.js), leur état
//     = la règle du Planspiel (lesen/innen/finanzen.js : storniert, bezahlt, überfällig, offen ; colonne vide = « nicht gelesen ») ;
//   · le niveau de chaque pas = le plafond du catalogue réel (lesen/pupitre.gen.json, gesteDeckel) et sa raison écrite ;
//     demandé : Stufe 4 ; joué : min(4, plafond). La Zahlung reste à la Stufe 1 (« Ob Geld eingegangen ist, ist ein Fakt des
//     Kontos … ») : le Planspiel le DIT, il ne la joue pas plus haut ;
//   · Storno : aucun geste dans l'app (verdict K8) — l'état est LU dans le registre, jamais joué.
//  Aucune écriture : c'est une Probe, « nur durchgespielt ». Pur (le chargement est dans `finanzendeLaden`, appelé au geste).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { lesenInnenFinanzen } from "../lesen/innen/finanzen.js";
import { STUFE_NAME, STUFE_HART } from "../lesen/pupitre.js";

export const KRISE_FINANZENDE_SCHALTER = "planspiel:krise_finanzende_1222";
export const kriseFinanzendeAn = (an = schalterAn) => { try { return an(KRISE_FINANZENDE_SCHALTER) === true; } catch { return false; } };

//  R25 (recette 60, 22.12.2026) — clé fix:krise_finanzende_gutschrift_1222, livrée AUS (fiche docs/schalter/fix-krise-finanzende-gutschrift-1222.md) :
//  la Rechnung avec son Leistungszeitraum, et la Gutschrift rattachée à SA Rechnung (règle de l'app : lib/geld.js gutschriftenMindern).
export const FINANZENDE_GUTSCHRIFT_SCHALTER = "fix:krise_finanzende_gutschrift_1222";
export const finanzendeGutschriftAn = (an = schalterAn) => { try { return an(FINANZENDE_GUTSCHRIFT_SCHALTER) === true; } catch { return false; } };

export const NICHT_GELESEN = "nicht gelesen";
export const GEWUENSCHT = 4;   // « jouable en automatique jusqu'au niveau 4 » : demandé partout, plafonné par le catalogue
const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const norm = (s) => txt(s).toLowerCase().replace(/\s+/g, " ");

/** Les pas de l'Ablauf « Krise · bis zum Ergebnis », dans l'ordre ; `ablauf`/`geste` = le catalogue réel (null : aucun geste). */
export const SCHRITTE = Object.freeze([
  Object.freeze({ key: "zuordnen", titel: "Rechnung der Baustelle zuordnen", ablauf: "D2.ln.rechnungBestaetigen", geste: "ln.rechnungBestaetigenMitPlan" }),
  Object.freeze({ key: "verfolgen", titel: "Rechnung verfolgen: offen, überfällig", ablauf: "D1.app.manuelleRechnung", geste: "app.manuelleRechnungBezahltUmschalten", warum: "Bezahlt oder offen setzt nur ein Mensch, im geöffneten Rechnungsfenster." }),
  Object.freeze({ key: "storno", titel: "Storno: Rechnung aus dem Kreis", ablauf: null, geste: null }),
  Object.freeze({ key: "zahlung", titel: "Zahlungseingang erfassen", ablauf: "D2.ln.zahlungseingang", geste: "ln.zahlungseingangSetzen", warum: "Ob das Geld da ist, weiß nur, wer das Konto sieht." }),
]);

/** La date d'une lecture, à l'heure de Berlin (« 22.12.2026, 05:00 Uhr ») ; un texte déjà écrit reste ; vide → « nicht gelesen ». */
const UHR = (() => { try { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return null; } })();
export function standText(v) {
  const s = txt(v); if (!s) return NICHT_GELESEN;
  const tag = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if (tag) return `${tag[3]}.${tag[2]}.${tag[1]}`;
  if (!/^\d{4}-\d{2}-\d{2}T/.test(s)) return s;
  const d = new Date(s); return UHR && !Number.isNaN(d.getTime()) ? `${UHR.format(d)} Uhr` : NICHT_GELESEN;
}

const WER = Object.freeze({
  4: "Josan macht es selbst, du kannst widersprechen.",
  3: "Josan macht es nach deinem Ja.",
  2: "Josan schlägt vor, du entscheidest.",
  1: "Josan meldet es; ein Mensch trägt es ein.",
  0: "Aus.",
});

/** Le plafond d'un geste dans le catalogue réel → { deckel, grund } ; absent → { deckel:null, grund:"nicht im Katalog" }. */
export function deckelVon(gen, ablauf, geste) {
  const a = gen && gen.ablaeufe && ablauf ? gen.ablaeufe[ablauf] : null;
  const s = a ? liste(a.s).find((x) => Array.isArray(x) && x[0] === geste) : null;
  if (!s || !Number.isInteger(s[2])) return { deckel: null, grund: "nicht im Katalog" };
  //  la raison du catalogue, sans ses renvois au code entre parenthèses (« (App.jsx: setFin, …) » : l'app les efface à l'écran)
  const g = Number.isInteger(s[3]) && s[3] >= 0 ? txt(liste(gen.gruende)[s[3]]).replace(/\s*\([^)]*\)/g, "") : "";
  return { deckel: s[2], grund: g };
}

/** Le niveau joué d'un pas : demandé 4, plafonné (catalogue, STUFE_HART). Sans geste : « nur gelesen ». */
export function stufeFuer(gen, schritt) {
  if (!schritt.geste) return { gewuenscht: GEWUENSCHT, wirksam: null, stufeName: "nur gelesen", wer: "In der App gibt es dafür keinen Schritt: der Zustand steht im Rechnungsausgang und wird nur gelesen.", grund: "" };
  const { deckel, grund } = deckelVon(gen, schritt.ablauf, schritt.geste);
  if (deckel == null) return { gewuenscht: GEWUENSCHT, wirksam: null, stufeName: NICHT_GELESEN, wer: `Stufe: ${NICHT_GELESEN} (Katalog).`, grund: "" };
  const w = Math.max(0, Math.min(GEWUENSCHT, deckel, STUFE_HART));
  return { gewuenscht: GEWUENSCHT, wirksam: w, stufeName: STUFE_NAME[w] || String(w), wer: WER[w] || "", grund: w < GEWUENSCHT ? grund : "", warum: w < GEWUENSCHT ? schritt.warum || "" : "" };
}

/**
 * La fin financière de la crise, sur le registre lu. PUR.
 * @param rechnreg  { stand, rows } (host/innenFinanzenLesen1220.js) ou null (« nicht gelesen »)
 * @param baustellen les Baustellen de la nuit de la crise (konzeptKriseModell1221 : r.stadt.baustellen)
 * @param gen       lesen/pupitre.gen.json (plafonds) ; rechte : ansichten du profil ; heute : AAAA-MM-JJ
 * → { gelesen:false, grund } | { gelesen:true, rechnungen:[{nr, zustand, zustandText, faellig}], summe, schritte:[…], ergebnis }
 */
export function finanzende({ rechnreg = null, baustellen = [], gen = null, rechte = null, heute = null, mindern = null } = {}) {
  const B = liste(baustellen).map(norm).filter(Boolean);
  if (!B.length) return { gelesen: false, grund: "Erst die Krise durchspielen: dann stehen hier die Rechnungen ihrer Baustellen." };
  if (!rechnreg || !Array.isArray(rechnreg.rows)) return { gelesen: false, grund: `Rechnungsausgang: ${NICHT_GELESEN}. Ohne gelesenes Register wird nichts durchgespielt.` };
  const rows = rechnreg.rows.filter((z) => z && B.includes(norm(z.baustelle)));
  const lesen = lesenInnenFinanzen({ rechnreg: { stand: rechnreg.stand, rows } }, { heute, rechte });
  if (!lesen || lesen.verweigert) return { gelesen: false, grund: "Rechnungen nur mit der Sicht „Finanzen“ (Rechte des Profils)." };
  const rechnungen = liste(lesen.objekte).filter((o) => o.art === "rechnung")
    .map((o) => ({ nr: o.titel.replace(/^Rechnung /, ""), zustand: o.zustand, zustandText: o.zustandText, faellig: o.werte ? o.werte.faellig : NICHT_GELESEN }));
  const summe = { offen: 0, ueberfaellig: 0, bezahlt: 0, storniert: 0, gutschrift: 0, unbekannt: 0 };
  for (const r of rechnungen) summe[summe[r.zustand] != null ? r.zustand : "unbekannt"] += 1;
  const nrs = (f) => rechnungen.filter(f).map((r) => `${r.nr} (${r.zustandText})`);
  const offen = (r) => r.zustand === "offen" || r.zustand === "ueberfaellig";
  const BETROFFEN = {
    zuordnen: { liste: nrs(() => true), leer: "Im Rechnungsausgang steht keine Rechnung zu den Baustellen der Krise." },
    verfolgen: { liste: nrs((r) => r.zustand === "ueberfaellig"), leer: summe.offen ? "Offen, aber nicht überfällig: nichts zu melden." : "Keine offene Rechnung." },
    storno: { liste: nrs((r) => r.zustand === "storniert"), leer: "Keine Rechnung storniert." },
    zahlung: { liste: nrs(offen), leer: "Keine Zahlung mehr offen." },
  };
  const G = typeof mindern === "function" ? gutschriftenVon(rechnreg.rows, rows, mindern) : null;   // R25 (AUS : null, rien ne change)
  if (G) {
    const zeit = new Map(liste(lesen.objekte).filter((o) => o.art === "rechnung").map((o) => [o.titel.replace(/^Rechnung /, ""), o.werte ? o.werte.leistungszeitraum : NICHT_GELESEN]));
    BETROFFEN.zuordnen.liste = rechnungen.filter((r) => r.zustand !== "gutschrift").map((r) => `${r.nr}, Leistung ${txt(zeit.get(r.nr)).replace(/(\d{4})-(\d{2})-(\d{2})/g, "$3.$2.$1") || NICHT_GELESEN} (${r.zustandText})`);
    BETROFFEN.verfolgen.liste = nrs((r) => r.zustand === "ueberfaellig" && !G.voll.has(r.nr));
    BETROFFEN.zahlung = { liste: nrs((r) => offen(r) && !G.voll.has(r.nr)), leer: "Keine Zahlung mehr offen." };
    BETROFFEN.gutschrift = { liste: G.zeilen, leer: "Keine Gutschrift zu diesen Rechnungen." };
  }
  const schritte = (G ? [...SCHRITTE.slice(0, 3), GUTSCHRIFT_SCHRITT, ...SCHRITTE.slice(3)] : SCHRITTE).map((s) => ({ key: s.key, titel: s.titel, ...stufeFuer(gen, s), betroffen: BETROFFEN[s.key].liste, leer: BETROFFEN[s.key].leer }));
  const n = rechnungen.length;
  const abgeschlossen = n > 0 && rechnungen.every((r) => r.zustand === "bezahlt" || r.zustand === "storniert" || r.zustand === "gutschrift" || (G && G.voll.has(r.nr)));
  const ergebnis = !n ? "Ergebnis: keine Rechnung zu diesen Baustellen im Register — die Krise hat finanziell noch kein Ergebnis."
    : abgeschlossen ? `Ergebnis: alle ${n} ${n === 1 ? "Rechnung ist" : "Rechnungen sind"} bezahlt${G && G.voll.size ? ", gutgeschrieben" : ""} oder storniert — das Ergebnis steht fest.`
      : `Ergebnis: ${summe.bezahlt} bezahlt, ${summe.offen} offen, ${summe.ueberfaellig} überfällig, ${summe.storniert} storniert${summe.unbekannt ? `, ${summe.unbekannt} ${NICHT_GELESEN}` : ""}. Bis alles bezahlt oder storniert ist, bleibt das Ergebnis eine Prognose.`;
  return { gelesen: true, registerStand: standText(rechnreg.stand), rechnungen, summe, schritte, ergebnis, nichtGelesen: liste(lesen.nichtGelesen).filter((x) => /rechnreg/.test(JSON.stringify(x))) };
}

/** R25 : le pas « Gutschrift » ; aucun geste dans l'app (comme Storno), l'état est lu. */
export const GUTSCHRIFT_SCHRITT = Object.freeze({ key: "gutschrift", titel: "Gutschrift ihrer Rechnung zuordnen", ablauf: null, geste: null });

/**
 * R25 : les Gutschriften du registre qui touchent les Rechnungen de la crise. PUR.
 * La règle est celle de l'app (`mindern` = lib/geld.js gutschriftenMindern : Bezug lu, jamais inventé ; une fois seulement).
 * → { zeilen: [texte], voll: Set(nr) } — `voll` : Rechnungen entièrement gutgeschrieben (Bezug unique, montants lus).
 */
export function gutschriftenVon(alle, eigene, mindern) {
  const nr = new Set(eigene.map((z) => txt(z.nr)).filter(Boolean)), netto = new Map(eigene.map((z) => [txt(z.nr), Number(z.netto)]));
  const summe = new Map(), zeilen = [], voll = new Set();
  for (const g of liste((mindern(alle) || {}).liste)) {
    const bezug = liste(g.bezug).filter(Boolean);
    if (!bezug.some((x) => nr.has(x)) && !nr.has(g.nr)) continue;
    const wer = `Gutschrift ${g.nr || "ohne Nummer"}`;
    if (!bezug.length) { zeilen.push(`${wer}: Rechnung ${NICHT_GELESEN}, nicht zugeordnet`); continue; }
    const teil = g.ohneWirkung > 0 ? "höher als die Rechnung, nicht ganz verrechnet" : g.minderung > 0 ? "mindert das erhaltene Geld, zählt nur einmal" : "erklärt den fehlenden Betrag, zählt nur einmal";
    zeilen.push(`${wer} gehört zu ${bezug.length === 1 ? "Rechnung" : "den Rechnungen"} ${bezug.join(", ")}: ${teil}`);
    if (bezug.length === 1) summe.set(bezug[0], (summe.get(bezug[0]) || 0) + Math.round(Number(g.betrag) * 100));
  }
  for (const [n, ct] of summe) { const x = Math.round(netto.get(n) * 100); if (x > 0 && ct >= x) voll.add(n); }
  for (const n of voll) zeilen.push(`Rechnung ${n} ist ganz gutgeschrieben: kein Zahlungseingang mehr erwartet`);
  return { zeilen, voll };
}

/** Au geste seulement : le registre (lecture par sGet, aucune écriture), le catalogue des plafonds et les sichten du profil. */
export function finanzendeLaden({ rolle = null, gutschrift = finanzendeGutschriftAn } = {}) {
  return Promise.all([
    import("./innenFinanzenLesen1220.js").then((m) => m.JE_FINANZEN_1220.rechnreg()).catch(() => null),
    import("../lesen/pupitre.gen.json").then((m) => m.default || m).catch(() => null),
    import("../../../lib/roles.js").then((m) => { try { return m.ansichtenVon(rolle) || []; } catch { return []; } }).catch(() => []),
    gutschrift() ? import("../../../lib/geld.js").then((m) => m.gutschriftenMindern).catch(() => null) : null,   // R25 (AUS : rien n'est chargé)
  ]).then(([rechnreg, gen, rechte, mindern]) => ({ rechnreg, gen, rechte, ...(mindern ? { mindern } : {}) }));
}
