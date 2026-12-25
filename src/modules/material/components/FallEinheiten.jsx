// ============================================================
//  AUDIT 10.4 · E-7 (V2-MZ, sur ordre de la coordination) — « Material bereitstellen » ouvre les unités requises.
//  Arrivé de « Mein Zwilling » par le bouton du cas (adresse `?v2fall=` + `?v2tag=`, v2/ansicht/mz/fallOrt.js), le module
//  montre en tête les positions prévues pour la Baustelle du cas ce jour-là (materialVerlauf, la règle du module : nom,
//  quantité, état) et un bouton vers la planification de la semaine. Clé concept:v2_audit_10_4_1219 : AUS (ou aucun cas)
//  → rien. Lecture seule, rien n'est sorti du Lager.
// ============================================================
import "../materialRuhig1224.css"; import "../wieder1225.css"; import "../../gemeinsam/reiterAlle1225.css"; import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { materialVerlauf, normName } from "../logic.js";
import { fallOrtHier, tagText, fristZeile } from "../../v2/ansicht/mz/fallOrt.js";

/** PUR : → { text, positionen:[{ key, name, menge, status }] } pour la Baustelle et le jour du cas. */
export function fallEinheitenBild(verlauf, ort) {
  if (!ort) return null;
  const wann = ort.tag ? tagText(ort.tag) : (ort.schicht || "Tag nicht gemessen");
  if (!Array.isArray(verlauf)) return { text: `Baustelle ${ort.baustelle} · ${wann}: Materialplanung nicht gelesen`, positionen: [] };
  const positionen = verlauf.filter((v) => v && normName(v.baustelle) === normName(ort.baustelle) && (!ort.tag || v.dateIso === ort.tag))
    .map((v, i) => ({ key: `${v.wi}-${v.bi}-${v.mi}-${i}`, name: v.name, menge: v.menge == null || v.menge === "" ? null : String(v.menge), status: v.status || "" }));
  if (!positionen.length) return { text: `Baustelle ${ort.baustelle} · ${wann}: kein Material geplant`, positionen };
  return { text: `Baustelle ${ort.baustelle} · ${wann}: ${positionen.length} ${positionen.length === 1 ? "Position" : "Positionen"}`, positionen };
}

export default function FallEinheiten({ weeks = null, mat = {}, zuSeg = null }) {
  const [ort] = useState(() => fallOrtHier());
  const verlauf = useMemo(() => (ort && Array.isArray(weeks) ? materialVerlauf(weeks, { inventar: mat.inventar || [], bewegungen: mat.bewegungen || [], rueckgaben: mat.rueckgaben || [] }) : null),
    [ort, weeks, mat.inventar, mat.bewegungen, mat.rueckgaben]);
  if (!ort) return null;
  const b = fallEinheitenBild(verlauf, ort);
  return (
    <section className="tb-ablauf" role="status" aria-label={tt("Aus Mein Zwilling")} data-anker="material.fall-einheiten" data-fall-tag={ort.tag || ""}>
      <p><b>{tt("Aus Mein Zwilling · Material bereitstellen")}</b> · {tt(b.text)}</p>
      {fristZeile(ort) ? <p className="tb-hinweis" data-anker="fall.frist">{tt(fristZeile(ort))}</p> : null}{/* A53 (fix:v2_a53_rueckweg_1219 ; AUS : lien d'hier → rien) */}
      {b.positionen.length ? <ul>{b.positionen.map((p) => <li key={p.key} data-position={p.name}>{p.name} · {p.menge == null ? tt("Menge nicht gemessen") : p.menge} · {tt(p.status || "Stand nicht gemessen")}</li>)}</ul> : null}
      {zuSeg ? <button type="button" className="tb-knopf" data-geste="mat-fall-woche" onClick={() => zuSeg("woche")}>{tt("Wochenplanung öffnen")}</button> : null}
    </section>
  );
}
