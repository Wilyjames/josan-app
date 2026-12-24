// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — LE MODÈLE PUR DE L'ÉCRAN « REGLER & SIMULATION » PREMIUM (clé zwilling:regler_premium_1213).
//  Ni React, ni réseau : ce que les cinq onglets affichent, calculé ici et prouvé par les bancs
//  (src/modules/zwillingRegler/__tests__/hotfix-regler-1213*.test.*).
//
//  LA CHAÎNE : on ne la mesure PAS ici. On consomme la mesure commune (`ketteBerechnen`, kettePremium/wahrheit.js, HF1) :
//  sous `fix:stundenkette_wahrheit_1213` elle dit elle-même « noch nicht erfasst ». Clé de vérité AUS (la mesure d'hier),
//  une seule garde d'AFFICHAGE : un maillon à 0 h derrière un maillon qui a des heures n'est pas une perte constatée
//  (c'est le défaut de la capture : « Durchgeführt 0 % · Engpass » alors que 91,7 % sont bestätigt) ; il est montré
//  « noch nicht erfasst », sans goulot, sans écart en heures — jamais « 0 % ». Les maillons qui en dépendent aussi.
// ============================================================
import { GLIEDER } from "../stundenKette.js"; import { chiffresC1217An, sollEinheitText } from "../../../lib/hotfixChiffresC1217.js";
import { isoWeek } from "../../../lib/dates.js";
import { verlaufWas, verlaufWasWert } from "./verlaufWas1224.js";   // JUMEAU-3 (24.12) : le Dossier dit ce qui a été réglé

const R1 = (x) => Math.round(x * 10) / 10;
const R4 = (x) => Math.round(x * 10000) / 10000;
const num = (x) => (x == null || x === "" || !Number.isFinite(Number(x)) ? null : Number(x));

// ------------------------------------------------------------
//  ① LA CHAÎNE DE L'HEURE COMME OBJECTIFS
// ------------------------------------------------------------
/** Ce qui aide chaque maillon (« Was hilft? ») et l'écran où l'on agit (vue de la coque ; null : aucun écran à ouvrir). */
export const KETTE_HEBEL = Object.freeze({
  2: { text: "Offene Bedarfe besetzen und Ausfälle früh ersetzen.", view: "plan", knopf: "Zum Wochenplan" },
  3: { text: "Bei den Mitarbeitern nachfassen, die ihre Schicht noch nicht bestätigt haben.", view: "unbest", knopf: "Zu den Bestätigungen" },
  4: { text: "Die Durchführung am Tag festhalten: Ist-Zeit, Anwesenheit oder Konstat.", view: "durchfuehrung", knopf: "Zur Durchführung" },
  5: { text: "Fehlende und abgelehnte Leistungsnachweise einholen.", view: "ln", knopf: "Zu den Leistungsnachweisen" },
  6: { text: "Ist-Zeiten freigeben. Für dieses Glied gibt es noch keine Messquelle.", view: null, knopf: null },
  7: { text: "Abrechnung gegen das Leistungsverzeichnis abgleichen. Noch keine Messquelle.", view: "bilanz", knopf: "Zur Bilanz" },
});

/**
 * @param rechnung  la sortie de `ketteBerechnen(daten, faelle, heute)` (mesure commune) — null : pas de plan lu.
 * @param soll      `sollJeGlieder(serverSoll)` : { [nr]: { wert (0..1), quelle, label } }.
 * @returns { basis, ziele:[…6 maillons 2–7], engpass, letzte, held, korrigiert } ou null.
 */
