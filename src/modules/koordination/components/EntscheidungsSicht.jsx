// ============================================================
//  D4 · LA VUE PARTAGÉE DE LA FILE UNIQUE.
//
//  UN SEUL RENDU POUR TROIS ÉCRANS. Le radar du Teamleiter, le Morgen-Digest
//  de la Geschäftsführung et le filtre par Abteilung de l'Überwachung
//  montrent LE MÊME FAIT ; ils le montrent donc avec le MÊME composant. Deux
//  rendus auraient divergé au premier correctif — c'est mot pour mot ce que
//  `KOORD_ROLLEN` a coûté à cette maison, et ce que `BERICHT_ZIEL` évite
//  depuis le 04.09 en vivant à un seul endroit pour deux écrans.
//
//  CE QUE CHAQUE LIGNE PORTE, PARCE QUE LE CONCEPT L'EXIGE (mission D4) :
//  la cause, le chantier OU la Schicht, la date limite, le responsable, la
//  preuve source avec sa couche (F2), l'impact, et l'action directe vers
//  l'écran propriétaire. Pas un de ces sept ne se devine : ce qui manque
//  s'écrit « zu ergänzen », et une source muette s'écrit « nicht gemessen ».
//
//  L'IDENTIFIANT DU FAIT EST POSÉ SUR LA CARTE (`data-entscheidung`). C'est
//  lui qui permet au banc de prouver que Koordination, le Digest et le
//  Zahlen-Cockpit montrent bien LE MÊME fait, et non trois lignes qui se
//  ressemblent. Sans cet attribut, « une carte n'est jamais recopiée sous un
//  autre titre » resterait une intention.
//
//  UN STATUT SE LIT DANS SA PASTILLE (charte 4B, point 6) : le bouton
//  « Öffnen » est neutre, il ne porte aucune couleur de statut. Et il DIT
//  POURQUOI il refuse (règle du 09.08) : un profil sans droit sur l'écran
//  propriétaire lit la raison dans l'infobulle, il ne clique pas dans le vide.
//
//  LE RENDU (clause 228, section 4C). Sous 430 px : une colonne, l'en-tête
//  d'une alarme reste sur une ligne (la règle `.esk-liste` de la feuille, que
//  ce composant CITE et ne réécrit pas), la grille des sept devient deux
//  colonnes puis une, les cibles font 44 px, aucun défilement horizontal. Au
//  bureau : largeur de lecture bornée, grille dense, survol et focus visibles.
//  Les styles vivent dans le bloc nommé « ANKER-D4-ENTSCHEIDUNGSSICHT » de
//  `src/styles.js`, sur les jetons de P0 (`docs/DESIGN-PREMIUM.md`).
// ============================================================
import { tt } from "../../../i18n.js"; import { useNichtGelesen } from "../../../lib/planUngelesenHook.js"; import { faktZeichen } from "../faktZeichen.js";
import { clean } from "../../../lib/format.js"; import { folgeVon, fristWorte, regelFuerKarte, titelJetzt, woherWorte } from "../../../lib/entscheidungKlar.js";
import { dateLabel } from "../../../lib/dates.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { NICHT_GEMESSEN, regelVon } from "../../../lib/entscheidungen.js";
import { zielMitAnker } from "../sichten.js";
import { zeilenVon } from "../../../lib/entscheidungZeilen.js"; import FaelleBox from "../../../components/FaelleBox.jsx"; import { zeilenKnopf, zeilenStunden, zeilenTitel, zeileVorOeffnen } from "../../../components/zeilenWorte.js";

/** La pastille d'une sévérité — le MOT y est écrit : une couleur seule ne se
 *  lit ni en noir et blanc ni par qui ne distingue pas l'ambre. Les trois
 *  classes sont celles des listes de la maison (`kf-chip rot/orange/grau`). */
const SCHWERE_CHIP = {
  rot: { klasse: "rot", label: "Kritisch" },
  orange: { klasse: "orange", label: "Offen" },
  info: { klasse: "grau", label: NICHT_GEMESSEN },
};

const IMPAKT_LABEL = { sicherheit: "Sicherheit", geld: "Geld", termin: "Termin" };
const SCHICHT_LABEL = { plan: "Plan", befund: "Befund", beleg: "Beleg" };

