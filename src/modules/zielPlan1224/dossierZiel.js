// ============================================================
//  ZIEL → PLAN · zielPlan1224/dossierZiel.js (ZWILLING-SMART-4, 25.12.2026, clé zwilling:dossier_1225) — LE DOSSIER EN MAIN DEVIENT LE BUT. PUR.
//  Contrat : lib/zwilling/dossier1225.js. Une chose « person » est une Schicht du Wochenplan : « schicht:<Montag>:<Kasten>-<Tag> ».
//  Le dossier dit seulement QUELLES Schichten ; le lieu, l'heure et ce qui manque se relisent dans le plan à chaque calcul : un poste rempli entre-temps n'est jamais pris deux fois.
//  La preuve : « eingetragen » si toutes les places ouvertes de cette Schicht sont remplies, « gesendet » si toutes ces personnes ont eu le plan. Jamais « geprueft » : cela, c'est une relecture (SMART-3).
// ============================================================
import { dossierBeweis, dossierGewaehlt } from "../../lib/zwilling/dossier1225.js";
import { wocheEntpacken } from "../v2/ziel/lesen/wocheEntpacken.js";
import { montagVon } from "./montag.js";
import { schichtOffen } from "./platz.js";

const L = (v) => (Array.isArray(v) ? v : []), TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
export const QUELLE = "Wochenplan · Drei Pläne";
const schichtId = (id) => { const m = /^schicht:(\d{4}-\d\d-\d\d):(\d+)-([0-6])$/u.exec(String(id || "")); return m ? { montag: m[1], block: Number(m[2]), tag: Number(m[3]) } : null; };
const weitere = (n) => `${n === 1 ? "Eine weitere Schicht" : `${n} weitere Schichten`}`;

/** Le dossier → le but de départ { montag, kaesten: { jour: [Kasten] }, andereWochen }, ou null : pas un poste sans personne, rien de coché, ou aucune Schicht reconnue. La première semaine d'abord. */
export function zielAusDossier(d) {
  if (!d || !["person", "niemand"].includes(d.art)) return null;
  const l = dossierGewaehlt(d).map((x) => schichtId(x.id)).filter(Boolean); if (!l.length) return null;
  const montag = l.map((x) => x.montag).sort()[0], kaesten = {}; for (const x of l) if (x.montag === montag) (kaesten[x.tag] ||= []).push(x.block);
  return { montag, kaesten, andereWochen: l.filter((x) => x.montag !== montag).length, ...(d.modus === "jetzt" ? {} : { probe: true }) };
}
/** Ce qui change le but : les mêmes choses cochées, le même but. */
export const dossierMarke = (d) => (d ? `${d.id}|${dossierGewaehlt(d).map((x) => x.id).join("|")}|${d.modus}` : "");

/**
 * Les Schichten du dossier, relues dans la semaine. Un but = un lieu et une heure : la première encore ouverte décide, les autres se nomment.
 * → { ziel: { baustelle, von, bis, tage, posten }, jeTag: { jour: [{ funktion, anzahl }] }, kaesten, dazu } | { satz } : plus rien à chercher
 */
