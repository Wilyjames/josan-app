// A1 · 24.12.2026 — un Befund du Zwilling (ZwillingBefund.jsx) dans le bloc unique du bas (seite:ein_block_1224). AUS : `heute`, l'écran d'hier.
import { ImBlock, UnterKarte, Woher } from "../../gemeinsam/ImBlock.jsx";
import { luecken, unterDerKarte, useBlockTeile } from "../../gemeinsam/einBlock.js";

/** Un accident ou une alarme de sécurité se lit là où il est, jamais dans une ligne fermée. */
const IMMER_HIER = new Set(["zwilling.sicherheit", "zwilling.unfall"]);
/** Posée au milieu d'un écran, elle dit pourtant la même chose que le bas de la page. */
const IM_SCHIRM = new Set(["zwilling.qm-risiko"]);

/** La même ligne, sans sa phrase de concept (elle est sous « Woher kommt das? ») ; sous la carte de la page qui dit la même chose, fermée. */
function ImTeil({ b, anker, wartet, Ansicht }) {
  const teile = useBlockTeile(), unter = unterDerKarte(anker, teile), sub = b.ruhig ? b.ruhigSub : b.sub, fehlt = luecken(sub);
  const inhalt = <><Ansicht b={{ ...b, sub: fehlt, ruhigSub: fehlt }} anker={anker} />{sub !== fehlt ? <Woher text={sub} /> : null}</>;
  return unter && wartet ? <UnterKarte>{inhalt}</UnterKarte> : inhalt;
}

export default function BefundImBlock({ b, anker, ueber, Ansicht, heute }) {
  if (!b || IMMER_HIER.has(anker)) return heute;
  const r = b.unten ? { ...b, ...b.unten, aktion: b.unten.aktion || b.aktion } : b;   // une seule version, la riche
  const warten = r.ruhig ? 0 : (r.zeilen || []).filter((z) => !["ok", "info"].includes(z.ton || "orange")).length;
  const satz = r.ruhig ? r.ruhigText || r.titel : r.titel;
  const meta = satz ? { art: r.ruhig && !r.ruhigOffen ? "gut" : warten ? "befund" : "stand", titel: ueber, satz, zahl: warten } : null;
  return <ImBlock id={anker} meta={meta} ueberall={IM_SCHIRM.has(anker)} sonst={heute}><ImTeil b={{ ueber, ...r, kurz1215: null, frei: true }} anker={anker} wartet={!!meta && meta.art === "befund"} Ansicht={Ansicht} /></ImBlock>;
}
