// A1 · 24.12.2026 — la bande du module dans le bloc unique du bas (seite:ein_block_1224, gemeinsam/EinBlock.jsx) : ses cas sous « Was wartet », le fait du jour, « Was wäre wenn? ».
// Plus de tuile, plus de phrase de concept : le nombre est sur la ligne du bloc.
import { createPortal } from "react-dom";
import { tt } from "../../../i18n.js";
import { nichtAllesGeladen } from "../../../lib/planUngelesen.js";
import { simAbsichtSetzen } from "../q6/simAbsicht.js";
import { istGedeckt, nachSchwere, useBlockTeil, useBlockTeile, useJosanGesten } from "../../gemeinsam/einBlock.js";
import { UnterKarte } from "../../gemeinsam/ImBlock.jsx";
import { BandFaelle } from "./BandFaelle.jsx";
import { ZpGehandelt } from "./bandPremiumReste.jsx";
import { Zp, ZpAktion } from "./Teile.jsx";

/** Le seul portail du fichier : une pièce dans sa place du bloc. `was` est une fonction : rien n'est calculé tant que la place n'existe pas (une bande sans simulateur n'a pas de « Was wäre wenn? »). */
const hin = (ziel, was) => (ziel ? createPortal(was(), ziel) : null);
const FARBE = { gefahr: "var(--st-gefahr)", warn: "var(--st-warn)" };

export default function BandImBlock({ s, view, drole, welt, go, prognose = null, wasWaere = null, handeln = null, reste = null, faden = null }) {
  const teile = useBlockTeile(), gesten = useJosanGesten(), lohn = s.schutz === "lohn";
  const kurz = s.faelle.map((e) => ({ id: e.id, regel: e.regel, n: lohn ? 1 : e.anzahl || 1, faelle: e.anzahl || 1, schwere: e.nichtGemessen ? "info" : e.schwere, text: e.text, sid: e.sid || undefined }));
  const weg = new Set(kurz.filter((k) => istGedeckt(teile, k)).map((k) => k.id)), faelle = nachSchwere(s.faelle.filter((e) => !weg.has(e.id))), gleiche = s.faelle.filter((e) => weg.has(e.id)), warnt = !!prognose && !!FARBE[prognose.ton];
  const laedt = !s.anzahl && (s.laedt || nichtAllesGeladen()) ? (s.ladeFehler || nichtAllesGeladen() ? "fehler" : "laedt") : "";
  const wartet = useBlockTeil("zwilling.modul-band", { art: "faelle", faelle: kurz, laedt, sichtbar: faelle.length > 0 });
  const dieselben = useBlockTeil("zwilling.modul-band.gedeckt", gleiche.length ? { art: "gedeckt", zahl: gleiche.length } : null);
  const warnung = useBlockTeil("zwilling.modul-band.ausblick", warnt ? { art: "ausblick", satz: prognose.text } : null);
  const gut = useBlockTeil("zwilling.modul-band.gut", (prognose && !warnt) || handeln ? { art: "gut", satz: prognose && !warnt ? prognose.text : "" } : null);
  const wenn = useBlockTeil("zwilling.modul-band.wenn", wasWaere || s.simulator ? { art: "wenn" } : null);
  const satz = prognose ? <p className="zp-satz" data-prognose={prognose.art} data-ton={prognose.ton} style={{ color: FARBE[prognose.ton] || "var(--tx-body)" }}>{tt(prognose.text)}</p> : null;
  const zeilen = (l) => <BandFaelle s={s} faelle={l} view={view} drole={drole} welt={welt} go={go} reste={reste} faden={faden} gesten={gesten.von} mitObjekt />;
  return <>
    {hin(wartet, () => faelle.length ? <Zp><section data-anker="zwilling.modul-band" data-view={view} aria-label={tt("Digitaler Zwilling")}>
      {zeilen(faelle)}</section></Zp> : null)}
    {hin(dieselben, () => <UnterKarte><Zp><section data-anker="zwilling.modul-band.gedeckt">{zeilen(gleiche)}</section></Zp></UnterKarte>)}
    {hin(warnung, () => <Zp>{satz}</Zp>)}
    {hin(gut, () => <Zp>{handeln ? <ZpGehandelt h={handeln} /> : null}{warnt ? null : satz}</Zp>)}
    {hin(wenn, () => <Zp>{wasWaere ? <><div><ZpAktion art="leise" aria-expanded={wasWaere.offen} data-geste="was-waere-inline" onClick={wasWaere.umschalten}>{tt("Was wäre wenn?")}</ZpAktion></div>{wasWaere.panel}</>
      : <div><ZpAktion art="leise" data-geste="was-waere-wenn" onClick={() => { simAbsichtSetzen(s.simulator); if (typeof go === "function") go(s.simulator.view); }}>{tt(s.simulator.text)}</ZpAktion></div>}</Zp>)}
  </>;
}
