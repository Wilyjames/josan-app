import { matArtikelCode } from "../material/logic.js"; import { berlinDatum } from "../../lib/dates.js";

const kurzTag = (iso) => { const d = iso ? new Date(iso) : null; return d && !isNaN(d.getTime()) ? d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit" }) : ""; };
// AUTO — conversion brute de maquettes/ma-mitarbeiter-app.html (coord/uebergabe),
// feuille « mtBs » (onglet material), 390×844, par scripts/maquette/blatt-zu-jsx.cjs.
// NE PAS ÉDITER À LA MAIN : relancer le script. Les données réelles se branchent ailleurs.
export default function MaterialBlattBs({ mein = [], artikelVon = () => null, onArt, onScan, onClose }) {
  const gruppen = [];
  for (const m of mein) {
    let g = gruppen.find((x) => x.baustelle === m.baustelle);
    if (!g) { g = { baustelle: m.baustelle || "–", titel: "", items: [] }; gruppen.push(g); }
    g.items.push(m);
  }
  return (
    <>
      <div className="mx-sh-h">
        <span className="mx-tic" style={{ "--c": "var(--mx-gold-tief)", "--c-s": "var(--akzent-weich)" }}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 21h18M5 21V8.5l7-4.5 7 4.5V21" />
            <path d="M9.5 21v-5h5v5M9 11h.01M15 11h.01" />
          </svg>
        </span>
        <span>
          <b>
            {"Material nach Baustelle"}
          </b>
          <small>
            {mein.length + (mein.length === 1 ? " Position · " : " Positionen · ") + gruppen.length + (gruppen.length === 1 ? " Baustelle" : " Baustellen")}
          </small>
        </span>
        <button className="mx-x mxb3-x" data-a="close" aria-label="Schließen" onClick={onClose}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="mx-sh-b">
        {gruppen.map((g) => (
          <div className="mx-wk-s" key={g.baustelle}>
            <h4>
              {g.baustelle + " "}
              <small>
                {g.titel}
              </small>
            </h4>
            <div className="mx-rows">
              {g.items.map((m) => { const a = artikelVon(m.artikelId); return (
                <button className="mx-row" data-a="mtArt" key={m.artikelId + "|" + m.baustelle} onClick={() => onArt && onArt(m.artikelId)}>
                  <span className="mx-ri">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
                  <path d="M3 8l9 5 9-5M12 13v8" />
                </svg>
                  </span>
                  <span className="mx-tx">
                    <b>
                      {m.name + " · " + m.menge + " " + ((a && a.einheit) || m.einheit || "Stück")}
                    </b>
                    <small>
                      {[a ? matArtikelCode(a) : m.artikelId && m.artikelId !== "undefined" ? m.artikelId : "ohne Nummer", m.seit && "seit " + kurzTag(m.seit), m.rueckgabeBis && "zurück bis " + berlinDatum(m.rueckgabeBis)].filter(Boolean).join(" · ")}
                    </small>
                  </span>
                  <svg className="mx-i mx-chev" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
                </button>
              ); })}
            </div>
          </div>
        ))}
      </div>
      <div className="mx-sh-f">
        <button className="mx-btn line" data-a="close" onClick={onClose}>
          {"Schließen"}
        </button>
        {onScan ? <button className="mx-btn gold" data-a="mtScan" onClick={onScan}>{/* AUDIT2-1113 A2-ma-22 : sans scanner (Nur-Ansicht), pas de bouton */}
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7.5h3l1.5-2.5h7L17 7.5h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          {"QR-Code scannen"}
        </button> : null}
      </div>
    </>
  );
}
