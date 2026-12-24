// ============================================================
//  08.11.2026 · LAUF 4 · B1-r3 — Team MA · « Für dich · Offen », sur la PALETTE MA (suite du rejet C.rel-k4, M1).
//  Composants de la palette : .mx-tph, .mx-tl-head, .mx-tseg (+ .mx-team-seg2), .mx-sec-h, .mx-task (.mx-tic, .mx-tx,
//  .mx-due .u), .mx-chk (Checkliste), .mx-btn, .mx-allok, .mx-tempty. Aucune feuille de team.html, aucune couleur écrite.
//  Données : useTeamFuerDich (teamLeser) ; Nur-Ansicht = « In der Ansicht nicht verfügbar », aucun bouton actif.
// ============================================================
import { useState } from "react";
import "./team-b1.css";
import "./team-kontrast-1111.css";   // W3-ma (M3.css-ma, 11.11) : contraste et cibles — team-b1.css est à sa borne 79/80
import I from "./Ikon.jsx";
import { P, HAKEN } from "./teamIkonen.js";
import TeamKopf from "./TeamKopf.jsx"; import { knopfFuerTyp, maKnoepfeAn, themaVonTyp } from "../maHeute/knoepfe1224.js"; import LoesKnopf, { LoesFuss } from "../maHeute/components/LoesKnopf.jsx"; import { NichtGeladen } from "../ma-design/NichtGeladen.jsx"; import { TAUSCH_GESPERRT_TEXT } from "./tauschGesperrt.js";   // n°301
const GRUND_SENDET = "Wird gerade gesendet …";

const TIC = { tausch: ["var(--st-info)", "var(--mx-info-fl)"], dringend: ["var(--st-gefahr)", "var(--st-gefahr-fl)"], sonst: ["var(--mx-gold-tief)", "var(--st-warn-fl)"] };
const tic = (k) => { const [c, s] = TIC[k] || TIC.sonst; return { "--c": c, "--c-s": s }; };

function Antwort({ id, ja, nein, sendet, nurLesen, jaText = "Annehmen", neinText = "Ablehnen" }) {
  if (nurLesen) return null;   // B1-r8 (règle viewAs de A) : absente en Nur-Ansicht, jamais grisée
  const zu = !!sendet[id];
  const grund = zu ? GRUND_SENDET : "";
  return (
    <span className="mx-acts mx-team-antwort">
      <button type="button" className="mx-btn sm pri" data-a="w-ja" data-v={id} disabled={zu} title={zu ? grund : ""} aria-busy={!!sendet[id]} onClick={ja}>{jaText}</button>
      <button type="button" className="mx-btn sm" data-a="w-nein" data-v={id} disabled={zu} title={zu ? grund : ""} aria-busy={!!sendet[id]} onClick={nein}>{neinText}</button>
    </span>
  );
}

