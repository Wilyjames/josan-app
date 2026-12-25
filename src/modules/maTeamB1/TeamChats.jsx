// ============================================================
//  08.11.2026 · LAUF 4 · B1-r2 — Team MA · « Chats », sur la PALETTE MA (rejet C.rel-k4, M1/M2).
//  Construit avec les composants mx- de la palette (src/styles/ma-app.js, section « Team ») :
//  .mx-tph, .mx-tl-head + .mx-einr, .mx-tseg, .mx-hero (+ .mx-btn), .mx-trow (.mx-cav, .mx-l1/.mx-l2, .mx-ub),
//  .mx-trow.arch, bureau .mx-tdk (.mx-tl | .mx-tc, .mx-tempty). Ce que la palette n'a pas (bandeau push,
//  pied du héros, bouton flottant) : team-b1.css, écrit à la main, jetons MA seulement.
//  Aucune feuille de team.html. Données : chatsZeilen.js (inchangé) ; comportements : props.
// ============================================================
import { abteilungWofuer } from "../ma-design/infoSatz.js";
import SchnellMelden from "./SchnellMelden.jsx"; import { useState } from "react"; import { useWurzelMarke } from "../gemeinsam/wurzelMarke.js";
import "./team-b1.css";
import "./team-kontrast-1111.css";   // W3-ma (M3.css-ma, 11.11) : contraste et cibles — team-b1.css est à sa borne 79/80
import { ABTEILUNG_IKONEN, ABTEILUNG_IKONE_LEER } from "../../lib/abteilungIkonen.js";
import I from "./Ikon.jsx";
import AntraegeKnopf from "./AntraegeKnopf.jsx";
import TeamVollbildKnopf from "./TeamVollbild.jsx";   // MA-13 : « ⤢ Vollbild » au bureau
import { verzeichnisZeilen, sucheTrifft } from "./chatsZeilen.js";
import { heldFuss } from "./heldImmer.js"; import { NichtGeladen } from "../ma-design/NichtGeladen.jsx"; import { planNeuLesen } from "../../lib/planUngelesen.js";
import { P, IKONE, HAKEN } from "./teamIkonen.js";
import { PRAESENZ_FEHLT } from "../maHeute/praesenzUngelesen.js";
import { fadenFarben } from "./fadenFarbe.js";   // MA-13 (Proprietaire : « multicolore j'ai dit ») : deux teintes par fil, stables

// teintes d'avatar : jetons --mx-team-* posés par la coque (A1) ; gruppe et brett restent sur les jetons MA
const SUCHE = "M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5-5-5Zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Z";
const ZURUECK = "M15.4 7.4 14 6l-6 6 6 6 1.4-1.4-4.6-4.6 4.6-4.6Z";
// FIX-TEAM 09.11 (passe sombre) : groupe et Brett lisent la table partagée — --tx-muted / --mx-avatar-neu devenaient pâles en sombre (2,5 / 2,1:1)
const AB = { direkt: "var(--mx-team-alle)", bau: "var(--mx-team-bau)", alle: "var(--mx-team-alle)", gruppe: ABTEILUNG_IKONE_LEER.farbe, unterweisung: "var(--mx-team-unterweisung)", sakra: "var(--mx-team-sakra)", brett: ABTEILUNG_IKONEN.brett.farbe };

const WAEHLE = (
  <div className="mx-tempty">
    <I d={P.chat} />
    <b>{"Wähle einen Chat"}</b>
    <small>{"Baustellen, Abteilungen und Kanäle. Mit ＋ Anträge & Belege gehen Anträge, Belege und Nachweise direkt an die richtige Abteilung."}</small>
  </div>
);

/** FIX-TEAM 09.11 (finesse bureau) : le volet droit de Für dich / Gesendet quand aucun fil n'est ouvert. */
export function FuerDichRechts() {
  return (
    <div className="mx-tempty" data-anker="ma-team-b1.fuer-dich-rechts">
      <I d={P.stern} />
      <b>{"Für dich"}</b>
      <small>{"Offene Punkte, Hinweise und deine gesendeten Anträge stehen links. Ein Hinweis öffnet direkt die richtige Stelle."}</small>
    </div>
  );
}

// FIX-TEAM 09.11 · ORDRE DE PROPRIETAIRE (A 00:31Z, point 6) : au bureau, sans chantier aujourd'hui, le volet droit est un
// accueil qui reprend la carte verte (le jour, le prochain Einsatz) et mène au Chat de la Disposition ; sinon « Wähle einen Chat ».
function Willkommen({ held, onOeffne }) {
  if (!held || !held.keinEinsatz) return WAEHLE;
  return (
    <div className="mx-tempty" data-anker="ma-team-b1.willkommen">
      <I d={P.chat} />
      <b>{`${held.datum ? held.datum + " · " : ""}${held.titel}`}</b>
      <small>{held.ort}</small>
      <button type="button" className="mx-einr" data-a="w-open" data-v="dispo" onClick={() => onOeffne({ art: "dispo" })}>{"Chat Disposition"}</button>
    </div>
  );
}

