// ============================================================
//  Hotfix 02.11. (Inhaber) — « n'oublie pas les Ziele, qui doivent pouvoir
//  être reçus par toutes les Abteilungen si l'option "Alle Abteilungen" est
//  choisie ».
//
//  Der Versand « Alle Abteilungen » legt schon einen Ziel je Abteilung an und
//  läutet bei jeder (koordination/repository.js `zielAnAlleSchreiben`). Gesehen
//  wurde der Ziel aber nur unter « Aufgaben » (`MeineZiele` in TodoEcke) —
//  seit der Empfang die Startseite ist, sah ihn die Abteilung beim Öffnen
//  nicht. Hier steht er auf dem Empfang : dieselbe Lesart
//  (`zieleMeinerAbteilung` — rolle === drole oder an « dispo »), nur lesend ;
//  Melden und Prüfen bleiben, wo sie sind (Aufgaben).
// ============================================================
import { createContext, useContext } from "react";
import * as RQ from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { useKoordination } from "../../koordination/hooks.js";
import { lageZieleVon } from "../lageZiele.js";
import { zielStatusInfo } from "../../koordination/logic.js";
import { zieleOeffnen } from "../fallOeffnen1224.js"; import StartIcon from "./StartIcon.jsx";   // design/lage-real : Strich-Icon statt Emoji

export function LageZieleTafel({ ziele, drole, onGehZu = null, anker }) {
  const offen = lageZieleVon(ziele, drole, anker);
  if (!offen.length) return null;
  return (
    <section className="lage-auftraege sx-ziele" data-anker="lage.ziele" aria-label={tt("Deine Ziele")}>
      <h3 className="lage-h"><StartIcon name="ziel" />{tt("Deine Ziele")} <span className="sx-zaehler">{offen.length}</span></h3>
      <ul className="lage-ziele-liste">
        {offen.slice(0, 5).map((z) => {
          const st = zielStatusInfo(z.status);
          return (
            <li key={z.id} data-anker="lage.ziel">
              <b>{z.titel}</b> <span className="fns">· {tt(z.periode === "tag" ? "heute" : "diese Woche")}{st && st.label ? ` · ${tt(st.label)}` : ""}</span>
            </li>);
        })}
      </ul>
      {onGehZu ? <button type="button" className="btn-ghost sm" data-anker="lage.ziele.oeffnen"
        onClick={() => zieleOeffnen(onGehZu, drole)}>{tt("Alle Ziele öffnen")}</button> : null}
    </section>
  );
}

function LageZieleGelesen({ drole, onGehZu }) {
  const ko = useKoordination();
  return <LageZieleTafel ziele={ko && ko.ziele} drole={drole} onGehZu={onGehZu} />;
}

// Ohne den Kontext der Bibliothek (Bänke mit einem Ersatz-Modul) : ein leerer Kontext, der immer null gibt.
const OHNE_CLIENT = createContext(null);
const clientKontext = (() => { try { return RQ.QueryClientContext || OHNE_CLIENT; } catch { return OHNE_CLIENT; } })();

/** Ohne Datenquelle (Bänke, statisches Rendu) schweigt der Block, statt zu werfen. */
export default function LageZiele({ drole, onGehZu = null }) {
  const client = useContext(clientKontext);
  if (!client || !drole) return null;
  return <LageZieleGelesen drole={drole} onGehZu={onGehZu} />;
}
