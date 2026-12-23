// ============================================================
//  NotificationCenter — liste groupée « Zu erledigen » / « Infos »
//  (PLAN-V2 §5). Priorités visuelles : liseré gauche + pastille
//  (kritisch=rouge, wichtig=ambre, info=neutre), filtre Tag/Woche/Monat,
//  i18n via tt(). REFINEMENT #11 : chaque notif porte ses Handlungen
//  contextuelles (registre typ→actions) — l'action s'exécute au clic
//  sans quitter la cloche (bestaetigen/ablehnen/snooze) ou ouvre l'écran
//  pré-positionné (nav). L'accusé kritisch reste garanti (§5).
// ============================================================
import { useState, useContext } from "react"; import { AktIcon, ErinnernGruppe } from "../glockeLinien.jsx"; import { GLOCKE_PANEL_SCHALTER } from "./glockePanelLage.js"; import { schalterAn } from "../../../lib/schalterKarte.js";   // HOTFIX CLOCHE 17.11 (glocke:panel_v2) : icônes au trait, commande « Erinnerung » groupée
import "./glockeCibles.css"; import { tt } from "../../../i18n.js";   // W10-glocke (M3, 12.11) : la feuille des cibles s'importe SUR CETTE LIGNE — plusieurs bancs citent NotificationCenter.jsx par numero de ligne (254, 291, 384)
import { istMaMeldung } from "../maMeldung.js"; import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";   // Z1 audit-fix 13.12
import { anrufZiel } from "../anrufMa.js"; import { AnrufStammdaten } from "../anrufKontext.js";   // 06.11.2026 · anrufen-glocke (B)
import { frage } from "../../../lib/frage.js"; import { einNameAn, signalZeile } from "../../signale1216/einName1223.js";
import { filterePeriode, ergaenzeOffene, relZeit, relFrist, istOffen, aktionenFuer,
  schichtVergangen, hinweisMitBaustelle } from "../logic.js"; import { sperrtTun } from "../dokumentSperrt1223.js"; import { gruppiereMitArchiv, istHochzuholen, hochHinweis } from "../alter.js";   import { buendelAn, buendelnAbschnitte, istBuendel } from "../tagesBuendel1213.js"; import BuendelZeile from "./glockeBuendel1213.jsx";   /* N3 Q2 (13.12) point 1 : une ligne par sujet et par jour (n3:q2_reste_1213) */ /* QCM 30.10.2026 · E3 — « Archiver les infos après 30 jours, faire remonter les alertes critiques après 7 jours » */
// Konzept Optimierung 08.08 §11.1 : regrouper, prioriser, dire quoi faire.
import { meldungenGruppieren, naechsteAktion, prioKlasse } from "../../../lib/aktionen.js";
// §11.1 — le balayage groupé : ce qui est RÉGLÉ s'en va, ce qu'on ne sait
// pas juger reste (et le nombre de cloches laissées est dit).
import { aufraeumenAusfuehren, PRUEFBARE } from "../aufraeumen.js";
// 05.09.2026 · S17 — un message qui arrive en MORCEAUX se traduit morceau par
// morceau, chez le lecteur (n°163 ②). Les anciens, plats, passent par `tt`
// comme avant : la cloche ne perd rien de ce qu'elle affichait déjà.
import { textAusTeilen } from "../ereignisse.js";
// 11.09.2026 · ORDRE DE PROPRIETAIRE — l'aperçu de la maison, le même que le
// Postfach et le Datencenter : une pièce ne s'ouvre pas dans un onglet vide.
import DateiVorschau from "../../../components/DateiVorschau.jsx"; import GlockeReich from "./GlockeReich.jsx"; import { GlockeWochen } from "../glockeWochen.js"; import { infoStandardAn, nachStufen, lageSatz } from "../infoStandard1223.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";   /* N1 (13.12) */

const PERIODEN = [["tag", "Heute"], ["woche", "Woche"], ["monat", "Monat"], ["alle", "Alle"]];
// À partir d'ici, une liste ne se lit plus ligne à ligne : on regroupe.
const GRUPPE_AB = 6;
// 477 (clause 442) : la section « Infos » se lit par pages de vingt.
const INFOS_SEITE = 20;

/** Une notification vue comme un « fait » du §11 — on ne devine rien qui
 *  n'y soit pas : sans montant, il n'y a pas de montant. */
const alsMeldung = (n) => ({
  id: n.id, typ: n.typ || n.titel, titel: n.titel,
  baustelle: (n.ziel && n.ziel.baustelle) || "",
  maName: (n.ziel && n.ziel.maName) || "",
  faelligAm: n.deadline, createdAt: n.created_at,
  // n°358 (Wortlaut 167) — le mot DÉCLARÉ voyage jusqu'au score. Avant, il
  // était jeté ici et seul un proxy `blockiert: prioritaet === "kritisch"`
  // en survivait (25 points, sous hochAb, avec le motif INVENTÉ « blockiert
  // einen Vorgang ») : un kritisch déclaré pesait moins qu'un vrai wichtig.
  // Le proxy meurt — `blockiert` redevient le champ des appelants qui SAVENT
  // qu'un processus est bloqué ; le déclaré porte ses propres points.
  prioritaet: n.prioritaet,
  ziel: n.ziel,
});
// Petit glyphe par nature d'action (nav volontairement sobre : le libellé porte le sens).
const AKT_ICON = { bestaetigen: "✓ ", ablehnen: "✕ ", snooze: "⏰ ", nav: "", antworten: "✎ " };

