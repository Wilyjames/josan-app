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
import { BERECHTIGUNGEN, ZUSTAND, ZUSTAND_WORT, zustandLesen, anfragen, wegZumAendern, abgeschaltetGrund, geraetBerechtigungenAn } from "./berechtigungen.js"; import "./geraeteBerechtigungen.css";   // HOTFIX CSS 23.11 (propriétaire, capture) : ui:geraet_rechte_raster_1123

const CHIP = { erteilt: "wchip green", verweigert: "wchip red", nicht_gefragt: "wchip amber", unbekannt: "wchip slate", nicht_moeglich: "wchip slate" };

export default function GeraeteBerechtigungen({ an = geraetBerechtigungenAn(readFromKarte()) }) {
  if (!an) return null;
  return <Liste raster={rasterAn()} />;
}

function Liste({ raster = false }) {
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
      <ul className={raster ? "lnp-liste geraet-raster" : "lnp-liste"}>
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

// ============================================================
//  HOTFIX CSS (propriétaire, capture du 23.11.2026, « hotfix css ») — les lignes Kamera / Mikrofon / Standort /
//  Mitteilungen n'étaient pas alignées : `.lnp-akt` est un flex `align-items:flex-start` emprunté au Leistungsnachweis,
//  le libellé a sa propre largeur → pastilles et boutons en escalier, libellé collé en haut d'un bouton de 44 px.
//  Clé NEUVE read_from["ui:geraet_rechte_raster_1123"] === "an" (AUS : la classe n'est pas posée, l'écran d'aujourd'hui).
//  AN : `.geraet-raster` — une grille à 3 colonnes partagées (libellé · état · geste), centrée verticalement.
//  Fiche : docs/schalter/ui-geraet-rechte-raster-1123.md
// ============================================================
export const GERAET_RASTER_SCHALTER = "ui:geraet_rechte_raster_1123";
export function rasterAn(karte = readFromKarte()) { try { return !!karte && typeof karte === "object" && karte[GERAET_RASTER_SCHALTER] === "an"; } catch { return false; } }
