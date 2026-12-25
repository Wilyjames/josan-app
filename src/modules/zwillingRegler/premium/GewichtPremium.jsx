// Z1 · D1 (13.12.2026) — « Dein Gewicht in der Gesamtschleife » (accueil Lage) en premium (clé zwilling:premium_ueberall_1213 ;
// AUS : GewichtKarte d'hier). Même calcul (profilGewicht). Hier : trois tuiles qui répétaient le chiffre du Regelkreis
// (« ≈ 48 h » ×3). Ici : UN chiffre fort (la part), la barre, et une phrase qui dit de quoi elle est la part.
// Monde non déposé : « noch nicht gelesen », jamais 0.
import { leerSatz, nurOhneRecht, oderLuecke, LUECKE_TEXT } from "../../../lib/planUngelesen.js"; import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js"; import { useLadephase } from "../../../lib/ladephase.js";   // 23.12. : au démarrage « wird geladen »
import { Zp, ZpKarte, ZpKopf, ZpBalken, ZpLeer, ZpFuss } from "./Teile.jsx";
import { zpStunden } from "./zahl.js"; import { STD } from "./zahlen.js";

const last = (l) => (l.stunden != null ? `${l.geschaetzt ? "≈ " : ""}${zpStunden(l.stunden)} ${STD}` : `${l.faelle} ${tt(l.faelle === 1 ? "Fall" : "Fälle")}`);

export default function GewichtPremium({ drole = "", g = null }) {
  const phase = useLadephase();
  const x = g || { gelesen: false, glied: "" }, laedt = phase || x.laedt === true;   // liest noch : kein « nicht gelesen »
  const anteil = x.gelesen ? (x.anteil ?? x.anteilFaelle ?? null) : null;
  const nichts = x.gelesen && !x.gesamt.faelle;
  return (
    <Zp anker="zwilling.accueil.gewicht">
      <ZpKarte labelledby="zp-gw-titel">
        <ZpKopf marke={`${tt("Mein Zwilling")} · ${tt(DROLE_LABEL[drole] || drole)}`} titel={tt("Dein Gewicht in der Gesamtschleife")} id="zp-gw-titel" klein
          satz={!x.gelesen ? "" : nichts ? tt(nurOhneRecht() ? "Dort, wo dein Profil lesen darf, ist gerade nichts blockiert." : leerSatz("In der Kette der Stunde ist gerade nichts blockiert."))
            : `${tt("In deiner Liste")}: ${x.mein.faelle} ${tt("von")} ${x.gesamt.faelle} ${tt(x.gesamt.faelle === 1 ? "offenem Fall, den dein Profil lesen darf" : "offenen Fällen, die dein Profil lesen darf")}${x.gesamt.stunden != null ? ` · ${x.mein.stunden != null ? last(x.mein) : `0 ${STD}`} ${tt("von")} ${last(x.gesamt)}` : ""}.`}
          zahl={x.gelesen ? (nichts ? { wert: "0", einheit: "%", label: tt(!nurOhneRecht() && oderLuecke("nichts blockiert") === LUECKE_TEXT ? "nicht gelesen" : "nichts blockiert"), ton: "ok", anker: "zwilling.accueil.anteil" }
            : { wert: anteil, einheit: "%", label: tt(x.anteil != null ? "der blockierten Stunden" : "der offenen Fälle"), ton: "akzent", anker: "zwilling.accueil.anteil" }) : null} />
        {!x.gelesen ? <ZpLeer neutral titel={tt(laedt ? "Die Gesamtschleife wird geladen …" : "Die Gesamtschleife ist noch nicht gelesen.")} text={tt("Sobald die Liste da ist, steht hier dein Anteil.")} /> : (
          <>
            {anteil != null && !nichts ? <ZpBalken anteil={anteil} label={tt("Dein Anteil")} /> : null}
            {x.mein.geschaetzt || x.gesamt.geschaetzt ? <ZpFuss>{tt("„≈“ geschätzt: eine Schicht zählt als 8 Std., solange keine gemessenen Stunden vorliegen. Jeder Punkt zählt einmal.")}</ZpFuss> : null}
          </>
        )}
      </ZpKarte>
    </Zp>
  );
}
