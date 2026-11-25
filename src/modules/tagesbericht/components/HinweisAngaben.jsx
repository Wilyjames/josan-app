// ============================================================
//  TAGESBERICHT · HinweisAngaben — la Geschäftsführung remplit les trous du Datenschutzhinweis (Art. 13 DSGVO)
//  DANS L'APP (A+2b, 20261125330000 ; décision du propriétaire 24.11 / 25.11).
//
//  Monté dans « Tagesberichte · Team », onglet Stamm (l'espace de la leitung). r5 (verdict TB.2, concept v7) : SOUS la
//  clé propre tagesbericht:datenschutz_angaben (module ET clé ; clé AUS : rien, null, aucune lecture). Ordre : clé
//  datenschutz_angaben « an » → la GF remplit → sonde « vollstaendig » → M8 allume tagesbericht:datenschutz (la carte,
//  le Tor côté employés). r4 la mettait sous datenschutz ; jusqu'à r3 sous la seule clé module.
//  L'écran le dit : « Die Datenschutz-Information wird erst angezeigt, wenn
//  der Datenschutzhinweis eingeschaltet ist. » (aucun nom technique de clé à l'écran) ; r2 : « … wenn alle Angaben
//  vollständig sind und der Datenschutzhinweis eingeschaltet ist. » (la garde de DatenschutzTor).
//  r2 (verdict k97p, constat 2 acté) : la leitung écrit — la GF ET l'Administration, même règle que le Stamm ; sous le
//  champ « Unterschrift der Geschäftsführung », en clair : la signature reste celle de la GF (ANGABEN_UNTERSCHRIFT_GF).
//  · L'état : « Art. 13 vollständig » ou « noch offen: … » (les libellés des champs vides, dans l'ordre du texte).
//  · Six champs (hinweisAngaben.js ANGABEN_FELDER) ; « Speichern » envoie la version LUE ; les refus du serveur
//    tels quels (22023 : le message allemand) ; la version dépassée (PT409 → KONFLIKT_CODE) : « Neu laden », qui relit
//    les Angaben (la saisie locale part avec, c'est dit). Les mêmes contrôles que le serveur passent AVANT l'envoi.
//  · Chaque changement d'un texte complet = une Fassung neuve = chacun reconfirme : dit avant et après l'envoi.
//  · « Vorschau » : le texte tel que chacun le lira (DatenschutzHinweis HinweisText), avec la saisie en cours.
//  r3 (verdict k97p A4) : une relecture de fond (focus, invalidation) qui ramène une version neuve n'efface PLUS la
//    saisie en cours (contrat de hooks.js : « pour que la saisie en cours ne disparaisse pas sans un geste »). Le
//    formulaire ne suit la version neuve de lui-même que si rien n'est modifié (ou que la saisie EST déjà le stand
//    neuf) ; sinon il garde la saisie et la version d'où elle part (« Speichern » l'envoie → PT409 → « Neu laden »)
//    et dit qu'un stand plus récent existe, avec « Gespeicherten Stand laden » (le geste).
//  Aucun bouton n'est désactivé hors de l'aller-retour (laeuft, S38). Aucun en-tête tb-kopf (seule la bande du
//  Ressort porte le titre) : un h3 de section. Texte nu, jamais de HTML ; aucune donnée réelle dans le code.
// ============================================================
import DatumFeld from "../../../components/DatumFeld.jsx";   // la date de la maison (agenten-datumfeld ③), jamais un input nu
import { useId, useState } from "react";
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { KONFLIKT_CODE } from "../repository.js";
import { useHinweisAngaben } from "../hooks.js";
import { tagesberichtDatenschutzAngabenAn } from "../schalter.js";
import { ANGABEN_FELDER, ANGABEN_LEER, FREIGABE_AB, angabenAus, angabenOffen, angabenPruefen, datumDeutsch } from "../hinweisAngaben.js";
import { HinweisText } from "./DatenschutzHinweis.jsx";

