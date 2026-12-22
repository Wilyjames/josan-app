// ============================================================
//  PLAN 1222 · HAND — VON DER PROBE ZUR TAT (« Wenn? », wennEinsModell1222.js) : une possibilité calculée → les vraies cases du Wochenplan.
//  wennAktionen({ r, wochen, antraege, namen }) → { aktionen, handarbeit }. PUR.
//   · la solution du moteur (roh.g.personal) est comparée au plan de l'app, Schicht par Schicht : qui sort, qui entre, dans quelle case ;
//   · absence enregistrée → « Ersatz einsetzen » (la chaîne de l'app) ; sinon « Person einplanen » (statt …) ;
//   · qui LIBÈRE une place passe avant qui en a besoin (un échange) ; deux personnes qui s'échangent leur place : à la main, et c'est dit ;
//   · renfort supposé, Schicht annulée, autre véhicule, lit : jamais devinés, listés dans `handarbeit`.
// ============================================================
import { ART } from "./_vertrag.js";
import { txt } from "./form.js";
import { abwesendGemeldet } from "./handgriffe/plan.js";
import { wocheEntpacken } from "../../../../v2/ziel/lesen/wocheEntpacken.js";
import { zellePerson } from "../../../../v2/personal/lesen/wocheLesen.js";
import { normFunktion } from "../../../../../lib/funktionen.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const rid = (p) => p.maId || (p.name ? `name:${p.name.toLowerCase()}` : "");

/** Les lignes d'une Schicht (« weekTag|block|tag ») : [{ pi, funktion, name, id }] ; null : cette semaine n'est pas chargée. */
export function zeilenVon(wochen, schichtId) {
  const [weekTag, bi, d] = String(schichtId).split("|"), roh = liste(wochen).find((y) => y && y.tag === weekTag), w = roh ? wocheEntpacken(roh) : null;
  if (!w || !w.blocks || !w.blocks[Number(bi)]) return null;
  return { weekTag, block: Number(bi), tag: Number(d), zeilen: liste(w.blocks[Number(bi)].pers).map((p, pi) => ({ pi, z: p && p.perDay && p.perDay[Number(d)] })).filter((x) => x.z).map(({ pi, z }) => { const p = zellePerson(z); return { pi, funktion: normFunktion(z.funktion), name: txt(p.name), id: txt(rid(p)) }; }) };
}

