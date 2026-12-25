// ============================================================
//  AUDIT 10.4 · E-7 (V2-MZ, sur ordre de la coordination) — « Bett prüfen » ouvre la nuitée concernée.
//  Arrivé de « Mein Zwilling » par le bouton du cas (adresse `?v2fall=` + `?v2tag=`, v2/ansicht/mz/fallOrt.js), l'Unterkunft
//  montre en tête : la Baustelle du cas, le jour, la ou les maisons de cette Baustelle et leurs lits occupés ce jour-là
//  (belegungAm, la règle du module), et un bouton qui ouvre la maison par la porte existante (`oeffneHaus`).
//  Clé concept:v2_audit_10_4_1219 : AUS (ou aucun cas dans l'adresse) → rien. Lecture seule, aucune réservation.
// ============================================================
import "../../fuhrpark/wiederTelefon1225.css"; import "../../gemeinsam/reiterAlle1225.css"; import { useState } from "react";
import { tt } from "../../../i18n.js";
import { belegungAm } from "../logic.js";
import { fallOrtHier, tagText, fristZeile } from "../../v2/ansicht/mz/fallOrt.js";

const norm = (s) => String(s == null ? "" : s).trim().toLowerCase();

/** PUR : → { text, haeuser:[{ id, name, belegt, plaetze }] } pour la Baustelle et le jour du cas. */
export function fallNachtBild(unterkuenfte, ort) {
  if (!ort) return null;
  const wann = ort.tag ? tagText(ort.tag) : (ort.schicht || "Tag nicht gemessen");
  if (!Array.isArray(unterkuenfte)) return { text: `Baustelle ${ort.baustelle} · ${wann}: Unterkünfte nicht gelesen`, haeuser: [] };
  const haeuser = unterkuenfte.filter((u) => u && norm(u.baustelle) === norm(ort.baustelle)).map((u) => ({
    id: u.id, name: u.name || "Unterkunft", plaetze: Number.isFinite(+u.plaetze) && +u.plaetze > 0 ? +u.plaetze : null,
    belegt: ort.tag ? belegungAm(u, ort.tag).length : null,
  }));
  if (!haeuser.length) return { text: `Baustelle ${ort.baustelle} · ${wann}: keine Unterkunft für diese Baustelle eingetragen`, haeuser };
  return { text: `Baustelle ${ort.baustelle} · Belegung am ${wann}`, haeuser };
}

export default function FallNacht({ unterkuenfte = null, geladen = true, oeffneHaus = null }) {
  const [ort] = useState(() => fallOrtHier());
  if (!ort) return null;
  const b = fallNachtBild(geladen ? unterkuenfte : null, ort);
  return (
    <section className="tb-ablauf" role="status" aria-label={tt("Aus Mein Zwilling")} data-anker="unterkunft.fall-nacht" data-fall-nacht={ort.tag || ""}>
      <p><b>{tt("Aus Mein Zwilling · Bett prüfen")}</b> · {tt(b.text)}</p>
      {fristZeile(ort) ? <p className="tb-hinweis" data-anker="fall.frist">{tt(fristZeile(ort))}</p> : null}{/* A53 (fix:v2_a53_rueckweg_1219 ; AUS : lien d'hier → rien) */}
      {b.haeuser.map((h) => (
        <p key={h.id} data-haus={h.id}>
          {h.name} · {h.belegt == null ? tt("Belegung nicht gemessen") : `${h.belegt} ${tt(h.belegt === 1 ? "Person" : "Personen")}`}{h.plaetze != null ? ` · ${h.plaetze} ${tt("Plätze")}` : ""}
          {oeffneHaus ? <> <button type="button" className="tb-knopf" data-geste="uk-fall-haus" onClick={() => oeffneHaus(h.id)}>{tt("Haus öffnen")}</button></> : null}
        </p>
      ))}
    </section>
  );
}