// ============================================================
//  04.09.2026 — R7 · LE CHEMIN DE RETOUR DE LA CLOCHE, SUR LA CLOCHE.
//
//  TROIS PORTES ÉTAIENT NÉES LA VEILLE SANS UN SEUL BOUTON (garde G8, rouge) :
//  `statusKorrigieren`, `markUngelesen`, `quittungZuruecknehmen`. Écrites,
//  benchées, motivées, tracées — et injoignables. Une porte que personne ne
//  peut pousser ne protège rien : elle donne seulement l'impression que le
//  retour existe.
//
//  LA RÈGLE DU 04.09 s'applique ici mot pour mot : le motif est PFLICHT (le
//  bouton reste inactif et dit pourquoi), la ligne de Verlauf part avec son
//  avant → après (repository l.441), et le geste appartient à celui qui l'a
//  posé — la garde est celle de la maison depuis le n°302 : sans handler
//  (vue empruntée), pas de bouton. Un visiteur ne défait pas la lecture de
//  quelqu'un d'autre, pas plus qu'il ne la pose.
// ============================================================
function Ruecknahme({ n, onKorrigieren }) {
  const [offen, setOffen] = useState(false);
  const [grund, setGrund] = useState("");
  if (!onKorrigieren) return null;
  // Rien de tranché, rien à défaire : on ne montre pas un retour vers un
  // état où l'on est déjà.
  if (!n.gelesen_am && !n.bestaetigt_am) return null;
  const stop = (e) => e.stopPropagation();
  if (!offen) {
    return (
      <div className="nc-rueck" onClick={stop}>
        <button className="nc-akt nc-rueck-b" data-anker="glocke.entscheidung-aendern" data-id={n.id}
          onClick={(e) => { stop(e); setOffen(true); }}>↩ {tt("Entscheidung ändern")}</button>
      </div>
    );
  }
  const leer = !grund.trim();
  return (
    <div className="nc-rueck" onClick={stop}>
      <input className="inp nc-rueck-g" data-anker="glocke.korrektur-grund" data-id={n.id} placeholder={tt("Grund (Pflicht)")}
        value={grund} onChange={(e) => setGrund(e.target.value)} />
      {n.gelesen_am && (
        <button className="nc-akt nc-rueck-b" disabled={leer}
          title={leer ? tt("Grund ist Pflicht") : ""}
          onClick={async (e) => { stop(e); if (await onKorrigieren(n, "ungelesen", grund) === false) return; /* audit 11.11 : échec → le motif saisi reste */ setOffen(false); setGrund(""); }}>
          ↩ {tt("Als ungelesen markieren")}</button>
      )}
      {/* 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE (audit A1-19). Ce bouton DÉFAIT une
          Bestätigung ou une Ablehnung DÉJÀ TRANCHÉE — l'accusé de réception
          d'un kritisch, par exemple — et un simple champ de motif en ligne
          suffisait à l'emporter. Le motif reste là où il était (le bouton est
          inactif tant qu'il manque) ; ce qui manquait, c'était la question. La
          décision reste révisable → pas de mot d'irréversible. */}
      {n.bestaetigt_am && (
        <button className="nc-akt nc-rueck-b" disabled={leer}
          title={leer ? tt("Grund ist Pflicht") : ""}
          onClick={async (e) => {
            stop(e);
            if (!await frage({
              titel: tt("Quittung zurücknehmen?"),
              text: n.titel || "",
              details: tt("Die bereits gegebene Quittung gilt danach als nicht gegeben. Der Schritt wird mit Grund im Verlauf festgehalten."),
              gefahr: true,
              okLabel: tt("Ja, Quittung zurücknehmen"),
            })) return;
            if (await onKorrigieren(n, "quittung", grund) === false) return; setOffen(false); setGrund("");
          }}>
          ↩ {tt("Quittung zurücknehmen")}</button>
      )}
      {/* Le REFUS reste — c'est un fait daté. Ce qui se corrige, c'est la
          phrase qui l'explique : une faute de frappe, un motif copié depuis
          la mauvaise ligne (audit l.300). Le champ ci-dessus sert alors de
          NOUVEAU motif, et la porte demande en plus pourquoi il change. */}
      {n.ablehnung_grund && (
        <button className="nc-akt nc-rueck-b nc-grund-korr" data-anker="glocke.ablehnung-grund-korrigieren" data-id={n.id} disabled={leer}
          title={leer ? tt("Grund ist Pflicht") : ""}
          onClick={async (e) => { stop(e); if (await onKorrigieren(n, "ablehnungGrund", grund) === false) return; setOffen(false); setGrund(""); }}>
          ✎ {tt("Grund der Ablehnung korrigieren")}</button>
      )}
      <button className="nc-akt" onClick={(e) => { stop(e); setOffen(false); setGrund(""); }}>
        {tt("Abbrechen")}</button>
    </div>
  );
}

