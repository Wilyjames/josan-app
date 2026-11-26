// ============================================================
//  TAGESBERICHT · UebergabeNotiz — D4 (clé `tagesbericht:uebergabe`, migration 20261125320000), écran minimal.
//
//  Monté par MeinTagesbericht SEULEMENT sous la clé (tagesberichtUebergabeAn : module ET vertretung ET uebergabe),
//  hors lecture d'un autre (nurLesen), pour soi. Clé AUS : rien n'est monté, l'écran d'hier aux mêmes octets.
//  D3 (« Meine Vertretung », bloc « Funktion zu vertreten ») le montera à sa place à l'intégration : le composant ne
//  dépend d'aucun composant de D3 et lit sa propre RPC.
//
//  · « Für dich » (remplaçant) : la note de chaque fonction qu'on PORTE par remplacement, avec les jours portés
//    (jamais la fenêtre, jamais le nom ni l'id du/de la titulaire, jamais un statut : le serveur ne les donne pas).
//  · « Meine Übergaben » (titulaire) : pour sa fenêtre d'absence (JosanWahl s'il y en a plusieurs), une note par
//    fonction tenue : saisie (≤ 500 caractères, texte brut, compteur), « Speichern », « Ändern », « Archivieren ».
//    Rappel fixe : « Bitte keinen Grund der Abwesenheit angeben. »
//  · « Übergaben (Leitung) » : la leitung lit toutes les notes actives (lecture seule ici).
//  Un bouton refusé par une règle dit pourquoi (title seulement quand il est refusé, motif S38 / FIX7).
//  Le texte de la note est rendu en TEXTE (React), jamais en HTML.
// ============================================================
import { useId, useState } from "react";
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import {
  useUebergabe, uebergabePruefen, uebergabeText, zeichen, tageText, fensterText,
  UEBERGABE_MAX, UEBERGABE_HINWEIS, KONFLIKT_CODES, UEBERGABE_KONFLIKT,
} from "../uebergabe.js";
import { tagesberichtDesignAn } from "../schalter.js";
import { nameVon } from "../erinnerung.js";
// Design TB.2 n° 13 (M9, clé tagesbericht:design) : le conflit de version en deux colonnes, comme le jour.
import { EingabeRest } from "./ThemaKarte.jsx";

const liste = (x) => (Array.isArray(x) ? x : []);
const text = (x) => (typeof x === "string" ? x : "");

