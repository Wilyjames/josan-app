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
import { DiktatFuer } from "./DiktatKnopf.jsx";   // F4b : le micro en ligne (clé tagesbericht:diktat_online ; éteinte : rien)
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import {
  useUebergabe, uebergabePruefen, uebergabeText, zeichen, tageText, fensterText,
  UEBERGABE_MAX, UEBERGABE_HINWEIS, KONFLIKT_CODES, UEBERGABE_KONFLIKT,
} from "../uebergabe.js";
import { tagesberichtDesignAn, tagesberichtUebergabeQuittungAn, tagesberichtRueckgabeAn } from "../schalter.js";
// Konzept-Rest B (20261126230000) : « Gelesen und übernommen » (clé tagesbericht:uebergabe_quittung) et la Rückgabe-Notiz
//  (clé tagesbericht:rueckgabe), chacune sous SA clé ; AUS : rien de monté, rien demandé, les octets d'hier.
import { useQuittungen, useRueckgabe, nachNotiz, gelesenText, zeitpunktText, rueckgabePruefen } from "../uebergabeQuittung.js";
import { nameVon } from "../erinnerung.js";
// Design TB.2 n° 13 (M9, clé tagesbericht:design) : le conflit de version en deux colonnes, comme le jour.
import { EingabeRest } from "./ThemaKarte.jsx";

const liste = (x) => (Array.isArray(x) ? x : []);
const text = (x) => (typeof x === "string" ? x : "");
const ERST_SCHREIBEN = "Schreib zuerst die Notiz, dann kannst du speichern.";   // une note qui n'existe pas encore ne s'archive pas : le refus du serveur ne vaut que pour une note vidée
const quittungAnSicher = () => { try { return tagesberichtUebergabeQuittungAn() === true; } catch { return false; } };
const rueckgabeAnSicher = () => { try { return tagesberichtRueckgabeAn() === true; } catch { return false; } };

/** « Gelesen und übernommen » (remplaçant, sous la clé) : le bouton, puis l'accusé daté. */
function GelesenKnopf({ id, am, quittieren, laeuft }) {
  const [meldung, setMeldung] = useState("");
  if (am) {
    return <p className="tb-uebergabe-meta" data-anker="tagesbericht.uebergabe.quittiert">
      {tt("Gelesen und übernommen am {Zeit}").replace("{Zeit}", zeitpunktText(am))}</p>;
  }
  const los = async () => {
    const r = await quittieren(id);
    setMeldung(r && typeof r === "object" && r.fehler != null ? String(r.fehler) : "");
  };
  return (
    <div className="tb-uebergabe-aktion">
      <button type="button" className="tb-knopf tb-knopf-prim" data-anker="tagesbericht.uebergabe.quittieren" disabled={laeuft}
        title={laeuft ? tt("Wird gespeichert …") : undefined} onClick={los}>{tt("Gelesen und übernommen")}</button>
      {meldung ? <p className="tb-fehler" role="alert">{meldung}</p> : null}
    </div>
  );
}