// ============================================================
//  11.09.2026 · ORDRE DE PROPRIETAIRE — « la documentation doit pouvoir être
//  ENVOYÉE … » : donc REÇUE, donc ouverte.
//
//  Une cloche porte `dateien: ["<id>", …]` (et parfois le nom sous
//  `dateiName`). Le binaire vit dans `file:<id>` ; on ne le lit qu'AU CLIC —
//  une liste de vingt cloches ne va pas chercher vingt PDF pour les afficher
//  en petit. Une pièce dont le binaire a disparu le DIT : elle ne devient pas
//  un bouton qui ne fait rien.
// ============================================================
// ============================================================
//  06.11.2026 · LOT « anrufen » (tour 2, décision (A) de la coordination) —
//  JOINDRE LE MELDER DEPUIS LA CLOCHE, SANS NUMÉRO DANS LA CLOCHE.
//  La glocke d'une Meldung (Notfall, Problem, Absage : id `ma-meldung:…`)
//  ne porte AUCUN numéro ni champ `anrufen` : sa copie `state:notifv2` est
//  lue par toute session MA, et un payload se forge. Elle montre « Kontakt
//  öffnen », qui ouvre le fil Dispo↔MA (son `ziel`, `view: "msgs"`) ; l'appel
//  est dans l'en-tête du fil, numéro des Stammdaten (App.jsx, lien de kontakt.js).
//  Aucun champ du payload n'est lu : un `anrufen` forgé n'a aucun effet. Le
//  clic ne se propage pas (la ligne entière est un bouton).
// ============================================================
export function KontaktOeffnen({ n, onOeffnen }) {
  if (!istMaMeldung(n) || typeof onOeffnen !== "function") return null;
  return (
    <div className="nc-x nc-kontakt" data-testid="glocke.kontakt">
      <button type="button" className="linkbtn"
        onClick={(e) => { e.stopPropagation(); onOeffnen(n); }}
        onKeyDown={(e) => e.stopPropagation()}>
        💬 {tt("Kontakt öffnen")}
      </button>
    </div>
  );
}
// 06.11.2026 · LOT « anrufen-glocke » (partie B) — « 📞 <Name> anrufen ».
// Le Melder vient du SERVEUR (anrufMa.js : clé sous Symbol, posée à la lecture
// de la table), le numéro des Stammdaten de la Dispo (contexte). Rien n'est lu
// dans le payload. Sans Stammdaten, fiche, nom ou numéro : rien.
export function AnrufMelder({ n }) {
  const ziel = anrufZiel(n, useContext(AnrufStammdaten));
  if (!ziel) return null;
  return (
    <div className="nc-x nc-anrufen" data-testid="glocke.anrufen">
      <a className="linkbtn" href={ziel.href}
        onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
        📞 {ziel.melder ? `${tt("Melder")} ` : ""}{ziel.name} {tt("anrufen")}
      </a>
    </div>
  );
}

function Anhaenge({ n }) {
  const [datei, setDatei] = useState(null);
  const [laedt, setLaedt] = useState("");
  const [fehlt, setFehlt] = useState({});
  const ids = (Array.isArray(n && n.dateien) ? n.dateien : (n && n.dateiId ? [n.dateiId] : []))
    .map((x) => String(x || "")).filter(Boolean);
  if (!ids.length) return null;
  const oeffnen = async (id) => {
    setLaedt(id);
    try {
      const { getFile } = await import("../../../lib/files.js");
      const f = await getFile(id);
      if (f && f.data) setDatei({ ...f, name: f.name || n.dateiName || tt("Dokument") });
      else setFehlt((x) => ({ ...x, [id]: true }));
    } catch { setFehlt((x) => ({ ...x, [id]: true })); }
    setLaedt("");
  };
  return (
    // `nc-aktionen` / `nc-akt` / `nc-x` : aucune classe neuve, aucune feuille
    // de style à toucher — la cloche a déjà sa rangée de boutons.
    <div className="nc-aktionen">
      {ids.map((id, i) => (fehlt[id]
        ? <span key={id} className="nc-x">
          📎 {tt("Anhang nicht mehr im Speicher")}</span>
        : <button key={id} className="nc-akt"
          disabled={laedt === id}
          onClick={(e) => { e.stopPropagation(); oeffnen(id); }}>
          📎 {laedt === id ? tt("…")
            : (n.dateiName && ids.length === 1 ? n.dateiName
              : `${tt("Anhang")}${ids.length > 1 ? " " + (i + 1) : ""}`)}
        </button>))}
      {datei && <DateiVorschau file={datei} name={datei.name} onClose={() => setDatei(null)} />}
    </div>
  );
}

