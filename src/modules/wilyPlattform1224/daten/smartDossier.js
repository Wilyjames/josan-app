// ============================================================
//  25.12.2026 · DIE PLATTFORM « SMART + WILY » — LE DOSSIER DE SMART (clé zwilling:dossier_1225 ; contrat : lib/zwilling/dossier1225.js). PUR.
//   ① la proposition de la semaine → un dossier : les Schichten qu'elle touche, les lignes décochées, l'endroit où revenir ;
//   ② le retour : ce qui était décoché, ici ou dans la ville, l'est encore ; le plan a changé entre-temps : on le dit, et rien n'est repris en silence ;
//   ③ « Noch 3, dann ist die Woche fertig » : ce qui attend CETTE personne cette semaine, groupé par problème, dans l'ordre de la Lage. Aucune urgence calculée ici.
// ============================================================
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import { dossierOeffnen, dossierPruefen, dossierZurueck } from "../../../lib/zwilling/dossier1225.js";
import { tonVon } from "../../zwillingNeu/kern/ton.js";

const L = (x) => (Array.isArray(x) ? x : []), s = (x) => String(x ?? "").trim();
export const HIER = Object.freeze({ view: "assistent", reiter: "smart" });

/** « … „Ort“, Fr 25.12.2026, 07:00–15:00 Uhr » → { tag, von, bis, ort } */
function wannWo(text) { const m = /„([^“]+)“, \p{L}{2} (\d\d)\.(\d\d)\.(\d{4})(?:, (\d\d:\d\d)–(\d\d:\d\d))?/u.exec(s(text)); return m ? { ort: m[1], tag: `${m[4]}-${m[3]}-${m[2]}`, von: m[5] || "", bis: m[6] || "" } : null; }
/** La case du plan (« 21.12-27.12.26|1|5 ») et son jour → « schicht:<Montag>:<Kasten>-<Tag> » */
const schichtNr = (id, tag) => { const m = /\|(\d{1,3})\|([0-6])$/.exec(s(id)); return m && tag ? `schicht:${berlinTagPlus(tag, -Number(m[2]))}:${m[1]}-${m[2]}` : ""; };

/** La proposition montrée → DOSSIER | null (rien de mieux, ou une Schicht illisible : alors pas de demi-dossier). `aus` : les lignes décochées. */
export function planDossier(karte, { aus = new Set(), um = null, auf = false, scroll = 0, modus = "jetzt" } = {}) {
  const sicht = karte && karte.art === "besser" ? karte.sicht : null; if (!sicht) return null; const je = new Map(), nr = new Map(L(sicht.schritte).map((x) => [x.nr, x]));
  for (const z of L(sicht.zeilen)) for (const n of L(z.nrs)) {
    const x = nr.get(n); if (!x || !x.schichtId) continue; const w = wannWo(x.text), id = w && schichtNr(x.schichtId, w.tag); if (!id) return null; const f = /^\S+ (.+?) auf „/u.exec(x.text);
    const e = je.get(id) || { id, name: w.ort, tag: w.tag, von: w.von, bis: w.bis, funktion: "", gewaehlt: false }; if (f && x.personId && !x.fahrzeugId) e.funktion ||= f[1]; if (!aus.has(z.id)) e.gewaehlt = true; je.set(id, e);
  }
  const dinge = [...je.values()]; if (!dinge.length) return null; const orte = [...new Set(dinge.map((d) => d.name))];
  return dossierOeffnen({ art: "person", titel: s(sicht.titel) || s(karte.satz), ort: orte.length === 1 ? orte[0] : "", dinge, schritteAus: [...aus], loesungen: [{ id: "bester-plan", knopf: "Ja, übernehmen", wirkung: s(karte.satz), beste: true }],
    planFassung: fassung(sicht), gelesenAm: um ? new Date(um) : "", modus, zurueck: { ...HIER, filter: { auf }, scroll } });
}
/** Ce que la proposition dit, sans ses heures de lecture : le même texte, la même version. */
function fassung(sicht) { let h = 0x811c9dc5; const t = L(sicht.zeilen).map((z) => [z.id, z.zeit, ...L(z.tut)].join("|")).sort().join("\n"); for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 0x01000193) >>> 0; return `plan:${h.toString(36)}`; }

