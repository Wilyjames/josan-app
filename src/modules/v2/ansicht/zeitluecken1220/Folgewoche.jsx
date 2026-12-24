// ============================================================
//  V2 · ANSICHT · zeitluecken1220/Folgewoche.jsx (compte 3, 20.12.2026) — la carte « Folgewoche » (concept §13.6 l. 984) :
//  l'état de lecture de la semaine suivante, la dernière lecture complète datée, son usage, la relecture proposée, et le sort d'une
//  variante dépendante (hypothèse tant que la Folgewoche n'est pas lue). Rien n'est écrit, aucun bouton qui agit.
//  Données : folgewoche.js (l'état déposé par le relais, lecture seule). Aucun id, aucun nom, aucun montant.
// ============================================================
import { useEffect, useState, useSyncExternalStore } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { appStand, appStandZeiten } from "../../anschluss/appStand.js"; import { appStandLesend } from "../../anschluss/wocheSelbst1221.js";
import { maxAlterFuer } from "../../anschluss/maxAlter.js";
import { zusatzZuletzt } from "../../anschluss/zusatz.js";
import { useLeser } from "../../anschluss/leserHook.js";
import { tagVon } from "../../kern/zeit.js";
import { folgewocheModell, lesungMerken } from "./folgewoche.js";

const minuteJetzt = () => Math.floor(Date.now() / 60000);

export function FolgewocheAnsicht({ m }) {
  if (!m) return null;
  const titel = "Folgewoche · Lesung und Variante";
  return (
    <section className="v2e" aria-label={tt(titel)} data-v2-folgewoche="" data-stand={m.stand || "nicht-gelesen"}>
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt(titel)} · {tt("nur lesen")}</p>
        <p className="v2e-satz" data-v2-folgewoche-text="">{tt(m.text)}</p>
        {m.gueltigkeit ? <p className="v2e-leise" data-v2-folgewoche-gueltig="">{tt(m.gueltigkeit)}</p> : null}
        {m.relesen ? <p className="v2e-leise" data-v2-folgewoche-relesen="">{tt(m.relesen)}</p> : null}
        <p className="v2e-leise" data-v2-folgewoche-variante="" data-variante={m.variante}>{tt(m.variantenText)}</p>
      </div>
    </section>
  );
}

export function FolgewocheHost() {
  const stand = useSyncExternalStore(appStandLesend, appStand, appStand);
  const L = useLeser();
  const [jetzt, setJetzt] = useState(minuteJetzt);
  useEffect(() => { const t = setInterval(() => setJetzt(minuteJetzt()), 60000); return () => clearInterval(t); }, []);
  const heute = tagVon(jetzt);
  const m = folgewocheModell({ stand, L, zeiten: appStandZeiten(), jetzt, heute, maxAlter: maxAlterFuer(), versuch: zusatzZuletzt() });
  // la mémoire de session : seulement quand la Folgewoche est vraiment déposée (effet, jamais pendant le rendu)
  useEffect(() => { if (m && m.stand === "gelesen" && m.von && m.letzte) lesungMerken(m.von, m.letzte.zeitpunkt, m.letzte.umfang); });
  return <FolgewocheAnsicht m={m} />;
}