export function wennAktionen({ r, wochen, antraege = null, namen }) {
  const handarbeit = [], roh = [], selbst = (t) => { if (t && !handarbeit.includes(t)) handarbeit.push(t); };
  if (!r || !r.roh) return { aktionen: [], handarbeit };
  const fehlt = new Map();   // « 1 × Bett » sur trois jours : une ligne, trois dates
  const zeile = new Map(liste(r.zeilen).map((z) => [z.id, z]));
  for (const [id, x] of r.roh.je) {
    const z = zeile.get(id) || {}, wo = z.wo ? `${z.wo}, ${z.wann}` : "dieser Schicht";
    if (z.abgesagt) { selbst(`Schicht absagen: ${wo}.`); continue; }
    if (String(id).startsWith("wenn-neu|")) { if (z.nachher !== "entfaellt") selbst(`Den neuen Auftrag im Wochenplan anlegen (${z.wann || "Zeit offen"}). Danach kannst du die Personen hier einplanen.`); continue; }
    if (!x.ersatz.length && !liste(x.wechselt).length) continue;
    const S = zeilenVon(wochen, id);
    if (!S) { selbst(`Im Wochenplan eintragen: ${wo}.`); continue; }
    // case par case : (personne, fonction) déjà en place → rien ; sinon la case libérée ou vide de MÊME fonction (quelqu'un peut aussi changer de fonction dans l'équipe)
    const soll = r.roh.g.personal.zuteilungen.filter((y) => y.engagementId === id && !y.zweitfunktion).map((y) => ({ rid: y.ressourceId, f: normFunktion(y.rolle || y.funktion) })), zellen = [...S.zeilen];
    const neu = soll.filter((n) => { const i = zellen.findIndex((c) => c.id === n.rid && c.funktion === n.f); if (i >= 0) zellen.splice(i, 1); return i < 0; });
    const tag = new Date(x.segment.von * 60000).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
    for (const n of neu) {
      if (String(n.rid).startsWith("verstaerkung|")) { selbst(`Verstärkung von außen suchen für ${wo}.`); continue; }
      const passt = zellen.filter((c) => c.funktion === n.f), c = passt.find((y) => y.id) || passt[0] || null, name = txt(namen(n.rid));
      if (!c || !name) { selbst(`Im Wochenplan eintragen: ${name || "eine Person"} für ${wo}.`); continue; }
      zellen.splice(zellen.indexOf(c), 1);
      const ort = { weekTag: S.weekTag, block: S.block, tag: S.tag, pi: c.pi }, maId = String(n.rid).startsWith("name:") ? "" : String(n.rid);
      const krank = c.name && Array.isArray(antraege) && abwesendGemeldet(antraege, c.name, tag);
      roh.push({ rein: n.rid, tag: `${S.weekTag}|${S.tag}`, raus: c.id, name, wo, a: { art: krank ? ART.ersatz : ART.besetzen, objekt: { typ: "schicht", id, name: z.wo }, basis: krank ? { abwesender: c.name } : { person: c.name },
        werte: krank ? { ...ort, abwesender: c.name, ersatz: name, ...(maId ? { ersatzMaId: maId } : null) } : { ...ort, name, ...(maId ? { maId } : null), ...(c.name ? { statt: c.name } : null) } } });
    }
    if (z.fahrzeug) selbst(`Anderes Fahrzeug für ${wo}: ${z.fahrzeug}.`);
    for (const f of liste(z.fehlt)) { const k = `${z.wo || "Schicht"}: ${f}`; fehlt.set(k, [...(fehlt.get(k) || []), txt(z.wann).split(",")[0]].filter(Boolean)); }
  }
  for (const [k, tage] of fehlt) selbst(`Fehlt weiter auf ${k}${tage.length ? ` (${tage.join(", ")})` : ""}.`);
  // l'ordre : d'abord les cases dont la personne qui entre n'est plus tenue ailleurs ce jour-là
  const out = [], da = (x) => { const [weekTag, t] = x.tag.split("|"), w = liste(wochen).find((y) => y && y.tag === weekTag); return liste(w && w.blocks).some((_, b) => ((zeilenVon(wochen, `${weekTag}|${b}|${t}`) || {}).zeilen || []).some((c) => c.id === x.rein)); };
  // qui est tenu ailleurs ce jour-là sans que sa place soit reprise ici : l'app refuserait « doppelt » → à la main, et c'est dit
  let rest = [...roh], vorher;
  do { vorher = rest.length; rest = rest.filter((x) => { const ok = !da(x) || rest.some((y) => y.tag === x.tag && y.raus === x.rein); if (!ok) selbst(`${x.name} im Wochenplan umsetzen: ${x.wo}.`); return ok; }); } while (rest.length < vorher);
  while (rest.length) {
    const i = rest.findIndex((x) => !rest.some((y) => y !== x && y.tag === x.tag && y.raus && y.raus === x.rein));
    if (i < 0) { for (const x of rest) selbst(`Zwei Personen tauschen den Platz: ${x.a.werte.name || x.a.werte.ersatz}. Das geht nur im Wochenplan.`); break; }
    out.push(rest.splice(i, 1)[0].a);
  }
  const wochenNeu = [...new Set(out.map((a) => a.werte.weekTag))];
  return { aktionen: [...out, ...wochenNeu.map((weekTag) => ({ art: ART.planSenden, objekt: { typ: "woche", id: weekTag }, werte: { weekTag }, basis: {} }))].map((a, i) => ({ id: `a${i + 1}`, ...a })), handarbeit };
}
