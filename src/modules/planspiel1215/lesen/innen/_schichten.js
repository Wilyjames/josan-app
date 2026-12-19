// PLANSPIEL-3 · 18.12.2026 — aide PURE pour le branchement (demande de PLANSPIEL) : les semaines du Wochenplan au format
// de l'app (App.jsx, q.leitstand.weeks : [{ tag, monday, blocks }]) → les `schichten` à plat que lisent
// lesenInnenBaustelle et lesenInnenMitarbeiter. L'hôte ne recopie ainsi aucun parse.
//   schichtenAusWeeks(weeks, { sperren, baustellen, mitarbeiter })
//     → [{ baustelle, baustelleName, datum, von, bis, kasten, ma, abwesend }]
//   · baustelle     = id Stammdaten trouvé par le nom du Kasten (baustellen [{ id, name }]) ; inconnu → null
//   · baustelleName = le nom du Kasten ce jour-là (ce que montre le Wochenplan)
//   · von = days[d].uhrzeit ; bis = null (le Wochenplan ne le porte pas) ; kasten = index du Kasten dans la semaine (bi)
//   · ma  = perDay[d].maId, sinon l'id trouvé par le nom gemeldet dans mitarbeiter [{ id, name }] ; une personne sans id
//           n'est PAS sortie (aucun nom hors de namenRegel) ; un jour sans personne sort une ligne ma = null (la Schicht existe)
//   · abwesend = true si la personne est dans `sperren` ce jour-là (le grund n'est JAMAIS lu) ; sperren absent (pas un
//                tableau) → abwesend = null : l'absence n'a pas été lue (lesenInnenMitarbeiter compte alors « nicht gelesen »)
//   · un jour storniert ne sort pas (même règle que wochenplan.js).
// MÊME LISTE BLANCHE que wochenplan.js : JAMAIS lus perDay.abgerechnet, perDay.funktion, days.z, days.stand, days.ln,
// days.anr, addr, nachweis, eigentum, mat.
import { txt, liste, istObj, isoTag, baustellenIndex } from "./_innen.js";
import { kwGrenzen } from "./kw.js";

const norm = (n) => txt(n).normalize("NFC").toLowerCase().replace(/\s+/g, " ");
const storniert = (d) => /storn|abgesagt|entf/i.test(txt(d && d.status));
const ZEIT = /^(\d{1,2}):(\d{2})/;
const zeit = (v) => { const m = ZEIT.exec(txt(v)); return m ? `${m[1].padStart(2, "0")}:${m[2]}` : null; };

export function schichtenAusWeeks(weeks, { sperren = null, baustellen = null, mitarbeiter = null } = {}) {
  if (!Array.isArray(weeks)) return null;
  const bauId = baustellenIndex(baustellen) || (() => null);
  const idVonName = new Map(liste(mitarbeiter).filter((m) => istObj(m) && txt(m.id) && txt(m.name)).map((m) => [norm(m.name), txt(m.id)]));
  const SP = Array.isArray(sperren);
  const gesperrt = new Set(liste(sperren).filter((s) => istObj(s) && txt(s.maId) && isoTag(s.datum)).map((s) => `${txt(s.maId)}|${isoTag(s.datum)}`));
  const aus = [];
  for (const w of weeks) {
    if (!istObj(w)) continue;
    const g = kwGrenzen(isoTag(w.monday));
    if (!g) continue;
    liste(w.blocks).forEach((b, bi) => {
      if (!istObj(b)) return;
      for (let d = 0; d < 7; d++) {
        const name = txt(liste(b.titles)[d]);
        if (!name) continue;
        const day = istObj(liste(b.days)[d]) ? b.days[d] : {};
        if (storniert(day)) continue;
        const datum = g.tage[d];
        const basis = { baustelle: bauId(name), baustelleName: name, datum, von: zeit(day.uhrzeit), bis: null, kasten: bi };
        const ids = [];
        for (const r of liste(b.pers)) {
          const p = istObj(r) && istObj(liste(r.perDay)[d]) ? r.perDay[d] : null;
          if (!p) continue;
          const id = txt(p.maId) || idVonName.get(norm(p.gemeldet)) || null;
          if (id && !ids.includes(id)) ids.push(id);
        }
        if (!ids.length) aus.push({ ...basis, ma: null, abwesend: SP ? false : null });
        for (const ma of ids) aus.push({ ...basis, ma, abwesend: SP ? gesperrt.has(`${ma}|${datum}`) : null });
      }
    });
  }
  return aus;
}
