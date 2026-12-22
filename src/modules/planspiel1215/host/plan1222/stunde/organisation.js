// ============================================================
//  PLANSPIEL · PLAN 1222 · STUNDE — L'AXE DE L'ORGANISATION (concept §4 et §13.2 ; exigence T5) :
//    Unternehmen → Abteilung → Funktion → Ablauf → Schritt → Aufgabe, chaque étage s'additionne EXACTEMENT à l'étage du dessus.
//  PUR. L'Abteilung est le profil (comme l'app : tagesbericht/zwillingLernenKomplett.js#FUNKTION_ABTEILUNG).
//  La règle : une minute perdue n'a qu'UNE place. Elle est à l'Abteilung de sa cause (stand.schichten[].verlustAn) ; dans cette
//  Abteilung, au premier Ablauf en cours qui nomme la Schicht (le plus ancien retard d'abord) ; les autres Abläufe qui la nomment la
//  montrent dans `auchBetroffen`, sans la compter. Sans Ablauf en cours : « Kein laufender Ablauf », une ligne visible, jamais cachée.
// ============================================================
import { motorId } from "../../../../../lib/zwilling/motorId1217.js";
import { minuten, stundenAus } from "./_vertrag.js";

export const OHNE_ABLAUF = "Kein laufender Ablauf dafür";
const liste = (x) => (Array.isArray(x) ? x : []);

const signalAus = (s, offen) => ({ typ: s.typ, name: s.name, kanal: s.kanal, wann: s.wann || null, offen: offen ? offen[s.typ] || 0 : null });   // garde:null-ok — messages lus, aucun de ce type = 0
/** Les signaux du jour attachés à ce pas : ceux de l'étape, ceux de « chaque étape » (« * »). offen null = nicht gelesen. */
export function signaleAmSchritt(signale, ablauf, nr, profil, offen = null) {
  const id = motorId(String(ablauf || ""));
  return liste(signale).filter((s) => {
    if (!s || !s.ablauf) return false;
    if (s.ablauf === "*") return liste(s.profile || s.an).includes(profil);
    const [a, n] = String(s.ablauf).split("#");
    return (a === ablauf || motorId(a) === id) && Number(n) === Number(nr);
  }).map((s) => signalAus(s, offen));
}

/** Un dossier de ablaeufe/ (`punkte[]`) → la forme lue ici. */
export function vorgangAus(p) {
  const s = (p && p.schritt) || {};
  return { id: p.id, name: p.name || (p.modell && p.modell.name) || "Ablauf", ablauf: p.ablauf || p.name || p.id, funktion: s.funktion || null, profile: liste(s.profile), schritt: { nr: s.nr ?? null, titel: s.titel || null },
    frist: (p.frist && p.frist.tag) || null, schichten: liste(p.stunden && p.stunden.schichten) };
}

/**
 * @param stand       l'état commun
 * @param vorgaenge   [{ id, name, ablauf, funktion, profile[], schritt { nr, titel }, frist, schichten[id] }] ; null = Abläufe pas lus
 * @param funktionen  [{ id, label, abteilung }] (les 17 du Netz)
 * @param namen       { [profil]: label }
 * @param signale     le catalogue du jour (signalPlan.js#planspielPlan) ; null = pas donné. Un signal n'a pas d'heures : il est à CÔTÉ de l'addition (`signale` du nœud)
 * @param offen       { [typ]: nombre } messages en attente ; null = nicht gelesen
 * @returns { key, art, label, stunden, kinder[], auchBetroffen?, signale? } ; null = état pas lu. art : unternehmen | abteilung | funktion | ablauf | schritt | aufgabe | rest
 */
