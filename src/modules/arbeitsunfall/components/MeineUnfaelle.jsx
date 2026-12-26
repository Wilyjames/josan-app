// ============================================================
//  MA-2 · 23.12.2026 — « DEINE GEMELDETEN UNFÄLLE », im Blatt « Arbeitsunfall melden ».
//  Nach dem Senden stand die Meldung für den Mitarbeiter nirgends mehr ; ob sie ankam, wusste er nicht. Die Tür für die
//  EIGENEN Meldungen gibt es (arbeitsunfaelle_eigene) — hier nur gelesen : wann, wo, gemeldet oder schon bearbeitet.
//  Nichts Medizinisches (Hergang, Körperteil), nur auf Tippen geöffnet. Nicht lesbar = das wird gesagt, keine leere Liste.
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { arbeitsunfallRepository } from "../repository.js";
import { wannText } from "../logic.js";

export const UNFALL_GELESEN = "bearbeitet";
export const KONTO_TEXT = "Mit diesem Konto kannst du hier keinen Unfall melden. Sag bitte der Verwaltung Bescheid.";
export const UNFALL_GEMELDET = "gemeldet — wird bearbeitet";

/** « konto » : der Server nimmt von diesem Konto nichts an, vorab bekannt ; sonst nur nicht gelesen. */
export const fehlerArt = (e) => (e && e.vorab ? "konto" : true);
export default function MeineUnfaelle({ lesen = arbeitsunfallRepository.eigene, start = null, startFehler = false }) {
  const [liste, setListe] = useState(start);
  const [fehler, setFehler] = useState(startFehler);
  const tabRunde = useTabellenRunde(/^arbeitsunfaelle$/); useEffect(() => {
    if (start) return undefined;
    let weg = false;
    Promise.resolve().then(lesen).then((l) => { if (!weg) setListe(Array.isArray(l) ? l : []); }, (e) => { if (!weg) setFehler(fehlerArt(e)); });
    return () => { weg = true; };
  }, [lesen, start, tabRunde]);
  // 26.12.2026 : ein Büro-Konto in der App des Mitarbeiters. Sagt der Server « nein » (keine eigene Akte, oder die Tür 20261226010000 fehlt noch), steht das hier, bevor jemand das Blatt ausfüllt ; sagt er « ja », steht nichts.
  if (fehler === "konto") return <p className="mx-sd-warn sm" data-anker="arbeitsunfall.konto-ohne-meldung">{tt(KONTO_TEXT)}</p>;
  if (fehler) return <p className="mx-info" data-anker="arbeitsunfall.eigene-fehler"><span>{tt("Deine früheren Unfallmeldungen sind gerade nicht lesbar.")}</span></p>;
  if (!liste || !liste.length) return null;
  return (
    <details className="mx-fld" data-anker="arbeitsunfall.eigene">
      <summary>{tt("Deine gemeldeten Unfälle")} ({liste.length})</summary>
      {liste.map((u) => <small key={u.id} style={{ display: "block", marginTop: "0.5rem" }}>{wannText(u.unfall_am)} · {u.baustelle || "—"} · <b>{tt(u.bearbeitet_am ? UNFALL_GELESEN : UNFALL_GEMELDET)}</b></small>)}
    </details>
  );
}