export function kastenZiel(w, { kaesten, andereWochen = 0 }, { heute, uhrJetzt = "" } = {}) {
  if (!w) return null;   // la semaine n'est pas lue : le calcul la demande
  const tagIso = (d) => new Date(Date.parse(`${montagVon(w)}T12:00:00Z`) + d * 86400000).toISOString().slice(0, 10);
  const alle = Object.entries(kaesten).flatMap(([d, l]) => L(l).map((b) => schichtOffen(w, b, Number(d)))).filter(Boolean).sort((a, b) => a.tag - b.tag || a.block - b.block);
  const doppelt = alle.reduce((s, x) => s + x.doppelt, 0), zwei = doppelt ? `${doppelt === 1 ? "Ein Posten verlangt" : `${doppelt} Posten verlangen`} zwei Funktionen: im Wochenplan besetzen.` : "";
  const offen = alle.filter((x) => x.offen.length), noch = offen.filter((x) => { const t = tagIso(x.tag); return t > heute || (t === heute && !(uhrJetzt && x.uhrzeit.slice(0, 5) <= uhrJetzt)); });
  if (!noch.length) return { satz: offen.length ? "Die gewählten Schichten sind schon vorbei." : zwei || "Hier fehlt niemand mehr: die gewählten Schichten sind inzwischen besetzt, geändert oder abgesagt." };
  const uhr = /^(\d\d:\d\d)-(\d\d:\d\d)$/u.exec(noch[0].uhrzeit); if (!uhr) return { satz: `${noch[0].baustelle}, ${TAGE[noch[0].tag]}: Die Uhrzeit fehlt im Wochenplan. Trag sie dort ein, dann rechnet der Zwilling.` };
  const gleich = noch.filter((x) => x.baustelle.toLowerCase() === noch[0].baustelle.toLowerCase() && x.uhrzeit === noch[0].uhrzeit), jeTag = {}, k = {}, meist = new Map();
  for (const x of gleich) { (k[x.tag] ||= []).push(x.block); for (const f of x.offen) { const l = (jeTag[x.tag] ||= []), p = l.find((y) => y.funktion === f); if (p) p.anzahl += 1; else l.push({ funktion: f, anzahl: 1 }); } }
  for (const l of Object.values(jeTag)) for (const p of l) meist.set(p.funktion, Math.max(meist.get(p.funktion) || 0, p.anzahl));
  const rest = noch.length - gleich.length;
  return { jeTag, kaesten: k, dazu: [rest ? `${weitere(rest)} im Dossier ${rest === 1 ? "hat" : "haben"} einen anderen Ort oder eine andere Uhrzeit und ${rest === 1 ? "bleibt" : "bleiben"} offen.` : "", andereWochen ? `${weitere(andereWochen)} ${andereWochen === 1 ? "liegt" : "liegen"} in einer späteren Woche.` : "", zwei].filter(Boolean).join(" "),
    ziel: { baustelle: noch[0].baustelle, von: uhr[1], bis: uhr[2], tage: Object.keys(k).map(Number).sort((a, b) => a - b), posten: [...meist].map(([funktion, anzahl]) => ({ funktion, anzahl })) } };
}

/** La personne change le but à la main : il quitte le dossier et devient un but ordinaire ; les postes montrés viennent en plus de qui est déjà là, comme avant le changement. */
export const vomDossierGeloest = (z, k) => { if (!z || !z.kaesten || !k) return z; const frei = { ...z }; delete frei.kaesten; delete frei.andereWochen; delete frei.schluessel; return { ...frei, baustelle: k.baustelle, von: k.schicht.von, bis: k.schicht.bis, tage: k.tage.map((t) => t.index), posten: k.team, zusaetzlich: true }; };

/** Après le oui : la preuve, chose par chose. `woche` : la semaine d'avant le oui, celle que la carte a montrée. */
export function beweisNach(d, woche, ergebnis, am) {
  const w = wocheEntpacken(woche), hat = new Set(L(ergebnis && ergebnis.team && ergebnis.team.an).map((p) => String(p.maId))), neu = [];
  for (const x of dossierGewaehlt(d)) {
    const s = schichtId(x.id), o = s && w && schichtOffen(w, s.block, s.tag), da = s ? L(ergebnis && ergebnis.gefuellt).filter((g) => g.block === s.block && g.tag === s.tag) : [];
    if (!o || !da.length || o.doppelt || da.length < o.offen.length) continue;   // une place reste ouverte : la Schicht n'est pas réglée
    neu.push({ ding: x.id, stand: "eingetragen", am, quelle: QUELLE }); if (da.every((g) => hat.has(String(g.maId)))) neu.push({ ding: x.id, stand: "gesendet", am, quelle: QUELLE });
  }
  return neu.length ? dossierBeweis(d, neu) : d;
}
/** « Rückgängig » : ce que cet appui avait prouvé n'est plus vrai. */
export const beweisWeg = (d, am) => (d ? { ...d, beweis: L(d.beweis).filter((b) => !(b.quelle === QUELLE && b.am === am)) } : d);
