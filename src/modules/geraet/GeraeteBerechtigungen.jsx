// ============================================================
//  WORTLAUT 460 — « CE QUE L'APPAREIL A ACCORDÉ, AVEC LE CHEMIN POUR LE
//  CHANGER » (M2.reste-non-fait, 12.11.2026). Monté dans la carte
//  « Benachrichtigungen » des comptes (PushOptIn), derrière l'interrupteur AUS
//  read_from["geraet:berechtigungen"]. Le montage ne demande RIEN : il lit.
//  « Erlauben » dit d'abord à quoi sert la permission, puis demande (geste).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { readFromKarte } from "../../data/backendFlag.js";
import { BERECHTIGUNGEN, ZUSTAND, ZUSTAND_WORT, zustandLesen, anfragen, wegZumAendern, abgeschaltetGrund, geraetBerechtigungenAn } from "./berechtigungen.js";

const CHIP = { erteilt: "wchip green", verweigert: "wchip red", nicht_gefragt: "wchip amber", unbekannt: "wchip slate", nicht_moeglich: "wchip slate" };

export default function GeraeteBerechtigungen({ an = geraetBerechtigungenAn(readFromKarte()) }) {
  if (!an) return null;
  return <Liste />;
}

function Liste() {
  const [st, setSt] = useState({});
  const [frage, setFrage] = useState(null);
  useEffect(() => {
    let lebt = true;
    Promise.all(BERECHTIGUNGEN.map(async (b) => [b.id, await zustandLesen(b.id)]))
      .then((l) => { if (lebt) setSt(Object.fromEntries(l)); }, () => {});
    return () => { lebt = false; };
  }, []);
  const erlauben = async (id) => { setFrage(null); const z = await anfragen(id); setSt((s) => ({ ...s, [id]: z })); };
  return (
    <div data-anker="geraet.berechtigungen" style={{ marginTop: "var(--sp-3)" }}>
      <div className="lnp-label">{tt("Was dieses Gerät der App erlaubt")}</div>
      <ul className="lnp-liste">
        {BERECHTIGUNGEN.map((b) => {
          const z = st[b.id];
          const grund = z ? abgeschaltetGrund(b.id, z) : null;
          return (
            <li key={b.id} className="lnp-akt" data-anker="geraet.berechtigung" data-id={b.id} data-zustand={z || "laedt"}>
              <span className="lnp-label">{tt(b.titel)}</span>
              <span className={CHIP[z] || "wchip slate"}>{z ? tt(ZUSTAND_WORT[z]) : tt("Wird geladen …")}</span>
              {(z === ZUSTAND.NICHT_GEFRAGT || z === ZUSTAND.UNBEKANNT) && frage !== b.id &&
                <button type="button" className="btn-ghost" onClick={() => setFrage(b.id)}>{tt("Erlauben …")}</button>}
              {frage === b.id && <span className="lnp-hinweis" data-anker="geraet.zweck">{tt(b.zweck)}{" "}
                <button type="button" className="btn-dark" onClick={() => erlauben(b.id)}>{tt("Jetzt fragen")}</button>{" "}
                <button type="button" className="btn-ghost" onClick={() => setFrage(null)}>{tt("Abbrechen")}</button></span>}
              {grund && <span className="lnp-hinweis" data-anker="geraet.grund">{tt(grund)}</span>}
            </li>
          );
        })}
      </ul>
      <div className="hint">{tt("Ändern")}: {tt(wegZumAendern())}</div>
    </div>
  );
}
