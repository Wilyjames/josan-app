// PLANSPIEL · PLAN 1222 · profile/StadtBlock.jsx — le contenu posé dans un panneau de la ville, selon son sujet (stadt.jsx le place).
import { Laden, Liste } from "../design/Bauteile.jsx";
import MeinZwilling from "./MeinZwilling.jsx";
import PlanB from "./PlanB.jsx";
import PlanBStil from "./PlanBStil.jsx";
import { FunktionZeile, Fuss, ModulDetail, ZeileFiche } from "./Teile.jsx";
import { moduleFuerAnsicht } from "./module.js";
import KopfBlatt from "./KopfBlatt.jsx";
import { useModell, useFunktionen } from "./ansicht.js";

const Rahmen = ({ titel, children }) => <section className="p22b" data-eingebettet="" aria-label={titel}><PlanBStil /><h3 className="p22b-titel">{titel}</h3>{children}</section>;

function Funktion({ k, id }) {
  const { s, m } = useModell(k), { laedt } = useFunktionen(k, s, m.heute), x = m.funktionen.funktionen.find((y) => y.id === id);
  if (!x) return null;
  return <Rahmen titel="Wer trägt sie heute">{laedt ? <Laden>Der Vertretungsplan wird gelesen …</Laden> : <><Liste name={x.label}><FunktionZeile x={x} gelesen={m.funktionen.gelesen} /></Liste>{m.funktionen.grund ? <Fuss>{m.funktionen.grund}</Fuss> : null}</>}</Rahmen>;
}
function Module({ k, id }) {
  const { m } = useModell(k), ids = new Set(moduleFuerAnsicht(id).map((x) => x.id).concat(id));
  const l = m.module.domaenen.flatMap((d) => d.module.map((x) => ({ ...x, dom: d }))).filter((x) => ids.has(x.id));
  return l.length ? <Rahmen titel="Was der Zwilling hier tut">{l.map((x) => <ModulDetail key={x.id} k={k} x={x} kurz={l.length === 1} />)}</Rahmen> : null;
}
function Katalog({ k, id }) {
  const { m } = useModell(k), z = m.zeile(id);
  return z ? <Rahmen titel="Die Zeile und ihre Wirkung"><ZeileFiche k={k} z={z} kurz /></Rahmen> : null;
}
export default function StadtBlock({ k, ziel }) {
  if (ziel.art === "kopf") return <KopfBlatt k={k} id={ziel.id} />;
  if (ziel.art === "fn") return <Funktion k={k} id={ziel.id} />;
  if (ziel.art === "mod") return <Module k={k} id={ziel.id} />;
  if (ziel.art === "kat") return <Katalog k={k} id={ziel.id} />;
  return <><MeinZwilling k={k} />{ziel.art === "platz" ? <PlanB k={k} /> : null}</>;
}
