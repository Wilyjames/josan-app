// PLANSPIEL 1222 · ville-passation (K5) — l'étage « Getan ist nicht geschafft » (concept V2 §14.7) : un escalier de quatre marches.
// Chaque résultat du bâtiment est posé sur la plus haute marche PROUVÉE ; relancer ajoute une tentative, jamais une marche.
import { useState } from "react";
import { datumText, NG } from "./modell.js";

const STUFEN = [["angefragt", "Angefragt"], ["attestiert", "Angekommen"], ["antwort", "Antwort da"], ["ergebnis_geprueft", "Geprüft"]];
const FEHLT = { keine_ausfuehrung: "Noch nichts angefragt. Es fehlt jemand, der übernimmt.", angefragt: "Es fehlt: die Bestätigung, dass die Aufgabe angekommen ist.", attestiert: "Es fehlt: eine Antwort. Angekommen heißt nicht angenommen.", antwort: "Es fehlt: die Prüfung durch den, der die Aufgabe gegeben hat.", ergebnis_geprueft: "Nichts fehlt. Das Ergebnis ist geprüft." };
const B = 84, H = 30, X0 = 6, Y0 = 176, JE = 3;
const eng = (z) => z.stand === "hakt" || z.stand === "wartet" || z.fristLage === "ueberfaellig";

export default function Nachweis({ tafel }) {
  const [wahl, setWahl] = useState(null);
  if (!tafel) return <p className="vp-leise">Nachweise: {NG}.</p>;
  if (!tafel.zeilen.length) return <p className="vp-leise">In diesem Haus ist gerade nichts angefragt.</p>;
  const { zeilen, zahlen: n } = tafel, z = zeilen.find((x) => x.id === wahl) || zeilen.find(eng) || zeilen[0];
  const je = [["keine_ausfuehrung"], ...STUFEN].map(([k]) => zeilen.filter((x) => x.niveau === k));
  return (
    <div className="vp-dossier">
      <p className="vp-zeit"><b>{n.dossiers} {n.dossiers === 1 ? "Aufgabe" : "Aufgaben"}:</b> {n.angefragt} angefragt, {n.attestiert} angekommen, {n.mitAntwort} mit Antwort, {n.geschlossenMitBeleg} geprüft. {n.versuche} {n.versuche === 1 ? "Versuch" : "Versuche"}. Noch ein Versuch löst keine Aufgabe.</p>
      <div className="vp-paar">
        <div className="vp-treppe"><svg viewBox="0 0 360 228" role="group" aria-label="Treppe der Nachweise">
          <rect x="0" y={Y0} width="360" height="6" fill="#2E4A60" />
          {STUFEN.map(([k, t], i) => { const x = X0 + i * B, h = H * (i + 1), y = Y0 - h, f = i === 3 ? "#7FF0CC" : "#4C86A8"; return <g key={k}>
            <path d={`M${x} ${y}h${B}l12 -10h${-B}z`} fill={i === 3 ? "#1C5A4A" : "#2F5670"} stroke={f} strokeWidth="1" /><rect x={x} y={y} width={B} height={h} fill={i === 3 ? "#123F34" : "#17303F"} stroke={f} strokeWidth="1" />
            {i === 3 ? <path d={`M${x + B} ${y}l12 -10v${h}l-12 10z`} fill="#0B3F31" stroke={f} strokeWidth="1" /> : null}
            <text x={x + B / 2} y={y + 19} textAnchor="middle" fontSize="12" fontWeight="700" fill="#F2F7FA">{t}</text></g>; })}
          {je.map((l, s) => l.slice(0, JE).map((q, i) => { const x = (s ? X0 + (s - 1) * B + 9 : 10) + i * 25, y = s ? Y0 - H * s - 26 : Y0 + 18, an = q.id === z.id; return (
            <g key={q.id} role="button" tabIndex={0} aria-pressed={an} aria-label={`${q.titel}: ${q.text}`} data-vp-nachweis={q.id} className="vp-kiste" onClick={() => setWahl(q.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setWahl(q.id); } }}>
              <rect x={x - 3} y={y - 8} width="28" height="34" fill="transparent" /><path d={`M${x} ${y}l6 -6h16l-6 6z`} fill={eng(q) ? "#FFD08A" : "#9FEAFF"} /><path d={`M${x + 16} ${y}l6 -6v16l-6 6z`} fill="#1C4852" /><rect x={x} y={y} width="16" height="16" fill={eng(q) ? "#A9772C" : "#2F6F7E"} stroke={an ? "#FFFFFF" : "none"} strokeWidth="2.5" />
              {q.versuche > 1 ? <text x={x + 8} y={y + 13} textAnchor="middle" fontSize="12" fontWeight="700" fill="#F2F7FA">{q.versuche}</text> : null}</g>); }))}
          {je.map((l, s) => (l.length > JE ? <text key={s} x={(s ? X0 + (s - 1) * B + 9 : 10) + 74} y={(s ? Y0 - H * s - 26 : Y0 + 18) + 13} fontSize="12" fill="#F2F7FA">+{l.length - JE}</text> : null))}
          {je[0].length ? <text x="10" y={Y0 + 47} fontSize="12" fill="#C6D6E2">noch nicht auf der Treppe</text> : null}
        </svg></div>
        <aside className="vp-zimmer" data-vp-zimmer={z.id}>
          <h4>{z.titel}</h4><p className="vp-leise">{z.name}</p>
          <dl><div><dt>Belegt ist</dt><dd>{z.text}</dd></div><div><dt>Versuche</dt><dd>{z.versuche}</dd></div>{z.grund ? <div><dt>Grund</dt><dd data-eng="">{z.grund}</dd></div> : null}
            {z.frist ? <div><dt>Nächste Frist</dt><dd data-eng={z.fristLage === "ueberfaellig" ? "" : undefined}>{datumText(z.frist)}</dd></div> : null}</dl>
          <p>{FEHLT[z.niveau]}</p>
        </aside>
      </div>
    </div>
  );
}