// BUGS-947 S140-1 — UN JOUR ECRIT N'EST PAS UN INSTANT. `new Date("2026-10-12")`
// rend MINUIT UTC, et `dateLabel` le formate ensuite dans le fuseau du
// LECTEUR : dans un fuseau a l'ouest de Greenwich, le jour affiche est la
// VEILLE de celui qui est ecrit. C'est rare pour une maison de Berlin, et
// c'est gratuit a fermer : un jour nu se construit en date LOCALE, donc il
// ne traverse aucun fuseau. Un horodatage complet, lui, garde son instant.
const tagText = (iso) => {
  if (!iso) return "";
  const nurTag = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso).trim());
  if (nurTag) return dateLabel(new Date(+nurTag[1], +nurTag[2] - 1, +nurTag[3]));
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? String(iso) : dateLabel(d);
};

const rolleText = (r) => tt(DROLE_LABEL[r] || r || "");   // A6 (23.12.) : le nom seul ; « ✅ LN-Management » se lisait « fait »

/** Une valeur absente s'ÉCRIT, elle ne se devine pas (n°450 : `null` ≠ `[]`). */
function Wert({ wert }) {
  const v = clean(wert);
  if (v) return <span className="d4-w">{v}</span>;
  return <span className="d4-offen">{tt("zu ergänzen")}</span>;
}

function Paar({ dt, children }) {
  return (
    <div className="d4-paar">
      <dt>{tt(dt)}</dt>
      <dd>{children}</dd>
    </div>
  );
}

// ------------------------------------------------------------
//  UNE LIGNE DE LA FILE.
//
//  LE NOMBRE ET LES NOMS VIVENT HORS DE LA PHRASE (S74, 05.09) : la phrase
//  reste une clé de dictionnaire — « Schicht nicht bestätigt » est au
//  dictionnaire depuis toujours, « 3 Schicht(en) nicht bestätigt » ne trouve
//  aucune clé et sort en allemand dans les cinq autres langues. Le compte
//  tient dans sa pastille, les noms se lisent tels quels : un chantier ne se
//  traduit pas.
// ------------------------------------------------------------
export function EntscheidungsZeile({ e, profil, istErreichbar, onOeffnen, kompakt, ankerBasis }) {
  const chip = e.schwere === "info" && !e.nichtGemessen ? { ...SCHWERE_CHIP.info, label: "Zur Info" } : SCHWERE_CHIP[e.schwere] || SCHWERE_CHIP.info;
  const { view, anker } = zielMitAnker(e, profil);
  const erreichbar = !!(view && istErreichbar(view));
  const mehrere = e.anzahl > 1 ? tt("mehrere, siehe Liste") : "";   // A6 (23.12.) : ein Fakt des Servers bringt weder Verantwortlichen noch Auswirkung mit ; seine Regel kennt beide
  const kannGehen = !e.nichtGemessen && erreichbar && typeof onOeffnen === "function";

  return (
    <div
      className={`kf-item ${e.schwere}${e.nichtGemessen ? " d4-stumm" : ""}`}
      data-entscheidung={e.id}
      data-regel={e.regel}
      data-anker={ankerBasis ? `${ankerBasis}-fakt` : undefined}
    >
      <div className="kf-item-h">
        <b className="kf-item-t">
          <span aria-hidden="true">{faktZeichen(e.ic)}</span> {tt(titelJetzt(e))}
          {e.anzahl > 1
            ? <span className="d4-zahl" title={tt("Betroffene Fälle")}>{e.anzahl}</span>
            : null}
        </b>
        <span className="grow" />
        <span className={`kf-chip ${chip.klasse}`}>{tt(chip.label)}</span>
        <button
          type="button"
          className="btn-ghost sm no-print"
          disabled={!kannGehen}
          data-anker={ankerBasis ? `${ankerBasis}-oeffnen` : undefined}
          title={e.nichtGemessen
            ? tt("Nicht gemessen — die Quelle hat nicht geantwortet; hier ist nichts zu öffnen.")
            : !view
              ? tt("Diese Regel hat keinen Schirm — es gibt nichts zu öffnen.")
              : !erreichbar
                ? tt("Dieser Schirm ist für dein Profil nicht freigegeben.")
                : tt("Den Schirm öffnen, auf dem dieser Fakt bearbeitet wird.")}
          onClick={() => { if (kannGehen) onOeffnen(view, e, anker); }}
        >
          {tt("Öffnen")}
        </button>
      </div>

      {(e.objekte || []).length > 0
        ? <div className="kf-item-g d4-objekte">{e.objekte.join(" · ")}</div>
        : null}

      <p className="d4-grund">{tt(e.ursache)}</p>

      {kompakt
        ? null
        : (
          <dl className="d4-gitter">
            {e.baustelle || mehrere ? <Paar dt="Baustelle"><Wert wert={e.baustelle || mehrere} /></Paar> : null}
            {!e.sid && !e.tag && !mehrere ? null : <Paar dt="Schicht">
              {e.sid
                ? <span className="d4-mono">{e.sid}{e.tag ? ` · ${tagText(e.tag)}` : ""}</span>
                : <Wert wert={e.tag ? tagText(e.tag) : mehrere} />}
            </Paar>}
            <Paar dt="Frist">{e.frist ? <Wert wert={[tagText(e.frist), (fristWorte(e.frist) || {}).worte].filter(Boolean).join(" · ")} /> : <span className="d4-offen">{tt("kein Datum hinterlegt")}</span>}</Paar>
            <Paar dt="Verantwortlich"><span className="d4-w">{rolleText(e.besitzer || (regelVon(regelFuerKarte(e)) || {}).besitzer) || tt("noch niemand")}</span></Paar>{e.person ? <Paar dt="Person"><Wert wert={e.person} /></Paar> : null}   {/* P016-F4 : la carte dit QUI */}
            <Paar dt="Nachweis">
              {e.beleg && e.beleg.schicht
                ? (
                  <span className="d4-w">
                    <span className="d4-schicht">{tt(SCHICHT_LABEL[e.beleg.schicht] || e.beleg.schicht)}</span>
                    {e.beleg.quelle ? <span className="d4-mono"> · {e.beleg.quelle}</span> : null}
                    {e.beleg.autor ? <span> · {e.beleg.autor}</span> : null}
                    {e.beleg.zeit ? <span> · {tagText(e.beleg.zeit)}</span> : null}
                  </span>
                )
                : <Wert wert={woherText(e)} />}
            </Paar>
            <Paar dt="Auswirkung">
              <span className="d4-w">{wirkungText(e)}</span>
            </Paar>
          </dl>
        )}
    </div>
  );
}

