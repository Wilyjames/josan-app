// ============================================================
//  V2 · ÉCRANS · nutzen/V2Nutzen.jsx (C2-ECRAN-NUTZEN, lot 27, 19.12.2026) — écran de la Geschäftsführung :
//   · « Nutzen für Josan » (concept 18.6) : les dix indicateurs (messen/nutzenVoll.js, c2-nutzen), chacun mesuré ou
//     « nicht gemessen » avec la donnée qui manque ; les cinq conditions de sortie (messen/ausgang.js, lues sur la recette) ;
//   · « Stufe 4 je Familie » (concept 14.5) : autonomie/niveau4.js (c2-niveau4) — la politique lue par famille, ce qui
//     reste « bei dir » (Projekte, eigene Regel, Lohn), et l'activité du jour seulement si elle est lue (sinon « nicht gelesen »).
//  Monté dans pilot/V2Pilot.jsx (écran Pilot de la GF, c2-pilot) par une enveloppe sur la ligne de signature.
//  Clé concept:v2_ecran_nutzen_1219 (AUS ou autre profil que chefin/master : `nutzenDazu(el)` rend `el` LUI-MÊME).
//  Les deux moteurs gardent leur propre clé (concept:v2_messen_1219, concept:v2_niveau4_1219) : moteur AUS → la carte le dit.
//  LECTURE seule : rien n'est écrit ni envoyé ; aucun montant de paie, aucun nom, aucun motif. Pas de liste déroulante.
//  Faits non fournis (aucun lecteur réel aujourd'hui) → « nicht gemessen » / « nicht gelesen », jamais 0.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../../i18n.js";
import { readFromKarte } from "../../../../lib/schalterKarte.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { ecranNutzenAn, darfNutzenSehen, nutzenBilanzAn } from "./schalter.js";
import { bilanzKontext } from "../../audit1820/bilanzKontext.js";
import { v2MessenAn, V2_MESSEN } from "../../messen/schalter.js";
import { nutzenVoll } from "../../messen/nutzenVoll.js";
import { ausgangPruefen } from "../../messen/ausgang.js";
import { niveau4Bild, NIVEAU4_SCHALTER } from "../../autonomie/niveau4.js";
import { messenEchtDazu } from "../../messen/echt/MessenEcht.jsx";

const NG = new Set(["nicht gemessen", "nicht gelesen", "nicht geprüft"]);
const wert = (v) => (typeof v === "number" ? <b>{v}</b> : <span className="v2e-ng">{tt(v == null ? "nicht gelesen" : String(v))}</span>);
const karteLesen = () => { try { return readFromKarte(); } catch { return {}; } };

function StandChip({ stand }) {
  return <span className="v2e-chip" data-stand={stand} {...(NG.has(stand) ? { "data-ng": "" } : {})}>{tt(stand)}</span>;
}

export function NutzenKarte({ messenAn, eingaben, geprueft }) {
  const m = useMemo(() => (messenAn ? nutzenVoll(eingaben || {}) : null), [messenAn, eingaben]);
  const a = useMemo(() => (messenAn ? ausgangPruefen(geprueft) : null), [messenAn, geprueft]);
  return (
    <div className="v2e-karte" data-v2n-nutzen="" data-motor={messenAn ? "an" : "aus"}>
      <h3>{tt("Nutzen für Josan")}</h3>
      {!m ? <p className="v2e-leise" data-v2n-aus="">{tt("Messung ausgeschaltet")} ({V2_MESSEN}): <span className="v2e-ng">{tt("nicht gemessen")}</span></p> : <>
        <p className="v2e-satz" data-v2n-zusammenfassung="">{tt(m.zusammenfassung)}</p>
        {m.indikatoren.map((i) => (
          <div key={i.key} className="v2e-vgl-zeile" data-indikator={i.key} data-stand={i.stand}>
            <span><b>{tt(i.titel)}</b><br /><small className="v2e-leise">{tt(i.rechnung || "")}</small>{i.fehlt && i.fehlt.length ? <><br /><small className="v2e-leise">{tt("Fehlt")}: {i.fehlt.map((f) => tt(f)).join(" · ")}</small></> : null}</span>
            <span className="v2e-stapel" style={{ gap: ".25rem" }}><StandChip stand={i.stand} />{i.stand === "nicht gemessen" ? null : <small>{tt(i.text)}</small>}{i.signal ? <small data-v2n-signal="">{tt("Signal: Abhängigkeiten und Daten prüfen")}</small> : null}</span>
          </div>
        ))}
        <h4 data-v2n-ausgang="" style={{ margin: "0rem", fontSize: "var(--fs-md)", fontWeight: 700, color: "var(--tinte)" }}>{tt("Ausgangsbedingungen")} · {tt(a.text)}</h4>
        <ul className="v2e-stapel" style={{ gap: ".25rem", listStyle: "none", padding: "0rem", fontSize: "var(--fs-sm)" }}>
          {a.bedingungen.map((b) => <li key={b.key} data-bedingung={b.key} data-stand={b.stand}><StandChip stand={b.stand} /> {tt(b.text)}</li>)}
        </ul>
      </>}
    </div>
  );
}

