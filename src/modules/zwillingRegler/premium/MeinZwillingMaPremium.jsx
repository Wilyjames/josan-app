// Z1 · D1 (13.12.2026) — la carte « Mein digitaler Zwilling » du Mitarbeiter sans fonction, en premium
// (clé zwilling:premium_ueberall_1213 ; AUS : MeinZwillingMaKarte d'hier). Même vérité, aucune lecture, aucun geste.
import { tt } from "../../../i18n.js";
import { Zp, ZpKarte, ZpKopf, ZpStatus } from "./Teile.jsx";

export default function MeinZwillingMaPremium({ titel, satz, unter }) {
  return (
    <Zp anker="mein-zwilling-ma" data-leer="ja">
      <ZpKarte anker="mein-zwilling-ma.leer">
        <ZpKopf marke={tt(titel)} titel={tt(unter)} satz={tt(satz)} klein />
        <div><ZpStatus stand="info">{tt("Deine Schichten, Aufgaben und Anträge siehst du oben in „Heute“.")}</ZpStatus></div>
      </ZpKarte>
    </Zp>
  );
}