/** Une fonction de SA fenêtre : la note (lecture ou saisie). */
function EigeneNotiz({ fenster, funktion, schreiben, laeuft }) {
  const basis = useId();
  const notiz = funktion && funktion.notiz && typeof funktion.notiz === "object" ? funktion.notiz : null;
  const [entwurf, setEntwurf] = useState(null);   // null = lecture ; texte = en saisie
  const [meldung, setMeldung] = useState("");
  // n° 13 : après un PT409 avec une saisie locale, « Auf dem Server » | « Deine Eingabe (dieses Gerät) » (la relecture
  //  part d'elle-même, useUebergabe) ; la personne choisit, rien ne s'applique seul. AUS : le message d'hier.
  const [konflikt, setKonflikt] = useState(false);
  const bearbeiten = entwurf !== null || !notiz;
  const wert = entwurf !== null ? entwurf : (notiz ? text(notiz.text) : "");
  const fehler = uebergabePruefen(wert);
  const unveraendert = !!notiz && uebergabeText(wert) === text(notiz.text);
  const grund = fehler ? fehler : unveraendert ? tt("Nichts geändert") : "";
  const name = text(funktion && funktion.name) || text(funktion && funktion.funktion_id);
  const feldId = `${basis}-text`;
  const zaehlerId = `${basis}-zaehler`;
  const grundId = `${basis}-grund`;   // banc 390 : le motif du refus, visible et lié au bouton (modèle JosanAbendKarte)

  const antwort = (r) => {
    if (r && typeof r === "object" && r.fehler != null) {
      setMeldung(KONFLIKT_CODES.includes(r.code) ? UEBERGABE_KONFLIKT : String(r.fehler));
      return false;
    }
    setMeldung("");
    return true;
  };
  const speichern = async () => {
    const lokal = wert;
    const r = await schreiben(notiz ? { id: notiz.id, text: uebergabeText(wert) }
      : { fenster_id: fenster.fenster_id, funktion_id: funktion.funktion_id, text: uebergabeText(wert) }, notiz ? notiz.version : null);
    if (r && typeof r === "object" && r.fehler != null && KONFLIKT_CODES.includes(r.code) && uebergabeText(lokal)
      && tagesberichtDesignAn() === true) {
      setEntwurf(lokal); setKonflikt(true); setMeldung("");
      return;
    }
    setKonflikt(false);
    if (antwort(r)) setEntwurf(null);
  };
  const archivieren = async () => {
    if (!notiz) return;
    if (antwort(await schreiben({ id: notiz.id, archiviert: true }, notiz.version))) setEntwurf(null);
  };

  return (
    <article className="tb-uebergabe-notiz" data-funktion={text(funktion && funktion.funktion_id)}>
      <h5 className="tb-uebergabe-titel">{name}</h5>
      {meldung ? <p className="tb-fehler" role="alert">{meldung}</p> : null}
      {bearbeiten ? (
        <div className="tb-uebergabe-form">
          {konflikt ? (
            <EingabeRest ziel={"uebergabe." + text(funktion && funktion.funktion_id)} wert={wert} server={notiz ? text(notiz.text) : ""}
              onRest={(nehmen) => { setKonflikt(false); if (!nehmen) setEntwurf(null); }} />
          ) : null}
          <label className="tb-feld-label" htmlFor={feldId}>{tt("Übergabe-Notiz für {Funktion}").replace("{Funktion}", name)}</label>
          <textarea id={feldId} className="tb-feld-text" rows={4} maxLength={UEBERGABE_MAX} value={wert}
            placeholder={tt("Was ist offen? Wo liegt was? Was ist bis wann zu tun?")} aria-describedby={zaehlerId}
            data-anker="tagesbericht.uebergabe.text" onChange={(e) => setEntwurf(String((e && e.target && e.target.value) || ""))} />
          <span className="tb-uebergabe-zaehler" id={zaehlerId} aria-live="polite">{zeichen(wert)} / {UEBERGABE_MAX}</span>
          <div className="tb-uebergabe-aktion">
            <button type="button" className="tb-knopf tb-knopf-prim" data-anker="tagesbericht.uebergabe.speichern"
              disabled={laeuft || !!grund} title={!laeuft && grund ? grund : undefined}
              aria-describedby={!laeuft && grund ? grundId : undefined} onClick={speichern}>
              {tt("Speichern")}
            </button>
            {notiz ? (
              <button type="button" className="tb-knopf" data-anker="tagesbericht.uebergabe.abbrechen" disabled={laeuft}
                onClick={() => { setEntwurf(null); setMeldung(""); }}>{tt("Abbrechen")}</button>
            ) : null}
          </div>
          {!laeuft && grund ? <p id={grundId} className="tb-hinweis" data-anker="tagesbericht.uebergabe.grund">{grund}</p> : null}
        </div>
      ) : (
        <>
          <p className="tb-uebergabe-text">{text(notiz.text)}</p>
          <div className="tb-uebergabe-aktion">
            <button type="button" className="tb-knopf" data-anker="tagesbericht.uebergabe.aendern" disabled={laeuft}
              onClick={() => setEntwurf(text(notiz.text))}>{tt("Ändern")}</button>
            <button type="button" className="tb-knopf" data-anker="tagesbericht.uebergabe.archivieren" disabled={laeuft}
              onClick={archivieren}>{tt("Archivieren")}</button>
          </div>
        </>
      )}
    </article>
  );
}

/**
 * @param {{ an?: boolean }} props — an : faux = aucune requête, rien rendu (le parent juge la clé).
 */
