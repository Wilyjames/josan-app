// A4 (24.12.2026) — « Beleg selbst eintragen » vom Zwilling aus : dasselbe Blatt wie beim Kraftstoff (BelegStellvertretend.jsx), über der offenen Seite. Es schreibt selbst, mit seinem Protokoll ; hier nur das Öffnen und die Antwort.
import { createRoot } from "react-dom/client";
import { BelegStellvertretendDialog } from "./components/BelegStellvertretend.jsx";

/** → { ok } ; ok:false : ohne Speichern geschlossen, `text` nennt den letzten Fehler. */
export function belegSelbstEintragen({ anfrage, repo, wer }) {
  return new Promise((fertig) => {
    const ort = document.createElement("div"); ort.dataset.anker = "kraftstoff.beleg-selbst"; document.body.appendChild(ort); const w = createRoot(ort); let fehler = "", fest = false;
    const zu = (ok) => { if (fest) return; fest = true; setTimeout(() => { try { w.unmount(); } catch { /* schon weg */ } ort.remove(); }, 0); fertig(ok ? { ok: true } : { ok: false, text: fehler || "Nicht gespeichert. Der Beleg fehlt weiter." }); };
    w.render(<BelegStellvertretendDialog a={anfrage} optionen={[anfrage]} repo={repo} wer={wer} toast={(t) => { fehler = String(t || ""); }} onFertig={() => zu(true)} onClose={() => zu(false)} />);
  });
}
