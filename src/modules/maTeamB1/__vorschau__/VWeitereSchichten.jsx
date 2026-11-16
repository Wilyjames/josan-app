// Aperçu (FIX-TEAM 09.11, parité Heute a) : deux autres Schichten de la Mappe, la première ouverte.
import WeitereSchichtenKarte from "../../ma-design/WeitereSchichten.jsx";

const LISTE = [
  { einsatz: { id: "e2", baustelle: "BS-021 Hafenblock", uhrzeit: "22:00–06:00", treffpunkt: "Tor 3, Hafenstraße", funktion: "Sakra", zweitfunktion: "", kunde: "DB Netz", anr: "A-48812" },
    kopf: { gelesen: true, punkte: [{ id: "p1", regel: "R1", schwere: "rot", ic: "⚠", text: "Betra fehlt noch" }, { id: "p2", regel: "R2", ic: "📄", text: "Einweisung nicht bestätigt" }], stumm: [] } },
  { einsatz: { id: "e3", baustelle: "BS-009 Nordkreuz", uhrzeit: "06:00–14:00", treffpunkt: "", funktion: "SiPo", kunde: "", anr: "" }, kopf: { gelesen: false } },
];

export default function V() {
  return <div className="mx-page" ref={(el) => { const d = el && el.querySelector("details"); if (d) d.open = true; }}><WeitereSchichtenKarte liste={LISTE} /></div>;
}
