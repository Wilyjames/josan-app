// ============================================================
//  L'ÉCRAN ENTSCHEIDUNGSFELD — la file unique de décisions (section 5,
//  écran 9 ; fondation F5 ; menu 4A, entrée « Entscheidungen », la SEULE
//  entrée neuve de tout le concept).
//
//  CE QU'IL MONTRE, ET RIEN D'AUTRE. Chaque ligne est UN fait, produit par
//  UNE règle de `lib/entscheidungen.js`, et elle porte les sept choses que le
//  concept exige : la cause, le chantier ou la Schicht, la date limite, le
//  responsable, la preuve source avec sa couche (F2), l'impact, et l'action
//  directe vers l'écran propriétaire. Cet écran NE CALCULE RIEN : il rend ce
//  que la file a produit. Une seconde règle écrite ici aurait divergé de la
//  première au premier correctif.
//
//  TROIS GESTES, ET AUCUN QUATRIÈME.
//    · ÖFFNEN — la porte vers l'écran où le fait se traite. C'est une
//      navigation, elle ne change rien, elle ne se journalise pas.
//    · ÜBERNEHMEN / DELEGIEREN — l'accusé de prise en charge passe par la
//      TÂCHE EXISTANTE (F6) : l'écran rend un brouillon (`uebernahmeAufgabe`)
//      et la porte du module todo l'enregistre. Une entrée déjà prise en
//      charge ne l'est pas deux fois — le bouton REFUSE et DIT POURQUOI.
//    · MIT GRUND SCHLIESSEN — la décision nommée. Motif OBLIGATOIRE : une
//      fermeture sans motif serait un refus muet (09.08), et c'est la seule
//      façon de fermer un fait qui n'a pas disparu.
//
//  RIEN NE S'AUTO-CLÔT ICI NON PLUS. L'écran n'efface jamais une ligne parce
//  qu'elle a quitté la file : c'est `entscheidungAbgleich` qui dit si le fait
//  est résolu (source mesurée) ou seulement invisible (source muette). Une
//  ligne « nicht gemessen » reste à l'écran, grise, sans gestes — on ne
//  décide pas sur un inconnu, et on ne le cache pas non plus.
//
//  UN STATUT SE LIT DANS SA PASTILLE, jamais dans la couleur d'un bouton
//  (charte 4B point 6). Les boutons de cet écran sont tous neutres.
//
//  LE RENDU (clause 228, section 4C). Sous 430 px : une colonne, l'en-tête
//  collant avec ses filtres, les actions EN BAS de chaque carte et pleine
//  largeur, cibles de 44 px, aucun défilement horizontal, marges sûres
//  (`env(safe-area-inset-*)`). Au bureau : largeur de lecture bornée, grille
//  de faits sur deux colonnes, densité choisie, survol et focus visibles. Les
//  deux thèmes sont complets. Les styles vivent dans le bloc nommé
//  « D1 · ENTSCHEIDUNGSFELD » de `src/styles.js`, sur les variables
//  existantes — `docs/DESIGN-PREMIUM.md` et ses jetons (P0) n'existent pas
//  encore dans cette base.
// ============================================================
import { useCallback, useInsertionEffect, useMemo, useState, useSyncExternalStore } from "react"; import { zustandAbonnieren, zustandVersion, zustandNachGeste } from "../../zwillingZustand/zustand.js"; import { fileUnterwegs } from "../../../lib/entscheidungen.js"; import SucheKopf from "../../suche/SucheKopf.jsx"; import { zuSchirm } from "../../suche/ziel.js"; import { entscheidungSuchQuellen, entSchluessel } from "../sucheQuellen.js";   /* SUCHE-MODULE L5 */
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import "./entscheidungsfeld1225.css"; import { faktZeichen } from "../faktZeichen.js";
import { tt } from "../../../i18n.js";
import { quellenSchweigenText, quellenRohText, QUELLE_LABEL_SCHALTER } from "../quelleLabel.js";   /* BA07-F6 ; P24 : derrière le Schalter entscheidungen:quelle_label (Standard AUS) */ import { schalterAn } from "../../../data/backendFlag.js";
import { clean } from "../../../lib/format.js"; import { folgeVon, fristWorte, regelFuerKarte, titelJetzt, woherWorte } from "../../../lib/entscheidungKlar.js";
import { dateLabel } from "../../../lib/dates.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { logEreignis } from "../../../lib/verlauf.js";
// 07.10.2026 · Q5 — la logique PURE du fil attache au fait delegue.
import { faktFadenEroeffnung } from "../../chat/faktFaden.js";
// `KOORD_UEBER` vit chez la coordination depuis le 04.09 (« le décideur ou
// plus haut ») : on cite la table, on n'en écrit pas une seconde.
import { KOORD_UEBER } from "../logic.js";
import {
  entscheidungenFuer, zaehlerUnvollstaendig, uebernahmeAufgabe,
  NICHT_GEMESSEN, regelVon,
} from "../../../lib/entscheidungen.js";

// R3.3 — la clef d'un Vorgang et la tâche OUVERTE d'un fait : voir sichten.js.
import { offeneAufgabeZurEntscheidung, vorgangsSchluessel } from "../sichten.js";
// M3.css-cibles-2 (12.11.2026, wagon W5c) : la zone de 44 px du « ⓘ » du titre, posée
// dans <head> (aucun fichier de plus dans dist/assets). Ligne posée EN FIN de bloc, loin
// de la ligne de M3.css-divers (entscheidungsfeldLesbar) : les deux branches ne se croisent pas.
import { stilEinsetzen as entscheidungsfeldZielStil } from "./entscheidungsfeldZielStil.js";

