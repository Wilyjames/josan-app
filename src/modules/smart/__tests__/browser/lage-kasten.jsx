// Szene : der Rest der Lage mit einem langen, einem kurzen und einem offenen Block (LageKasten1226.jsx). ERFUNDENE DATEN.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { faltenOeffnenFuer } from "../../../../lib/hotfixEntlasten1215.js";
import LageKasten from "../../components/LageKasten1226.jsx";

window.faltenOeffnen = faltenOeffnenFuer;
const Zeilen = ({ n, wort }) => <ul style={{ margin: 0, padding: 0 }}>{Array.from({ length: n }, (_, i) => <li key={i} data-anker={i === n - 1 ? `${wort}.letzte` : undefined} style={{ height: 40 }}><button type="button">{wort} {i + 1}</button></li>)}</ul>;
function Szene() {
  const [n, setN] = useState(20), [da, setDa] = useState(true); window.setN = setN; window.setDa = setDa;
  return <div className="shell"><div className="content"><div className="zn lgn"><LageKasten><section className="lage start-seite sx" data-anker="lage.rest" style={{ display: "flex", flexDirection: "column" }}>
    {da ? <section data-anker="lage.lang" style={{ display: "flex", flexDirection: "column" }}><h3>Lang</h3><Zeilen n={n} wort="lang" /></section> : null}
    <section data-anker="lage.kurz"><h3>Kurz</h3><Zeilen n={3} wort="kurz" /></section>
    <section data-anker="lage.text"><h3>Text</h3><p style={{ height: 500 }}>Nur ein Satz.</p></section>
    <section data-anker="start.aufgaben"><h3>Deine Aufgaben</h3><Zeilen n={20} wort="aufgabe" /></section>
  </section></LageKasten></div></div></div>;
}
createRoot(document.getElementById("root")).render(<Szene />);