/** S5 (24.12) : la même chose en beaucoup d'exemplaires — une ligne, et ses cas derrière un toucher, chacun entier. */
function GruppenZeile({ z, profil, istErreichbar, onOeffnen, kompakt, ankerBasis }) {
  const chip = SCHWERE_CHIP[z.schwere] || SCHWERE_CHIP.info, { view, anker } = zielMitAnker(z, profil), offen = !!(view && istErreichbar(view)), kann = offen && typeof onOeffnen === "function";
  return (
    <div className={`kf-item ${z.schwere}`} data-gruppe={z.id} data-regel={z.regel} data-entscheidung={z.faelle.map((e) => e.id).join(" ")} data-anker={ankerBasis ? `${ankerBasis}-gruppe` : undefined}>
      <div className="kf-item-h">
        <b className="kf-item-t"><span aria-hidden="true">{faktZeichen(z.ic)}</span> {zeilenTitel(z)}{z.monat ? null : <span className="d4-zahl" title={tt("Betroffene Fälle")}>{z.anzahl}</span>}</b>
        <span className="grow" />
        <span className={`kf-chip ${chip.klasse}`}>{tt(z.schwere === "info" ? "Zur Info" : chip.label)}</span>
        <button type="button" className="btn-ghost sm no-print" disabled={!kann} data-anker={ankerBasis ? `${ankerBasis}-gruppe-oeffnen` : undefined}
          title={!view ? tt("Diese Regel hat keinen Schirm — es gibt nichts zu öffnen.") : !offen ? tt("Dieser Schirm ist für dein Profil nicht freigegeben.") : tt("Den Schirm öffnen, auf dem dieser Fakt bearbeitet wird.")}
          onClick={() => { if (kann) { zeileVorOeffnen(z); onOeffnen(view, z, anker); } }}>{tt(zeilenKnopf(z))}</button>
      </div>
      <div className="kf-item-g d4-objekte">{[zeilenStunden(z), rolleText(z.besitzer || (regelVon(regelFuerKarte(z)) || {}).besitzer)].filter(Boolean).join(" · ")}</div>
      <FaelleBox anzahl={z.anzahl} wort={z.monat ? "Schichten zeigen" : "Fälle zeigen"} label={zeilenTitel(z)}>
        {() => <div className="kf-liste esk-liste">{z.faelle.map((e) => <EntscheidungsZeile key={e.id} e={e} profil={profil} istErreichbar={istErreichbar} onOeffnen={onOeffnen} kompakt={kompakt} ankerBasis={ankerBasis} />)}</div>}
      </FaelleBox>
    </div>
  );
}