/** Une Rückgabe-Notiz à écrire (remplaçant, sous la clé) : la fonction, les jours portés, la note (≤ 500, texte brut). */
function RueckgabeEintrag({ eintrag, schreiben, laeuft }) {
  const basis = useId();
  const r = eintrag && eintrag.rueckgabe && typeof eintrag.rueckgabe === "object" ? eintrag.rueckgabe : null;
  const [entwurf, setEntwurf] = useState(null);
  const [meldung, setMeldung] = useState("");
  const bearbeiten = entwurf !== null || !r;
  const wert = entwurf !== null ? entwurf : (r ? text(r.text) : "");
  const fehler = rueckgabePruefen(wert);
  const unveraendert = !!r && uebergabeText(wert) === text(r.text);
  const grund = !r && !uebergabeText(wert) ? tt(ERST_SCHREIBEN) : fehler ? fehler : unveraendert ? tt("Nichts geändert") : "";
  const name = text(eintrag && eintrag.funktion) || text(eintrag && eintrag.funktion_id);
  const feldId = `${basis}-text`;
  const zaehlerId = `${basis}-zaehler`;
  const grundId = `${basis}-grund`;
  const antwort = (x) => {
    if (x && typeof x === "object" && x.fehler != null) {
      setMeldung(KONFLIKT_CODES.includes(x.code) ? UEBERGABE_KONFLIKT : String(x.fehler));
      return false;
    }
    setMeldung("");
    return true;
  };
  const tag = liste(eintrag && eintrag.tage)[0] || null;
  const speichern = async () => {
    const x = await schreiben(r ? { id: r.id, text: uebergabeText(wert) }
      : { funktion_id: eintrag.funktion_id, tag, text: uebergabeText(wert) }, r ? r.version : null);
    if (antwort(x)) setEntwurf(null);
  };
  const archivieren = async () => {
    if (!r) return;
    if (antwort(await schreiben({ id: r.id, archiviert: true }, r.version))) setEntwurf(null);
  };
  return (
    <article className="tb-uebergabe-notiz" data-funktion={text(eintrag && eintrag.funktion_id)} data-teil="rueckgabe">
      <h5 className="tb-uebergabe-titel">{name}</h5>
      <p className="tb-uebergabe-meta">{tt("Vertreten am {Tage}").replace("{Tage}", tageText(eintrag && eintrag.tage))}</p>
      {meldung ? <p className="tb-fehler" role="alert">{meldung}</p> : null}
      {bearbeiten ? (
        <div className="tb-uebergabe-form">
          <label className="tb-feld-label" htmlFor={feldId}>{tt("Rückgabe-Notiz für {Funktion}").replace("{Funktion}", name)}</label>
          <textarea id={feldId} className="tb-feld-text" rows={4} maxLength={UEBERGABE_MAX} value={wert}
            placeholder={tt("Was ist erledigt? Was ist noch offen?")} aria-describedby={zaehlerId}
            data-anker="tagesbericht.rueckgabe.text" onChange={(e) => setEntwurf(String((e && e.target && e.target.value) || ""))} />
          <DiktatFuer feldId={feldId} feldLabel={tt("Rückgabe-Notiz")} />
          <span className="tb-uebergabe-zaehler" id={zaehlerId} aria-live="polite">{zeichen(wert)} / {UEBERGABE_MAX}</span>
          <div className="tb-uebergabe-aktion">
            <button type="button" className="tb-knopf tb-knopf-prim" data-anker="tagesbericht.rueckgabe.speichern"
              disabled={laeuft || !!grund} title={!laeuft && grund ? grund : undefined}
              aria-describedby={!laeuft && grund ? grundId : undefined} onClick={speichern}>{tt("Speichern")}</button>
            {r ? (
              <button type="button" className="tb-knopf" data-anker="tagesbericht.rueckgabe.abbrechen" disabled={laeuft}
                onClick={() => { setEntwurf(null); setMeldung(""); }}>{tt("Abbrechen")}</button>
            ) : null}
          </div>
          {!laeuft && grund ? <p id={grundId} className="tb-hinweis" data-anker="tagesbericht.rueckgabe.grund">{grund}</p> : null}
        </div>
      ) : (
        <>
          <p className="tb-uebergabe-text">{text(r.text)}</p>
          <div className="tb-uebergabe-aktion">
            <button type="button" className="tb-knopf" data-anker="tagesbericht.rueckgabe.aendern" disabled={laeuft}
              onClick={() => setEntwurf(text(r.text))}>{tt("Ändern")}</button>
            <button type="button" className="tb-knopf" data-anker="tagesbericht.rueckgabe.archivieren" disabled={laeuft}
              onClick={archivieren}>{tt("Archivieren")}</button>
          </div>
        </>
      )}
    </article>
  );
}