export default function TeamFuerDich({ daten = null, sendet = {}, zahlen = {}, gesendet = null, nurLesen = false, hinweise = [], hinweiseFehlen = null, status = null, onHinweis = null,
  onZurueck = () => {}, onTab = () => {}, onSeg = () => {}, onAntraege = () => {}, onZiel = () => {},
  onTausch = () => {}, onTs1 = () => {}, onCheckliste = () => {}, onNeu = null, onGesehen = null }) {
  const [auf, setAuf] = useState(null);
  const [haken, setHaken] = useState({});
  const kopf = <TeamKopf zahlen={zahlen} seg2="open" offen={daten && !daten.laedt && !(daten.fehler && !daten.n) ? daten.n : null} gesendet={gesendet} nurLesen={nurLesen}
    onZurueck={onZurueck} onTab={onTab} onSeg={onSeg} onAntraege={onAntraege} />;
  if (!daten) {
    return (<div className="mx-tph mx-team" data-anker="ma-team-b1.fuer-dich">{kopf}
      <div className="mx-tl-body"><div className="mx-tempty"><I d={P.chat} /><b>{"In der Ansicht nicht verfügbar"}</b>
        <small>{"Für dich zeigt nur dem angemeldeten Mitarbeiter seine offenen Punkte."}</small></div></div></div>);
  }
  const tippen = (k) => {
    if (k.punkte.length) { setAuf(auf === k.id ? null : k.id); setHaken((h) => (h[k.id] ? h : { ...h, [k.id]: new Set(k.erledigtePunkte) })); return; }
    if (k.ziel) onZiel(k.ziel, k);
  };
  const umschalten = (id, i) => setHaken((h) => { const n = new Set(h[id] || []); n.has(i) ? n.delete(i) : n.add(i); return { ...h, [id]: n }; });
  return (
    <div className="mx-tph mx-team" data-anker="ma-team-b1.fuer-dich">
      {kopf}
      <div className="mx-tl-body">
        {/* FIX-TEAM 09.11 · AUDIT B3 (A 00:35Z) : « Mein Status » de l'ancien MaChat (ChatStatus.MeinStatus → statusRepository.setzen),
            en tête de Für dich — le coin personnel du MA. Le composant se tait seul en Nur-Ansicht et sans compte MA. */}
        {status && <div className="mx-team-status" data-anker="ma-team-b1.status">{status}</div>}
        {daten.n === 0 && !daten.laedt && !daten.fehler && !hinweiseFehlen && (
          <div className="mx-allok"><span className="mx-tic"><I d={HAKEN} /></span><span><b>{"Alles erledigt im Team"}</b><small>{"Deine Schichten bestätigst du im Plan."}</small></span></div>
        )}
        {/* mod-mateam 2 : avant la première lecture et après un échec, l'écran le DIT (avant : « Alles erledigt » dans les deux cas) */}
        {daten.laedt && <div className="mx-sysm" role="status" data-anker="ma-team-b1.fuer-dich-laedt">{"Wird geladen …"}</div>}
        {daten.fehler && (
          <p className="mx-team-fehler" role="alert" data-anker="ma-team-b1.fuer-dich-fehler">{"Deine offenen Punkte konnten nicht vollständig geladen werden. Prüfe die Verbindung."}
            {onNeu && <>{" "}<button type="button" className="mx-btn sm" data-a="w-neu-laden" onClick={onNeu}>{"Erneut versuchen"}</button></>}</p>
        )}{daten.tauschGesperrt && <p className="mx-sysm" role="status">{TAUSCH_GESPERRT_TEXT}</p>}{/* n°301 : la lecture Tausch refusée (403) se dit, sans « Prüfe die Verbindung » (team:tausch_403_text_1121) */}
        {daten.ts1.length > 0 && (<>
          <div className="mx-sec-h"><h3>{"Schichttausch · deine Zusage"}</h3><small>{daten.ts1.length}</small></div>
          {daten.ts1.map((a) => (
            <div className="mx-task mx-team-frage" key={a.id} data-anker="ma-team-b1.ts1" data-v={a.id}>
              <span className="mx-tic" style={tic("tausch")}><I d={P.antrag} /></span>
              <span className="mx-tx"><b>{`Tausch-Anfrage von ${a.von}`}</b><small>{[a.schicht, a.grund].filter(Boolean).join(" · ")}</small>
                <Antwort id={a.id} sendet={sendet} nurLesen={nurLesen} jaText="Zusagen" neinText="Absagen" ja={() => onTs1(a, "ja")} nein={() => onTs1(a, "nein")} />
              </span>
            </div>
          ))}
        </>)}
        {daten.tausch.length > 0 && (<>
          <div className="mx-sec-h"><h3>{"Tausch an mich"}</h3><small>{daten.tausch.length}</small></div>
          {daten.tausch.map((t) => (
            <div className="mx-task mx-team-frage" key={t.id} data-anker="ma-team-b1.tausch" data-v={t.id}>
              <span className="mx-tic" style={tic("tausch")}><I d={P.antrag} /></span>
              <span className="mx-tx"><b>{t.von || t.titel}</b><small>{[t.schicht, t.grund].filter(Boolean).join(" · ")}</small>
                <Antwort id={t.id} sendet={sendet} nurLesen={nurLesen} ja={() => onTausch(t, true)} nein={() => onTausch(t, false)} />
              </span>
            </div>
          ))}
        </>)}
        {daten.gruppen.map((g) => (
          <section key={g.gruppe} data-gruppe={g.gruppe}>
            <div className="mx-sec-h"><h3 className={g.gruppe === "dringend" ? "mx-b2-gefahr" /* B1-r8 : même règle que team-b2.css (.maapp .mx-team, --st-gefahr) */ : undefined}>{g.label}</h3><small>{g.karten.length}</small></div>
            {g.karten.map((k) => (
              <div key={k.id}>
                <button type="button" className="mx-task" data-a="w-task" data-v={k.id} data-typ={k.typ}
                  aria-expanded={k.punkte.length ? auf === k.id : undefined} onClick={() => tippen(k)}>
                  <span className="mx-tic" style={tic(k.dringend || k.ueberfaellig ? "dringend" : "sonst")}><I d={HAKEN} /></span>
                  <span className="mx-tx"><b>{k.titel}</b><small>{k.von}{k.text ? " · " + k.text : ""}</small></span>
                  {k.etikett && <span className={k.ueberfaellig || k.dringend ? "mx-due u" : "mx-due"}>{k.etikett}</span>}
                </button>
                {/* rev-mateam (F24) : une « Erinnerung » n'avait aucun geste (le tap ne faisait rien, elle finissait « überfällig ») → « Gesehen »
                    (team_anforderung_antworten(id, {}), 260100). `k.gesehen` (revue anforderungen) ou, avant elle, le type. */}
                {!nurLesen && !k.jaNeinWorte && !k.punkte.length && !k.gesehen && k.typ !== "erinnerung" && maKnoepfeAn() && knopfFuerTyp(k.typ, { tuer: k.ziel ? () => onZiel(k.ziel, k) : null }) && <LoesFuss><LoesKnopf k={knopfFuerTyp(k.typ, { tuer: k.ziel ? () => onZiel(k.ziel, k) : null })} onGetan={onNeu} /></LoesFuss>}{!nurLesen && onGesehen && (k.gesehen || k.typ === "erinnerung") && <button type="button" className="mx-btn sm pri" data-anker="ma-team-b1.gesehen" data-v={k.id}
                  disabled={!!sendet[k.id]} title={sendet[k.id] ? GRUND_SENDET : ""} onClick={() => onGesehen(k)}>{"Gesehen"}</button>}{/* 24.12. : « Kannst du einspringen? », Ja oder Nein gleich hier */}{k.jaNeinWorte && onGesehen && <div className="mx-team-liste"><Antwort id={k.id} sendet={sendet} nurLesen={nurLesen} jaText={k.jaNeinWorte[0]} neinText={k.jaNeinWorte[1]} ja={() => onGesehen(k, { ja: true })} nein={() => onGesehen(k, { ja: false })} /></div>}
                {k.punkte.length > 0 && auf === k.id && (
                  <div className="mx-team-liste">
                    {k.punkte.map((p, i) => (
                      nurLesen ? <span className="mx-chk" key={i}><i><I d={HAKEN} /></i><span>{p}</span></span> : <button type="button" className="mx-chk" key={i} aria-pressed={(haken[k.id] || new Set()).has(i) ? "true" : "false"}
                        onClick={() => umschalten(k.id, i)}><i><I d={HAKEN} /></i><span>{p}</span></button>
                    ))}
                    {!nurLesen && <button type="button" className="mx-btn sm pri" data-a="w-senden" data-v={k.id} disabled={!!sendet[k.id]} title={sendet[k.id] ? GRUND_SENDET : ""}
                      onClick={() => onCheckliste(k, [...(haken[k.id] || [])].sort((a, b) => a - b))}>{"Senden"}</button>}
                  </div>
                )}
              </div>
            ))}
          </section>
        ))}
        {/* FIX-TEAM 09.11 (Proprietaire : la pilule Mitteilungen disparaît, Team la remplace) : les avis du MA (cloche) vivent ici, rien de perdu */}
        {hinweiseFehlen && !hinweiseFehlen.laedt && <NichtGeladen was="mitteilungen" onErneut={hinweiseFehlen.neu} className="mx-tempty mx-nichtgeladen" />}
        {hinweise.length > 0 && (<section data-gruppe="hinweise" data-anker="ma-team-b1.hinweise">
          <div className="mx-sec-h"><h3>{"Hinweise"}</h3><small>{hinweise.length}</small></div>
          {hinweise.map((r) => (
            // FIX-TEAM 09.11 (audit G4) : la ligne se touche (cible + lu) ; sans geste branché elle reste une ligne
            <div key={r.id} className={r.ungelesen ? "mx-trow mx-team-unread" : "mx-trow"} data-anker="ma-team-b1.mitteilung" data-stelle={r.stelle || undefined}
              {...(onHinweis ? { role: "button", tabIndex: 0, "data-a": "w-hinweis", "data-v": r.nid != null ? String(r.nid) : undefined,
                onClick: () => onHinweis(r), onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onHinweis(r); } } } : {})}>
              {/* FIX-TEAM 09.11 (point 7) : la couleur et le pictogramme de la Stelle (table partagée) ; sinon la cloche bleue */}
              {r.stelle ? <span className="mx-cav" data-ikone={r.motiv} style={{ "--c": r.farbe }}><I d={r.ikone} /></span>
                : <span className="mx-cav mx-team-c-info"><I d={P.glocke} /></span>}
              <span className="mx-tx"><span className="mx-l1"><b>{r.titel}</b><small className={r.ungelesen ? "mx-team-neu" : undefined}>{r.zeit}</small></span><span className="mx-l2"><span>{r.vorschau}</span></span>{!nurLesen && r.ungelesen && maKnoepfeAn() && themaVonTyp(r.typ) ? <LoesFuss innen><LoesKnopf k={knopfFuerTyp(r.typ, { tuer: onHinweis ? () => onHinweis(r) : null })} /></LoesFuss> : null}</span>
            </div>))}
        </section>)}
      </div>
    </div>
  );
}
