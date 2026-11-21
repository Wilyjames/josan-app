// Les formulaires Einreichen de la palette (Krank, Gespräch, Sonstige, Vorschuss),
// montés par App.jsx à la place de AntragModal (même ligne, même repli, mêmes props).
// La logique est celle de AntragModal.ok (App.jsx), reprise À L'IDENTIQUE : mêmes
// contrôles, même identité de brouillon (entwurfId née avec le formulaire), même
// verrou par ref, même prepFile 1400 px, même payload vers onSubmit (= submit d'App).
// Aucune lecture d'identité ici : onSubmit garde ses gardes viewAs.
import { klartextBreit } from "../../lib/klartextBreit.js"; import { useEffect, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { prepFile } from "../../lib/files.js";
import { fehlerInSicht } from "../../lib/fehlerInSicht.js";
import { abwesenheitDatumFehler, DATUM_UNGUELTIG_TEXT } from "../abwesenheit/logic.js";
import { C2Krank, C2Gespraech, C2Sonst, C2Vorschuss } from "./MaC2Einreichen.jsx";
import { ANTRAG_LABEL, antragWerte, antragMitDatei, zurueckMelden } from "./ma-c2-verdrahtung.js";
import "./ma-c2-host.css";
import { schalterAn } from "../../data/backendFlag.js";
import { antragVorlageNehmen, p57aAn } from "../../ma/profilHilfen.js";   // T44.9 P57 A ⑥ : le sonstiger Antrag s'ouvre rempli de son sujet (cle ma:profil_p57a, AUS)
import { ARBEITSUNFALL_SCHALTER } from "../arbeitsunfall/logic.js"; import { krankDetail } from "./krankDatumDe.js";
import { arbeitsunfallRepository } from "../arbeitsunfall/repository.js";
import KrankUnfallFeld, { KRANK_UNFALL_WAEHLEN } from "../arbeitsunfall/components/KrankUnfallFeld.jsx";   // T01 (12.11) : la case « Arbeitsunfall », derrière read_from["ma:arbeitsunfall"]


const SICHT = { krank: C2Krank, gespraech: C2Gespraech, sonstige: C2Sonst, vorschuss: C2Vorschuss };
const datumFehlerWort = (f) => (f && f.grund === "bis_vor_von" ? tt("Bis-Datum liegt vor Von-Datum.") : tt(DATUM_UNGUELTIG_TEXT) + " — " + tt(f && f.feld === "bis" ? "Bis" : "Von") + ": " + ((f && f.wert) || ""));   // audit 10.11 Urlaub m1

export default function MaC2Antrag({ typ, onClose, onSubmit }) {
  const Sicht = SICHT[typ];
  const [entwurfId] = useState(() => "a" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));
  //  Le relais est valable quelques secondes et se lit DEUX fois (initialiseur de
  //  `useState` sous StrictMode) : il n'est donc pas vidé à la lecture, il expire.
  //  AUS, ou tout autre type que « sonstige » : chaîne vide, le formulaire part blanc.
  const [textAnfang] = useState(() => (typ === "sonstige" && p57aAn() ? antragVorlageNehmen() : ""));
  const sendetRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");
  // Refus d'UN champ précis (charte premium, B 15:25Z) : le champ reçoit aria-invalid (anneau --st-gefahr, ma-c2-host.css) en plus du message #wferr ;
  // un refus global (envoi du fichier, serveur) garde #wferr seul. L'état s'efface dès qu'on retape le champ.
  const [feld, setFeld] = useState([]);
  const refuse = (msg, ...ids) => { setFeld(ids); return setFehler(msg); };
  const onFeld = (id) => setFeld((f) => (f.includes(id) ? f.filter((x) => x !== id) : f));
  useEffect(() => { if (fehler && typeof document !== "undefined") fehlerInSicht(document.getElementById("wferr")); }, [fehler]);
  const unfallAn = typ === "krank" && schalterAn(ARBEITSUNFALL_SCHALTER);
  const [unfaelle, setUnfaelle] = useState(null); const [unfall, setUnfall] = useState({ an: false, id: "" });
  useEffect(() => { if (!unfallAn) return undefined; let lebt = true; arbeitsunfallRepository.eigene().then((l) => { if (lebt) setUnfaelle(l); }, () => { if (lebt) setUnfaelle([]); }); return () => { lebt = false; }; }, [unfallAn]);
  // P005-05 : Échap ferme la feuille, comme AntragModal (Urlaub). Crochet posé avant le retour anticipé.
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const esc = (e) => { if (e.key === "Escape" || e.key === "Esc") onClose && onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  if (!Sicht) return null;

  const onAktion = ({ a }) => { if (a === "w-sheetx" || a === "w-sheet" || a === "hintergrund") onClose && onClose(); if (a === "w-sheet") zurueckMelden(); };   // A2-ma-20
  const onSenden = async (form) => {
    setFehler(""); setFeld([]);
    const { von, bis, detail, betrag, datei } = antragWerte(typ, form);
    if (typ === "krank" && !von) return refuse(tt("Bitte Datum wählen."), "wf-von");
    const dFehler = abwesenheitDatumFehler({ typ, von, bis: bis || von });
    if (dFehler) return refuse(datumFehlerWort(dFehler), dFehler.feld === "bis" ? "wf-bis" : "wf-von");
    if (von && bis && String(bis) < String(von)) return refuse(tt("Bis-Datum liegt vor Von-Datum."), "wf-bis");
    if (typ === "vorschuss" && !(+betrag > 0)) return refuse(tt(String((form.querySelector("#wf-betrag") || {}).value || "").trim() ? "Bitte Betrag als Zahl angeben, z. B. 300 oder 300,50." : "Bitte Betrag angeben."), "wf-betrag");   // revue 25 H1
    if (typ === "sonstige" && !String(detail || "").trim()) return refuse(tt("Bitte dein Anliegen beschreiben."), "wf-anl");
    if (unfallAn && unfall.an && !unfall.id) { refuse(tt(KRANK_UNFALL_WAEHLEN), "wf-unfall"); return; }
    const erstellt = new Date().toISOString();
    if (sendetRef.current) return;
    sendetRef.current = true; setBusy(true);
    let fileAtt;
    if (antragMitDatei(typ) && datei) {
      try { fileAtt = await prepFile(datei, 1400); }
      catch (err) { sendetRef.current = false; setBusy(false); return setFehler(klartextBreit(err.message)); }
    }
    try { await onSubmit(typ, {   // revue 25 H4 : un envoi qui échoue ne laisse plus le bouton verrouillé
      entwurfId, erstellt,
      von: von || undefined, bis: bis || von || undefined,
      art: undefined,
      betrag: betrag ? +betrag : undefined, fileAtt,
      grund: typ === "sonstige" ? (String(detail || "").trim() || undefined) : undefined,
      detail: typ === "krank" ? krankDetail(von, bis, detail)   // n°156b : dates DE sous la clé einreichen:krank_datum_de_1121 (AUS = la forme ISO d'hier)
        : detail || ANTRAG_LABEL[typ],
    });
    // T01 : la Krankmeldung partie, la case la lie à SA déclaration (best-effort : la Krankmeldung ne tombe jamais pour le lien).
    if (unfallAn && unfall.an && unfall.id) { try { await arbeitsunfallRepository.krankVerknuepfen(unfall.id, entwurfId); } catch (e) { console.warn("[arbeitsunfall] Krankmeldung verknüpfen", e); } }
    } catch (err) { setFehler(klartextBreit(String((err && err.message) || tt("Senden fehlgeschlagen. Bitte erneut versuchen.")))); }
    sendetRef.current = false; setBusy(false);
  };
  const blatt = <div className="ma-c2-hote ma-c2-fix" data-anker={"antrag." + typ}><Sicht onAktion={onAktion} onSenden={onSenden} fehler={fehler} fehlerFeld={feld} onFeld={onFeld} busy={busy} textAnfang={textAnfang} zusatz={unfallAn ? <KrankUnfallFeld wert={unfall} onWert={setUnfall} liste={unfaelle} /> : null} /></div>;
  return blatt;
}
