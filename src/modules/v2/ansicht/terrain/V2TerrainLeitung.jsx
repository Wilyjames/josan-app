// ============================================================
//  V2-TERRAIN · V2TerrainLeitung.jsx — LES VERDICTS DU JOUR EN CARTES, AU TÉLÉPHONE (Leitung en déplacement : Einsatzleitung,
//  Teamleiter, Geschäftsführung). Concept 10.5 (une main, connexion lente, texte + icône), 10.7 (sources non lues).
//  Mêmes verdicts et même id que la Lage (useV2Verdikte : la copie, ou les verdicts réels sous concept:v2_echte_daten_1217).
//  Gestes EXISTANTS seulement : « Schichten prüfen » (ouvre « Unbestätigt », comme le haut de la Lage ; seulement si l'hôte
//  sait naviguer) et « In der Lage » / « Im Wochenplan » (déplie le même verdict dans la liste V2 de l'hôte, si allumée). Rien n'est écrit ni envoyé.
//  Visible au téléphone seulement (CSS, < 48rem). Clé concept:v2_ecran_terrain_1217 AUS : `v2TerrainLeitungDazu` rend l'élément tel quel.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke, KopieBand, VerdiktChip } from "../Teile.jsx"; import { ArbeitsstandMarke } from "../ArbeitsstandMarke.jsx"; import { ohneArt, fehltZiel, satzKlar } from "../lage/fehltWort1224.js";   /* C2-AUDIT-RESTE : concept 5.5 (concept:v2_audit_04_05_1219 ; AUS : rien) */
import { referenzVerdikte } from "../tranche172.js";
import { useVerdikteRuhig } from "../../anschluss/verdikteRuhig1223.js";   // C2-VITESSE : `useV2Verdikte` (EchtAnsicht.jsx) sur l'état dont le calcul est prêt (perf:app_tempo_1223 AUS : le même appel)
import { heuteIso } from "../../anschluss/QuellenBand.jsx"; import { repliAn } from "../../repli/schalter.js";   /* I164 §5.5 : fix:v2_constats_repli_1219 + echte_daten AN, rien lu → « nicht gelesen » (AUS : à l'octet) */
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { terrainAn } from "./schalter.js";
import { v2LageAn, v2WochenplanAn } from "../schalter.js";
import { heuteKarten, zaehlungText } from "./leitungModell.js"; import { useKennungNamen } from "./kennungNamen.js";   /* A25 (fix:v2_leitung_kennung_1219 ; AUS : null, rien chargé) */
import { useOnline } from "./netz.js"; import { useLadephase } from "../../../../lib/ladephase.js";
import { kennungText, kennungTitel } from "../ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */ import { V2T_CSS } from "./stil.js"; import { stempelDazu } from "../../quellen/montage.jsx";   /* QUELLEN : tampon « Stand hh:mm · Quelle » (concept:v2_quellen_1218 ; AUS : rien) */

const ORTE = {
  lage: { wort: "In der Lage", sel: (id) => `[data-anker="v2.lage.kopf"] [data-verdikt="${id}"]`, an: v2LageAn },
  plan: { wort: "Im Wochenplan", sel: (id) => `[data-anker="v2.wochenplan.band"] [data-verdikt-id="${id}"]`, an: v2WochenplanAn },
};

