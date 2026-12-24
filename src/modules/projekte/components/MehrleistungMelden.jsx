// ============================================================
//  M3 · NACHTRAG TERRAIN (08.12.2026) — « MEHRLEISTUNG MELDEN » DANS LE KASTEN DU PLAN.
//  Monté par EinsatzProjektChip (la cellule du jour du Kasten, App.jsx:10284 — non touché).
//  AUS read_from["projekte:nachtrag_terrain_1208"] : rien. Sans le droit `nachtrag_nachweis`
//  ni `nachtrag` : rien. Le Kasten en lecture seule ne lui retire pas le geste : déclarer
//  une Mehrleistung n'écrit pas le plan.
//  Le panneau : la déclaration (Datum, Menge + Einheit, Beschreibung, Fotos) et, dessous, les
//  Mehrleistungen de cette Baustelle — reprises en Nachtrag par le Projektmanager, chacune
//  avec ses deux pas du terrain (Nachweis beifügen, Mehrleistung bestätigen).
// ============================================================
import { useRef, useState } from "react";
import { ehrlichesWort } from "../ehrlichToast1224.js";
import { useQuery } from "@tanstack/react-query";
import { heuteIso } from "../../../lib/dates.js";
import { clean } from "../../../lib/format.js";
import { tagDe, mengeDe } from "../trackerDaten.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { fotosVorbereiten, fotosAblegen, FZ_FOTO_OHNE_NETZ_TEXT } from "../../fuhrpark/fotoAnhang.js";
import { einsatzAusKasten, einsatzProjektLos } from "../einsatzProjekt.js";
import { useWochenplanProjekte } from "../wochenplanProjekte.js";
import { nachtragTerrainAn, darfNachweisTerrain, mehrleistungFehler, mehrleistungenDesEinsatzes, tagDesKastens, MEHRLEISTUNG_FOTOS_MAX, MEHRLEISTUNG_QK } from "../nachtragTerrain.js";
import NachtragTerrainKarte from "./NachtragTerrainKarte.jsx";

const ML_STATUS_WORT = { gemeldet: "gemeldet — wartet auf den Projektmanager", uebernommen: "als Nachtrag erfasst" };
const neueCrid = () => "ml-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);   // un geste = une Mehrleistung (double tap, rejeu)
import { nachtragTerrainRepository } from "../nachtragTerrainRepository.js";
import DatumFeld from "../../../components/DatumFeld.jsx";   // 10.12 : la maison n affiche jamais « tt.mm.jjjj » (agenten-datumfeld)
const repo = async () => nachtragTerrainRepository; // statique : un chunk lazy de plus dépasserait MAX_ASSETS 140
const projekteRepo = async () => (await import("../repository.js")).projekteRepository;

export default function MehrleistungMelden({ block, d, drole, tt = (x) => x, toast = null }) {
  if (!nachtragTerrainAn()) return null;
  if (!darfNachweisTerrain(drole)) return null;
  return <MehrleistungKnopf block={block} d={d} drole={drole} tt={tt} toast={toast} />;
}

function MehrleistungKnopf({ block, d, drole, tt, toast }) {
  const [offen, setOffen] = useState(false); const [tag, setTag] = useState("");
  return (
    <span data-anker="kasten.mehrleistung" style={offen ? { flex: "1 1 100%", minWidth: 0 } : undefined}>{/* ouvert : toute la rangée des numéros du Kasten (.k2-rech est une rangée flex), pas une colonne au milieu */}
      <button type="button" className="wchip" data-anker="kasten.mehrleistung-melden" aria-expanded={offen}
        title={tt("Mehrleistung melden (Menge, Fotos) — der Projektmanager macht daraus einen Nachtrag")}
        onClick={(e) => { setTag(tagDesKastens(e.currentTarget, d)); setOffen((o) => !o); }}>＋ {tt("Mehrleistung")}</button>
      {offen && <MehrleistungPanel block={block} d={d} drole={drole} tt={tt} toast={toast} tag={tag || heuteIso()} zu={() => setOffen(false)} />}
    </span>
  );
}