export function ketteZiele(rechnung, soll = {}) {
  if (!rechnung || !rechnung.kette || !Array.isArray(rechnung.kette.glieder)) return null;
  const k = rechnung.kette;
  const glieder = k.glieder.map((g) => ({ ...g, status: g.status || (g.gemessen ? "gemessen" : "nicht_gelesen"), offen: g.offen || 0 }));
  const basis = num(glieder[0].wirksam);
  // la garde d'affichage (mesure d'hier seulement ; la mesure vraie le dit déjà elle-même)
  let korrigiert = false;
  if (!rechnung.wahr) {
    let echt = null, ab = false;
    for (const g of glieder) {
      if (!g.gemessen) continue;
      if (ab || (echt && echt.wirksam > 0 && !(g.wirksam > 0))) {
        ab = true; korrigiert = true;
        Object.assign(g, { gemessen: false, status: "nicht_erfasst", offen: echt.wirksam, verlust: 0, wirksam: null, stunden: null });
        continue;
      }
      echt = g;
    }
  }
  let engpass = null;
  if (korrigiert) { for (const g of glieder) if (g.gemessen && g.nr > 1 && g.verlust > 0 && (!engpass || g.verlust > engpass.verlust)) engpass = g; }
  else if (k.engpass) { const g = glieder[k.engpass - 1]; engpass = g && g.gemessen ? g : null; }
  const ziele = glieder.filter((g) => g.nr > 1).map((g) => {
    const s = soll[g.nr] || null;
    const sollAnteil = s ? num(s.wert) : null;
    const istH = g.gemessen ? num(g.wirksam) : null;
    const sollH = sollAnteil != null && basis != null ? R1(basis * sollAnteil) : null;
    const istAnteil = istH != null && basis ? R4(istH / basis) : null;
    const status = g.gemessen ? "gemessen" : g.status === "nicht_erfasst" ? "nicht_erfasst" : "nicht_gemessen";
    return {
      nr: g.nr, key: g.key, label: g.label, profil: g.profil, modul: g.modul, status,
      istH, istAnteil, offenH: R1(g.offen || 0), verlustH: g.gemessen ? R1(g.verlust || 0) : 0,
      sollAnteil, sollH, sollQuelle: s ? s.quelle : null,
      // l'écart au Soll compte ce qui est encore en route (offen) : seule une heure perdue creuse l'écart
      deltaH: istH != null && sollH != null ? R1(istH + R1(g.offen || 0) - sollH) : null,
      unterSoll: istH != null && sollH != null && istH + R1(g.offen || 0) < sollH,
      engpass: !!engpass && engpass.nr === g.nr,
      hebel: KETTE_HEBEL[g.nr],
    };
  });
  const gem = ziele.filter((z) => z.status === "gemessen");
  const letzte = gem.length ? gem[gem.length - 1] : null;
  // la Lücke : la mesure vraie la donne (heures perdues seulement) ; la mesure d'hier : beauftragt − dernier maillon mesuré
  const luecke = basis == null || !letzte ? null : rechnung.wahr && rechnung.kette.luecke != null ? R1(rechnung.kette.luecke) : R1(basis - letzte.istH - letzte.offenH);
  const ohneVerlustH = luecke != null ? R1(basis - luecke) : null;
  return {
    basis, ziele, korrigiert, wahr: !!rechnung.wahr, zeitraum: rechnung.zeitraum || null,
    engpass: engpass ? engpass.nr : null, letzte: letzte ? letzte.nr : null, luecke, ohneVerlustH,
    ohneVerlust: ohneVerlustH != null && basis ? R4(ohneVerlustH / basis) : null,
    sollDeltaH: ohneVerlustH != null && letzte && letzte.sollH != null ? R1(ohneVerlustH - letzte.sollH) : null,
    unterSoll: ziele.filter((z) => z.unterSoll).length,
    nichtGemessen: ziele.filter((z) => z.status !== "gemessen").length,
  };
}

// ------------------------------------------------------------
//  ② LES OBJECTIFS D'ABLAUF (« Schritte fristgerecht »)
// ------------------------------------------------------------
export const ABLAUF_SOLL_START = 90;   // le Ausgangswert du serveur (zwilling_regler_ziel) quand rien d'autre n'existe
const wt = (n) => `${String(R1(Number(n))).replace(".", ",")} ${Number(n) === 1 ? "Werktag" : "Werktage"}`;
const pz = (p) => `${String(R1(Number(p))).replace(".", ",")} %`;