// ------------------------------------------------------------
//  LA LISTE.
//
//  `gelesen` À FAUX N'EST PAS UNE LISTE VIDE. Un écran monté sans monde n'a
//  RIEN mesuré : il l'écrit, au lieu d'afficher le calme plat. C'est le n°450
//  pris à la racine — « une lecture REFUSÉE rendue comme aucun ».
// ------------------------------------------------------------
export default function EntscheidungsSicht({
  fakten = [],
  stumm = [],
  gelesen = true,
  profil = "",
  istErreichbar = () => false,
  onOeffnen = null,
  listenKlasse = "kf-liste esk-liste",
  ankerBasis = "",
  kompakt = false,
  leerText = "",
  zeigeStumm = true,
  minuten = null,
}) {
  const gefallen = useNichtGelesen();   // K7 26.12 : eine gefallene Lesung liefert hier [], nicht « stumm »
  if (!gelesen) {
    return (
      <div className="warnrow d4-warn" data-anker={ankerBasis ? `${ankerBasis}-ungelesen` : undefined}>
        {tt("Die Warteschlange wurde nicht gelesen — was hier offen ist, steht nicht fest.")}
      </div>
    );
  }

  const stummListe = zeigeStumm ? (stumm || []) : [];
  const zeilen = zeilenVon(fakten, minuten);   // S5 (24.12) : la même façon de compter que le Kompass

  return (
    <>
      {fakten.length === 0
        ? (
          <div className={`okrow${stummListe.length || gefallen ? " d4-leer-warn" : ""}`}
            data-anker={ankerBasis ? `${ankerBasis}-leer` : undefined}>
            {/* UN VIDE N'A LE DROIT DE SE DIRE RASSURANT QUE SI AUCUNE SOURCE
                NE S'EST TUE. Le premier jet du champ de décision écrivait
                « tout va bien » sur un monde dont toutes les sources se
                taisaient ; le banc de chaîne de D1 l'a trouvé, et la leçon
                vaut ici mot pour mot. */}
            {stummListe.length || gefallen
              ? tt("Nichts wartet auf eine Entscheidung — aber nicht jede Quelle hat geantwortet.")
              : (clean(leerText) ? tt(leerText) : tt("Nichts wartet auf eine Entscheidung — und jede Quelle hat geantwortet."))}
          </div>
        )
        : (
          <div className={listenKlasse} data-anker={ankerBasis ? `${ankerBasis}-liste` : undefined}>
            {zeilen.map((e) => (e.gruppe
              ? <GruppenZeile key={e.id} z={e} profil={profil} istErreichbar={istErreichbar} onOeffnen={onOeffnen} kompakt={kompakt} ankerBasis={ankerBasis} />
              : <EntscheidungsZeile
                key={e.id}
                e={e}
                profil={profil}
                istErreichbar={istErreichbar}
                onOeffnen={onOeffnen}
                kompakt={kompakt}
                ankerBasis={ankerBasis}
              />
            ))}
          </div>
        )}

      {stummListe.length
        ? (
          <div className="d4-stummzeile" data-anker={ankerBasis ? `${ankerBasis}-stumm` : undefined}>
            <span className="d4-stumm-t">{tt("Nicht gemessen")}</span>
            {/* LA PHRASE NUE DE LA RÈGLE, PAS LA PHRASE SUFFIXÉE. `e.text`
                porte « … — nicht gemessen », et `tt()` traduit les DEUX
                moitiés autour du tiret : retirer le suffixe après coup
                marcherait en allemand et échouerait dans les cinq autres
                langues. On cite donc la règle, qui porte sa phrase nue, et
                le mot « nicht gemessen » est écrit UNE fois, dans l'étiquette
                du bloc. */}
            {stummListe.map((e) => {
              const r = regelVon(e.regel);
              return (
                <span key={e.id} className="kf-chip grau d4-stumm-chip"
                  data-entscheidung={e.id} data-regel={e.regel}
                  title={tt("Die Quelle dieser Regel hat in diesem Durchlauf nicht geantwortet.")}>
                  {faktZeichen(e.ic)} {tt(r ? r.text : e.text)}
                </span>
              );
            })}
          </div>
        )
        : null}
    </>
  );
}

/** 23.12.2026 — l'effet, et ce qui se passe si personne n'agit (même lecture que la file, Entscheidungsfeld.jsx). */
function wirkungText(e) {
  const impakt = e.impakt || (regelVon(regelFuerKarte(e)) || {}).impakt;
  const folge = folgeVon(e);
  return [impakt ? tt(IMPAKT_LABEL[impakt] || impakt) : "", folge ? tt(folge) : ""].filter(Boolean).join(" · ") || tt("nicht bekannt");
}
/** « Vom Zwilling gemessen · seit 21.12.26 » ; rien de connu : vide, et la carte écrit « zu ergänzen ». */
function woherText(e) { const w = woherWorte(e); return w ? [tt(w.wort), w.zeit ? `${tt("seit")} ${tagText(w.zeit)}` : ""].filter(Boolean).join(" · ") : ""; }
