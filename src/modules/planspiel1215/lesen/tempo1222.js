// ============================================================
//  PLANSPIEL · TEMPO 1222 (clé planspiel:tempo_1222, AUS par défaut) — ABNAHME-PLAN G.4 et G.6, dans la ville d'aujourd'hui.
//  G.4 (concept V1 ch. 12) : LES QUATRE VITESSES — Unternehmen / Monat, Projekt / Woche, Profil / Tag, Schicht / Stunde ; le Soll
//      de l'une fixe celui de la suivante ; et la boucle lente, mensuelle, qui compare la prévision au réel et propose un Soll.
//      Calculs : zwillingRegler/q5t7/tempo.js (monatsTempo, sollKaskade, monatsLernen), ceux du Leitstand — rien n'est recodé.
//  G.6 (V1 ch. 5 n° 10, ch. 15) : LE CURSEUR DE TEMPS — la frise des semaines (12 en arrière, 4 en avant), une semaine passée
//      rejouée jour par jour (les heures qui ont franchi chaque Bahnhof), une semaine à venir avec ce que l'on peut attendre,
//      et pour une semaine close : ce qu'on pouvait attendre avant elle contre ce qui est arrivé.
//  Règles : ce que l'app n'a pas lu reste null (« nicht gelesen »), jamais 0 ; Bahnhof 6 (Lohn) n'a jamais de chiffre ici ;
//  aucun nom de personne ; une prévision est une fourchette tirée des semaines closes, dite « geschätzt ».
//  Le rejeu montre la semaine telle que l'app la connaît AUJOURD'HUI (les réponses arrivées plus tard comprises) : c'est dit.
//  MODULE PUR : aucun réseau, aucune horloge, aucune écriture.
// ============================================================
import { GLIEDER } from "../../zwillingRegler/stundenKette.js";
import { monatsTempo, sollKaskade, monatsLernen, wochenAusZeilen, monatDerWoche } from "../../zwillingRegler/q5t7/tempo.js";

export const TEMPO_SCHALTER = "planspiel:tempo_1222";
export const NICHT_GELESEN = "nicht gelesen";
/** Les Bahnhöfe rejoués : ceux qui se comptent par Schicht. 6 = Lohn (jamais un chiffre), 7 = Bilanz (pas par Schicht). */
export const SPIEL_GLIEDER = Object.freeze([1, 2, 3, 4, 5]);

const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const liste = (x) => (Array.isArray(x) ? x : []);
const num = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const R1 = (x) => Math.round(x * 10) / 10;
const TAG = /^\d{4}-\d{2}-\d{2}$/;
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const datumDe = (iso) => (TAG.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : NICHT_GELESEN);
const WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const glied = (nr) => GLIEDER.find((g) => g.nr === nr) || { nr, label: `Bahnhof ${nr}`, profil: null };

/** La valeur au rang p (0..1) d'une liste, interpolée ; liste vide → null. */
function rang(werte, p) {
  const w = [...werte].sort((a, b) => a - b); if (!w.length) return null;
  const i = (w.length - 1) * p, u = Math.floor(i), o = Math.ceil(i);
  return w[u] + (w[o] - w[u]) * (i - u);
}

/**
 * Ce qu'on peut attendre d'une semaine : la part des heures commandées arrivée au bout dans les 12 semaines closes AVANT elle.
 * Moins de 4 semaines mesurées → null (« zu wenig Wochen »). { tief, mitte, hoch, wochen } en parts 0..1 (quart, milieu, trois quarts).
 */
export function erwartung(anteile) {
  const w = liste(anteile).map(num).filter((x) => x != null).slice(-12);
  if (w.length < 4) return null;
  return { tief: rang(w, 0.25), mitte: rang(w, 0.5), hoch: rang(w, 0.75), wochen: w.length };
}

/** Le dernier Bahnhof (2..5) mesuré dans toutes les semaines closes données ; sinon null. Lohn et Bilanz n'entrent pas. */
export function letzterGemessen(wochen) {
  let bis = null;
  for (let nr = 2; nr <= 5; nr += 1) if (wochen.length && wochen.every((w) => num(w.glieder[nr]) != null)) bis = nr;
  return bis;
}