/** La tendance de 12 semaines : moyenne des 4 dernières − moyenne des 4 d'avant (points). Moins de 5 semaines : null. */
export function trendAus(wochen = []) {
  const w = (wochen || []).map((x) => num(x && x.quote)).filter((x) => x != null);
  if (w.length < 3) return null;   // JUMEAU-3 24.12.2026 (COORD 18:21) : dès trois semaines ; avec 3 ou 4, les deux dernières contre celles d'avant
  const letzte = w.length < 5 ? w.slice(-2) : w.slice(-4), davor = w.length < 5 ? w.slice(0, -2) : w.slice(-8, -4);
  const m = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  return { werte: w, delta: R1(m(letzte) - m(davor)), letzte: letzte.length, davor: davor.length };
}

/** Le meilleur levier d'un objectif : la variante de Frist dont le rejeu gagne le plus de points sur l'Ist. */
export function besterHebel(detail, ist) {
  if (!detail || !Array.isArray(detail.parameter)) return null;
  let best = null;
  for (const p of detail.parameter) for (const v of p.varianten || []) {
    const q = v && v.rejeu && v.rejeu.anzahl ? num(v.rejeu.quote) : null;
    if (q == null || ist == null) continue;
    const gewinn = R1(q - ist);
    if (gewinn > 0 && (!best || gewinn > best.gewinn)) best = { nr: p.nr, titel: p.titel || "", von: p.frist && p.frist.wert, auf: v.wert, quote: q, gewinn };
  }
  if (!best) return null;
  return { ...best, text: `Frist für „${best.titel || `Schritt ${best.nr}`}“ auf ${wt(best.auf)} statt ${wt(best.von)}: ${pz(best.quote)} fristgerecht (${best.gewinn > 0 ? "+" : ""}${String(best.gewinn).replace(".", ",")} Pkt.)` };
}

/**
 * @param ziele    `zwilling_regler_lesen().ziele` : [{ modell, name, ist:{anzahl,spaet,quote}, soll }]
 * @param details  { [modell]: zwilling_regler_ziel(modell) } — lu pour les objectifs actifs (tendance, levier, origine)
 */
export function ablaufZiele(ziele = [], details = {}) {
  const alle = (ziele || []).map((z) => {
    const d = details[z.modell] && !details[z.modell].fehler ? details[z.modell] : null;
    const anzahl = Number(z.ist && z.ist.anzahl) || 0;
    const ist = anzahl ? num(z.ist.quote) : null;
    const sollD = d && d.soll ? num(d.soll.wert) : null;
    const soll = num(z.soll) != null ? num(z.soll) : sollD != null ? sollD : ABLAUF_SOLL_START;
    const herkunft = num(z.soll) != null ? "leitung" : d && d.soll ? d.soll.herkunft : "ausgangswert";
    return {
      modell: z.modell, name: z.name, anzahl, spaet: Number(z.ist && z.ist.spaet) || 0, ist, soll, herkunft,
      gap: ist != null ? R1(ist - soll) : null, aktiv: anzahl > 0 && ist != null,
      trend: d ? trendAus(d.wochen) : null, hebel: d ? besterHebel(d, ist) : null,
      erreichbar: d ? num(d.erreichbar) : null, geladen: !!d,
    };
  });
  const aktiv = alle.filter((z) => z.aktiv).sort((a, b) => a.gap - b.gap || b.anzahl - a.anzahl || String(a.name).localeCompare(String(b.name), "de"));
  const ruhig = alle.filter((z) => !z.aktiv).sort((a, b) => String(a.name).localeCompare(String(b.name), "de"));
  const schritte = aktiv.reduce((s, z) => s + z.anzahl, 0);
  const spaet = aktiv.reduce((s, z) => s + z.spaet, 0);
  return { aktiv, ruhig, unterSoll: aktiv.filter((z) => z.gap < 0).length, schritte, spaet,
    quote: schritte ? R1(((schritte - spaet) / schritte) * 100) : null };
}

