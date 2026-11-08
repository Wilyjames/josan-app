// ============================================================
//  07.11.2026 · ma-v22-k6 — Team MA : LE HÉROS de la liste (maquette team.html#ma, .ph-hero).
//  « Heute · <BS> » / « Ich bin da » / « Chat » / « n offene Punkte ».
//
//  « Ich bin da » ne crée AUCUN chemin neuf : c'est le geste de
//  MaSonstigeAntraege (CheckinBlock) — `sa.checkinBuchen` (ses gardes : seulement
//  le jour de la Schicht, une Schicht annulée n'a pas de « vor Ort »), puis
//  `statusMelden("vorort")` — via `checkinAusfuehren` (maHeute/checkin.js), la clé par `checkinRef`.
//  Aucune donnée nouvelle, aucun droit neuf : lecture du plan (`maSchichten`) et de
//  « Für dich » (`anforderungenRepository.fuerDich`, comme MaFuerDich).
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { useSonstigeAntraege } from "../../antraege/hooks.js";
import { schichtStartIso, schonEingecheckt, checkinRef, checkinTagFehler } from "../../antraege/logic.js";
import { checkinAusfuehren } from "../../maHeute/checkin.js";
import { heutigeSchicht, bsKurz } from "../teamHeld.js";
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
import { IC } from "../../ma-design/icons.jsx";
// B1-r8 (charte premium A l34o) : les icônes du héros et de la recherche viennent du jeu de la palette (plus d'émoticônes), taille --mx-ic-m
const Ik = ({ n }) => <svg className="mth-ic" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: IC[n] || "" }} />;
import { anforderungenRepository } from "../../anforderungen/index.js";
import { fuerDichAnsicht } from "../../anforderungen/fuerDichAnsicht.js";

const STIL_ID = "ma-team-held-css";
const CSS = `
.maapp .mth{margin:0 0 var(--sp-3);border-radius:20px;background:linear-gradient(145deg,#06473c,#007a64 52%,#10a47e);color:#fff;overflow:hidden;box-shadow:0 10px 28px -8px rgba(0,96,78,.45)}
.maapp .mth-kopf{display:block;width:100%;text-align:left;padding:16px 18px 10px;color:#fff;background:none;border:0;min-height:44px}
.maapp .mth-kopf small{display:block;font-size:var(--mx-fs-12-5);opacity:.85;letter-spacing:.02em}
.maapp .mth-kopf b{display:block;font-size:var(--mx-fs-21);font-weight:700;margin:3px 0 2px;overflow-wrap:anywhere}
.maapp .mth-gesten{display:flex;flex-wrap:wrap;gap:8px;padding:0 18px 14px}
.maapp .mth-gesten button,.maapp .mth-da{display:inline-flex;align-items:center;gap:var(--sp-1);min-height:44px;padding:0 16px;border-radius:999px;background:rgba(255,255,255,.18);color:#fff;font-size:var(--mx-fs-14);font-weight:600;border:1px solid rgba(255,255,255,.28);white-space:nowrap}
.maapp .mth-gesten .mth-go{background:#fff;color:#006e5a;border-color:#fff}
.maapp .mth-gesten button:disabled{opacity:.6}
.maapp .mth-punkte{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:10px 18px;background:rgba(0,0,0,.14);border:0;border-top:1px solid rgba(255,255,255,.14);color:#fff;font-size:var(--mx-fs-14-5);font-weight:500;text-align:left}
.maapp .mth-punkte span{min-width:24px;height:24px;padding:0 7px;border-radius:999px;background:#fff;color:#006e5a;font-weight:700;font-size:var(--mx-fs-13);display:grid;place-items:center}
.maapp .mth-punkte i{font-style:normal;margin-left:auto;font-size:var(--mx-fs-20);opacity:.8}
.maapp .mth-punkte .mth-ue{font-style:normal;margin-left:6px;padding:2px 8px;border-radius:999px;background:#ffdde3;color:#b0002b;font-size:var(--mx-fs-12);font-weight:700;opacity:1}
.maapp .mth-suche{display:flex;align-items:center;gap:var(--sp-1);margin:0 0 var(--sp-3);min-height:44px;padding:0 var(--sp-3);border-radius:12px;background:var(--flaeche-tief,#eef1f0);border:1px solid var(--linie-weich,transparent)}
.maapp .mth-suche:focus-within{box-shadow:var(--ring,0 0 0 2px #008069)}
.maapp .mth-suche input{flex:1 1 auto;min-width:0;border:0;outline:0;background:none;color:inherit;font-size:var(--mx-fs-16);min-height:var(--mx-ziel)}
.maapp .mth-ic{width:var(--mx-ic-m);height:var(--mx-ic-m);flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.maapp .mth-suche button{min-width:44px;min-height:44px;border:0;background:none;color:inherit;font-size:var(--mx-fs-18)}
`;
function stilEinsetzen() {
  if (typeof document === "undefined" || !document.head || document.getElementById(STIL_ID)) return;
  const st = document.createElement("style");
  st.id = STIL_ID;
  st.textContent = CSS;
  document.head.appendChild(st);
}