/** 18.6b (I99) : les trois évolutions du bilan, toujours séparées ; non fournies → « nicht gemessen ». `bilanz` = { referenz, aktuell }. */
export function BilanzKarte({ bilanz }) {
  const b = useMemo(() => bilanzKontext(bilanz || {}), [bilanz]);
  return (
    <div className="v2e-karte" data-v2n-bilanz="">
      <h3>{tt("Veränderungen im Zeitraum")}</h3>
      {b.zeilen.map((z) => (
        <div key={z.key} className="v2e-vgl-zeile" data-bilanz={z.key} data-stand={z.stand}>
          <span><b>{tt(z.titel)}</b></span>
          <span className="v2e-stapel" style={{ gap: ".25rem" }}><StandChip stand={z.stand} />{z.stand === "nicht gemessen" ? <small className="v2e-leise">{tt(z.text)}</small> : <small>{tt(z.text)}</small>}</span>
        </div>
      ))}
      <p className="v2e-leise" data-v2n-bilanz-hinweis="">{tt(b.hinweis)}</p>
    </div>
  );
}

export function Niveau4Karte({ karte, katalog, heute }) {
  const b = useMemo(() => niveau4Bild(karte, katalog, heute), [karte, katalog, heute]);
  return (
    <div className="v2e-karte" data-v2n-niveau4="" data-motor={b.aktiv ? "an" : "aus"} data-gelesen={b.aktiv && b.gelesen ? "ja" : "nein"}>
      <h3>{tt("Stufe 4 je Familie")}</h3>
      {!b.aktiv ? <p className="v2e-leise" data-v2n-aus="">{tt("Auswertung ausgeschaltet")} ({NIVEAU4_SCHALTER}): <span className="v2e-ng">{tt("nicht gelesen")}</span></p> : <>
        <p className="v2e-satz" data-v2n-niveau4-text="">{tt(b.text)}</p>
        {b.gelesen ? <p data-v2n-bleiben="">{tt("Bleiben bei dir")}: <b>{b.bleiben.summe}</b> · {tt("Projekte")} {b.bleiben.projekte} · {tt("eigene Regel")} {b.bleiben.eigene} · {tt("Lohn")} {b.bleiben.lohn}</p> : null}
        {b.familien.map((f) => (
          <div key={f.bereich} className="v2e-vgl-zeile" data-familie={f.bereich}>
            <span><b>{tt(f.name)}</b><br /><small className="v2e-leise">{tt(f.lesart)}</small></span>
            <span>{tt("laut Einstellung")} {wert(f.laut_einstellung)} · {tt("heute")} {wert(f.heute)}</span>
          </div>
        ))}
        {(b.hinweise || []).length ? <ul data-v2n-hinweise="">{b.hinweise.map((x) => <li key={x}>{tt(x)}</li>)}</ul> : null}
        {(b.saetze || []).map((s) => <p key={s} className="v2e-leise">{tt(s)}</p>)}
      </>}
    </div>
  );
}

/** Le contenu. `eingaben` : faits du §18.6 déjà lus ; `katalog` / `heute` : catalogue et traces lus (null = non lus). */
export function NutzenAnsicht({ eingaben = {}, geprueft = undefined, katalog = null, heute = null, karte = undefined } = {}) {
  const k = karte === undefined ? karteLesen() : karte;
  const messenAn = karte === undefined ? v2MessenAn() : !!k && k[V2_MESSEN] === "an";
  return (
    <section className="v2e" aria-label={tt("Nutzen und Stufe 4 für die Geschäftsführung")} data-anker="v2.nutzen" data-v2-nutzen="">
      <V2Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Nutzen · nur Geschäftsführung")}</p>
        <h2>{tt("Was bringt die V2 – und was läuft auf Stufe 4?")}</h2>
        <p className="v2e-leise">{tt("Nur Lesen. Was nicht gelesen ist, steht als „nicht gemessen“ oder „nicht gelesen“ da, nie als 0. Lohn und Projekte bleiben manuell.")}</p>
      </div>
      <NutzenKarte messenAn={messenAn} eingaben={eingaben} geprueft={geprueft} />
      {nutzenBilanzAn(karte === undefined ? undefined : k) ? <BilanzKarte bilanz={eingaben && eingaben.bilanz} /> : null}
      <Niveau4Karte karte={k} katalog={katalog} heute={heute} />
    </section>
  );
}

/** L'écran seul : clé AUS ou autre profil → null. */
export function V2Nutzen({ ich = undefined, ...p } = {}) {
  if (!ecranNutzenAn() || !darfNutzenSehen(ich)) return null;
  return <NutzenAnsicht {...p} />;
}

/** Le relais de l'hôte : clé AUS ou autre profil → `el` LUI-MÊME (même objet) ; AN + chefin/master → l'écran dessous. */
export function nutzenDazu(el, ich = undefined) {
  if (!ecranNutzenAn() || !darfNutzenSehen(ich)) return el;
  return <>{el}{messenEchtDazu(<NutzenAnsicht />)}</>;   /* K-MESSEN-ECHT : concept:v2_messen_echt_1219 (AUS : le même élément) */
}
