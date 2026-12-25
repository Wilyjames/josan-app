// Z4 · 25.12.2026 — die Sätze von lnStand1225.js, unter dem Fall : Blatt der Zeile, Lage, Smart, offenes Dossier. Schalter zwilling:angekuendigt_1225 ; AUS oder andere Ursache : nichts gelesen, nichts gezeichnet.
// Alle Stellen einer Seite teilen sich eine Lesung ; neu gelesen wird, wenn sich etwas bewegt hat oder die Frist um ist. Sie schreibt nichts.
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { imLeerlauf } from "../../../lib/imLeerlauf.js";
import { zustandAbonnieren } from "../../zwillingZustand/zustand.js";
import { LN_GESTE, lnSaetze, lnStandAn } from "./lnStand1225.js";

const HALTBAR_MS = 5000, DANACH_MS = 1500;
let letzte = null;
async function frisch() {
  const [{ AUFTRAG_PORTEN }, { lnAnfrageRepository }, { gestopptAus }, { ABLAUF_DOMAENE }, F] = await Promise.all([import("../../../lib/vernetzung/ausfuehren.js"), import("../../ln/anfrageRepository.js"), import("./auftraege.js"), import("../../../lib/vernetzung/domaenen.gen.js"), import("../../../lib/leseFehler.js")]);
  const [auftraege, anfragen] = await Promise.all([Promise.resolve().then(() => AUFTRAG_PORTEN.lesen({ p_status: ["einspruch_frist"] })).then((l) => (Array.isArray(l) ? l : null), () => null), Promise.resolve().then(() => lnAnfrageRepository.list()).then((l) => (Array.isArray(l) && !F.leseFehlerFuer("state:lnanfragen") ? l : null), () => null)]);
  const mein = (auftraege || []).filter((a) => a && a.geste === LN_GESTE), stopp = mein.length ? await Promise.resolve().then(() => AUFTRAG_PORTEN.stopp()).then(gestopptAus, () => null) : null;
  return { auftraege, anfragen, angehalten: !!stopp && mein.some((a) => stopp.has(ABLAUF_DOMAENE[a.ablauf])) };
}
const PORTEN = { lesen: () => { if (!letzte || Date.now() - letzte.um > HALTBAR_MS) letzte = { um: Date.now(), r: frisch().catch(() => ({ auftraege: null, anfragen: null })) }; return letzte.r; }, abonnieren: zustandAbonnieren, jetzt: () => Date.now() };

export function LnStandBild({ saetze: s, klasse }) {
  return <>{[["angekuendigt", s.angekuendigt], ["angefordert", s.angefordert], ["ungelesen", s.ungelesen && `${tt("Nicht gelesen")}: ${tt(s.ungelesen)}.`]].map(([art, satz]) => satz ? <p key={art} className={klasse} data-ln-stand={art}>{tt(satz)}</p> : null)}</>;
}
function Live({ dinge, klasse, porten = PORTEN }) {
  const [stand, setStand] = useState(null);
  useEffect(() => {
    let da = true, t = null, ende = null; const lesen = async () => { const r = await porten.lesen(); if (!da) return; const jetzt = porten.jetzt(); setStand({ r, jetzt }); clearTimeout(ende); const e = lnSaetze(dinge, r, jetzt).ende; if (e) ende = setTimeout(lesen, Math.min(e - jetzt + HALTBAR_MS + 50, 2 ** 31 - 1)); };
    const halt = imLeerlauf(() => { if (da) lesen(); }), ab = porten.abonnieren(() => { clearTimeout(t); t = setTimeout(lesen, DANACH_MS); });
    return () => { da = false; clearTimeout(t); clearTimeout(ende); ab(); if (typeof halt === "function") halt(); };
  }, [porten, dinge]);
  const s = useMemo(() => stand && lnSaetze(dinge, stand.r, stand.jetzt), [stand, dinge]);
  return s ? <LnStandBild saetze={s} klasse={klasse} /> : null;
}
/** @param {{ ursache: string, dinge: object[] }|null} loesen  was der Fall trägt · @param {string} klasse  der Satz der Seite, in der er steht */
export default function LnStand({ loesen, klasse, porten }) {
  const an = !!loesen && loesen.ursache === "ln" && lnStandAn(), ids = an ? loesen.dinge.map((d) => d.id).join("\n") : "", dinge = useMemo(() => ids.split("\n").filter(Boolean).map((id) => ({ id })), [ids]);
  return an && dinge.length ? <Live dinge={dinge} klasse={klasse} {...(porten ? { porten } : {})} /> : null;
}
