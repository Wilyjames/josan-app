// ============================================================
//  L'ÉCRAN AUFGABE-PANEL — la tâche en plein panneau (section 5, écran 10 ;
//  fondation F6 ; concept update 8, clause 219 du Wortlaut).
//
//  CE QU'IL MONTRE. Une liste DENSE à gauche, la tâche choisie en PLEIN
//  PANNEAU à droite — et au téléphone, l'un OU l'autre, jamais les deux
//  écrasés dans une colonne de 375 px. La liste porte sa recherche, ses six
//  filtres enregistrables et son tri STABLE (`todosSortiert`, la même
//  autorité que le cockpit et le calendrier : deux tris pour un même lot
//  finissent par montrer deux ordres du même fait).
//
//  CET ÉCRAN NE JUGE RIEN. Les six commandes — attribuer, démarrer, bloquer,
//  terminer, renvoyer pour correction, vérifier — demandent leur permission à
//  `aufgabeStatusFehler`, la MÊME fonction que la porte appellera. Un bouton
//  grisé porte donc en `title` le motif EXACT que la porte rendrait : l'écran
//  ne recopie aucune règle, et il ne peut pas diverger d'elle. C'est ce que
//  l'audit du 17.09 reprochait à « Alle Aufgaben » — l'écran connaissait la
//  règle, la porte ne l'appliquait pas ; ici les deux lisent le même juge.
//
//  UN REFUS DIT POURQUOI (09.08). Aucun contrôle désactivé sans son `title`,
//  et aucun `title` inventé : il vient du juge.
//
//  UN STATUT SE LIT DANS SA PASTILLE (charte 4B, point 6). Les neuf états ont
//  chacun leur `.wchip`, avec le MOT écrit : une couleur seule ne se lit ni
//  en noir et blanc ni par qui ne distingue pas l'ambre. Les boutons, eux,
//  sont neutres — un bouton ne dit jamais un état.
//
//  CE QU'IL N'INVENTE PAS. `todos === null` veut dire « la lecture a été
//  refusée » : l'écran l'écrit, il n'affiche pas « aucune tâche » (n°450,
//  `null` n'est pas `[]`). Une source hors catalogue s'écrit telle quelle,
//  jamais repliée sur une catégorie voisine (« catégorie inconnue = fiche
//  condamnée »). Une Frist absente s'écrit « ohne Termin », jamais un tiret
//  muet.
//
//  LE RENDU (clause 228, section 4C). Les jetons de P0 et rien d'autre :
//  `--grund`, `--flaeche`, `--tinte`, `--akzent-tx`, `--st-*`, `--t-*`,
//  `--sp-*`, `--r-*`, et les composants normés `.card`, `.field`,
//  `.schirm-kopf`, `.aktionen-unten`, `.wchip`, `.btn-prim`, `.btn-ghost`.
//  Sous 430 px : une colonne, en-tête collant, actions au pouce en bas,
//  cibles de 44 px, zones sûres, aucun défilement horizontal. Au bureau :
//  deux colonnes, largeur de lecture bornée, survol court, focus visible.
//  Les styles vivent dans le bloc `== ANKER-D2-AUFGABE ==` de `src/styles.js`.
//
//  LES ANCRES. Chaque zone et chaque geste porte son `data-anker`, pour que
//  le registre des pages (F7) puisse les citer sans deviner une position.
// ============================================================
import { zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js"; import { useCallback, useMemo, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import AufgabeSachen from "../../../components/loesen/AufgabeSachen.jsx";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { dateLabel } from "../../../lib/dates.js";
import { DROLE_IC, DROLE_LABEL } from "../../../lib/roles.js"; import { TodoIc } from "../todoIkon.jsx";
import {
  KOORD_ROLLEN, statusInfo, prioInfo, quelleInfo,
  istUeberfaellig, massgeblicheFrist, todosSortiert,
} from "../../koordination/logic.js";
// Les six commandes, les six filtres, leur mémoire d'appareil et le JUGE
// vivent dans `aufgabe.js` : un banc doit pouvoir les jouer sans rendre un
// seul pixel, et l'écran ne doit pouvoir recopier aucune règle.
import {
  AUFGABE_FILTER, FILTER_SCHALTER, BEFEHLE, WIEDEROEFFNEN_BEFEHL, befehleFuer, befehlsNutzlast,
  filterLesen, filterSchreiben,
  aufgabenFiltern, aufgabeStatusFehler, aufgabeQuelle,
  aufgabeAnlagen, abhaengigkeit, nachweisPflichtig, urteilRolle, zuweisungsNutzlast,
} from "../aufgabe.js";

const rolleLabel = (r) => tt(DROLE_LABEL[r] || r || "—"), tagWort = (v) => { const s = String(v || ""), d = new Date(/^\d{4}-\d\d-\d\d$/.test(s) ? `${s}T12:00:00` : s); return Number.isNaN(d.getTime()) ? s : dateLabel(d); };   // 25.12 : dateLabel nimmt ein Date, die Aufgabe trägt Text ; die Frist stand leer
const fristText = (t) => {
  const f = massgeblicheFrist(t);
  return f ? tagWort(f) : tt("ohne Termin");
};

/** La pastille d'un état. Le MOT y est écrit, jamais la couleur seule. */
function StatusChip({ status }) {
  const s = statusInfo(status);
  const ton = { gruen: "green", orange: "amber", rot: "red", blau: "blue", grau: "slate" }[s.farbe] || "slate";
  return <span className={`wchip ${ton}`} data-anker="aufgabe-panel-status">{tt(s.label)}</span>;
}

// ============================================================
//  LA LIGNE DE LA LISTE — dense, et lisible d'un coup.
// ============================================================
function Zeile({ t, gewaehlt, now, onWaehlen }) {
  const spaet = istUeberfaellig(t, now);
  const p = prioInfo(t.prioritaet);
  const q = quelleInfo(t.quelle);
  return (
    <li>
      <button
        type="button"
        className={`aufg-z${gewaehlt ? " an" : ""}${spaet ? " spaet" : ""}`}
        data-anker="aufgabe-panel-zeile"
        data-id={t.id}
        aria-current={gewaehlt ? "true" : undefined}
        onClick={() => onWaehlen(t.id)}
      >
        <span className="aufg-z-kopf">
          <span className="aufg-z-titel" title={clean(t.titel)}>{clean(t.titel)}</span>
          <StatusChip status={t.status} />
        </span>
        <span className="aufg-z-meta">
          <span title={tt("Quelle der Aufgabe")}><TodoIc e={q.ic} />{clean(t.besitzerName) || rolleLabel(t.besitzerRolle)}</span>
          <span className={`aufg-z-frist${spaet ? " spaet" : ""}`}>
            {spaet ? tt("überfällig") : ""} {fristText(t)}
          </span>
          <span className={`aufg-z-prio p-${p.farbe}`}>{tt(p.label)}</span>
        </span>
        {clean(t.baustelle) ? <span className="aufg-z-bau">{clean(t.baustelle)}</span> : null}
      </button>
    </li>
  );
}

// ============================================================
//  LE PANNEAU DE DÉTAIL — la tâche entière, et ses six commandes.
// ============================================================
export function AufgabeDetail({ t, todos, profil, akteur, now, busy, onBefehl, onZuweisen, onGoto, onSchliessen }) {
  const [offen, setOffen] = useState("");     // la commande dont le champ est ouvert
  const [eingabe, setEingabe] = useState("");
  const [ziel, setZiel] = useState("");
  // La tâche change : aucun brouillon ne survit à ce changement, sinon le
  // motif écrit pour l'une partirait avec l'autre. Ce n'est PAS un effet qui
  // le fait — un `setState` dans un effet rend deux fois pour rien : l'écran
  // remonte ce panneau par sa `key` (l'id de la tâche), et React jette
  // l'état d'avant lui-même.

  const rolle = urteilRolle(profil);
  const quelle = aufgabeQuelle(t);
  const anlagen = aufgabeAnlagen(t);
  const abh = abhaengigkeit(t, todos);
  const lauf = Array.isArray(t.statusVerlauf) ? t.statusVerlauf : [];

  /** Le juge, appelé exactement comme la porte l'appellera. */
  const urteil = useCallback((b, wert) => {
    if (!b.status) return null;
    return aufgabeStatusFehler(t, {
      status: b.status, rolle, wer: akteur,
      ...befehlsNutzlast(b, wert), todos,
    });
  }, [t, rolle, akteur, todos]);
  // 27.10.2026 · R3.3 (Inhaber-Entscheid) : close, la tâche n'offre plus le
  // cycle ; seulement « Wieder öffnen », et seulement à GF/Administrator.
  const befehle = befehleFuer(t, rolle);
  const zu = befehle !== BEFEHLE;
  const darfWieder = befehle.includes(WIEDEROEFFNEN_BEFEHL);

  return (
    <section className="aufg-detail card hoch" data-anker="aufgabe-panel-detail" aria-label={tt("Aufgabe im Detail")}>
      <header className="aufg-d-kopf">
        <div className="aufg-d-titel">
          <StatusChip status={t.status} />
          <h3>{clean(t.titel)}</h3>
        </div>
        <button
          type="button"
          className="btn-ghost aufg-d-zu"
          data-anker="aufgabe-panel-schliessen"
          onClick={onSchliessen}
          title={tt("Zurück zur Liste")}
        >{tt("Zurück")}</button>
      </header>

      <dl className="aufg-d-fakten">
        <div><dt>{tt("Frist")}</dt><dd className={istUeberfaellig(t, now) ? "spaet" : ""}>{fristText(t)}</dd></div>
        <div><dt>{tt("Priorität")}</dt><dd>{tt(prioInfo(t.prioritaet).label)}</dd></div>
        <div><dt>{tt("Verantwortlich")}</dt>
          <dd><TodoIc e={DROLE_IC[t.besitzerRolle] || ""} />{clean(t.besitzerName) || rolleLabel(t.besitzerRolle)}</dd></div>
        <div><dt>{tt("Gegeben von")}</dt><dd>{(clean(t.gesetztVon) || clean(t.zugewiesenVon)) ? rolleLabel(clean(t.gesetztVon) || clean(t.zugewiesenVon)) : tt("niemand — selbst gesetzt")}</dd></div>
        {(clean(t.baustelle) || t.refTabelle !== "zwilling") && <div><dt>{tt("Baustelle")}</dt><dd>{clean(t.baustelle) || tt("zu ergänzen")}</dd></div>}{/* V7 : une tâche du Zwilling porte sa chose, pas un chantier à compléter */}
        {(clean(t.sid) || t.refTabelle !== "zwilling") && <div><dt>{tt("Schicht")}</dt><dd>{clean(t.sid) || tt("zu ergänzen")}</dd></div>}
      </dl>

      {clean(t.beschreibung)
        ? <p className="aufg-d-text schirm-lese" data-anker="aufgabe-panel-beschreibung">{clean(t.beschreibung)}</p>
        : null}<AufgabeSachen t={t} />

      {/* LA SOURCE. Une table hors catalogue s'écrit telle quelle : l'écran
          dit qu'il ne la connaît pas au lieu de la replier sur une voisine. */}
      {quelle
        ? (
          <div className="aufg-d-quelle" data-anker="aufgabe-panel-quelle">
            <span className="aufg-d-etikett">{tt("Quelle")}</span>
            <span>{quelle.bekannt ? tt(quelle.label) : `${tt("unbekannte Quelle")}: ${quelle.tabelle}`}</span>
            {quelle.refId ? <code className="aufg-d-ref">{quelle.refId}</code> : null}
            {quelle.ziel && typeof onGoto === "function"
              ? (
                <button
                  type="button"
                  className="btn-ghost sm"
                  data-anker="aufgabe-panel-quelle-oeffnen"
                  onClick={() => onGoto(quelle.ziel, t)}
                  title={tt("Die Quelle dieser Aufgabe öffnen")}
                >{tt("Zur Quelle")}</button>
              )
              : null}
          </div>
        )
        : null}

      {/* LES PIÈCES. Celles de la tâche, et celles qui restent sur la source :
          la tâche les RÉFÉRENCE, elle ne les recopie pas. */}
      <div className="aufg-d-anlagen" data-anker="aufgabe-panel-anlagen">
        <span className="aufg-d-etikett">{tt("Anlagen")}</span>
        {anlagen.eigene.length
          ? <ul>{anlagen.eigene.map((d) => <li key={d.dateiId}>{clean(d.name) || d.dateiId}</li>)}</ul>
          : <span>{anlagen.quelle
            ? `${tt("bei der Quelle:")} ${tt(anlagen.quelle.label)}`
            : tt("keine")}</span>}
      </div>

      {abh
        ? (
          <div className={`aufg-d-abh${abh.offen || abh.unbekannt ? " aufg-warn" : ""}`} data-anker="aufgabe-panel-abhaengigkeit">
            <span className="aufg-d-etikett">{tt("Hängt ab von")}</span>
            <span>{abh.unbekannt
              ? `${tt("nicht auffindbar")} (${abh.id})`
              : `${clean(abh.titel) || abh.id} — ${tt(statusInfo(abh.status).label)}`}</span>
          </div>
        )
        : null}

      {clean(t.blockGrund)
        ? <div className="aufg-d-grund aufg-warn" data-anker="aufgabe-panel-blockgrund">
          <span className="aufg-d-etikett">{tt("Blockiert weil")}</span>
          <span>{clean(t.blockGrund)}</span>
        </div>
        : null}
      {clean(t.nachbesserung)
        ? <div className="aufg-d-grund aufg-warn" data-anker="aufgabe-panel-nachbesserung">
          <span className="aufg-d-etikett">{tt("Nachzubessern")}</span>
          <span>{clean(t.nachbesserung)}</span>
        </div>
        : null}
      {clean(t.nachweis)
        ? <div className="aufg-d-grund" data-anker="aufgabe-panel-nachweis-wert">
          <span className="aufg-d-etikett">{tt("Nachweis")}</span>
          <span>{clean(t.nachweis)}</span>
        </div>
        : nachweisPflichtig(t)
          ? <div className="aufg-d-grund aufg-warn" data-anker="aufgabe-panel-nachweis-wert">
            <span className="aufg-d-etikett">{tt("Nachweis")}</span>
            <span>{tt("zu ergänzen — diese Aufgabe verlangt ihn")}</span>
          </div>
          : null}

      {/* LES SIX COMMANDES. Chacune dit pourquoi elle refuse.
          27.10.2026 · R3.3 (Inhaber-Entscheid) : une tâche CLOSE n'offre plus
          le cycle — seulement « Wieder öffnen » (motif), à la GF et à
          l'Administrator ; aux autres, la phrase qui dit pourquoi rien. */}
      {zu && !darfWieder
        ? <p className="fns" data-anker="aufgabe-panel-abgeschlossen">
            {tt("Abgeschlossen — wieder öffnen nur durch Geschäftsführung oder Administrator.")}</p>
        : null}
      <div className="aktionen-unten aufg-d-befehle" data-anker="aufgabe-panel-befehle">
        {darfWieder
          ? <button type="button" className="btn-ghost" data-anker={WIEDEROEFFNEN_BEFEHL.anker}
              disabled={busy}
              onClick={() => { setOffen(offen === WIEDEROEFFNEN_BEFEHL.id ? "" : WIEDEROEFFNEN_BEFEHL.id); setEingabe(""); }}
            >{tt(WIEDEROEFFNEN_BEFEHL.label)}</button>
          : null}
        {!zu && BEFEHLE.map((b) => {
          const grund = b.id === "zuweisen" ? null : urteil(b, eingabe);
          // Une commande qui DEMANDE quelque chose n'est jamais grisée par ce
          // qu'elle demande : elle ouvre son champ, et c'est « Bestätigen »
          // qui porte le refus. Griser ici cacherait la porte à qui veut
          // justement la remplir.
          const offenbar = !!b.braucht;
          const gesperrt = !offenbar && !!grund;
          return (
            <button
              key={b.id}
              type="button"
              className={b.id === "erledigen" ? "btn-prim" : "btn-ghost"}
              data-anker={b.anker}
              disabled={gesperrt || busy}
              title={gesperrt ? tt(grund) : (busy ? tt("Ein Schreibvorgang läuft noch.") : "")}
              onClick={() => {
                if (offenbar) { setOffen(offen === b.id ? "" : b.id); setEingabe(""); return; }
                onBefehl(b, "");
              }}
            >{tt(b.label)}</button>
          );
        })}
      </div>

      {/* LE CHAMP DE LA COMMANDE OUVERTE. */}
      {offen
        ? (() => {
          const b = befehle.find((x) => x.id === offen);   // BEFEHLE, ou le seul Wiederöffnen d'une tâche close
          if (!b) return null;
          if (b.id === "zuweisen") {
            return (
              <div className="field aufg-d-form" data-anker="aufgabe-panel-zuweisen-form">
                <label className="lbl" htmlFor="aufg-ziel">{tt("Abteilung")}<span className="pflicht">*</span></label>
                <JosanWahl id="aufg-ziel" className="inp" value={ziel} onChange={(e) => setZiel(e.target.value)}>
                  <option value="">{tt("Abteilung wählen …")}</option>
                  {KOORD_ROLLEN.map((r) => <option key={r} value={r}>{rolleLabel(r)}</option>)}
                </JosanWahl>
                <div className="aufg-d-form-akt">
                  <button
                    type="button"
                    className="btn-prim"
                    data-anker="aufgabe-panel-zuweisen-bestaetigen"
                    disabled={!ziel || busy}
                    title={!ziel ? tt("Ohne Abteilung geht die Aufgabe nirgendwohin.") : ""}
                    // S193-3 — on ne ferme que si l'ecriture est passee :
                    // l'Abteilung choisie reste la pour reessayer.
                    onClick={async () => {
                      if (!await onZuweisen(ziel)) return;
                      setOffen(""); setZiel("");
                    }}
                  >{tt("Bestätigen")}</button>
                </div>
              </div>
            );
          }
          const grund = urteil(b, eingabe);
          const feldId = `aufg-eingabe-${b.id}`;
          return (
            <div className={`field aufg-d-form${grund ? " fehler" : ""}`} data-anker="aufgabe-panel-eingabe">
              <label className="lbl" htmlFor={feldId}>
                {tt(b.braucht === "nachweis" ? "Nachweis der Erledigung" : "Grund")}
                {b.braucht === "nachweis" && !nachweisPflichtig(t) ? null : <span className="pflicht">*</span>}
              </label>
              <textarea
                id={feldId}
                className="inp"
                rows={3}
                value={eingabe}
                onChange={(e) => setEingabe(e.target.value)}
                placeholder={tt("In einem Satz, für den, der es später liest.")}
              />
              {grund ? <p className="field-fehler" role="alert">{tt(grund)}</p> : null}
              <div className="aufg-d-form-akt">
                <button
                  type="button"
                  className="btn-prim"
                  data-anker="aufgabe-panel-bestaetigen"
                  disabled={!!grund || busy}
                  title={grund ? tt(grund) : (busy ? tt("Ein Schreibvorgang läuft noch.") : "")}
                  // S193-3 — le motif ecrit survit a un refus d'ecriture.
                  onClick={async () => {
                    if (!await onBefehl(b, eingabe)) return;
                    setOffen(""); setEingabe("");
                  }}
                >{tt("Bestätigen")}</button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => { setOffen(""); setEingabe(""); }}
                  title={tt("Abbrechen, ohne etwas zu schreiben.")}
                >{tt("Abbrechen")}</button>
              </div>
            </div>
          );
        })()
        : null}

      {/* L'HISTORIQUE. La même tâche montre le même historique partout. */}
      <div className="aufg-d-verlauf" data-anker="aufgabe-panel-verlauf">
        <span className="aufg-d-etikett">{tt("Verlauf")}{lauf.length ? ` (${lauf.length})` : ""}</span>
        {lauf.length
          ? (
            <ol>
              {lauf.map((e, i) => (
                <li key={`${e.ts || i}-${i}`}>
                  <span className="aufg-v-zeit">{e.ts ? tagWort(e.ts) : tt("ohne Datum")}</span>
                  <span>{tt(statusInfo(e.von).label)} → {tt(statusInfo(e.nach).label)}</span>
                  <span className="aufg-v-wer">{clean(e.wer) || clean(e.rolle) || tt("ohne Namen")}</span>
                </li>
              ))}
            </ol>
          )
          : <span>{tt("Noch kein Schritt — die Aufgabe steht, wie sie gegeben wurde.")}</span>}
      </div>
    </section>
  );
}