export function Eintrag({ n, now, onOeffnen, onAktion, onKorrigieren }) {
  const [grund, setGrund] = useState("");
  const offen = istOffen(n);
  // P047-F4 (11.11.2026) : une `info` n'est jamais « offen » (elle ne bloque
  // rien), mais tant que personne ne l'a lue elle n'est pas « erledigt » non
  // plus : le badge la compte, la ligne ne doit pas être estompée. Estompée =
  // close (kritisch accusée, wichtig lue) ou info LUE.
  const gedimmt = !offen && (prioKlasse(n.prioritaet) !== "info" || !!n.gelesen_am);
  const frist = offen && n.deadline ? relFrist(n.deadline, now) : null;
  const aktionen = aktionenFuer(n, { now }); const linien = schalterAn(GLOCKE_PANEL_SCHALTER);   // HOTFIX CLOCHE 17.11 : vrai seulement dans le panneau neuf (clé glocke:panel_v2)
  // n°191 : quand le geste tombe, l'écran DIT pourquoi. La phrase n'est pas
  // inventée ici — c'est mot pour mot celle que `relanceStufe` donne au
  // planificateur dès que `stundenBisStart < 0`, donc déjà traduite.
  const vergangen = schichtVergangen(n, now);
  // n°313 : la classe passe par `prioKlasse` — la feuille de style ne connaît
  // que trois mots (`p-kritisch`/`p-wichtig`/`p-info`) et l'application en
  // écrit sept dans `prioritaet`. Sans elle, `p-hoch` et `p-normal` rendaient
  // un bord ENTIÈREMENT TRANSPARENT (`rgba(0,0,0,0)`, mesuré le 21.08) : un
  // `Dokument ABGELAUFEN` était moins visible qu'une info de confort. La
  // table n'est pas neuve — c'est celle que l'en-tête de groupe applique
  // déjà (l.87-88) et celle que `PRIO_WORT` déclare (`hoch → wichtig`).
  return (
    <div
      className={"nc-item p-" + prioKlasse(n.prioritaet) + (gedimmt ? " erledigt" : "")}
      role="button" tabIndex={0}
      onClick={() => onOeffnen(n)}
      onKeyDown={(e) => { if (e.target !== e.currentTarget) return; /* EXT-04 : une touche d'un champ (motif) ou d'un bouton de la ligne n'ouvre pas l'avis */ if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOeffnen(n); } }}>
      <span className="nc-dot" aria-hidden="true" />
      <div className="nc-main">
        <div className="nc-t">
          <span>{tt(n.titel)}</span>
          {!n.gelesen_am && <i className="nc-neu" title={tt("Ungelesen")} />}
        </div>
        {/* 05.09.2026 · S17 — un message livré en MORCEAUX se traduit morceau
            par morceau (n°163 ②) ; un message plat garde exactement la porte
            qu'il avait, `tt(n.text)`, et le banc n°355 ③ la surveille. */}
        {signalZeile(n) && <div className="nc-x" data-anker="glocke.signal-name">{tt(signalZeile(n))}</div>}{n.textTeile && <div className="nc-x">{textAusTeilen(n.textTeile, tt)}</div>}
        {!n.textTeile && n.text && <div className="nc-x">{tt(n.text)}</div>}{sperrtTun(n) && <div className="nc-x" data-anker="glocke.sperrt-tun">{tt(sperrtTun(n))}</div>}<GlockeReich n={n} now={now} />
        {vergangen && <div className="nc-x nc-vergangen">⌛ {tt("Schicht liegt in der Vergangenheit — nur der Einsatzleiter kann noch nachtragen")}</div>}{istHochzuholen(n, now) && <div className="nc-x nc-vergangen" data-testid="glocke.hochgeholt">⚠ {tt(hochHinweis(n, now))}</div>}{/* E3 ② : eine kritische Glocke sagt selbst, wie lange sie schon auf ihre Quittung wartet */}
        <div className="nc-meta">
          <span className="nc-zeit">{relZeit(n.created_at, now)}</span>
          {frist && <span className={"nc-frist" + (frist.ueber ? " ueber" : "")}>⏱ {frist.text}</span>}
        </div>
        {/* ============================================================
            11.09.2026 · ORDRE DE PROPRIETAIRE — LA PIÈCE QUI VOYAGE AVEC LA CLOCHE.

            La documentation d'une Abteilung « doit pouvoir être envoyée à la
            Chefin, au Teamleiter ou au Master ». La porte déposait bien le PDF
            (`lib/files.js#saveFile`, magasin `file:<id>`) et la cloche partait
            avec `dateien: [id]` — mais AUCUN écran ne lisait ce champ. Le
            destinataire recevait l'annonce d'une pièce qu'il ne pouvait pas
            ouvrir : envoyée, jamais remise. C'est la forme de défaut n°3 (le
            déclencheur manquant) — la règle est juste, personne ne l'appelle.

            Le bouton sert TOUTE cloche qui porte une pièce, pas seulement la
            documentation : `dateien` est le champ de la maison, et l'aperçu
            est celui de la maison (`DateiVorschau`, le même que le Postfach
            et le Datencenter). Sans `dateien`, rien ne se monte.
            ============================================================ */}
        <AnrufMelder n={n} />
        <KontaktOeffnen n={n} onOeffnen={onOeffnen} />
        <Anhaenge n={n} />
        {/* 04.09.2026 — R7 · LE MOTIF D'UN REFUS SE RELIT LÀ OÙ LE REFUS SE
            VOIT. (audit l.300 / SZENARIEN S63.) Il partait au Verlauf et
            nulle part ailleurs : trois jours plus tard, la ligne disait
            « abgelehnt » et plus personne ne savait pourquoi. */}
        {n.ablehnung_grund && (
          <div className="nc-x nc-ablehngrund">✕ {tt("Grund")}: {n.ablehnung_grund}</div>
        )}
        {aktionen.length > 0 && (
          <div className="nc-aktionen">
            {/* Le champ n'apparaît QUE si un refus est possible : un champ de
                saisie sans geste derrière lui est du bruit. Le motif reste
                facultatif — `ablehnen` acceptait déjà un 3ᵉ argument que
                personne ne lui donnait ; on le lui donne enfin, sans changer
                ce que la porte accepte (un refus urgent ne se bloque pas sur
                un champ vide). */}
            {aktionen.some((a) => a.kind === "ablehnen") && (
              <input className="inp nc-grund" placeholder={tt("Grund der Ablehnung (optional)")}
                value={grund} onClick={(e) => e.stopPropagation()}
                onChange={(e) => setGrund(e.target.value)} />
            )}
            {aktionen.filter((a) => !linien || a.kind !== "snooze").map((a) => (
              <button key={a.key} data-anker={"glocke.aktion-" + a.kind} data-id={n.id} data-wert={a.stunden}
                className={"nc-akt nc-akt-" + a.kind + (a.prim ? " prim" : "")}
                onClick={(e) => { e.stopPropagation(); onAktion(n, a, { grund }); }}>
                {linien ? <AktIcon kind={a.kind} /> : (AKT_ICON[a.kind] || "")}{tt(a.label)}
              </button>
            ))}
            {/* SZENARIEN S73 — « le snooze 24 h n'est atteignable par
                personne » : `erinnern(who, id, stunden)` porte le paramètre
                depuis toujours, et l'écran ne l'a jamais fourni, donc c'était
                3 h ou rien. Une échéance qu'on repousse de trois heures dix
                fois de suite est un réveil, pas un report. */}
            {aktionen.filter((a) => a.kind === "snooze").map((a) => linien ? <ErinnernGruppe key={a.key + ":g"} a={a} n={n} onAktion={onAktion} grund={grund} /> : (
              <button key={a.key + ":24"} className="nc-akt nc-akt-snooze nc-snooze-24" data-anker="glocke.aktion-snooze-24" data-id={n.id} data-wert={24}
                title={tt("Auf morgen verschieben")}
                onClick={(e) => { e.stopPropagation(); onAktion(n, { ...a, stunden: 24 }, { grund }); }}>
                {tt("⏰ 24 h")}
              </button>
            ))}
          </div>
        )}
        <Ruecknahme n={n} onKorrigieren={onKorrigieren} />
      </div>
    </div>
  );
}