/** Le texte de la ligne repliée : « 23 Abläufe ohne Schritte in den letzten 4 Wochen ». */
export const ruhigText = (n) => `${n} ${n === 1 ? "Ablauf" : "Abläufe"} ohne Schritte in den letzten 4 Wochen`;

// ------------------------------------------------------------
//  ③ L'OBJECTIF GÉNÉRAL (le héros de l'onglet « Ziele »)
// ------------------------------------------------------------
export function gesamtziel(kette, ablauf) {
  if (kette && kette.basis && kette.letzte) {
    const z = kette.ziele.find((x) => x.nr === kette.letzte);
    const eng = kette.engpass ? kette.ziele.find((x) => x.nr === kette.engpass) : null;
    return {
      art: "kette", zahl: kette.ohneVerlust, label: z.label, deltaH: kette.sollDeltaH, basis: kette.basis, ohneVerlustH: kette.ohneVerlustH, luecke: kette.luecke,
      offenH: z.offenH, istH: z.istH, istAnteil: z.istAnteil, sollAnteil: z.sollAnteil,
      engpass: eng ? { label: eng.label, verlustH: eng.verlustH, profil: eng.profil } : null,
    };
  }
  if (ablauf && ablauf.quote != null) return { art: "ablauf", zahl: ablauf.quote / 100, schritte: ablauf.schritte, spaet: ablauf.spaet, unterSoll: ablauf.unterSoll };
  return null;
}

// ------------------------------------------------------------
//  ④ SZENARIEN : avant / après
// ------------------------------------------------------------
/** L'Ersatz-Simulation en lignes : chaque profil dont le nombre de lignes change, trié par l'effet. */
export function ersatzVergleich(sim, profile = []) {
  if (!sim || !sim.heute || !sim.simuliert) return null;
  const h = sim.heute.je_profil || {}, s = sim.simuliert.je_profil || {};
  const zeilen = (profile.length ? profile : Object.keys({ ...h, ...s }))
    .filter((p) => (h[p] || 0) !== (s[p] || 0))
    .map((p) => ({ profil: p, vorher: h[p] || 0, nachher: s[p] || 0, delta: (s[p] || 0) - (h[p] || 0) }))
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  const max = Math.max(1, ...zeilen.flatMap((z) => [z.vorher, z.nachher]));
  const oV = Number(sim.heute.ohne_empfaenger) || 0, oN = Number(sim.simuliert.ohne_empfaenger) || 0;
  return { zeilen, max, ohne: { vorher: oV, nachher: oN, delta: oN - oV }, besser: oN < oV, schlechter: oN > oV };
}

/** Le rejeu d'une Frist en avant/après : « 5 zu spät → 2 ». */
export function fristVergleich(sim) {
  if (!sim || !sim.heute || !sim.simuliert) return null;
  const a = sim.heute, b = sim.simuliert;
  return { vorher: { spaet: a.spaet || 0, anzahl: a.anzahl || 0, quote: num(a.quote) }, nachher: { spaet: b.spaet || 0, anzahl: b.anzahl || 0, quote: num(b.quote) },
    deltaSpaet: (b.spaet || 0) - (a.spaet || 0), deltaQuote: num(a.quote) != null && num(b.quote) != null ? R1(b.quote - a.quote) : null };
}

// ------------------------------------------------------------
//  ⑤ SELBSTSTÄNDIGKEIT : l'échelle et ce qui manque pour monter
// ------------------------------------------------------------
/** Les règles du serveur (zwilling_autonomie_verlauf) : 3 = ≥ 10 exécutions, ≤ 10 % corrigées ou en erreur ;
 *  4 = ≥ 30 exécutions, ≤ 5 % corrigées, aucune erreur. */
