// ============================================================
//  V2-MZ · Lot C · Warum.jsx — le geste « Warum? » sous chaque verdict V2 (concept 5.2) et le lien du cas (10.1).
//  Clé concept:v2_warum_1218 : `warumDazu(v)` rend null quand la clé est AUS (le bloc de verdict d'hier, à l'octet).
//  Monté par ansicht/Teile.jsx VerdiktBlock (ligne existante complétée) : Lage, Wochenplan, Dossier, Mein Zwilling.
//  Lecture seule : rien n'est écrit ni envoyé ; « Link kopieren » met l'adresse du cas dans le presse-papiers local.
//  C2 : arrivé par l'adresse `?v2fall=` (warum/adresse.js), le cas visé s'ouvre de lui-même, « aktuell » ou « veraltet »
//  avec le résumé des changements ; au retour, le paramètre est retiré et le focus revient au geste du cas.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../../i18n.js";
import { warumAn } from "./schalter.js";
import { warumBaum, fallLink, fallOeffnen, ZUSTAND_TEXT } from "./modell.js";
import { stadtFallAn, inDieStadt } from "../../../planspiel1215/host/plan1222/ville-modi/fallZiel.js";   // planspiel:ville_modi_netz_1223 : ce cas dans la ville (AUS : rien)
import { fallAusAdresse, fallUrl, fallAdresseVergessen } from "./adresse.js";
import { kennungText, kennungTitel } from "../ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */ import { merken, zurueckholen, anwenden, offenVerlassen, wiederOffen, stelleHier, verlassenVergessen } from "./ruecksprung.js";

export const WARUM_CSS = `
.v2w-wurzel{display:contents}
.v2w{display:flex;flex-direction:column;gap:.5rem;padding:.75rem .875rem;border:1px solid color-mix(in oklab,var(--akzent) 40%,var(--linie-weich));border-radius:.875rem;background:color-mix(in oklab,var(--akzent) 6%,var(--flaeche))}
.v2w-kopf{display:flex;flex-wrap:wrap;gap:.25rem .5rem;align-items:center;font-size:var(--fs-sm)}
.v2w-kopf b{color:var(--tinte)}
.v2w-ast{margin:0;padding:0 0 0 .875rem;list-style:none;display:flex;flex-direction:column;gap:.25rem;border-left:1px solid color-mix(in oklab,var(--akzent) 50%,var(--linie-weich))}
.v2w-knoten{display:flex;flex-wrap:wrap;align-items:center;gap:.375rem .5rem;width:100%;min-height:2.75rem;padding:.375rem .625rem;border:1px solid var(--linie-weich);border-radius:.75rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);text-align:left;cursor:pointer}
.v2w-knoten:focus-visible,.v2w-knopf:focus-visible,.v2w-knopf[data-warum-start]:focus{outline:.125rem solid var(--fokus,var(--akzent-tx));outline-offset:.125rem}
.v2w-knoten[aria-expanded=true]{border-color:var(--akzent)}
.v2w-zu{display:inline-flex;align-items:center;gap:.25rem;padding:.0625rem .5rem;border:1px solid;border-radius:62.5rem;font-size:var(--fs-xs);font-weight:700;white-space:nowrap}
.v2w-zu svg{width:.875rem;height:.875rem;flex:none}
.v2w-zu[data-zustand=geprueft]{color:var(--st-ok);background:var(--st-ok-fl)}
.v2w-zu[data-zustand=offen]{color:var(--st-gefahr);background:var(--st-gefahr-fl)}
.v2w-zu[data-zustand=unbekannt]{color:var(--st-warn);background:var(--st-warn-fl)}
.v2w-detail{display:flex;flex-direction:column;gap:.25rem;margin:.25rem 0 .375rem;padding:.5rem .75rem;border-radius:.625rem;background:var(--grund);font-size:var(--fs-sm)}
.v2w-detail ul{margin:0;padding-left:1.125rem}
.v2w-folge{display:flex;flex-wrap:wrap;gap:.25rem;align-items:center;font-size:var(--fs-xs);color:var(--tx-muted)}
.v2w-folge span{padding:.0625rem .5rem;border:1px dashed var(--linie);border-radius:62.5rem}
.v2w-knopf{display:inline-flex;align-items:center;gap:.375rem;min-height:2.25rem;padding:0 .875rem;border:1px solid var(--linie);border-radius:62.5rem;background:var(--flaeche);color:var(--tinte);font:inherit;font-size:var(--fs-sm);font-weight:650;cursor:pointer}
.v2w-knopf[data-haupt]{border-color:var(--akzent-tx);color:var(--akzent-tx)}
.v2w-ankunft{display:flex;flex-direction:column;gap:.125rem;padding:.5rem .75rem;border-radius:.625rem;border:1px solid color-mix(in oklab,var(--akzent) 50%,var(--linie-weich));background:color-mix(in oklab,var(--akzent) 10%,var(--flaeche));font-size:var(--fs-sm)}
.v2w-ankunft[data-status=veraltet]{border-color:var(--st-warn);background:var(--st-warn-fl)}
.v2w-ankunft ul{margin:0;padding-left:1.125rem}
.v2w-link{font-size:var(--fs-xs);color:var(--tx-muted);overflow-wrap:anywhere}
`;