/**
 * §11.1 — UN GROUPE = UN PROBLÈME. « 10× Tankbeleg fehlt — 4 Baustellen »
 * au lieu de dix cloches. Le détail reste à un clic : on résume, on ne
 * cache pas.
 */
function Gruppe({ g, now, onOeffnen, onAktion, onKorrigieren }) {
  const [offen, setOffen] = useState(false);
  return (
    <div className={"nc-gruppe p-" + (g.stufe === "kritisch" ? "kritisch"
      : g.stufe === "hoch" ? "wichtig" : "info")}>
      <button className="nc-gruppe-h" onClick={() => setOffen((x) => !x)}>
        <span className="nc-dot" aria-hidden="true" />
        {/* n°163 : déjà traduit morceau par morceau par meldungenGruppieren. */}
        <b>{g.titel}</b>
        {g.gruende.length > 0 && <span className="fns">{g.gruende.join(" · ")}</span>}
        <span className="grow" />
        <span className="nc-gruppe-pf">{offen ? "▾" : "▸"}</span>
      </button>
      {offen && g.meldungen.map((n) => (
        <Eintrag key={n.__n.id} n={n.__n} now={now} onOeffnen={onOeffnen} onAktion={onAktion}
          onKorrigieren={onKorrigieren} />
      ))}
    </div>
  );
}

/**
 * Centre de notifications (contenu du panneau de la cloche).
 * `onOeffnen(n)`   : marquer lue + naviguer (clic sur le corps de la notif).
 * `onAktion(n, a)` : exécuter une Handlung du registre (bestaetigen/ablehnen/
 *                    snooze inline, ou nav vers l'écran pré-positionné).
 */
