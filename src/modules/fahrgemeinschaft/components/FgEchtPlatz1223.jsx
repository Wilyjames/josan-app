// ============================================================
//  A4 (23.12.2026, ordre de COORD4) — ressourcen:platz_1223 : UNE seule liste de propositions au téléphone.
//  La carte du haut (V2, FgEcht.jsx, clé concept:v2_fg_echt_1219) devient une ligne qui mène à la section « VORSCHLÄGE ». Ce qu'elle disait de plus y passe :
//  l'état et la dernière analyse dans chaque proposition, les propositions des autres jours en lignes qui ouvrent leur jour. Clé AUS : la carte d'avant.
//  Pas lue : la carte le dit elle-même, telle quelle. Sans droit ou clé V2 AUS : rien, comme avant.
// ============================================================
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { clean } from "../../../lib/format.js";
import { hinZu } from "../../gemeinsam/hinZu.js";
import { usePlatz } from "../../gemeinsam/platz1223.js";
import { fgZeilen } from "../../v2/ansicht/fahrgemeinschaft/fgEcht.js";

const gelesen = (r) => !!(r && !r.aus && r.recht && r.gelesen);

export function FgEchtPlatz({ r, Karte }) {
  const platz = usePlatz();
  if (!platz || !gelesen(r)) return Karte ? <Karte r={r} /> : null;
  const n = r.zeilen.length, neu = r.zeilen.filter((z) => z.stand === "neu_berechnen").length;
  return <button type="button" className="pz pz-knopf" data-ton={neu ? "orange" : undefined} data-anker="fg.vorschlaege-zeile" onClick={() => hinZu('[data-anker="fg.vorschlaege"]')}>
    <b>{n} {tt(n === 1 ? "Vorschlag" : "Vorschläge")} {tt("ab heute")}</b><span>{neu ? `${neu} ${tt("neu zu berechnen")} ` : ""}›</span></button>;
}

/** Dans la carte d'une proposition : son état et sa dernière analyse, les mots de la carte du haut. */
export function FgStandZeile({ echt, v }) {
  const platz = usePlatz(); if (!platz || !echt || !gelesen(echt.r)) return null;
  const [z] = fgZeilen({ ...echt.wert, vorschlaege: [v] }, { fuhrpark: echt.fuhrpark, heute: heuteIso() }) || [];
  return z ? <div className="hint" data-anker="fg.vorschlag-stand" data-stand={z.stand}>{tt(z.text)}</div> : null;
}

/** Les propositions des autres jours à venir : une ligne chacune, la toucher ouvre son jour. */
export function FgAndereTage({ echt, datum, onTag }) {
  const platz = usePlatz(); if (!platz || !echt || !onTag || !gelesen(echt.r)) return null;
  const l = ((echt.wert && echt.wert.vorschlaege) || []).filter((v) => v && clean(v.datum).slice(0, 10) !== datum)
    .map((v) => ({ v, z: (fgZeilen({ ...echt.wert, vorschlaege: [v] }, { fuhrpark: echt.fuhrpark, heute: heuteIso() }) || [])[0] })).filter((x) => x.z)
    .sort((a, b) => clean(a.v.datum).localeCompare(clean(b.v.datum)));
  return l.length ? <div className="pz-liste" data-anker="fg.vorschlaege-andere-tage"><div className="hint">{tt("An anderen Tagen")}</div>
    {l.map(({ v, z }, i) => <button key={v.id || i} type="button" className="pz pz-knopf" data-ton={z.stand === "neu_berechnen" ? "orange" : undefined} onClick={() => onTag(clean(v.datum).slice(0, 10))}>
      <b>{z.tag.slice(0, 6)} · {z.baustelle}{v.fahrer && v.fahrer.name ? ` · ${v.fahrer.name}` : ""}</b><span>{tt(z.stand === "neu_berechnen" ? "neu zu berechnen" : "Vorschlag")} ›</span></button>)}</div> : null;
}
