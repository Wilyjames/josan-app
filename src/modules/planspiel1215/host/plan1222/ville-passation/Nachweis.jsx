// PLANSPIEL 1222 · ville-passation (K5) — l'étage « Getan ist nicht geschafft » (concept V2 §14.7) : un escalier de quatre marches.
// Chaque résultat du bâtiment est posé sur la plus haute marche PROUVÉE ; relancer ajoute une tentative, jamais une marche.
// Certains métiers ont leur propre escalier (échange, covoiturage, Leistungsnachweis, carburant : fach.js), lu à l'ouverture.
import { useEffect, useState } from "react";
import { datumText, NG } from "./modell.js";
import { FACH, FACH_JE_PROFIL } from "./fach.js";

const ALLG = ["Angefragt", "Angekommen", "Antwort da", "Geprüft"], NIVEAU = ["keine_ausfuehrung", "angefragt", "attestiert", "antwort", "ergebnis_geprueft"];
const FEHLT = ["Noch nichts angefragt. Es fehlt jemand, der übernimmt.", "Es fehlt: die Bestätigung, dass die Aufgabe angekommen ist.", "Es fehlt: eine Antwort. Angekommen heißt nicht angenommen.", "Es fehlt: die Prüfung durch den, der die Aufgabe gegeben hat.", "Nichts fehlt. Das Ergebnis ist geprüft."];
const B = 84, H = 30, X0 = 6, Y0 = 176, JE = 3;

/** Un escalier : `stufen` = quatre mots ; `zeilen` = [{ id, titel, stufe 0..4, text, eng, versuche? }]. */
export function Treppe({ stufen, nie = [], zeilen, wahl, waehlen, titel }) {
  const [seite, setSeite] = useState({});
  return (
    <div className="vp-treppe"><svg viewBox="0 0 360 228" role="group" aria-label={titel}>
      <rect x="0" y={Y0} width="360" height="6" fill="#2E4A60" />
      {stufen.map((t, i) => { const x = X0 + i * B, h = H * (i + 1), y = Y0 - h, f = i === 3 ? "#7FF0CC" : "#4C86A8"; const ng = nie.includes(i); return <g key={t} opacity={ng ? 0.55 : undefined} data-ng={ng ? "" : undefined}>
        <path d={`M${x} ${y}h${B}l12 -10h${-B}z`} fill={i === 3 ? "#1C5A4A" : "#2F5670"} stroke={f} strokeWidth="1" /><rect x={x} y={y} width={B} height={h} fill={i === 3 ? "#123F34" : "#17303F"} stroke={f} strokeWidth="1" />
        {i === 3 ? <path d={`M${x + B} ${y}l12 -10v${h}l-12 10z`} fill="#0B3F31" stroke={f} strokeWidth="1" /> : null}
        <text x={x + B / 2} y={y + 19} textAnchor="middle" fontSize="12" fontWeight="700" fill="#F2F7FA">{t}</text>{ng ? <text x={x + B / 2} y={y + 35} textAnchor="middle" fontSize="11" fill="#F2F7FA">{NG}</text> : null}</g>; })}
      {[0, 1, 2, 3, 4].map((s) => { const l = zeilen.filter((x) => x.stufe === s); if (!l.length) return null;
        const ab = (seite[s] || 0) % l.length, x0 = s ? X0 + (s - 1) * B + 9 : 10, y = s ? Y0 - H * s - 26 : Y0 + 18, rest = l.length - JE; // garde:null-ok page 0 tant que rien n'est tourné
        const weiter = () => setSeite({ ...seite, [s]: ab + JE >= l.length ? 0 : ab + JE });
        return <g key={s}>{l.slice(ab, ab + JE).map((q, i) => { const x = x0 + i * 22, an = q.id === wahl; return (
          <g key={q.id} role="button" tabIndex={0} aria-pressed={an} aria-label={`${q.titel}: ${q.text}`} data-vp-nachweis={q.id} className="vp-kiste" onClick={() => waehlen(q.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); waehlen(q.id); } }}>
            <rect x={x - 3} y={y - 10} width="22" height="34" fill="transparent" /><path d={`M${x} ${y}l5 -5h14l-5 5z`} fill={q.eng ? "#FFD08A" : "#9FEAFF"} /><path d={`M${x + 14} ${y}l5 -5v14l-5 5z`} fill={q.eng ? "#76521B" : "#1C4852"} /><rect x={x} y={y} width="14" height="14" fill={q.eng ? "#A9772C" : "#2F6F7E"} stroke={an ? "#FFFFFF" : "none"} strokeWidth="2.5" />
            {q.versuche > 1 ? <text x={x + 7} y={y + 11} textAnchor="middle" fontSize="11" fontWeight="700" fill="#F2F7FA">{q.versuche}</text> : null}</g>); })}
          {rest > 0 ? <g role="button" tabIndex={0} className="vp-kiste" aria-label={`Weitere zeigen, ${l.length} insgesamt`} data-vp-mehr={s} onClick={weiter} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); weiter(); } }}><rect x={x0 + 14} y={y - 30} width="40" height="18" rx="9" fill="#0A1823" stroke="#9FEAFF" /><text x={x0 + 34} y={y - 17} textAnchor="middle" fontSize="11" fontWeight="700" fill="#F2F7FA">+{rest} ›</text></g> : null}</g>; })}
      {zeilen.some((x) => x.stufe === 0) ? <text x="10" y={Y0 + 47} fontSize="12" fill="#C6D6E2">noch nicht auf der Treppe</text> : null}
    </svg></div>
  );
}
function Paar({ stufen, nie, zeilen, titel, kopf, fiche }) {
  const [wahl, setWahl] = useState(null), z = zeilen.find((x) => x.id === wahl) || zeilen.find((x) => x.eng) || zeilen[0];
  return <><p className="vp-zeit">{kopf}</p><div className="vp-paar"><Treppe stufen={stufen} nie={nie} zeilen={zeilen} wahl={z.id} waehlen={setWahl} titel={titel} /><aside className="vp-zimmer" data-vp-zimmer={z.id}>{fiche(z)}</aside></div></>;
}
const allgemein = (t) => t.zeilen.map((z) => ({ ...z, stufe: NIVEAU.indexOf(z.niveau), eng: z.stand === "hakt" || z.stand === "wartet" || z.fristLage === "ueberfaellig" }));

