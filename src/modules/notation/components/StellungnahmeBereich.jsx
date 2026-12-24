/* eslint-disable react-refresh/only-export-components -- 04.09.2026, règle (1) de Proprietaire : `stellungnahmeLoeschenMitFrage` est la GARDE de ce 🗑 (la question posée avant `stellungnahmeLoeschen`) ; elle vit ici parce qu'elle appartient à ce bouton-ci, et elle est exportée pour que le banc puisse la mettre à l'épreuve — répondre NON et vérifier que rien n'est supprimé — sans rendre l'écran. Même patron que todo/TodoEcke.jsx:210. */
// ============================================================
//  StellungnahmeBereich — écran « Notation & Stellungnahme » (P5 §2.6).
//    · Stellungnahme erfassen : Baustelle + Mitarbeiter CONCERNÉ(s).
//    · LA SCHULDFRAGE se tranche à la main (décision 08.08.2026) : être
//      nommé ne coûte rien ; seule la décision « Verschulden festgestellt »
//      abaisse la note, et la retirer la rend.
//    · Offene / erledigte Stellungnahmen.
//    · Noten-Übersicht : note MANUELLE (★ 0–5 Stammdaten) + note OBJECTIVE
//      (0–100 : bestätigt-Quote + Pünktlichkeit) + Gesamt-Zuverlässigkeit.
//      Sichtbar nur für Disposition/Leitung — NIE für den Mitarbeiter (§3.4).
// ============================================================
import { leerSatz, nichtAllesGeladen, zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js"; import { useCallback, useMemo, useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { useSinnMelden, notationKonstate } from "../../zwillingZustand/assistenten.js";   // Z1 fix 4 (zeilenneutral)
import { tt } from "../../../i18n.js"; import Hinweis from "../../../components/Hinweis.jsx"; /* MOBIL-B (30.11.2026) · P2-5 : le `title` au tap et au focus */ import { schalterAn } from "../../../data/backendFlag.js";   // P85 (T41)
import { frage } from "../../../lib/frage.js";
import { dateLabel } from "../../../lib/dates.js";
import { clean } from "../../../lib/format.js";
// 05.09.2026 — S65 : toute date de la maison passe par le champ de la maison.
import DatumFeld from "../../../components/DatumFeld.jsx";
import { useNotation } from "../hooks.js";
import { notationRepository } from "../repository.js"; import { q2An } from "../../zwillingRegler/q2/schalter.js"; import NotationFakten from "../../zwillingRegler/q2/NotationFakten.jsx"; import NotationZwilling from "../../zwillingRegler/verhalten/NotationZwilling.jsx";   // Z1 Q2 6.V4 (AUS : rien) · ligne 202 : aussi sous zwilling:modul_verhalten_1213
import {
  noteStufe100, NOTE_FARBE, notationFuerMa, offeneStellungnahmen,
  objektivAktionen, quelleLabel, schuldStand, offeneSchuldfragen,
  // 05.09.2026 — décision n°20 : les propositions encore à trancher.
  offeneVorschlaege,
  notationRegelnMitStandard, antwortQuote, objektiveNoteAusQuoten,
  // 04.09.2026 — R6 : qui peut reprendre un point de note posé à la main.
  darfNoteKorrigieren, regelZahl,
  // 05.09.2026 — S75 : la porte du PREMIER point (voir plus bas).
  ohneBewertung, objektivAnzeige,
} from "../logic.js";
// n°201 : la note objective se CALCULE (Wortlaut 19.07) — elle ne s'attendait
// pas. Le plan et ses réponses vivent chez le voisin ; on les lit, on n'y
// écrit rien.
import { useBestaetigung, alleSchichtenVon, offeneVon } from "../../bestaetigung/index.js";
// R33 : l'écriture de la vue suit la matrice (`schreiben.notation`) — le
// Teamleiter garde la VUE, il a perdu l'écriture le 24.10 (roles.js).
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { NOTATION_KEY } from "../repository.js"; import { namenUngelesen } from "../../verwaltung/nameUngelesen1223.js";   // T28 (12.11) : la panne n'est pas « rien »

/** La clef d'idempotence d'un envoi de point objectif — une par (homme,
 *  motif), frappee au premier clic. Au MODULE : le corps d'un composant ne
 *  doit rien tirer d'impur (react-hooks/purity), et cette frappe n'a jamais
 *  eu lieu pendant un rendu de toute facon. */
const neueObjRufKlef = () => "r-" + Math.random().toString(36).slice(2, 12)
  + "-" + Date.now().toString(36);

const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : "—");
const maName = (mitarbeiter, id) => (mitarbeiter.find((m) => m.id === id) || {}).name || (id && namenUngelesen(mitarbeiter) ? tt("Name nicht gelesen") : id);

// Baustellen-Namen der aktuellen Woche (Vorschläge fürs Formular).
function baustellenDerWoche(week) {
  if (!week || !week.blocks) return [];
  const set = new Set();
  week.blocks.forEach((b) => (b.titles || []).forEach((t) => { if (clean(t)) set.add(clean(t)); }));
  return [...set];
}

function NoteChip({ wert, label, regeln }) {
  if (wert == null) return <span className="kf-chip grau">{label}: —</span>;
  const st = noteStufe100(wert, regeln);
  return <span className={"kf-chip " + (NOTE_FARBE[st] || "grau")}>{label}: {wert}</span>;
}