/** Le dossier revient. `dossier` : celui en main ; → null (pas à nous) | { auf, scroll, aus: Set, geaendert }. Une Schicht décochée dans la ville décoche toutes ses lignes ici. */
export function planZurueck(dossier, karte) {
  const z = dossierZurueck(dossier); if (!z || z.view !== HIER.view || z.reiter !== HIER.reiter || dossier.art !== "person") return null; const jetzt = planDossier(karte), basis = { auf: z.filter.auf === true, scroll: z.scroll };
  if (!jetzt || jetzt.id !== dossier.id || dossierPruefen(dossier, { planFassung: jetzt.planFassung }) !== "gleich") return { ...basis, aus: new Set(), geaendert: dossier.schritteAus.length > 0 || dossier.dinge.some((d) => !d.gewaehlt) };
  const weg = new Set(dossier.dinge.filter((d) => !d.gewaehlt).map((d) => d.id)), nr = new Map(L(karte.sicht.schritte).map((x) => [x.nr, x])), aus = new Set();
  for (const l of L(karte.sicht.zeilen)) { const x = nr.get(L(l.nrs)[0]), w = x && wannWo(x.text); if (z.schritteAus.includes(l.id) || (w && weg.has(schichtNr(x.schichtId, w.tag)))) aus.add(l.id); }
  return { ...basis, aus, geaendert: false };
}

/** Le dimanche de cette semaine, à Berlin. */
export const sonntagVon = (jetzt = Date.now()) => { const h = berlinTag(new Date(jetzt)); return berlinTagPlus(h, 6 - ((new Date(`${h}T12:00:00Z`).getUTCDay() + 6) % 7)); };
/** Une ligne de la liste commune compte-t-elle pour cette semaine ? Pressée, ou son jour tombe avant dimanche soir ; rien de daté et rien de pressé : non. Ce qu'un autre décide : non. */
const dieseWoche = (e, bis) => e && e.meins !== false && !e.entscheidet && (tonVon(e) === "rot" || (/^\d{4}-\d\d-\d\d$/.test(s(e.tag)) && s(e.tag) <= bis));
/**
 * @param liste    la liste commune (daten/liste.js) ; null : pas là
 * @param loesen   (eintraege) => { ursache, dinge, eigen } | null   (kern/loesen1225.js#loesenVon)
 * @returns null (pas lue) | { ganz, sachen, schritte: [{ id, titel, ort, eintrag, eintraege, dossier, loesen }] } ; `ganz` : tout est lu, le nombre est vrai
 */
export function wocheFertig(liste, { jetzt = Date.now(), loesen } = {}) {
  if (!liste || !Array.isArray(liste.eintraege) || !liste.gelesen) return null; const bis = sonntagVon(jetzt), je = new Map();
  for (const e of liste.eintraege.filter((x) => dieseWoche(x, bis))) { const l = loesen([e]), k = l && l.eigen ? `${l.ursache}|${e.regel}` : `eintrag:${e.id}`; if (!je.has(k)) je.set(k, []); je.get(k).push(e); }
  const themen = new Map(L(liste.gruppen).map((g) => [g.regel, s(g.thema)]));
  const schritte = [...je].map(([k, l]) => {
    const e = l[0], q = k.startsWith("eintrag:") ? null : loesen(l), n = q ? q.dinge.length : 1, titel = l.length > 1 && themen.get(e.regel) ? `${themen.get(e.regel)}: ${n}` : s(e.was), ort = l.length > 1 ? "" : [e.wer, e.wo !== e.wer ? e.wo : "", e.wann].map(s).filter(Boolean).join(" · ");
    return { id: k, titel, ort, eintrag: e, eintraege: l, loesen: q, dossier: q ? dossierOeffnen({ art: q.ursache, titel, ort, dinge: q.dinge, zurueck: { ...HIER, filter: { schritt: k }, scroll: 0 } }) : null };
  });
  return { ganz: !L(liste.laedt).length && !L(liste.nichtGelesen).length && !liste.vorlaeufig, fehlt: L(liste.nichtGelesen).filter((x) => !L(liste.laedt).includes(x)), laedt: L(liste.laedt).length > 0, sachen: [...je.values()].flat().length, schritte };
}
