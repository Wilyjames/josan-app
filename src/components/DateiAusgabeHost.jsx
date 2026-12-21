// ============================================================
//  MOBIL-B (30.11.2026) — L'HÔTE DU LECTEUR DE LA PORTE DE SORTIE.
//
//  `lib/dateiAusgabe.js` livre un PDF au LECTEUR INTÉGRÉ quand l'appareil ne
//  sait pas le partager (ou que le geste a été perdu pendant la fabrication) :
//  aucun onglet, aucune fenêtre, rien qu'une PWA iOS puisse bloquer. Cet hôte
//  est monté une fois, à côté de la boîte de la maison (`FrageHost`), et rend
//  le lecteur plein écran de la signature (`DokumentLeser`) sur la pièce
//  reçue, avec un bouton pour la GARDER : partage si l'appareil sait, sinon
//  téléchargement — un nouveau geste, donc un geste qui compte.
//
//  Il ne fabrique rien et n'écrit rien : la pièce montrée est la pièce reçue,
//  octet pour octet (le même Blob part au bouton « Sichern »).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import DokumentLeser from "./DokumentLeser.jsx";
import { dateiLeserWirtSetzen, dateiSichern } from "../lib/dateiAusgabe.js";
import { pdfAnsehen } from "../lib/dokument/geraet.js";

const LAEDT = "PDF wird geladen …";
const FEHLT = "Das PDF lässt sich hier nicht anzeigen — „Sichern“ legt es auf dem Gerät ab.";

function alsDataUrl(blob) {
  return new Promise((ok, nein) => {
    try {
      const r = new FileReader();
      r.onload = () => ok(String(r.result || ""));
      r.onerror = () => nein(r.error || new Error("FileReader"));
      r.readAsDataURL(blob);
    } catch (e) { nein(e); }
  });
}

export default function DateiAusgabeHost() {
  const [stueck, setStueck] = useState(null);   // { nr, blob, name, titel, seiten?, datei?, fehler? }

  useEffect(() => dateiLeserWirtSetzen((e) => setStueck({ ...e, seiten: null, datei: null, fehler: false })), []);

  const nr = stueck ? stueck.nr : 0;
  const blob = stueck ? stueck.blob : null;
  const name = stueck ? stueck.name : "";
  useEffect(() => {
    if (!blob) return undefined;
    let weg = false;
    const setzen = (teil) => { if (!weg) setStueck((s) => (s && s.nr === nr ? { ...s, ...teil } : s)); };
    alsDataUrl(blob)
      .then((data) => {
        const datei = { name, type: "application/pdf", data };
        return pdfAnsehen(datei).then((a) => setzen({ datei, seiten: a.seiten || [] }));
      })
      .catch(() => setzen({ seiten: [], fehler: true }));
    return () => { weg = true; };
  }, [nr, blob, name]);

  if (!stueck) return null;
  const sichern = () => { dateiSichern(stueck.blob, stueck.name).catch(() => {}); };
  const leiste = (
    <div data-anker="datei-ausgabe.leiste" style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", padding: "8px 12px" }}>
      <button type="button" className="btn-prim" data-anker="datei-ausgabe.sichern" style={{ minHeight: 44 }} onClick={sichern}>
        {"⬇ "}{tt("Sichern / Teilen")}</button>
      <span className="fns" style={{ overflowWrap: "anywhere" }}>{stueck.name}</span>
    </div>
  );
  return (
    <DokumentLeser key={stueck.nr} seiten={stueck.seiten && stueck.seiten.length ? stueck.seiten : null} datei={stueck.datei}
      titel={stueck.titel || stueck.name} fehltText={stueck.fehler ? FEHLT : LAEDT} pad={leiste}
      onSchliessen={() => setStueck(null)} />
  );
}
