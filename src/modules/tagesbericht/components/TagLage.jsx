// A2-TERRAIN (23.12) — INFO-STANDARD : la phrase et ce qui reste à faire, en tête de « Mein Tagesbericht ». Affichage seul (règles : tagLage.js).
import { tt } from "../../../i18n.js";
import GanzUnten from "../../gemeinsam/GanzUnten.jsx"; import { faelleZahl } from "../../../lib/entscheidungZeilen.js";   // Chef, 23.12, 23:05 : tout en bas de la page, fermée
import { InfoListe } from "../../gemeinsam/info/InfoZeile.jsx"; import { erster } from "../../gemeinsam/info/info.js";
import { tagLage } from "../tagLage.js";

function zumSchritt(id) {
  const e = [...document.querySelectorAll(".tb-ablauf [data-aufgabe]")].find((x) => x.dataset.aufgabe === id);
  if (!e) return;
  e.scrollIntoView({ block: "center" });
  const k = e.querySelector("button"); if (k) k.focus({ preventScroll: true });
}

export default function TagLage({ bericht, heute, gelesen, schritte = null, onTag }) {
  const lage = tagLage({ bericht, heute, gelesen, schritte });
  if (!lage) return null;
  return (
    <GanzUnten anker="tagesbericht.lage-zuerst" satz={lage.satz} zahl={lage.punkte.length} faelle={faelleZahl(lage.punkte)} zuerst={erster(lage.punkte)}>
      <p data-testid="tag-lage-satz"><b>{tt(lage.satz)}</b></p>
      {lage.punkte.length ? <InfoListe punkte={lage.punkte} oeffnen={(z) => (z.tag ? onTag(z.tag) : zumSchritt(z.schritt))} /> : null}
    </GanzUnten>
  );
}
