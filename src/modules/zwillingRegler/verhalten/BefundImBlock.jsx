// A1 · 24.12.2026 — un Befund du Zwilling (ZwillingBefund.jsx) dans le bloc unique du bas (seite:ein_block_1224). AUS : `heute`, l'écran d'hier.
import { ImBlock, UnterKarte, Woher } from "../../gemeinsam/ImBlock.jsx";
import { luecken, unterDerKarte, useBlockAktiv, useBlockTeile } from "../../gemeinsam/einBlock.js";

/** Un accident ou une alarme de sécurité se lit là où il est, jamais dans une ligne fermée. */
const IMMER_HIER = new Set(["zwilling.sicherheit", "zwilling.unfall"]);
/** Ses lignes sont des cas de la liste commune : la clé d'une ligne est l'objet du fait (einBlock.js, istGedeckt). */
const ZEILEN_SIND = { "zwilling.material": (z) => (String(z.key).startsWith("r|") ? null : "bestand_niedrig") };
const decktVon = (anker, zeilen) => {
  const regel = ZEILEN_SIND[anker], d = {}; if (!regel) return undefined;
  for (const z of zeilen) { const r = z.key ? regel(z) : null; if (r) (d[r] = d[r] || { ids: [] }).ids.push(String(z.key)); }
  return d;
};
/** Posée au milieu d'un écran, elle dit pourtant la même chose que le bas de la page. */
const IM_SCHIRM = new Set(["zwilling.qm-risiko"]);

/** La même ligne, sans sa phrase de concept (elle est sous « Woher kommt das? ») ; sous la carte de la page qui dit la même chose, fermée. */
function ImTeil({ b, anker, wartet, Ansicht }) {
  const teile = useBlockTeile(), unter = unterDerKarte(anker, teile), sub = b.ruhig ? b.ruhigSub : b.sub, fehlt = luecken(sub);
  const inhalt = <><Ansicht b={{ ...b, sub: fehlt, ruhigSub: fehlt }} anker={anker} />{sub !== fehlt ? <Woher text={sub} /> : null}</>;
  return unter && wartet ? <UnterKarte>{inhalt}</UnterKarte> : inhalt;
}

export default function BefundImBlock({ b, anker, ueber, Ansicht, heute }) {
  const aktiv = useBlockAktiv(); if (!b || IMMER_HIER.has(anker)) return heute;
  const r = b.unten ? { ...b, ...b.unten, aktion: b.unten.aktion || b.aktion } : b;   // une seule version, la riche
  const warten = r.ruhig ? 0 : (r.zeilen || []).filter((z) => !["ok", "info"].includes(z.ton || "orange")).length;
  if (aktiv && r.ruhig && /^Verhindert: nur /.test(r.ruhigText || r.titel || "")) return null;   // pas de droit de lire : la phrase n'apprend rien à la personne
  const satz = r.ruhig ? r.ruhigText || r.titel : r.titel;
  const meta = satz ? { art: r.ruhig && !r.ruhigOffen ? "gut" : warten ? "befund" : "stand", titel: ueber, satz, zahl: warten, deckt: warten ? decktVon(anker, r.zeilen || []) : undefined } : null;
  return <ImBlock id={anker} meta={meta} ueberall={IM_SCHIRM.has(anker)} sonst={heute}><ImTeil b={{ ueber, ...r, kurz1215: null, frei: true }} anker={anker} wartet={!!meta && meta.art === "befund"} Ansicht={Ansicht} /></ImBlock>;
}