export const ANGABEN_TITEL = "Datenschutzhinweis · Angaben der Geschäftsführung (Art. 13 DSGVO)";
export const ANGABEN_ERST_NACH = "Die Datenschutz-Information wird erst angezeigt, wenn alle Angaben vollständig sind und der Datenschutzhinweis eingeschaltet ist.";
/** r2 (verdict k97p, constat 2 acté par TB.2) : l'Administration (leitung) peut enregistrer les Angaben, comme le Stamm ;
 *  la signature reste celle de la Geschäftsführung — dit en clair sous le champ « Unterschrift der Geschäftsführung ». */
export const ANGABEN_UNTERSCHRIFT_GF = "Unterschreiben muss die Geschäftsführung selbst — auch wenn die Administration die Angaben speichert.";
export const ANGABEN_FASSUNG_TEXT = "Ist der Text vollständig, ergibt jede weitere Änderung eine neue Fassung: Alle bestätigen den Hinweis dann erneut.";
export const ANGABEN_VOLL = "Art. 13 vollständig";
export const ANGABEN_OFFEN = "noch offen:";
export const ANGABEN_NEUER_STAND = "Inzwischen wurde ein neuerer Stand gespeichert. Die Eingaben hier bleiben stehen; „Gespeicherten Stand laden“ übernimmt ihn, die Eingaben hier gehen dabei verloren.";
export const ANGABEN_KONFLIKT_TEXT = "„Neu laden“ holt den gespeicherten Stand; die Eingaben hier gehen dabei verloren.";