export default function NotificationCenter({ list, laedt, nichtGelesen = false, onErneut = null, onOeffnen, onAktion, onAlleGelesen, onClose,
  onAufgeraeumt, onKorrigieren, onLesemarkierungZurueck, toast, wochen = null }) {   /* parcours 087 F6 : les semaines nomment la Baustelle d'un Hinweis */
  const [periode, setPeriode] = useState("woche");
  const [raeumt, setRaeumt] = useState(false);
  const [infosZahl, setInfosZahl] = useState(INFOS_SEITE); const [archivOffen, setArchivOffen] = useState(false);   /* E3 ① : das Archiv ist zugeklappt, bis es jemand aufmacht */
  const now = new Date();
  // Q32 — « le badge compte ce que son propre panneau cache » (02.09.2026,
  // agents ; Proprietaire tranche : bug franc, on répare). La fenêtre de période
  // reste celle qu'on a choisie, mais elle ne masque plus ce que la cloche
  // promet : `ergaenzeOffene` remet les non-lues (et les kritisch sans
  // accusé) que les sept jours glissants avaient laissées dehors. Le badge
  // et le panneau ne peuvent plus se contredire en silence.
  const gefiltert = ergaenzeOffene(filterePeriode(list || [], periode, now), list).map((n) => hinweisMitBaustelle(n, wochen));   // F6 (parcours 087) : un Hinweis porte le nom de sa Baustelle
  const { zuErledigen, infos, archiv } = gruppiereMitArchiv(gefiltert, now);   const B = buendelAn() ? buendelnAbschnitte({ zuErledigen, infos }) : null; const zeilenZE = B ? B.zuErledigen : zuErledigen, zeilenIn = B ? B.infos : infos; const zeile = (n) => (istBuendel(n) ? <BuendelZeile key={n.id} b={n} Zeile={Eintrag} now={now} onOeffnen={onOeffnen} onAktion={onAktion} onKorrigieren={onKorrigieren} /> : <Eintrag key={n.id} n={n} now={now} onOeffnen={onOeffnen} onAktion={onAktion} onKorrigieren={onKorrigieren} />);   /* N3 Q2 (13.12) point 1 : clé AN, un sujet par jour = une ligne ; AUS, les mêmes listes qu'hier */ /* E3 : derselbe Schnitt wie `gruppiere`, plus das Archiv — und die hochgeholten stehen oben (alter.js) */
  const ungelesen = (list || []).some((n) => !n.gelesen_am);

  // §11.1 — au-delà de six lignes, la liste ne se lit plus : on regroupe
  // par problème. En dessous, regrouper n'apporterait rien.
  const [modus, setModus] = useState("auto");
  const gruppiert = modus === "einzeln" ? false
    : modus === "gruppen" ? true : zeilenZE.length >= GRUPPE_AB;
  // (pas de useMemo ici : la liste tient dans une cloche, et le compilateur
  // React mémoïse mieux que nous ce qui ne dépend que du rendu.)
  // n°163 : le traducteur descend AVEC les données — le titre d'un groupe est
  // assemblé (« 2× … — 1 chantier(s) »), donc chaque morceau doit être traduit
  // AVANT le collage ; `tt` sur la phrase finie ne trouverait jamais sa clé.
  const gruppen = meldungenGruppieren(zuErledigen.map((n) => ({ ...alsMeldung(n), __n: n })), { t: tt })
    .map((g) => ({ ...g,
      meldungen: g.meldungen.slice().sort((a, b) =>
        String(a.__n.created_at || "").localeCompare(String(b.__n.created_at || ""))) }));
  // §11.1 — LA PROCHAINE CHOSE À FAIRE : une seule, celle qui change le
  // plus. Une liste triée reste une liste ; une phrase se lit.
  const stufen = infoStandardAn() ? nachStufen(zeilenZE, { weeks: wochen, now }) : null; const naechste = stufen ? null : naechsteAktion(zuErledigen.map(alsMeldung), [], { heute: now, t: tt });

  return (
    <GlockeWochen.Provider value={wochen}><div className="ncenter">
      <div className="nc-head">
        <b>{tt("Benachrichtigungen")}</b>
        {/* n°302 : sans handler (vue empruntée), le bouton ne se monte pas —
            un visiteur ne déclare pas 30 lectures d'un clic à la place
            de quelqu'un. Partout ailleurs le handler existe : rien ne change. */}
        {ungelesen && onAlleGelesen && (
          <button className="nc-alle" onClick={onAlleGelesen}>{tt("Alle als gelesen markieren")}</button>
        )}
        {/* 04.09.2026 — R7 · LE GESTE LE PLUS LARGE DE LA CLOCHE SE DÉFAIT.
            (audit l.298 : un clic éteint le badge de TOUT ce qui restait, y
            compris ce que personne n'a ouvert, et rien ne le rendait.) La
            porte relit le LOT dans le journal — donc elle rend exactement ce
            que ce clic-là avait marqué, ni plus ni moins. Même garde que sa
            voisine : sans handler, pas de bouton. */}
        {onLesemarkierungZurueck && (
          <button className="nc-alle nc-alle-zurueck"
            title={tt("Nur der letzte Klick „Alle als gelesen“ wird zurückgenommen")}
            onClick={onLesemarkierungZurueck}>↩ {tt("Alle-gelesen zurücknehmen")}</button>
        )}
        {/* §11.1 — « la notification disparaît quand le problème est RÉSOLU,
            pas quand elle a été lue ». Le balayage ne touche QUE les familles
            dont il sait lire la condition de clôture ; il dit combien il en a
            laissées, pour qu'on ne croie pas la liste passée en revue. */}
        {/* 04.09.2026 — R6 · LA FAILLE DE RÔLE, RÉPARÉE.
            (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG l.303 : « AUCUNE GARDE DE
            RÔLE — le bouton voisin, deux lignes plus haut, porte la garde
            n°302. En vue empruntée, un Master ne peut pas marquer une
            notification lue, mais peut en supprimer plusieurs
            définitivement. » ; l.437 : « poser la garde sur 🧹 ».)
            La condition de rendu était `list.length > 0`, rien d'autre : le
            geste le plus destructeur du panneau était le SEUL sans garde,
            juste sous celui qui en porte une. Elle est la MÊME que sa
            voisine — le handler manque en vue empruntée, donc le bouton ne
            se monte pas. Partout ailleurs le handler existe : rien ne change
            pour personne qui avait déjà le droit. */}
        {(list || []).length > 0 && onAufgeraeumt && (
          <button className="nc-alle" disabled={raeumt} title={tt("Geprüft werden") + ": "
            + PRUEFBARE.map((p) => tt(p.wort)).join(" · ")}
            onClick={async () => {
              // 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE (audit A1-18). Le commentaire
              // ci-dessus qualifie lui-même ce 🧹 de « geste le plus destructeur
              // du panneau » — et il partait SANS UNE QUESTION : `frage` n'était
              // même pas importé dans ce fichier. Le compte annoncé est celui
              // des Meldungen RÉELLEMENT examinées ; on ne promet pas un
              // chiffre de retrait qu'on ne connaîtra qu'après le balayage.
              if (!await frage({
                titel: tt("Erledigte Meldungen entfernen?"),
                text: (list || []).length + " " + tt("Meldung(en) werden geprüft"),
                details: tt("Nur Meldungen, deren Vorgang wirklich erledigt ist, verschwinden — endgültig — aus dem Panel. Der zugehörige Vorgang selbst bleibt bestehen."),
                gefahr: true,
                okLabel: tt("Ja, erledigte entfernen"),
              })) return;
              setRaeumt(true);
              try {
                const r = await aufraeumenAusfuehren(list || []);
                // A7 (02.09.2026, agents) — quand le retrait TOMBE, la phrase
                // rassurante du bas ment : le dossier est clos, c'est le geste
                // qui a échoué. On ne la dit plus que si rien n'a échoué, et
                // l'échec se nomme, en rouge, avec son chiffre.
                const gescheitert = r.gescheitert || 0;
                toast && (gescheitert
                  ? toast(`⚠ ${gescheitert} erledigte Meldung(en) konnten nicht entfernt werden`
                    + (r.entfernt.length ? ` · ${r.entfernt.length} entfernt` : ""), "err")
                  : toast(r.entfernt.length
                    ? `🧹 ${r.entfernt.length} ${tt("erledigte Meldungen entfernt")}`
                      + (r.uebersprungen ? ` · ${r.uebersprungen} ${tt("nicht prüfbar — bleiben")}` : "")
                    : tt("Nichts zu entfernen — alle geprüften Meldungen haben noch einen offenen Vorgang.")));
                onAufgeraeumt && onAufgeraeumt();
              } catch (e) { toast && toast(fehlerKlartext(e), "err"); }   // Z1 audit-fix 13.12 : pas de message brut
              setRaeumt(false);
            }}>🧹 {tt("Erledigte aufräumen")}</button>
        )}
        {onClose && (
          <button className="nc-close" aria-label={tt("Schließen")} title={tt("Schließen")} onClick={onClose}>✕</button>
        )}
      </div>
      <div className="nc-filter" role="tablist" aria-label={tt("Zeitraum")}>
        {PERIODEN.map(([k, lbl]) => (
          <button key={k} className={periode === k ? "on" : ""} role="tab"
            aria-selected={periode === k} onClick={() => setPeriode(k)}>{tt(lbl)}</button>
        ))}
      </div>
      <div className="nc-body">
        {/* 05.09.2026 — §7 de la langue de design : un contenu dont la FORME
            est connue charge en squelette, jamais avec trois points ni une
            roue qui tourne. Trois barres de largeurs différentes (100 % /
            72 % / 44 %) disent déjà où regarder quand les données arrivent ;
            le balayage s'arrête sous `prefers-reduced-motion` (garde globale
            de styles.js). `aria-busy` porte l'information pour qui n'a pas
            l'image — aucun mot neuf, donc aucune clé neuve. */}
        {laedt && (
          <div className="nc-skel" role="status" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skel-karte">
                <div className="skel skel-z lang" />
                <div className="skel skel-z mittel" />
                <div className="skel skel-z kurz" />
              </div>
            ))}
          </div>
        )}
        {!laedt && !gefiltert.length && (nichtGelesen   /* N1 (13.12) : la liste n'a pas été lue — jamais « Keine Benachrichtigungen » */
          ? <LeseFehlerHinweis fehler onErneut={onErneut} text={tt("Benachrichtigungen konnten nicht geladen werden — die Liste ist also nicht unbedingt leer.")} className="nc-leer" />
          : <div className="nc-leer"><b>🔔</b>{tt("Keine Benachrichtigungen")}</div>
        )}
        {naechste && (
          <button className="nc-naechste" onClick={() => {
            // n°163 : on retrouve la notification par son IDENTITÉ, plus par
            // son libellé — un libellé change de langue, un id non.
            const erste = zuErledigen.find((n) => n.id === naechste.id) || zuErledigen[0];
            if (erste) onOeffnen(erste);
          }}>
            <b>➜ {tt("Als Nächstes")}</b>
            <span>{naechste.titel}</span>
            {naechste.gruende.length > 0 && <i className="fns">{naechste.gruende.join(" · ")}</i>}
          </button>
        )}
        {stufen && !laedt && !nichtGelesen && <p className="nc-lage" data-testid="glocke.lage">{tt(lageSatz(stufen))}</p>}{!stufen && zuErledigen.length > 0 && (
          <div className="nc-sec">{tt("Zu erledigen")}<i>{zeilenZE.length}</i>
            {zeilenZE.length >= GRUPPE_AB && (
              <button className="nc-modus" onClick={() => setModus(gruppiert ? "einzeln" : "gruppen")}>
                {gruppiert ? tt("einzeln zeigen") : tt("gruppieren")}
              </button>
            )}
          </div>
        )}
        {stufen ? stufen.map((g) => <div key={g.stufe} data-testid={"glocke.stufe-" + g.stufe}><div className="nc-sec">{tt(g.wort)}<i>{g.zeilen.length}</i></div>{g.zeilen.map(zeile)}</div>) : gruppiert
          ? gruppen.map((g) => (
            <Gruppe key={g.typ} g={g} now={now} onOeffnen={onOeffnen} onAktion={onAktion}
              onKorrigieren={onKorrigieren} />
          ))
          : B ? zeilenZE.map(zeile) : zuErledigen.map((n) => (
            <Eintrag key={n.id} n={n} now={now} onOeffnen={onOeffnen} onAktion={onAktion}
              onKorrigieren={onKorrigieren} />
          ))}
        {infos.length > 0 && <div className="nc-sec">{einNameAn() ? tt("Nur zur Kenntnis") : tt("Infos")}<i>{zeilenIn.length}</i></div>}
        {/* 08.10.2026 · Wortlaut 477 (clause 442, listes bornées) — la section
            « Infos » rendait TOUT l'historique sous « Alle » : des centaines de
            lignes montées d'un coup dans un panneau qui n'en montre que huit.
            Elle s'ouvre sur les plus récentes, et la suite vient par pages.
            « Zu erledigen » n'est jamais tronqué : ce qui reste à faire se voit
            en entier (et se regroupe au-delà de six). */}
        {B ? zeilenIn.slice(0, infosZahl).map(zeile) : infos.slice(0, infosZahl).map((n) => (
          <Eintrag key={n.id} n={n} now={now} onOeffnen={onOeffnen} onAktion={onAktion}
            onKorrigieren={onKorrigieren} />
        ))}
        {zeilenIn.length > infosZahl && (
          <button className="nc-modus nc-mehr" data-anker="glocke.infos-mehr"
            onClick={() => setInfosZahl((z) => z + INFOS_SEITE)}>
            {tt("Weitere Infos zeigen")} ({zeilenIn.length - infosZahl})
          </button>
        )}{archiv.length > 0 && (<div className="nc-sec">{tt("Archiv")}<i>{archiv.length}</i><button className="nc-modus" data-testid="glocke.archiv" onClick={() => setArchivOffen((o) => !o)}>{archivOffen ? tt("ausblenden") : tt("zeigen")}</button></div>)}{archivOffen && archiv.map((n) => (<Eintrag key={n.id} n={n} now={now} onOeffnen={onOeffnen} onAktion={onAktion} onKorrigieren={onKorrigieren} />))}{/* E3 ① : archiviert heißt beiseite, nicht fort — der Eintrag steht hier, mit Datum, Lesemarke und Rückweg (QCM 30.10.2026) */}
      </div>
    </div></GlockeWochen.Provider>
  );
}