/** Une fonction de SA fenêtre : la note (lecture ou saisie). */
function EigeneNotiz({ fenster, funktion, schreiben, laeuft, gelesenNach }) {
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
  const grund = !notiz && !uebergabeText(wert) ? tt(ERST_SCHREIBEN) : fehler ? fehler : unveraendert ? tt("Nichts geändert") : "";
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
          <DiktatFuer feldId={feldId} feldLabel={tt("Übergabe-Notiz")} />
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
          {gelesenNach ? <p className="tb-uebergabe-meta" data-anker="tagesbericht.uebergabe.gelesen">{tt(gelesenText(gelesenNach[notiz.id]))}</p> : null}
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
 * @param {{ an?: boolean, notizAn?: boolean }} props — an : faux = aucune requête, rien rendu (le parent juge la clé) ;
 *   notizAn (Konzept-Rest B) : faux = la note de D4 n'est pas lue (clé uebergabe AUS, Rückgabe seule sous sa clé).
 */
export default function UebergabeNotiz({ an = true, notizAn = true } = {}) {
  // Konzept-Rest B : les lectures neuves vivent dans une enveloppe montée SEULEMENT sous leurs clés — clés AUS, le
  //  composant d'hier (mêmes hooks, mêmes octets, aucune requête neuve)
  const quittungAn = !!an && notizAn !== false && quittungAnSicher();
  const rueckgabeAn = !!an && rueckgabeAnSicher();
  if (quittungAn || rueckgabeAn) return <UebergabeMitRest an={an} notizAn={notizAn} quittungAn={quittungAn} rueckgabeAn={rueckgabeAn} />;
  return <UebergabeKern an={an} notizAn={notizAn} />;
}

/** Sous les clés « Gelesen » et / ou Rückgabe : leurs lectures, puis le même écran. */
function UebergabeMitRest({ an, notizAn, quittungAn, rueckgabeAn }) {
  const qu = useQuittungen({ an: quittungAn });
  const rg = useRueckgabe({ an: rueckgabeAn });
  return <UebergabeKern an={an} notizAn={notizAn} qu={quittungAn ? qu : null} rg={rueckgabeAn ? rg : null} />;
}

function UebergabeKern({ an = true, notizAn = true, qu = null, rg = null }) {
  const basis = useId();
  const { daten, fehler, schreiben, laeuft } = useUebergabe({ an: !!an && notizAn !== false });
  const [gewaehlt, setGewaehlt] = useState("");
  const quittungAn = !!qu;
  const rueckgabeAn = !!rg;
  if (!an) return null;
  const eigene = liste(daten && daten.eigene).filter((f) => f && typeof f === "object" && f.fenster_id);
  const fuerMich = liste(daten && daten.fuer_mich).filter((n) => n && typeof n === "object" && n.id);
  // Design TB.2 n° 7 (clé tagesbericht:design) : les notes de la leitung se lisent dans Team › Vertretung
  //  (UebergabeLeitung, « Übergabe-Notizen ») — plus ici. AUS : « Übergaben (Leitung) » d'hier.
  const leitung = daten && Array.isArray(daten.leitung) && tagesberichtDesignAn() !== true
    ? daten.leitung.filter((n) => n && typeof n === "object" && n.id) : null;
  // Konzept-Rest B : sous les clés seulement (AUS : undefined / listes vides, l'écran d'hier)
  const fuerMichQ = quittungAn ? nachNotiz(qu.daten && qu.daten.fuer_mich, "quittiert_am") : undefined;
  const eigeneQ = quittungAn ? nachNotiz(qu.daten && qu.daten.eigene, "gelesen_am") : undefined;
  const leitungQ = quittungAn ? nachNotiz(qu.daten && qu.daten.leitung, "gelesen_am") : undefined;
  const zuSchreiben = rueckgabeAn ? liste(rg.daten && rg.daten.zu_schreiben).filter((x) => x && typeof x === "object" && x.funktion_id) : [];
  const anMich = rueckgabeAn ? liste(rg.daten && rg.daten.an_mich).filter((x) => x && typeof x === "object" && x.id) : [];
  const rgFehler = rueckgabeAn ? rg.fehler : null;
  if (!fehler && !eigene.length && !fuerMich.length && !(leitung && leitung.length) && !zuSchreiben.length && !anMich.length && !rgFehler) return null;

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
              {fuerMichQ ? <GelesenKnopf id={n.id} am={fuerMichQ[n.id]} quittieren={qu.quittieren} laeuft={qu.laeuft} /> : null}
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
            <EigeneNotiz key={`${fenster.fenster_id}:${f.funktion_id}`} fenster={fenster} funktion={f} schreiben={schreiben} laeuft={laeuft}
              gelesenNach={eigeneQ} />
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
              {leitungQ ? <p className="tb-uebergabe-meta" data-anker="tagesbericht.uebergabe.gelesen">{tt(gelesenText(leitungQ[n.id]))}</p> : null}
            </article>
          ))}
        </div>
      ) : null}

      {rgFehler ? <p className="tb-fehler" role="alert">{text(rgFehler.fehler) || tt("Rückgabe konnte nicht geladen werden.")}</p> : null}
      {anMich.length ? (
        <div className="tb-uebergabe-gruppe" data-teil="rueckgabe-an-mich" data-anker="tagesbericht.rueckgabe.lesen">
          <h4 className="tb-uebergabe-gruppe-titel">{tt("Rückgabe — zurück in deiner Funktion")}</h4>
          {anMich.map((x) => (
            <article key={x.id} className="tb-uebergabe-notiz" data-funktion={text(x.funktion_id)}>
              <h5 className="tb-uebergabe-titel">{text(x.funktion) || text(x.funktion_id)}</h5>
              <p className="tb-uebergabe-text">{text(x.text)}</p>
            </article>
          ))}
        </div>
      ) : null}
      {zuSchreiben.length ? (
        <div className="tb-uebergabe-gruppe" data-teil="rueckgabe" data-anker="tagesbericht.rueckgabe">
          <h4 className="tb-uebergabe-gruppe-titel">{tt("Rückgabe schreiben")}</h4>
          <p className="tb-uebergabe-hinweis">{tt(UEBERGABE_HINWEIS)}</p>
          {zuSchreiben.map((x, i) => (
            // audit lot C (28.11) : deux cartes de la MÊME fonction et des mêmes jours (fonction « geteilt », deux titulaires
            //  absents) — la position les distingue, sinon une clé en double mêle leurs saisies
            <RueckgabeEintrag key={`${x.funktion_id}:${liste(x.tage)[0] || ""}:${i}`} eintrag={x} schreiben={rg.schreiben} laeuft={rg.laeuft} />
          ))}
        </div>
      ) : null}
    </section>
  );
}

