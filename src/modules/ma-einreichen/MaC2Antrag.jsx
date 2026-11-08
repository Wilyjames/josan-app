// Les formulaires Einreichen de la palette (Krank, Gespräch, Sonstige, Vorschuss),
// montés par App.jsx à la place de AntragModal (même ligne, même repli, mêmes props).
// La logique est celle de AntragModal.ok (App.jsx), reprise À L'IDENTIQUE : mêmes
// contrôles, même identité de brouillon (entwurfId née avec le formulaire), même
// verrou par ref, même prepFile 1400 px, même payload vers onSubmit (= submit d'App).
// Aucune lecture d'identité ici : onSubmit garde ses gardes viewAs.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tt } from "../../i18n.js";
import { prepFile } from "../../lib/files.js";
import { fehlerInSicht } from "../../lib/fehlerInSicht.js";
import { abwesenheitDatumFehler, DATUM_UNGUELTIG_TEXT } from "../abwesenheit/logic.js";
import { C2Krank, C2Gespraech, C2Sonst, C2Vorschuss } from "./MaC2Einreichen.jsx";
import { ANTRAG_LABEL, antragWerte } from "./ma-c2-verdrahtung.js";
import "./ma-c2-host.css";

const SICHT = { krank: C2Krank, gespraech: C2Gespraech, sonstige: C2Sonst, vorschuss: C2Vorschuss };
const datumFehlerWort = (f) => tt(DATUM_UNGUELTIG_TEXT) + " — " + tt(f && f.feld === "bis" ? "Bis" : "Von") + ": " + ((f && f.wert) || "");

export default function MaC2Antrag({ typ, onClose, onSubmit }) {
  const Sicht = SICHT[typ];
  const [entwurfId] = useState(() => "a" + Date.now() + "-" + Math.random().toString(36).slice(2, 8));
  const sendetRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [fehler, setFehler] = useState("");
  useEffect(() => { if (fehler && typeof document !== "undefined") fehlerInSicht(document.getElementById("wferr")); }, [fehler]);
  if (!Sicht) return null;

  const onAktion = ({ a }) => { if (a === "w-sheetx" || a === "w-sheet" || a === "hintergrund") onClose && onClose(); };
  const onSenden = async (form) => {
    setFehler("");
    const { von, bis, detail, betrag, datei } = antragWerte(typ, form);
    if (typ === "krank" && !von) return setFehler(tt("Bitte Datum wählen."));
    const dFehler = abwesenheitDatumFehler({ typ, von, bis: bis || von });
    if (dFehler) return setFehler(datumFehlerWort(dFehler));
    if (von && bis && String(bis) < String(von)) return setFehler(tt("Bis-Datum liegt vor Von-Datum."));
    if (typ === "vorschuss" && !(+betrag > 0)) return setFehler(tt("Bitte Betrag angeben."));
    if (typ === "sonstige" && !String(detail || "").trim()) return setFehler(tt("Bitte dein Anliegen beschreiben."));
    const erstellt = new Date().toISOString();
    if (sendetRef.current) return;
    sendetRef.current = true; setBusy(true);
    let fileAtt;
    if ((typ === "krank" || typ === "sonstige") && datei) {
      try { fileAtt = await prepFile(datei, 1400); }
      catch (err) { sendetRef.current = false; setBusy(false); return setFehler(err.message); }
    }
    await onSubmit(typ, {
      entwurfId, erstellt,
      von: von || undefined, bis: bis || von || undefined,
      art: undefined,
      betrag: betrag ? +betrag : undefined, fileAtt,
      grund: typ === "sonstige" ? (String(detail || "").trim() || undefined) : undefined,
      detail: typ === "krank" ? `Krank ${von}${bis && bis !== von ? " – " + bis : ""}${detail ? " · " + detail : ""}`
        : detail || ANTRAG_LABEL[typ],
    });
    sendetRef.current = false; setBusy(false);
  };
  const blatt = <div className="maapp ma-c2-portal" data-anker={"antrag." + typ}><Sicht onAktion={onAktion} onSenden={onSenden} fehler={fehler} busy={busy} /></div>;
  return typeof document === "undefined" ? blatt : createPortal(blatt, document.body);
}