// ------------------------------------------------------------
//  1 · LA FRISE DES SEMAINES (G.6)
// ------------------------------------------------------------
/**
 * @param zeilen  zwilling_kette_woche (déjà lu par le Leitstand)
 * @param felder  [{ n, wert, montag, kw, art: "vergangenheit"|"jetzt"|"vorschau" }] les positions du Zeitregler, dans l'ordre
 * @param planFuer (feld) → { auftrag, geplant, bestaetigt } en heures, ou null : le plan des semaines pas encore closes
 */
export function wochenBand({ zeilen = [], felder = [], planFuer = null, montag = null } = {}) {
  const alle = wochenAusZeilen(zeilen).filter((w) => num(w.glieder[1]) > 0);
  const heuteMontag = (liste(felder).find((f) => f && f.n === 0) || {}).montag || null;
  const zu = heuteMontag ? alle.filter((w) => w.montag < heuteMontag) : alle;
  const bis = letzterGemessen(zu.slice(-12));
  const anteil = (w) => (bis == null || num(w.glieder[bis]) == null ? null : Math.min(1, w.glieder[bis] / w.glieder[1]));
  const wochen = liste(felder).filter((f) => istObj(f) && TAG.test(String(f.montag || ""))).map((f) => {
    const zuEnde = f.n < 0, w = zu.find((x) => x.montag === f.montag) || null;
    const erw = erwartung(zu.filter((x) => x.montag < f.montag).map(anteil));
    const basisFeld = { n: f.n, wert: f.wert, montag: f.montag, datum: datumDe(f.montag), kw: f.kw || null, art: f.art, gewaehlt: f.montag === montag };
    if (zuEnde) {
      const auftrag = w ? R1(w.glieder[1]) : null, a = w ? anteil(w) : null;
      const ist = a == null ? null : R1(auftrag * a);
      const erwH = erw && auftrag != null ? { tief: R1(auftrag * erw.tief), mitte: R1(auftrag * erw.mitte), hoch: R1(auftrag * erw.hoch), wochen: erw.wochen } : null;
      return { ...basisFeld, gelesen: !!w, auftrag, ist, geplant: w && num(w.glieder[2]) != null ? R1(w.glieder[2]) : null, bestaetigt: w && num(w.glieder[3]) != null ? R1(w.glieder[3]) : null, erwartet: erwH,
        urteil: ist == null || !erwH ? null : ist < erwH.tief ? "unter" : ist > erwH.hoch ? "ueber" : "wie_erwartet" };
    }
    let p; try { p = typeof planFuer === "function" ? planFuer(f) : null; } catch { p = null; }
    const auftrag = p ? num(p.auftrag) : null;
    return { ...basisFeld, gelesen: !!p && auftrag != null, auftrag: auftrag == null ? null : R1(auftrag), ist: null, geplant: p && num(p.geplant) != null ? R1(p.geplant) : null, bestaetigt: p && num(p.bestaetigt) != null ? R1(p.bestaetigt) : null,
      erwartet: erw && auftrag > 0 ? { tief: R1(auftrag * erw.tief), mitte: R1(auftrag * erw.mitte), hoch: R1(auftrag * erw.hoch), wochen: erw.wochen } : null, urteil: null };
  });
  const max = wochen.reduce((m, w) => Math.max(m, w.auftrag == null ? 0 : w.auftrag), 0);
  return { wochen, max, bis, bisLabel: bis == null ? null : glied(bis).label };
}

// ------------------------------------------------------------
//  2 · LA SEMAINE REJOUÉE, JOUR PAR JOUR (G.6)
// ------------------------------------------------------------
/**
 * @param einsaetze les Schichten mesurées de la semaine (ketteVoll) : { iso, stunden, stufen: { [2..6]: bool }, baustelle }
 * @param gemessen  Set des Bahnhöfe mesurés de cette semaine
 * @param bis       le dernier jour CLOS de la semaine en cours : après lui, seuls Plan et Bestätigung se comptent
 * @returns { tage: [{ iso, wt, datum, stand: "da"|"heute"|"kommt", schichten, je: {nr: h|null}, bisher: {nr: h|null} }], glieder }
 *  `je` = les heures des Schichten DE ce jour ; `bisher` = additionnées depuis lundi. Une heure ne passe un Bahnhof que si elle a passé le précédent.
 */