/** La pastille d'une sévérité. Le MOT y est écrit : une couleur seule ne se
 *  lit ni en noir et blanc ni par qui ne distingue pas l'ambre. */
const SCHWERE_CHIP = {
  rot: { klasse: "ef-rot", label: "Kritisch" },
  orange: { klasse: "ef-orange", label: "Offen" },
  info: { klasse: "ef-grau", label: NICHT_GEMESSEN },
};

/** L'impact, dit en toutes lettres — c'est lui qui explique le rang. */
const IMPAKT_LABEL = {
  sicherheit: "Sicherheit",
  geld: "Geld",
  termin: "Termin",
};

/** Les trois couches de vérité (F2), nommées pour un humain. */
const SCHICHT_LABEL = {
  plan: "Plan",
  befund: "Befund",
  beleg: "Beleg",
};

// 01.10.2026 · QM3, Wortlaut 287 — LE CINQUIÈME FILTRE.
//
//  La clause le dit en toutes lettres : « Le cinquième filtre "Qualität"
//  paraît chez la Geschäftsführung et le Teamleiter, et NON chez lui où il
//  doublerait "Meine". C'est la forme exacte de "il propose, ils voient". »
//
//  Il ne crée ni seconde file ni seconde table : il lit le `besitzer` que la
//  règle porte déjà, exactement comme « Meine ».
const QM_PROFIL = "qm";
const QUALITAET_SIEHT = Object.freeze(["chefin", "teamleiter", "master"]);

const FILTER = [
  { code: "alle", label: "Alle" },
  { code: "rot", label: "Kritisch" },
  { code: "meine", label: "Meine" },
  { code: "qualitaet", label: "Qualität" },
  { code: "stumm", label: NICHT_GEMESSEN },
];

/** 01.10.2026 · S2 — LA FENÊTRE DES OBJETS TOUCHÉS. La même règle que les
 *  bloqués de l'assistant (`GESPERRT_FENSTER`, dix) : on montre, puis on
 *  COMPTE le reste. Nommée ici pour qu'on la voie. */
const BETROFFEN_FENSTER = 10;

const tagText = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? String(iso) : dateLabel(d);
};

/** 01.10.2026 · clause 311 — LE JOUR D'UNE SCHICHT, LISIBLE. Une date quand la
 *  source en porte une ; sinon le jour de la semaine, qui est un mot et se
 *  traduit. Jamais l'indice brut : la carte affichait « Frist 01.01.00 » parce
 *  qu'un lundi, numéroté zéro, était lu comme une date. */
const schichtTag = (e) => (e.tag ? tagText(e.tag) : (e.wochentag ? tt(e.wochentag) : ""));

/** Une valeur absente s'ÉCRIT, elle ne se devine pas. */
function Wert({ wert }) {
  const v = clean(wert);
  if (v) return <span className="ef-w">{v}</span>;
  return <span className="ef-offen">{tt("zu ergänzen")}</span>;
}

function Paar({ dt, children }) {
  return (
    <div className="ef-paar">
      <dt>{tt(dt)}</dt>
      <dd>{children}</dd>
    </div>
  );
}

