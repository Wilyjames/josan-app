// ============================================================
//  TAGESBERICHT · B · DialogTagRahmen — l'onglet Tag AVEC le dialogue (clé tagesbericht:dialog).
//  MeinTagesbericht le monte À LA PLACE de <TagEditor> SEULEMENT quand tagesberichtDialogAn() est vrai ; AUS :
//  MeinTagesbericht monte <TagEditor> comme hier, et ce fichier n'est jamais rendu.
//
//  <DialogTagRahmen profil={id|null} bericht datum nurLesen onNeuLaden onGespeichert heute? />
//    (intégration C : geplantZusatz / onZusatzUebernommen du Wochenvorrat passent tels quels au TagEditor)
//    · lit le dialogue du jour (useDialog(profil, datum, datum)) ;
//    · rend <TagEditor> avec :
//        zusatzBloecke — les tâches REÇUES et acceptées ce jour-là (weitergabeBloecke, logic.js) : la personne les
//                        écrit dans SON rapport (le serveur les lui permet par tagesbericht_themen_am) ;
//        themaZusatz   — sous chaque ThemaKarte : le fil de la tâche, « Braucht GF », « Weitergeben … » ;
//    · puis, sous le jour : le fil du jour, « Braucht GF » pour le jour, les offres reçues (Annehmen / Ablehnen).
//  Rôles (rendus par le serveur, `dialog.rolle`) : "selbst" (la personne), "leitung" (la GF : Rückmeldung,
//  « erledigt »), "admin" (lit seulement, aucun bouton, rien n'est marqué lu).
//  Ouvrir le jour marque le fil lu (tagesbericht_faden_gelesen), une fois, s'il y a du neuf de l'autre côté.
//  Le remplaçant et le collègue ne lisent JAMAIS le statut ni le texte d'autrui : le serveur ne les rend pas ;
//  ce fichier n'affiche aucun statut d'un jour.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTagPlus, heuteIso } from "../../../lib/dates.js";
import { DIALOG_PUNKT_ZURUECK_TAGE, DIALOG_VORAUS_TAGE, WEITERGABE_STATUS } from "../konstanten.js";
import { fadenVon, offenerPunkt, weitergabeBloecke, weitergabeZustand, ungelesenAmTag } from "../logic.js";
import { useDialog, useDialogAktion } from "../hooks.js";
import { dialogRepository } from "../dialogRepository.js";
import TagEditor from "./TagEditor.jsx";
import DialogFaden from "./DialogFaden.jsx";
import { BrauchtGf, Weitergeben } from "./DialogGesten.jsx";

const fehlerAus = (r) => (r && typeof r === "object" && typeof r.fehler === "string" ? r.fehler : null);
/** Écrire dans un fil ce jour-là : la GF jusqu'à aujourd'hui, la personne jusqu'à +14 (comme le serveur). */
/** « Braucht GF » : de −30 à +14 jours, comme le serveur (k97p n° 9 : sous une tâche aussi). */
const punktErlaubt = (datum, heute) => datum >= berlinTagPlus(heute, -DIALOG_PUNKT_ZURUECK_TAGE) && datum <= berlinTagPlus(heute, DIALOG_VORAUS_TAGE);
const darfAmTag = (dialog, datum, heute) => !!dialog && dialog.darf_schreiben !== false
  && datum <= (dialog.rolle === "leitung" ? heute : berlinTagPlus(heute, DIALOG_VORAUS_TAGE));

