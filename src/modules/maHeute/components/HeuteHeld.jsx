// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — LE HÉROS DE HEUTE (maquette v22).
//
//  La Schicht du jour : horaire, Baustelle, Treffpunkt, équipe, Sakra, la
//  barre « läuft », puis les gestes : « 📍 Ich bin vor Ort » (ou « Vor Ort
//  seit … · pünktlich »), Route, Fahrgemeinschaft, Schicht-Chat ; après la
//  Schicht, « Zur Unterschrift · n » (ou « Alles unterschrieben »).
//  LE CHECK-IN N'EST PAS RÉÉCRIT : même porte que MaSonstigeAntraege
//  (`checkinBuchen` puis `statusMelden(…, "vorort")`), même clé, mêmes
//  gardes (seulement le jour de la Schicht ; rien en lecture seule).
// ============================================================
import { useEffect } from "react";
import { tt } from "../../../i18n.js";
import { treffpunktTeile, treffpunktRoute } from "../../../lib/treffpunkt.js";
import { useSonstigeAntraege } from "../../antraege/hooks.js";
import { puenktlichkeitInfo, checkinTagFehler } from "../../antraege/logic.js";
import { checkinAusfuehren } from "../checkin.js";
import { schichtPhase } from "../logic.js";
import { stilEinsetzen } from "../stil.js";
import BautagebuchKnopf from "../../bautagebuch/components/BautagebuchKnopf.jsx";   // T48

const uhr = (iso) => { const d = iso ? new Date(iso) : null; return d && !isNaN(d) ? d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) : ""; };

export function HeuteCheckin({ me, schicht, nurLesen = false, toast }) {
  const sa = useSonstigeAntraege();
  const ci = (sa.checkins || []).find((c) => c.zuweisungRef === schicht.ref) || null;
  const tagFehler = checkinTagFehler(schicht.dd, new Date(), schicht);   // X3 (corr-antraege) : la nuit d'hier pas finie pointe encore
  if (ci) {
    const p = puenktlichkeitInfo(ci.stufe);
    return <span className="mc-btn here" data-anker="heute.checkin.ok" role="status">✓ {tt("Vor Ort seit")} {uhr(ci.am)} · {tt(p.label)}</span>;
  }
  const check = () => checkinAusfuehren({ sa, me, schicht, nurLesen, tagFehler, toast });
  // viewAs (A 16:11Z) : en lecture seule, le geste est ABSENT, pas grisé.
  if (nurLesen) return null;
  return <button type="button" className="mc-btn gold" data-anker="heute.checkin" disabled={!!tagFehler || sa.laedt}
    title={tagFehler ? tt(tagFehler) : (sa.laedt ? tt("Wird geladen") : undefined)} onClick={check}>📍 {tt("Ich bin vor Ort")}</button>;
}

export default function HeuteHeld({ schicht, me, jetzt, nurLesen = false, toast, onFahrgemeinschaft, onChat, mitCheckin = true, zuUnterschrift = null, onUnterschrift = null, laeuftSeit = null }) {
  useEffect(() => { stilEinsetzen(); }, []);
  if (!schicht) return null;
  const ph = schichtPhase(schicht, jetzt || new Date());
  // P001-2 (zéro rouge 11.11) : l'accueil passe « läuft seit » (le compte de lage.naechste) — la nuit d'hier qui court se lit « Heute im Einsatz · läuft seit … » ; ailleurs « Läuft ».
  const kick = ph.phase === "vor" ? tt("Heute im Einsatz") : ph.phase === "laeuft" ? (laeuftSeit ? `${tt("Heute im Einsatz")} · ${tt("läuft seit")} ${laeuftSeit}` : tt("Läuft")) : tt("Schicht beendet");
  const tp = schicht.tp ? treffpunktTeile(schicht.tp) : null;
  const route = schicht.tp ? (tp && tp.url) || treffpunktRoute(schicht.tp) : null;
  return (
    <section className="mc-held" data-anker="heute.held" data-phase={ph.phase}>
      <div className="mc-k">{kick}</div>
      <h2>{schicht.von || "—"}{schicht.bis ? ` – ${schicht.bis}` : ""}</h2>
      <div className="mc-site">{schicht.baustelle || tt("Baustelle offen")}</div>
      <div className="mc-meta">
        {tp && tp.text && <span>📍 {tt("Treffpunkt")}: {tp.text}</span>}
        {schicht.team && schicht.team.length > 0 && <span>👥 {tt("mit")} {schicht.team.map((t) => t.name + (t.funktion ? ` (${t.funktion})` : "")).join(", ")}</span>}
        {schicht.binSakra ? <span>⭐ {tt("Du bist Sakra dieser Schicht")}</span> : schicht.sakra ? <span>⭐ {tt("Sakra")}: {schicht.sakra}</span> : null}
      </div>
      {ph.prozent > 0 && <div className="mc-bar" aria-hidden="true"><i style={{ width: ph.prozent + "%" }} /></div>}
      <div className="mc-acts">
        {ph.phase === "nach" && typeof zuUnterschrift === "number" && (zuUnterschrift > 0
          ? (onUnterschrift ? <button type="button" className="mc-btn gold" data-anker="heute.zur-unterschrift" onClick={onUnterschrift}>✍ {tt("Zur Unterschrift")} · {zuUnterschrift}</button> : null)
          : <button type="button" className="mc-btn" data-anker="heute.zur-unterschrift" disabled title={tt("Alles unterschrieben — nichts mehr offen")}>✓ {tt("Alles unterschrieben")}</button>)}
        {mitCheckin && ph.phase !== "nach" && <HeuteCheckin me={me} schicht={schicht} nurLesen={nurLesen} toast={toast} />}
        {route && ph.phase !== "nach" && <a className="mc-btn" data-anker="heute.route" href={route} target="_blank" rel="noreferrer">🗺 {tt("Route")}</a>}
        {onFahrgemeinschaft && <button type="button" className="mc-btn" data-anker="heute.fahrgemeinschaft" onClick={() => onFahrgemeinschaft(schicht)}>🚗 {tt("Fahrgemeinschaft")}</button>}
        <BautagebuchKnopf schicht={schicht} me={me} nurLesen={nurLesen} toast={toast} />{/* T48 : le Sakra seul, read_from doku:bautagebuch (AUS : rien) */}
        {onChat && <button type="button" className="mc-btn" data-anker="heute.schicht-chat" aria-label={tt("Schicht-Chat")} onClick={() => onChat(schicht)}>💬 {tt("Schicht-Chat")}</button>}
      </div>
    </section>
  );
}
