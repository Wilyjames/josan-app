// ============================================================
//  T01 · « ARBEITSUNFALL / VERLETZUNG » — la feuille du Mitarbeiter (palette mx-sheet),
//  ouverte depuis Problem melden (MaC2EinreichenBlatt) quand le schalter
//  read_from["ma:arbeitsunfall"] est « an ». Le serveur rejuge tout.
//  Hors ligne (wagon file, 12.11) : la déclaration attend SUR L'APPAREIL (warteschlange.js : le minimum,
//  effacée après l'envoi, sous l'uid du déclarant) et l'écran le dit (WARTET_UNFALL_TEXT) ; si l'appareil ne
//  peut rien garder, l'envoi refuse avec OHNE_NETZ_TEXT et la saisie reste à l'écran.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js"; import DatumZeitFeld from "../../../components/DatumZeitFeld.jsx";   // N4 (13.12, app-A MOYEN) : plus de datetime-local natif
import { arbeitsunfallRepository, neueUnfallId } from "../repository.js";
import { frage } from "../../../lib/frage.js"; import MeineUnfaelle from "./MeineUnfaelle.jsx";
import { unfallFehler, jetztLokal, GESENDET_TEXT, AU_HINWEIS, WARTET_UNFALL_TEXT, WARTET_PANNE_TEXT, WARTET_LISTE_TEXT, FOTO_SPAETER_TEXT, wannText } from "../logic.js";
import { prepFile } from "../../../lib/files.js";
import { unfallFotoAn } from "../fotoSchalter.js";
import { neueFotoId, unfallFotoAblegen } from "../foto.js"; import { baustellenHeute } from "../baustelleHeute1223.js";

const X = "M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z";
const KAMERA = "M9 4 7.2 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.2L15 4H9Zm3 13a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Zm0-2a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z";
const ZURUECK = "M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z";

function JaNein({ id, wert, onWahl, label, ungueltig }) {
  return (
    <div className="mx-fld" id={id} aria-invalid={ungueltig ? "true" : undefined} role="radiogroup" aria-label={tt(label)}>
      <span>{tt(label)}<i>*</i></span>
      <div className="mx-seg full">{/* A2 1223 : la palette du téléphone, une cible du pouce ; « chip-pick » n a pas de forme ici */}
        <button type="button" style={{ minHeight: "var(--mx-ziel)", justifyContent: "center", textAlign: "center" }} aria-pressed={wert === true} data-ja={id} onClick={() => onWahl(true)}>{tt("Ja")}</button>
        <button type="button" style={{ minHeight: "var(--mx-ziel)", justifyContent: "center", textAlign: "center" }} aria-pressed={wert === false} data-nein={id} onClick={() => onWahl(false)}>{tt("Nein")}</button>
      </div>
    </div>
  );
}