export function wocheAbspielen({ einsaetze = [], gemessen = null, montag = null, heute = "", bis = null, vorschau = false } = {}) {
  if (!TAG.test(String(montag || ""))) return null;
  const g = gemessen instanceof Set ? gemessen : new Set(liste(gemessen));
  const L = liste(einsaetze).filter((x) => istObj(x) && num(x.stunden) > 0);
  const gelesen = (nr) => (nr <= 3 ? nr === 1 || g.has(nr) : !vorschau && g.has(nr));
  const bisher = {}; for (const nr of SPIEL_GLIEDER) bisher[nr] = gelesen(nr) ? 0 : null;
  const tage = WT.map((wt, i) => {
    const iso = plus(montag, i), T = L.filter((x) => x.iso === iso), stand = !TAG.test(heute) || iso < heute ? "da" : iso === heute ? "heute" : "kommt";
    const je = {};
    for (const nr of SPIEL_GLIEDER) {
      if (!gelesen(nr) || (nr > 3 && (stand === "kommt" || (bis && iso > bis)))) { je[nr] = null; continue; }
      je[nr] = R1(T.reduce((s, x) => { for (let k = 2; k <= nr; k += 1) if (gelesen(k) && !(x.stufen && x.stufen[k] === true)) return s; return s + x.stunden; }, 0));
      bisher[nr] = R1(bisher[nr] + je[nr]);
    }
    return { iso, wt, datum: datumDe(iso), stand, schichten: T.length, je, bisher: { ...bisher } };
  });
  return { montag, tage, glieder: SPIEL_GLIEDER.map((nr) => ({ nr, label: nr === 1 ? "Im Plan" : glied(nr).label, gelesen: gelesen(nr) })), leer: L.length === 0,
    satz: vorschau ? "Vorschau: was geplant und schon bestätigt ist." : "So wie die App die Woche heute kennt, auch mit Antworten, die erst später kamen." };
}

// ------------------------------------------------------------
//  3 · LES QUATRE VITESSES (G.4)
// ------------------------------------------------------------
const zustand = (soll, ist) => (soll == null || ist == null ? "offen" : ist + 0.05 >= soll ? "haelt" : "unter");
export const ZUSTAND_WORT = Object.freeze({ haelt: "hält das Soll", unter: "unter dem Soll", offen: NICHT_GELESEN });
export const TAKTE = Object.freeze([
  { key: "unternehmen", wort: "Unternehmen", rhythmus: "je Monat", regelt: "Wie viel vom Auftrag am Ende ankommt.", hebel: "Entscheidung der Leitung, Kontingent", wirkt: "nach Wochen", ort: "zw.tuerme" },
  { key: "projekt", wort: "Projekt", rhythmus: "je Woche", regelt: "Jede Baustelle bringt ihren Anteil.", hebel: "Nachtrag, Verteilung der Funktionen, Nachfassen beim Rücklauf", wirkt: "nach 7 bis 14 Tagen", ort: null },
  { key: "profil", wort: "Profil", rhythmus: "je Tag", regelt: "Jeder hält seinen Bahnhof.", hebel: "Schritte des Profils, Vertretung", wirkt: "nach 1 bis 3 Tagen", ort: null },
  { key: "schicht", wort: "Schicht", rhythmus: "je Stunde", regelt: "Diese Schicht ist besetzt und bestätigt.", hebel: "Ersatz, Nachfassen, Fahrzeug, Fahrgemeinschaft", wirkt: "nach Minuten", ort: "g3" },
]);

/** Les chantiers de la semaine au Soll général : { name, auftrag, soll, ist, fehlt, bis } ; les plus gros manques d'abord. */
export function projekteDerKette(kette, anteil) {
  const P = kette && Array.isArray(kette.projekte) ? kette.projekte : null;
  if (!P || num(anteil) == null) return null;
  return P.filter((p) => istObj(p) && p.projekt && Array.isArray(p.glieder)).map((p) => {
    const g1 = p.glieder.find((g) => g.nr === 1), auftrag = g1 && g1.gemessen ? num(g1.stunden) : null;
    const letzte = p.glieder.filter((g) => g.nr >= 2 && g.nr <= 5 && g.gemessen && num(g.wirksam) != null).sort((a, b) => b.nr - a.nr)[0] || null;
    const soll = auftrag == null ? null : R1(auftrag * anteil);
    // sous « wahr », les heures encore en route (offen) ne sont pas prouvées : l'Ist est ce qui est prouvé
    const ist = letzte ? R1(num(letzte.ist) != null ? letzte.ist : letzte.wirksam) : null;
    return { name: String(p.projekt), auftrag: auftrag == null ? null : R1(auftrag), soll, ist, fehlt: soll == null || ist == null ? null : Math.max(0, R1(soll - ist)), bis: letzte ? letzte.nr : null, bisLabel: letzte ? glied(letzte.nr).label : null };
  }).filter((p) => p.auftrag == null || p.auftrag > 0).sort((a, b) => (b.fehlt == null ? -1 : b.fehlt) - (a.fehlt == null ? -1 : a.fehlt) || (a.name < b.name ? -1 : 1));
}

