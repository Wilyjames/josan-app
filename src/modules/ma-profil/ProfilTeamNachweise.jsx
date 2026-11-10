// B.finitions-ma 09.11.2026 (ordre de A via B) — les Lesebestätigungen du Team-Chat comme Nachweis, revenues dans le Profil MA.
// Avant la palette : <MaGruppenNachweise> (TeamGruppen.jsx, GruppenNachweise) sous « MEINE UNTERWEISUNGEN & SCHULUNGEN »
// (legacy/App.jsx:21789 de 407c22c317), jamais sous viewAs (la RPC lit le compte connecté). ProfilMaquette ne les montrait plus.
// Même source (gruppenServer.nachweise), au dessin de la palette : lignes .mx-mat comme les Unterweisungen, pastille « bestätigt ».
// Lecture seule : aucun geste. Liste vide : une phrase (pas de bloc muet) ; serveur illisible : on le DIT.
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { gruppenServer } from "../chat/gruppen.js";

const wann = (iso) => { try { const d = new Date(iso); return !iso || isNaN(d) ? "" : d.toLocaleString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }); } catch { return ""; } };

export default function ProfilTeamNachweise({ server = gruppenServer, anfang }) {
  // anfang : undefined = lire le serveur ; un tableau ou null = état posé (bancs, rendu statique)
  const [liste, setListe] = useState(anfang === undefined ? "laedt" : anfang);
  useEffect(() => {
    if (anfang !== undefined) return undefined;
    let aus = false;
    Promise.resolve().then(() => server.nachweise())
      .then((r) => { if (!aus) setListe(Array.isArray(r) ? r : []); }, () => { if (!aus) setListe(null); });
    return () => { aus = true; };
  }, [server, anfang]);
  return (
    <div className="mx-prof-tn" data-anker="profil.gruppen-nachweise">
      <div className="mx-prof-tn-h">
        <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z" /><path d="m8.5 12 2.4 2.4 4.6-4.8" /></svg>
        <b>{tt("Im Team-Chat bestätigt")}</b>
        <small>{tt("Lesebestätigung")}</small>
      </div>
      {liste === "laedt" ? <div className="mx-none">{tt("wird geladen …")}</div>
        : liste === null ? <div className="mx-none" data-tn-stand="unlesbar">{tt("Zurzeit nicht abrufbar")}</div>
        : !liste.length ? <div className="mx-none" data-tn-stand="keine">{tt("Noch keine Lesebestätigung im Team-Chat.")}</div>
        : liste.map((n) => <div className="mx-mat mx-prof-u mx-prof-tn-z" key={n.nachricht_id}>
          <span className="mx-tx">
            <b>{n.text}</b>
            <small className="mx-prof-sm">{[n.gruppe, wann(n.bestaetigt) && tt("bestätigt am") + " " + wann(n.bestaetigt)].filter(Boolean).join(" · ")}</small>
          </span>
          <span className="mx-mst g">{"✓ " + tt("bestätigt")}</span>
        </div>)}
    </div>
  );
}