export default function ArbeitsunfallMelden({ onZurueck, onClose, toast = null, jetzt = () => new Date(), plan = null }) {
  const orte = plan ? baustellenHeute({ ...plan, jetzt: jetzt() }) : [];   // clé AUS : vide
  const [idRef] = useState(() => ({ current: neueUnfallId() }));   // l'identité du brouillon : le même envoi rejoué ne fait qu'une déclaration
  const [f, setF] = useState(() => ({ am: jetztLokal(jetzt()), baustelle: "", hergang: "", koerperteil: "", zeuge: "", ersteHilfe: null, arbeitsunfaehig: null }));
  const [fehler, setFehler] = useState(null);
  const [busy, setBusy] = useState(false);
  const [fertig, setFertig] = useState(null);
  const laeuft = useRef(false);
  const [warten, setWarten] = useState([]);   // SES déclarations en attente sur cet appareil (date + Baustelle, rien de médical)
  //  T44 · P65 : la photo, derrière `arbeitsunfall:foto`. AUS : ces deux états restent null et aucun sélecteur n existe.
  const [foto, setFoto] = useState(null);
  const [fotoSpaeter, setFotoSpaeter] = useState(false);
  const wartenLesen = () => arbeitsunfallRepository.wartende().then(setWarten).catch(() => setWarten([]));
  useEffect(() => { arbeitsunfallRepository.nachholen().catch(() => {}).then(wartenLesen); }, []);   // l'ouverture rejoue aussi la file
  const patch = (p) => { setF((x) => ({ ...x, ...p })); setFehler(null); };

  const senden = async () => {
    if (laeuft.current) return;
    const fe = unfallFehler(f, jetzt());
    if (fe) return setFehler(fe);
    laeuft.current = true; setBusy(true); setFehler(null); let zurueck = null;
    try {
      // FAUTE-ARBEITSUNFALL-01 (audit 12.11, repli décidé par M1) : PAS DE PHOTO tant que le serveur ne la
      // garde pas derrière lesen.verbandbuch (migration 20261113432250). Un file:* du magasin commun que
      // rien ne référence se lit par les 15 profils Dispo et se liste dans state:fileindex.
      // T01 file (38) : seule la file hors ligne s'ajoute — la déclaration attend sur l'appareil, sans photo.
      //  T44 · P65 (verdict M6 yczm) : la photo est ROUVERTE, derrière `arbeitsunfall:foto`, ÉTEINTE.
      //  AUS : `unfallFotoAn()` est faux, aucun sélecteur n a pu poser `foto`, et `fotoDatei` vaut null —
      //  la ligne du 12.11 à l identique. AN : le binaire part au magasin AVANT l envoi (il n entre jamais
      //  dans la file, n°416) ; sans réseau la déclaration part sans photo et l écran le DIT.
      const fotoId = foto ? neueFotoId() : null; if (foto) zurueck = await arbeitsunfallRepository.vorlegen({ ...f, id: idRef.current, fotoDatei: fotoId });   // Z3 26.12 : une photo est longue à envoyer, l'accident n'attend pas derrière elle ; il la nomme déjà : l'app fermée ici, la photo arrivait seule, sans déclaration (et donc hors du Verbandbuch)
      const fo = unfallFotoAn() ? await unfallFotoAblegen(foto, { id: fotoId }) : { fotoDatei: null, fotoSpaeter: false };
      zurueck = null; setFotoSpaeter(fo.fotoSpaeter);
      const r = await arbeitsunfallRepository.meldenOderWarten({ ...f, id: idRef.current, fotoDatei: fo.fotoDatei });
      setFertig(r);
      toast && toast(tt(r && r.wartet ? (r.serverPanne ? WARTET_PANNE_TEXT : WARTET_UNFALL_TEXT) : GESENDET_TEXT) + (fo.fotoSpaeter ? " " + tt(FOTO_SPAETER_TEXT) : ""), (r && r.wartet) || fo.fotoSpaeter ? "warn" : undefined);
    } catch (e) { if (zurueck) zurueck();
      setFehler({ feld: "", text: klartextBreit((e && e.message) || tt("Senden fehlgeschlagen. Bitte erneut versuchen.")) });
    } finally { laeuft.current = false; setBusy(false); }
  };

  const bad = (id) => (fehler && fehler.feld === id ? "true" : undefined);
  return (
    <div className="mx-scrim on" onClick={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div className="mx-sheet on" role="dialog" aria-modal="true" aria-label={tt("Arbeitsunfall melden")} data-anker="arbeitsunfall.blatt">
        <div className="mx-sh-h mx-c2-gefahr">
          <button className="mx-x" type="button" onClick={() => onZurueck && onZurueck()} aria-label={tt("Zurück")}>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={ZURUECK} /></svg>
          </button>
          <span><b className="mx-xs">{tt("Arbeitsunfall melden")}</b><small>{tt("an Verwaltung und Einsatzleitung · Verbandbuch")}</small></span>
          <button className="mx-x" type="button" onClick={() => onClose && onClose()} aria-label={tt("Schließen")}>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={X} /></svg>
          </button>
        </div>
        {fertig ? (
          <div className="mx-sh-b" data-anker="arbeitsunfall.fertig">
            {fertig.wartet ? <p className="mx-sd-warn sm" data-anker="arbeitsunfall.wartet">{tt(fertig.serverPanne ? WARTET_PANNE_TEXT : WARTET_UNFALL_TEXT)}</p> : <p className="mx-info"><span>{tt(GESENDET_TEXT)}</span></p>}
            {fotoSpaeter && <p className="mx-sd-warn sm" data-anker="arbeitsunfall.foto-spaeter">{tt(FOTO_SPAETER_TEXT)}</p>}
            {fertig.arbeitsunfaehig && <p className="mx-sd-warn sm">{tt(AU_HINWEIS)}</p>}
            <button className="mx-btn gold" type="button" onClick={() => onClose && onClose()}>{tt("Fertig")}</button>
          </div>
        ) : (<>
          <div className="mx-sh-b">
            <p className="mx-sd-warn sm">{tt("Bei einer schweren Verletzung zuerst den Notruf 112 wählen.")}</p><MeineUnfaelle />
            {warten.length > 0 && <div className="mx-fld" data-anker="arbeitsunfall.warteliste"><span>{tt(WARTET_LISTE_TEXT)}</span>
              {warten.map((w) => <small key={w.id} data-wartet={w.id}>⏳ {wannText(w.am)} · {w.baustelle}{w.fehler ? " — " + tt(w.fehler) : ""} <button type="button" className="mx-btn line sm" data-verwerfen={w.id} onClick={async () => { const r = await frage({ titel: tt("Meldung verwerfen?"), text: tt("Die Unfallmeldung wurde noch NICHT gesendet. Verworfen ist sie weg."), gefahr: true, okLabel: tt("Verwerfen") }); if (!r || r.ok === false) return; await arbeitsunfallRepository.verwerfen(w.id); wartenLesen(); }}>{tt("Verwerfen")}</button></small>)}</div>}
            <label className="mx-fld"><span>{tt("Wann ist es passiert?")}<i>*</i></span>
              <DatumZeitFeld feldKlasse="mx-c2-dat" id="au-am" value={f.am} aria-invalid={bad("au-am")} onChange={(e) => patch({ am: e.target.value })} /></label>
            <label className="mx-fld"><span>{tt("Baustelle (auch eine frühere)")}<i>*</i></span>
              <input id="au-bs" type="text" value={f.baustelle} aria-invalid={bad("au-bs")} onChange={(e) => patch({ baustelle: e.target.value })} /></label>
            {orte.map((o) => <button key={o} type="button" className="mx-btn line sm" data-anker="arbeitsunfall.baustelle-heute" aria-pressed={f.baustelle === o} onClick={() => patch({ baustelle: o })}>{tt("Heute")}: {o}</button>)}
            <label className="mx-fld"><span>{tt("Was ist passiert?")}<i>*</i></span>
              <textarea id="au-hg" rows="3" value={f.hergang} aria-invalid={bad("au-hg")} onChange={(e) => patch({ hergang: e.target.value })} /></label>
            <label className="mx-fld"><span>{tt("Verletzter Körperteil")}<i>*</i></span>
              <input id="au-kt" type="text" value={f.koerperteil} aria-invalid={bad("au-kt")} placeholder={tt("z. B. linke Hand")} onChange={(e) => patch({ koerperteil: e.target.value })} /></label>
            <label className="mx-fld"><span>{tt("Zeuge (optional)")}</span>
              <input id="au-zg" type="text" value={f.zeuge} onChange={(e) => patch({ zeuge: e.target.value })} /></label>
            <JaNein id="au-eh" label="Erste Hilfe geleistet?" wert={f.ersteHilfe} ungueltig={!!bad("au-eh")} onWahl={(v) => patch({ ersteHilfe: v })} />
            <JaNein id="au-au" label="Arbeitsunfähig?" wert={f.arbeitsunfaehig} ungueltig={!!bad("au-au")} onWahl={(v) => patch({ arbeitsunfaehig: v })} />
            {/* T44 · P65 : AUS = ce bloc n existe pas, l écran du 12.11 octet pour octet. */}
            {unfallFotoAn() && <label className={"mx-file" + (foto ? " ok" : "")} data-anker="arbeitsunfall.foto">
              <input id="au-foto" type="file" accept="image/*" hidden aria-invalid={bad("au-foto")} onChange={async (e) => {
                const d = e.target.files && e.target.files[0]; setFehler(null);
                if (!d) return setFoto(null);
                try { setFoto(await prepFile(d, 1600, { erlaubt: ["image/"] })); }
                catch (x) { setFoto(null); setFehler({ feld: "au-foto", text: klartextBreit((x && x.message) || tt("Datei konnte nicht gelesen werden")) }); }
              }} />
              <span className="mx-tic"><svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={KAMERA} /></svg></span>
              <span className="mx-tx"><b className="mx-xs">{foto ? <span data-anker="arbeitsunfall.foto-name">{foto.name}</span> : tt("Foto hinzufügen")}</b>
                <small className="mx-xs">{tt(foto ? "Ausgewählt · antippen zum Ändern" : "optional")}</small></span></label>}
          </div>
          <div className="mx-sh-f">
            {fehler ? <p className="mx-sd-warn sm" id="au-err" role="alert">{tt(fehler.text)}</p> : null}{/* audit modA 08.12 : `hidden` perdait contre le display de .mx-sd-warn (pastille vide) */}
            <button className="mx-btn gold mx-c2-gefahr" type="button" data-anker="arbeitsunfall.senden" disabled={busy} onClick={senden}>
              {busy ? tt("Wird gesendet …") : tt("Unfall melden")}</button>
          </div>
        </>)}
      </div>
    </div>
  );
}