// KOMM-12 (Proprietaire) : « dans Team, le Baustelle du jour doit être mis en exergue » — la ligne du fil du chantier du héros
// (même fil, ou — monde palette, ids de démo — même titre de chantier)
const norm = (x) => String(x || "").trim().toLowerCase();
const istHeute = (r, held) => !!(r && held && !held.keinEinsatz && r.art === "bau"
  && ((r.konvId && r.konvId === held.konvId) || (norm(held.titel) && norm(r.titel) === norm(held.titel))));

function Zeile({ r, onOeffne, heute = false }) {
  const soft = r.art === "abt" || r.art === "dispo";
  const { c, c2 } = fadenFarben(r, AB);
  return (
    <button type="button" className={r.ungelesen > 0 ? "mx-trow mx-team-unread" : "mx-trow"} data-a="w-open" data-v={r.id} data-heute={heute ? "" : undefined} onClick={() => onOeffne(r)} style={{ "--c": c, "--c2": c2 }}>
      <span className="mx-cav" data-ikone={soft ? r.motiv : undefined} style={{ "--c": c, "--c2": c2 }}>
        {r.bild ? <img className="mx-cav-bild" src={r.bild} alt="" /> : <I d={soft && r.ikone ? r.ikone : IKONE[r.art] || IKONE.gruppe} />}
      </span>
      <span className="mx-tx">
        <span className="mx-l1"><b>{r.titel}{heute && <em className="mx-team-heute" data-anker="ma-team-b1.heute">{"Heute"}</em>}</b><small className={r.ungelesen > 0 ? "mx-team-neu" : undefined}>{r.zeit}</small></span>
        <span className="mx-l2">
          {r.bestaetigt ? <span className="mx-okl" data-anker="ma-team-b1.unterweisung-bestaetigt"><I d={HAKEN} />{"Unterweisung bestätigt"}</span>
            : <span>{r.eigene && <I d={HAKEN} className={r.vonAllen ? "mx-i mx-team-haken mx-team-allegelesen" : "mx-i mx-team-haken"} data-anker={r.vonAllen ? "ma-team-b1.von-allen-gelesen" : "ma-team-b1.eigene"} />}{r.vorschau}</span>}
          {r.ungelesen > 0 && <i className={r.dringend ? "mx-ub mx-team-dringend" : "mx-ub"}>{r.ungelesen}</i>}
        </span>
      </span>
    </button>
  );
}