/** Le fil et les gestes d'une tâche (sous sa ThemaKarte). */
function DialogThema({ dialog, datum, thema, weitergabe, kollegen, heute, aktion, profil }) {
  const rolle = dialog.rolle;
  const nachrichten = fadenVon(dialog, datum, thema.id);
  const punkt = offenerPunkt(dialog, datum, thema.id);
  const [offen, setOffen] = useState(nachrichten.length > 0 || !!punkt);
  const kannWeitergeben = rolle === "selbst" && !weitergabe && datum >= heute && datum <= berlinTagPlus(heute, DIALOG_VORAUS_TAGE);
  const leer = nachrichten.length === 0 && !punkt && rolle === "admin";
  if (leer) return null;
  return (
    <section className="tb-dialog" data-anker="tagesbericht.dialog.thema" data-thema={thema.id} aria-label={tt("Rückmeldungen zu") + " " + (thema.titel || "")}>
      <div className="tb-dialog-kopf">
        <button type="button" className="tb-knopf" aria-expanded={offen} onClick={() => setOffen((o) => !o)}>
          {tt("Rückmeldungen")}{nachrichten.length ? ` (${nachrichten.length})` : ""}
        </button>
        {punkt && rolle !== "selbst" ? (
          <span className={"tb-dialog-marke tb-dialog-marke--offen" + (punkt.dringend ? " tb-dialog-marke--dringend" : "")}>
            {tt("Braucht GF")}{punkt.dringend ? " · " + tt("dringend") : ""}
          </span>
        ) : null}
      </div>
      {offen ? (
        <>
          <DialogFaden nachrichten={nachrichten} rolle={rolle} darfSchreiben={darfAmTag(dialog, datum, heute)} offenerPunkt={punkt}
            idPraefix={"tb-dialog-" + datum + "-" + thema.id} titel={thema.titel || ""}
            onSenden={({ text, art, erledigt }) => aktion("schreiben", { profil, datum, thema: thema.id, text, art, erledigt })}
            onKorrigieren={(id, text) => aktion("korrigieren", { id, text })}
            onZuruecknehmen={(id) => aktion("zuruecknehmen", { id })} />
          {rolle === "leitung" && punkt ? <PunktOhneAntwort punkt={punkt} aktion={aktion} /> : null}
          {rolle === "selbst" && (punkt || punktErlaubt(datum, heute)) ? <BrauchtGf datum={datum} thema={thema.id} punkt={punkt} aktion={aktion} idPraefix={"tb-dialog-" + datum} /> : null}
          {kannWeitergeben ? (
            <Weitergeben datum={datum} thema={thema.id} kollegen={kollegen} gegeben={dialog.weitergaben && dialog.weitergaben.gegeben}
              heute={heute} aktion={aktion} idPraefix={"tb-dialog-" + datum} />
          ) : null}
        </>
      ) : null}
    </section>
  );
}

function PunktOhneAntwort({ punkt, aktion }) {
  const [fehler, setFehler] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  return (
    <div className="tb-dialog-aktionen">
      <button type="button" className="tb-knopf" disabled={laeuft} onClick={async () => {
        setLaeuft(true); setFehler(null);
        const r = await aktion("punktErledigen", { id: punkt.id, ohneAntwort: true });
        setLaeuft(false); setFehler(fehlerAus(r));
      }}>{tt("Erledigt ohne Antwort")}</button>
      {fehler ? <p className="tb-fehler" role="alert">{fehler}</p> : null}
    </div>
  );
}

/** Les offres reçues pour ce jour : titre, fonction, prénom du donneur, note — jamais son texte ni son statut. */
function Angebote({ dialog, datum, heute, aktion }) {
  const [fehler, setFehler] = useState(null);
  const liste = ((dialog.weitergaben && dialog.weitergaben.erhalten) || []).filter((w) => w && w.datum === datum);
  if (!liste.length) return null;
  return (
    <div className="tb-dialog-wg" data-anker="tagesbericht.dialog.angebote">
      <p className="tb-feld-label">{tt("Angebotene Aufgaben")}</p>
      {liste.map((w) => {
        const z = weitergabeZustand(w, heute);
        return (
          <div key={w.id} className="tb-dialog-aktionen" data-weitergabe={w.id}>
            <span className="tb-dialog-marke">{w.titel} · {w.funktion_name} · {tt("von")} {w.von_name} · {tt(WEITERGABE_STATUS[z] || z)}</span>
            {w.notiz ? <span className="tb-hinweis">{w.notiz}</span> : null}
            {z === "angeboten" && dialog.rolle === "selbst" ? (
              <>
                <button type="button" className="tb-knopf tb-knopf-prim" onClick={async () => setFehler(fehlerAus(await aktion("weitergabeEntscheiden", { id: w.id, ja: true })))}>{tt("Annehmen")}</button>
                <button type="button" className="tb-knopf" onClick={async () => setFehler(fehlerAus(await aktion("weitergabeEntscheiden", { id: w.id, ja: false })))}>{tt("Ablehnen")}</button>
              </>
            ) : null}
          </div>
        );
      })}
      {fehler ? <p className="tb-fehler" role="alert">{fehler}</p> : null}
    </div>
  );
}

