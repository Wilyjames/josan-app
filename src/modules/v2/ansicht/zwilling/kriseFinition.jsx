// ============================================================
//  V2 · Lot P-B « finitions crise » (fenêtre P, 18.12.2026) — les morceaux d'écran de la clé AUS concept:v2_krise_finition_1218,
//  montés par des lignes EXISTANTES complétées de V2Krise.jsx, Krise1640.jsx, KriseChronik.jsx (fichiers V2 / TERRAIN : aucune
//  ligne ajoutée). Logique : ./kriseFinition.js.
//   · <KostenZelle>      la case « Kosten » de la carte « Drei Pläne » : l'exemple marqué, ou « Betrag nicht freigegeben » ;
//   · <FinitionMarke>    la marque de la chronologie (« Beispielpreis (Testdaten) » ou « Beträge sehen nur … ») ;
//   · <Krise1640OhneGeld> l'écran de 16:40 pour un profil hors Geld : ce qui est acquis, ouvert, le repli, les commandes —
//                         sans un montant — puis la chronologie et la Belastungsprobe (elles-mêmes sans montant).
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { OPTIONEN } from "../kriseWelt.js";
import { bild1640 } from "../krise/uebung.js";
import { V2K_CSS, V2K_ZEIT_CSS } from "../krise/stil.js";
import { KriseChronik } from "../krise/KriseChronik.jsx";
import { KriseBelastung } from "../krise/KriseBelastung.jsx";
import { kostenZelle, geldErlaubt, bild1640Finition, GELD_HINWEIS } from "./kriseFinition.js";

const NAME = Object.fromEntries(OPTIONEN.map((o) => [o.id, o.text]));
const name = (id) => NAME[id] || id;

export function KostenZelle({ planId, geld = undefined }) {
  const z = useMemo(() => kostenZelle(planId, { geld: geld === undefined ? geldErlaubt() : geld }), [planId, geld]);
  if (!z.frei) return <span className="v2e-ng" data-kosten-zelle="zu">{tt(z.text)}</span>;
  return <span data-kosten-zelle="beispiel"><b>{z.text}</b> · {tt(z.marke)}</span>;
}

export function FinitionMarke({ c }) {
  if (!c || !c.marke) return null;
  return <> · <span data-finition-marke="">{tt(c.marke)}</span></>;
}

const BEFEHLE_OHNE_GELD = ["Kosten prüfen", "Freigabe anfragen", "P2 neu prüfen", "Rückzug vorbereiten"];

export function Krise1640OhneGeld() {
  const d = useMemo(() => bild1640Finition(bild1640({})), []);
  if (!d) return null;
  const b = d.bild;
  return (
    <section className="v2e" aria-label={tt("Entscheidung um 16:40")} data-anker="v2.krise.1640" data-ohne-geld="">
      <V2Stil /><style>{V2K_CSS + V2K_ZEIT_CSS}</style>
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt(`Szenarien · auf einer Kopie · ${d.zeit}`)}</p>
        <h2 data-titel="">{tt(b.titel)}</h2>
        <p className="v2e-kopie" role="note">{tt("Simulation · keine Änderungen am Einsatzplan")}</p>
        <p className="v2e-leise" data-geld-hinweis="">{tt(GELD_HINWEIS)}</p>
      </div>
      <div className="v2e-karte" data-anker="v2.krise.1640.plan">
        <h3>{tt("P1 neu")}</h3>
        <div className="v2e-vgl-zeile"><span>{tt("Std. möglich, wenn bestätigt")}</span><b>{tt(`${Math.round(d.p1.stunden / 60)} Std.`)}</b></div>
        <div className="v2e-vgl-zeile"><span>{tt("Mehrkosten")}</span><span className="v2e-ng">{tt("Betrag nicht freigegeben")}</span></div>
        {b.mandat && b.mandat.neueFreigabeNoetig ? <p className="v2e-leise"><b>{tt("Die Freigabe reicht nicht mehr: vor jedem weiteren Schritt neu freigeben.")}</b></p> : null}
      </div>
      <div className="v2k-drei">
        <div className="v2e-karte" data-spalte="erreicht"><h3>{tt("Schon erreicht")}</h3><ul>{b.bereitsErhalten.map((id) => <li key={id}>{tt(name(id))}</li>)}</ul></div>
        <div className="v2e-karte" data-spalte="offen"><h3>{tt("Offen")}</h3><ul>{b.zuTun.map((id) => <li key={id}>{tt(name(id))}</li>)}{b.mandat && b.mandat.neueFreigabeNoetig ? <li>{tt("neue Freigabe")}</li> : null}</ul></div>
        <div className="v2e-karte" data-spalte="rueckzug"><h3>{tt("Rückzug jetzt")}</h3><p>{tt("A und B halten, C absagen; der Mietwagen ist schon gebucht: Storno beim Vermieter prüfen.")}</p></div>
      </div>
      <div className="v2e-karte" data-anker="v2.krise.1640.befehle">
        <h3>{tt("Befehle")}</h3>
        <p className="v2e-leise">{tt(`Die Geschäftsführung entscheidet: ${BEFEHLE_OHNE_GELD.join(" · ")}.`)}</p>
      </div>
      <KriseChronik start={6} />
      <KriseBelastung />
    </section>
  );
}