// ============================================================
//  L'ÉCRAN
// ============================================================
export default function AufgabePanel({
  todos, profil = "", kontoId = "", akteur = "", gewaehltId = "",
  onStatus, onSpeichern, onGoto, toast, now = undefined,
}) {
  // ------------------------------------------------------------
  //  BUGS-947 S193-4 — LE DEFAUT `new Date()` ETAIT UNE DEPENDANCE NEUVE A
  //  CHAQUE RENDU.
  //
  //  `now = new Date()` dans la signature fabrique un objet NEUF a chaque
  //  rendu, et `now` figure dans les deps des deux `useMemo` d'en dessous
  //  (l.379 et l.390). Les deux se recalculaient donc a chaque frappe dans la
  //  recherche — et celui des compteurs fait UN `aufgabenFiltern` PAR
  //  interrupteur sur tout le lot. Aucun appelant ne passe `now` (les deux
  //  usages sont ici), donc personne n'a jamais paye pour cette memoire.
  //  Le defaut est pris UNE fois, dans un memo qui ne depend que de `now` :
  //  l'appelant qui passe une date la garde, celui qui n'en passe pas obtient
  //  un instant stable pour la duree de la monture.
  // ------------------------------------------------------------
  const jetzt = useMemo(() => now || new Date(), [now]);
  const [wahl, setWahl] = useState(() => filterLesen());
  const [suche, setSuche] = useState("");
  // `gewaehltId` est l'ouverture DIRECTE d'une tâche : la cloche de rappel
  // envoie ici, et « Zur Aufgabe » depuis la file de décisions aussi. C'est
  // l'état de DÉPART du panneau ; la suite appartient à celui qui clique.
  const [gewaehlt, setGewaehlt] = useState(gewaehltId || "");
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");

  const melden = useCallback((m) => {
    setFehler(m);
    if (typeof toast === "function") toast(m, "err");
  }, [toast]);

  // `alle` est une dépendance de deux `useMemo` : sans cette mémoire, le
  // repli `[]` serait un tableau NEUF à chaque rendu et les deux se
  // recalculeraient pour rien, à chaque frappe dans la recherche.
  const alle = useMemo(() => (Array.isArray(todos) ? todos : []), [todos]);
  const sichtbar = useMemo(
    () => todosSortiert(aufgabenFiltern(alle, { ...wahl, suche }, { rolle: profil, id: kontoId, now: jetzt })),
    [alle, wahl, suche, profil, kontoId, jetzt]);

  // LE COMPTE NE VAUT QUE POUR LES INTERRUPTEURS. Un filtre de TEXTE n'a pas
  // de compte tant que personne n'a tapé : afficher le total du lot à côté de
  // « Baustelle » ferait croire que tout le lot porte un chantier.
  const zaehler = useMemo(() => {
    const z = {};
    for (const id of FILTER_SCHALTER) {
      z[id] = aufgabenFiltern(alle, { [id]: true }, { rolle: profil, id: kontoId, now: jetzt }).length;
    }
    return z;
  }, [alle, profil, kontoId, jetzt]);

  const aktuell = sichtbar.find((t) => t.id === gewaehlt)
    || alle.find((t) => t.id === gewaehlt) || null;

  const umschalten = useCallback((id) => {
    setWahl((w) => {
      const neu = { ...w, [id]: !w[id] };
      filterSchreiben(neu);
      return neu;
    });
  }, []);

  /** Un filtre de TEXTE : ce qui est tapé est enregistré tel quel. */
  const textFilter = useCallback((id, wert) => {
    setWahl((w) => {
      const neu = { ...w, [id]: String(wert || "") };
      filterSchreiben(neu);
      return neu;
    });
  }, []);

  // ------------------------------------------------------------
  //  BUGS-947 S193-3 — LE FORMULAIRE SE VIDAIT SUR UNE ECRITURE REFUSEE.
  //
  //  Ces deux gestes attrapent l'erreur et se contentent de `melden` : le
  //  `await` de l'appelant resolvait donc TOUJOURS, et les deux boutons
  //  faisaient `setOffen(""); setEingabe("")` juste apres. Le motif que l'homme
  //  venait d'ecrire — « Nachweis der Erledigung », la raison d'un refus —
  //  partait avec le formulaire, et il ne restait qu'un toast rouge. Il faut le
  //  retaper en entier pour reessayer.
  //  Les deux rendent desormais VRAI ou FAUX, et les boutons ne ferment que sur
  //  vrai. Les deux sorties seches (pas de tache, porte non branchee) rendent
  //  faux elles aussi : sans tache il n'y a rien a vider, et une porte absente
  //  n'a rien ecrit.
  // ------------------------------------------------------------
  const befehl = useCallback(async (b, wert) => {
    if (!aktuell) return false;
    if (typeof onStatus !== "function") {
      melden(tt("Die Tür zu den Aufgaben ist auf diesem Schirm nicht angeschlossen — nichts wurde geschrieben."));
      return false;
    }
    setBusy(true);
    try {
      await onStatus({ id: aktuell.id, status: b.status, wer: akteur, rolle: profil,
        ...befehlsNutzlast(b, wert) });
      setFehler("");
      return true;
    } catch (err) {
      melden(`${tt("Die Aufgabe wurde nicht geändert.")} ${tt(clean(err && err.message))}`.trim());
      return false;
    } finally { setBusy(false); }
  }, [aktuell, onStatus, akteur, profil, melden]);

  const zuweisen = useCallback(async (rolle) => {
    if (!aktuell) return false;                      // S193-3 — voir `befehl`
    if (typeof onSpeichern !== "function") {
      melden(tt("Die Tür zu den Aufgaben ist auf diesem Schirm nicht angeschlossen — nichts wurde geschrieben."));
      return false;
    }
    setBusy(true);
    try {
      // MOD-TODO 1 — le patch sans titre était refusé par la porte (« Titel ist Pflicht »).
      await onSpeichern(zuweisungsNutzlast(aktuell, rolle, profil));
      setFehler("");
      return true;
    } catch (err) {
      melden(`${tt("Die Aufgabe wurde nicht geändert.")} ${tt(clean(err && err.message))}`.trim());
      return false;
    } finally { setBusy(false); }
  }, [aktuell, onSpeichern, profil, melden]);

  return (
    <div className={`aufg${aktuell ? " aufg-offen" : ""}`} data-anker="aufgabe-panel">
      <header className="schirm-kopf aufg-kopf" data-anker="aufgabe-panel-kopf">
        <div>
          <h2>{tt("Aufgaben")}</h2>
          <p className="schirm-sub">
            {tt("Eine Aufgabe, ein Zustand, eine Geschichte — überall dieselbe.")}
          </p>
        </div>
        <div className="schirm-akt aufg-kopf-akt">
          <label className="aufg-suche" data-anker="aufgabe-panel-suche">
            <span className="lbl">{tt("Suchen")}</span>
            <input
              type="search"
              className="inp"
              value={suche}
              onChange={(e) => setSuche(e.target.value)}
              placeholder={tt("Titel, Baustelle, Verantwortlicher …")}
            />
          </label>
        </div>
      </header>

      <nav className="aufg-filter" aria-label={tt("Aufgaben filtern")} data-anker="aufgabe-panel-filter">
        {AUFGABE_FILTER.map((f) => (f.art === "schalter"
          ? (
            <button
              key={f.id}
              type="button"
              className={`chip-pick${wahl[f.id] ? " on" : ""}`}
              data-anker={`aufgabe-panel-filter-${f.id}`}
              aria-pressed={!!wahl[f.id]}
              onClick={() => umschalten(f.id)}
              title={tt("Dieser Filter bleibt auf diesem Gerät gespeichert.")}
            >
              <span>{tt(f.label)}</span>
              <span className="aufg-f-z">{zahlOderStrich(zaehler[f.id], QUELLE.aufgaben)}</span>
            </button>
          )
          : (
            // UN FILTRE DE TEXTE SE TAPE. Le rendre en bascule aurait rangé
            // `true` dans le champ et cherché un chantier nommé « true » : la
            // liste se vide, et rien ne dit pourquoi.
            <label key={f.id} className="aufg-tf" data-anker={`aufgabe-panel-filter-${f.id}`}>
              <span className="lbl">{tt(f.label)}</span>
              <input
                type="search"
                className="inp"
                value={typeof wahl[f.id] === "string" ? wahl[f.id] : ""}
                onChange={(e) => textFilter(f.id, e.target.value)}
                placeholder={tt("enthält …")}
                title={tt("Dieser Filter bleibt auf diesem Gerät gespeichert.")}
              />
            </label>
          )))}
      </nav>

      {fehler ? <div className="aufg-fehler" role="alert" data-anker="aufgabe-panel-fehler">{fehler}</div> : null}

      {/* `null` N'EST PAS `[]` : une lecture refusée se dit. */}
      {todos === null
        ? (
          <div className="empty aufg-leer" data-anker="aufgabe-panel-leer">
            <p>{tt("Die Aufgaben wurden nicht gelesen.")}</p>
            <p className="empty-grund">{tt("Solange die Quelle nicht antwortet, steht hier keine Zahl — auch keine Null.")}</p>
          </div>
        )
        : (
          <div className="aufg-raster">
            <div className="aufg-liste-sp" data-anker="aufgabe-panel-liste">
              {sichtbar.length
                ? (
                  <ul className="aufg-liste">
                    {sichtbar.map((t) => (
                      <Zeile key={t.id} t={t} now={jetzt} gewaehlt={t.id === gewaehlt} onWaehlen={setGewaehlt} />
                    ))}
                  </ul>
                )
                : (
                  <div className="empty aufg-leer" data-anker="aufgabe-panel-leer">
                    <p>{alle.length ? tt("Kein Treffer für diese Filter.") : tt("Keine Aufgabe.")}</p>
                    <p className="empty-grund">
                      {alle.length
                        ? tt("Die Filter dieses Geräts schränken die Liste ein.")
                        : tt("Hier steht, was jemand zu tun übernommen hat — noch hat es niemand.")}
                    </p>
                  </div>
                )}
            </div>
            <div className="aufg-detail-sp">
              {aktuell
                ? (
                  <AufgabeDetail
                    key={aktuell.id}
                    t={aktuell}
                    todos={alle}
                    profil={profil}
                    akteur={akteur}
                    now={jetzt}
                    busy={busy}
                    onBefehl={befehl}
                    onZuweisen={zuweisen}
                    onGoto={onGoto}
                    onSchliessen={() => setGewaehlt("")}
                  />
                )
                : sichtbar.length ? (
                  <div className="empty aufg-leer aufg-leer-detail">
                    <p>{tt("Keine Aufgabe gewählt.")}</p>
                    <p className="empty-grund">{tt("Eine Zeile der Liste wählen — sie öffnet sich hier.")}</p>{/* BA-07 F1 : le detail est sous la liste au telephone, pas de links ; une liste vide n a rien a choisir */}
                  </div>
                ) : null}
            </div>
          </div>
        )}
    </div>
  );
}
