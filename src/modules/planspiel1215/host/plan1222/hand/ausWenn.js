// ============================================================
//  PLAN 1222 · HAND — VON DER PROBE ZUR TAT (« Wenn? », wennEinsModell1222.js) : une possibilité calculée → les vraies cases du Wochenplan.
//  wennAktionen({ r, wochen, antraege, namen }) → { aktionen, handarbeit }. PUR.
//   · la solution du moteur (roh.g.personal) est comparée au plan de l'app, Schicht par Schicht : qui sort, qui entre, dans quelle case ;
//   · absence enregistrée → « Ersatz einsetzen » (la chaîne de l'app) ; sinon « Person einplanen » (statt …) ;
//   · qui LIBÈRE une place passe avant qui en a besoin (un échange) ; deux personnes qui s'échangent leur place : à la main, et c'est dit ;
//   · renfort supposé, Schicht annulée, autre véhicule, lit : jamais devinés, listés dans `handarbeit`.
// ============================================================
import { ART } from "./_vertrag.js";
import { txt, tagIso } from "./form.js";
import { abwesendGemeldet } from "./handgriffe/plan.js";
import { wocheEntpacken } from "../../../../v2/ziel/lesen/wocheEntpacken.js";
import { zellePerson } from "../../../../v2/personal/lesen/wocheLesen.js";
import { normFunktion } from "../../../../../lib/funktionen.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const rid = (p) => p.maId || (p.name ? `name:${p.name.toLowerCase()}` : "");

/** Les lignes d'une Schicht (« weekTag|block|tag ») : [{ pi, funktion, name, id }] ; null : cette semaine n'est pas chargée. */
export function zeilenVon(wochen, schichtId) {
  const [weekTag, bi, d] = String(schichtId).split("|"), roh = liste(wochen).find((w) => w && w.tag === weekTag), w = roh ? wocheEntpacken(roh) : null;
  if (!w || !w.blocks || !w.blocks[Number(bi)]) return null;
  return { weekTag, block: Number(bi), tag: Number(d), datum: tagIso(w.monday, Number(d)), zeilen: liste(w.blocks[Number(bi)].pers).map((p, pi) => ({ pi, z: p && p.perDay && p.perDay[Number(d)] })).filter((x) => x.z).map(({ pi, z }) => { const p = zellePerson(z); return { pi, funktion: normFunktion(z.funktion), name: txt(p.name), id: txt(rid(p)) }; }) };
}

export function wennAktionen({ r, wochen, antraege = null, namen }) {
  const handarbeit = [], roh = [], selbst = (t) => { if (t && !handarbeit.includes(t)) handarbeit.push(t); };
  if (!r || !r.roh) return { aktionen: [], handarbeit };
  const zeile = new Map(liste(r.zeilen).map((z) => [z.id, z]));
  for (const [id, x] of r.roh.je) {
    const z = zeile.get(id) || {}, wo = z.wo ? `${z.wo}, ${z.wann}` : "dieser Schicht";
    if (z.abgesagt) { selbst(`Schicht absagen: ${wo}.`); continue; }
    if (String(id).startsWith("wenn-neu|")) { if (z.nachher !== "entfaellt") selbst(`Den neuen Auftrag im Wochenplan anlegen (${z.wann || "Zeit offen"}). Danach kannst du die Personen hier einplanen.`); continue; }
    if (!x.ersatz.length && !liste(x.wechselt).length) continue;
    const S = zeilenVon(wochen, id);
    if (!S) { selbst(`Im Wochenplan eintragen: ${wo}.`); continue; }
    const soll = r.roh.g.personal.zuteilungen.filter((y) => y.engagementId === id && !y.zweitfunktion), da = new Set(soll.map((y) => y.ressourceId));
    const raus = S.zeilen.filter((y) => y.id && !da.has(y.id)), frei = S.zeilen.filter((y) => !y.id && y.funktion), im = new Set(S.zeilen.map((y) => y.id));
    for (const n of soll.filter((y) => !im.has(y.ressourceId))) {
      const f = normFunktion(n.rolle || n.funktion);
      if (String(n.ressourceId).startsWith("verstaerkung|")) { selbst(`Verstärkung von außen suchen für ${wo}.`); continue; }
      const nimm = (l) => { const i = l.findIndex((y) => y.funktion === f); return i >= 0 ? l.splice(i, 1)[0] : null; }, c = nimm(raus) || nimm(frei), name = txt(namen(n.ressourceId));
      if (!c || !name) { selbst(`Im Wochenplan eintragen: ${name || "eine Person"} für ${wo}.`); continue; }
      const ort = { weekTag: S.weekTag, block: S.block, tag: S.tag, pi: c.pi }, maId = String(n.ressourceId).startsWith("name:") ? {} : { maId: String(n.ressourceId) };
      const krank = c.name && Array.isArray(antraege) && abwesendGemeldet(antraege, c.name, S.datum);
      roh.push({ rein: n.ressourceId, tag: `${S.weekTag}|${S.tag}`, raus: c.id, a: { art: krank ? ART.ersatz : ART.besetzen, objekt: { typ: "schicht", id, name: z.wo }, basis: krank ? { abwesender: c.name } : { person: c.name },
        werte: krank ? { ...ort, abwesender: c.name, ersatz: name, ...(maId.maId ? { ersatzMaId: maId.maId } : null) } : { ...ort, name, ...maId, ...(c.name ? { statt: c.name } : null) } } });
    }
    if (z.fahrzeug) selbst(`Anderes Fahrzeug für ${wo}: ${z.fahrzeug}.`);
    for (const f of liste(z.fehlt)) selbst(`Fehlt weiter für ${wo}: ${f}.`);
  }
  // l'ordre : d'abord les cases dont la personne qui entre n'est plus tenue ailleurs ce jour-là
  const out = [], rest = [...roh];
  while (rest.length) {
    const i = rest.findIndex((x) => !rest.some((y) => y !== x && y.tag === x.tag && y.raus && y.raus === x.rein));
    if (i < 0) { for (const x of rest) selbst(`Zwei Personen tauschen den Platz: ${x.a.werte.name || x.a.werte.ersatz}. Das geht nur im Wochenplan.`); break; }
    out.push(rest.splice(i, 1)[0].a);
  }
  const wochenNeu = [...new Set(out.map((a) => a.werte.weekTag))];
  return { aktionen: [...out, ...wochenNeu.map((weekTag) => ({ art: ART.planSenden, objekt: { typ: "woche", id: weekTag }, werte: { weekTag } }))].map((a, i) => ({ id: `a${i + 1}`, ...a })), handarbeit };
}
