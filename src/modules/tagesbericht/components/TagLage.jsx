// A2-TERRAIN (23.12) — INFO-STANDARD : la phrase et ce qui reste à faire, en tête de « Mein Tagesbericht ». Affichage seul (règles : tagLage.js).
import { tt } from "../../../i18n.js";
import { InfoListe } from "../../gemeinsam/info/InfoZeile.jsx";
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
    <div data-anker="tagesbericht.lage-zuerst">
      <p data-testid="tag-lage-satz"><b>{tt(lage.satz)}</b></p>
      {lage.punkte.length ? <InfoListe punkte={lage.punkte} oeffnen={(z) => (z.tag ? onTag(z.tag) : zumSchritt(z.schritt))} /> : null}
    </div>
  );
}
