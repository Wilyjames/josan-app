// A1 · 24.12.2026 — « Plan gegen Ist » dans le bloc unique du bas (seite:ein_block_1224 ; AUS : à sa place, tel quel). Sous la carte « Was jetzt zählt », qui compte les mêmes Schichten,
// il est fermé ; ouvert s'il a un geste à offrir (« gesammelt feststellen »). PlanIstAbgleich.jsx ne change pas : sa phrase d'explication passe sous « Woher kommt das? » (ganzUnten.css).
import { ImBlock, UnterKarte, Woher } from "../../gemeinsam/ImBlock.jsx";
import { unterDerKarte, useBlockAktiv, useBlockTeile } from "../../gemeinsam/einBlock.js";
import { durchfuehrungAbgleich } from "./planIstAbgleich.js";
import { modulVerhaltenAn } from "./schalter.js";

const ID = "zwilling.durchfuehrung-abgleich";
const WIE = "Präsenz, Ist-Zeit (± 15 Min.), Bestätigung und genehmigte Abwesenheit verglichen. Ohne Präsenz oder Ist-Zeit wird nichts vorgeschlagen.";

export default function AbgleichImBlock({ zeilen = [], machbar = [], ist = null, anwesen = null, week = null, children }) {
  const aktiv = useBlockAktiv(), unter = unterDerKarte(ID, useBlockTeile());
  const a = aktiv && week && modulVerhaltenAn() ? durchfuehrungAbgleich({ zeilen, machbar, ist, anwesen }) : null;
  if (!a || !(a.stimmt.length + a.widerspruch.length + a.ohneBeleg.length)) return children;
  const w = a.widerspruch.length, satz = w ? `${w} ${w === 1 ? "Widerspruch" : "Widersprüche"} zwischen Plan und Ist` : "Keine Widersprüche zwischen Plan und Ist";
  const drin = <>{children}<Woher text={WIE} /></>;
  return <ImBlock ueberall id={ID} meta={{ art: w ? "befund" : a.stimmt.length ? "stand" : "gut", titel: "Plan gegen Ist", satz, zahl: w }} sonst={children}>{unter && w ? <UnterKarte offen={a.stimmt.length > 0}>{drin}</UnterKarte> : drin}</ImBlock>;
}
