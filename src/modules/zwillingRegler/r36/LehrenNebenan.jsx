// ============================================================
//  Z1 · RACCORDEMENT 6 — « Aus der Erfahrung », à côté de la Machbarkeit et des Ketten (clé zwilling:raccord_36_1213 ;
//  AUS : aucun nœud, aucune lecture, aucun hook — l'hôte est celui d'hier).
//
//  Les leçons sont lues par la même requête que la Lage et l'aperçu d'impact (`lehrenRepository.liste`, même clé de
//  cache : une seule lecture pour tout l'écran) et jugées par le juge unique d'Erfahrung (`lehrenFuer`) contre le
//  client du chantier et la fonction de la Schicht. Une leçon qui vaut ici s'affiche ; celles qui pourraient valoir
//  sont comptées. Rien n'est écrit : une leçon ne décide rien.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { lehrenRepository, LEHREN_QK } from "../../../lib/erfahrung/repository.js";
import { lektionKurz } from "../../../lib/smart/erfahrungSaetze.js";
import { r36An } from "./schalter.js";
import { lehrenNebenan, kundeAusWochen, BEREICH_WORT } from "./gedaechtnis.js";
import { Z36_CSS } from "./stil.js";
import { premiumUeberallAn } from "../premium/schalter.js"; import { LehrenPremium } from "../premium/R36Premium.jsx";   // Z1 D1 (13.12)

const txt = (v) => (v == null ? "" : String(v).trim());

export function LehrenKarte({ r, ort = "" }) {
  if (!r) return null;
  if (premiumUeberallAn()) return <LehrenPremium r={r} ort={ort} />;   // Z1 D1 : AUS → la suite, d'hier
  const leer = r.stand === "gelesen" && !r.treffen.length;
  return (
    <section className="z36 z36-karte no-print" data-anker="zwilling.lehren" data-ort={ort} aria-label={tt("Aus der Erfahrung")}>
      <style>{Z36_CSS}</style>
      <div className="z36-kopf">
        <span className="z36-marke">{tt("Erfahrung")}</span>
        <h4 className="z36-t">{tt("Aus der Erfahrung")}</h4>
        {r.stand === "gelesen" ? <span className="z36-pille" data-ton={r.treffen.length ? "info" : "grau"}>{r.treffen.length}</span> : null}
      </div>
      {r.stand === "laedt" ? <p className="z36-fuss">{tt("Lektionen werden gelesen …")}</p>
        : r.stand === "stumm" ? <p className="z36-fuss" data-anker="zwilling.lehren-stumm">{tt("Lektionen nicht gelesen — nichts wird angenommen.")}</p>
          : r.stand === "ohne_ort" ? <p className="z36-fuss" data-anker="zwilling.lehren-ohne">{tt("Kunde und Funktion nicht bekannt: keine Lektion lässt sich zuordnen.")}</p>
            : leer ? <p className="z36-fuss" data-anker="zwilling.lehren-leer">{tt("Keine Lektion gilt für diesen Kunden oder diese Funktion.")}</p>
              : (
                <ul className="z36-lehren">
                  {r.treffen.slice(0, 3).map((l) => (
                    <li key={l.id} data-anker="zwilling.lehre" data-id={l.id}>
                      <span className="z36-pille" data-ton="info">{tt(BEREICH_WORT[l.bereich] || l.bereich)}</span>
                      <span>{lektionKurz(l.text, 120)}</span>
                    </li>
                  ))}
                </ul>
              )}
      {r.stand === "gelesen" && r.treffen.length > 3 ? <p className="z36-fuss">{tt("Weitere Lektionen")}: {r.treffen.length - 3}</p> : null}
      {r.stand === "gelesen" && r.unklar ? <p className="z36-fuss">{tt("Vielleicht einschlägig")}: {r.unklar}</p> : null}
    </section>
  );
}

/** N4 · 13.12.2026 — 203 suite : les leçons pour le classement du brouillon de la semaine (même dépôt que la carte,
 *  `lehrenRepository.liste`). `an` faux : aucune lecture, `undefined` rendu (rien ne pèse). Pas encore lu : `undefined` ;
 *  magasin muet : `null`. Seulement useState/useEffect : l'hôte (PlanungsPanel) se rend aussi sans fournisseur de requêtes. */
export function useLehrenFuerRang(an) {
  const [daten, setDaten] = useState(undefined);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    Promise.resolve().then(() => lehrenRepository.liste()).then((d) => { if (lebt) setDaten(d === undefined ? null : d); }, () => { if (lebt) setDaten(null); });
    return () => { lebt = false; };
  }, [an]);
  return an ? daten : undefined;
}
function MitLesen({ baustelle, kunde, funktion, wochen, ort }) {
  const q = useQuery({ queryKey: [...LEHREN_QK, "lage"], queryFn: () => lehrenRepository.liste(), staleTime: 30000 });
  const daten = q.isError ? null : q.data;
  const k = txt(kunde) || kundeAusWochen(wochen, baustelle) || "";
  const sig = JSON.stringify([baustelle, k, funktion]);
  const r = useMemo(() => lehrenNebenan(daten, { baustelle, kunde: k, funktion }), [daten, sig]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <LehrenKarte r={r} ort={ort} />;
}

/**
 * @param {{ baustelle?: string, kunde?: string, funktion?: string|string[], wochen?: object|object[], ort?: string,
 *           an?: boolean, lehren?: Array|null }} p
 * `an` et `lehren` : bancs et scènes ; sinon la clé et la lecture du magasin.
 */
export default function LehrenNebenan({ baustelle = "", kunde = "", funktion = "", wochen = null, ort = "", an = undefined, lehren = undefined } = {}) {
  const ein = an === undefined ? r36An() : !!an;
  if (!ein) return null;
  // Ni chantier, ni client, ni fonction (une Aufnahme porte sur une personne) : aucune situation, aucune carte.
  if (!txt(baustelle) && !txt(kunde) && !(Array.isArray(funktion) ? funktion.some((f) => txt(f)) : txt(funktion))) return null;
  if (lehren !== undefined) {
    const k = txt(kunde) || kundeAusWochen(wochen, baustelle) || "";
    return <LehrenKarte r={lehrenNebenan(lehren, { baustelle, kunde: k, funktion })} ort={ort} />;
  }
  return <MitLesen baustelle={baustelle} kunde={kunde} funktion={funktion} wochen={wochen} ort={ort} />;
}