export function naechsteStufe(z) {
  const stufe = Number(z && z.stufe) || 1, grenze = Number(z && z.grenze) || 1;
  const v = (z && z.verlauf) || {};
  const a = Number(v.ausgefuehrt) || 0, k = Number(v.korrigiert) || 0, f = Number(v.fehler) || 0, erlaubt = Number(v.erlaubt) || 2;
  const n = stufe + 1, z3 = Number(v.faelle_3) || 10, z4 = Number(v.faelle_4) || 30;   // réglés par l'Administrator (20261224003800) : le serveur ne les dit que s'ils ne sont plus 10 et 30
  if (stufe >= 4) return { stufe: 5, zustand: "spaeter", text: "Stufe 5 kommt später." };
  if (n > grenze) return { stufe: n, zustand: "grenze", text: grenze === 1 ? "Bleibt bei Stufe 1: Obergrenze dieser Zeile." : `Obergrenze dieser Zeile: Stufe ${grenze}.` };
  if (n <= 2 || n <= erlaubt) return { stufe: n, zustand: "bereit", text: n <= 2 ? "Kann von der Geschäftsführung sofort freigegeben werden." : `Der Verlauf reicht: bereit für Stufe ${n}.` };
  const gesamt = a + k + f;
  const anteil = gesamt ? Math.round(((k + f) / gesamt) * 100) : 0;
  const fehlt = [];
  if (n === 3) {
    if (a < z3) fehlt.push(`noch ${z3 - a} ${z3 - a === 1 ? "Lauf" : "Läufe"}`);
    if ((k + f) * 10 > gesamt && gesamt) fehlt.push(`höchstens 10 % korrigiert (jetzt ${anteil} %)`);
  } else {
    if (a < z4) fehlt.push(`noch ${z4 - a} ${z4 - a === 1 ? "Lauf" : "Läufe"}`);
    if ((k + f) * 20 > gesamt && gesamt) fehlt.push(`höchstens 5 % korrigiert (jetzt ${anteil} %)`);
    if (f > 0) fehlt.push(`kein Fehler in 4 Wochen (jetzt ${f})`);
  }
  return { stufe: n, zustand: "fehlt", text: `Für Stufe ${n}: ${fehlt.join(", ") || "mehr gemessener Verlauf"}.`, fehlt };
}

/** La répartition des lignes par niveau et le nombre de lignes prêtes à monter. */
export function stufenVerteilung(zeilen = []) {
  const je = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let bereit = 0;
  for (const z of zeilen || []) { je[z.stufe] = (je[z.stufe] || 0) + 1; const n = naechsteStufe(z); if (n.zustand === "bereit" && n.stufe > 2) bereit += 1; }
  return { je, gesamt: (zeilen || []).length, bereit };
}

// ------------------------------------------------------------
//  ⑥ ÜBERSICHT et VERLAUF
// ------------------------------------------------------------
export function uebersicht(matrix = []) {
  const m = matrix || [];
  return {
    profile: m.length,
    konten: m.reduce((s, x) => s + (Number(x.konten) || 0), 0),
    abwesend: m.filter((x) => x.abwesend).length,
    ohneVertretung: m.filter((x) => !x.vertretung).length,
    zeilen: m.reduce((s, x) => s + (Number(x.zeilen) || 0), 0),
    fristen: m.reduce((s, x) => s + (Number(x.fristen) || 0), 0),
    maxZeilen: Math.max(1, ...m.map((x) => Number(x.zeilen) || 0)),
  };
}

const BERLIN_TAG = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
const BERLIN_UHR = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const WOCHENTAG = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "long", day: "2-digit", month: "2-digit" });
export const berlinTag = (iso) => { try { return BERLIN_TAG.format(new Date(iso)); } catch { return ""; } };
export const berlinUhr = (iso) => { try { return BERLIN_UHR.format(new Date(iso)); } catch { return ""; } };

export const VERLAUF_ARTEN = Object.freeze({ frist: "Frist geändert", soll: "Soll gesetzt", autonomie: "Selbstständigkeit geändert", szenario: "Szenario übernommen" });

