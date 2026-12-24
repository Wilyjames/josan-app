// ============================================================
//  01.10.2026 · S4 — LE KOMPASS, EN TÊTE DE L'ÉCRAN D'ACCUEIL D'UN PROFIL.
//
//  CE QUE LE CONCEPT DEMANDE (entreprise vivante v1, §9) : « Chaque tâche
//  possède un responsable, une échéance lorsqu'elle est connue, une action
//  directe et une condition de clôture vérifiable. Une absence de responsable
//  ou d'échéance est visible. »
//
//  AUCUN ÉCRAN NEUF. Ce composant est une SECTION : il se pose en tête de
//  l'écran que le profil ouvre déjà (`KOMPASS_HEIMAT`, lib/kompass.js), et il
//  n'en retire rien.
//
//  IL NE CALCULE RIEN. `lib/kompass.js` lui remet une liste où chaque tâche
//  porte déjà ses quatre champs et dit elle-même ce qui lui manque. L'écran
//  rend ; il ne rejuge pas. Un second juge dans un composant diverge du
//  premier au premier correctif.
//
//  UN GESTE SANS PORTE N'EST PAS RENDU. Sans `onGehZu`, pas de bouton
//  « Öffnen » ; sans `onVertagen` ni `onAblehnen`, pas de boutons de report
//  ni de refus. Un bouton qui ne mène nulle part est pire qu'un manque
//  (audit des gestes morts).
//
//  AUCUN NOMBRE DANS UNE PHRASE. « Une phrase qui porte un nombre n'est pas
//  une clé » : les phrases restent nues et traduisibles, les comptes vivent
//  dans leur pastille, à côté.
// ============================================================
import { tt } from "../i18n.js";
import { anzeigeTag } from "../lib/dates.js";   // AUD-D19-G1-007 (04.11.2026) : Frist et jour en TT.MM.JJJJ (jour de Berlin), plus l'ISO ni l'UTC brut
import {
  NICHT_GEMESSEN, OHNE_VERANTWORTLICHEN, OHNE_FRIST, OHNE_ABSCHLUSS,
} from "../lib/kompass.js";
import { premiumUeberallAn } from "../modules/zwillingRegler/premium/schalter.js"; import KompassPremium from "../modules/zwillingRegler/premium/KompassPremium.jsx";   // Z1 D1 (13.12) : zwilling:premium_ueberall_1213 (AUS : rien d'ici)
import { faelleZahl, zeilenVon } from "../lib/entscheidungZeilen.js"; import FaelleBox from "./FaelleBox.jsx"; import { Gezaehlt } from "../modules/zwillingNeu/kern/zahlFertig.js"; import { spaeterFaelle, zeilenFaelle, zeilenKnopf, zeilenStunden, zeilenTitel, zeileVorOeffnen } from "./zeilenWorte.js";

/** Une ligne qui NOMME un manque. Elle ne remplace pas une valeur : elle dit
 *  qu'il n'y en a pas, ce qui n'est pas la même chose qu'un vide. */
const Fehlt = ({ anker, wort }) => (
  <span className="kp-fehlt" data-anker={anker}>{tt(wort)}</span>
);