function MaTeamHeldInnen({ alleSchichten, me, tt = (s) => s, nurLesen = false, toast, onChat, onPunkte }) {
  const sa = useSonstigeAntraege();
  const [offen, setOffen] = useState({ n: 0, ue: 0 });
  const [busy, setBusy] = useState(false);
  const s = useMemo(() => heutigeSchicht(alleSchichten), [alleSchichten]);
  useEffect(() => {
    stilEinsetzen();
    let tot = false;
    anforderungenRepository.fuerDich()
      .then((l) => { if (!tot) { const a = fuerDichAnsicht(l); setOffen({ n: a.offen || 0, ue: a.ueberfaellig || 0 }); } })
      .catch(() => { if (!tot) setOffen({ n: 0, ue: 0 }); });
    return () => { tot = true; };
  }, []);
  if (!s && !offen.n) return null;
  // m2 (C.rel-k4) : la clé de Zuweisung vient de `checkinRef`, pas d'un format recopié.
  const ref = s && me ? checkinRef({ tag: s.weekTag }, { block: s.block, tag: s.tag }, me.id) : null;
  const da = ref ? schonEingecheckt(sa.checkins, ref) : false;
  const ich = async () => {
    if (nurLesen || !ref || busy) return;
    setBusy(true);
    // m1 : le geste de Heute (`checkinAusfuehren`) — garde, checkinBuchen, statusMelden ; « Status nicht gespeichert » se lit.
    try {
      await checkinAusfuehren({ sa, me, nurLesen, toast,
        tagFehler: checkinTagFehler(s.datum),
        schicht: { ref, startIso: schichtStartIso(s.datum, s.uhrzeit), baustelle: s.baustelle } });
    } finally { setBusy(false); }
  };
  return (
    <section className="mth" data-anker="ma-team.held" aria-label={tt("Heute")}>
      {s && <>
        <button type="button" className="mth-kopf" onClick={() => onChat && onChat(s)}>
          <small>{tt("Heute")}{s.uhrzeit ? " · " + s.uhrzeit : ""}</small>
          <b>{bsKurz(s.baustelle)}</b>
          {s.funktion ? <span>{s.funktion}</span> : null}
        </button>
        <div className="mth-gesten">
          {da
            ? <span className="mth-da" data-anker="ma-team.held.da"><Ik n="check" />{tt("Vor Ort gemeldet")}</span>
            : <button type="button" className="mth-go" data-anker="ma-team.held.ich-bin-da" disabled={nurLesen || busy} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : busy ? tt("Die Meldung wird gerade gesendet …") : undefined} onClick={ich}><Ik n="pin" />{tt("Ich bin da")}</button>}
          <button type="button" data-anker="ma-team.held.chat" onClick={() => onChat && onChat(s)}><Ik n="talk" />{tt("Chat")}</button>
        </div>
      </>}
      {offen.n > 0 && (
        <button type="button" className="mth-punkte" data-anker="ma-team.held.punkte" onClick={() => onPunkte && onPunkte()}>
          <span>{offen.n}</span>{tt("offene Punkte")}
          {offen.ue > 0 && <em className="mth-ue">{offen.ue} {tt("überfällig")}</em>}<i aria-hidden="true">›</i>
        </button>
      )}
    </section>
  );
}

// Le même client que le reste de l'app (data/queryClient.js) : le héros ne dépend pas du provider de l'hôte.
export function MaTeamHeld(props) {
  // Nur-Ansicht (= viewAs) : `fuerDich` et `uebersicht` lisent auth.uid(), donc le compte CONNECTÉ, pas le
  // Mitarbeiter regardé — on ne monte rien (modèle k5 d48e0813a8). Les hooks vivent dans l'Innen.
  if (props.nurLesen) return null;
  return <QueryClientProvider client={queryClient}><MaTeamHeldInnen {...props} /></QueryClientProvider>;
}

export function TeamSuche({ wert, onAendern, tt = (s) => s }) {
  useEffect(() => { stilEinsetzen(); }, []);
  return (
    <label className="mth-suche" data-anker="ma-team.suche">
      <Ik n="search" />
      <input type="search" value={wert} placeholder={tt("Baustelle, Kolleg:in oder Abteilung suchen")}
        aria-label={tt("Suchen")} onChange={(e) => onAendern(e.target.value)} />
      {wert && <button type="button" aria-label={tt("Suche leeren")} onClick={() => onAendern("")}><Ik n="x" /></button>}
    </label>
  );
}
