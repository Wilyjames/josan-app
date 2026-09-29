// ============================================================
//  L'ONGLET « LNW-VORBEREITUNG » DU MODULE LN — update 5, écran n°6.
//
//  CE QUE LE CONCEPT DEMANDE : « LNW-Vorbereitung, par Kunde et période,
//  blocage des codes sans correspondance, envoi au Sakra » (section 5,
//  écran 6). L'écran lui-même existe depuis l'update 5 ; il lui manquait un
//  endroit d'où être ouvert, et de quoi être nourri.
//
//  PAR CHANTIER, PUIS PAR PÉRIODE. On choisit un chantier ; la préparation
//  couvre alors TOUTE sa grappe — toutes les semaines du dossier — et c'est
//  `lnwVorbereiten` qui la découpe en périodes selon la périodicité réglée
//  chez le Kunde. Un chantier d'un mois donne 4 ou 5 LN, ce que la recette
//  du concept exige ; le lui donner semaine par semaine aurait imposé la
//  semaine ISO à un client qui a réglé autre chose.
//
//  LA DATE CHANGE DE FORME, ET ON LE DIT. `postfachDerGruppe` rend un
//  `datum` qui est un OBJET Date (il vient de `dayDate`), tandis que
//  `lnw.js` compare des dates ISO en chaînes (`d >= p.von && d <= p.bis`).
//  Un objet Date passé tel quel aurait rendu ces comparaisons fausses en
//  silence, et la découpe en périodes aurait rendu zéro ligne sans aucun
//  message. `isoDay` fait la conversion, une fois, ici — et une date
//  illisible reste VIDE plutôt que de devenir le 1er janvier 1970.
//
//  CE QUE CET ONGLET N'ÉCRIT PAS. Rien. Il choisit un chantier et nourrit
//  l'écran ; c'est `LnwVorbereitung` qui pose le brouillon et qui refuse,
//  avec son motif, quand le Kunde n'est pas réglé ou qu'un code de rôle n'a
//  pas de correspondance.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
// `dateLabel` est LE formateur de date de la maison, et il vit dans dates.js :
// l'importer depuis format.js passait sous vitest (export absent lu comme
// undefined) et cassait le build (rolldown : MISSING_EXPORT), mesuré 29.09.
import { dateLabel, isoDay, revDate } from "../../../lib/dates.js";
import { postfachBaustellen } from "../../dateien/logic.js";
import { postfachDerGruppe } from "../../../lib/checkliste.js";
import { gruppeAusBaustelleKey } from "../../phasec/gruppe.js";
import { dokumentAblage, DOKUMENTE_QK } from "../../../lib/dokument/ablage.js";
import LnwVorbereitung from "./LnwVorbereitung.jsx";

