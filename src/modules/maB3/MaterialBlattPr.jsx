// AUTO — conversion brute de maquettes/ma-mitarbeiter-app.html (coord/uebergabe),
// feuille « mtPr » (onglet material), 390×844, par scripts/maquette/blatt-zu-jsx.cjs.
// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs.
import { artikelNameOder, mengeOder } from "../material/materialName.js";
export default function MaterialBlattPr({ offen = [], entschieden = [], artikelVon = () => null, berlinZeit = (t) => String(t || ""), onArt, onJump, onClose }) {
  return (
    <>
      <div className="mx-sh-h">
        <span className="mx-tic" style={{ "--c": "var(--mx-gold-tief)", "--c-s": "var(--akzent-weich)" }}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="18" height="4.5" rx="1" />
            <path d="M5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5M10 12.5h4" />
          </svg>
        </span>
        <span>
          <b>
            {"Rückgaben in Prüfung"}
          </b>
          <small>
            {"Die Materialwirtschaft prüft Foto und Zustand"}
          </small>
        </span>
        <button className="mx-x mxb3-x" data-a="close" aria-label="Schließen" onClick={onClose}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="mx-sh-b">
        <div className="mx-wk-s hl">
          <h4>
            {"In Prüfung (" + offen.length + ")"}
          </h4>
          {offen.length === 0 ? <div className="mx-none sm">
            {"Gerade ist keine Rückgabe in Prüfung."}
          </div> : <div className="mx-rows">
            {offen.map((x) => { const a = artikelVon(x.artikelId); return (
              <button className="mx-row" data-a="mtArt" key={x.id} onClick={() => onArt && onArt(x.artikelId)}>
                <span className="mx-ri o">
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="4.5" rx="1" />
                  <path d="M5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5M10 12.5h4" />
                </svg>
                </span>
                <span className="mx-tx">
                  <b>
                    {artikelNameOder(a, x.artikelId) + " · " + mengeOder(x.menge, a && a.einheit)}
                  </b>
                  <small>
                    {berlinZeit(x.ts) + " · " + (x.baustelle || "—") }
                  </small>
                </span>
                <span className="mx-mst o">
                  {"in Prüfung"}
                </span>
              </button>
            ); })}
          </div>}
        </div>
        <div className="mx-wk-s">
          <h4>
            {"Zuletzt entschieden"}
          </h4>
          <div className="mx-rows">{entschieden.length === 0 && <div className="mx-none sm">{"In den letzten 7 Tagen wurde nichts entschieden."}</div>}
            {entschieden.map((x) => { const a = artikelVon(x.artikelId); return (
              <button className="mx-row" data-a="mtArt" key={x.id} onClick={() => onArt && onArt(x.artikelId)}>
                <span className={"mx-ri " + (x.status === "abgelehnt" ? "r" : "g")}>
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="4.5" rx="1" />
                  <path d="M5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5M10 12.5h4" />
                </svg>
                </span>
                <span className="mx-tx">
                  <b>
                    {artikelNameOder(a, x.artikelId) + " · " + mengeOder(x.menge, a && a.einheit)}
                  </b>
                  <small>
                    {berlinZeit(x.ts) + " · " + (x.baustelle || "—") + (x.pruefNotiz ? " · " + x.pruefNotiz : "")}
                  </small>
                </span>
                <span className={"mx-mst " + (x.status === "abgelehnt" ? "r" : "g")}>
                  {x.status === "abgelehnt" ? "abgelehnt" : "akzeptiert"}
                </span>
              </button>
            ); })}
          </div>
        </div>
      </div>
      <div className="mx-sh-f">
        <button className="mx-btn line" data-a="close" onClick={onClose}>
          {"Schließen"}
        </button>
        <button className="mx-btn gold" data-a="mtJump" onClick={onJump}>
          {"Noch bei mir"}
        </button>
      </div>
    </>
  );
}