function Aufgabe({ a, onGehZu, onVertagen, onAblehnen }) {
  const refus = a.aufschub && a.aufschub.ablehnungen ? a.aufschub.ablehnungen : null;
  const letzterRefus = a.aufschub ? a.aufschub.abgelehnt : null;
  const vertagt = a.aufschub ? a.aufschub.vertagt : null;
  const namen = [...new Set([
    a.baustelle, a.tag ? anzeigeTag(a.tag) : (a.wochentag ? tt(a.wochentag) : null), a.person,
    ...(a.objekte || []).map((o) => (typeof o === "string" ? anzeigeTag(o) : o)),
  ].filter(Boolean))];
  return (
    <li className={"kp-a kp-" + (a.schwere || "info")} data-anker="kompass-aufgabe"
      data-regel={a.regel} data-entscheidung={a.id}>
      <div className="kp-a-kopf">
        <span className="kp-ic" aria-hidden="true">{a.ic}</span>
        <b className="kp-a-text">{tt(a.text)}</b>
        {a.anzahl != null && a.anzahl > 1
          ? <span className="sm-chip" data-anker="kompass-aufgabe-anzahl">{a.anzahl}</span>
          : null}
      </div>
      {/* LES NOMS VOYAGENT HORS DU TEXTE : un chantier ne se traduit pas.
          01.10.2026 · clause 311 — DEUX FOIS LE MÊME NOM N'EN FAIT PAS DEUX.
          La carte lisait « Karlsruhe Gbf · 0 · Karlsruhe Gbf » : le chantier
          une fois par son champ, une fois par la liste des objets, et entre
          les deux un indice de jour pris pour une date. Le jour arrive
          maintenant sous son nom (`wochentag`, traduisible), et la ligne ne
          garde qu'une fois chaque nom. */}
      {namen.length
        ? <div className="kp-a-namen" data-anker="kompass-aufgabe-namen">
          {namen.join(" · ")}
        </div>
        : null}
      <dl className="kp-a-felder">
        <dt>{tt("Verantwortlich")}</dt>
        <dd data-anker="kompass-aufgabe-verantwortlich">
          {a.verantwortlichFehlt
            ? <Fehlt anker="kompass-ohne-verantwortlichen" wort={OHNE_VERANTWORTLICHEN} />
            : tt(a.verantwortlichLabel)}
        </dd>
        <dt>{tt("Frist")}</dt>
        <dd data-anker="kompass-aufgabe-frist">
          {a.fristFehlt
            ? <Fehlt anker="kompass-ohne-frist" wort={OHNE_FRIST} />
            : anzeigeTag(a.frist)}
        </dd>
        <dt>{tt("Abgeschlossen, wenn")}</dt>
        <dd data-anker="kompass-aufgabe-abschluss">
          {a.abschlussFehlt
            ? <Fehlt anker="kompass-ohne-abschluss" wort={OHNE_ABSCHLUSS} />
            : tt(a.abschluss)}
        </dd>
      </dl>
      {/* LE REPORT ENCORE VALABLE, ET LES REFUS. Un refus ne retire rien :
          il s'écrit à côté de la tâche, qui reste là. */}
      {vertagt
        ? <p className="kp-vertagt" data-anker="kompass-aufgabe-vertagt">
          <span>{tt("Vertagt bis")}</span> <b>{anzeigeTag(vertagt.bis)}</b>
          <span className="sm-sub"> · {vertagt.grund}</span>
        </p>
        : null}
      {letzterRefus
        ? <p className="kp-abgelehnt" data-anker="kompass-aufgabe-abgelehnt">
          <span>{tt("Abgelehnt — die Pflicht bleibt bestehen")}</span>
          <span className="sm-sub"> · {letzterRefus.grund}</span>
          {refus && refus.length > 1
            ? <span className="sm-chip" data-anker="kompass-aufgabe-ablehnungen">{refus.length}</span>
            : null}
        </p>
        : null}
      <div className="aktionen-unten kp-akt">
        {typeof onGehZu === "function"
          ? <button className="btn-prim" data-anker="kompass-aufgabe-oeffnen"
            data-entscheidung={a.id}
            onClick={() => onGehZu(a.aktion.view, a, a.aktion.anker)}>
            {tt("Öffnen")}</button>
          : null}
        {typeof onVertagen === "function"
          ? <button className="btn-ghost" data-anker="kompass-aufgabe-vertagen"
            data-entscheidung={a.id} onClick={() => onVertagen(a)}>
            {tt("Vertagen")}</button>
          : null}
        {typeof onAblehnen === "function"
          ? <button className="btn-ghost" data-anker="kompass-aufgabe-ablehnen"
            data-entscheidung={a.id} onClick={() => onAblehnen(a)}>
            {tt("Mit Grund ablehnen")}</button>
          : null}
      </div>
    </li>
  );
}

/** S5 (24.12) : la même chose en beaucoup d'exemplaires — une ligne, et ses cas derrière un toucher, chacun avec ses gestes. */
function Gruppe({ z, onGehZu, onVertagen, onAblehnen }) {
  const stunden = zeilenStunden(z);
  return (
    <li className={"kp-a kp-" + (z.schwere || "info")} data-anker="kompass-gruppe" data-regel={z.regel} data-entscheidung={z.faelle.map((a) => a.id).join(" ")}>
      <div className="kp-a-kopf">
        <span className="kp-ic" aria-hidden="true">{z.ic}</span>
        <b className="kp-a-text">{zeilenTitel(z)}</b>
        {z.monat ? null : <span className="sm-chip">{z.anzahl}</span>}
      </div>
      <div className="kp-a-namen">{[stunden, z.verantwortlichLabel ? tt(z.verantwortlichLabel) : ""].filter(Boolean).join(" · ")}</div>
      <FaelleBox anzahl={z.anzahl} wort={z.monat ? "Schichten zeigen" : "Fälle zeigen"} label={zeilenTitel(z)} anker="kompass-gruppe-faelle">
        {() => <ul className="kp-liste">{z.faelle.map((a) => <Aufgabe key={a.id} a={a} onGehZu={onGehZu} onVertagen={onVertagen} onAblehnen={onAblehnen} />)}</ul>}
      </FaelleBox>
      {typeof onGehZu === "function" ? <div className="aktionen-unten kp-akt">
        <button className="btn-prim" data-anker="kompass-gruppe-oeffnen" onClick={() => { zeileVorOeffnen(z); onGehZu(z.aktion.view, z, z.aktion.anker); }}>{tt(zeilenKnopf(z))}</button>
      </div> : null}
    </li>
  );
}

