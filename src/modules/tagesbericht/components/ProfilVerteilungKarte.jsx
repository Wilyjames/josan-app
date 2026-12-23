// ============================================================
//  ZWILLING · « PROFIL-VERTEILUNG (v3) » DANS LE COCKPIT (M3-P3, 07.12, lot 3 profil ; M3-V3, 08.12 : v3 ; clé netz:profil_verteilung_1207).
//  Monté par NetzCockpit (UNE ligne) pour la Leitung seulement (profilVerteilungHier : clé, Steuerung, rôle) — même place et
//  même style que la Verteilung T16 (verteilungStil.jsx : ses styles sont repris tels quels).
//  Repliée : un titre, une phrase, « Vorschlag lesen » — AUCUN appel avant ce clic.
//   · « Vorschlag lesen » : UNE lecture (netz_profil_verteilung_lesen) ; illisible → « nicht gelesen », jamais « in Ordnung ».
//     Compteurs, puis par Ablauf : chaque étape avant → après (le serveur juge ; le client ne juge rien) ; la liste
//     « Nicht anwendbar » (fixe et vivante) avec sa raison ; les Hinweise.
//   · « Übernehmen » (Leitung) : exactement UN appel d'écriture (l'état lu), puis une relecture. Idempotent au serveur.
//   · « Zurücknehmen » : UN appel (la dernière version appliquée), puis une relecture.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { istFehler } from "../repository.js"; import { berlinTag } from "../../../lib/dates.js"; import { frage } from "../../../lib/frage.js"; import { auditFix1208An } from "../auditFix1208.js";   // M3 audit-fix 08.12 (24)
import { VERTEILUNG_STIL as S, VerteilungChevron as Chevron } from "../verteilungStil.jsx"; import { tiefZu } from "../../../lib/planspielRecht1223.js";
import { PROFIL_VERTEILUNG_TEXT as T, profilVerteilungRepository, profilVerteilungGrund, profilVerteilungZiel,
  profilVerteilungGruppen } from "../profilVerteilung.js";

const ZAEHLER = Object.freeze([["ablaeufe", "Abläufe"], ["profil", "Schritte mit Profil"], ["teile", "Schritte mit Teilen"], ["neu", "neuer Schritt"],
  ["anwendbar", "anwendbar"], ["schon", "schon so"], ["nicht_anwendbar", "nicht anwendbar"]]);
/** M3 audit-fix 08.12 (24) : l'instant du serveur (UTC) → le JOUR de Berlin, TT.MM.JJJJ (hier : les 10 premiers caractères UTC). */
const datumBerlin = (iso) => { const t = iso ? berlinTag(iso) : ""; return /^\d{4}-\d{2}-\d{2}$/.test(t) ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : ""; };
const ZUSTAND = Object.freeze({ schon: "schon so", gesperrt: "gesperrt", nicht_anwendbar: "nicht anwendbar" });

