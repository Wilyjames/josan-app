// ============================================================
//  M3 · NACHTRAG TERRAIN (08.12.2026) — « GEMELDETE MEHRLEISTUNGEN » DANS LES NACHTRÄGE DU PROJET.
//  Le pas 2 de l'Ablauf : le Projektmanager voit ce que l'Einsatzleitung a déclaré (Menge,
//  Einheit, Beschreibung, Fotos) et en fait un Nachtrag « erfasst » — SANS montant (0 €) :
//  le montant reste son geste, par la carte du Nachtrag, comme pour tout Nachtrag.
//  Monté par ProjekteBereich.jsx (une insertion sur une ligne existante). AUS : rien.
// ============================================================
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { tagDe, mengeDe } from "../trackerDaten.js";
import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";
import { nachtragTerrainAn, offeneMehrleistungen, nachtragAusMehrleistung, MEHRLEISTUNG_QK } from "../nachtragTerrain.js";

import { nachtragTerrainRepository } from "../nachtragTerrainRepository.js";
const repo = async () => nachtragTerrainRepository; // statique : un chunk lazy de plus dépasserait MAX_ASSETS 140

export default function MehrleistungenListe(props) {
  if (!nachtragTerrainAn() || !props.projekt) return null;
  return <Liste {...props} />;
}

function Liste({ projekt, darfNachtrag = false, akteur, toast = null, tt = (x) => x }) {
  const q = useQuery({ queryKey: MEHRLEISTUNG_QK, queryFn: async () => (await repo()).mehrleistungen(), staleTime: 15000 });
  const [laeuft, setLaeuft] = useState(null);
  const offen = offeneMehrleistungen(q.data, projekt);
  // P1 (23.12.2026) : une lecture tombée n'est pas « keine Mehrleistung » — le Projektmanager ne saurait jamais qu'il en attend.
  if (q.isError && !q.data) return <LeseFehlerHinweis fehler onErneut={() => q.refetch()} className="hint" text={tt("Gemeldete Mehrleistungen konnten nicht gelesen werden — es können welche warten.")} />;
  if (!offen.length) return null;
  const erfassen = async (m) => {
    setLaeuft(m.id);
    try {
      const { projekteRepository } = await import("../repository.js");
      const n = await projekteRepository.nachtragErfassen(nachtragAusMehrleistung(m, projekt.id), akteur);
      await (await repo()).mehrleistungUebernehmen(m.id, { nachtragId: n.id, nachtragNr: n.nr }, akteur);
      toast && toast(tt("Nachtrag erfasst ✓") + ` ${n.nr || ""}`.trimEnd());
    } catch (e) { toast && toast(e.message, "err"); }
    finally { setLaeuft(null); }
  };
  return (
    <div className="kf-item gelb" data-anker="projekte.mehrleistungen-gemeldet">
      <div className="kf-item-h"><b className="kf-item-t">{tt("Gemeldete Mehrleistungen")} ({offen.length})</b></div>
      {offen.map((m) => (
        <div key={m.id} className="kf-item-z" data-id={m.id}>
          <span className="fns">{tagDe(m.tag)} · {m.baustelle || m.pnr || m.anr} · <b>{mengeDe(m.menge)} {m.einheit}</b> · {m.beschreibung}{(m.fotoIds || []).length ? ` · 📷 ${m.fotoIds.length}` : ""}{m.gemeldetVon ? ` · ${m.gemeldetVon}` : ""}</span>
          {darfNachtrag && <button type="button" className="btn-ghost sm" disabled={laeuft === m.id} data-anker="projekte.mehrleistung-erfassen"
            onClick={() => erfassen(m)}>{laeuft === m.id ? "⏳" : tt("Als Nachtrag erfassen")}</button>}
        </div>
      ))}
    </div>
  );
}