export default function DialogTagRahmen({ profil = null, bericht, datum, nurLesen = false, onNeuLaden, onGespeichert, heute: heuteProp, onSchwaerzen, onTagOeffnen, lesebereich, geplantZusatz, onZusatzUebernommen, onLokal, vorschlagErlaubt }) {
  const heute = heuteProp || heuteIso();
  const { dialog, fehler } = useDialog(profil, datum, datum, { an: true });
  const { ausfuehren } = useDialogAktion();
  const [kollegen, setKollegen] = useState([]);
  const gemerkt = useRef("");
  const rolle = dialog && dialog.rolle;
  const profilId = dialog && dialog.profil_id;

  useEffect(() => {
    if (rolle !== "selbst") return undefined;
    let lebt = true;
    Promise.resolve(dialogRepository.kollegen({ ich: profilId })).then((k) => { if (lebt) setKollegen(Array.isArray(k) ? k : []); }, () => {});
    return () => { lebt = false; };
  }, [rolle, profilId]);

  // le fil du jour est lu (la personne, ou la GF) quand l'autre côté a écrit du neuf ; l'Admin : jamais
  useEffect(() => {
    if (!dialog || (rolle !== "selbst" && rolle !== "leitung")) return;
    // k97p n° 8 : la clé porte le nombre de messages du jour — un message arrivé jour ouvert le marque lu aussi
    const schl = `${dialog.profil_id}|${datum}|${(dialog.nachrichten || []).filter((n) => n && n.datum === datum).length}`;
    if (gemerkt.current === schl || ungelesenAmTag(dialog, datum) === 0) return;
    gemerkt.current = schl;
    ausfuehren("gelesen", { profil, datum });
  }, [dialog, datum, rolle, profil, ausfuehren]);

  const vorhanden = useMemo(() => [], []);
  const zusatz = useMemo(() => (dialog ? weitergabeBloecke(dialog, datum, vorhanden) : null), [dialog, datum, vorhanden]);
  const themaZusatz = dialog
    ? (thema, { weitergabe } = {}) => (
      <DialogThema key={"d-" + thema.id} dialog={dialog} datum={datum} thema={thema} weitergabe={weitergabe} kollegen={kollegen}
        heute={heute} aktion={ausfuehren} profil={profil} />)
    : null;
  const tagPunkt = dialog ? offenerPunkt(dialog, datum, null) : null;

  return (
    <>
      <TagEditor bericht={bericht} datum={datum} nurLesen={nurLesen} onNeuLaden={onNeuLaden} onGespeichert={onGespeichert}
        zusatzBloecke={zusatz && zusatz.length ? zusatz : null} themaZusatz={themaZusatz}
        {...(nurLesen && typeof onSchwaerzen === "function" ? { onSchwaerzen } : {})}
        {...(typeof onTagOeffnen === "function" ? { onTagOeffnen, lesebereich } : {})}
        {...(geplantZusatz ? { geplantZusatz, onZusatzUebernommen } : {})}
        {...(typeof onLokal === "function" ? { onLokal } : {})}
        {...(vorschlagErlaubt === false ? { vorschlagErlaubt: false } : {})} />
      {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
      {dialog ? (
        <section className="tb-dialog tb-dialog--tag" data-anker="tagesbericht.dialog.tag" aria-label={tt("Rückmeldungen zum Tag")}>
          <h3 className="tb-dialog-titel">{tt("Rückmeldungen zum Tag")}</h3>
          {rolle === "admin" ? <p className="tb-hinweis">{tt("Nur lesen")}</p> : null}
          {tagPunkt && rolle !== "selbst" ? (
            <span className={"tb-dialog-marke tb-dialog-marke--offen" + (tagPunkt.dringend ? " tb-dialog-marke--dringend" : "")}>
              {tt("Braucht GF")}{tagPunkt.dringend ? " · " + tt("dringend") : ""}
            </span>
          ) : null}
          <DialogFaden nachrichten={fadenVon(dialog, datum, null)} rolle={rolle} darfSchreiben={darfAmTag(dialog, datum, heute)}
            offenerPunkt={tagPunkt} idPraefix={"tb-dialog-" + datum + "-tag"} titel={tt("Rückmeldungen zum Tag")}
            onSenden={({ text, art, erledigt }) => ausfuehren("schreiben", { profil, datum, thema: null, text, art, erledigt })}
            onKorrigieren={(id, text) => ausfuehren("korrigieren", { id, text })}
            onZuruecknehmen={(id) => ausfuehren("zuruecknehmen", { id })} />
          {rolle === "leitung" && tagPunkt ? <PunktOhneAntwort punkt={tagPunkt} aktion={ausfuehren} /> : null}
          {rolle === "selbst" && datum >= berlinTagPlus(heute, -30) && datum <= berlinTagPlus(heute, DIALOG_VORAUS_TAGE)
            ? <BrauchtGf datum={datum} thema={null} punkt={tagPunkt} aktion={ausfuehren} idPraefix={"tb-dialog-" + datum} /> : null}
          <Angebote dialog={dialog} datum={datum} heute={heute} aktion={ausfuehren} />
        </section>
      ) : null}
    </>
  );
}