function MehrleistungPanel({ block, d, drole, tt, toast, tag, zu }) {
  const einsatz = einsatzAusKasten(block, d);
  const projekte = useWochenplanProjekte();
  const r = projekte ? einsatzProjektLos(einsatz, projekte) : { art: "kein_projekt", projekt: null, los: null };
  const projektId = r.projekt ? r.projekt.id : null;
  const ml = useQuery({ queryKey: MEHRLEISTUNG_QK, queryFn: async () => (await repo()).mehrleistungen(), staleTime: 15000 });
  const nt = useQuery({ queryKey: ["projekte", "nachtraege-terrain"], queryFn: async () => (await projekteRepo()).nachtraege(), staleTime: 15000 });
  const [form, setForm] = useState({ tag, menge: "", einheit: "h", beschreibung: "" });
  const [fotos, setFotos] = useState([]);
  const [laeuft, setLaeuft] = useState(false);
  const crid = useRef(null);
  const [hinweis, setHinweis] = useState(null);
  const melde = (roh, a0) => { const { text: t, art } = ehrlichesWort(roh, a0); setHinweis({ t, art: art || "ok" }); if (toast) toast(t, art); };   // le Kasten n'a pas de toast : le mot se dit aussi dans le panneau
  const fotoWahl = async (ev) => {
    const files = ev.target.files; ev.target.value = "";
    try { const neu = await fotosVorbereiten(files, fotos); setFotos((f) => [...f, ...neu]); } catch (e) { melde(tt(e.message), "err"); }
  };
  const senden = async () => {
    const felder = { ...form, projektId, losId: r.los ? r.los.id : null, pnr: einsatz.pnr, anr: einsatz.anr,
      baustelle: einsatz.baustelle === "—" ? "" : einsatz.baustelle, clientRequestId: crid.current || (crid.current = neueCrid()) };
    const fehler = mehrleistungFehler(felder);
    if (fehler) { melde(tt(fehler), "err"); return; }
    setLaeuft(true);
    try {
      const fa = fotos.length ? await fotosAblegen(fotos, "Mehrleistung") : { ids: [], ohneNetz: false };
      const m = await (await repo()).mehrleistungMelden({ ...felder, fotoIds: fa.ids }, verlaufAkteur());
      melde(m && m.schonVorhanden ? tt("Diese Mehrleistung ist schon gemeldet.")
        : fa.ohneNetz ? "⚠ " + tt("Mehrleistung gemeldet") + " · " + tt(FZ_FOTO_OHNE_NETZ_TEXT)
          : tt("Mehrleistung gemeldet — der Projektmanager wurde benachrichtigt ✓"), fa.ohneNetz ? "warn" : undefined);
      setForm({ tag, menge: "", einheit: "h", beschreibung: "" }); setFotos([]);
      crid.current = null;
    } catch (e) { melde(e.message, "err"); }
    finally { setLaeuft(false); }
  };
  const hier = mehrleistungenDesEinsatzes(ml.data, einsatz, projektId);
  const nachtraege = Array.isArray(nt.data) ? nt.data : [];
  const titelProjekt = r.projekt ? clean(r.projekt.titel || r.projekt.pnr) : "";
  const feld = (label, kind, breit = false) => (
    <div className={"kauf-feld" + (breit ? " breit" : "")}><div className="kauf-lbl"><span>{label}</span></div><div className="kauf-wert">{kind}</div></div>);
  // La forme : la grille du Kasten (KastenAuftrag : .kauf-grid / .kauf-feld, deux colonnes au bureau, une sous 600 px), les gestes
  // en rangée (.kf-lt-akt) comme la carte du Nachtrag. Aucune classe ni couleur neuve.
  return (
    <div className="kauf-b ml-panel" data-anker="kasten.mehrleistung-panel" role="group" aria-label={tt("Mehrleistung melden")}>
      <div className="kauf-lbl"><span>{tt("Mehrleistung melden")} · {einsatz.baustelle}{titelProjekt && titelProjekt !== clean(einsatz.baustelle) ? ` · ${titelProjekt}` : ""}</span></div>
      <div className="kauf-grid pj-abstand">
        {feld(tt("Datum"), <DatumFeld className="inp" value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} />)}
        {feld(tt("Menge"), <input className="inp" inputMode="decimal" value={form.menge} data-anker="kasten.mehrleistung-menge"
          onChange={(e) => setForm({ ...form, menge: e.target.value })} />)}
        {feld(tt("Einheit"), <input className="inp" value={form.einheit} data-anker="kasten.mehrleistung-einheit"
          onChange={(e) => setForm({ ...form, einheit: e.target.value })} />)}
        {feld(tt("Fotos"), <label className="btn-ghost sm">📷 {tt("Fotos")} ({fotos.length}/{MEHRLEISTUNG_FOTOS_MAX})
          <input type="file" accept="image/*" capture="environment" multiple hidden onChange={fotoWahl} /></label>)}
        {feld(tt("Beschreibung"), <input className="inp" value={form.beschreibung} data-anker="kasten.mehrleistung-beschreibung"
          onChange={(e) => setForm({ ...form, beschreibung: e.target.value })} />, true)}
      </div>
      <div className="kf-lt-akt pj-abstand">
        <button type="button" className="btn-ghost sm" onClick={zu}>{tt("Abbrechen")}</button>
        <button type="button" className="btn-dark sm" disabled={laeuft} data-anker="kasten.mehrleistung-senden" onClick={senden}>
          {laeuft ? "⏳" : tt("Mehrleistung melden")}</button>
        {hinweis && <span className="fns" role="status" data-anker="kasten.mehrleistung-hinweis" data-art={hinweis.art}>{hinweis.t}</span>}
      </div>
      {hier.length > 0 && <ul className="kf-liste pj-abstand" data-anker="kasten.mehrleistung-liste">
        {hier.map((m) => {
          const n = m.nachtragId ? nachtraege.find((x) => x && x.id === m.nachtragId) : null;
          return <li key={m.id} data-id={m.id} data-status={m.status}>
            <span className="fns">{tagDe(m.tag)} · {mengeDe(m.menge)} {m.einheit} · {m.beschreibung} — {tt(ML_STATUS_WORT[m.status] || m.status)}{m.nachtragNr ? ` (${m.nachtragNr})` : ""}</span>
            {n && <NachtragTerrainKarte n={n} drole={drole} toast={toast} tt={tt} mitNachweis />}
          </li>;
        })}
      </ul>}
    </div>
  );
}