function Aufgaben({ tafel }) {
  if (!tafel) return <p className="vp-leise">Nachweise: {NG}.</p>;
  if (!tafel.zeilen.length) return <p className="vp-leise">In diesem Haus ist gerade nichts angefragt.</p>;
  const n = tafel.zahlen;
  return <Paar stufen={ALLG} zeilen={allgemein(tafel)} titel="Treppe der Aufgaben" kopf={<><b>{n.dossiers} {n.dossiers === 1 ? "Aufgabe" : "Aufgaben"}:</b> {n.angefragt} angefragt, {n.attestiert} angekommen, {n.mitAntwort} mit Antwort, {n.geschlossenMitBeleg} geprüft. {n.versuche} {n.versuche === 1 ? "Versuch" : "Versuche"}. Noch ein Versuch löst keine Aufgabe.</>}
    fiche={(z) => <><h4>{z.titel}</h4><p className="vp-leise">{z.name}</p><dl><div><dt>Belegt ist</dt><dd>{z.text}</dd></div><div><dt>Versuche</dt><dd>{z.versuche}</dd></div>{z.grund ? <div><dt>Grund</dt><dd data-eng="">{z.grund}</dd></div> : null}
      {z.frist ? <div><dt>Nächste Frist</dt><dd data-eng={z.fristLage === "ueberfaellig" ? "" : undefined}>{datumText(z.frist)}</dd></div> : null}<div><dt>Nächste Erinnerung</dt><dd>{NG}. Den Tag gibt der Server hier noch nicht heraus.</dd></div></dl><p>{FEHLT[z.stufe]}</p></>} />;
}
export function Fach({ fach, art }) {
  const F = FACH[art];
  if (!fach) return <p className="vp-leise">{F.titel}: wird gelesen …</p>;
  if (!fach.recht) return <p className="vp-leise">{F.titel}: Dein Profil darf das hier nicht sehen.</p>;
  if (!fach.zeilen) return <p className="vp-leise">{F.titel}: {NG}.</p>;
  if (!fach.zeilen.length) return <p className="vp-leise">{F.titel}: gerade ist nichts da.</p>;
  const n = [1, 2, 3, 4].map((s) => fach.zeilen.filter((z) => z.stufe >= s).length);
  return <>{F.warum ? <p className="vp-leise" data-vp-warum={art}>{F.warum}</p> : null}<Paar stufen={F.stufen} nie={F.nie} zeilen={fach.zeilen} titel={`Treppe: ${F.titel}`} kopf={<><b>{fach.zeilen.length} gelesen:</b> {F.stufen.map((s, i) => F.nie.includes(i) ? `${s}: ${NG}` : `${s} ${n[i]}`).join(", ")}.</>}
    fiche={(z) => <><h4>{z.titel}</h4><dl><div><dt>Belegt ist</dt><dd data-eng={z.eng ? "" : undefined}>{z.text}</dd></div></dl><p>{z.fehlt}</p></>} /></>;
}
/** `fachLaden()` → fachLesen ; appelé seulement quand l'escalier du métier est ouvert. */
export default function Nachweis({ tafel, profil = null, fachLaden = null, start = null }) {
  const art = FACH_JE_PROFIL[profil] && FACH_JE_PROFIL[profil].art, [zeige, setZeige] = useState(start || "aufgaben"), [fach, setFach] = useState(null);
  useEffect(() => { if (zeige !== "fach" || !fachLaden) return undefined; let da = true; fachLaden().then((r) => { if (da) setFach(r); }, () => { if (da) setFach({ recht: true, zeilen: null }); }); return () => { da = false; }; }, [zeige, fachLaden]);
  return <div className="vp-doss">
    {art ? <div className="vp-lift" role="group" aria-label="Welche Treppe">{[["aufgaben", "Aufgaben"], ["fach", FACH[art].titel]].map(([k, t]) => <button type="button" key={k} aria-pressed={zeige === k} data-vp-treppe={k} onClick={() => setZeige(k)}>{t}</button>)}</div> : null}
    {zeige === "fach" && art ? <Fach fach={fach} art={art} /> : <Aufgaben tafel={tafel} />}
  </div>;
}