export default function TeamChats({ zeilen = [], mitteilungen = [], mitteilungenFehlen = null, zahlen = {}, held = null, pushAus = false, nurLesen = false, tab = "list",
  onOeffne = () => {}, onTab = () => {}, onCheckin = () => {}, onNeu = () => {}, onAntraege = () => {}, onEinschalten = () => {}, onSpaeter = () => {},
  breit = false, rechts = null, antraegeOffen = 0, vb = null, einreichen = null, onBlatt = null }) { const dkMarke = useWurzelMarke("data-mx-team-dk", null, ".maapp"); /* M3 12.11 PR-verw-l-06 : .maapp:has(.mx-team-dk)>:not(…) → .maapp[data-mx-team-dk]>:not(…) */
  const z = { chats: 0, fuerDich: 0, mitteilungen: 0, archiviert: 0, ...zahlen };
  // FIX-TEAM 09.11 · AUDIT DE PARITÉ G2 (A 00:35Z) : la recherche de l'ancien MaChat (TeamSuche + teamHeld.trifft) —
  // Baustelle, Kolleg:in ou Abteilung ; elle filtre les fils ET l'annuaire, l'état vide le dit.
  const [suche, setSuche] = useState("");
  const verzeichnis = verzeichnisZeilen(zeilen).filter((r) => sucheTrifft(suche, r));
  const fuss = held ? heldFuss({ offen: held.offen, ueberfaellig: held.ueberfaellig, antraegeOffen, unbekannt: held.unbekannt }) : null;
  const IK = { list: P.chat, todo: P.stern, bell: P.glocke, antr: P.plus };
  const seg = [["list", "Chats", z.chats], ["todo", "Für dich", z.fuerDich], ["antr", "Anträge", 0]];   // FIX-TEAM 09.11 (Proprietaire : « Mitteilungen löschen partout, Team le remplace ») : plus de pilule Mitteilungen ; ses lignes sont dans Für dich (Hinweise)
  const liste = (
    <div className="mx-tph mx-team">
      {/* MA-13 : la barre de la colonne — « Anträge & Belege » (rendu ici en plein écran, l'en-tête de page étant masqué)
          et le geste du plein écran, toujours à la même place dedans et dehors. Vide (téléphone) : elle disparaît. */}
      <div className="mx-team-kopfblock">
      <div className="mx-team-leiste">
        <AntraegeKnopf onAntraege={onAntraege} nurLesen={nurLesen} inline={!!(vb && vb.an)} />
        {vb && <TeamVollbildKnopf {...vb} stelle="liste" />}
      </div>
      <div className="mx-tseg" role="group" aria-label="Team">
        {seg.map(([v, l, n]) => (
          <button type="button" key={v} data-a="w-tab" data-v={v} aria-pressed={tab === v ? "true" : "false"} onClick={() => onTab(v)}>
            <span className="mx-team-tabik"><I d={IK[v]} /></span>{l}{n > 0 && <i>{n}</i>}
          </button>
        ))}
      </div>
      </div>
      <div className="mx-tl-body">
        {tab === "bell" ? (mitteilungen.length
          ? mitteilungen.map((m) => (
            <div key={m.id} className={m.ungelesen ? "mx-trow mx-team-unread" : "mx-trow"} data-anker="ma-team-b1.mitteilung">
              <span className="mx-cav mx-team-c-info"><I d={P.glocke} /></span>
              <span className="mx-tx"><span className="mx-l1"><b>{m.titel}</b><small className={m.ungelesen ? "mx-team-neu" : undefined}>{m.zeit}</small></span><span className="mx-l2"><span>{m.vorschau}</span></span></span>
            </div>))
          : mitteilungenFehlen ? (mitteilungenFehlen.laedt ? <div className="mx-sysm" role="status">{"Wird geladen …"}</div> : <NichtGeladen was="mitteilungen" onErneut={mitteilungenFehlen.neu} className="mx-tempty mx-nichtgeladen" />) : <div className="mx-tempty"><I d={P.glocke} /><b>{"Keine Mitteilungen"}</b></div>)
        : tab === "archive" ? (<>
          <button type="button" className="mx-trow arch" data-a="w-tab" data-v="list" data-anker="ma-team-b1.archiv-zurueck" onClick={() => onTab("list")}>
            <I d={ZURUECK} /><span className="mx-tx"><b>{"Archiviert"}</b></span><small>{z.archiviert}</small>
          </button>
          {zeilen.filter((r) => r.archiviert).map((r) => <Zeile key={r.id} r={r} onOeffne={onOeffne} />)}
        </>) : (<>
        {held && (
          <div className="mx-hero mx-team-held">
            <button type="button" className="mx-team-held-kopf" data-a="w-open" data-v={held.keinEinsatz ? "dispo" : held.konvId} onClick={() => onOeffne(held.keinEinsatz ? { art: "dispo" } : { art: "bau", konvId: held.konvId })}>
              <span className="mx-k">{held.keinEinsatz ? held.datum : held.zeit ? `Heute · ${held.zeit}` : "Heute"}</span>
              <h2>{held.titel}</h2>
              <span className="mx-site">{held.ort}</span>
            </button>
            {held.unklar && !nurLesen && !held.keinEinsatz ? <p className="mx-site" data-anker="team.praesenz-fehlt" role="status">{PRAESENZ_FEHLT}</p> : null}
            <div className="mx-acts">
              {held.planFehlt && <button type="button" className="mx-btn gold" data-anker="ma-team-b1.plan-neu" onClick={() => planNeuLesen()}>{"Erneut laden"}</button>}
              {!nurLesen && !held.keinEinsatz && <button type="button" className={held.da ? "mx-btn here" : "mx-btn gold"} data-a="w-checkin" onClick={onCheckin} disabled={held.da || held.busy || !!held.frueh}
                title={held.da ? "Du bist für heute schon vor Ort gemeldet." : held.frueh ? held.frueh.text : held.busy ? "Die Meldung wird gerade gesendet …" : ""}>
                <I d={P.haus} />{held.da ? "Vor Ort gemeldet" : held.frueh ? `Beginn ${held.frueh.beginn}` : held.unklar ? "Erneut laden" : "Ich bin da"}
              </button>}
              {held.keinEinsatz ? <button type="button" className="mx-btn glass" data-a="w-open" data-v="dispo" onClick={() => onOeffne({ art: "dispo" })}>{"Chat Disposition"}</button>
                : <button type="button" className="mx-btn glass" data-a="w-open" data-v={held.konvId} onClick={() => onOeffne({ art: "bau", konvId: held.konvId })}><I d={P.chat} />{"Chat"}</button>}
            </div>
            {/* FIX-TEAM 09.11 (ordre de Proprietaire, maquette) : le pied est TOUJOURS là — offene Punkte, sinon Anträge en attente, sinon « Keine offenen Punkte » */}
            {fuss && (
              <button type="button" className="mx-team-held-fuss" data-a="w-tab" data-v="todo" data-anker="ma-team-b1.held-fuss" onClick={() => onTab("todo")}>
                {fuss.zahl > 0 && <i className="mx-ub">{fuss.zahl}</i>}<span>{fuss.text}{fuss.text === "Keine offenen Punkte" ? " im Team" : "" /* MA-1 : ce pied ne compte que Team ; Plan a sa pastille */}</span>
                {fuss.ueberfaellig > 0 && <em className="mx-team-ueber">{`${fuss.ueberfaellig} überfällig`}</em>}
                <span aria-hidden="true">{"›"}</span>
              </button>
            )}
          </div>
        )}
        {!nurLesen && <SchnellMelden einreichen={einreichen} onBlatt={onBlatt} />}
        {/* FIX-TEAM 09.11 (APRÈS-A, A 00:17Z) : le bandeau Benachrichtigungen reste, discret, SOUS la carte verte */}
        {pushAus && (
          <div className="mx-team-push" role="status">
            <span className="mx-team-push-ic"><I d={P.glocke} /></span>
            <span className="mx-tx"><b>{"Benachrichtigungen aus"}</b><small>{"Damit du nichts verpasst"}</small></span>
            <button type="button" className="mx-btn sm pri" data-a="w-enable" onClick={onEinschalten}>{"Einschalten"}</button>
            <button type="button" className="mx-ib0" data-a="w-later" aria-label="Später" onClick={onSpaeter}><I d={P.x} /></button>
          </div>
        )}
        {z.archiviert > 0 && (
          <button type="button" className="mx-trow arch" data-a="w-tab" data-v="archive" onClick={() => onTab("archive")}>
            <I d={P.archiv} /><span className="mx-tx"><b>{"Archiviert"}</b></span><small>{z.archiviert}</small>
          </button>
        )}
        <label className="mx-team-suche" data-anker="ma-team-b1.suche">
          <I d={SUCHE} />
          <input type="search" value={suche} placeholder={"Baustelle, Kolleg:in oder Abteilung suchen"} aria-label={"Suchen"} onChange={(e) => setSuche(e.target.value)} />
          {suche && <button type="button" className="mx-ib0" data-a="w-suche-leer" aria-label={"Suche leeren"} onClick={() => setSuche("")}><I d={P.x} /></button>}
        </label>
        {zeilen.filter((r) => !r.archiviert && !r.leer && sucheTrifft(suche, r)).map((r) => <Zeile key={r.id} r={r} onOeffne={onOeffne} heute={istHeute(r, held)} />)}
        {suche && !zeilen.some((r) => !r.archiviert && !r.leer && sucheTrifft(suche, r)) && !verzeichnis.length && (
          <div className="mx-sysm" data-anker="ma-team-b1.suche-leer">{`Nichts gefunden für „${suche.trim()}“.`}</div>)}
        {/* FIX-TEAM 09.11 (ordre de Proprietaire) : ENSUITE l annuaire des services qu il peut contacter, meme sans message — une carte soignee, pas des fils vides */}
        {verzeichnis.length > 0 && (<section data-anker="ma-team-b1.abteilungen">
          <div className="mx-sec-h"><h3>{"Abteilungen"}</h3></div>
          <div className="mx-card mx-rows">
            {verzeichnis.map((r) => (
              <button type="button" key={r.id} className="mx-row" data-a="w-open" data-v={r.id} data-verz="1" onClick={() => onOeffne(r)} style={{ "--c": r.farbe }}>
                <span className="mx-cav" data-ikone={r.motiv} style={{ "--c": r.farbe }}><I d={r.ikone || IKONE.gruppe} /></span>
                <span className="mx-tx"><b>{r.titel}</b><small>{r.art === "dispo" ? "Einsatzplan, Schichten, Verfügbarkeit" : abteilungWofuer(r.schluessel)}</small></span>
                {r.ungelesen > 0 && <i className="mx-ub">{r.ungelesen}</i>}
              </button>
            ))}
          </div>
        </section>)}
        </>)}
      </div>
      {!nurLesen && <button type="button" className="mx-team-fab" data-a="w-sheet" data-v="neu" onClick={onNeu} aria-label="Neue Nachricht" title="Neue Nachricht"><I d={P.neu} /></button>}
    </div>
  );
  if (!breit) return liste;
  return <div className="mx-tdk mx-team-dk" ref={dkMarke}><div className="mx-tl">{liste}</div><div className="mx-tc">{rechts || <Willkommen held={held} onOeffne={onOeffne} />}</div></div>;
}
