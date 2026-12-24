// ============================================================
//  S6 · 01.10.2026 — LA CARTE « ERFAHRUNG », DANS LES ÉCRANS DE PRÉPARATION.
//  (Concept concret v1, §4 ; « entreprise vivante » v1, §11 ; Wortlaut 268
//   et Wortlaut 274.)
//
//  AUCUN ÉCRAN NEUF. Cette carte se pose dans trois écrans qui existent :
//  la LNW-Vorbereitung, l'Unterkunft-Entscheidung, les propositions du
//  matériel. Elle n'en retire rien.
//
//  ELLE NE CALCULE RIEN. `erfahrungFuer` (lib/erfahrung/lesen.js) lui remet
//  les leçons rangées en trois paniers, la statistique avec son périmètre et
//  les expériences citables. La carte rend ; elle ne rejuge pas.
//
//  CE QU'ELLE MONTRE, ET DANS QUEL ORDRE (§4, §11) :
//   · la statistique (LN seulement) : la phrase, puis son PÉRIMÈTRE — période,
//     Baustellen, nombre de dossiers —, la définition de « vergleichbar » et
//     les limites. Sous trois cas : le compte, et la phrase qui refuse de
//     conclure ;
//   · les leçons qui valent ici, chacune avec son action et sa source à
//     ouvrir (« Chaque suggestion ouvre son expérience source ») ;
//   · celles dont la portée n'est pas vérifiable ici, avec le champ qui
//     manque — ni valables, ni cachées ;
//   · les leçons closes, rangées à part, qu'on rouvre avec un motif ;
//   · le geste « Lehre festhalten » pour qui en a le droit.
//
//  UN GESTE SANS PORTE N'EST PAS RENDU (S38). L'action d'une leçon n'a un
//  bouton que si l'hôte sait l'ouvrir ; « Schließen », « Wieder öffnen » et
//  « Lehre festhalten » n'existent que si l'hôte passe leur porte ET que le
//  profil a le droit d'écrire le domaine `erfahrung`.
//
//  AUCUN NOMBRE DANS UNE PHRASE. Les phrases restent nues et traduisibles,
//  les comptes vivent dans leur pastille, à côté. Le texte d'une leçon, lui,
//  est la parole d'un humain : il ne passe pas par tt().
//
//  CLASSES EXISTANTES SEULEMENT : celles du Kompass (`kp-*`) et de la Mappe
//  (`sm-*`), déjà déclarées dans src/styles.js, sombre compris.
//
//  DEUX COMPOSANTS, UN FICHIER, ET C'EST VOULU. `ErfahrungKarte` (nommé) est
//  la carte PURE : le banc de rendu la peint sans réseau. `ErfahrungAbschnitt`
//  (par défaut) la BRANCHE à ses sources et à sa porte. Ils vivent ensemble
//  parce que le registre des écrans exige deux choses du MÊME fichier : que
//  ses ancres y soient écrites en toutes lettres, et que l'hôte monte le
//  composant qui porte son nom (`<ErfahrungAbschnitt`). Deux fichiers auraient
//  forcé l'un des deux contrôles à regarder ailleurs que là où l'écran vit.
// ============================================================
import { imLeerlauf } from "../../../lib/imLeerlauf.js"; import { klartextBreit } from "../../../lib/klartextBreit.js"; import { fehlerKlartext } from "../../../lib/fehlerKlartext.js"; import { useEffect, useId, useMemo, useRef, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import "./erfahrungWahl.css";   // M9 (29.11) : « Gilt für » et « Quelle », une option par ligne aussi au téléphone
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { telHref } from "../../../lib/kontakt.js"; import { berlinTag } from "../../../lib/dates.js";   // mod-erfahrung 2 : der Tag der Firma (Berlin), nicht der UTC-Tag
import { verlaufAkteur } from "../../../lib/verlauf.js"; import { darfLehre, nurEigeneLehren } from "../../../lib/erfahrung/lehrenEigen1224.js";
import { darfSchreiben as darfBereich, schreibRechteAktuell, istProfil } from "../../../lib/roles.js";
import { aktionLabel } from "../../verlauf/aktionen.js";
import {
  LEHRE_AKTIONEN, GELTUNG_FELDER, GELTUNG_TEXT,
} from "../../../lib/erfahrung/lehren.js";
import {
  GRENZE_TEXT, KEINE_AUSSAGE_TEXT, VERGLEICH,
} from "../../../lib/erfahrung/statistik.js";
import { quelleAufloesen, erfahrungFuer, archivNichtGeladen } from "../../../lib/erfahrung/lesen.js";
import { lehrenRepository, LEHREN_BEREICH } from "../../../lib/erfahrung/repository.js";
import { quelleSchluessel, quelleAusAuswahl, festhaltenAntwort } from "../festhalten.js"; import { useErfahrungsQuellenAufKlickStand } from "../hooks.js";   // r363.8 TEMPO-ARCH : `archiv="auf-klick"` (Unterkunft) liest das Archiv erst auf Klick ; sonst wie useErfahrungsQuellen

const datum = (iso) => {
  const roh = String(iso || ""), s = /^\d{4}-\d{2}-\d{2}$/.test(roh) ? roh : (roh ? berlinTag(roh) : "");   // ein Zeitstempel (Lehre, Verlauf, Schluss) gehört zu SEINEM Berliner Tag ; ein reiner Tag (Zeitraum) bleibt, wie er ist
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : "";
};

/** La phrase qui remplace une conclusion refusée, par motif. */
const KEINE_AUSSAGE = {
  zu_wenig_faelle: KEINE_AUSSAGE_TEXT,
  kunde_unbekannt: "Kunde unbekannt — kein Vergleich.",
  modell_unbekannt: "Für diesen Kunden ist kein Muster geregelt — kein Vergleich.",
  rueckgaben_nicht_gelesen: "Rückgaben nicht gelesen — keine Aussage.",
  kein_kategorisiertes_motiv: "Keine Rückgabe mit kategorisiertem Motiv — keine Aussage.",
};

function Statistik({ s }) {
  if (!s) {
    return (
      <div className="sm-stumm" data-anker="erfahrung.statistik">
        <span className="sm-stumm-t">{tt("Vergleichbare Dossiers")}</span>
        <em className="sm-stumm-w">{tt("Leistungsnachweise nicht gelesen.")}</em>
      </div>
    );
  }
  return (
    <div className="kp-a kp-info" data-anker="erfahrung.statistik">
      {s.aussage
        ? <p className="kp-a-kopf" data-anker="erfahrung.statistik-aussage">
          <span className="kp-a-text">{tt("Vergleichbare Dossiers")}</span>
          <span className="sm-chip">{s.aussage.faelle}</span>
          <span className="kp-a-text">{tt("davon mit Rückgabe wegen")}</span>
          <span className="kp-a-text">„{tt(s.aussage.motivLabel)}“</span>
          <span className="sm-chip">{s.aussage.motivFaelle}</span>
        </p>
        : <p className="kp-a-kopf" data-anker="erfahrung.statistik-keine-aussage">
          <span className="kp-a-text">{tt(KEINE_AUSSAGE[s.grund] || KEINE_AUSSAGE_TEXT)}</span>
          <span className="sm-chip">{s.faelle}</span>
        </p>}
      <dl className="kp-a-felder" data-anker="erfahrung.statistik-umfang">
        <dt>{tt("Dossiers")}</dt>
        <dd>{s.faelle} / {s.fenster}</dd>
        <dt>{tt("Zeitraum")}</dt>
        <dd>{s.zeitraum ? `${datum(s.zeitraum.von)} – ${datum(s.zeitraum.bis)}` : <span className="kp-fehlt">{tt("unbekannt")}</span>}</dd>
        <dt>{tt("Baustellen")}</dt>
        <dd>{s.baustellen.length ? s.baustellen.join(" · ") : <span className="kp-fehlt">{tt("keine")}</span>}</dd>
      </dl>
      <div className="kp-a-namen" data-anker="erfahrung.statistik-definition">
        <span>{tt("Vergleichbar heißt")}: </span>
        {s.definition.kriterien.map((k) => (
          <span key={k.schluessel}>
            {tt(VERGLEICH[k.schluessel].text)}
            {k.wert ? ` (${k.wert})` : ""}
            {k.angewandt ? "" : <> — <span className="kp-fehlt">{tt("nicht angewandt")}</span></>}
            {" · "}
          </span>
        ))}
      </div>
      {s.grenzen.length
        ? <ul className="sm-liste" data-anker="erfahrung.statistik-grenzen">
          {s.grenzen.map((g) => (
            <li key={g.code} className="sm-sub">
              {tt(GRENZE_TEXT[g.code] || g.code)}
              {g.anzahl != null ? <span className="sm-chip">{g.anzahl}</span> : null}
            </li>))}
        </ul>
        : null}
    </div>
  );
}

function QuellenListe({ lehre, verlauf, archiv = null }) {
  const liste = quelleAufloesen(lehre, verlauf, { archiv });
  return (
    <ul className="sm-liste" data-anker="erfahrung.lehre-quelle-liste">
      {liste.map((q, i) => (
        <li key={(q.verlaufId || q.dokumentId || "q") + i} className="sm-sub">
          {q.dokumentId
            ? <span>{tt("Dokument")} {q.dokumentId}{q.version ? ` · v${q.version}` : ""}</span>
            : q.archiv === "nicht_geladen"
              ? <span className="kp-fehlt">{tt("Älterer Eintrag — Archiv nicht geladen")}</span>
              : q.fehlt === null
              ? <span className="kp-fehlt">{tt("Verlauf nicht gelesen")}</span>
              : q.fehlt
                ? <span className="kp-fehlt">{tt("Nicht mehr im Verlauf")}</span>
                : <span>{datum(q.am)} · {aktionLabel(q.aktion, tt)}{q.text ? ` — ${q.text}` : ""}</span>}
        </li>))}
    </ul>
  );
}

function Kontakte({ kontakte }) {
  if (kontakte == null) return null;
  return (
    <ul className="sm-liste" data-anker="erfahrung.kontakte">
      {kontakte.length
        ? kontakte.map((k, i) => (
          <li key={(k.name || "") + i}>
            <span className="kp-a-text">{k.name || tt("ohne Namen")}</span>
            {k.tel ? <a className="sm-tel" href={telHref(k.tel)}>{k.tel}</a>
              : <span className="kp-fehlt">{tt("keine Nummer")}</span>}
          </li>))
        : <li className="sm-leer">{tt("Kein Kontakt im Zusatz der Schicht hinterlegt.")}</li>}
    </ul>
  );
}

function Lehre({ l, verlauf, archiv = null, kontakte, aktionen, onSchliessen }) {
  const [quelleAuf, setQuelleAuf] = useState(false);
  const [kontaktAuf, setKontaktAuf] = useState(false);
  const def = l.aktion ? LEHRE_AKTIONEN[l.aktion] : null;
  // L'action n'a un bouton que si l'hôte sait l'ouvrir (S38).
  const aktionMoeglich = !!def && (def.art === "kontakt"
    ? Array.isArray(kontakte) : typeof (aktionen && aktionen[l.aktion]) === "function");
  const geltung = GELTUNG_FELDER.filter((f) => l.geltung[f]);
  const quellen = l.quelle.verlaufIds.length + l.quelle.dokumente.length;
  return (
    <li className="kp-a kp-orange" data-anker="erfahrung.lehre" data-lehre={l.id}>
      <div className="kp-a-kopf">
        <span className="kp-ic" aria-hidden="true">✎</span>
        <b className="kp-a-text">{l.text}</b>
      </div>
      <div className="kp-a-namen">
        {[l.autor, datum(l.am)].filter(Boolean).join(" · ")}
      </div>
      <dl className="kp-a-felder">
        <dt>{tt("Gilt für")}</dt>
        <dd>{geltung.map((f) => `${tt(GELTUNG_TEXT[f])}: ${l.geltung[f]}`).join(" · ")}</dd>
        <dt>{tt("Vorgeschlagene Aktion")}</dt>
        <dd>{def ? tt(def.label) : <span className="kp-fehlt">{tt("keine")}</span>}</dd>
        <dt>{tt("Quelle")}</dt>
        <dd><span className="sm-chip">{quellen}</span></dd>
      </dl>
      {kontaktAuf ? <Kontakte kontakte={kontakte} /> : null}
      {quelleAuf ? <QuellenListe lehre={l} verlauf={verlauf} archiv={archiv} /> : null}
      <div className="aktionen-unten kp-akt">
        {aktionMoeglich
          ? <button type="button" className="btn-prim" data-anker="erfahrung.lehre-aktion" data-lehre={l.id} aria-expanded={def.art === "kontakt" ? kontaktAuf : undefined}
            onClick={() => (def.art === "kontakt" ? setKontaktAuf((x) => !x) : aktionen[l.aktion](l))}>
            {tt(def.label)}</button>
          : null}
        <button type="button" className="btn-ghost" data-anker="erfahrung.lehre-quelle" data-lehre={l.id}
          aria-expanded={quelleAuf} onClick={() => setQuelleAuf((x) => !x)}>
          {tt("Quelle öffnen")}</button>
        {typeof onSchliessen === "function"
          ? <button type="button" className="btn-ghost" data-anker="erfahrung.lehre-schliessen" data-lehre={l.id}
            onClick={() => onSchliessen(l)}>{tt("Mit Grund schließen")}</button>
          : null}
      </div>
    </li>
  );
}

function Festhalten({ erfahrung, onSchreiben, eingebettet = false, vorText = "" }) {
  const kontext = erfahrung.kontext || {};
  const dims = GELTUNG_FELDER.filter((f) => String(kontext[f] || "").trim());
  const kandidaten = Array.isArray(erfahrung.quellenKandidaten) ? erfahrung.quellenKandidaten : [];
  const aktionenHier = Object.entries(LEHRE_AKTIONEN).filter(([, a]) => a.bereich === erfahrung.bereich);
  const [text, setText] = useState(vorText);   // A1 SMART 24.12 : le texte d'une phrase « Merke dir … », à relire avant d'écrire
  const [geltung, setGeltung] = useState(() => Object.fromEntries(dims.map((f) => [f, true])));
  const [aktion, setAktion] = useState(aktionenHier.length ? aktionenHier[0][0] : "");
  const [abgewaehlt, setAbgewaehlt] = useState({});   // mod-erfahrung 5 : was der Mensch AUSGESCHLOSSEN hat, nach Identität der Quelle (nicht nach Rang — die Liste wird neu gelesen und verschiebt sich)
  const [refus, setRefus] = useState("");
  const [laeuft, setLaeuft] = useState(false), uid = useId();   // mod-erfahrung 3 : mehrere Karten auf EINEM Schirm (ein Fall je Person) — jede mit eigenen ids
  const imFlug = useRef(false);   // audit modA 08.12 : la garde est SYNCHRONE — deux taps dans le même tour lisaient `laeuft` faux tous les deux ; le second recevait « Diese Lehre gibt es schon » juste après « Lehre festgehalten »
  const speichern = async () => {
    if (imFlug.current) return;
    imFlug.current = true;
    setLaeuft(true);
    try {
      const quelle = quelleAusAuswahl(kandidaten, abgewaehlt);
      const r = await onSchreiben({
        text, bereich: erfahrung.bereich,
        geltung: Object.fromEntries(dims.filter((f) => geltung[f]).map((f) => [f, kontext[f]])),
        aktion: aktion || null,
        // mod-erfahrung 5 : die Quelle kommt aus `festhalten.js` (rein, mit Bank) —
        // jede Erfahrung der Liste, außer den ausgeschlossenen ; eine neu
        // gelesene Zeile ist dabei, bis jemand sie abwählt.
        quelle,
      });
      if (r && r.refus) { setRefus(r.refus.text || ""); return; }
      setRefus(""); setText("");
    } catch (e) { setRefus(klartextBreit(fehlerKlartext(e) || "Aktion fehlgeschlagen")); }
    finally { imFlug.current = false; setLaeuft(false); }
  };
  // r3638 · K1-BAU-MATUX : `eingebettet` — dasselbe Formular, ohne eigenes Aufklappen
  // (die kompakte Zeile der Karte klappt es schon auf).
  const Huelle = eingebettet ? "div" : "details";
  return (
    <Huelle className={eingebettet ? "kp-vertagt-box erf-k-form" : "kp-vertagt-box"} data-anker="erfahrung.festhalten" {...(!eingebettet && vorText ? { open: true } : {})}>
      {eingebettet ? null : <summary>{tt("Lehre festhalten")}</summary>}
      <label className="lbl" htmlFor={"erf-text-" + erfahrung.bereich + uid}>{tt("Was soll beim nächsten Mal anders laufen?")}</label>
      <textarea id={"erf-text-" + erfahrung.bereich + uid} className="inp" rows={3} value={text}
        data-anker="erfahrung.festhalten-text" onChange={(e) => setText(e.target.value)} />
      <span className="lbl">{tt("Gilt für")}</span>
      {dims.length
        ? dims.map((f) => (
          <label key={f} className="kp-a-kopf erf-wahl">{/* M9 (29.11) : une option par ligne, le texte à côté de sa case (hier : au téléphone, inline-flex de la maison, côte à côte) */}
            <input type="checkbox" checked={!!geltung[f]} data-anker="erfahrung.festhalten-geltung"
              onChange={(e) => setGeltung((g) => ({ ...g, [f]: e.target.checked }))} />
            <span>{tt(GELTUNG_TEXT[f])}: {kontext[f]}</span>
          </label>))
        : <p className="sm-leer">{tt("Diese Situation nennt weder Kunde noch Material noch Unterkunft — eine Lehre braucht einen Geltungsbereich.")}</p>}
      {aktionenHier.length ? <><label className="lbl" htmlFor={"erf-aktion-" + erfahrung.bereich + uid}>{tt("Vorgeschlagene Aktion")}</label>
      <JosanWahl id={"erf-aktion-" + erfahrung.bereich + uid} className="inp" value={aktion}
        data-anker="erfahrung.festhalten-aktion" onChange={(e) => setAktion(e.target.value)}>
        <option value="">{tt("keine")}</option>
        {aktionenHier.map(([code, a]) => <option key={code} value={code}>{tt(a.label)}</option>)}
      </JosanWahl></> : null}
      <span className="lbl">{tt("Quelle")}</span>
      {kandidaten.length
        ? kandidaten.map((q, i) => (
          <label key={quelleSchluessel(q, i) + "#" + i} className="kp-a-kopf erf-wahl">{/* M9 (29.11) : idem, une source par ligne (hier : côte à côte au téléphone) */}
            <input type="checkbox" checked={!abgewaehlt[quelleSchluessel(q, i)]} data-anker="erfahrung.festhalten-quelle" data-quelle={quelleSchluessel(q, i)}
              onChange={(e) => setAbgewaehlt((g) => ({ ...g, [quelleSchluessel(q, i)]: !e.target.checked }))} />
            <span className="sm-sub">
              {datum(q.am)} · {q.motivLabel ? tt(q.motivLabel) : aktionLabel(q.aktion, tt)}
              {q.baustelle ? ` · ${q.baustelle}` : ""}{q.text ? ` — ${q.text}` : ""}
            </span>
          </label>))
        : <p className="sm-leer">{tt("Keine Erfahrung aus dem Verlauf zu dieser Situation — ohne Quelle wird keine Lehre festgehalten.")}{archivNichtGeladen(erfahrung) ? ` (${tt("nur die letzten Wochen — Archiv nicht geladen")})` : ""}</p>}
      {refus ? <p className="sm-warn" role="alert" data-anker="erfahrung.refus">{tt(refus)}</p> : null}
      <div className="aktionen-unten kp-akt">
        <button type="button" className="btn-prim" disabled={laeuft || !dims.length || !kandidaten.length /* FAUTE-A2-partiels-31 (13.11) : le formulaire dit lui-même qu'il manque le Geltungsbereich ou la Quelle — le bouton ne promet plus ce que la porte refuse (S38) */} title={!dims.length ? tt("Eine Lehre braucht einen Geltungsbereich.") : !kandidaten.length ? tt("Ohne Quelle wird keine Lehre festgehalten.") : undefined} data-anker="erfahrung.festhalten-speichern"
          onClick={speichern}>{tt("Lehre festhalten")}</button>
      </div>
    </Huelle>
  );
}

/** Der Körper der Karte (Statistik, Archiv, Lehren, unklar, geschlossen,
 *  Festhalten) — einmal geschrieben, von der vollen und der kompakten Karte
 *  gelesen (r3638 K1-BAU-MATUX). */
function ErfahrungInhalt({ erfahrung, lehren, treffen, kontakte, aktionen, schliessen, darfSchreiben, darfLehre = null, onSchreiben, onWiederoeffnen, onArchivLaden, archivLaedt = false, archivFehler = false, vorText = "" }) {
  return (<>

      {erfahrung.bereich === "ln" ? <Statistik s={erfahrung.statistik} /> : null}

      {/* r363.8 TEMPO-ARCH : ohne Archiv gelesen — gesagt, und der Klick holt es (nichts still weggelassen). */}
      {archivNichtGeladen(erfahrung)
        ? <div className="sm-stumm" data-archiv="nicht-geladen">
          <span className="sm-stumm-t">{tt("Ältere Einträge (Archiv)")}</span>
          <em className="sm-stumm-w" aria-live="polite">{archivLaedt ? tt("Archiv wird geladen …") : archivFehler ? tt("Archiv nicht geladen — keine Verbindung? Berücksichtigt sind nur die letzten Wochen.") : tt("Nicht geladen — berücksichtigt sind nur die letzten Wochen.")}</em>
          {typeof onArchivLaden === "function"
            ? <button type="button" className="btn-ghost" data-archiv-laden="1" disabled={archivLaedt} aria-busy={archivLaedt} onClick={onArchivLaden}>
              {tt(archivFehler && !archivLaedt ? "Erneut versuchen" : "Archiv laden")}</button>
            : null}
        </div>
        : null}

      {lehren == null
        ? <div className="sm-stumm" data-anker="erfahrung.lehren">
          <span className="sm-stumm-t">{tt("Lehren")}</span>
          <em className="sm-stumm-w">{tt("Nicht gelesen — das ist nicht „keine Lehre“.")}</em>
        </div>
        : treffen.length
          ? <ul className="kp-liste" data-anker="erfahrung.lehren">
            {treffen.map(({ lehre }) => (
              <Lehre key={lehre.id} l={lehre} verlauf={erfahrung.verlauf} archiv={erfahrung.archiv || null} kontakte={kontakte}
                aktionen={aktionen} onSchliessen={!darfLehre || darfLehre(lehre) ? schliessen : null} />))}
          </ul>
          : <p className="sm-leer" data-anker="erfahrung.leer">{tt("Für diese Vorbereitung gibt es keine Lehre.")}</p>}

      {lehren && lehren.unklar.length
        ? <div className="sm-stumm" data-anker="erfahrung.unklar">
          <span className="sm-stumm-t">{tt("Geltung hier nicht prüfbar")}</span>
          {lehren.unklar.map(({ lehre, fehlt }) => (
            <span key={lehre.id} className="sm-stumm-punkt" data-lehre={lehre.id}>
              {lehre.text} — {tt("unbekannt")}: {fehlt.map((f) => tt(GELTUNG_TEXT[f])).join(", ")}
            </span>))}
        </div>
        : null}

      {lehren && lehren.geschlossen.length
        ? <details className="kp-vertagt-box" data-anker="erfahrung.geschlossen">
          <summary>
            <span>{tt("Geschlossene Lehren")}</span>
            <span className="sm-chip">{lehren.geschlossen.length}</span>
          </summary>
          <ul className="kp-liste">
            {lehren.geschlossen.map(({ lehre }) => (
              <li key={lehre.id} className="kp-a kp-info" data-lehre={lehre.id}>
                <span className="kp-a-text">{lehre.text}</span>
                <span className="kp-vertagt">
                  {tt("Geschlossen")} · {datum(lehre.schluss && lehre.schluss.am)}
                  {lehre.schluss && lehre.schluss.grund ? ` · ${lehre.schluss.grund}` : ""}
                </span>
                {darfSchreiben && typeof onWiederoeffnen === "function" && (!darfLehre || darfLehre(lehre))
                  ? <div className="aktionen-unten kp-akt">
                    <button type="button" className="btn-ghost" data-anker="erfahrung.lehre-wiederoeffnen"
                      data-lehre={lehre.id} onClick={() => onWiederoeffnen(lehre)}>
                      {tt("Mit Grund wieder öffnen")}</button>
                  </div>
                  : null}
              </li>))}
          </ul>
        </details>
        : null}

      {darfSchreiben && typeof onSchreiben === "function"
        ? <Festhalten key={erfahrung.bereich + JSON.stringify(erfahrung.kontext || null)}
          erfahrung={erfahrung} onSchreiben={onSchreiben} vorText={vorText} />
        : null}
  </>);
}

export function ErfahrungKarte({
  erfahrung = null, titel = "Erfahrung", kontakte = null, aktionen = null,
  darfSchreiben = false, darfLehre = null, onSchreiben = null, onSchliessen = null, onWiederoeffnen = null,
  onArchivLaden = null, kompakt = false, archivLaedt = false, archivFehler = false, vorText = "",   // mod-erfahrung 4 · rev-erfahrung D2 : `archivFehler` = die Lesung kam ohne Archiv zurück : der Klick « Archiv laden » ist unterwegs
}) {
  // r3638 · K1-BAU-MATUX (Inhaber 01.11.) — `kompakt` (Karte des Radars) :
  // leer = EINE dezente Zeile, eingeklappt (« + Lehre festhalten ») ; mit
  // Inhalt = aufklappbar. Gleiche Funktion, gleiche Türen ; ohne `kompakt`
  // (LN, Unterkunft) bleibt die Karte, wie sie ist.
  if (kompakt && (!erfahrung || erfahrung.gelesen !== true)) {
    return (
      <section className="kp erf-kompakt" data-anker="erfahrung.karte">
        <div className="erf-k-zeile" data-anker="erfahrung.ungelesen">
          <span className="erf-k-titel">{tt(titel)}</span>
          <span className="erf-k-leise">{tt("Nicht gelesen — das ist nicht „keine Lehre“.")}</span>
        </div>
      </section>
    );
  }
  if (!erfahrung || erfahrung.gelesen !== true) {
    return (
      <section className="kp" data-anker="erfahrung.karte">
        <h3 className="kp-h"><span>{tt(titel)}</span></h3>
        <div className="sm-stumm" data-anker="erfahrung.ungelesen">
          <span className="sm-stumm-t">{tt("Erfahrungsgedächtnis")}</span>
          <em className="sm-stumm-w">{tt("Nicht gelesen — das ist nicht „keine Lehre“.")}</em>
        </div>
      </section>
    );
  }
  const lehren = erfahrung.lehren;
  const treffen = lehren ? lehren.treffen : [];
  const schliessen = darfSchreiben && typeof onSchliessen === "function" ? onSchliessen : null;
  const darfFesthalten = darfSchreiben && typeof onSchreiben === "function";
  if (kompakt && lehren && !treffen.length && !lehren.unklar.length && !lehren.geschlossen.length && !archivNichtGeladen(erfahrung) && erfahrung.bereich !== "ln") {
    const zeile = (<>
      <span className="erf-k-titel">{tt(titel)}</span>
      <span className="erf-k-leise" title={tt("Für diese Vorbereitung gibt es keine Lehre.")}>{tt("keine Lehre")}</span>
      {darfFesthalten ? <span className="erf-k-plus">{tt("+ Lehre festhalten")}</span> : null}
    </>);
    return (
      <section className="kp erf-kompakt" data-anker="erfahrung.karte">
        {darfFesthalten
          ? <details className="erf-k-auf" data-anker="erfahrung.kompakt">
            <summary className="erf-k-zeile">{zeile}</summary>
            <Festhalten key={erfahrung.bereich + JSON.stringify(erfahrung.kontext || null)} eingebettet
              erfahrung={erfahrung} onSchreiben={onSchreiben} />
          </details>
          : <div className="erf-k-zeile">{zeile}</div>}
      </section>
    );
  }
  if (kompakt) {
    return (
      <section className="kp erf-kompakt" data-anker="erfahrung.karte">
        <details className="erf-k-auf" data-anker="erfahrung.kompakt">
          <summary className="erf-k-zeile">
            <span className="erf-k-titel">{tt(titel)}</span>
            {treffen.length ? <span className="sm-chip">{treffen.length}</span> : null}
            <span className="erf-k-leise">{tt("Lehren ansehen")}</span>
          </summary>
          <ErfahrungInhalt erfahrung={erfahrung} lehren={lehren} treffen={treffen} kontakte={kontakte} aktionen={aktionen}
            schliessen={schliessen} darfSchreiben={darfSchreiben} darfLehre={darfLehre} onSchreiben={onSchreiben} onWiederoeffnen={onWiederoeffnen} onArchivLaden={onArchivLaden} archivLaedt={archivLaedt} archivFehler={archivFehler} />
        </details>
      </section>
    );
  }
  return (
    <section className="kp" data-anker="erfahrung.karte">
      <h3 className="kp-h">
        <span>{tt(titel)}</span>
        {treffen.length ? <span className="sm-chip">{treffen.length}</span> : null}
      </h3>
      <ErfahrungInhalt erfahrung={erfahrung} lehren={lehren} treffen={treffen} kontakte={kontakte} aktionen={aktionen}
        schliessen={schliessen} darfSchreiben={darfSchreiben} darfLehre={darfLehre} onSchreiben={onSchreiben} onWiederoeffnen={onWiederoeffnen} onArchivLaden={onArchivLaden} archivLaedt={archivLaedt} archivFehler={archivFehler} vorText={vorText} />
    </section>
  );
}

// ============================================================
//  LA CARTE, BRANCHÉE — ce que chacun des trois hôtes monte en une ligne :
//
//    <ErfahrungAbschnitt bereich="ln" kontext={…} weeks={…} stammdaten={…} />
//
//  CE QU'ELLE LIT : `useErfahrungsQuellen` (une lecture par écran), puis
//  `erfahrungFuer` pour CETTE situation — pur.
//  CE QU'ELLE ÉCRIT : rien elle-même. « Lehre festhalten », « Schließen » et
//  « Wieder öffnen » passent par `lehrenRepository`, sous la garde du domaine
//  `erfahrung` ; la clôture et la réouverture demandent leur motif par la
//  boîte de la maison (`frage`), jamais par une fenêtre système.
//
//  LE DROIT D'ÉCRIRE se lit dans la matrice pour MONTRER les gestes ; c'est la
//  porte qui le JUGE. Hors session (pas de profil), aucun geste n'est montré :
//  un bouton que la porte refuserait au premier clic ne se pose pas.
// ============================================================
export default function ErfahrungAbschnitt({
  bereich, kontext = null, weeks = null, stammdaten = null,
  kontakte = null, aktionen = null, titel = "Erfahrung", toast = null, archiv = "sofort", kompakt = false, vorText = "",
}) {
  const [archivGeklickt, setArchivGeklickt] = useState(false);
  // N6 24.12 : das Archiv holt sich die Karte selbst, sobald der Schirm steht (ein gezielter Aufruf für alle Karten) ; scheitert er, noch einmal. Der Knopf bleibt für danach.
  useEffect(() => (archiv === "auf-klick" ? imLeerlauf(() => setArchivGeklickt(true)) : undefined), [archiv]);
  const { daten: quellen, laedt: archivLaedt, fehlgeschlagen: archivFehler, nochmal } = useErfahrungsQuellenAufKlickStand({ mitLn: bereich === "ln", mitPlan: bereich === "plan", archivAn: archiv !== "auf-klick" || archivGeklickt });   // rev-erfahrung D2
  const zweiter = useRef(false), fehlt = archivGeklickt && archivFehler;
  useEffect(() => { if (!fehlt || zweiter.current) return undefined; zweiter.current = true; const t = setTimeout(nochmal, 700); return () => clearTimeout(t); }, [fehlt]);   // eslint-disable-line react-hooks/exhaustive-deps
  const erfahrung = useMemo(
    () => erfahrungFuer({ quellen, bereich, kontext, weeks, stammdaten }),
    [quellen, bereich, kontext, weeks, stammdaten]);

  const a = verlaufAkteur();
  const drole = a && a.drole ? String(a.drole) : "";
  const darf = !!drole && istProfil(drole) && (darfBereich(LEHREN_BEREICH, drole, schreibRechteAktuell()) || nurEigeneLehren(drole)), nurMeine = nurEigeneLehren(drole);

  const melde = (r, ok) => {
    if (r && r.refus) { if (toast) toast(tt(r.refus.text), "err"); return r; }
    if (toast && ok) toast(tt(ok));
    return r;
  };
  const mitGrund = async (titelText, okLabel) => {
    const antwort = await frage({
      titel: tt(titelText), okLabel: tt(okLabel),
      eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true },
    });
    return antwort && antwort.ok ? String(antwort.text || "").trim() : null;
  };

  const onSchreiben = async (payload) => {
    try { const { antwort, ok } = festhaltenAntwort(await lehrenRepository.lehreSchreiben(payload)); return melde(antwort, ok); }   // mod-erfahrung 6 : « festgehalten » nur, wenn geschrieben wurde
    catch (e) { return { refus: { text: (e && e.message) || "Aktion fehlgeschlagen" } }; }
  };
  const onSchliessen = async (lehre) => {
    const grund = await mitGrund("Lehre schließen — sie erscheint nicht mehr in der Vorbereitung", "Schließen");
    if (grund == null) return null;
    try { return melde(await lehrenRepository.lehreSchliessen({ id: lehre.id, grund }), "Lehre geschlossen"); }
    catch (e) { if (toast) toast(tt((e && e.message) || "Aktion fehlgeschlagen"), "err"); return null; }
  };
  const onWiederoeffnen = async (lehre) => {
    const grund = await mitGrund("Lehre wieder öffnen — sie erscheint wieder in der Vorbereitung", "Wieder öffnen");
    if (grund == null) return null;
    try { return melde(await lehrenRepository.lehreWiederoeffnen({ id: lehre.id, grund }), "Lehre wieder geöffnet"); }
    catch (e) { if (toast) toast(tt((e && e.message) || "Aktion fehlgeschlagen"), "err"); return null; }
  };

  return (
    <ErfahrungKarte erfahrung={erfahrung} titel={titel} kontakte={kontakte} aktionen={aktionen}
      darfSchreiben={darf} darfLehre={nurMeine ? (l) => darfLehre(l, drole) : null} onSchreiben={onSchreiben} onSchliessen={onSchliessen}
      onWiederoeffnen={onWiederoeffnen} onArchivLaden={() => (archivGeklickt ? nochmal() : setArchivGeklickt(true))} kompakt={kompakt} archivLaedt={archiv === "auf-klick" && !archivGeklickt ? true : archivGeklickt && archivLaedt} archivFehler={archivFehler} vorText={vorText} />
  );
}