export default function UebergabeNotiz({ an = true } = {}) {
  const basis = useId();
  const { daten, fehler, schreiben, laeuft } = useUebergabe({ an: !!an });
  const [gewaehlt, setGewaehlt] = useState("");
  if (!an) return null;
  const eigene = liste(daten && daten.eigene).filter((f) => f && typeof f === "object" && f.fenster_id);
  const fuerMich = liste(daten && daten.fuer_mich).filter((n) => n && typeof n === "object" && n.id);
  // Design TB.2 n° 7 (clé tagesbericht:design) : les notes de la leitung se lisent dans Team › Vertretung
  //  (UebergabeLeitung, « Übergabe-Notizen ») — plus ici. AUS : « Übergaben (Leitung) » d'hier.
  const leitung = daten && Array.isArray(daten.leitung) && tagesberichtDesignAn() !== true
    ? daten.leitung.filter((n) => n && typeof n === "object" && n.id) : null;
  if (!fehler && !eigene.length && !fuerMich.length && !(leitung && leitung.length)) return null;

  const fenster = eigene.find((f) => f.fenster_id === gewaehlt) || eigene[0] || null;
  const titelId = `${basis}-titel`;
  const wahlId = `${basis}-fenster`;

  return (
    <section className="tb-uebergabe" aria-labelledby={titelId} data-anker="tagesbericht.uebergabe">
      <header className="tb-uebergabe-kopf">
        <h3 id={titelId}>{tt("Übergabe")}</h3>
      </header>
      {fehler ? <p className="tb-fehler" role="alert">{text(fehler.fehler) || tt("Übergabe konnte nicht geladen werden.")}</p> : null}

      {fuerMich.length ? (
        <div className="tb-uebergabe-gruppe" data-teil="fuer-mich">
          <h4 className="tb-uebergabe-gruppe-titel">{tt("Für dich — Funktion zu vertreten")}</h4>
          {fuerMich.map((n) => (
            <article key={n.id} className="tb-uebergabe-notiz" data-funktion={text(n.funktion_id)}>
              <h5 className="tb-uebergabe-titel">{text(n.funktion) || text(n.funktion_id)}</h5>
              <p className="tb-uebergabe-meta">{tt("Zu vertreten am {Tage}").replace("{Tage}", tageText(n.tage))}</p>
              <p className="tb-uebergabe-text">{text(n.text)}</p>
            </article>
          ))}
        </div>
      ) : null}

      {fenster ? (
        <div className="tb-uebergabe-gruppe" data-teil="eigene">
          <h4 className="tb-uebergabe-gruppe-titel">{tt("Meine Übergaben")}</h4>
          {eigene.length > 1 ? (
            <div className="tb-uebergabe-form">
              <label className="tb-feld-label" htmlFor={wahlId}>{tt("Abwesenheit wählen")}</label>
              <JosanWahl id={wahlId} value={fenster.fenster_id} data-anker="tagesbericht.uebergabe.fenster"
                onChange={(e) => setGewaehlt(String((e && e.target && e.target.value) || ""))}>
                {eigene.map((f) => <option key={f.fenster_id} value={f.fenster_id}>{fensterText(f)}</option>)}
              </JosanWahl>
            </div>
          ) : (
            <p className="tb-uebergabe-meta">{tt("Abwesenheit {Zeitraum}").replace("{Zeitraum}", fensterText(fenster))}</p>
          )}
          <p className="tb-uebergabe-hinweis">{tt(UEBERGABE_HINWEIS)}</p>
          {liste(fenster.funktionen).length ? liste(fenster.funktionen).filter((f) => f && f.funktion_id).map((f) => (
            <EigeneNotiz key={`${fenster.fenster_id}:${f.funktion_id}`} fenster={fenster} funktion={f} schreiben={schreiben} laeuft={laeuft} />
          )) : <p className="tb-uebergabe-meta">{tt("In dieser Abwesenheit hältst du keine Funktion.")}</p>}
        </div>
      ) : null}

      {leitung && leitung.length ? (
        <div className="tb-uebergabe-gruppe" data-teil="leitung">
          <h4 className="tb-uebergabe-gruppe-titel">{tt("Übergaben (Leitung)")}</h4>
          {leitung.map((n) => (
            <article key={n.id} className="tb-uebergabe-notiz" data-funktion={text(n.funktion_id)}>
              <h5 className="tb-uebergabe-titel">{text(n.funktion) || text(n.funktion_id)}</h5>
              <p className="tb-uebergabe-meta">{fensterText(n)}</p>
              <p className="tb-uebergabe-text">{text(n.text)}</p>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}

/** Design TB.2 n° 7 — la vue pure de « Übergabe-Notizen » (Team › Vertretung, la leitung, lecture seule).
 *  `leitung` = la part `leitung` de tagesbericht_uebergabe_lesen (D4, la RPC existante) ; `namen` = { profil_id: nom }.
 *  Rien à lire (ni note ni erreur) : rien n'est rendu — aucun libellé vide. */
export function UebergabeLeitungAnsicht({ leitung, fehler = null, namen = {}, basisId = "ul" }) {
  const notizen = liste(leitung).filter((n) => n && typeof n === "object" && n.id && text(n.text) !== "");
  if (!fehler && !notizen.length) return null;
  const titelId = `${basisId}-titel`;
  return (
    <section className="tb-uebergabe tb-leitung-notizen" aria-labelledby={titelId} data-anker="tagesbericht.uebergabe.leitung">
      <header className="tb-uebergabe-kopf">
        <h3 id={titelId}>{tt("Übergabe-Notizen")}</h3>
      </header>
      {fehler ? <p className="tb-fehler" role="alert">{text(fehler.fehler) || tt("Übergabe konnte nicht geladen werden.")}</p> : null}
      {notizen.map((n) => {
        const wer = n.profil_id ? nameVon({ profil_id: n.profil_id }, namen) : "";
        const meta = [wer, fensterText(n)].filter(Boolean).join(" · ");
        return (
          <article key={n.id} className="tb-uebergabe-notiz" data-funktion={text(n.funktion_id)}>
            <h4 className="tb-uebergabe-titel">{text(n.funktion) || text(n.funktion_id)}</h4>
            {meta ? <p className="tb-uebergabe-meta">{meta}</p> : null}
            <p className="tb-uebergabe-text">{text(n.text)}</p>
          </article>
        );
      })}
    </section>
  );
}

/** Le conteneur : la même lecture que « Mein Tagesbericht » (useUebergabe, même cache). Hors leitung, le serveur ne
 *  rend pas la part `leitung` : rien n'est rendu. */
export function UebergabeLeitung({ namen = {} }) {
  const basisId = useId();
  const { daten, fehler } = useUebergabe({ an: true });
  const leitung = daten && Array.isArray(daten.leitung) ? daten.leitung : null;
  // une erreur de lecture ne se montre qu'à la leitung — on ne sait pas qui lit tant que rien n'est revenu : on se tait
  return <UebergabeLeitungAnsicht leitung={leitung} fehler={leitung ? fehler : null} namen={namen} basisId={basisId} />;
}
