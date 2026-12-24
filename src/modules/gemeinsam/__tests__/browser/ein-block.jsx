// Szene : das Ende einer Seite, mit und ohne seite:ein_block_1224. ERFUNDENE DATEN. ?an=1 &view= &josan=1
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { faltenOeffnenFuer } from "../../../../lib/hotfixEntlasten1215.js";
import EinBlock from "../../EinBlock.jsx"; import { ImBlock, InsBlock } from "../../ImBlock.jsx"; import { INFO_UNTEN } from "../../../../lib/infoUnten1223.jsx";
import DispoInsBlock from "../../../einsatzsteuerung/components/DispoInsBlock.jsx";
import GanzUnten from "../../GanzUnten.jsx";
import { EIN_BLOCK } from "../../einBlock.js";

const q = new URLSearchParams(location.search);
schalterLeserSetzen(() => (q.get("an") ? { [EIN_BLOCK]: "an", ...(q.get("info") ? { [INFO_UNTEN]: "an" } : {}) } : {}));
window.oeffnen = faltenOeffnenFuer; window.spaeter = 0;
const josan = { gelesen: true, anderswo: 3, saetze: q.get("josan") ? [{ id: "a:1", regel: "a", text: "Etwas fehlt", namen: [], schwere: "rot" }] : [] };
/** Wie in der App : « Später » schreibt den Aufschub, der Satz verlässt die Liste ; &stumm=1 : der Speicher nimmt nichts an. */
function Ende() {
  const [weg, setWeg] = useState([]);
  return <EinBlock view={q.get("view") || "ln"} josan={{ ...josan, saetze: josan.saetze.filter((s) => !weg.some((w) => w.id === s.id)) }} aufschuebe={q.get("stumm") ? null : weg} onLage={() => {}} onDossier={(s) => { window.dossier = s.id; }}
    onSpaeter={(s) => { window.spaeter += 1; if (!q.get("stumm")) setWeg((l) => [...l, { id: s.id, art: "vertagt", bis: "2099-12-25T05:00:00.000Z" }]); }} />;
}
createRoot(document.getElementById("root")).render(
  <div className="content">
    <ImBlock id="zwilling.x" meta={{ art: "gut", satz: "Alles da" }} sonst={<p data-testid="alt">alt</p>}><p>Alles da</p></ImBlock>
    <div data-mitte=""><ImBlock id="zwilling.y" meta={{ art: "befund", zahl: 1, satz: "Mitten im Schirm" }} sonst={<p data-testid="mitte">Mitten im Schirm</p>}><p>Mitten im Schirm</p></ImBlock></div>
    <InsBlock id="b" titel="Zweite" rang={2}><p data-testid="zweite">zweite</p></InsBlock><InsBlock id="a" titel="Erste" zahl={40} rang={1}><p data-testid="erste"><i data-anker="tief">erste</i></p></InsBlock>
    {q.get("warnt") ? <DispoInsBlock k="qualitaet" titel="Planungsqualität" zahl={9} telefon={q.get("tel") === "1"} innen={<p data-testid="warnt">5 × TÜV abgelaufen</p>} punkte={[{ ebene: "verboten", anzahl: 5, text: "TÜV abgelaufen" }, { ebene: "warnung", anzahl: 3, text: "Krank" }, { ebene: "datenlage", anzahl: 1, text: "Entfernung" }]}>{q.get("tel") === "1" ? <details data-testid="telefon-falte"><summary>Planungsqualität</summary></details> : <p data-testid="warnt">5 × TÜV abgelaufen</p>}</DispoInsBlock> : null}
    <GanzUnten anker="ln.lage-zuerst" satz="4 fehlen" zahl={2} zuerst="Testdorf fehlt"><button data-anker="ziel">Los</button></GanzUnten>
    <Ende />
  </div>);