export function organisationBaum(stand, { vorgaenge = null, funktionen = [], namen = {}, signale = null, offen = null } = {}) {
  const S = stand && stand.summe;
  if (!S || S.verlust == null) return null;
  const fn = new Map(funktionen.map((f) => [f.id, f]));
  const abteilungVon = (v) => (fn.get(v.funktion) || {}).abteilung || v.profile[0] || null;
  const reihe = vorgaenge ? [...vorgaenge].sort((a, b) => (a.frist || "9999").localeCompare(b.frist || "9999") || String(a.id).localeCompare(String(b.id))) : [];
  const knoten = (key, art, label) => ({ key, art, label, min: 0, je: new Map() });
  const kind = (k, key, art, label) => { let x = k.je.get(key); if (!x) k.je.set(key, (x = knoten(key, art, label))); x.vater = k; return x; };
  const wurzel = knoten("unternehmen", "unternehmen", "Unternehmen");
  const legen = (min, pfad) => { let k = wurzel; k.min += min; for (const [key, art, label] of pfad) { k = kind(k, key, art, label); k.min += min; } return k; };
  const ohne = vorgaenge ? OHNE_ABLAUF : "Abläufe nicht gelesen";
  const abt = (p) => [p, "abteilung", namen[p] || (liste(stand.profile).find((x) => x.key === p) || {}).label || p];
  for (const s of liste(stand.schichten)) {
    if (s.gezaehlt === false || s.verlorenAn == null) continue;
    for (const t of liste(s.verlustAn)) {
      const l = reihe.filter((v) => abteilungVon(v) === t.profil && liste(v.schichten).includes(s.id)), v = l[0];
      if (!v) { legen(minuten(t.stunden), [abt(t.profil), ["rest:ohne", "rest", ohne]]); continue; }
      const f = fn.get(v.funktion);
      const k = legen(minuten(t.stunden), [abt(t.profil), [`f:${v.funktion || "ohne"}`, "funktion", f ? f.label : "Ohne Funktion"], [`a:${v.ablauf}`, "ablauf", v.name], [`s:${v.schritt.nr ?? "ohne"}`, "schritt", v.schritt.titel || "Schritt nicht gelesen"], [`v:${v.id}`, "aufgabe", v.frist ? `Aufgabe · Frist ${v.frist.slice(8, 10)}.${v.frist.slice(5, 7)}.${v.frist.slice(0, 4)}` : "Aufgabe · ohne Frist"]]);
      if (signale) k.vater.signale = signaleAmSchritt(signale, v.ablauf, v.schritt.nr, t.profil, offen);
      for (const a of l.slice(1)) (k.vater.auch ||= new Set()).add(a.name);
    }
  }
  liste(S.organisation && S.organisation.ohneSchicht).forEach((x, i) => legen(minuten(x.stunden), [abt(x.profil), [`rest:${i}`, "rest", x.text]]));
  // ce qui n'est à personne (arrondi au dixième du Leitstand) reste visible sous l'entreprise
  const rest = minuten(S.verlust) - wurzel.min;
  if (rest) legen(rest, [["rest:unternehmen", "rest", Math.abs(rest) === Math.abs(minuten(S.organisation.rest)) && S.organisation.gruende[0] ? S.organisation.gruende[0].text : "nicht zuordenbar"]]);
  // les signaux sans Ablauf : chez l'Abteilung qui les reçoit, dits tels quels
  if (signale) for (const [p, k] of wurzel.je) if (k.art === "abteilung") k.signale = liste(signale).filter((s) => s && !s.ablauf && liste(s.profile || s.an).includes(p)).map((s) => signalAus(s, offen));
  const aus = (k) => ({ key: k.key, art: k.art, label: k.label, stunden: stundenAus(k.min), kinder: [...k.je.values()].filter((x) => x.min || x.je.size).sort((a, b) => (a.art === "rest") - (b.art === "rest") || b.min - a.min || a.key.localeCompare(b.key)).map(aus), ...(k.signale ? { signale: k.signale } : {}), ...(k.auch ? { auchBetroffen: [...k.auch] } : {}) });
  return aus(wurzel);
}

/** La preuve : à chaque nœud, Σ enfants = le nœud, à la minute. [] = exact. */
export function baumPruefen(k, wo = "") {
  if (!k) return [];
  const pfad = `${wo}/${k.label}`, s = k.kinder.reduce((a, x) => a + minuten(x.stunden), 0);
  return [...(k.kinder.length && s !== minuten(k.stunden) ? [`${pfad}: ${stundenAus(s)} statt ${k.stunden}`] : []), ...k.kinder.flatMap((x) => baumPruefen(x, pfad))];
}