// A+2b r5 (verdict TB.2, concept v7) : sous la clé propre tagesbericht:datenschutz_angaben (module ET clé) — clé AUS =
// le Stamm d'hier au bit près, aucune lecture des Angaben. tagesbericht:datenschutz (la carte, le Tor) n'y joue pas.
const angabenAn = () => { try { return tagesberichtDatenschutzAngabenAn() === true; } catch { return false; } };
const alsText = (v) => (v == null ? "" : String(v));
const zeitText = (iso) => {
  const d = new Date(iso || "");
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

const felderText = (a) => { const s = angabenAus(a && a.felder); return Object.fromEntries(ANGABEN_FELDER.map((f) => [f.key, alsText(s[f.key])])); };
const gleicheFelder = (x, y) => ANGABEN_FELDER.every((f) => alsText(x[f.key]).trim() === alsText(y[f.key]).trim());
const versionVon = (a) => (a && Number.isInteger(a.version) ? a.version : 0);

/** Le formulaire : une saisie partie d'UNE version lue (`stand`). r3 : une version neuve du serveur ne remplace la saisie
 *  que si elle n'est pas modifiée ; sinon la saisie reste, le stand plus récent est signalé, le geste l'adopte. */
function AngabenFormular({ angaben, heute, laeuft, onSpeichern, basis }) {
  const [stand, setStand] = useState(angaben);
  const [entwurf, setEntwurf] = useState(() => felderText(angaben));
  const [vorschau, setVorschau] = useState(false);
  const vorschauId = `${basis}-vorschau`;
  const uebernehmen = () => { setStand(angaben); setEntwurf(felderText(angaben)); };
  const neuer = versionVon(angaben) !== versionVon(stand);
  const unveraendert = gleicheFelder(entwurf, felderText(stand)) || gleicheFelder(entwurf, felderText(angaben));
  // rien à perdre : le formulaire suit le serveur (ajustement pendant le rendu, borné : ensuite `neuer` est faux)
  if (neuer && unveraendert) uebernehmen();
  const veraltet = neuer && !unveraendert;
  const setze = (k) => (e) => { const v = e && e.target ? e.target.value : ""; setEntwurf((x) => ({ ...x, [k]: v })); };
  const senden = (e) => { if (e && typeof e.preventDefault === "function") e.preventDefault(); onSpeichern(entwurf, versionVon(stand)); };
  return (
    <form className="tb-angaben-form" data-anker="tagesbericht.angaben.form" onSubmit={senden} noValidate>
      {veraltet ? (
        <div className="tb-angaben-meldung" data-anker="tagesbericht.angaben.neuer-stand">
          <p className="tb-angaben-meta" role="status">{tt(ANGABEN_NEUER_STAND)}</p>
          <div className="tb-angaben-aktion">
            <button type="button" className="tb-knopf" data-anker="tagesbericht.angaben.uebernehmen" onClick={uebernehmen}>
              {tt("Gespeicherten Stand laden")}
            </button>
          </div>
        </div>
      ) : null}
      {ANGABEN_FELDER.map((f) => (
        <label key={f.key} className="tb-feld" data-feld={f.key}>
          <span className="tb-feld-label">{tt(f.label)}</span>
          {/* r2 : sous le champ de la signature, en clair : elle reste celle de la GF (aria-describedby ci-dessous) */}
          {f.art === "datum" ? (
            <DatumFeld className="tb-feld-text" name={f.key} value={entwurf[f.key]} min={FREIGABE_AB} max={heute}
              onChange={setze(f.key)} />
          ) : (
            <input type="text" className="tb-feld-text" name={f.key} value={entwurf[f.key]} maxLength={f.max}
              placeholder={tt(f.beispiel)} autoComplete="off" onChange={setze(f.key)}
              aria-describedby={f.key === "freigabe" ? `${basis}-unterschrift` : undefined} />
          )}
          {f.key === "freigabe" ? (
            <span className="tb-angaben-meta" id={`${basis}-unterschrift`} data-anker="tagesbericht.angaben.unterschrift-gf">
              {tt(ANGABEN_UNTERSCHRIFT_GF)}
            </span>
          ) : null}
        </label>
      ))}
      <div className="tb-angaben-aktion">
        <button type="submit" className="tb-knopf tb-knopf-prim" data-anker="tagesbericht.angaben.speichern" disabled={laeuft}>
          {laeuft ? tt("Wird gespeichert …") : tt("Speichern")}
        </button>
        <button type="button" className="tb-knopf" data-anker="tagesbericht.angaben.vorschau" aria-expanded={vorschau}
          aria-controls={vorschauId} onClick={() => setVorschau((v) => !v)}>
          {vorschau ? tt("Vorschau schließen") : tt("Vorschau")}
        </button>
      </div>
      {vorschau ? (
        <div className="tb-angaben-vorschau tb-datenschutz-text" id={vorschauId} data-anker="tagesbericht.angaben.vorschau-text">
          <HinweisText felder={entwurf} />
        </div>
      ) : null}
    </form>
  );
}

/** L'écran, sans données ni effet (bancs) : tout arrive par les props. */
export function HinweisAngabenAnsicht({ angaben = null, laedt = false, fehler = null, laeuft = false, meldung = null,
  heute = "", onSpeichern = () => {}, onNeuLaden = () => {}, neuStart = 0 } = {}) {
  const basis = useId();
  const titelId = `${basis}-titel`;
  const a = angaben && typeof angaben === "object" ? angaben : null;
  const offen = angabenOffen(a ? a.felder : ANGABEN_LEER);
  const voll = !!a && a.vollstaendig === true && offen.length === 0;
  const konflikt = !!(meldung && meldung.code === KONFLIKT_CODE);
  let inhalt;
  if (fehler && !a) inhalt = <p className="tb-fehler" role="alert">{fehler.fehler || String(fehler)}</p>;
  else if (laedt && !a) inhalt = <p className="tb-hinweis" role="status">{tt("Wird geladen …")}</p>;
  else {
    inhalt = (
      <>
        <p className={voll ? "tb-angaben-stand tb-angaben-stand--voll" : "tb-angaben-stand tb-angaben-stand--offen"}
          data-anker="tagesbericht.angaben.stand" role="status">
          {voll ? tt(ANGABEN_VOLL) : `${tt(ANGABEN_OFFEN)} ${offen.map((l) => tt(l)).join(", ")}`}
        </p>
        <p className="tb-angaben-meta" data-anker="tagesbericht.angaben.meta">
          {`${tt("Fassung")} ${a ? a.fassung : 1}`}
          {a && a.geaendert_am ? ` · ${tt("zuletzt gespeichert am")} ${zeitText(a.geaendert_am)}` : ` · ${tt("noch nichts gespeichert")}`}
          {a && a.felder && a.felder.freigabe_am ? ` · ${tt("unterschrieben am")} ${datumDeutsch(a.felder.freigabe_am)}` : ""}
        </p>
        {meldung && meldung.fehler ? (
          <div className="tb-angaben-meldung" data-anker="tagesbericht.angaben.fehler">
            <p className="tb-fehler" role="alert">{meldung.fehler}</p>
            {konflikt ? (
              <div className="tb-angaben-aktion">
                <p className="tb-angaben-meta">{tt(ANGABEN_KONFLIKT_TEXT)}</p>
                <button type="button" className="tb-knopf tb-knopf-prim" data-anker="tagesbericht.angaben.neu-laden" onClick={onNeuLaden}>
                  {tt("Neu laden")}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
        {meldung && meldung.text ? <p className="tb-angaben-ok" role="status" data-anker="tagesbericht.angaben.ok">{meldung.text}</p> : null}
        <AngabenFormular key={`n${neuStart}`} angaben={a} heute={heute} laeuft={laeuft} onSpeichern={onSpeichern} basis={basis} />
      </>
    );
  }
  return (
    <section className="tb-angaben" aria-labelledby={titelId} data-anker="tagesbericht.angaben">
      <header className="tb-angaben-kopf">
        <h3 id={titelId}>{tt(ANGABEN_TITEL)}</h3>
        <p className="tb-angaben-meta">{tt(ANGABEN_ERST_NACH)}</p>
        <p className="tb-angaben-meta">{tt(ANGABEN_FASSUNG_TEXT)}</p>
      </header>
      {inhalt}
    </section>
  );
}

/** Ce que « Speichern » dit, une fois la réponse du serveur revenue. */
export function speicherMeldung(vorher, nachher) {
  if (!nachher || typeof nachher !== "object") return null;
  if (vorher && nachher.version === vorher.version) return { text: tt("Keine Änderung — der gespeicherte Stand ist schon so.") };
  if (vorher && nachher.fassung > vorher.fassung) {
    return { text: `${tt("Gespeichert — neue Fassung")} ${nachher.fassung}: ${tt("Alle bestätigen den Hinweis erneut, sobald er eingeschaltet ist.")}` };
  }
  return { text: nachher.vollstaendig ? tt("Gespeichert — Art. 13 vollständig.") : tt("Gespeichert.") };
}

/** @param {{ heute?: string }} props — `heute` sert aux bancs. */
export default function HinweisAngaben({ heute: heuteVorgabe } = {}) {
  const an = angabenAn();
  const heute = heuteVorgabe || heuteIso();
  const h = useHinweisAngaben({ an }) || {};
  const [meldung, setMeldung] = useState(null);
  const [neuStart, setNeuStart] = useState(0);   // « Neu laden » (PT409) : le geste qui remet le formulaire à zéro
  if (!an) return null;
  const angaben = h.angaben || null;

  const onSpeichern = async (entwurf, gelesen) => {
    setMeldung(null);
    const p = angabenPruefen(entwurf, { heute });
    if (p.fehler) { setMeldung(p); return; }
    const r = await h.schreiben({ felder: p.felder, version: Number.isInteger(gelesen) ? gelesen : (angaben ? angaben.version : 0) });
    if (r && typeof r.fehler === "string") { setMeldung({ fehler: r.fehler, code: r.code ?? null }); return; }
    setMeldung(speicherMeldung(angaben, r));
  };
  const onNeuLaden = () => { setMeldung(null); setNeuStart((n) => n + 1); if (typeof h.neuLaden === "function") h.neuLaden(); };

  return (
    <HinweisAngabenAnsicht angaben={angaben} laedt={!!h.laedt} fehler={h.fehler || null} laeuft={!!h.laeuft}
      meldung={meldung} heute={heute} onSpeichern={onSpeichern} onNeuLaden={onNeuLaden} neuStart={neuStart} />
  );
}
