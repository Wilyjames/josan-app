// ============================================================
//  L'ÉCRAN AKTE — le dossier d'un chantier, écran n°3 de la section 5.
//
//  CE QUE LE CONCEPT DEMANDE (29.09.2026, clause 219, section 5, écran 3) :
//  « Akte : numéro, période, semaines, Schichten, documents et versions,
//  contrôles, LN, matériel, décisions ouvertes. » Neuf choses, et aucune de
//  plus — cet écran ne rejuge rien, il RASSEMBLE.
//
//  D'OÙ VIENT CHAQUE CHOSE, ET POURQUOI JAMAIS D'AILLEURS.
//    · le NUMÉRO vient du registre `state:akten` par `checklisteAbgleich` —
//      la même lecture que la Checkliste, jamais une seconde règle ;
//    · la PÉRIODE, les SEMAINES, les SCHICHTEN, le LN et le MATÉRIEL
//      viennent de `postfachDerGruppe`, la fonction que l'update 3 a écrite
//      pour recoudre les volets de toutes les semaines d'une grappe ;
//    · les DOCUMENTS viennent de `dokumentAblage`, par la clé du Kasten ET
//      par le numéro d'AKTE — un document posé avant que le dossier n'ait
//      son numéro porte la première, un document du dossier porte le second,
//      et les deux se voient ici ;
//    · les CONTRÔLES sont les documents du gabarit de la Baustellenkontrolle
//      (`KONTROLLE_VORLAGE_ID`), pas une seconde liste ;
//    · les DÉCISIONS OUVERTES sont (a) le rapprochement à confirmer quand le
//      dossier est ambigu ou sans projet, et (b) les « à compléter »
//      OBLIGATOIRES que chaque document déclare lui-même.
//
//  CE QUE CET ÉCRAN N'INVENTE PAS. Un champ absent se lit « zu ergänzen » —
//  jamais 0, jamais une date déduite, jamais un OK. Une liste qui n'a PAS
//  été lue vaut `null` et se dit « wird geladen » ; une liste lue et vide
//  vaut `[]` et se dit « aucun ». `null ≠ []` : c'est le n°450, et un « 0
//  Dokumente » affiché sur une lecture refusée serait le même mensonge.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
// `dateLabel` vit dans dates.js (voir LnwTab.jsx) : le build le refuse depuis format.js.
// `revDate` : `dateLabel` attend une Date ; une chaîne ISO lui ferait rendre
// une date VIDE en silence (un format qui ne colle pas se lit comme une absence).
import { dateLabel, revDate } from "../../../lib/dates.js";
// La grappe d'un Kasten se lit par la fonction de la maison — une seule
// règle pour l'Akte, la Checkliste et la LNW-Vorbereitung. Elle vit dans son
// propre fichier : `PhaseCSchirme.jsx` exporte un composant, et un fichier
// qui exporte à la fois un composant et une fonction perd le rechargement à
// chaud (le lint de la maison le refuse).
import { gruppeAusBaustelleKey } from "../../phasec/gruppe.js";
import { projekteRepository } from "../repository.js";
import { baustelleAusKey } from "../../dateien/logic.js";
import {
  aktenRegisterAus, AKTEN_KEY, AKTE_UNBEKANNT,
} from "../../../lib/akte.js";
import { postfachDerGruppe, checklisteAbgleich, ABGLEICH, CHECKLISTE_VORLAGE } from "../../../lib/checkliste.js";
import { KONTROLLE_VORLAGE_ID } from "../../../lib/kontrolle.js";
import { dokumentAblage, DOKUMENTE_QK } from "../../../lib/dokument/ablage.js";
import { offenePflicht, Z_UNTERSCHRIEBEN } from "../../../lib/dokument/objekt.js";
import { sGet } from "../../../lib/storage.js";
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
// Les compteurs d'AKTE vivent au carnet des documentations, pas dans une clé
// une clé « dienste » qui n'existe pas (voir PhaseCSchirme.jsx).
import { DOKUMENTATIONEN_KEY } from "../../dokumentation/archiv.js";