export default function Kompass({
  kompass = null, titel = "Kompass", onGehZu = null,
  onVertagen = null, onAblehnen = null, sorten = false,
}) {
  if (premiumUeberallAn()) return <KompassPremium kompass={kompass} titel={titel} onGehZu={onGehZu} onVertagen={onVertagen} onAblehnen={onAblehnen} sorten={sorten} />;   // Z1 D1 : AUS → la suite, d'hier
  // LA FILE PEUT NE PAS AVOIR ÉTÉ LUE. On ne rend PAS « rien à faire » : sur
  // la voie comme au bureau, un homme qui lit « aucune tâche » se comporte
  // autrement que celui qui lit « la file n'a pas été lue ».
  if (!kompass || kompass.gelesen !== true) {
    return (
      <section className="kp" data-anker="kompass">
        <h3 className="kp-h"><span>{tt(titel)}</span></h3>
        <div className="sm-stumm" data-anker="kompass-ungelesen">
          <span className="sm-stumm-t">{tt("Entscheidungs-Warteschlange")}</span>
          <em className="sm-stumm-w">{tt(NICHT_GEMESSEN)}</em>
        </div>
      </section>
    );
  }

  const { aufgaben, vertagt, stumm } = kompass;
  const zeilen = zeilenVon(aufgaben, kompass.lohnMinuten), ohneWen = zeilen.filter((a) => a.verantwortlichFehlt).length, ohneFrist = zeilen.filter((a) => a.fristFehlt).length;   // S5 (24.12) : des lignes, le même nombre partout
  return (
    <section className="kp" data-anker="kompass">
      <h3 className="kp-h">
        <span>{tt(titel)}</span>
        {aufgaben.length || vertagt.length
          ? <span className="sm-chip" data-anker="kompass-anzahl"><Gezaehlt>{zeilenFaelle(zeilen.length, faelleZahl(aufgaben))}{spaeterFaelle(vertagt)}</Gezaehlt></span>
          : null}
      </h3>

      {/* LE §9 VEUT QUE L'ABSENCE SE VOIE. Elle se voit sur chaque ligne ; ce
          bandeau la rend lisible sans faire défiler toute la liste. */}
      {(ohneWen > 0 || ohneFrist > 0)
        ? <div className="kp-luecken" data-anker="kompass-luecken">
          {ohneWen > 0
            ? <span data-anker="kompass-luecken-verantwortlich">
              <span className="sm-chip">{ohneWen}</span>
              {" "}{tt(OHNE_VERANTWORTLICHEN)}</span>
            : null}
          {ohneFrist > 0
            ? <span data-anker="kompass-luecken-frist">
              <span className="sm-chip">{ohneFrist}</span>
              {" "}{tt(OHNE_FRIST)}</span>
            : null}
        </div>
        : null}

      {aufgaben.length
        ? <ul className="kp-liste" data-anker="kompass-liste">
          {zeilen.map((a) => (a.gruppe
            ? <Gruppe key={a.id} z={a} onGehZu={onGehZu} onVertagen={onVertagen} onAblehnen={onAblehnen} />
            : <Aufgabe key={a.id} a={a} onGehZu={onGehZu}
              onVertagen={onVertagen} onAblehnen={onAblehnen} />))}
        </ul>
        : <p className="sm-leer" data-anker="kompass-leer">
          <Gezaehlt>{tt("Die Warteschlange wurde gelesen: für diese Rolle steht nichts offen.")}</Gezaehlt></p>}

      {/* CE QUI EST REPORTÉ NE DISPARAÎT PAS : il est rangé à part, avec sa
          date. « Une situation revient à la date convenue. » */}
      {vertagt.length
        ? <details className="kp-vertagt-box" data-anker="kompass-vertagt-box">
          <summary>
            <span>{tt("Vertagt")}</span>
            <span className="sm-chip">{vertagt.length}</span>
          </summary>
          <ul className="kp-liste">
            {vertagt.map((a) => (
              <Aufgabe key={a.id} a={a} onGehZu={onGehZu} onAblehnen={onAblehnen} />))}
          </ul>
        </details>
        : null}

      {/* LES RÈGLES DONT LA SOURCE S'EST TUE. Un inconnu n'est pas une alarme,
          et il ne disparaît pas non plus. */}
      {stumm.length
        ? <div className="sm-stumm" data-anker="kompass-stumm">
          <span className="sm-stumm-t">{tt("Nicht gemessen")}</span>
          {stumm.map((a) => (
            <span key={a.id} className="sm-stumm-punkt" data-anker="kompass-stumm-punkt"
              data-regel={a.regel}>{tt(a.text)}</span>))}
        </div>
        : null}

      {/* LE REPORT ET LE REFUS N'ONT PAS ÉTÉ LUS : on le dit, au lieu de
          laisser croire que la liste est à jour. */}
      {kompass.aufschuebeGelesen === false
        ? <div className="sm-stumm" data-anker="kompass-aufschuebe-stumm">
          <span className="sm-stumm-t">{tt("Vertagungen und Ablehnungen")}</span>
          <em className="sm-stumm-w">{tt(NICHT_GEMESSEN)}</em>
        </div>
        : null}
    </section>
  );
}
