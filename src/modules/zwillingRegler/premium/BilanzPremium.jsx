// ============================================================
//  Z1 · D1 (13.12.2026) — « WAS HAT JOSAN VERHINDERT? » (Bilanz der Woche) EN PREMIUM (clé zwilling:premium_ueberall_1213 ;
//  AUS : BilanzSchirm d'hier). Même bilan (bilanzDerWoche), rien de recalculé. Hier : cinq blocs de même poids, le
//  compte dans une pastille, « Nichts in diesem Zeitraum. » répété pour chaque liste vide. Ici : cinq tuiles chiffrées
//  (une liste non lue = « nicht gemessen », jamais 0), les listes qui ont des entrées en lignes avec leur suite en
//  statut, les listes vides repliées en UNE ligne.
// ============================================================
import { tt } from "../../../i18n.js";
import { anzeigeTag } from "../../../lib/dates.js";
import { BILANZ_STAND } from "../../../lib/smart/bilanz.js";
import { BILANZ_LISTEN, DANACH_WORT, GRUND_WORT, QUELLE_WORT } from "../../smart/bilanzWorte.js";
import { Zp, ZpKarte, ZpKopf, ZpZahlen, ZpZahl, ZpAbschnitt, ZpListe, ZpZeile, ZpStatus, ZpLeer, ZpFuss } from "./Teile.jsx";

const TON = { angenommen: "ok", verschwunden: "ungemessen", vertagt: "info", abgelehnt: "warn", geschlossen: "akzent" };
const DANACH = { wieder_da: "gefahr", geloest: "ok", noch_vertagt: "info", trotzdem_da: "gefahr", verschaerft: "gefahr", unklar: "ungemessen" };
const datum = (z) => anzeigeTag(String(z || ""));

export default function BilanzPremium({ bilanz }) {
  if (!bilanz || bilanz.stand === BILANZ_STAND.NICHT_GELESEN) {
    return <Zp anker="bilanz"><ZpKarte><ZpKopf marke={tt("Zwilling · Bilanz der Woche")} titel={tt("Was hat Josan verhindert?")} klein zahl={{ wert: null }} /><ZpLeer ungemessen titel={tt("nicht gemessen")} text={tt("Die Momentaufnahme dieser Woche ist nicht gelesen.")} anker="bilanz-ungelesen" /></ZpKarte></Zp>;
  }
  const listen = BILANZ_LISTEN.map((l) => ({ ...l, x: bilanz[l.id] || { gelesen: false, liste: [] } }));
  const leer = listen.filter((l) => l.x.gelesen && !l.x.liste.length);
  return (
    <Zp anker="bilanz">
      <ZpKarte held>
        <ZpKopf marke={tt("Zwilling · Bilanz der Woche")} titel={tt("Was hat Josan verhindert?")} klein
          satz={bilanz.zeitraum ? `${datum(bilanz.zeitraum.von)} – ${datum(bilanz.zeitraum.bis)}` : ""}
          />
        <ZpZahlen label={tt("Die fünf Listen")}>
          {listen.map((l) => <ZpZahl key={l.id} label={tt(l.titel)} wert={l.x.gelesen ? String(l.x.liste.length) : null} ton={l.x.liste.length ? TON[l.id] : "ok"} anker="bilanz-zahl" />)}
        </ZpZahlen>
        {!bilanz.vollstaendig ? <div><ZpStatus stand="ungemessen">{tt("Nicht jede Quelle wurde gelesen: die betroffene Liste sagt es.")}</ZpStatus></div> : null}
        <div className="zp-raster" data-drei="">   {/* 2560/1920 : les listes côte à côte */}
        {listen.filter((l) => l.x.gelesen && l.x.liste.length).map((l) => (
          <ZpAbschnitt key={l.id} titel={tt(l.titel)} zahl={l.x.liste.length} anker="bilanz-liste">
            <ZpFuss>{tt(l.hinweis)}</ZpFuss>
            <ZpListe>
              {l.x.liste.map((e, i) => (
                <ZpZeile key={e.id + i} data-anker="bilanz-eintrag" data-id={e.id} vorne={<ZpStatus stand={TON[l.id] === "akzent" ? "info" : TON[l.id]} />}
                  titel={e.text ? tt(e.text) : (e.regel || e.id)}
                  meta={[l.id === "verschwunden" ? tt(GRUND_WORT[e.grund] || e.grund || "") : e.grund ? `« ${e.grund} »` : "", e.wer, datum(e.zeit), QUELLE_WORT[e.quelle] ? tt(QUELLE_WORT[e.quelle]) : ""].filter(Boolean).join(" · ")}
                  rechts={e.danach ? <ZpStatus stand={DANACH[e.danach] || "info"}>{tt(DANACH_WORT[e.danach] || e.danach)}</ZpStatus> : null} />
              ))}
            </ZpListe>
          </ZpAbschnitt>
        ))}
        </div>
        {listen.filter((l) => !l.x.gelesen).map((l) => <ZpLeer key={l.id} ungemessen titel={`${tt(l.titel)}: ${tt("nicht gemessen")}`} anker="bilanz-stumm" />)}
        {leer.length ? <ZpFuss><ZpStatus stand="ok">{leer.length}</ZpStatus> {leer.map((l) => tt(l.titel)).join(" · ")}: {tt("nichts in diesem Zeitraum.")}</ZpFuss> : null}
      </ZpKarte>
    </Zp>
  );
}
