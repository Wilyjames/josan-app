// ============================================================
//  V2 · LAGE · FuenfFragen.jsx (C3 ordre n°70, L1) — le bloc « Fünf Fragen » en tête de la Lage complète (concept 1.1).
//  Clé concept:v2_fuenf_fragen_1220 : AUS → null (rien rendu, rien calculé, l'écran à l'octet). Classes existantes seulement
//  (v2e-karte, v2l-dl), aucun CSS neuf. Fiche : docs/schalter/concept-v2-fuenf-fragen-1220.md.
// ============================================================
import { tt } from "../../../../i18n.js";
import { useEffect, useState } from "react";
import { fuenfFragenAn, lageFuenfFragen, erstesHindernis } from "./fuenfFragen1220.js";
import { appStand } from "../../anschluss/appStand.js";
import { auftragArtLesen } from "../../anschluss/auftragLesen1222.js";
import { auftragArtAn, artZeile } from "./auftragArt1222.js";   /* C2 22.12 : planspiel:konzept_auftrag_daten_1222 (AUS : rien) */

/** @param o { kopf, liste, glieder, gelesen, entscheidung: (v) => volet } */
export function fuenfFragenDazu({ kopf, liste, glieder, gelesen, entscheidung }) {
  if (!fuenfFragenAn()) return null;
  const v = gelesen ? erstesHindernis(liste) : null;
  // C2 22.12 (planspiel:konzept_auftrag_daten_1222) : AN → la réponse 1 lit l'Art des Auftrags (composant ci-dessous) ; AUS → hier.
  if (auftragArtAn()) return <FuenfFragenMitArt kopf={kopf} liste={liste} glieder={glieder} gelesen={gelesen} hindernis={v ? entscheidung(v) : null} />;
  const fragen = lageFuenfFragen({ kopf, liste, glieder, gelesen, hindernis: v ? entscheidung(v) : null });
  return fragenKarte(fragen);
}

function fragenKarte(fragen) {
  return (
    <div className="v2e-karte" data-v2l-fragen="">
      <h3>{tt("Fünf Fragen")}</h3>
      <dl className="v2l-dl">{fragen.map((f) => [
        <dt key={`f${f.nr}`}>{f.nr} · {tt(f.frage)}</dt>,
        <dd key={`a${f.nr}`} data-frage={f.key} data-zustand={f.zustand}>{tt(f.antwort)}</dd>,
      ])}</dl>
    </div>
  );
}

/** La carte avec l'Art des Auftrags lue (RPC konzept_auftrag_je_projekt) ; le temps de la lecture : « wird gelesen ». */
export function FuenfFragenMitArt({ kopf, liste, glieder, gelesen, hindernis }) {
  const [lesung, setLesung] = useState(null);
  useEffect(() => {
    let lebt = true;
    auftragArtLesen().then((r) => { if (lebt) setLesung(r); }, () => { if (lebt) setLesung({ gelesen: false }); });
    return () => { lebt = false; };
  }, []);
  const art = lesung ? artZeile(liste, lesung, (appStand() || {}).weeks) : "Art des Auftrags: wird gelesen …";
  return fragenKarte(lageFuenfFragen({ kopf, liste, glieder, gelesen, hindernis, art }));
}