export default function LnwTab({
  data, week = null,
  //  LES HEURES RÉELLES ARRIVENT EN PROP, ET C'EST TOUT LE SUJET.
  //
  //  Premier jet : `data.ist`. CE CHAMP N'EXISTE PAS — `ist` est un état à
  //  part, que `App.jsx` fait descendre en prop (`props.ist`). Et le silence
  //  aurait été total : `lnwZeilen` lit `ist[e.id]` pour poser l'heure
  //  VALIDÉE ; sans lui, il retombe sur le prévu et marque chaque ligne
  //  `geplant`. Le justificatif serait parti à la signature avec les heures
  //  du PLAN sous une mention que personne n'aurait relue — un faux qui ne
  //  ressemble pas à une panne. Le concept le dit mot pour mot : « `von`,
  //  `bis`, `Pause` depuis le réel validé (`istEinsatz`), sinon le prévu
  //  MARQUÉ `geplant` » — les deux cas sont légitimes, les confondre ne
  //  l'est pas.
  ist = null,
  akteur = "", darfSchreiben = false, toast,
}) {
  const weeks = useMemo(() => (data && data.weeks) || [], [data]);
  const sd = (data && data.stammdaten) || null;

  // Les chantiers de la SEMAINE affichée, comme partout ailleurs dans cet
  // écran — c'est là qu'on arrive, et c'est là qu'on cherche.
  const baustellen = useMemo(
    () => postfachBaustellen(weeks).filter((b) => !week || b.weekTag === week.tag),
    [weeks, week]);

  const [sel, setSel] = useState("");
  const gewaehlt = useMemo(
    () => baustellen.find((b) => b.key === sel) || null,
    [baustellen, sel]);

  const gruppe = useMemo(
    () => (gewaehlt ? gruppeAusBaustelleKey(weeks, gewaehlt.key) : null),
    [weeks, gewaehlt]);

  const bund = useMemo(
    () => (gruppe ? postfachDerGruppe(weeks, gruppe) : null),
    [weeks, gruppe]);

  // LA CONVERSION, UNE FOIS. Une Schicht dont la date ne se lit pas garde un
  // `datum` VIDE : `lnwVorbereiten` la laissera alors hors de toute période,
  // et l'écran dira ce qui manque — au lieu d'inventer un jour.
  const einsaetze = useMemo(() => ((bund && bund.einsaetze) || []).map((e) => ({
    ...e,
    datum: e && e.datum instanceof Date ? isoDay(e.datum) : clean(e && e.datum),
  })), [bund]);

  const dokQ = useQuery({ queryKey: DOKUMENTE_QK, queryFn: () => dokumentAblage.liste() });

  const kopf = useMemo(() => (!gewaehlt ? {} : {
    auftraggeber: clean(gewaehlt.kunde),
    baustelle: clean(gewaehlt.title),
    ort: clean(gewaehlt.addr),
    anr: (gewaehlt.anrs || [])[0] || "",
    pnr: (gewaehlt.pnrs || [])[0] || "",
    sap: (gewaehlt.saps || [])[0] || "",
    shareId: (gewaehlt.shareIds || [])[0] || "",
  }), [gewaehlt]);

  return (
    <section className="lnw-tab" aria-label={tt("LNW-Vorbereitung")} data-anker="lnw.schirm">
      <div className="lnw-wahl" data-anker="lnw.wahl">
        <label className="lbl" htmlFor="lnw-baustelle">{tt("Baustelle")}</label>
        <select id="lnw-baustelle" className="inp" value={sel} data-anker="lnw.baustelle-waehlen"
          title={baustellen.length ? "" : tt("In dieser Woche gibt es keine Baustelle, für die etwas vorzubereiten wäre.")}
          onChange={(e) => setSel(e.target.value)}>
          <option value="">{tt("— Baustelle wählen —")}</option>
          {baustellen.map((b) => (
            <option key={b.key} value={b.key}>
              {clean(b.title)}{b.kunde ? ` · ${clean(b.kunde)}` : ""}
              {b.von ? ` · ${dateLabel(revDate(b.von))}` : ""}
            </option>
          ))}
        </select>
      </div>

      {/* L'ÉTAT VIDE DIT POURQUOI IL EST VIDE (charte 4B, point 4).
          29.09.2026 · P2 — et il le dit en DEUX pièces, comme la maison le
          veut désormais : la phrase dit ce qui manque, `.empty-grund` dit
          d'où vient le manque. Sans la seconde, « aucune Baustelle » se lit
          comme un défaut de l'écran au lieu d'un fait de la semaine. */}
      {!gewaehlt && (
        <div className="empty" data-anker="lnw.leer">
          {baustellen.length
            ? tt("Wählen Sie die Baustelle, für die der Leistungsnachweis vorbereitet werden soll.")
            : tt("In dieser Woche gibt es keine Baustelle, für die etwas vorzubereiten wäre.")}
          <span className="empty-grund">
            {baustellen.length
              ? tt("Die Vorbereitung deckt danach die ganze Akte ab, nicht nur diese Woche.")
              : tt("Der Plan dieser Woche enthält keinen Kasten mit einer Baustelle.")}
          </span>
        </div>
      )}

      {gewaehlt && !gruppe && (
        <div className="empty" data-anker="lnw.leer">
          {tt("Zu dieser Baustelle gibt es keine Akte — ohne Akte lässt sich kein Leistungsnachweis vorbereiten.")}
          <span className="empty-grund">
            {tt("Eine Akte entsteht über die Baustellen-Checkliste; ohne sie fehlt der Zeitraum, den der Nachweis abdeckt.")}
          </span>
        </div>
      )}

      {gewaehlt && gruppe && (
        <LnwVorbereitung
          stammdaten={sd}
          kundeName={clean(gewaehlt.kunde)}
          einsaetze={einsaetze}
          ist={ist}
          kopf={kopf}
          baustelleKey={gewaehlt.key}
          /* `dokumente` vaut `[]` seulement quand la lecture a EU LIEU : une
             liste non lue reste `null`, et l'écran ne dira pas « aucun ». */
          dokumente={dokQ.data === undefined ? null : (dokQ.data || [])}
          darfSchreiben={darfSchreiben}
          akteur={akteur}
          toast={toast}
        />
      )}
    </section>
  );
}