/** Design TB.2 n° 7 — la vue pure de « Übergabe-Notizen » (Team › Vertretung, la leitung, lecture seule).
 *  `leitung` = la part `leitung` de tagesbericht_uebergabe_lesen (D4, la RPC existante) ; `namen` = { profil_id: nom }.
 *  Rien à lire (ni note ni erreur) : rien n'est rendu — aucun libellé vide. */
export function UebergabeLeitungAnsicht({ leitung, fehler = null, namen = {}, basisId = "ul", gelesen }) {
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
            {gelesen ? <p className="tb-uebergabe-meta" data-anker="tagesbericht.uebergabe.gelesen">{tt(gelesenText(gelesen[n.id]))}</p> : null}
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
  // Konzept-Rest B : « Gelesen » par fonction, sous la clé tagesbericht:uebergabe_quittung — sa lecture dans une enveloppe
  //  montée sous la clé seulement (AUS : aucune requête, l'écran d'hier)
  if (quittungAnSicher()) return <LeitungMitGelesen leitung={leitung} fehler={leitung ? fehler : null} namen={namen} basisId={basisId} />;
  // une erreur de lecture ne se montre qu'à la leitung — on ne sait pas qui lit tant que rien n'est revenu : on se tait
  return <UebergabeLeitungAnsicht leitung={leitung} fehler={leitung ? fehler : null} namen={namen} basisId={basisId} />;
}

function LeitungMitGelesen({ leitung, fehler, namen, basisId }) {
  const qu = useQuittungen({ an: true });
  const gelesen = nachNotiz(qu.daten && qu.daten.leitung, "gelesen_am");
  return <UebergabeLeitungAnsicht leitung={leitung} fehler={fehler} namen={namen} basisId={basisId} gelesen={gelesen} />;
}
