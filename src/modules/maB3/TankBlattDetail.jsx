import { euro } from "../../lib/format.js";
import { tankSatz } from "../ma-design/infoSatz.js"; import { werkstattText } from "./werkstattText.js"; import { belegModus } from "./tankBeleg.js";
import { anfrageFrise, anfrageTitel, anfrageBetrag } from "../kraftstoff/tankHeld.js";
import { anfrageZeitpunkt, belegFehlt, routenPunkte, notizFuerMa } from "../kraftstoff/logic.js";
// AUTO — conversion brute de maquettes/ma-mitarbeiter-app.html (coord/uebergabe),
// feuille « tkDet » (onglet tank), 390×844, par scripts/maquette/blatt-zu-jsx.cjs.
// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs.
export default function TankBlattDetail({ anfrage: a, fahrzeug = null, onClose, onTeam, onBeleg, akte = null }) {
  const frise = anfrageFrise(a.status);
  const labels = { eingereicht: a.offlineWartend ? "⏳ wartet auf Netz" : "eingereicht", angenommen: "angenommen", beleg_erhalten: "Beleg erhalten", ...(a.belegWartet ? { "Beleg erhalten": "⏳ Beleg wartet auf Netz" } : {}), abgeschlossen: "abgeschlossen", abgelehnt: "abgelehnt" };
  const punkte = routenPunkte(a.entwurf || a).filter((x) => x.adresse);
  const betrag = anfrageBetrag(a);
  const fehlt = belegFehlt(a);
  const zeit = anfrageZeitpunkt(a);
  return (
    <>
      <div className="mx-sh-h">
        <span className="mx-tic" style={{ "--c": "var(--st-warn)", "--c-s": "var(--st-warn-fl)" }}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 9h2a2 2 0 0 1 2 2v5.5a1.5 1.5 0 0 0 3 0V8l-3-3M7 7h5" />
          </svg>
        </span>
        <span>
          <b>
            {(a.nummer ? a.nummer + " · " : "") + anfrageTitel(a)}
          </b>
          <small>
            {zeit && !isNaN(new Date(zeit).getTime()) ? new Date(zeit).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit" }) : ""}
          </small>
        </span>
        <button className="mx-x mxb3-x" data-a="close" aria-label="Schließen" onClick={onClose}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="mx-sh-b">
        <div className="mx-tkst">
          {frise.schritte.map((k, n) => (
            <span className={n <= frise.aktiv ? "mx-on" : ""} key={k}>
              <i />
              {labels[k] || k}
            </span>
          ))}
        </div>
        {tankSatz(a) && <p className="mx-lead" data-testid="mx-tk-info">{tankSatz(a)}</p>}
        {a.status === "abgelehnt" && a.ablehnungsgrund && <p className="mx-lead" data-testid="mx-tk-grund">{"Grund: " + a.ablehnungsgrund}</p>}
        <div className="mx-nk-sum" style={{ flexShrink: 0 }}>{/* M9 (02.12) css-hotfix P1 : .mx-sh-b est une colonne flex qui défile, .mx-nk-sum a overflow:hidden → sans flexShrink:0 la boîte s'écrase et coupe son texte */}
          {punkte.length > 0 && <div>
            <small>
              {"Strecke"}
            </small>
            {punkte.map((x, n) => (
              <b key={n}>
                {(n > 0 ? "→ " : "") + x.adresse}
              </b>
            ))}
          </div>}
          {fahrzeug && (fahrzeug.kennzeichen || fahrzeug.name) && <div>
            <small>
              {"Fahrzeug"}
            </small>
            <b>
              {[fahrzeug.kennzeichen, fahrzeug.name].filter(Boolean).join(" · ")}
            </b>
          </div>}
          {a.besonderheit && (werkstattText(a) || a.besonderheitGrund) && <div>
            <small>
              {"Wofür"}
            </small>
            <b>
              {"Besonderheit · " + (a.besonderheitGrund || "Werkstatt")}
            </b>
            {werkstattText(a) && <span>
              {werkstattText(a)}
            </span>}
          </div>}
          {betrag != null && <div className="mx-on">
            <small>
              {(a.status === "abgelehnt" ? "Abgelehnt" : "✓ Freigegeben")}
            </small>
            <b>
              {euro(betrag)}
            </b>
            {notizFuerMa(a.bearbeitungNotiz) && <span>
              {notizFuerMa(a.bearbeitungNotiz)}
            </span>}
          </div>}
        </div>
        {fehlt && <div className="mx-sd-warn sm">
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
            <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
          </svg>
          <span>
            {"Tankbeleg fehlt — bitte Foto + Betrag einreichen. Der Beleg geht in Team zu dieser Anfrage."}
          </span>
        </div>}
        {akte /* 09.11 APRÈS-A (parité 3) : le Beleg envoyé, rouvrable, et ses réouvertures (TankBelegAkte, branché par TankMa) */}
      </div>
      <div className="mx-sh-f">
        <button className="mx-btn line" data-a="chatOpen" onClick={onTeam}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6z" />
            <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
          </svg>
          {"Nachrichten zum Tankbeleg"}
        </button>
        {belegModus(a) && <button className="mx-btn gold" data-a="tkBeleg" onClick={() => onBeleg && onBeleg(a.id)}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 2.5v19l2.5-1.6 2.5 1.6 2-1.6 2 1.6 2.5-1.6 2.5 1.6v-19l-2.5 1.6L14 2.5l-2 1.6-2-1.6-2.5 1.6z" />
            <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
          </svg>
          {"Beleg senden"}
        </button>}
      </div>
    </>
  );
}
