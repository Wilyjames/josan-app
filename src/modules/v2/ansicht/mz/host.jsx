// ============================================================
//  V2-MZ · host.jsx — le relais de « Mein digitaler Zwilling » (MeinZwilling.jsx reste à l'octet : fichier épinglé).
//  Même voie que conceptReste/EinZustand.jsx `mitGemeinsamerListe` : tagesbericht/index.js enveloppe l'écran
//  (ligne existante complétée). Clé concept:v2_ecran_mz_1217 AUS, ou écran posé dans la Lage (`eingebettet`) :
//  exactement l'élément d'hier (même type, mêmes props), rien n'est lu. AN : le bloc V2 du bureau en tête.
//  La suppléance du jour vient de la MÊME lecture que l'écran (`lesen` de l'hôte, ou `start` des bancs) : lecture seule.
// ============================================================
import { useEffect, useState } from "react";
import { v2MzAn } from "./schalter.js";
import { V2MeinZwilling } from "./V2MeinZwilling.jsx"; import { v2Audit104An } from "../../audit104/schalter.js"; import { mitEntscheidungen } from "../../a53/rueckgabeLesen.js";   // audit 10.4 E-8 · A53-3 : les décisions du retour (AUS : la réponse elle-même)

function MitDaten({ ich = null, start = null, lesen = null, gemeinsamQuelle = null }) {
  const [daten, setDaten] = useState(start); const [runde, setRunde] = useState(0);
  useEffect(() => {
    if ((start && runde === 0) || typeof lesen !== "function") return undefined;
    let lebt = true;
    Promise.resolve().then(lesen).then((r) => mitEntscheidungen(r)).then((r) => { if (lebt) setDaten(r || { fehler: "nicht gelesen" }); }, () => { if (lebt) setDaten({ fehler: "nicht gelesen" }); });
    return () => { lebt = false; };
  }, [start, lesen, runde]);
  return <V2MeinZwilling ich={ich} daten={daten} gemeinsamQuelle={gemeinsamQuelle} erneut={v2Audit104An() && typeof lesen === "function" ? () => setRunde((n) => n + 1) : null} />;   // audit 10.4 E-8 : relire la source (AUS : rien)
}

/** Enveloppe l'écran. `lesenStd` : la lecture de l'écran (sa porte serveur, filtrée par profil).
 *  `gemeinsamQuelle` : { liste(), abonnieren, version } — la liste commune (file unique), pour la ligne §10.2 (LOT 2). */
export function mitV2Mz(Schirm, lesenStd = null, gemeinsamQuelle = null) {
  function MeinZwillingV2(props) {
    if (!v2MzAn() || (props && props.eingebettet)) return <Schirm {...props} />;
    const p = props || {};
    return <><MitDaten ich={p.ich || null} start={p.start || null} lesen={p.lesen || lesenStd} gemeinsamQuelle={gemeinsamQuelle} /><Schirm {...props} /></>;
  }
  return MeinZwillingV2;
}