/** Un statut se lit dans sa PASTILLE, jamais dans la couleur d'un bouton
 *  (charte 4B point 6, et le faux vert du pictogramme mesuré par la maison). */
const ZUSTAND_CHIP = {
  "Entwurf": "slate",
  "zu ergänzen": "amber",
  "gesendet": "blue",
  "zurück erhalten": "blue",
  "unterschrieben": "green",
  "abgelehnt": "red",
  "archiviert": "slate",
};

/** L'inconnu porte son mot, en toutes lettres. Une couleur seule ne se lit
 *  ni en noir et blanc ni par qui ne distingue pas l'ambre. */
const OFFEN = "zu ergänzen";

function Wert({ wert }) {
  const v = clean(wert);
  if (v) return <span className="akt-w">{v}</span>;
  return <span className="akt-offen">{tt(OFFEN)}</span>;
}

/** Une section qui n'a PAS été lue ne dit pas « aucun ».
 *
 *  `anker` n'est pas décoratif : c'est la prise que la recette du registre
 *  vise (clause 232). Il est OBLIGATOIRE ici — une section sans ancre
 *  serait une zone que personne ne peut nommer, et le banc
 *  `p2.phasec-anker` le dirait. */
function Liste({ anker, titel, eintraege, leerText, children }) {
  return (
    <section className="akt-sek" data-anker={anker}>
      <h4 className="akt-h4">{titel}</h4>
      {eintraege === null
        ? <div className="akt-hinweis">{tt("Wird geladen — noch nichts gelesen.")}</div>
        : eintraege.length === 0
          ? <div className="akt-hinweis">{leerText}</div>
          : children}
    </section>
  );
}

