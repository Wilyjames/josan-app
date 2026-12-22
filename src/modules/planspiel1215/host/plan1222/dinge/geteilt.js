// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LES RESSOURCES PARTAGÉES (concept §11 : « ce qu'une personne ou un véhicule ne peut pas faire à
//  deux endroits »). PUR. Un balayage par ressource, trié par début : n log n, plusieurs centaines de Schichten sans peine.
//   · personne   : deux Schichten qui se chevauchent = conflit, où qu'elles soient ;
//   · véhicule   : deux BAUSTELLEN en même temps = conflit ; deux équipes de la même Baustelle roulent ensemble = pas un conflit ;
//   · logement   : plus de personnes la même nuit que de places (places non lues : dit, jamais supposé) ;
//   · matériel   : plus de pièces demandées en même temps que de pièces libres.
//  → [{ ding, art, konflikt, kurz, text, schichten[], paare [[a, b]], std (heures touchées, chaque Schicht une fois) }] — aussi les
//     ressources demandées plusieurs fois SANS conflit (konflikt: false) : la vue les montre, rien n'est rouge pour autant.
// ============================================================
import { liste, zahl, txt, did, cmp, minuten, tagText, anzahl, menge, ART, NG } from "./_form.js";

const wann = (s) => `${tagText(s.datum)}${s.zeit ? `, ${s.zeit}` : ""}`;
const wo = (s) => txt(s.baustelle) || "Baustelle ohne Namen";

/** Les paires qui se chevauchent (`zaehlt` filtre). Une Schicht sans heure lue n'est jamais accusée. */
function paare(sch, zaehlt = () => true) {
  const l = sch.filter((s) => zahl(s.von) != null && zahl(s.bis) != null).sort((a, b) => a.von - b.von || cmp(a.id, b.id));
  const out = []; let aktiv = [];
  for (const s of l) {
    aktiv = aktiv.filter((x) => x.bis > s.von);
    for (const x of aktiv) if (zaehlt(x, s)) out.push([x, s]);
    aktiv.push(s);
  }
  return out;
}
/** Le moment le plus chargé : { summe, dann [Schichten] } — `gewicht(s)` = ce que chaque Schicht demande. */
function spitze(sch, gewicht) {
  const l = sch.filter((s) => zahl(s.von) != null && zahl(s.bis) != null).sort((a, b) => a.von - b.von || cmp(a.id, b.id));
  let aktiv = [], best = { summe: 0, dann: [] };
  for (const s of l) {
    aktiv = aktiv.filter((x) => x.bis > s.von); aktiv.push(s);
    const summe = aktiv.reduce((n, x) => n + gewicht(x), 0);
    if (summe > best.summe) best = { summe, dann: [...aktiv] };
  }
  return best;
}

export function geteilteRessourcen(graph) {
  const je = new Map();   // id de ressource → Schichten (chacune une fois)
  const merke = (id, s) => { if (!graph.dinge.has(id)) return; const l = je.get(id) || new Map(); l.set(s.id, s); je.set(id, l); };
  for (const s of liste(graph.welt.schichten)) {
    for (const p of liste(s.posten)) if (p.person) merke(did("person", p.person), s);
    for (const f of liste(s.fahrzeuge)) merke(did("fahrzeug", f), s);
    for (const u of liste(s.unterkuenfte)) merke(did("unterkunft", u), s);
    for (const m of liste(s.material)) merke(did("material", m.id), s);
  }
  const out = [];
  for (const [id, karte] of je) {
    const sch = [...karte.values()]; if (sch.length < 2) { if (!["unterkunft", "material"].includes(graph.dinge.get(id).art)) continue; }
    const d = graph.dinge.get(id), art = d.art;
    const eintrag = (konflikt, l, kurz, text, pp = []) => {
      const ids = [...new Set(l.map((s) => s.id))];
      out.push({ ding: id, art, name: d.name, konflikt, kurz, text, schichten: ids.map((x) => did("schicht", x)), paare: pp.map(([a, b]) => [did("schicht", a.id), did("schicht", b.id)]),
        std: ids.reduce((n, x) => n + liste(karte.get(x).einsaetze).reduce((m, e) => m + minuten(e.stunden), 0), 0) / 60 });
    };
    if (art === "person" || art === "fahrzeug") {
      const pp = paare(sch, art === "fahrzeug" ? (a, b) => wo(a) !== wo(b) : undefined);
      if (pp.length) {
        const [a, b] = pp[0];
        eintrag(true, pp.flat(), "zur selben Zeit an zwei Stellen verlangt", `${d.name} wird zur selben Zeit zweimal verlangt: ${wo(a)} (${wann(a)}) und ${wo(b)} (${wann(b)}).${pp.length > 1 ? ` Dazu ${anzahl(pp.length - 1, "weitere Überschneidung", "weitere Überschneidungen")}.` : ""}`, pp);
      } else eintrag(false, sch, anzahl(sch.length, "Schicht", "Schichten"), `${d.name}: ${anzahl(sch.length, "Schicht", "Schichten")} diese Woche, ohne Überschneidung.`);
    } else if (art === "unterkunft") {
      const plaetze = zahl(d.roh.plaetze), naechte = new Map();
      for (const s of sch) { const n = naechte.get(s.datum) || { leute: new Set(), sch: [] }; for (const p of liste(s.posten)) if (p.person) n.leute.add(p.person); n.sch.push(s); naechte.set(s.datum, n); }
      const voll = [...naechte].filter(([, n]) => plaetze != null && n.leute.size > plaetze).sort((a, b) => b[1].leute.size - a[1].leute.size || cmp(a[0], b[0]));
      if (voll.length) eintrag(true, voll.flatMap(([, n]) => n.sch), "zu wenige Betten", `${d.name}: ${tagText(voll[0][0])} ${anzahl(voll[0][1].leute.size, "Person", "Personen")} für ${anzahl(plaetze, "Platz", "Plätze")}.`);
      else if (sch.length > 1) eintrag(false, sch, anzahl(sch.length, "Schicht", "Schichten"), `${d.name}: ${anzahl(sch.length, "Schicht", "Schichten")}, ${plaetze == null ? `Plätze: ${NG}` : "die Plätze reichen"}.`);
    } else if (art === "material") {
      const frei = zahl(d.roh.frei), braucht = (s) => liste(s.material).filter((m) => did("material", m.id) === id).reduce((n, m) => n + (zahl(m.menge) || 0), 0);
      const sp = spitze(sch, braucht);
      if (frei != null && sp.summe > frei) eintrag(true, sp.dann, "zu wenig Bestand", `${d.name}: gleichzeitig ${menge(sp.summe)} gebraucht, ${menge(frei)} frei.`);
      else if (sch.length > 1) eintrag(false, sch, anzahl(sch.length, "Schicht", "Schichten"), `${d.name}: ${anzahl(sch.length, "Schicht", "Schichten")}, ${frei == null ? `Bestand: ${NG}` : "der Bestand reicht"}.`);
    }
  }
  const rang = (a) => Object.keys(ART).indexOf(a);
  return out.sort((a, b) => (b.konflikt ? 1 : 0) - (a.konflikt ? 1 : 0) || b.std - a.std || rang(a.art) - rang(b.art) || cmp(a.ding, b.ding));
}