/** Le nom lisible de ce qu'une trace a réglé — jamais l'identifiant technique. */
export function verlaufZiel(h, namen = {}) {
  const z = String((h && h.ziel) || "");
  const art = h && h.art, was = verlaufWas(h);
  if (z.startsWith("zahl:stufe")) return `Ab wie vielen Fällen: Stufe ${z.charAt(10)}`;
  if (was) return was;
  if (art === "autonomie") return "Eine Zeile des Katalogs";
  if (art === "szenario") return (h.nachher && h.nachher.titel) || "Gespeichertes Szenario";
  const glied = /^glied:(\d)$/.exec(z);
  if (glied) { const g = GLIEDER[Number(glied[1]) - 1]; return g ? `Kette der Stunde · ${g.label}` : "Kette der Stunde"; }
  const m = /^(?:[a-z_]+:)?([^#@]+)(?:#(\d+))?/.exec(z);
  if (!m) return "";
  const name = namen[m[1]] || "";
  return name ? `${name}${m[2] ? ` · Schritt ${m[2]}` : ""}` : (m[2] ? `Schritt ${m[2]}` : "");
}

/** Une valeur avant/après en mots : « 2 Werktage » · « 95 % » · « Stufe 3 » · « — ». */
export function verlaufWert(x) {
  if (!x) return "—";
  if (x.wert != null) {
    if (x.einheit === "anteil") return `${String(R1(Number(x.wert) * 100)).replace(".", ",")} %`;   // une part 0..1 (Soll de la chaîne)
    const w = String(R1(Number(x.wert))).replace(".", ",");
    if (!x.einheit) return `${w} %`;
    if (chiffresC1217An()) { const t = sollEinheitText(x.wert, x.einheit); if (t) return t; }   // C8 17.12 C4 (hotfix:chiffres_c_1217) : l'unité stockée (Fälle, Std.) ; AUS : « Stunden » pour tout
    return `${w} ${x.einheit === "werktage" ? (Number(x.wert) === 1 ? "Werktag" : "Werktage") : x.einheit === "tage" ? "Tage" : "Stunden"}`;
  }
  if (x.stufe != null) return `Stufe ${x.stufe}`;
  return x.titel || "—";
}

/** La chronologie : groupes par jour de Berlin (« Heute », « Gestern », « Mittwoch, 09.12. »), filtrés par sorte. */
export function verlaufGruppen(liste = [], { heute, filter = "alle", namen = {} } = {}) {
  const gestern = (() => { const d = new Date(`${heute}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); })();
  const zeilen = (liste || []).filter((h) => filter === "alle" || h.art === filter)
    .map((h) => ({ ...h, tag: berlinTag(h.am), uhr: berlinUhr(h.am), titel: VERLAUF_ARTEN[h.art] || "Einstellung", was: verlaufZiel(h, namen), vorherText: verlaufWasWert(h, h.vorher) ?? verlaufWert(h.vorher), nachherText: verlaufWasWert(h, h.nachher) ?? verlaufWert(h.nachher), neu: !h.vorher, wechsel: h.art !== "szenario" }))
    .sort((a, b) => String(b.am).localeCompare(String(a.am)));
  const gruppen = [];
  for (const z of zeilen) {
    let g = gruppen[gruppen.length - 1];
    if (!g || g.tag !== z.tag) {
      const label = z.tag === heute ? "Heute" : z.tag === gestern ? "Gestern" : (() => { try { return WOCHENTAG.format(new Date(z.am)); } catch { return z.tag; } })();
      g = { tag: z.tag, label, zeilen: [] }; gruppen.push(g);
    }
    g.zeilen.push(z);
  }
  const anzahl = { alle: (liste || []).length };
  for (const k of Object.keys(VERLAUF_ARTEN)) anzahl[k] = (liste || []).filter((h) => h.art === k).length;
  return { gruppen, anzahl };
}

/** « KW 37 » d'une semaine (lundi ISO). */
export const kwVon = (iso) => { try { return `KW ${isoWeek(new Date(`${String(iso).slice(0, 10)}T12:00:00Z`))}`; } catch { return ""; } };