// ---------- Formular ----------
const LEER = { baustelle: "", betreff: "", text: "", verursacher: [] };
function Formular({ week, mitarbeiter, akteur, onSave, onClose }) {
  const [f, setF] = useState(LEER);
  // 17.09.2026 (Gate Sweep ⑦) — LA CLEF DE CET ENVOI-CI. Elle naît avec le
  // formulaire et ne change plus : deux ouvertures font deux affaires (c'est
  // la règle de la maison), un double clic sur « Speichern » n'en fait qu'une.
  const [ruf] = useState(() => "st-" + Math.random().toString(36).slice(2, 12)
    + "-" + Date.now().toString(36));
  const vorschlaege = useMemo(() => baustellenDerWoche(week), [week]);
  const patch = (p) => setF((x) => ({ ...x, ...p }));
  const toggleV = (id) => setF((x) => ({ ...x,
    verursacher: x.verursacher.includes(id) ? x.verursacher.filter((v) => v !== id) : [...x.verursacher, id] }));
  return (
    <div className="kf-item blau st-formular">
      <div className="kf-item-h"><b className="kf-item-t">📝 {tt("Stellungnahme erfassen")}</b></div>
      <div className="fp-form">
        <label className="lbl">{tt("Baustelle")} *
          <input className="inp" list="st-baustellen" value={f.baustelle} onChange={(e) => patch({ baustelle: e.target.value })} />
          <datalist id="st-baustellen">{vorschlaege.map((b) => <option key={b} value={b} />)}</datalist>
        </label>
        <label className="lbl">{tt("Betreff")} *
          <input className="inp" value={f.betreff} onChange={(e) => patch({ betreff: e.target.value })} /></label>
        <label className="lbl st-breit">{tt("Beschreibung")}
          <textarea className="inp ta" rows={2} value={f.text} onChange={(e) => patch({ text: e.target.value })} /></label>
      </div>
      {/* Choisir dans une LISTE (08.08.2026) : avec un vrai effectif, un mur
          de pastilles ne se lit plus. On pioche un nom, il devient une
          pastille retirable ; la liste ne propose que ceux qui restent. */}
      <div className="st-verursacher">
        <span className="lbl">{tt("Betroffene Mitarbeiter — die Schuldfrage wird danach einzeln entschieden")}</span>
        <JosanWahl className="inp no-print w-text" value=""
          onChange={(e) => { if (e.target.value) toggleV(e.target.value); }}>
          <option value="">{tt("Mitarbeiter auswählen …")}</option>
          {(mitarbeiter || []).filter((m) => !f.verursacher.includes(m.id))
            .map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </JosanWahl>
        <div className="st-chips no-print">
          {f.verursacher.map((id) => (
            <button key={id} className="team-pill on" onClick={() => toggleV(id)}
              title={tt("Entfernen")}>✓ {maName(mitarbeiter, id)} ✕</button>
          ))}
          {!f.verursacher.length && <span className="fns">{tt("kein Mitarbeiter genannt")}</span>}
        </div>
      </div>
      <div className="kf-lt-akt st-akt">
        <button className="btn-prim fp-einst-btn" onClick={() => onSave({ ...f, erstelltVon: akteur, clientRequestId: ruf })}>{tt("Speichern")}</button>
        <button className="btn-ghost sm" onClick={onClose}>{tt("Abbrechen")}</button>
      </div>
    </div>
  );
}

// ---------- Le BARÈME, réglé par l'entreprise ----------
// « il doit avoir un systeme de notation qu on doit pouvoir configurer »
// (08.08.2026). Ce qu'un manquement coûte est une décision d'entreprise,
// pas une constante de programme. Un barème modifié ne vaut que pour la
// suite : les événements déjà écrits gardent leur valeur, sinon changer un
// chiffre réécrirait le passé de chaque Mitarbeiter.
const QUELLEN_REGELBAR = ["stellungnahme", "ln_ablehnung", "ln_verspaetung",
  "tankbeleg_fehlt", "dokument_verspaetung"];

// n°206 — LA TRACE DU CHANGEMENT DE BARÈME, LÀ OÙ ON LE CHANGE.
// Un barème qui bouge sans laisser d'écrit rend les notes inexplicables :
// deux Mitarbeiter peuvent porter -5 et -10 pour la même faute — c'est la
// règle « on ne réécrit pas le passé » — mais sans trace, plus personne ne
// sait pourquoi. On nomme le réglage, sa valeur d'avant, sa valeur d'après,
// qui a décidé et quand.
const REGEL_LABEL = { startwert: "Startwert", "stufe.gut": "Stufe „gut“",
  "stufe.mittel": "Stufe „mittel“", "puenktlichkeit.bonus": "Pünktlich = Bonus",
  "puenktlichkeit.toleranzMinuten": "Toleranz (Min.)",
  "puenktlichkeit.leichtMinuten": "Leichte Verspätung bis (Min.)",
  "puenktlichkeit.leichtDelta": "Leichte Verspätung kostet",
  "puenktlichkeit.starkDelta": "Starke Verspätung kostet" };
const regelLabel = (k) => REGEL_LABEL[k]
  || (k.startsWith("delta.") ? quelleLabel(k.slice(6))
    : k.startsWith("aktiv.") ? quelleLabel(k.slice(6)) + " aktiv" : k);

function RegelnVerlauf({ eintraege }) {
  if (!eintraege.length) return (
    <div className="hint st-teil">
      {tt(leerSatz("Noch keine Änderung am Bewertungsschema aufgezeichnet.", QUELLE.notation))}</div>
  );
  return (
    <div className="st-liste">
      <div className="lbl">{tt("Änderungen am Bewertungsschema")}</div>
      <div className="ln-verlauf">
        {eintraege.map((e) => {
          const n = e.nachher || {}, v = e.vorher || {};
          return (
            <div key={e.id} className="kf-item-z st-akt">
              <span className="fns">{tagLbl(e.ts)}</span>
              <b>{e.akteur || "—"}</b>
              {e.rolle && <span className="fns">({e.rolle})</span>}
              {e.aktion === "bewertungsregeln_zurueckgesetzt" &&
                <span className="kf-chip grau">{tt("Standard")}</span>}
              {Object.keys(n).map((k) => (
                <span key={k} className="kf-chip grau">
                  {tt(regelLabel(k))}: {String(v[k])} → <b>{String(n[k])}</b></span>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RegelnPanel({ regeln, eigen, onSave, onReset, toast, verlauf, onVerlauf }) {
  const [r, setR] = useState(regeln);
  const [offen, setOffen] = useState(false);
  const setzeDelta = (q, v) => setR((x) => ({ ...x, deltas: { ...x.deltas, [q]: regelZahl(v) } }));   // mod-notation 1111 ⑥ : « - » seul rend "" — le champ reste vide, le signe n'est plus perdu
  const setzeAktiv = (q, v) => setR((x) => ({ ...x, aktiv: { ...x.aktiv, [q]: v } }));
  const setzeP = (k, v) => setR((x) => ({ ...x, puenktlichkeit: { ...x.puenktlichkeit, [k]: regelZahl(v) } }));
  const setzeStufe = (k, v) => setR((x) => ({ ...x, stufen: { ...x.stufen, [k]: regelZahl(v) } }));

  if (!offen) return (
    <div className="kf-lt-akt no-print st-akt">
      <button className="btn-ghost sm"
        onClick={() => { setR(regeln); setOffen(true); onVerlauf && onVerlauf(); }}>
        ⚙ {tt("Bewertungsregeln")}{eigen ? " ✓" : ""}</button>
    </div>
  );
  return (
    <div className="kf-item blau st-panel">
      <div className="kf-item-h"><b className="kf-item-t">⚙ {tt("Bewertungsregeln")}</b></div>
      <div className="hint">{tt("Gilt ab sofort für NEUE Ereignisse — bereits erfasste Bewertungen behalten ihren Wert. Sonst würde jede Änderung die Vergangenheit jedes Mitarbeiters umschreiben.")}</div>

      <div className="fp-form st-teil">
        <label className="lbl">{tt("Startwert")}
          <input className="inp w-menge" type="number" min={1} max={100} value={r.startwert}
            onChange={(e) => setR((x) => ({ ...x, startwert: regelZahl(e.target.value) }))} /></label>
        <label className="lbl">{tt("Stufe „gut“ ab")}
          <input className="inp w-menge" type="number" value={r.stufen.gut}
            onChange={(e) => setzeStufe("gut", e.target.value)} /></label>
        <label className="lbl">{tt("Stufe „mittel“ ab")}
          <input className="inp w-menge" type="number" value={r.stufen.mittel}
            onChange={(e) => setzeStufe("mittel", e.target.value)} /></label>
      </div>

      <div className="lbl st-regel-t">{tt("Was ein Verstoß kostet")}</div>
      <div className="fp-form">
        {QUELLEN_REGELBAR.map((q) => (
          <label key={q} className="lbl">{tt(quelleLabel(q))}
            <span className="st-regel-feld">
              <input className="inp w-menge" type="number" max={0} value={r.deltas[q]}
                disabled={r.aktiv[q] === false}
                onChange={(e) => setzeDelta(q, e.target.value)} />
              <input type="checkbox" checked={r.aktiv[q] !== false} title={tt("Aktiv")}
                onChange={(e) => setzeAktiv(q, e.target.checked)} />
            </span>
          </label>
        ))}
      </div>

      <div className="lbl st-regel-t">{tt("Pünktlichkeit (Check-in)")}
        <input type="checkbox" className="st-regel-chk" checked={r.aktiv.puenktlichkeit !== false}
          onChange={(e) => setzeAktiv("puenktlichkeit", e.target.checked)} /></div>
      <div className="fp-form">
        <label className="lbl">{tt("pünktlich = Bonus")}
          <input className="inp w-menge" type="number" min={0} value={r.puenktlichkeit.bonus}
            onChange={(e) => setzeP("bonus", e.target.value)} /></label>
        <label className="lbl">{tt("Toleranz (Min.)")}
          <input className="inp w-menge" type="number" min={0} value={r.puenktlichkeit.toleranzMinuten}
            onChange={(e) => setzeP("toleranzMinuten", e.target.value)} /></label>
        <label className="lbl">{tt("leichte Verspätung bis (Min.)")}
          <input className="inp w-menge" type="number" min={0} value={r.puenktlichkeit.leichtMinuten}
            onChange={(e) => setzeP("leichtMinuten", e.target.value)} /></label>
        <label className="lbl">{tt("leichte Verspätung kostet")}
          <input className="inp w-menge" type="number" max={0} value={r.puenktlichkeit.leichtDelta}
            onChange={(e) => setzeP("leichtDelta", e.target.value)} /></label>
        <label className="lbl">{tt("starke Verspätung kostet")}
          <input className="inp w-menge" type="number" max={0} value={r.puenktlichkeit.starkDelta}
            onChange={(e) => setzeP("starkDelta", e.target.value)} /></label>
      </div>

      <div className="kf-lt-akt no-print st-akt">
        <button className="btn-prim fp-einst-btn" onClick={async () => {
          try { await onSave(r); toast && toast("✓ " + tt("Bewertungsregeln gespeichert")); setOffen(false); }
          catch (e) { toast && toast(tt(e.message), "err"); }
        }}>{tt("Speichern")}</button>
        {/* 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE. Ce bouton remet le barème de
            TOUTE LA MAISON au standard : les réglages propres de l'entreprise
            disparaissent d'un clic. Acte « qui emporte beaucoup » → question,
            rouge, phrase d'irréversibilité ET mot à saisir.

            06.09.2026 · S75/KONF2 — ET C'ÉTAIT LE SEUL GESTE DESTRUCTIF DE CE
            PANNEAU SANS AUCUN CHEMIN D'ÉCHEC.

            MESURÉ À L'ÉCRAN (SCHIRM-KONF2-VOIE5.json, `menageBaremeStandard`) :
            seuil « gut » lu à « 98 » AVANT, boîte « … ZURÜCKSETZEN » lue mot
            pour mot et confirmée, puis seuil relu — « 98 ». Et le seuil a PU
            être relu : le panneau était donc TOUJOURS OUVERT une seconde plus
            tard. Or `setOffen(false)` est la ligne qui suit `await onReset()`.
            Ce panneau resté ouvert est la preuve que cette ligne n'a jamais
            été atteinte : la promesse a rompu DANS `onReset` (`sSet` jette —
            collision n°428, refus serveur, tunnel), et rien ne l'a rattrapée.

            CE QUE VOYAIT L'OPÉRATEUR : rien. Pas de toast, pas de rouge, pas
            de panneau qui se ferme. Un barème inchangé qui a l'air d'avoir
            ignoré le clic. Le voisin de dix lignes plus haut — « Speichern »,
            le MOINS grave des deux gestes — porte son try/catch depuis
            toujours. L'asymétrie était le défaut.

            ET CE N'EST PAS UN TÉMOIN P-KETTE : ce barème décide de la Stufe
            LUE des 66 Mitarbeiter réels. Un « remettre au standard » qui
            échoue en silence laisse la maison entière sur un seuil qu'elle
            croit avoir retiré.

            DEUX GESTES, DONC : on DIT l'échec (« Nicht gespeichert », déjà
            traduit dans les six langues — aucune clef neuve), et on
            RESYNCHRONISE le formulaire sur ce que la porte a réellement rendu,
            au lieu de le laisser afficher l'ancien chiffre comme s'il était
            encore vrai.

            CES VINGT-HUIT LIGNES ÉTAIENT DEDANS, entre `})) return;` et
            l'acte : elles poussaient `await onReset()` à plus de 900 signes de
            l'ancre `frage({`, et `agenten-bauD-notation-frage-kachel-felder`
            lit le geste par une fenêtre de 900 signes. Le garde n'est pas
            élargi — c'est le commentaire qui remonte au-dessus de la boîte, là
            où il ne s'interpose plus entre une question et sa conséquence.
            (Même correctif que S34 dans App.jsx, 06.09.) */}
        {eigen && <button className="btn-ghost sm" onClick={async () => {
          // 23.09.2026 (Gate Sweep ⑤) — et le MOTIF, que la porte exige
          // désormais : le barème de toute la maison change, le journal dit
          // pourquoi. Avec `eingabe`, la boîte répond `{ ok, text }`.
          const a = await frage({
            titel: tt("Bewertungsregeln auf Standard zurücksetzen?"),
            text: tt("Das eigene Bewertungsschema des Betriebs"),
            details: tt("Die eigenen Regeln gehen verloren — dieser Schritt ist unwiderruflich."),
            gefahr: true, wort: tt("ZURÜCKSETZEN"),
            okLabel: tt("Ja, auf Standard zurücksetzen"),
            eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
          });
          if (!a || !a.ok) return;
          try {
            const neu = await onReset(a.text.trim());
            if (neu) setR(neu);
            toast && toast("✓ " + tt("Standard wiederhergestellt"));
            setOffen(false);
          } catch (e) {
            toast && toast(tt("Nicht gespeichert") + " — " + tt((e && e.message) || "Fehler"), "err");
          }
        }}>↺ {tt("Standard")}</button>}
        <button className="linkbtn" onClick={() => setOffen(false)}>{tt("Abbrechen")}</button>
      </div>

      <RegelnVerlauf eintraege={verlauf || []} />
    </div>
  );
}

// ---------- La Schuldfrage d'UN Mitarbeiter ----------
// Trois issues, et la troisième compte autant que les autres : rouvrir la
// question rend les points. Une note punie pour une faute non établie est
// pire qu'une note trop douce.
function SchuldZeile({ stand, name, antwort, onEntscheiden, onAntwort, nurLesen = false }) {
  const [grund, setGrund] = useState("");
  const [offenForm, setOffenForm] = useState(false);
  // 05.09.2026 — S65 : la version de l'homme, saisie là où on la lit.
  const [antwortForm, setAntwortForm] = useState(false);
  const [antwortText, setAntwortText] = useState("");
  const [antwortAm, setAntwortAm] = useState("");
  const farbe = stand.status === "verschuldet" ? "rot"
    : stand.status === "kein_verschulden" ? "gruen" : "orange";
  return (
    <>
    <div className="kf-item-z st-schuld">
      <span>👤 <b>{name}</b></span>
      <span className={"kf-chip " + farbe}>{tt(stand.wort)}</span>
      {/* 05.09.2026 — S65 : ce chip dit d'un coup d'œil s'il reste une voix à
          entendre. Trancher la Schuldfrage sans la version de l'intéressé,
          c'est décider à sa place. */}
      <span className={"kf-chip " + (antwort ? "gruen" : "grau")}
        title={antwort ? tt("Stellungnahme beantwortet") : tt("Antwort steht aus")}>
        {antwort ? "💬 " + tt("beantwortet") : "💬 " + tt("Antwort steht aus")}</span>
      {stand.delta != null && <span className="kf-chip rot">{stand.delta}</span>}
      {stand.widerspruch && <Hinweis label={tt("Entscheidung und Note stimmen nicht überein")} className="kf-chip orange" title={tt("Entscheidung und Note stimmen nicht überein")}>⚠</Hinweis>}
      {stand.begruendung && <span className="fns">— {stand.begruendung}</span>}
      {stand.entschiedenVon && <span className="fns">({stand.entschiedenVon}, {tagLbl(stand.entschiedenAm)})</span>}
      <span className="grow" />
      {!nurLesen && <span className="no-print st-schuld-akt">
        {!antwort && !antwortForm && onAntwort &&
          <button className="btn-ghost sm" onClick={() => setAntwortForm(true)}>💬 {tt("Antwort erfassen")}</button>}
        {/* 14.10.2026, ANC3 — `chefin-schuldfrage` (12 cit.) : le bouton qui
            OUVRE la question de faute. Le geste qui TRANCHE est ancré deux
            lignes plus bas (`notation.notation.schuld-entscheiden`, avec son
            `data-wert`) ; celui qui l'ouvre ne l'était pas. */}
        {!offenForm && stand.status === "offen" &&
          <button className="btn-ghost sm" data-anker="chefin-schuldfrage" onClick={() => setOffenForm(true)}>⚖ {tt("Schuldfrage entscheiden")}</button>}
        {/* 04.09.2026 — RÈGLE (1). Rouvrir la Schuldfrage DÉFAIT une décision
            déjà tranchée sur un homme nommé (« Verschulden festgestellt » /
            « kein Verschulden ») et rend ou reprend des points de note. Ni
            motif ni question jusqu'ici : la sortie était plus légère que
            l'entrée. La décision reste révisable → pas de mot d'irréversible,
            mais la question et le motif sont obligatoires. */}
        {!offenForm && stand.status !== "offen" &&
          <button className="linkbtn" onClick={async () => {
            const a = await frage({
              titel: tt("Entscheidung zur Schuldfrage zurücknehmen?"),
              text: name + " · " + tt(stand.wort),
              details: tt("Die Schuldfrage steht danach wieder offen. Gesetzte Notenpunkte werden zurückgegeben."),
              gefahr: true,
              okLabel: tt("Ja, Entscheidung zurücknehmen"),
              eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
            });
            if (!a.ok) return;
            onEntscheiden("offen", a.text);
          }}>↺ {tt("Entscheidung zurücknehmen")}</button>}
        {offenForm && <>
          {/* 04.09.2026 — audit des champs, faute (e) : le placeholder était la
              seule étiquette et disparaît à la frappe. La largeur, elle, est
              désormais NOMMÉE (`w-kurz`, 20ch) : au téléphone `.inp[class*=w-]`
              la ramène à 100 % au lieu de pousser la rangée hors de l'écran
              (04.09, ronde responsive). */}
          <input className="inp sm w-kurz" aria-label={tt("Begründung")}
            placeholder={tt("Begründung")} value={grund}
            onChange={(e) => setGrund(e.target.value)} />
          {/* n°203 — le motif AVANT la sanction (Wortlaut n°117 : « −5, avec
              motif, auteur et date »). Le bouton reste inactif tant qu'il
              manque, comme tout refus ailleurs dans l'app. L'acquittement,
              lui, reste accessible : on motive une sanction, pas une
              innocence — sinon la sortie clémente coûterait plus cher. */}
          <button className="btn-ghost sm" disabled={!clean(grund)}
            title={clean(grund) ? "" : tt("Ohne Begründung kann kein Verschulden festgestellt werden")}
            onClick={async () => { if (await onEntscheiden("verschuldet", grund)) setOffenForm(false); }} data-anker="notation.notation.schuld-entscheiden" data-wert="verschuldet">
            ⚠ {tt("Verschulden festgestellt")}</button>
          <button className="btn-ghost sm" onClick={async () => { if (await onEntscheiden("kein_verschulden", grund)) setOffenForm(false); }} data-anker="notation.notation.schuld-entscheiden" data-wert="kein_verschulden">
            ✓ {tt("kein Verschulden")}</button>
          <button className="linkbtn" onClick={() => setOffenForm(false)}>{tt("Abbrechen")}</button>
        </>}
      </span>}
    </div>
    {/* 05.09.2026 — S65 · LA VERSION DE L'INTÉRESSÉ, DANS SON DOSSIER.
        Elle se lit AU-DESSUS du bouton qui tranche, jamais ailleurs : la
        décision et ce qui la fonde doivent tenir sur le même écran. Le texte
        est rendu tel qu'il a été écrit — on ne traduit pas la déposition de
        quelqu'un, on nomme sa langue. */}
    {antwort && <div className="kf-item-g st-antwort">
      <span className="fns">💬 {tagLbl(antwort.beantwortetAm)}
        {antwort.sprache ? " · " + String(antwort.sprache).toUpperCase() : ""}</span>
      <div>{antwort.text}</div>{(antwort.fruehere || []).map((f, i) => <div key={i} className="fns">↺ {tagLbl(f.beantwortetAm)}{f.sprache ? " · " + String(f.sprache).toUpperCase() : ""} — {f.text}</div>)}{/* mod-notation 1111 ⑦ : la version remplacée reste lisible */}
    </div>}
    {antwortForm && !antwort && <div className="kf-item-g no-print st-antwort">
      <textarea className="inp ta" rows={2} value={antwortText}
        aria-label={tt("Antwort des Mitarbeiters")}
        placeholder={tt("Antwort des Mitarbeiters — im Wortlaut")}
        onChange={(e) => setAntwortText(e.target.value)} />
      <div className="kf-lt-akt st-akt">
        <label className="lbl st-akt-l">{tt("Eingegangen am")}
          <DatumFeld className="inp sm" value={antwortAm}
            onChange={(e) => setAntwortAm(e.target.value)} /></label>
        <button className="btn-ghost sm" disabled={!clean(antwortText)}
          title={clean(antwortText) ? "" : tt("Antworttext ist Pflicht")} data-anker="notation.notation.stellungnahme-antworten"
          onClick={async () => {
            // BUGS-947 · S179-3 — ON ATTEND L'ÉCRITURE AVANT DE FERMER. Le
            // formulaire se vidait et se refermait sur un appel non attendu :
            // la porte refusait (mois clos, motif, réseau), le toast rouge le
            // disait, et la déposition de l'homme était déjà perdue.
            if (!await onAntwort(antwortText, antwortAm)) return;
            setAntwortForm(false); setAntwortText(""); setAntwortAm("");
          }}>✓ {tt("Antwort speichern")}</button>
        <button className="linkbtn" onClick={() => setAntwortForm(false)}>{tt("Abbrechen")}</button>
      </div>
    </div>}
    </>
  );
}

// ------------------------------------------------------------
//  04.09.2026 — R6 · LES POSTES D'UNE NOTE, ET LE RETOUR QUI MANQUAIT.
//  (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG l.163 : « IRRÉVERSIBLE — la porte
//  existe et est inatteignable » ; l.453 : « bewertungLoeschen + ✕ par ligne ».)
//
//  L'écran montrait la SOMME par source (`posten`, n°200) et les boutons qui
//  POSENT un point (`objektivAktionen`, l.427) — jamais la ligne elle-même.
//  Un −5 cliqué par erreur restait donc sur la note d'un homme pour toujours,
//  et personne, master compris, n'avait de geste pour le reprendre.
//
//  Le motif est obligatoire ET DEVANT le bouton : on ne remonte pas une note
//  en silence, exactement comme on ne la baisse pas sans motif (n°203). Le
//  bouton reste inactif tant qu'il manque — la même politesse que la
//  Schuldfrage, deux sections plus haut.
//
//  Le bloc n'existe QUE pour un rôle habilité (`darfNoteKorrigieren`) : la
//  garde vit AUSSI dans la porte (repository l.492), l'écran n'est que la
//  politesse (n°203 : « un écran désactivé est une politesse, pas une règle »).
// ------------------------------------------------------------
export function NotenPosten({ ereignisse, drole, onLoeschen }) {
  const [offen, setOffen] = useState(false);
  const [grund, setGrund] = useState({});
  if (!darfNoteKorrigieren(drole) || !(ereignisse || []).length) return null;
  return (
    <div className="noten-posten no-print">
      {!offen
        ? <button className="linkbtn" onClick={() => setOffen(true)}>
            ✎ {tt("Bearbeiten")} ({ereignisse.length})</button>
        : <>
          <div className="kf-item-z st-akt">
            <b className="fns">{tt("Punkte")}</b>
            <span className="grow" />
            <button className="linkbtn" onClick={() => setOffen(false)}>{tt("Abbrechen")}</button>
          </div>
          {/* 14.10.2026, ANC3 — `chefin-note-korrektur` (9 cit.) : la correction
              MANUELLE d'un point de note. Le voisin qui l'efface est ancré
              (`notation.notation.bewertung-loeschen`) ; la ligne où l'on écrit
              la Begründung, elle, ne l'était pas. Un seul porteur : la ligne du
              point, avec son identité à côté. */}
          {ereignisse.map((e) => (
            <div key={e.id} className="noten-posten-z" data-notation-key={e.id} data-anker="chefin-note-korrektur" data-id={e.id}>
              <span className={"kf-chip " + ((+e.delta || 0) > 0 ? "gruen" : "rot")}>
                {(+e.delta || 0) > 0 ? "+" + e.delta : e.delta}</span>
              <span className="fns">{tt(quelleLabel(e.quelle))}</span>
              {e.notiz && <span className="fns">— {e.notiz}</span>}
              <span className="fns">{tagLbl(e.createdAt)}</span>
              <span className="grow" />
              <input className="inp sm w-kurz" aria-label={tt("Begründung")}
                placeholder={tt("Begründung")}
                value={grund[e.id] || ""}
                onChange={(ev) => setGrund((g) => ({ ...g, [e.id]: ev.target.value }))} />
              {/* 04.09.2026 — RÈGLE (1). Le motif en ligne ne remplace pas la
                  question : ce geste efface une SANCTION posée sur la note d'un
                  homme, et la ligne de points ne revient pas. Le point est
                  NOMMÉ dans `text` (valeur + source). */}
              <button className="btn-ghost sm" data-anker="notation.notation.bewertung-loeschen" disabled={!clean(grund[e.id])}
                title={tt("Zurücknehmen")}
                onClick={async () => {
                  if (!await frage({
                    titel: tt("Notenpunkt zurücknehmen?"),
                    text: ((+e.delta || 0) > 0 ? "+" + e.delta : String(e.delta))
                      + " · " + tt(quelleLabel(e.quelle)),
                    details: tt("Der Punkt verschwindet endgültig aus der Note. Der Grund bleibt im Verlauf."),
                    gefahr: true,
                    okLabel: tt("Ja, Punkt zurücknehmen"),
                  })) return;
                  // S179-3 : le motif ne s'effface qu'une fois le point
                  // vraiment retiré — sinon il faudrait le retaper.
                  if (!await onLoeschen(e.id, grund[e.id])) return;
                  setGrund((g) => ({ ...g, [e.id]: "" }));
                }}>
                ↺ {tt("Zurücknehmen")}</button>
            </div>
          ))}
        </>}
    </div>
  );
}

// ============================================================
//  04.09.2026 — RÈGLE (1) DE PROPRIETAIRE · EFFACER UNE STELLUNGNAHME.
//  (audit CONFIRMATION AVANT L'IRRÉVERSIBLE, A1-25 : « Rien du tout, et le
//  geste efface aussi les `bewertungEreignisse` (malus de note) attachés ».)
//
//  Le 🗑 appelait la porte SANS RIEN DEMANDER. Il emporte l'affaire, les
//  points de note qu'elle avait posés sur des hommes nommés, et retire les
//  Meldungen « explique-toi » qu'elle avait envoyées : trois effets, aucune
//  question. Acte qui emporte beaucoup → mot à saisir, phrase d'irréversible,
//  et un MOTIF qui traverse la porte jusqu'au Verlauf (n°158).
//
//  Le geste vit ICI, exporté et hors du `onClick`, exactement comme
//  `aufgabeLoeschenMitFrage` (todo/TodoEcke.jsx:210) : la règle « sans OUI,
//  rien n'est supprimé » doit pouvoir être MISE À L'ÉPREUVE par un banc.
// ============================================================
export async function stellungnahmeLoeschenMitFrage(s, loeschen) {
  const a = await frage({
    titel: tt("Stellungnahme endgültig löschen?"),
    // L'affaire est NOMMÉE : une boîte qui ne dit pas ce qu'elle efface ne
    // protège rien (n°124).
    text: (s && s.betreff) || "",
    details: tt("Auch die damit gesetzten Notenpunkte verschwinden. Dieser Schritt ist unwiderruflich."),
    gefahr: true,
    wort: tt("LÖSCHEN"),
    okLabel: tt("OK, löschen"),
    eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
  });
  if (!a.ok) return false;
  await loeschen(a.text);
  return true;
}

// ------------------------------------------------------------
//  05.09.2026 — DÉCISION n°20 · UNE LIGNE DE PROPOSITION, ET LA MAIN QUI
//  TRANCHE.
//
//  MÊME FORME QUE `SchuldZeile`, ET C'EST VOULU : c'est le même geste — un
//  homme décide ce qu'une machine a seulement constaté. Le MOTIF est
//  obligatoire pour ACCEPTER (accepter retire des points à quelqu'un ; sans
//  un mot, personne ne pourra l'expliquer dans six mois) et libre pour
//  REFUSER (refuser ne coûte rien à personne). Même asymétrie que la
//  Schuldfrage depuis le 08.08.2026, et pour la même raison.
//
//  AUCUN MOT ALLEMAND NE SORT DE LA DONNÉE. `v.notiz` est écrit en allemand
//  par le dépôt (« Check-in: 38 Min. später ») : le rendre tel quel ferait
//  lire de l'allemand à Kadir (tr) et à Ionuț (ro). La ligne rend donc le
//  CHIFFRE (« +38′ », le même jeton que la cloche de correction de check-in,
//  antraege/repository.js) et la SOURCE par sa clef traduite.
// ------------------------------------------------------------
export function VorschlagZeile({ v, name, onEntscheiden, nurLesen = false }) {
  const [grund, setGrund] = useState("");
  const delta = +v.delta || 0;
  const minuten = +v.minutenVerspaetung || 0;
  return (
    <div className="kf-item-z st-schuld">
      <span>👤 <b>{name}</b></span>
      <span className="kf-chip grau">{tt(quelleLabel(v.quelle))}</span>
      {/* Le point qui SERAIT posé — jamais celui qui l'est : tant que rien
          n'est décidé, la note de cet homme n'a pas bougé d'un point. */}
      <span className={"kf-chip " + (delta > 0 ? "gruen" : "rot")}>
        {delta > 0 ? "+" + delta : delta}</span>
      {v.quelle && v.quelle !== "puenktlichkeit" ? <span className="fns">{v.notiz}</span> : <span className="kf-chip orange" title={tt("Check-in")}>
        {minuten > 0 ? "+" + minuten + "′" : "0′"}</span>}{/* Z1 Q2 6.V4 : un fait proposé dit son fait, pas un check-in (ponctualité : la ligne d'hier) */}
      {v.baustelle && <span className="fns">{v.baustelle}</span>}
      <span className="fns">{tagLbl(v.am || v.createdAt)}</span>
      <span className="grow" />
      {!nurLesen && <span className="no-print st-schuld-akt">
        <input className="inp sm w-kurz" aria-label={tt("Begründung")}
          placeholder={tt("Begründung")} value={grund}
          onChange={(e) => setGrund(e.target.value)} />
        <button className="btn-ghost sm" disabled={!clean(grund)}
          title={clean(grund) ? "" : tt("Grund ist Pflicht")}
          onClick={async () => { if (await onEntscheiden("angenommen", grund)) setGrund(""); }} data-anker="notation.notation.ereignis-entscheiden" data-wert="angenommen">
          ✓ {tt("Annehmen")}</button>
        <button className="btn-ghost sm"
          onClick={async () => { if (await onEntscheiden("abgelehnt", grund)) setGrund(""); }} data-anker="notation.notation.ereignis-entscheiden" data-wert="abgelehnt">
          ✕ {tt("Ablehnen")}</button>
      </span>}
    </div>
  );
}

// ============================================================
//  05.09.2026 — LE SQUELETTE DE LA NOTATION (langue de design premium, §7 :
//  « un contenu de forme connue charge en squelette, jamais avec une roue
//  qui tourne »). L'écran a une forme connue : deux panneaux de cartes.
//  Le mot ne change pas d'une lettre — c'est la surface qui parle d'abord.
// ============================================================
function NotationSkelett() {
  return (
    <div className="kf-lt koo-skel" aria-busy="true" aria-live="polite">
      <div className="skel-karte">
        <div className="skel skel-z lang" />
        <div className="skel skel-z mittel" />
        <div className="skel skel-z kurz" />
      </div>
      <div className="skel-karte">
        <div className="skel skel-z lang" />
        <div className="skel skel-z kurz" />
      </div>
      <div className="fns">{tt("Wird geladen …")}</div>
    </div>
  );
}

// `drole` retombe sur `akteur` : App.jsx l.2247 passe DÉJÀ le rôle de session
// dans `akteur` (`akteur={drole}`) — aucune ligne à poser ailleurs pour que
// la garde de rôle du bloc R6 soit exacte dès aujourd'hui.
export default function StellungnahmeBereich({ toast, akteur = "einsatzleiter", drole = akteur, mitarbeiter = [], week }) {
  const no = useNotation();
  const darf = darfSchreiben("notation", drole, schreibRechteAktuell());
  const [form, setForm] = useState(false);
  // 05.09.2026 — S75 · LA PREMIÈRE NOTE N'AVAIT AUCUNE PORTE.
  // NOTEN-ÜBERSICHT ne liste que les hommes qui portent DÉJÀ un événement
  // (`filter` sur `n.gesamt != null || n.objektiv != null`, plus bas) et les
  // seuls boutons qui posent un événement objectif (`objektivAktionen`) vivent
  // DANS ces lignes-là. Un Mitarbeiter fraîchement inscrit n'apparaissait donc
  // nulle part, et personne ne pouvait lui poser son PREMIER « LN verspätet » —
  // porte existante, inatteignable. Le mur de pastilles n'est pas la réponse
  // (décision 08.08.2026, même piège que le formulaire ci-dessus) : on pioche
  // un nom dans une liste, et les MÊMES boutons s'appliquent à lui.
  const [ersterMa, setErsterMa] = useState("");
  // n°206 : la trace du barème se charge à la demande — elle vit dans le
  // journal central, pas dans `state:notation`.
  const [regelVerlauf, setRegelVerlauf] = useState([]);
  const ladeRegelVerlauf = useCallback(async () => {
    try { setRegelVerlauf(await notationRepository.regelnVerlauf()); }
    catch { setRegelVerlauf([]); }
  }, []);
  const offen = useMemo(() => offeneStellungnahmen(no.stellungnahmen), [no.stellungnahmen]);
  const erledigt = useMemo(() => (no.stellungnahmen || []).filter((s) => s.status === "erledigt"), [no.stellungnahmen]);
  const offeneFragen = useMemo(() => offeneSchuldfragen(no.stellungnahmen, no.bewertungEreignisse),
    [no.stellungnahmen, no.bewertungEreignisse]);
  // R33 : closes par la réponse, Schuldfrage pas encore tranchée (voir le
  // bloc sous la liste des affaires ouvertes).
  const wartenAufEntscheid = useMemo(() => erledigt
    .map((s) => ({ s, maIds: (s.verursacher || []).filter((maId) =>
      ((s.antworten || {})[maId] && clean(s.antworten[maId].text))
      && schuldStand(s, maId, no.bewertungEreignisse).status === "offen") }))
    .filter((x) => x.maIds.length > 0),
  [erledigt, no.bewertungEreignisse]);
  // 05.09.2026 — décision n°20 : ce que la machine a constaté et que personne
  // n'a encore tranché. La règle de tri vit dans `logic.js` (les plus récentes
  // d'abord) — l'écran ne s'en refait pas une seconde.
  const offeneVs = useMemo(() => offeneVorschlaege(no.notenVorschlaege), [no.notenVorschlaege]); useSinnMelden("notation", notationKonstate, no.laedt === false ? { vorschlaege: offeneVs, stellungnahmen: offen } : null);   // Z1 fix 4 (zwilling:alle_sinne_1213, AUS : rien ne part ; seuls des nombres partent)
  // Le barème réglé par l'entreprise — toujours complété par le standard.
  const regeln = useMemo(() => notationRegelnMitStandard(no.regeln), [no.regeln]);
  const aktionen = useMemo(() => objektivAktionen(regeln), [regeln]);
  // n°201 — le tri-état de la semaine, en LECTURE SEULE : de quoi calculer le
  // taux de réponse que le Wortlaut exige, sans poser le moindre événement.
  const best = useBestaetigung(week);
  const noten = useMemo(() => (mitarbeiter || [])
    .map((m) => {
      const n = notationFuerMa(no.bewertungEreignisse, m.id, regeln.startwert);
      // PIÈGE DES CLÉS (payé au n°196) : le plan indexe par NOM, la notation
      // par ID. Se tromper ici rendrait 0 Schicht pour tout le monde — et un
      // écran muet ressemble à un écran juste.
      const gesamt = week && m.name ? alleSchichtenVon(week, m.name).length : 0;
      const stumm = week && m.name ? offeneVon(week, m.name, best.statusMap).length : 0;
      const quote = antwortQuote({ gesamt, ohneAntwort: stumm });
      // La note objective est la MOYENNE des composantes réellement mesurées.
      // Une composante absente ne compte pas pour zéro : elle ne compte pas.
      const live = objektiveNoteAusQuoten({ bestaetigtQuote: quote });
      return { m, n, quote, gesamt, beantwortet: gesamt - stumm, objektivLive: live.wert };
    })
    .filter((x) => x.n.gesamt != null || x.n.objektiv != null)
    .sort((a, b) => (a.n.gesamt ?? 999) - (b.n.gesamt ?? 999)),
  [mitarbeiter, no.bewertungEreignisse, regeln.startwert, week, best.statusMap]);

  // S75 — ceux qui ne portent AUCUN événement : invisibles dans la liste
  // ci-dessus (et c'est voulu : 66 lignes à 100 ne se lisent pas), donc
  // atteignables uniquement par ce sélecteur.
  const ohneNote = useMemo(() => ohneBewertung(mitarbeiter, no.bewertungEreignisse),
    [mitarbeiter, no.bewertungEreignisse]);

  const save = async (s) => {
    try { await no.stellungnahmeSpeichern(s); toast && toast("✓ " + tt("Stellungnahme gespeichert")); setForm(false); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const erledigen = async (id) => {
    try { await no.stellungnahmeStatus({ id, status: "erledigt" }); toast && toast("✓ " + tt("Stellungnahme erledigt")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const entscheiden = async (id, mitarbeiterId, entscheidung, begruendung) => {
    try {
      await no.schuldEntscheiden({ id, mitarbeiterId, entscheidung, begruendung, entschiedenVon: akteur });
      toast && toast("✓ " + tt(entscheidung === "verschuldet" ? "Verschulden festgestellt"
        : entscheidung === "kein_verschulden" ? "kein Verschulden" : "Entscheidung zurückgenommen"));
      return true;
    } catch (e) { toast && toast(tt(e.message), "err"); return false; }
  };
  // 05.09.2026 — S65 : la réponse entre DANS l'affaire. `eingegangenAm` est
  // l'heure de SAISIE de l'homme (le train, le hors-ligne) quand elle est
  // connue — pas celle où le texte est arrivé à la Disposition.
  const antworten = async (id, mitarbeiterId, text, eingegangenAm) => {
    try {
      await no.stellungnahmeAntworten({ id, mitarbeiterId, text, wer: akteur,
        eingegangenAm: clean(eingegangenAm) ? new Date(eingegangenAm).toISOString() : null });
      toast && toast("✓ " + tt("Stellungnahme beantwortet"));
      return true;
    } catch (e) { toast && toast(tt(e.message), "err"); return false; }
  };
  // 05.09.2026 — décision n°20 : la main qui tranche la proposition. Le refus
  // de la porte (motif manquant, proposition introuvable, mois clos) remonte
  // au toast comme partout ailleurs ici — l'écran n'écrit aucune règle qu'il
  // serait seul à connaître.
  // 05.09.2026, superviseur des cent — LE HANDLER PORTAIT LE NOM D'UNE AUTRE
  // PORTE. Il s'appelait `vorschlagEntscheiden` : le nom d'une action du
  // MAGASIN MATÉRIEL (`materialRepository.vorschlagEntscheiden`), alors qu'il
  // ouvre `ereignisEntscheiden`. C'est exactement ce que le garde n°147
  // interdit depuis l'ombrage qui l'a fait naître — « porter le nom oblige à
  // appeler ». Le garde n'est pas assoupli : le handler prend le nom de la
  // porte qu'il ouvre vraiment.
  const ereignisEntscheiden = async (id, entscheidung, begruendung) => {
    try {
      await no.ereignisEntscheiden({ id, entscheidung, begruendung, wer: akteur });
      toast && toast("✓ " + tt(entscheidung === "angenommen"
        ? "Vorschlag angenommen" : "Vorschlag abgelehnt"));
      return true;
    } catch (e) { toast && toast(tt(e.message), "err"); return false; }
  };
  // 04.09.2026 — R6 : le retour du point posé à la main. Le motif part avec
  // le geste (il devient la colonne `grund` du Verlauf) ; le refus — rôle,
  // motif vide, mois clos — remonte au toast comme partout ailleurs ici.
  const punktZuruecknehmen = async (bewertungId, grund) => {
    try {
      await no.bewertungLoeschen({ bewertungId, grund, akteur, drole });
      toast && toast("✓ " + tt("Zurücknehmen"));
      return true;
    } catch (e) { toast && toast(tt(e.message), "err"); return false; }
  };
  // Composante objective (LN verspätet / Tankbeleg fehlt / Dokument spät) — baisse
  // la note de fiabilité de façon transparente (Wortlaut §2.6, note de fiabilité).
  // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CET ENVOI, UNE PAR
  // (HOMME, MOTIF). Chaque bouton est un envoi a lui : une clef unique pour
  // tout l'ecran ferait passer le point d'un second homme pour un doublon du
  // premier. Frappee au premier clic et gardee tant que l'envoi n'a pas
  // reussi — un double clic retirait deux fois les memes points.
  // BUGS-947 — LA FRAPPE DE LA CLEF SORT DU CORPS DU COMPOSANT. `Math.random`
  // et `Date.now` lus ici faisaient dire a react-hooks/purity « Cannot call
  // impure function during render », et il a raison sur la LETTRE : le corps
  // d'un composant doit se relire sans changer de resultat. La clef, elle, ne
  // se frappe qu'au premier clic (`objRuf` n'est appele que par
  // `objektivBuchen`) et ne change pas ensuite. Meme valeur, meme
  // comportement, meme memoire : seule la fonction demenage au module.
  const objRufRef = useRef({});
  const objRuf = (k) => (objRufRef.current[k] = objRufRef.current[k] || neueObjRufKlef());
  const objektivBuchen = async (mId, a) => {
    const rufKey = `${mId}|${a.quelle}`;
    try {
      await no.bewertungHinzufuegen({ mitarbeiterId: mId, quelle: a.quelle, delta: a.delta,
        notiz: quelleLabel(a.quelle), erstelltVon: akteur, clientRequestId: objRuf(rufKey) });
      delete objRufRef.current[rufKey];
      toast && toast("✓ " + tt(quelleLabel(a.quelle)) + " (" + a.delta + ")"); return true;
    } catch (e) { toast && toast(tt(e.message), "err"); return false; }
  };
  if (no.laedt) return <NotationSkelett />;

  /* 14.10.2026, ANC3 — la racine de l'écran porte le nom de la vue (`notation`,
     58 cit., KONTROLLE ; décision ④, forme K16), comme `BilanzSchirm.jsx:39`. */
  return (
    <div className="kf-lt rf-dispo-notation" data-anker="notation">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📝")}</span>
          <span className="sec-t">{tt("STELLUNGNAHMEN")} ({zahlOderStrich(offen.length, QUELLE.notation)} {tt("offen")})</span>
          {offeneFragen.length > 0 &&
            <span className="kf-chip orange st-kopf-chip">
              ⚖ {offeneFragen.length} {tt("Schuldfrage(n) zu entscheiden")}</span>}
          <span className="grow" />
          {darf && !form && <button className="btn-ghost sm no-print koo-sec-btn" onClick={() => setForm(true)}>＋ {tt("Erfassen")}</button>}
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Einen Vorfall festhalten und die betroffenen Mitarbeiter nennen. Genannt zu sein senkt KEINE Note: die Schuldfrage wird für jeden einzeln von Hand entschieden — und eine Entscheidung lässt sich zurücknehmen.")}</div>
          {/* 06.09.2026 · S75/KONF2 — `onReset` RENDAIT déjà le barème standard
              (`regelnZuruecksetzen` → `notationRegelnMitStandard(null)`) et cet
              emballage le jetait. Le panneau ne pouvait donc pas se
              resynchroniser sur ce qui venait d'être écrit : il gardait à
              l'écran le chiffre d'avant. On rend la réponse. */}
          {!darf && <div className="hint">{tt("Nur Lesen — für Bewertungen und die Schuldfrage fehlt dir das Schreibrecht.")}</div>}
          {darf && <RegelnPanel regeln={regeln} eigen={no.regelnEigen} toast={toast}
            verlauf={regelVerlauf} onVerlauf={ladeRegelVerlauf}
            onSave={async (r) => { await no.regelnSpeichern(r); await ladeRegelVerlauf(); }}
            onReset={async (grund) => { const neu = await no.regelnZuruecksetzen(grund); await ladeRegelVerlauf(); return neu; }} />}
          {darf && form && <Formular week={week} mitarbeiter={mitarbeiter} akteur={akteur} onSave={save} onClose={() => setForm(false)} />}
          {/* 05.09.2026 — l'état vide a une FORME (langue de design premium,
              §7). Le mot ne bouge pas : la surface, elle, dit « rien ici ». */}
          {!offen.length && !form &&
            <LeerOderFehlerSchalter quelle={NOTATION_KEY}><div className="empty">
              <span className="empty-ic" aria-hidden="true">📝</span>
              {tt("Keine offenen Stellungnahmen.")}
            </div></LeerOderFehlerSchalter>}
          <div className="kf-liste ganz st-liste">
            {offen.map((s) => (
              <div key={s.id} className="kf-item rot" data-notation-key={s.id}>
                <div className="kf-item-h"><b className="kf-item-t">📝 {s.betreff}</b>
                  <span className="grow" /><span className="kf-chip grau">{s.baustelle}</span>
                  <span className="kf-chip orange">{tt("offen")}</span></div>
                {s.text && <div className="kf-item-g">{s.text}</div>}
                {!(s.verursacher || []).length &&
                  <div className="kf-item-z"><span>👤 {tt("kein Mitarbeiter genannt")}</span></div>}
                {(s.verursacher || []).map((maId) => (
                  <SchuldZeile key={maId} name={maName(mitarbeiter, maId)}
                    stand={schuldStand(s, maId, no.bewertungEreignisse)}
                    antwort={(s.antworten || {})[maId] || null}
                    nurLesen={!darf}
                    onAntwort={(t, am) => antworten(s.id, maId, t, am)}
                    onEntscheiden={(e, g) => entscheiden(s.id, maId, e, g)} />
                ))}
                <div className="kf-item-z"><span>📅 {tagLbl(s.createdAt)}</span></div>
                {darf && <div className="kf-lt-akt no-print">
                  <button className="btn-ghost sm" onClick={() => erledigen(s.id)} data-anker="notation.notation.stellungnahme-status" data-wert="erledigt">✓ {tt("Erledigt")}</button>
                  <button aria-label={tt("Löschen")} className="linkbtn" title={tt("Löschen")} data-anker="notation.notation.stellungnahme-loeschen"
                    onClick={() => stellungnahmeLoeschenMitFrage(s, async (grund) => {
                      try { await no.stellungnahmeLoeschen(s.id, grund); toast && toast("✓ " + tt("Gelöscht")); }
                      catch (e) { toast && toast(tt(e.message), "err"); }
                    })}>🗑</button>
                </div>}
              </div>
            ))}
          </div>
          {/* R33 — LA RÉPONSE CLÔT L'AFFAIRE AVANT LA DÉCISION.
              `stellungnahmeAntworten` passe l'affaire « erledigt » dès que plus
              personne n'est attendu (S65) ; la carte ERLEDIGT est une lecture
              (C-18). La Schuldfrage pour laquelle on avait demandé la version
              de l'homme ne se tranchait donc plus nulle part. Les affaires
              closes dont un homme a RÉPONDU sans que sa Schuldfrage soit
              tranchée se tranchent ici — et seulement elles : une affaire
              close à la main sans réponse reste ce qu'on en a fait. */}
          {darf && wartenAufEntscheid.length > 0 && (
            <div className="kf-liste ganz st-liste">
              {wartenAufEntscheid.map(({ s, maIds }) => (
                <div key={s.id} className="kf-item orange" data-notation-key={s.id}>
                  <div className="kf-item-h"><b className="kf-item-t">📝 {s.betreff}</b>
                    <span className="grow" /><span className="kf-chip grau">{s.baustelle}</span>
                    <span className="kf-chip orange">{tt("Antwort liegt vor — Schuldfrage noch offen")}</span></div>
                  {s.text && <div className="kf-item-g">{s.text}</div>}
                  {maIds.map((maId) => (
                    <SchuldZeile key={maId} name={maName(mitarbeiter, maId)}
                      stand={schuldStand(s, maId, no.bewertungEreignisse)}
                      antwort={(s.antworten || {})[maId] || null}
                      onEntscheiden={(e, g) => entscheiden(s.id, maId, e, g)} />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          05.09.2026 — DÉCISION n°20 DE PROPRIETAIRE (S65), ≠ RECO : « Pünktlichkeit
          — PROPOSITION PUIS DÉCISION HUMAINE ».

          La porte était écrite (repository `puenktlichkeitBuchen` ne pose plus
          le point, il le PROPOSE ; `ereignisEntscheiden` le tranche), et elle
          n'avait aucun écran : la proposition dormait dans le magasin, la note
          ne bougeait plus jamais pour un retard, et « proposition puis
          décision » se lisait « proposition puis rien ». Ce panneau est la
          seconde moitié de la décision.

          IL DISPARAÎT QUAND IL N'Y A RIEN À TRANCHER : une section vide sur un
          écran de travail se lit comme une panne. Les propositions REFUSÉES ne
          reviennent pas ici — un constat refusé reste au dossier (statut
          `abgelehnt`), il n'attend plus personne ; les propositions ACCEPTÉES
          sont devenues des points de note et se reprennent là où les points se
          reprennent (`NotenPosten`, ↺ Zurücknehmen), jamais deux portes pour
          le même geste. ============================================================ */}
      {q2An() ? <NotationFakten notation={no} mitarbeiter={mitarbeiter} darf={darf} toast={toast} /> : <NotationZwilling notation={no} mitarbeiter={mitarbeiter} darf={darf} toast={toast} />}{offeneVs.length > 0 && (
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("⚖")}</span>
            <span className="sec-t">{tt("Notenpunkt vorgeschlagen")} ({offeneVs.length})</span>
            <span className="kf-chip orange st-kopf-chip">{tt("Vorgeschlagen")}</span></div>
          <div className="sec-b">
            <div className="kf-liste ganz st-liste">
              {offeneVs.map((v) => (
                <VorschlagZeile key={v.id} v={v} name={maName(mitarbeiter, v.mitarbeiterId)} nurLesen={!darf}
                  onEntscheiden={(e, g) => ereignisEntscheiden(v.id, e, g)} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("★")}</span>
          <span className="sec-t">{tt("NOTEN-ÜBERSICHT")} ({zahlOderStrich(noten.length, QUELLE.notation)})</span></div>
        <div className="sec-b">
          {(() => { try { return schalterAn("notation:hilfe_objektiv"); } catch { return false; } })() ? <div className="hint">{tt("Nur für Disposition & Leitung sichtbar — nie für den Mitarbeiter (§3.4 DSGVO). Objektive Note = Bestätigungs-Quote, laufend aus den Antworten gerechnet. LN-Termintreue, Tankbelege und Dokumente zählen nur, wenn sie hier per Knopf gebucht werden.")}</div> : <div className="hint">{tt("Nur für Disposition & Leitung sichtbar — nie für den Mitarbeiter (§3.4 DSGVO). Objektive Note = Bestätigungs-Quote + LN-Termintreue + Tankbelege + Dokumente.")}</div>}{/* P85 · QCM K27.3b : texte corrigé sous Schalter notation:hilfe_objektiv EIN ; AUS = texte d'hier */}
          {!noten.length &&
            <LeerOderFehlerSchalter quelle={NOTATION_KEY}><div className="empty">
              <span className="empty-ic" aria-hidden="true">★</span>
              {tt(leerSatz("Noch keine Bewertungen.", QUELLE.notation))}
            </div></LeerOderFehlerSchalter>}
          <div className="kf-liste ganz st-liste">
            {noten.map(({ m, n, quote, gesamt, beantwortet, objektivLive }) => {
              // n°200 : la vue posait un SECOND filtre `d < 0` par-dessus celui
              // de la logique — deux portes pour la même exclusion. On montre
              // desormais chaque poste, positif comme negatif, pour que le
              // total se refasse a la main.
              const gruende = Object.entries(n.posten || {}).filter(([, d]) => d !== 0);
              return (
              /* 15.10.2026, ANC3 — ICI SE LIT `hoch474-notation` (7 cit.) : « la
                 ligne de note d'une personne (nom, points, motif) ». RIEN N'EST
                 POSÉ SOUS CE NOM, ET C'EST VOULU : `leser-anker-poser.test.js`
                 ⑲ (K7, 15.10) interdit tout `data-anker`/`data-testid` littéral
                 contenant `hoch474` dans `src/` — un `hoch474-*` est l'id d'une
                 RECETTE d'écran, jamais un nom d'ancre. La ligne garde sa clef
                 `data-notation-key={m.id}` et son `data-id`, par quoi un
                 sélecteur l'atteint ; la racine de l'écran porte `notation`,
                 posée plus haut sur `.kf-lt`. Le nom du lecteur attend que K7
                 tranche ce qu'il doit lire (question ⑥ de TABLEAU/ANC3.md). */
              <div key={m.id} className={"kf-item " + (NOTE_FARBE[noteStufe100(n.gesamt, regeln)] || "grau")} data-notation-key={m.id} data-id={m.id}>
                <div className="kf-item-h"><b className="kf-item-t">{m.name}</b>
                  <span className="grow" />
                  {/* n°201 : la note objective CALCULÉE passe devant celle
                      déduite d'événements — c'est elle que le Wortlaut
                      demande. À défaut, l'ancienne reste. */}
                  <NoteChip wert={objektivAnzeige(objektivLive, n)} label={tt("objektiv")} regeln={regeln} />{/* AUDIT2-1113 A2-gestes-08 : AUS = objektivLive ?? n.objektiv, au bit près */}
                  {quote != null && (
                    <span className="kf-chip grau st-quelle"
                      title={tt(quelleLabel("bestaetigungs_quote"))}>
                      {tt(quelleLabel("bestaetigungs_quote"))}: {quote}% ({beantwortet}/{gesamt})</span>
                  )}
                  <NoteChip wert={n.gesamt} label={tt("gesamt")} regeln={regeln} />
                  {n.stellungnahmen > 0 && <span className="kf-chip rot">📝 {n.stellungnahmen}</span>}
                </div>
                {gruende.length > 0 && (
                  <div className="kf-item-z st-akt">
                    {gruende.map(([q, d]) => (
                      <span key={q} className={"kf-chip st-quelle " + (d > 0 ? "gruen" : "grau")}>{tt(quelleLabel(q))}: {d > 0 ? `+${d}` : d}</span>
                    ))}
                  </div>
                )}
                <NotenPosten ereignisse={n.ereignisse} drole={drole} onLoeschen={punktZuruecknehmen} />
                {darf && <div className="kf-lt-akt no-print st-akt">
                  {aktionen.map((a) => (
                    <button key={a.quelle} className="btn-ghost sm" title={tt(quelleLabel(a.quelle)) + " (" + a.delta + ")"}
                      onClick={() => objektivBuchen(m.id, a)} data-anker="notation.notation.bewertung-hinzufuegen">{a.ic} {tt(a.label)} {a.delta}</button>
                  ))}
                </div>}
              </div>
              );
            })}
          </div>
          {/* S75, 05.09.2026 — LA PORTE DU PREMIER POINT. Sans elle, les
              boutons de notation n'existent que pour ceux qui sont DÉJÀ
              notés : personne ne pouvait commencer. */}
          {darf && ohneNote.length > 0 && (
            <div className="kf-item grau ma-ohne-note">
              {/* AUCUNE CLÉ NEUVE ICI, ET C'EST VOULU : `src/i18n*.js` ne
                  s'édite pas depuis ce module, et le garde `i18n.coverage`
                  refuse à raison une clé sans ses six langues. On réemploie
                  donc « Noch keine Bewertungen. » et « Mitarbeiter auswählen … »,
                  déjà traduites. La phrase d'explication est proposée à la
                  session dans `i18n_manquant`. */}
              <div className="kf-item-h">
                <b className="kf-item-t">☆ {tt(leerSatz("Noch keine Bewertungen.", QUELLE.notation))} {nichtAllesGeladen(QUELLE.notation) ? "" : `(${ohneNote.length})`}</b>
              </div>
              <div className="kf-lt-akt no-print st-akt">
                <JosanWahl className="inp no-print w-text" value={ersterMa}
                  onChange={(e) => setErsterMa(e.target.value)}>
                  <option value="">{tt("Mitarbeiter auswählen …")}</option>
                  {ohneNote.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </JosanWahl>
                {aktionen.map((a) => (
                  <button key={a.quelle} className="btn-ghost sm" disabled={!ersterMa}
                    title={tt(quelleLabel(a.quelle)) + " (" + a.delta + ")"}
                    onClick={() => ersterPunktBuchen(() => objektivBuchen(ersterMa, a), setErsterMa)}>
                    {a.ic} {tt(a.label)} {a.delta}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {erledigt.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("✓")}</span>
            <span className="sec-t">{tt("ERLEDIGT")} ({erledigt.length})</span></div>
          <div className="sec-b"><div className="kf-liste">
            {/* 04.09.2026 — RÈGLE (2) DE PROPRIETAIRE, relevé C-18. La carte
                « erledigt » ne montrait QUE le titre, la Baustelle et le
                statut : le texte de l'affaire, les hommes nommés et la
                Schuldfrage — que la MÊME Stellungnahme affichait tant qu'elle
                était ouverte — disparaissaient à la clôture. Une affaire close
                reste l'affaire qui a baissé une note ; elle doit pouvoir se
                relire. Elle s'ouvre ici sur place (`<details>`, replié par
                défaut, clavier compris) plutôt que par un `goto` : il n'existe
                pas d'autre écran où cet objet vive. LECTURE SEULE — aucun
                geste de décision n'est recopié ici. */}
            {erledigt.map((s) => (
              <details key={s.id} className="kf-item gruen st-erledigt">
                <summary className="st-erledigt-sum">
                  <span className="kf-item-h"><b className="kf-item-t">{s.betreff}</b>
                    <span className="grow" /><span className="kf-chip grau">{s.baustelle}</span>
                    <span className="kf-chip gruen">{tt("erledigt")}</span></span>
                </summary>
                {s.text && <div className="kf-item-g">{s.text}</div>}
                {!(s.verursacher || []).length &&
                  <div className="kf-item-z"><span>👤 {tt("kein Mitarbeiter genannt")}</span></div>}
                {(s.verursacher || []).map((maId) => {
                  const st = schuldStand(s, maId, no.bewertungEreignisse);
                  // 05.09.2026 — S65 : une affaire close garde la version de
                  // l'homme. Sans elle, on relit une décision sans son motif.
                  const aw = (s.antworten || {})[maId] || null;
                  return (
                    <div key={maId} className="kf-item-z koo-wrap">
                      <span>👤 <b>{maName(mitarbeiter, maId)}</b></span>
                      <span className={"kf-chip " + (st.status === "verschuldet" ? "rot"
                        : st.status === "kein_verschulden" ? "gruen" : "orange")}>{tt(st.wort)}</span>
                      {st.delta != null && <span className="kf-chip rot">{st.delta}</span>}
                      {st.begruendung && <span className="fns">— {st.begruendung}</span>}
                      {st.entschiedenVon &&
                        <span className="fns">({st.entschiedenVon}, {tagLbl(st.entschiedenAm)})</span>}
                      {aw && <span className="fns st-antwort-lang">
                        💬 {tagLbl(aw.beantwortetAm)}
                        {aw.sprache ? " · " + String(aw.sprache).toUpperCase() : ""} — {aw.text}</span>}
                    </div>
                  );
                })}
                <div className="kf-item-z"><span>📅 {tagLbl(s.createdAt)}</span></div>
              </details>
            ))}
          </div></div>
        </section>}
    </div>
  );
}
// mod-notation 1111 ⑨ (en fin de fichier : rien ne se décale) — le nom choisi sous « Noch keine Bewertungen » ne s'efface que si le point est vraiment écrit. Exporté pour que le banc le joue.
export async function ersterPunktBuchen(buchen, setze) { if (await buchen()) setze(""); }