/** « In der Lage » / « Im Wochenplan » : déplie la liste V2 de l'hôte et y amène le MÊME verdict. Faux si absent. */
export function zumVerdikt(id, ort = "lage", doc = typeof document !== "undefined" ? document : null) {
  try {
    const o = ORTE[ort]; if (!o) return false;
    const block = doc && doc.querySelector(o.sel(String(id).replace(/"/g, "")));
    if (!block) return false;
    const det = block.closest("details"); if (det) det.open = true;
    if (block.scrollIntoView) block.scrollIntoView({ behavior: "smooth", block: "center" });
    return true;
  } catch { return false; }
}

/** La vue (pure, testable). */
export function TerrainLeitungKarten({ karten, kopie = false, online = true, onGehZu = null, ort = null, nichtGelesen = false, laedt = false }) {
  if (!karten) return null;
  const sprung = ort && ORTE[ort] ? ORTE[ort] : null;
  const n = zaehlungText(karten.zaehlung);
  return (
    <section className="v2e v2t v2t-nurtel" aria-label={tt("Heute auf den Baustellen")} data-anker="v2.terrain.leitung">
      <V2Stil /><style>{V2T_CSS}</style>
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <div className="v2t-kopf"><h3>{tt("Heute auf den Baustellen")}</h3>{n ? <span className="v2t-stand">{tt(n)}</span> : null}</div>
        {!online ? <p className="v2t-netz" role="status" data-v2t-offline="">{tt("Offline · letzter Stand, Verdikte nicht neu berechnet")}</p> : null}
        {kopie ? <KopieBand /> : null}{nichtGelesen ? <p className="v2e-chip" role="status" data-v2-arbeitsstand="nicht_gelesen" data-gelesen="nein">{tt("Wochenplan")}: {tt(laedt ? "wird geladen …" : "nicht gelesen")}</p> : <ArbeitsstandMarke stand={kopie ? "kopie" : "real"} wort={kopie ? "" : "Aus dem echten Plan"} />}
        {nichtGelesen ? laedt ? null : <p className="v2e-leise" data-v2t-nicht-gelesen="">{tt("Wochenplan nicht gelesen: keine Aussage über die Einsätze von heute.")}</p> : karten.leer ? <p className="v2e-leise" data-v2t-leer="">{tt(karten.vorbei ? "Alle Einsätze von heute sind zu Ende." : "Heute ist kein Einsatz mit Pflichtteam geplant.")}</p> : (
          <div className="v2t-karten">
            {karten.karten.map((k) => (
              <article key={k.id} className="v2t-vk" data-zustand={k.zustand} data-verdikt-karte={k.id}>
                <div className="v2t-vk-kopf"><VerdiktChip v={k} /><span className="v2e-id" title={kennungTitel(k.id)}>{kennungText(k.kurz)}</span></div>
                <h4>{tt("Baustelle")} {k.baustelle}</h4>
                {k.zeit || k.team ? <p className="v2e-leise">{[k.zeit, k.team && tt(k.team)].filter(Boolean).join(" · ")}</p> : null}
                <p className="v2t-satz">{tt(satzKlar(k.satz))}{k.weitere ? <span className="v2e-leise"> · {k.weitere} {tt(k.weitere === 1 ? "weiterer Grund" : "weitere Gründe")}</span> : null}</p>
                {k.fehlend.length || k.nichtGelesen.length ? (
                  <div className="v2e-quellen">
                    {k.fehlend.map((f) => <span key={f} className="v2e-chip" data-gelesen="nein">{tt("fehlt")}: {ohneArt(f)}</span>)}
                    {k.nichtGelesen.map((q) => <span key={q} className="v2e-chip" data-gelesen="nein">{tt(q)}: {tt("nicht gelesen")}</span>)}
                  </div>
                ) : null}
                {stempelDazu({ Wochenplan: k.nichtGelesen.includes("Wochenplan") ? "nicht gelesen" : "gelesen", ...Object.fromEntries(k.nichtGelesen.map((q) => [q, "nicht gelesen"])) }, { kopie })}
                <div className="v2t-gesten">
                  {k.zustand !== "bereit" && onGehZu ? <button type="button" className="v2e-knopf" data-haupt="" data-geste="v2-schichten-pruefen" onClick={() => onGehZu({ view: (fehltZiel(k.fehlend) || { view: "unbest" }).view, anker: null })}>{tt((fehltZiel(k.fehlend) || { wort: "Schichten prüfen" }).wort)}</button> : null}
                  {sprung ? <button type="button" className="v2e-knopf" data-geste="v2t-zum-verdikt" onClick={() => zumVerdikt(k.id, ort)}>{tt(sprung.wort)}</button> : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/** La minute de maintenant (même échelle que les segments) : une Schicht qui finit quitte la liste sans autre lecture. */
function useMinute() {
  const [m, setM] = useState(() => Math.floor(Date.now() / 60000));
  useEffect(() => { const id = setInterval(() => setM(Math.floor(Date.now() / 60000)), 60000); return () => clearInterval(id); }, []);
  return m;
}

/** `ort` : l'hôte (« lage » ou « plan ») ; le saut n'est proposé que si la liste V2 de cet hôte est allumée. */
export function V2TerrainLeitung({ onGehZu = null, ort = null }) {
  const { verdikte, stand, wartet } = useVerdikteRuhig(referenzVerdikte);
  const echt = v2EchteDatenAn();
  const minute = useMinute(); const online = useOnline(); const kn = useKennungNamen();   // A25 : la Kennung d'une raison → le nom selon namenRegel (AUS : null)
  const karten = useMemo(() => heuteKarten(kn ? kn(verdikte) : verdikte, { heute: echt ? heuteIso() : null, jetzt: echt ? minute : null }), [verdikte, echt, kn, minute]);
  const da = ort && ORTE[ort] && ORTE[ort].an() ? ort : null;
  const laedt = useLadephase() || wartet;   // 23.12. : au démarrage, et pendant le calcul, « wird geladen »
  const ng = echt && !stand && repliAn();   // I164 §5.5 : rien déposé par le relais = rien lu, jamais « Real festgestellt »
  return <TerrainLeitungKarten karten={karten} kopie={!echt} online={online} onGehZu={onGehZu} ort={da} {...(ng ? { nichtGelesen: true, laedt } : {})} />;
}

/** Le relais des hôtes (Lage, Wochenplan : ligne existante complétée). Clé AUS : `el` lui-même. */
export function v2TerrainLeitungDazu(el, p = {}) {
  if (!terrainAn()) return el;
  return <><V2TerrainLeitung {...p} />{el}</>;
}