const IKON = {
  geprueft: <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />,
  offen: <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />,
  unbekannt: <><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M6.6 6.4a1.5 1.5 0 1 1 2 1.4c-.4.2-.6.5-.6.9v.4M8 11.2v.1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></>,
};
const Zustand = ({ z }) => <span className="v2w-zu" data-zustand={z}><svg viewBox="0 0 16 16" aria-hidden="true">{IKON[z]}</svg>{tt(ZUSTAND_TEXT[z] || z)}</span>;

/** Le geste et l'arbre. `start` : l'ancre du geste (le point de départ, qui reprend le focus au retour). */
export function Warum({ v }) {
  const [ankunft] = useState(() => { const l = fallAusAdresse(); return l && v && l.id === v.id ? fallOeffnen(l, [v]) : null; }); const [wieder] = useState(() => !ankunft && !!v && wiederOffen(v.id));   // C2 : arrivé par un lien ; Lot C·F : revenu par Retour à l'adresse où ce cas était ouvert
  const [offen, setOffen] = useState(() => !!ankunft || wieder);
  const ref = useRef(null); const stelle = useRef(""); const offenRef = useRef(false); useEffect(() => { offenRef.current = offen; if (offen) stelle.current = stelleHier(); }, [offen]); useEffect(() => () => { if (offenRef.current) offenVerlassen(v && v.id, stelle.current); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ankunft && ref.current && ref.current.scrollIntoView) { merken({ anker: `warum:${v.id}`, auswahl: v.id }); ref.current.scrollIntoView({ block: "start" }); } }, []); useEffect(() => { if (wieder && ref.current) { if (ref.current.scrollIntoView) ref.current.scrollIntoView({ block: "start" }); const z = ref.current.querySelector('[data-geste="v2-warum-zurueck"]'); if (z && z.focus) z.focus({ preventScroll: true }); } }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const [wahl, setWahl] = useState(null);
  const [kopiert, setKopiert] = useState(false);
  const baum = offen ? warumBaum(v) : null;
  const anker = `warum:${v && v.id}`;
  const auf = () => { merken({ anker, auswahl: v && v.id }); setOffen(true); };
  const zu = () => { setOffen(false); setWahl(null); if (ankunft) fallAdresseVergessen(); verlassenVergessen(); const p = zurueckholen(); if (p && typeof window !== "undefined") requestAnimationFrame(() => anwenden(p)); };
  const link = fallLink(v);
  const kopieren = async () => { try { await navigator.clipboard.writeText(fallUrl(v) || link); setKopiert(true); } catch { setKopiert(false); } };
  return (
    <div className="v2w-wurzel" data-anker="v2.warum">
      <style>{WARUM_CSS}</style>
      {!offen ? (
        <button type="button" className="v2w-knopf" data-haupt="" data-geste="v2-warum" data-warum-start={anker} aria-expanded="false" onClick={auf}>{tt("Warum?")}</button>
      ) : (
        <section className="v2w" aria-label={tt("Warum?")} data-warum={v.id} ref={ref}>
          {ankunft ? (
            <div className="v2w-ankunft" role="status" data-status={ankunft.status} data-fall-ankunft="">
              <b>{tt(ankunft.status === "aktuell" ? "Über einen Link geöffnet · aktuell" : "Der Link zeigt eine ältere Fassung · hier die aktuelle")}</b>
              {ankunft.aenderungen.length ? <ul>{ankunft.aenderungen.map((x) => <li key={x}>{tt(x)}</li>)}</ul> : null}
            </div>
          ) : null}
          <div className="v2w-kopf">
            <b>{tt("Baustelle")} {baum.kopf.baustelle}</b>{baum.kopf.team ? <span>· {tt(baum.kopf.team)}</span> : null}
            {baum.kopf.schicht ? <span>── {tt("Schicht")} {baum.kopf.schicht}</span> : null}
            <span className="v2e-id" title={kennungTitel(v.id)}>{kennungText(baum.kurz)}</span>
          </div>
          <p className="v2e-leise" data-warum-summe="">{tt(baum.zusammen)}</p>
          <ul className="v2w-ast" aria-label={tt("Bedingungen")}>
            {baum.bedingungen.map((b) => (
              <li key={b.key} data-bedingung={b.key} data-zustand={b.zustand}>
                <button type="button" className="v2w-knoten" aria-expanded={wahl === b.key} onClick={() => setWahl(wahl === b.key ? null : b.key)}>
                  <Zustand z={b.zustand} /><b>{tt(b.titel)}</b><span className="v2e-leise">{tt(b.text)}</span>
                </button>
                {wahl === b.key ? (
                  <div className="v2w-detail" data-detail={b.key}>
                    <p>{tt("Quellen")}: {b.quellen.map((q) => `${tt(q.name)} (${tt(q.gelesen ? "gelesen" : "nicht gelesen")})`).join(" · ")}</p>
                    <p>{tt("Davon hängt ab")}: {tt(b.abhaengig)}</p>
                    {b.gruende.length ? <ul>{b.gruende.map((g) => <li key={g}>{tt(g)}</li>)}</ul> : null}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
          <div className="v2w-folge" aria-label={tt("Danach")}>
            {baum.folge.map((f) => <span key={f.titel} title={tt(f.zustand)}>{tt(f.titel)} · {tt(f.zustand)}</span>)}
          </div>
          {baum.uebrig.length ? <ul className="v2e-leise">{baum.uebrig.map((g) => <li key={g}>{tt(g)}</li>)}</ul> : null}
          <p className="v2w-link" data-fall-link={link}>{tt("Link zu diesem Fall")}: {tt("Baustelle")} {baum.kopf.baustelle}{baum.kopf.schicht ? ` · ${baum.kopf.schicht}` : ""}</p>
          <div className="v2e-reihe">
            <button type="button" className="v2w-knopf" data-geste="v2-warum-link" onClick={kopieren}>{tt(kopiert ? "Link kopiert" : "Link kopieren")}</button>
            {link && stadtFallAn() ? <button type="button" className="v2w-knopf" data-geste="v2-warum-stadt" onClick={() => inDieStadt(link)}>{tt("In der Stadt zeigen")}</button> : null}
            <button type="button" className="v2w-knopf" data-haupt="" data-geste="v2-warum-zurueck" onClick={zu}>{tt("Zurück zum Verdikt")}</button>
          </div>
        </section>
      )}
    </div>
  );
}

/** Un lien vers un cas qu'aucun verdict de cet écran ne porte : une phrase, aucun libellé du cas (droits, version). */
export function FallHinweis({ verdikte = [] }) {
  const l = fallAusAdresse();
  if (!l) return null;
  if ((Array.isArray(verdikte) ? verdikte : []).some((x) => x && x.id === l.id)) return null;
  return <p className="v2e-leise" role="status" data-fall-unsichtbar="">{tt("Der verlinkte Fall ist hier nicht sichtbar.")}</p>;
}

/** Le relais du bloc de verdict : clé AUS → null (aucun nœud) ; AN → le geste « Warum? ». */
export function warumDazu(v) {
  if (!v || !v.id || !warumAn()) return null;
  return <Warum v={v} />;
}