/**
 * Le mois compte jusqu'au dernier Bahnhof mesuré. Est-ce le 6 (Lohn), il compte ici jusqu'au 5 : dans la ville, Bahnhof 6 n'a
 * jamais de chiffre à lui. Sinon : les lignes telles quelles, comme le Leitstand.
 */
export function zeilenOhneLohn(zeilen, heute = "") {
  const m = monatsTempo(zeilen, { heute });
  return m.some((x) => x.bis === 6) ? liste(zeilen).filter((z) => z && Number(z.glied) <= 5) : zeilen;
}

/**
 * Les quatre vitesses avec leur Soll, leur Ist et ce que le Soll du dessus leur impose.
 * @param profilName (profil) → le nom allemand du profil
 */
export function vierTakte({ zeilen = [], gesamt = null, soll = {}, kette = null, einsaetze = [], spiel = null, montag = null, tag = "", heute = "", bis = null, profilName = (p) => p } = {}) {
  const monatKey = TAG.test(String(montag || "")) ? monatDerWoche(montag) : null;
  const monat = monatsTempo(zeilenOhneLohn(zeilen, heute), { heute }).find((m) => m.monat === monatKey) || null;
  const k = sollKaskade({ gesamt, monat, soll, einsaetze, heute: tag });
  const T = (key) => TAKTE.find((t) => t.key === key);
  if (!k) return { anteil: null, herkunft: null, takte: TAKTE.map((t) => ({ ...t, soll: null, ist: null, einheit: "Std.", zustand: "offen", setzt: "Noch kein Gesamt-Soll: ohne Ziel gibt es nichts zu regeln.", zeilen: [] })) };
  const pz = `${R1(k.gesamt.wert * 100).toLocaleString("de-DE")} %`;
  // 1 · Unternehmen / Monat — la part jusqu'au dernier Bahnhof mesuré, dit par son nom
  const u = k.unternehmen;
  const unternehmen = { ...T("unternehmen"), soll: u.soll_h, ist: u.ist_h, einheit: "Std.", zeitraum: u.monatName, bis: u.bisLabel,
    setzt: `Von 100 beauftragten Stunden sollen ${R1(k.gesamt.wert * 100).toLocaleString("de-DE")} ankommen.`, zeilen: [],
    hinweis: !monat ? "Für diesen Monat ist noch keine Woche gespeichert." : u.bisLabel ? `Gezählt bis „${u.bisLabel}“, dem letzten gemessenen Bahnhof.` : null };
  // 2 · Projekt / Woche
  const P = projekteDerKette(kette, k.gesamt.wert), mess = P ? P.filter((p) => p.soll != null && p.ist != null) : [];
  const sP = P && P.length && P.some((p) => p.soll != null) ? R1(P.reduce((s, p) => s + (p.soll == null ? 0 : p.soll), 0)) : null;
  const iP = mess.length ? R1(mess.reduce((s, p) => s + p.ist, 0)) : null, alleMess = P && mess.length === P.length;
  const projekt = { ...T("projekt"), soll: sP, ist: alleMess ? iP : null, einheit: "Std.", setzt: `Jede Baustelle bekommt dieselben ${pz} von ihrem Auftrag.`,
    gezaehltBis: mess.length ? `Gezählt ${bis ? `bis ${datumDe(bis)}, ` : ""}${stufenText(mess)}.` : null,
    zeilen: (P || []).map((p) => ({ name: p.name, soll: p.soll, ist: p.ist, fehlt: p.fehlt, wort: p.bisLabel ? `bis „${p.bisLabel}“` : NICHT_GELESEN })),
    hinweis: P && !P.length ? "In dieser Woche gibt es noch keinen abgeschlossenen Tag mit Schichten." : P && !alleMess ? `${P.length - mess.length} von ${P.length} Baustellen ohne gemessenes Ergebnis.` : null };
  // 3 · Profil / Tag — l'Ist = les heures du jour choisi qui ont franchi le Bahnhof
  const TG = spiel ? spiel.tage.find((t) => t.iso === tag) || null : null;
  const profile = k.tag.profile.filter((p) => p.nr <= 5).map((p) => { const ist = TG ? TG.je[p.nr] : null, s = TG && !TG.schichten ? null : p.soll_h;
    return { nr: p.nr, name: `${profilName(p.profil)} · ${p.label}`, profil: p.profil, soll: s, ist: s == null ? null : ist, fehlt: s == null || ist == null ? null : Math.max(0, R1(s - ist)), wort: ist == null ? NICHT_GELESEN : ZUSTAND_WORT[zustand(s, ist)] }; });
  const engste = [...profile].filter((p) => p.fehlt != null).sort((a, b) => b.fehlt - a.fehlt)[0] || null;
  const profil = { ...T("profil"), soll: engste ? engste.soll : null, ist: engste ? engste.ist : null, einheit: "Std.", gilt: engste ? engste.name : null,
    setzt: TG && TG.schichten ? `Die Stunden vom ${datumDe(tag)}, Bahnhof für Bahnhof.` : `Am ${datumDe(tag)} steht keine Schicht im Plan.`, zeilen: profile, hinweis: null };
  // 4 · Schicht / Stunde
  const s = k.schicht, keine = !s.schichten;
  const schicht = { ...T("schicht"), soll: keine ? null : s.mussBestaetigt, ist: keine ? null : s.bestaetigt, einheit: "Schichten",
    setzt: keine ? `Am ${datumDe(tag)} steht keine Schicht im Plan.` : `${s.mussBestaetigt == null ? "?" : s.mussBestaetigt} von ${s.schichten} Schichten müssen bestätigt sein.`,
    zeilen: offeneSchichten(einsaetze, tag), hinweis: null };
  const takte = [unternehmen, projekt, profil, schicht].map((t) => ({ ...t, zustand: zustand(t.soll, t.ist) }));
  return { anteil: k.gesamt.wert, herkunft: k.gesamt.quelle, tag, monat: u.monatName, takte };
}

