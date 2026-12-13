// ============================================================
//  PLAN SMART 12.11 · CH12 — CE QUE LE SERVEUR A PRÉPARÉ À L'HEURE DITE, ET QUI ATTEND TON OUI.
//
//  Monté par HeuteReiter SEULEMENT sous EIN (`smart.dauerauftrag_server`) : à AUS, l'onglet
//  Heute est celui d'hier. Trois gestes, aucun automatique :
//   · « Ja, vorbereiten » : la préparation passe à « ja », puis l'onglet prépare l'ordre par
//     le chemin d'hier (`onVorbereiten`) — qui demande, lui aussi, son oui avant d'écrire ;
//   · « Nein » : la préparation passe à « nein », rien d'autre ;
//   · « Auf dem Konto sichern » : les ordres de CET appareil passent sur le compte, pour que
//     le serveur puisse les préparer (une fois ; rien n'est retiré de l'appareil).
//  Trois états : en lecture, lu, illisible (« nicht gelesen », jamais une liste vide).
// ============================================================
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { dauerauftragServer, wartendeVorbereitungen, vorbereitungsGesten, VORBEREITUNGEN_QK } from "../dauerauftragServer.js";

export function VorbereitungenListe({ vorbereitungen, serverListe = null, dauerListe = null, onJa = null, onNein = null, onSichern = null, busy = false }) {
  const warten = wartendeVorbereitungen(vorbereitungen);
  const fehlen = Array.isArray(dauerListe) && Array.isArray(serverListe)
    ? dauerListe.filter((a) => a && !serverListe.some((s) => s && s.id === a.id)).length : 0;
  return (
    <div data-anker="assistent.dauer.server">
      <h5 className="jah-h">{tt("Vom Server vorbereitet")}</h5>
      {warten === null ? <p className="ja-stumm" data-anker="assistent.dauer.server-ungelesen">{tt("nicht gelesen")}</p> : null}
      {warten && !warten.length ? <p className="ja-stumm" data-anker="assistent.dauer.server-leer">{tt("Nichts wartet auf dein Ja.")}</p> : null}
      {warten && warten.length ? (
        <ul className="jah-liste" data-anker="assistent.dauer.server-wartet">
          {warten.map((v) => (
            <li key={v.dauerauftragId + "@" + v.faelligAm} className="jah-zeile">
              <span className="jah-satz">{v.satz}{v.hand && v.hand.grund ? <span data-testid="dauer-eine-hand" style={{ display: "block", marginTop: 3, fontStyle: "normal", fontSize: "var(--fs-xs, .78rem)", fontWeight: 400, lineHeight: 1.4, color: "var(--tx-muted)" }}>{tt(v.hand.grund)}{Number.isInteger(v.hand.stufe) ? ` · ${tt("Stufe")} ${v.hand.stufe}` : ""}</span> : null}</span>
              <button type="button" className="ja-btn ja-btn-stark" data-anker="assistent.dauer.server-ja" disabled={busy || !onJa}
                title={!onJa ? tt("Bestätigen ist in dieser Ansicht nicht möglich.") : ""}
                onClick={() => onJa && onJa(v)}>{tt("Ja, vorbereiten")}</button>
              <button type="button" className="ja-btn" data-anker="assistent.dauer.server-nein" disabled={busy || !onNein}
                title={!onNein ? tt("Ablehnen ist in dieser Ansicht nicht möglich.") : ""}
                onClick={() => onNein && onNein(v)}>{tt("Nein")}</button>
            </li>))}
        </ul>) : null}
      {fehlen > 0 && onSichern ? (
        <button type="button" className="ja-btn" data-anker="assistent.dauer.server-sichern" disabled={busy}
          onClick={onSichern}>{tt("Auf dem Konto sichern")} <span className="ja-zahl">{fehlen}</span></button>) : null}
    </div>
  );
}

export default function VorbereitungenServer({ dauerListe = null, onVorbereiten = null, busy = false, repo = null }) {
  const r = repo || dauerauftragServer();
  const qc = useQueryClient();
  const [laeuft, setLaeuft] = useState(false);
  const vq = useQuery({ queryKey: [...VORBEREITUNGEN_QK, "vorbereitungen"], queryFn: () => r.vorbereitungen() });
  const sq = useQuery({ queryKey: [...VORBEREITUNGEN_QK, "liste"], queryFn: () => r.lesen() });
  const g = vorbereitungsGesten(r, { dauerListe, onVorbereiten });
  const frisch = () => qc.invalidateQueries({ queryKey: VORBEREITUNGEN_QK });
  const geste = (f) => async (...a) => { setLaeuft(true); try { await f(...a); } catch { /* le refus se relit à la prochaine lecture */ } finally { setLaeuft(false); frisch(); } };
  return (
    <VorbereitungenListe
      vorbereitungen={vq.isError ? null : (vq.isSuccess ? vq.data : null)}
      serverListe={sq.isSuccess ? sq.data : null} dauerListe={dauerListe} busy={busy || laeuft}
      onJa={geste(g.ja)} onNein={geste(g.nein)} onSichern={geste(g.sichern)} />
  );
}
