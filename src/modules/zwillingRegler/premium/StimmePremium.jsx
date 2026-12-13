// ============================================================
//  Z1 · D1 (13.12.2026) — LA VOIX DU ZWILLING DANS LE TIROIR DU JOSAN-KNOPF, EN PREMIUM (clé zwilling:premium_ueberall_1213 ;
//  AUS : ZwillingStimme / StimmeGesamt d'hier). Même stand (bande déposée ou file entière), même geste « Zuerst ».
//  Hier : une phrase en gras (« 4 Punkte warten auf dich »), les étapes de la chaîne en petit, le bouton seul. Ici : en-tête
//  de section, UN chiffre fort, les heures en jeu et le non-mesuré en statuts, la part du profil en barre, l'action
//  principale avec son « pourquoi » en frise. Un monde non lu ne s'affiche jamais comme 0.
// ============================================================
import { tt } from "../../../i18n.js";
import { Zp, ZpKarte, ZpKopf, ZpStatus, ZpErst, ZpAktion, ZpBalken, ZpLeer } from "./Teile.jsx"; import { STD } from "./zahlen.js";

const std = (x) => String(x).replace(".", ",");

/** `s` : bandStand ou stimmeGesamt ; `gesamt` : la file entière (sinon la bande de l'écran). */
export default function StimmePremium({ s, gesamt = false, kette = [], onBeste = null, anteil = null, glied = "", anker }) {
  const ruhig = !s.anzahl && !s.ungemessen;
  return (
    <Zp anker={anker} aria-label={tt(gesamt ? "Zwilling · deine ganze Liste" : "Zwilling auf diesem Schirm")}>
      <ZpKarte held ton={s.schwere === "rot" ? "gefahr" : ruhig ? "ok" : undefined}>
        <ZpKopf marke={tt(gesamt ? "Zwilling · deine ganze Liste" : `Zwilling · ${s.modul}`)} klein
          titel={tt(gesamt ? "Auf allen Schirmen, nach Wirkung" : "Auf diesem Schirm")}
          satz={gesamt ? (glied ? tt(glied) : "") : tt(s.satz)}
          zahl={{ wert: String(s.anzahl), label: tt(s.anzahl === 1 ? (gesamt ? "Punkt wartet auf dich" : "Punkt wartet hier") : (gesamt ? "Punkte warten auf dich" : "Punkte warten hier")), ton: !s.anzahl ? "ok" : s.schwere === "rot" ? "gefahr" : "warn" }} />
        {s.stunden != null || s.ungemessen ? (
          <div className="zp-chips">
            {s.stunden != null ? <ZpStatus stand={s.stunden ? "warn" : "ok"}>{std(s.stunden)} {STD} {tt("im Spiel")}</ZpStatus> : null}
            {s.ungemessen ? <ZpStatus stand="ungemessen">{s.ungemessen} {tt("nicht gemessen")}</ZpStatus> : null}
          </div>
        ) : null}
        {anteil != null ? <><p className="zp-fuss">{tt("Dein Anteil an der Gesamtschleife")}: <b>{anteil} %</b></p><ZpBalken anteil={anteil} label={tt("Dein Anteil")} /></> : null}
        {s.beste ? (
          <ZpErst titel={tt(s.beste.text)} grund={kette.length ? `${tt("Warum")}: ${kette.map((k) => tt(k.text)).join(" · ")}` : ""}
            knopf={onBeste ? <ZpAktion data-geste="beste-aktion" onClick={onBeste}>{tt("Öffnen")}</ZpAktion> : null} anker="josan-tiroir-zwilling.zuerst" />
        ) : ruhig ? <ZpLeer titel={tt(gesamt ? "Bei dir ist alles im grünen Bereich." : "Hier ist alles im grünen Bereich.")} /> : null}
      </ZpKarte>
    </Zp>
  );
}