/** @param {{ repo?: object }} props  `repo` : bancs (sinon profilVerteilungRepository). */
export default function ProfilVerteilungKarte({ repo = profilVerteilungRepository } = {}) {
  const [lesung, setLesung] = useState(null);      // null = repliée ; { fehler } = nicht gelesen ; sinon la lecture du serveur
  const [laeuft, setLaeuft] = useState(false);
  const nurSehen = tiefZu(), [meldung, setMeldung] = useState(null);    // { text, fehler? }
  const [auf, setAuf] = useState(() => new Set());

  const laden = async (text = null) => {
    setLaeuft(true);
    const r = await Promise.resolve().then(() => repo.lesen()).catch(() => ({ fehler: "x", code: null }));
    setLesung(r && typeof r === "object" ? r : { fehler: "x", code: null });
    setMeldung(text);
    setLaeuft(false);
  };
  const fehlerText = (r, generisch) => (r && r.fehler && r.fehler !== "x" ? r.fehler : generisch);
  const uebernehmen = async () => {
    // M3 audit-fix 08.12 (24) : clé netz:audit_fix_1208 AN → une confirmation avant l'écriture (AUS : le geste d'hier, un clic)
    if (auditFix1208An() && !(await frage({ titel: tt(T.uebernehmen), text: `${anwendbar} ${tt("Schritte")} — ${tt("jetzt übernehmen?")}`, okLabel: tt(T.uebernehmen) }))) return;
    setLaeuft(true);
    const r = await Promise.resolve().then(() => repo.uebernehmen({ stand: lesung.stand })).catch(() => ({ fehler: "x", code: null }));
    if (istFehler(r) || !r || typeof r !== "object") { setMeldung({ text: fehlerText(r, "Nicht übernommen — bitte erneut versuchen."), fehler: true }); setLaeuft(false); return; }
    await laden({ text: r.unveraendert ? T.nichts : `Übernommen (Version ${r.version}): ${r.angewendet} Schritte in ${r.ablaeufe} Abläufen.` });
  };
  const zurueck = async (version) => {
    setLaeuft(true);
    const r = await Promise.resolve().then(() => repo.zurueck({ version })).catch(() => ({ fehler: "x", code: null }));
    if (istFehler(r) || !r || typeof r !== "object") { setMeldung({ text: fehlerText(r, "Nicht zurückgenommen — bitte erneut versuchen."), fehler: true }); setLaeuft(false); return; }
    await laden({ text: T.zurueckgenommen });
  };

  const offen = lesung !== null;
  const gelesen = offen && !istFehler(lesung) && lesung.an === true;
  const gruppen = gelesen ? profilVerteilungGruppen(lesung) : [];
  const z = gelesen && lesung.zaehler && typeof lesung.zaehler === "object" ? lesung.zaehler : {};
  const fest = gelesen && Array.isArray(lesung.nicht_anwendbar) ? lesung.nicht_anwendbar : [];
  const lebend = gelesen ? (lesung.elemente || []).filter((e) => e && (e.zustand === "gesperrt" || e.zustand === "nicht_anwendbar")) : [];
  const hinweise = gelesen && Array.isArray(lesung.hinweise) ? lesung.hinweise : [];
  const versionen = gelesen && Array.isArray(lesung.versionen) ? lesung.versionen : [];
  const anwendbar = Number(z.anwendbar) || 0;
  const namen = new Map(gruppen.map((g) => [g.id, g.name]));
  const umschalten = (id, o) => setAuf((x) => { const n = new Set(x); if (o) n.add(id); else n.delete(id); return n; });
  const zeile = (e, key) => (
    <li key={key} style={S.zeile} data-profil-verteilung-zeile={e.id} data-zustand={e.zustand || ""} data-grund={e.grund || ""}>
      <div style={S.fest}>
        <span style={S.schloss}><LinienIcon name={e.zustand === "anwendbar" ? "liste" : e.zustand === "schon" ? "check" : "schloss"} size={18} /></span>
        <span style={S.zeileText}>
          <span style={S.zeileKopf}>{e.nr ? `${e.nr}. ` : ""}{e.titel}{e.art === "neu" ? ` · ${tt("neuer Schritt")}` : ""}</span>
          <span style={S.zeileMeta}>{tt(profilVerteilungZiel(e.vorher))} → {tt(profilVerteilungZiel(e.nachher))}{ZUSTAND[e.zustand] ? ` · ${tt(ZUSTAND[e.zustand])}` : ""}</span>
          {typeof e.warum === "string" && e.warum ? <span className="tb-hinweis" style={S.muted} data-profil-verteilung-warum="">{tt(e.warum)}</span> : null}
          {e.zustand === "gesperrt" || e.zustand === "nicht_anwendbar" ? <span className="tb-hinweis" style={S.muted} data-profil-verteilung-bleibt="">{tt(profilVerteilungGrund(e))}</span> : null}
        </span>
      </div>
    </li>);
  return (
    <div style={S.karte} data-cockpit="profil-verteilung">
      <div style={S.kopf}>
        <h3 style={S.h}><span style={S.ic}><LinienIcon name="users" size={20} /></span>{tt(T.titel)}</h3>
        {offen ? <button type="button" className="tb-knopf" style={S.leise} data-profil-verteilung-geste="zu" disabled={laeuft}
          onClick={() => { setLesung(null); setMeldung(null); }}><LinienIcon name="kreuz" size={18} />{tt(T.zu)}</button> : null}
      </div>
      <p style={{ ...S.text, color: "var(--tx-body)" }}>{tt(T.was)}</p>
      {!offen ? (
        <button type="button" className="tb-knopf-prim" style={{ ...S.knopf, justifySelf: "start" }} disabled={laeuft}
          data-profil-verteilung-geste="lesen" onClick={() => laden()}><LinienIcon name="liste" size={18} />{tt(T.lesen)}</button>
      ) : null}
      {offen && !gelesen ? (
        <p className="tb-fehler" role="alert" data-profil-verteilung-nicht-gelesen="">{tt(T.titel)}: {tt(T.nicht_gelesen)}{lesung.fehler && lesung.fehler !== "x" ? ` — ${tt(lesung.fehler)}` : ""}</p>
      ) : null}
      {gelesen ? (
        <div style={{ display: "grid", gap: "var(--sp-3)", minWidth: 0 }} data-profil-verteilung="liste">
          <ul style={S.chips} data-profil-verteilung="zaehler">
            {ZAEHLER.map(([k, l]) => <li key={k} className="pa2-chip" style={S.chip} data-profil-verteilung-zahl={k}>{Number(z[k]) || 0} {tt(l)}</li>)}
          </ul>
          <p className="tb-hinweis" style={S.muted}>{tt(T.schutz)}</p>
          {gruppen.map((g) => {
            const istAuf = auf.has(g.id);
            const n = g.elemente.filter((e) => e.zustand === "anwendbar").length;
            return (
              <details key={g.id} style={S.teil} data-profil-verteilung-ablauf={g.id} open={istAuf} onToggle={(ev) => umschalten(g.id, ev.currentTarget.open)}>
                <summary style={S.summary}>
                  <span style={{ ...S.chevron, transform: istAuf ? "rotate(90deg)" : "none" }}><Chevron size={18} /></span>
                  <h4 style={S.h4}>{g.name}</h4>
                  <span className="pa2-chip" style={{ ...S.zahlChip, whiteSpace: "nowrap", flex: "0 0 auto" }}>{n} / {g.elemente.length}</span>
                </summary>
                <ul style={S.liste}>{g.elemente.map((e) => zeile(e, e.id))}</ul>
              </details>
            );
          })}
          {fest.length || lebend.length ? (
            <details style={S.teil} data-profil-verteilung="nicht-anwendbar" open={auf.has("::nicht")} onToggle={(ev) => umschalten("::nicht", ev.currentTarget.open)}>
              <summary style={S.summary}>
                <span style={{ ...S.chevron, transform: auf.has("::nicht") ? "rotate(90deg)" : "none" }}><Chevron size={18} /></span>
                <h4 style={S.h4}>{tt(T.nicht_anwendbar)}</h4>
                <span className="pa2-chip" style={{ ...S.zahlChip, whiteSpace: "nowrap", flex: "0 0 auto" }}>{fest.length + lebend.length}</span>
              </summary>
              <ul style={S.liste}>
                {fest.map((e) => zeile({ ...e, nr: null, titel: `${namen.get(e.ablauf_id) || e.ablauf_id} · ${e.nr}. ${e.titel} (${e.vorschlag})`, zustand: "nicht_anwendbar", vorher: null,
                  nachher: e.teile ? { teile: e.teile } : { profil: e.profil } }, `fest:${e.id}`))}
                {lebend.map((e) => zeile({ ...e, nr: null, titel: `${e.ablauf_name || e.ablauf_id} · ${e.nr}. ${e.titel}` }, `lebend:${e.id}`))}
              </ul>
            </details>
          ) : null}
          {hinweise.length ? (
            <section style={{ ...S.gruppe, gap: "var(--sp-2)" }} data-profil-verteilung="hinweise">
              <h4 style={S.h4}>{tt(T.hinweise)}</h4>
              {hinweise.map((h) => <p key={h.id} className="tb-hinweis" style={S.muted}>{h.text}</p>)}
            </section>
          ) : null}
          <p className="tb-hinweis" style={S.muted}>{tt(nurSehen || T.leitung)}</p>
          <div style={S.gesten}>
            {nurSehen ? null : <button type="button" className="tb-knopf-prim" style={S.knopf} disabled={laeuft || !anwendbar} title={!anwendbar ? tt(T.nichts) : undefined}
              data-profil-verteilung-geste="uebernehmen" onClick={uebernehmen}><LinienIcon name="check" size={18} />{tt(T.uebernehmen)} ({anwendbar})</button>}
          </div>
          {versionen.length ? (
            <section style={{ ...S.teil, display: "grid" }} data-profil-verteilung="versionen">
              <h4 style={{ ...S.h4, padding: "var(--sp-3)" }}>{tt(T.versionen)}</h4>
              <ul style={S.liste}>
                {versionen.map((v) => (
                  <li key={v.version} style={S.versionZeile} data-profil-verteilung-version={v.version} data-gilt={v.gilt === true ? "ja" : "nein"}>
                    <p style={{ ...S.versionText, margin: 0 }}><span style={S.zeileKopf}>{tt("Version")} {v.version}</span>
                      <span style={S.zeileMeta}>{v.art === "zurueck" ? `${tt("zurückgenommen")}: ${tt("Version")} ${v.zurueck_auf}` : `${v.anzahl} ${tt("Schritte")} · ${v.ablaeufe} ${tt("Abläufe")}`} · {datumBerlin(v.geaendert_am)}</span></p>
                    {v.zuruecknehmbar === true && !nurSehen ? <button type="button" className="tb-knopf" style={S.knopf} disabled={laeuft} data-profil-verteilung-geste="zurueck"
                      onClick={() => zurueck(v.version)}><LinienIcon name="zurueck" size={18} />{tt(T.zurueck)}</button> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}
      {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-hinweis"} role={meldung.fehler ? "alert" : "status"} data-profil-verteilung-meldung="">{tt(meldung.text)}</p> : null}
    </div>
  );
}