/** « bis „Bestätigt“ » : le Bahnhof jusqu'où les Baustellen sont mesurées (le plus proche et le plus loin s'ils diffèrent). */
function stufenText(P) {
  const n = [...new Set(P.map((p) => p.bis))].sort((a, b) => a - b);
  return n.length === 1 ? `bis „${glied(n[0]).label}“` : `je nach Baustelle bis „${glied(n[0]).label}“ oder „${glied(n[n.length - 1]).label}“`;
}

/** Les Schichten planifiées du jour pas encore confirmées, par Baustelle et heure — jamais un nom de personne. */
export function offeneSchichten(einsaetze, tag) {
  const je = new Map();
  for (const x of liste(einsaetze)) {
    if (!istObj(x) || x.iso !== tag || !x.geplant || !(x.e && x.e.unbestaetigt)) continue;
    const k = `${x.baustelle || "—"}|${(x.e && x.e.uhrzeit) || ""}`, r = je.get(k) || { name: String(x.baustelle || "—"), uhrzeit: String((x.e && x.e.uhrzeit) || ""), anzahl: 0 };
    r.anzahl += 1; je.set(k, r);
  }
  return [...je.values()].sort((a, b) => (a.uhrzeit < b.uhrzeit ? -1 : a.uhrzeit > b.uhrzeit ? 1 : a.name < b.name ? -1 : 1));
}

// ------------------------------------------------------------
//  4 · LA BOUCLE LENTE (G.4) : chaque mois, la prévision contre le réel, et une proposition
// ------------------------------------------------------------
/** `leitung` : qui peut régler le Soll lit la boucle comme au Leitstand, proposition comprise ; les autres, sans proposition. */
export function monatsSchleife({ zeilen = [], gesamt = null, heute = "", leitung = false } = {}) {
  let l; try { l = monatsLernen(leitung ? zeilen : zeilenOhneLohn(zeilen, heute), { gesamt, heute }); } catch { l = null; }
  if (!l) return null;
  return { ...l, monate: l.monate.slice(-3), treffer: l.monate.filter((m) => m.getroffen === true).length, geprueft: l.monate.filter((m) => m.getroffen != null).length, vorschlag: leitung ? l.vorschlag : null };
}