// ------------------------------------------------------------
//  LE PANNEAU DE FERMETURE — jamais une `frage(...)`.
//  Charte 4B point 5 : « toute décision à plusieurs champs passe dans un
//  panneau ». Fermer un fait qui n'a pas disparu EST une décision, et elle
//  porte son motif.
// ------------------------------------------------------------
function SchliessBox({ eintrag, onAbbrechen, onSchliessen, busy }) {
  const [grund, setGrund] = useState("");
  const leer = !clean(grund);
  return (
    <div className="ef-box">
      <label className="ef-box-l" htmlFor={`ef-grund-${eintrag.id}`}>
        {tt("Warum wird dieser Fakt geschlossen? (freiwillig)")}
      </label>
      <textarea
        id={`ef-grund-${eintrag.id}`}
        className="ef-box-f"
        rows={3}
        value={grund}
        placeholder={tt("Grund — er bleibt im Verlauf stehen.")}
        onChange={(e) => setGrund(e.target.value)}
      />
      <div className="ef-box-akt">
        <button
          type="button"
          className="ef-btn"
          onClick={onAbbrechen}
          title={tt("Schließen abbrechen — der Fakt bleibt offen.")}
        >
          {tt("Abbrechen")}
        </button>
        <button
          type="button"
          className="ef-btn ef-btn-stark"
          disabled={busy}
          title={leer
            ? tt("Diesen Fakt schließen — ohne Grund steht im Verlauf „ohne Angabe“.")
            : tt("Diesen Fakt mit Grund schließen.")}
          onClick={() => onSchliessen(clean(grund))}
        >
          {tt(leer ? "Schließen" : "Mit Grund schließen")}
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
//  LE PANNEAU DE DÉLÉGATION — à un rôle, nommé.
// ------------------------------------------------------------
function DelegierBox({ eintrag, rollen, onAbbrechen, onDelegieren, busy }) {
  const [rolle, setRolle] = useState(eintrag.besitzer || "");
  const leer = !clean(rolle);
  return (
    <div className="ef-box">
      <label className="ef-box-l" htmlFor={`ef-rolle-${eintrag.id}`}>
        {tt("An welche Abteilung geht die Aufgabe?")}
      </label>
      <JosanWahl
        id={`ef-rolle-${eintrag.id}`}
        className="ef-box-f"
        value={rolle}
        onChange={(e) => setRolle(e.target.value)}
      >
        <option value="">{tt("Abteilung wählen …")}</option>
        {rollen.map((r) => (
          <option key={r} value={r}>{tt(DROLE_LABEL[r] || r)}</option>
        ))}
      </JosanWahl>
      <div className="ef-box-akt">
        <button
          type="button"
          className="ef-btn"
          onClick={onAbbrechen}
          title={tt("Delegieren abbrechen — es wird keine Aufgabe erstellt.")}
        >
          {tt("Abbrechen")}
        </button>
        <button
          type="button"
          className="ef-btn ef-btn-stark"
          disabled={leer || busy}
          title={leer
            ? tt("Ohne Abteilung geht die Aufgabe an niemanden.")
            : tt("Aufgabe an diese Abteilung geben.")}
          onClick={() => onDelegieren(clean(rolle))}
        >
          {tt("Delegieren")}
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
//  UNE LIGNE DE LA FILE.
// ------------------------------------------------------------
function Zeile({
  e, erreichbar, aufgabe, rollen, busy, offenBox, setOffenBox,
  onOeffnen, onUebernehmen, onDelegieren, onSchliessen, onDossier,
}) {
  const chip = e.schwere === "info" && !e.nichtGemessen ? { ...SCHWERE_CHIP.info, label: "Zur Info" } : SCHWERE_CHIP[e.schwere] || SCHWERE_CHIP.info;
  const box = offenBox === e.id ? "schliessen" : offenBox === `d:${e.id}` ? "delegieren" : "";
  const kannGehen = !e.nichtGemessen && erreichbar;
  const schonUebernommen = !!aufgabe, [auf, setAuf] = useState(false), offen = auf || !!box, fw = e.frist ? (fristWorte(e.frist) || {}).worte || tagText(e.frist) : "", wer = werIstDran(e), wo = [clean(e.baustelle) || e.objekte.slice(0, 2).join(", "), fw, wer ? tt(DROLE_LABEL[wer] || wer) : ""].filter(Boolean).join(" · ");   // 25.12.2026 (ordre du Chef) : eine Zeile je Sache ; alles andere nach einem Tipp

  return (
    // L'IDENTIFIANT DU FAIT EST POSÉ SUR LA CARTE. C'est ce qui permet à une
    // sonde d'écran — et à D4, quand le radar et le digest deviendront des
    // vues de cette file — de prouver que les trois endroits montrent bien le
    // MÊME fait, et non trois lignes qui se ressemblent.
    <li className={`ef-e ef-e-${e.schwere}${e.nichtGemessen ? " ef-e-stumm" : ""}`}
      data-entscheidung={e.id} data-regel={e.regel} data-such-key={entSchluessel(e)} data-auf={offen ? "" : undefined}>
      {/* LE NOMBRE ET LES NOMS VIVENT HORS DE LA PHRASE (S74, 05.09) : la
          phrase reste une clé de dictionnaire, le compte tient dans sa
          pastille, et les noms se lisent tels quels — un chantier ne se
          traduit pas. */}
      <div className="ef-e-kopf">
        <span className="ef-ic" aria-hidden="true">{faktZeichen(e.ic)}</span>{/* Z1 N3 (13.12) : un fait du serveur porte le NOM de son pictogramme (zwillingZustand/zustand.js#faktAlsEintrag) — jamais « blitz » en clair */}
        <b className="ef-e-t">{tt(titelJetzt(e))}</b>
        {e.anzahl > 1
          ? <span className="ef-zahl" title={tt("Betroffene Fälle")}>{e.anzahl}</span>
          : null}
        <span className={`ef-chip ${chip.klasse}`}>{tt(chip.label)}</span>
        <button type="button" className="ef-auf" aria-expanded={offen} aria-label={`${tt(offen ? "Weniger zeigen" : "Einzelheiten")}: ${tt(titelJetzt(e))}`} onClick={() => { setAuf(!offen); if (box) setOffenBox(""); }}>{wo ? <small>{wo}</small> : null}</button></div>

      {e.objekte.length
        ? (
          <div className="ef-objekte">
            {e.objekte.map((o) => <span key={o} className="ef-obj">{o}</span>)}
          </div>
        )
        : null}

      <p className="ef-grund">{tt(e.ursache)}</p>

      {/* ============================================================
          01.10.2026 · S2 (Wortlaut 274) — LES OBJETS TOUCHÉS SE NOMMENT.
          « 3 vacations concernées » sans pouvoir les nommer serait un compte
          muet : quand la source les nomme (`betroffen`), la carte les écrit,
          une par ligne, avec le jour, le chantier et la fonction. La fenêtre
          est bornée comme celle des bloqués de l'assistant (dix, puis le
          reste COMPTÉ, jamais caché) : une pièce peut toucher une saison
          entière, et un mur de lignes ne se lit pas.
          `null` = la source ne nomme rien, et la section n'apparaît pas ; une
          liste vide ne promettrait pas non plus « rien n'est touché », parce
          que la file ne produit aucune entrée dans ce cas-là.
          ============================================================ */}
      {Array.isArray(e.betroffen) && e.betroffen.length
        ? (
          <div className="ef-betroffen" data-anker={`vorschau.betroffen.${e.regel}`}>
            <div className="ef-betroffen-t">
              {tt("Betroffene Schichten")}
              <span className="ef-zahl">{e.betroffen.length}</span>
            </div>
            {e.betroffen.slice(0, BETROFFEN_FENSTER).map((b, i) => (
              <div key={b.id || `${b.tag}|${i}`} className="ef-betroffen-z">
                <span className="ef-w">{b.tag ? tagText(b.tag) : tt("zu ergänzen")}</span>
                <span className="ef-obj">{clean(b.baustelle) || tt("zu ergänzen")}</span>
                {clean(b.funktion) ? <span className="ef-chip ef-grau">{clean(b.funktion)}</span> : null}
                {clean(b.name) ? <span className="ef-w">{clean(b.name)}</span> : null}
              </div>
            ))}
            {e.betroffen.length > BETROFFEN_FENSTER
              ? (
                <div className="ef-hinweis">
                  {e.betroffen.length - BETROFFEN_FENSTER} {tt("weitere betroffen")}
                </div>
              )
              : null}
          </div>
        )
        : null}

      <dl className="ef-gitter">
        {e.baustelle ? <Paar dt="Baustelle"><Wert wert={e.baustelle} /></Paar> : null}{/* 23.12 : un véhicule n'a ni chantier ni Schicht « zu ergänzen » */}
        {!e.sid && !schichtTag(e) ? null : <Paar dt="Schicht">
          {e.sid
            ? <span className="ef-mono">{e.sid}{schichtTag(e) ? ` · ${schichtTag(e)}` : ""}</span>
            : <Wert wert={schichtTag(e)} />}
        </Paar>}
        <Paar dt="Frist">{e.frist ? <Wert wert={[tagText(e.frist), (fristWorte(e.frist) || {}).worte].filter(Boolean).join(" · ")} /> : <span className="ef-offen">{tt("kein Datum hinterlegt")}</span>}</Paar>
        <Paar dt="Verantwortlich">
          <span className="ef-w">
            {werIstDran(e) ? tt(DROLE_LABEL[werIstDran(e)] || werIstDran(e)) : tt("noch niemand")}{/* Z1 N3 (13.12) : un fait du serveur n'a pas encore de Verantwortlich — jamais « null » */}
          </span>
        </Paar>
        <Paar dt="Nachweis">
          {e.beleg && e.beleg.schicht
            ? (
              <span className="ef-w">
                <span className="ef-schicht">{tt(SCHICHT_LABEL[e.beleg.schicht] || e.beleg.schicht)}</span>
                {e.beleg.quelle ? <span className="ef-mono"> · {e.beleg.quelle}</span> : null}
                {e.beleg.autor ? <span> · {e.beleg.autor}</span> : null}
                {e.beleg.zeit ? <span> · {tagText(e.beleg.zeit)}</span> : null}
              </span>
            )
            : <Wert wert={woherText(e)} />}
        </Paar>
        <Paar dt="Auswirkung">
          <span className="ef-w">{wirkungText(e)}</span>
        </Paar>
      </dl>

      {schonUebernommen
        ? <div className="ef-hinweis">{tt("Bereits übernommen — die Aufgabe trägt diesen Fakt.")}</div>
        : null}

      <div className="ef-akt">
        {/* 01.10.2026 · clause 311 — UN SEUL GESTE PRINCIPAL (étalon §1.3).
            Quatre boutons de même poids ne disaient plus lequel est le geste,
            et il y en avait soixante sur cette page. Ouvrir l'écran où le fait
            se traite est le geste ; prendre, déléguer et fermer restent en
            creux à côté. La classe pleine existait déjà. */}
        <button
          type="button"
          className="ef-btn ef-btn-stark"
          disabled={!kannGehen}
          title={e.nichtGemessen
            ? tt("Nicht gemessen — die Quelle hat nicht geantwortet; hier ist nichts zu öffnen.")
            : erreichbar
              ? tt("Den Schirm öffnen, auf dem dieser Fakt bearbeitet wird.")
              : tt("Dieser Schirm ist für dein Profil nicht freigegeben.")}
          onClick={() => onOeffnen(e)}
        >
          {tt("Öffnen")}
        </button>
        <button
          type="button"
          className="ef-btn"
          disabled={e.nichtGemessen || schonUebernommen || busy}
          title={e.nichtGemessen
            ? tt("Nicht gemessen — ein Unbekanntes wird nicht übernommen.")
            : schonUebernommen
              ? tt("Diese Entscheidung hat bereits eine Aufgabe.")
              : tt("Übernehmen — es entsteht eine Aufgabe, die diesen Fakt trägt.")}
          onClick={() => onUebernehmen(e)}
        >
          {tt("Übernehmen")}
        </button>
        <button
          type="button"
          className="ef-btn"
          disabled={e.nichtGemessen || schonUebernommen || busy}
          title={e.nichtGemessen
            ? tt("Nicht gemessen — ein Unbekanntes wird nicht delegiert.")
            : schonUebernommen
              ? tt("Diese Entscheidung hat bereits eine Aufgabe.")
              : tt("An eine Abteilung geben.")}
          onClick={() => setOffenBox(box === "delegieren" ? "" : `d:${e.id}`)}
        >
          {tt("Delegieren")}
        </button>
        <button
          type="button"
          className="ef-btn"
          disabled={e.nichtGemessen || busy}
          title={e.nichtGemessen
            ? tt("Nicht gemessen — es gibt hier nichts zu schließen.")
            : tt("Schließen — der Fakt bleibt sonst offen.")}
          onClick={() => setOffenBox(box === "schliessen" ? "" : e.id)}
        >
          {tt("Schließen")}
        </button>
        {/* 08.10.2026 · 444 ② — LA PORTE DU DOSSIER, LÀ OÙ ELLE MANQUAIT.
            Un dossier est la chose qui DURE : il naît sur un fait et reste
            après sa résolution avec ce qui l'a résolu (454). La bande le sait
            depuis le 07.10 et porte ce geste ; cette file, qui est pourtant
            l'endroit où les faits se lisent un par un, n'y donnait pas accès.

            RIEN D'INVENTÉ ICI, ET C'EST VOULU : la clause 444 interdit de
            poser un texte visible neuf sans le mot de Proprietaire sur sa forme.
            Le libellé, la clé de traduction et le geste sont ceux que
            `JosanBand` emploie déjà — on déplace une porte existante, on n'en
            dessine pas une nouvelle.

            SANS PORTE, PAS DE BOUTON, comme partout ailleurs : un geste qui
            ne mène nulle part serait pire que pas de geste. Et un fait NON
            MESURÉ n'ouvre pas de dossier — l'hôte refuse d'en créer un sur
            un inconnu (il ne retient que `!x.nichtGemessen`), donc le bouton
            dit non ici plutôt que de laisser l'écran rester muet. */}
        {typeof onDossier === "function"
          ? <button
            type="button"
            className="ef-btn"
            data-anker="entscheidungen.dossier"
            disabled={e.nichtGemessen || busy}
            title={e.nichtGemessen
              ? tt("Nicht gemessen — auf einem Unbekannten wird kein Dossier geöffnet.")
              : tt("Das Dossier zu diesem Fakt öffnen.")}
            onClick={() => onDossier(e)}
          >
            {tt("Dossier öffnen")}
          </button>
          : null}
      </div>

      {box === "schliessen"
        ? (
          <SchliessBox
            eintrag={e}
            busy={busy}
            onAbbrechen={() => setOffenBox("")}
            onSchliessen={(grund) => onSchliessen(e, grund)}
          />
        )
        : null}
      {box === "delegieren"
        ? (
          <DelegierBox
            eintrag={e}
            rollen={rollen}
            busy={busy}
            onAbbrechen={() => setOffenBox("")}
            onDelegieren={(rolle) => onDelegieren(e, rolle)}
          />
        )
        : null}
    </li>
  );
}

// ------------------------------------------------------------
//  L'ÉCRAN.
//
//  PROPS, ET POURQUOI CELLES-LÀ.
//   · `profil`  — le rôle actif. La file est filtrée par la MATRICE
//     existante (`ansichtenVon`), pas par un second tableau de droits.
//   · `welt`    — l'objet inert décrit dans `lib/entscheidungen.js`. Aucune
//     de ses sections n'a de valeur par défaut : une source absente se lit
//     « nicht gemessen », jamais zéro.
//   · `todos`   — le magasin des tâches, pour savoir ce qui est déjà pris en
//     charge. `null` = pas lu, et l'écran le dit.
//   · `istErreichbar` — la même porte que le radar teste déjà pour son
//     bouton « Öffnen ».
//   · `onGoto`, `onAufgabe`, `onEntscheidungSchliessen` — les trois portes
//     d'écriture. Elles vivent chez l'intégrateur (D4/D5) : cet écran ne
//     connaît aucun magasin.
// ------------------------------------------------------------
export default function Entscheidungsfeld({
  profil = "",
  welt = null,
  todos = null,
  akteur = "",
  rollen = null,
  istErreichbar = () => true,
  onGoto = () => {},
  onAufgabe = null,
  onEntscheidungSchliessen = null,
  // 07.10.2026 · Q5 — LA PORTE DU FIL. Ordre de Proprietaire : « quand il delegue
  // une tache par rapport a ce quil voit au niveau de entscheidungen il doit
  // pouvoir avoir un chat avec le gerant du profil concerné ». Comme les
  // trois autres, elle vit chez l intégrateur : cet écran ne connaît aucun
  // magasin. Non branchée, la délégation se fait comme avant et le fil ne
  // s ouvre pas — un geste qui ne mène nulle part serait pire que pas de
  // geste du tout.
  onFadenEroeffnen = null,
  // 08.10.2026 · 444 ② — LA PORTE DU DOSSIER (454). Comme les quatre autres,
  // elle vit chez l'intégrateur : cette file ne connaît aucun magasin et ne
  // sait pas ouvrir un dossier. Non branchée, le bouton n'existe pas.
  onDossier = null,
  toast = null,
  // Le filtre d'ouverture. Une cloche, un compteur de menu ou une ancre
  // envoient sur CETTE file avec une question déjà posée (« mes décisions »,
  // « les critiques », « ce qui n'a pas été mesuré ») ; sans ce paramètre,
  // l'écran obligerait à re-poser la question à l'arrivée. Valeur inconnue
  // ignorée : on n'ouvre pas sur un filtre qui n'existe pas.
  startFilter = "alle",
}) {
  useInsertionEffect(() => { entscheidungsfeldZielStil(); }, []);   // M3.css-cibles-2 (12.11.2026, wagon W5c) : posée avant la mise en page, une seule fois (patron de gemeinsam/ModulSuche.jsx)
  const [filter, setFilter] = useState(
    () => (FILTER.some((f) => f.code === startFilter) ? startFilter : "alle"));
  const [offenBox, setOffenBox] = useState("");
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");

  // S2-HANDELN 23.12 : la file vient du serveur, elle change SANS que le monde change. Sans `stand`, l'écran gardait « Alle 2 » alors que 173 faits étaient lus.
  const stand = useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion);
  const liste = useMemo(() => entscheidungenFuer(profil, welt), [profil, welt, stand]);   // eslint-disable-line react-hooks/exhaustive-deps
  const unterwegs = useMemo(() => fileUnterwegs(profil, welt), [profil, welt, stand]);   // eslint-disable-line react-hooks/exhaustive-deps
  const unvollstaendig = useMemo(() => zaehlerUnvollstaendig(profil, welt), [profil, welt]);   /* SUCHE-MODULE L5 : la recherche lit la file ENTIÈRE ; arrivée, elle ouvre le filtre où la carte vit. */ const suchQuellen = useMemo(() => entscheidungSuchQuellen({ faelle: liste, label: { text: tt, besitzer: (r) => tt(DROLE_LABEL[r] || r), schwere: (e) => (e.nichtGemessen ? tt("nicht gemessen") : e.schwere === "rot" ? tt("kritisch") : "") }, oeffnen: (k, e) => zuSchirm("entscheidungen", k, { extra: { stumm: !!e.nichtGemessen }, aktuelleView: "entscheidungen" }) }), [liste]);

  const zaehler = useMemo(() => ({
    alle: liste.filter((e) => !e.nichtGemessen).length,
    rot: liste.filter((e) => !e.nichtGemessen && e.schwere === "rot").length,
    meine: liste.filter((e) => !e.nichtGemessen && e.besitzer === profil).length,
    qualitaet: liste.filter((e) => !e.nichtGemessen && e.besitzer === QM_PROFIL).length,
    stumm: liste.filter((e) => e.nichtGemessen).length,
  }), [liste, profil]);

  // Chez le Qualitätsmanagement, « Qualität » doublerait « Meine » : il n'y
  // paraît pas. Chez les autres profils, il ne paraît que là où la clause le
  // nomme — un filtre partout serait un filtre que personne ne lit.
  const filterSichtbar = useMemo(
    () => FILTER.filter((f) => f.code !== "qualitaet" || QUALITAET_SIEHT.includes(profil)),
    [profil]);

  const sichtbar = useMemo(() => {
    if (filter === "stumm") return liste.filter((e) => e.nichtGemessen);
    const echt = liste.filter((e) => !e.nichtGemessen);
    if (filter === "rot") return echt.filter((e) => e.schwere === "rot");
    if (filter === "meine") return echt.filter((e) => e.besitzer === profil);
    if (filter === "qualitaet") return echt.filter((e) => e.besitzer === QM_PROFIL);
    return echt;
  }, [liste, filter, profil]);

  const abteilungen = useMemo(() => {
    if (Array.isArray(rollen) && rollen.length) return rollen;
    // À défaut de liste passée, les rôles que la file elle-même nomme comme
    // propriétaires : on n'invente pas un annuaire.
    return [...new Set(liste.map((e) => e.besitzer).filter(Boolean))].sort();
  }, [rollen, liste]);

  const melden = useCallback((t) => {
    if (typeof toast === "function") toast(t);
    else setFehler(t);
  }, [toast]);

  const oeffnen = useCallback((e) => { onGoto(e.ziel, e); }, [onGoto]);

  const aufgabeAnlegen = useCallback(async (e, rolle) => {
    if (typeof onAufgabe !== "function") {
      melden(tt("Die Aufgaben-Tür ist auf diesem Schirm nicht angeschlossen — nichts wurde geschrieben."));
      return;
    }
    const entwurf = uebernahmeAufgabe(e, akteur);
    if (!entwurf) {
      melden(tt("Dieser Fakt trägt keine gültige Kennung — es wurde keine Aufgabe erstellt."));
      return;
    }
    if (rolle) entwurf.besitzerRolle = rolle;
    const offen = offeneAufgabeZurEntscheidung(todos, e.id);
    if (offen) {
      melden(tt("Diese Entscheidung hat bereits eine Aufgabe.") + " " + (clean(offen.titel) || ""));
      return;
    }
    entwurf.clientRequestId = vorgangsSchluessel(todos, e.id);
    const start = Date.now();
    setBusy(true);
    // BUGS-947 S140-3 — LA PHRASE DU FIL MANQUANT S'EFFACAIT TOUTE SEULE.
    // Sans `toast`, `melden` ecrit dans `fehler` ; le `setFehler("")` de la
    // fin de ce meme flux l'effacait aussitot. L'homme voyait la boite se
    // fermer et rien d'autre : la tache etait ecrite, le fil ne l'etait pas,
    // et il ne l'apprenait jamais. On se souvient du manque, et on n'efface
    // que quand il n'y a rien a dire.
    let fadenFehlt = false;
    try {
      const ergebnis = await onAufgabe(entwurf, e);
      // La porte a rendu une tâche DÉJÀ née (liste pas encore lue, autre
      // onglet) : on le dit, et rien d'autre ne s'écrit à son nom.
      const geboren = ergebnis && Date.parse(ergebnis.createdAt || "");
      if (ergebnis && typeof ergebnis === "object"
        && ((ergebnis.besitzerRolle && ergebnis.besitzerRolle !== entwurf.besitzerRolle)
          || (Number.isFinite(geboren) && geboren < start - 2000))) {
        melden(`${tt("Diese Entscheidung hat bereits eine Aufgabe.")} ${tt("Zuständig")}: ${clean(ergebnis.besitzerRolle) || "—"}`);
        setOffenBox("");
        return;
      }
      // BUGS-947 S140-2 — LA TRACE NE DEFAIT PAS L'ACTE. `logEreignis` etait
      // attendu DANS le meme try que l'ecriture : un journal indisponible
      // faisait donc dire « Die Aufgabe wurde nicht gespeichert » pour une
      // tache DEJA ECRITE, et sautait la fermeture de la boite. C'est la
      // doctrine n°158 prise a l'envers — la trace est best-effort, elle ne
      // peut pas transformer un succes en echec. Meme forme que `spure` dans
      // les repositories : on previent la console, on ne ment pas a l'ecran.
      try {
        await logEreignis({
          domaene: "koordination",
          aktion: rolle ? "entscheidung_delegiert" : "entscheidung_uebernommen",
          akteur,
          ref: e.id,
          details: { regel: e.regel, ziel: e.ziel, besitzer: entwurf.besitzerRolle, sid: e.sid },
        });
      } catch (errL) { console.warn("[koordination] Verlauf", errL); }
      // 07.10.2026 · Q5 — LE FIL NAÎT AVEC LE FAIT, et seulement s il a été
      // délégué à un profil : se déléguer à soi-même n ouvre aucune
      // conversation. L échec du fil ne défait PAS la tâche — elle est
      // écrite, elle vaut ; le fil se dit manquant, il ne ment pas.
      if (rolle && typeof onFadenEroeffnen === "function") {
        const ouverture = faktFadenEroeffnung(e, { vonRolle: profil, anRolle: rolle, vonName: akteur });
        if (ouverture) {
          try { await onFadenEroeffnen(ouverture, e); }
          catch (errF) {
            fadenFehlt = true;
            melden(`${tt("Die Aufgabe ist geschrieben; der Gesprächsfaden wurde nicht geöffnet.")} ${clean(errF && errF.message)}`.trim());
          }
        }
      }
      setOffenBox("");
      if (!fadenFehlt) setFehler("");
    } catch (err) {
      // Un échec d'écriture se DIT. Une file qui avale son erreur montrerait
      // un fait pris en charge qui ne l'est pas (doctrine B).
      melden(`${tt("Die Aufgabe wurde nicht gespeichert.")} ${clean(err && err.message)}`.trim());
    } finally {
      setBusy(false);
    }
  }, [onAufgabe, akteur, melden, onFadenEroeffnen, profil, todos]);

  const schliessen = useCallback(async (e, grund) => {
    if (typeof onEntscheidungSchliessen !== "function") {
      melden(tt("Die Tür zum Entscheidungs-Register ist auf diesem Schirm nicht angeschlossen — nichts wurde geschrieben."));
      return;
    }
    setBusy(true);
    try {
      // 29.09.2026 · D4 — LA TRACE APPARTIENT À LA PORTE, PAS À L'ÉCRAN.
      // Jusqu'ici, cet écran écrivait lui-même `entscheidung_geschlossen`.
      // Depuis que `koordinationRepository.entscheidungSchliessen` existe, la
      // porte l'écrit APRÈS l'écriture réussie — et elle l'écrit pour TOUS
      // ses appelants, pas seulement pour cet écran. Garder les deux ferait
      // deux lignes au journal pour un seul geste. Les deux autres gestes
      // (prise en charge, délégation) gardent la leur : leur porte est
      // `todoSpeichern`, dont la trace dit « une tâche est née », pas « qui a
      // pris en charge quelle décision ».
      await onEntscheidungSchliessen({
        id: e.id, grund: clean(grund), wer: akteur,
        // La porte range la décision avec ce qui permet de la relire plus
        // tard : la règle, la Schicht, le chantier, l'Abteilung qui
        // attendait, et la phrase du fait au moment où on l'a fermé.
        regel: e.regel, sid: e.sid, baustelle: e.baustelle,
        besitzer: e.besitzer, ziel: e.ziel, text: e.text,
      }, e);
      zustandNachGeste();   // JUMEAU-2 24.12 : la carte fermée quitte l'écran tout de suite (hier : 60 à 100 s, le temps de la publication suivante)
      setOffenBox("");
      setFehler("");
    } catch (err) {
      melden(`${tt("Der Fakt wurde nicht geschlossen.")} ${clean(err && err.message)}`.trim());
    } finally {
      setBusy(false);
    }
  }, [onEntscheidungSchliessen, akteur, melden]);

  return (
    <div className="ef"><SucheKopf modulId="entscheidungen" quellen={suchQuellen} views={["entscheidungen"]} view="entscheidungen" beimZiel={(z) => setFilter(z && z.extra && z.extra.stumm ? "stumm" : "alle")} label={tt("Entscheidungen durchsuchen")} platzhalter={tt("Fakt, Baustelle, Name oder Abteilung suchen")} kurz={tt("Entscheidungen durchsuchen")} />
      <header className="ef-kopf">
        {/* 01.10.2026 · clause 311 — CE QUI EXPLIQUE SORT DE LA VUE (étalon §1.2).
            Mesuré : cette phrase valait 32 px sur les 180 px de l'en-tête
            COLLANT, à chaque position de défilement du téléphone. Elle n'est
            pas perdue — elle passe en infobulle, reste traduisible, et le
            signe qui la porte se prend au clavier. */}
        <div className="ef-kopf-t">
          <h3 className="ef-h3">
            {tt("Entscheidungen")}
            <span className="ef-info" tabIndex={0} role="note"
              title={tt("Ein Fakt, eine Regel, ein Besitzer — dieselbe Anomalie bleibt überall derselbe Fakt.")}>
              ⓘ
            </span>
          </h3>
        </div>
        <nav className="ef-filter" aria-label={tt("Entscheidungen filtern")}>
          {filterSichtbar.filter((f) => f.code !== "stumm" || zaehler.stumm || filter === "stumm").map((f) => (   // N6 24.12 : « nicht gemessen » steht nur da, wenn etwas darin liegt
            <button
              key={f.code}
              type="button"
              className={`ef-f${filter === f.code ? " ef-f-an" : ""}`}
              aria-pressed={filter === f.code}
              onClick={() => setFilter(f.code)}
              title={tt("Nur diese Fakten zeigen.")}
            >
              <span>{tt(f.label)}</span>
              <span className="ef-f-z">{!zaehler[f.code] && f.code !== "stumm" && (zaehler.stumm || unvollstaendig.length) ? "–" : zaehler[f.code]}</span>
            </button>
          ))}
        </nav>
      </header>

      {fehler ? <div className="ef-fehler" role="alert">{fehler}</div> : null}

      {todos === null
        ? (
          <div className="ef-hinweis ef-warn">
            {tt("Die Aufgaben wurden nicht gelesen — ob ein Fakt schon übernommen ist, steht hier nicht fest.")}
          </div>
        )
        : null}

      {unterwegs ? <div className="ef-hinweis" role="status" data-anker="entscheidungen-unterwegs">{tt("Weitere Punkte sind gefunden und werden gerade übertragen. Die Zahlen oben ändern sich noch.")}</div> : null}

      {unvollstaendig.length
        ? (
          <div className="ef-hinweis ef-warn">
            {(() => { try { return schalterAn(QUELLE_LABEL_SCHALTER); } catch { return false; } })() ? quellenSchweigenText(unvollstaendig) : quellenRohText(unvollstaendig)}{/* BA07-F6 : la source par le libellé de son menu, plus la clé brute — P24 : seulement sous Schalter EIN ; AUS (Standard) = texte d'hier */}
          </div>
        )
        : null}

      {/* L'ÉTAT VIDE NE MENT PAS. Le premier jet écrivait « Nichts wartet auf
          eine Entscheidung — und jede Quelle hat geantwortet » dès que la
          liste visible était vide : sur un monde dont TOUTES les sources se
          taisent, l'écran affirmait donc que tout allait bien. C'est le
          défaut même que cette file ferme, commis par l'écran qui la montre ;
          le banc de chaîne l'a trouvé. Un vide n'a le droit de se dire
          rassurant que si aucune source ne s'est tue. */}
      {sichtbar.length === 0
        ? (
          <div className={`ef-leer${filter !== "stumm" && zaehler.stumm > 0 ? " ef-warn" : ""}`}>
            {filter === "stumm"
              ? tt("Alle Quellen haben geantwortet.")
              : filter !== "alle" && zaehler.alle > 0
                ? `${tt("Hier steht nichts. Unter „Alle“:")} ${zaehler.alle}`
              : zaehler.stumm > 0
                ? tt("Nichts wartet auf eine Entscheidung — aber nicht jede Quelle hat geantwortet.")
                : tt("Nichts wartet auf eine Entscheidung — und jede Quelle hat geantwortet.")}
          </div>
        )
        : (
          <ul className="ef-liste">
            {sichtbar.map((e) => (
              <Zeile
                key={e.id}
                e={e}
                erreichbar={!!istErreichbar(e.ziel)}
                aufgabe={offeneAufgabeZurEntscheidung(todos, e.id)}
                rollen={abteilungen}
                busy={busy}
                offenBox={offenBox}
                setOffenBox={setOffenBox}
                onOeffnen={oeffnen}
                onUebernehmen={(x) => aufgabeAnlegen(x, "")}
                onDelegieren={(x, rolle) => aufgabeAnlegen(x, rolle)}
                onSchliessen={schliessen}
                onDossier={onDossier}
              />
            ))}
          </ul>
        )}

      <footer className="ef-fuss">
        {tt("Ein Fakt schließt sich durch das gelöste Ereignis oder durch eine benannte Entscheidung — nie dadurch, dass ein Zähler verschwindet.")}
        {KOORD_UEBER.includes(profil) ? <span className="ef-fuss-r">{tt("Vollzugriff")}</span> : null}
      </footer>
    </div>
  );
}

/** 23.12.2026 — QUI EST DRAN, ET CE QUI SE PASSE SINON. Un fait servi par le serveur arrive sans responsable ni impact :
 *  la règle qui l'a produit les connaît. Un fait sans règle reste « noch niemand ». */
const regelDerKarte = (e) => regelVon(regelFuerKarte(e)) || null;
const werIstDran = (e) => e.besitzer || (regelDerKarte(e) || {}).besitzer || "";
function wirkungText(e) {
  const impakt = e.impakt || (regelDerKarte(e) || {}).impakt;
  const folge = folgeVon(e);
  return [impakt ? tt(IMPAKT_LABEL[impakt] || impakt) : "", folge ? tt(folge) : ""].filter(Boolean).join(" · ") || tt("nicht bekannt");
}
/** « Vom Zwilling gemessen · seit 21.12.26 » ; rien de connu : vide, et la carte écrit « zu ergänzen ». */
function woherText(e) { const w = woherWorte(e); return w ? [tt(w.wort), w.zeit ? `${tt("seit")} ${tagText(w.zeit)}` : ""].filter(Boolean).join(" · ") : ""; }