export default function AkteAnsicht({
  data, baustelleKey = "", onSchliessen,
}) {
  const [fehler, setFehler] = useState("");
  const weeks = useMemo(() => (data && data.weeks) || [], [data]);

  // Le Kasten cliqué, puis LA GRAPPE à laquelle il appartient : un dossier
  // n'est pas une semaine, c'est un chantier sur toutes ses semaines.
  const kasten = useMemo(() => baustelleAusKey(weeks, baustelleKey), [weeks, baustelleKey]);
  // ------------------------------------------------------------
  //  29.09.2026 · P2 — LA GRAPPE SE LIT PAR LA FONCTION DE LA MAISON,
  //  PLUS PAR UNE SECONDE RÈGLE ÉCRITE ICI.
  //
  //  Ce bloc recopiait à la main les clés d'identité d'`akteSchluessel`
  //  (nom, A-Nummer, Projekt-Nr.) — et il lisait `reg.eintraege` sur ce que
  //  `baustellenRegister` rend : un TABLEAU de groupes, un par Kunde, chacun
  //  portant ses propres `eintraege` (logic.js l.470). `reg.eintraege` valait
  //  donc `undefined`, le `|| []` le rattrapait en silence, et CET ÉCRAN NE
  //  TROUVAIT JAMAIS SA GRAPPE. Tout ce qui en dépend — le Zeitraum, les
  //  Kalenderwochen, les Schichten, les documents, les contrôles, le LN, le
  //  matériel — se peignait vide, sans erreur et sans trace.
  //
  //  Deux écrans qui parlent du même objet ne peuvent pas avoir deux règles :
  //  `gruppeAusBaustelleKey` est celle de la Checkliste et de la
  //  LNW-Vorbereitung ; l'Akte lit désormais la même.
  // ------------------------------------------------------------
  const gruppe = useMemo(
    () => (kasten ? gruppeAusBaustelleKey(weeks, baustelleKey) : null),
    [weeks, baustelleKey, kasten]);

  // Le registre des dossiers. `state:akten` ne porte que les ENTRÉES ; le
  // compteur vit ailleurs, et `aktenRegisterAus` les recoud.
  const aktenQ = useQuery({ queryKey: ["akten", "raw"], queryFn: () => sGet(AKTEN_KEY, null) });
  const dokQ = useQuery({ queryKey: DOKUMENTE_QK, queryFn: () => dokumentAblage.liste() });
  const zaehlerQ = useQuery({ queryKey: ["akten", "zaehler"], queryFn: () => sGet(DOKUMENTATIONEN_KEY, null) });

  const register = useMemo(
    () => (aktenQ.data === undefined ? null : aktenRegisterAus(aktenQ.data, zaehlerQ.data)),
    [aktenQ.data, zaehlerQ.data]);

  // LES PROJETS, LUS À LEUR SOURCE. Premier jet : `data.projekte` — un champ
  // QUI N'EXISTE PAS. `checklisteAbgleich` ne teste ses projets que sous
  // `Array.isArray(projekte)` : recevoir `undefined` ne l'aurait pas fait
  // crier, il aurait simplement CESSÉ de vérifier, et le rapprochement
  // « aucun projet connu » que le concept exige ne serait jamais apparu.
  // C'est le garde-fou `x || {}` sur un champ absent, dans sa forme la plus
  // discrète : pas une erreur, un contrôle éteint.
  const projekteQ = useQuery({ queryKey: ["projekte"], queryFn: () => projekteRepository.liste() });
  const abgleich = useMemo(
    () => (gruppe && register
      ? checklisteAbgleich(register, gruppe, projekteQ.data === undefined ? null : (projekteQ.data || []))
      : null),
    [register, gruppe, projekteQ.data]);

  const bund = useMemo(() => (gruppe ? postfachDerGruppe(weeks, gruppe) : null), [weeks, gruppe]);

  // LES DOCUMENTS. Deux rattachements coexistent, et c'est voulu : un
  // brouillon posé avant que le dossier n'ait son numéro porte la clé du
  // Kasten, un document du dossier porte le numéro d'AKTE. Les deux se
  // lisent ici, dédupliqués sur l'id — jamais comptés deux fois.
  const nummer = abgleich && abgleich.akte ? abgleich.akte.nummer : "";
  const kastenKeys = useMemo(
    () => new Set(((bund && bund.kaesten) || []).map((k) => k.key).filter(Boolean)),
    [bund]);
  const dokumente = useMemo(() => {
    if (dokQ.data === undefined) return null;           // PAS ENCORE LU ≠ AUCUN
    const alle = dokQ.data || [];
    const traf = alle.filter((d) => d && ((nummer && d.akte === nummer) || kastenKeys.has(d.baustelle)));
    return [...new Map(traf.map((d) => [d.id, d])).values()]
      .sort((a, b) => String(b.erstelltAm || "").localeCompare(String(a.erstelltAm || "")));
  }, [dokQ.data, nummer, kastenKeys]);

  const kontrollen = useMemo(
    () => (dokumente === null ? null : dokumente.filter((d) => d.vorlage === KONTROLLE_VORLAGE_ID)),
    [dokumente]);
  const checklisten = useMemo(
    () => (dokumente === null ? null : dokumente.filter((d) => d.vorlage === CHECKLISTE_VORLAGE)),
    [dokumente]);

  // LES DÉCISIONS OUVERTES. Deux origines, jamais fondues : ce que le
  // rapprochement laisse en suspens, et ce que chaque document déclare
  // lui-même comme obligatoire et manquant.
  const entscheidungen = useMemo(() => {
    const out = [];
    if (abgleich && abgleich.stand === ABGLEICH.MEHRDEUTIG) {
      out.push({
        art: "abgleich",
        text: tt("Mehrere Akten passen zu dieser Baustelle — die Zuordnung ist zu bestätigen."),
        detail: (abgleich.nummern || []).join(" · "),
      });
    }
    if (abgleich && abgleich.stand === ABGLEICH.OHNE_AKTE) {
      out.push({ art: "abgleich", text: tt("Diese Baustelle hat noch keine Akte."), detail: "" });
    }
    if (abgleich && abgleich.stand === ABGLEICH.OHNE_PROJEKT) {
      out.push({ art: "abgleich", text: tt("Kein bekanntes Projekt zu dieser Baustelle — die Zuordnung ist zu bestätigen."), detail: "" });
    }
    for (const d of dokumente || []) {
      for (const p of offenePflicht(d)) {
        out.push({ art: "dokument", text: `${d.vorlage} · ${p.label || p.feld}`, detail: p.grund || "" });
      }
    }
    return dokumente === null && !abgleich ? null : out;
  }, [abgleich, dokumente]);

  const oeffne = (schirm, extra = {}) => {
    setFehler("");
    const r = phaseCOeffnen({ schirm, baustelleKey, ...extra });
    if (r && r.refus) setFehler(tt(r.refus.text));
  };

  if (!baustelleKey || !kasten) {
    return (
      <section className="akt" aria-label={tt("Akte")} data-anker="akte.schirm">
        <div className="empty akt-leer" data-anker="akte.leer">
          {tt("Keine Baustelle gewählt. Eine Akte gehört zu einer Baustelle, nicht zu einer Kalenderwoche.")}
        </div>
      </section>
    );
  }

  const zeitraum = bund && bund.zeitraum;
  const ln = bund && bund.ln;

  return (
    <section className="akt" aria-label={tt("Akte")} data-anker="akte.schirm">
      <header className="akt-kopf" data-anker="akte.kopf">
        <div className="akt-kopf-t">
          <h3>{tt("Akte")} <span className="akt-nr">{nummer || tt(OFFEN)}</span></h3>
          <div className="akt-kopf-sub">{clean(kasten.title)}{kasten.kunde ? ` · ${clean(kasten.kunde)}` : ""}</div>
        </div>
        {onSchliessen && (
          <button type="button" className="akt-x" onClick={onSchliessen} data-anker="akte.schliessen"
            aria-label={tt("Schließen")} title={tt("Schließen")}>{tt("×")}</button>
        )}
      </header>

      {fehler && <div className="akt-fehler" role="alert" data-anker="akte.fehler">{fehler}</div>}

      {/* ① IDENTITÉ · PÉRIODE · SEMAINES */}
      <section className="akt-sek" data-anker="akte.identitaet">
        <h4 className="akt-h4">{tt("Nummer, Zeitraum und Wochen")}</h4>
        <dl className="akt-gitter">
          <div className="akt-paar"><dt>{tt("Aktennummer")}</dt><dd><Wert wert={nummer} /></dd></div>
          <div className="akt-paar"><dt>{tt("Auftraggeber")}</dt><dd><Wert wert={kasten.kunde} /></dd></div>
          <div className="akt-paar">
            <dt>{tt("Zeitraum")}</dt>
            <dd>{zeitraum && zeitraum.von && zeitraum.bis
              ? <span className="akt-w">{dateLabel(revDate(zeitraum.von))} – {dateLabel(revDate(zeitraum.bis))}</span>
              : <span className="akt-offen">{tt(OFFEN)}</span>}</dd>
          </div>
          <div className="akt-paar">
            <dt>{tt("Kalenderwochen")}</dt>
            <dd>{bund && bund.wochen && bund.wochen.length
              ? <span className="akt-w akt-nummern">{bund.wochen.join(" · ")}</span>
              : <span className="akt-offen">{tt(OFFEN)}</span>}</dd>
          </div>
          <div className="akt-paar"><dt>{tt("A-Nr.")}</dt><dd><Wert wert={(kasten.anrs || []).join(" · ")} /></dd></div>
          <div className="akt-paar"><dt>{tt("Projekt-Nr.")}</dt><dd><Wert wert={(kasten.pnrs || []).join(" · ")} /></dd></div>
        </dl>
      </section>

      {/* ② SCHICHTEN */}
      <Liste
        anker="akte.schichten"
        titel={`${tt("Schichten")}${bund && bund.einsaetze ? ` (${bund.einsaetze.length})` : ""}`}
        eintraege={bund ? bund.einsaetze || [] : null}
        leerText={tt("Keine Schicht in dieser Akte.")}
      >
        <div className="akt-tab-wrap">
          <table className="akt-tab">
            <thead>
              <tr>
                <th>{tt("Datum")}</th><th>{tt("Woche")}</th>
                <th>{tt("Uhrzeit")}</th><th>{tt("Status")}</th>
              </tr>
            </thead>
            <tbody>
              {((bund && bund.einsaetze) || []).slice(0, 60).map((e, i) => (
                <tr key={`${e.weekTag || ""}|${e.bi}|${e.tag}|${i}`}>
                  <td>{e.datum ? dateLabel(revDate(e.datum)) :<span className="akt-offen">{tt(OFFEN)}</span>}</td>
                  <td className="akt-nr">{clean(e.weekTag)}</td>
                  <td>{clean(e.uhrzeit) || <span className="akt-offen">{tt(OFFEN)}</span>}</td>
                  <td>{clean(e.status) || <span className="akt-offen">{tt(OFFEN)}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Liste>

      {/* ③ DOCUMENTS ET VERSIONS */}
      <Liste
        anker="akte.dokumente"
        titel={tt("Dokumente und Versionen")}
        eintraege={dokumente}
        leerText={tt("Noch kein Dokument in dieser Akte.")}
      >
        <ul className="akt-dok">
          {(dokumente || []).map((d) => (
            <li key={d.id}>
              <button
                type="button" className="akt-d-btn" data-anker="akte.dokument-oeffnen"
                onClick={() => oeffne(PHASEC_SCHIRME.DOKUMENT, { dokumentId: d.id })}
                title={tt("Dokument-Ansicht öffnen")}
              >
                <span className="akt-d-nr">{clean(d.vorlage) || tt(OFFEN)}</span>
                <span className={`wchip ${ZUSTAND_CHIP[d.zustand] || "slate"}`}>{tt(d.zustand || OFFEN)}</span>
                <span className="akt-d-v">{tt("Version")} {d.version || 1}</span>
                <span className="akt-d-zeit">{d.erstelltAm ? dateLabel(new Date(d.erstelltAm)) : tt(OFFEN)}</span>
                {d.zustand === Z_UNTERSCHRIEBEN && <span className="akt-d-fix">{tt("eingefroren")}</span>}
              </button>
            </li>
          ))}
        </ul>
      </Liste>

      {/* ④ CONTRÔLES */}
      <Liste
        anker="akte.kontrollen"
        titel={tt("Kontrollen")}
        eintraege={kontrollen}
        leerText={tt("Noch keine Baustellenkontrolle vorbereitet.")}
      >
        <ul className="akt-liste">
          {(kontrollen || []).map((d) => (
            <li key={d.id}>
              <span className="akt-e-label">{tt("Kontrolle")} · {tt("Version")} {d.version || 1}</span>
              <span className={`wchip ${ZUSTAND_CHIP[d.zustand] || "slate"}`}>{tt(d.zustand || OFFEN)}</span>
            </li>
          ))}
        </ul>
      </Liste>

      {/* ⑤ LN */}
      <section className="akt-sek" data-anker="akte.ln">
        <h4 className="akt-h4">{tt("Leistungsnachweise")}</h4>
        {!ln
          ? <div className="akt-hinweis">{tt("Wird geladen — noch nichts gelesen.")}</div>
          : (
            <div className="akt-zeile">
              <span className={`wchip ${ln.komplett ? "green" : "amber"}`}>
                {ln.komplett ? tt("vollständig") : tt("offen")}
              </span>
              <span className="akt-klein">
                {tt("Tage ohne LN")}: {Number.isInteger(ln.ohneLn) ? ln.ohneLn : tt(OFFEN)}
                {" · "}
                {tt("Tage ohne Rechnung")}: {Number.isInteger(ln.ohneRe) ? ln.ohneRe : tt(OFFEN)}
              </span>
            </div>
          )}
      </section>

      {/* ⑥ MATÉRIEL */}
      <Liste
        anker="akte.material"
        titel={tt("Material")}
        eintraege={bund ? bund.material || [] : null}
        leerText={tt("Keine Materialzeile in dieser Akte.")}
      >
        <div className="akt-tab-wrap">
          <table className="akt-tab">
            <thead><tr><th>{tt("Datum")}</th><th>{tt("Position")}</th><th className="akt-num">{tt("Menge")}</th></tr></thead>
            <tbody>
              {((bund && bund.material) || []).slice(0, 60).map((m, i) => (
                <tr key={`${m.datum || ""}|${m.name || ""}|${i}`}>
                  <td>{m.datum ? dateLabel(revDate(m.datum)) :<span className="akt-offen">{tt(OFFEN)}</span>}</td>
                  <td>{clean(m.name) || <span className="akt-offen">{tt(OFFEN)}</span>}</td>
                  <td className="akt-num">{m.menge == null || m.menge === ""
                    ? <span className="akt-offen">{tt(OFFEN)}</span>
                    : `${m.menge}${m.einheit ? ` ${m.einheit}` : ""}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Liste>

      {/* ⑦ DÉCISIONS OUVERTES */}
      <Liste
        anker="akte.entscheidungen"
        titel={tt("Offene Entscheidungen")}
        eintraege={entscheidungen}
        leerText={tt("Nichts offen — nichts, was jemand entscheiden müsste.")}
      >
        <ul className="akt-liste">
          {(entscheidungen || []).map((e, i) => (
            <li key={`${e.art}|${i}`} className={e.art === "abgleich" ? "akt-pflicht" : ""}>
              <span className="akt-e-label">{e.text}</span>
              {e.detail && <span className="akt-e-grund">{e.detail}</span>}
            </li>
          ))}
        </ul>
      </Liste>

      {/* LES GESTES. Chacun dit POURQUOI quand il refuse — un bouton muet
          est le défaut que le banc `audit-knopf-ohne-grund` traque. */}
      <div className="akt-akt" data-anker="akte.aktionen">
        <button
          type="button" className="akt-mehr" data-anker="akte.checkliste-oeffnen"
          onClick={() => oeffne(PHASEC_SCHIRME.CHECKLISTE)}
          title={tt("Baustellen-Checkliste dieser Akte öffnen")}
        >{tt("Checkliste")}</button>
        <button
          type="button" className="akt-mehr" data-anker="akte.kontrolle-vorbereiten"
          onClick={() => oeffne(PHASEC_SCHIRME.KONTROLLE)}
          title={tt("Baustellenkontrolle für diese Akte vorbereiten")}
        >{tt("Kontrolle vorbereiten")}</button>
      </div>

      {/* La liste des checklisten est une LECTURE de plus, pas un doublon de
          l'écran : elle dit combien de versions existent, et laquelle est
          figée. Elle vit sous les gestes, là où on la cherche après avoir
          cliqué. */}
      {checklisten && checklisten.length > 0 && (
        <div className="akt-klein akt-quelle">
          {tt("Checklisten in dieser Akte")}: {checklisten.length}
          {checklisten.some((d) => d.zustand === Z_UNTERSCHRIEBEN)
            ? ` · ${tt("eine unterschriebene Fassung ist eingefroren")}`
            : ""}
        </div>
      )}

      {/* Le drapeau du dossier inconnu, en toutes lettres — jamais un vide. */}
      {abgleich && abgleich.stand === ABGLEICH.OHNE_AKTE && (
        <div className="akt-hinweis akt-warn">{tt(AKTE_UNBEKANNT)}</div>
      )}
      {/* UNE LECTURE REFUSÉE SE DIT. Sans cette ligne, l'écran montrerait
          « noch kein Dokument » pour une lecture qui a ÉCHOUÉ — le n°450,
          mot pour mot : un inconnu rendu comme un fait. */}
      {dokQ.isError && (
        <div className="akt-fehler" role="alert">{tt("Die Dokumente konnten nicht gelesen werden.")}</div>
      )}
    </section>
  );
}
