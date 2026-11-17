// ============================================================
//  17.11.2026 · HF15 — « PFLICHTANGABEN NACHTRAGEN », l'écran (LN-Management).
//  Lecture seule : la liste (pflichtListe.js) et, pour chaque Pflicht ouverte,
//  le geste qui la ferme — ouvrir le document, aller aux Kundenstammdaten,
//  aller au Wochenplan. Rien n'est écrit ici. Les numéros (Leistungsnachweis-Nr.,
//  Projekt-Nr., SAP…) restent visibles comme rappels : ils ne bloquent rien.
//  Sous read_from["ln:pflicht_liste"] = "an" ; éteint, l'écran n'existe pas.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { dokumenteListeAbfrage } from "../../../lib/dokument/listenLeser.js";
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
import { pflichtListe, pflichtGeste, PFLICHT_ARTEN } from "../pflichtListe.js";

const tag = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const zeitraumText = (z) => (z && z.von ? (z.bis && z.bis !== z.von ? `${tag(z.von)} – ${tag(z.bis)}` : tag(z.von)) : "");
const LEISE = { color: "var(--tx-muted)", fontSize: "var(--fs-sm)" };   // un texte d'accompagnement, sans la boîte de `.hint`
const oeffne = (id) => phaseCOeffnen({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: id });

export default function PflichtListe({ dokumente = undefined, onZuStammdaten = undefined, onZumPlan = undefined }) {
  const q = useQuery({ ...dokumenteListeAbfrage(), enabled: dokumente === undefined });
  const quelle = dokumente === undefined ? q.data : dokumente;
  const [art, setArt] = useState(null);
  const L = useMemo(() => pflichtListe(quelle, { art }), [quelle, art]);
  const gesamt = useMemo(() => (art ? pflichtListe(quelle).dokumente : L.dokumente), [quelle, art, L]);
  const gelesen = Array.isArray(quelle);
  const zumZiel = (geste, kasten) => (geste.ziel === "kunde" ? onZuStammdaten : geste.ziel === "plan" && onZumPlan ? () => onZumPlan(kasten) : null);
  return (
    <section className="sec" data-anker="ln-pflicht-liste">
      <div className="sec-h"><span className="sec-n">!</span>
        <span className="sec-t">{tt("PFLICHTANGABEN NACHTRAGEN")} ({gelesen ? gesamt : "…"})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Dokumente, die „zu ergänzen“ sind, weil eine Pflichtangabe fehlt. Jede Zeile nennt, was fehlt und wo es geschlossen wird. Nummern (Leistungsnachweis-Nr., Projekt-Nr., SAP) sind Hinweise und halten nichts auf.")}</div>
        {!gelesen && <div className="hint" data-anker="ln-pflicht-liste-laedt">{tt("Die Dokumente werden gelesen …")}</div>}
        {gelesen && !gesamt && <div className="hint" data-anker="ln-pflicht-liste-leer">{tt("Keine offene Pflichtangabe.")}</div>}
        {gelesen && gesamt > 0 && (
          <div className="seg" role="group" aria-label={tt("Nach Pflichtangabe filtern")} data-anker="ln-pflicht-filter" style={{ flexWrap: "wrap", marginTop: "var(--sp-2)" }}>
            <button type="button" className={art === null ? "on" : ""} aria-pressed={art === null} onClick={() => setArt(null)}>{tt("Alle")} ({gesamt})</button>
            {PFLICHT_ARTEN.filter((a) => L.arten[a]).map((a) => (
              <button type="button" key={a} className={art === a ? "on" : ""} aria-pressed={art === a} data-art={a} onClick={() => setArt(art === a ? null : a)}>
                {tt(pflichtGeste(a).titel)} ({L.arten[a]})</button>
            ))}
          </div>
        )}
        {gelesen && L.kundenOhneTyp.length > 0 && (art === null || art === "lnwTyp") && (
          <div className="kf-item" data-anker="ln-pflicht-kunden">
            <div className="kf-item-h"><b className="kf-item-t">{tt("LNW-Typ fehlt bei")} {L.kundenOhneTyp.length} {tt("Kunden")}</b><span className="grow" />
              {onZuStammdaten && <button type="button" className="btn-ghost" onClick={onZuStammdaten}>{tt("Kundenstammdaten öffnen")}</button>}</div>
            <div className="kf-item-z">{L.kundenOhneTyp.map((k) => <span key={k.kunde} className="kf-chip grau">{k.kunde} · {k.dokumente}</span>)}</div>
            <div style={LEISE}>{tt("Ein bestätigter LNW-Typ gilt für alle Leistungsnachweise dieses Kunden: sie folgen beim nächsten Durchgang des Wochenplans.")}</div>
          </div>
        )}
        <div className="kf-liste" style={{ marginTop: "var(--sp-2)" }}>
          {L.gruppen.map((g) => (
            <div key={g.kasten} className="kf-item" data-anker="ln-pflicht-kasten" data-kasten={g.kasten}>
              <div className="kf-item-h"><b className="kf-item-t">{g.kasten}</b>{g.kunde && <span className="kf-chip grau">{g.kunde}</span>}
                <span className="grow" /><span className="kf-chip grau">{g.dokumente.length} {tt(g.dokumente.length === 1 ? "Dokument" : "Dokumente")}</span></div>
              {g.dokumente.map((d) => (
                <div key={d.id} className="kf-item-z" data-anker="ln-pflicht-dokument" data-dokument={d.id} style={{ flexDirection: "column", alignItems: "stretch", gap: "var(--sp-1)" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)" }}>
                    <b>{d.vorlage}</b>{zeitraumText(d.zeitraum) && <span>{zeitraumText(d.zeitraum)}</span>}{d.version > 1 && <span className="kf-chip grau">v{d.version}</span>}
                    <span className="grow" /><button type="button" className="btn-ghost" data-anker="ln-pflicht-oeffnen" onClick={() => oeffne(d.id)}>{tt("Dokument öffnen")}</button>
                  </div>
                  {d.pflicht.map((p, i) => { const geste = pflichtGeste(p.art), ziel = zumZiel(geste, g.kasten); return (
                    <div key={p.feld + i} data-anker="ln-pflicht-angabe" data-art={p.art} style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "var(--sp-2)" }}>
                      <span className="kf-chip" title={p.grund || undefined}>{p.label}</span>
                      <span style={LEISE}>{tt(geste.text)}</span>
                      {ziel && <button type="button" className="linkbtn" onClick={ziel}>{tt(geste.ziel === "kunde" ? "→ Kundenstammdaten" : "→ Wochenplan")}</button>}
                    </div>
                  ); })}
                  {d.hinweise.length > 0 && <div style={LEISE} data-anker="ln-pflicht-hinweise">{tt("Hinweise (halten nichts auf)")}: {d.hinweise.map((h) => h.label).join(" · ")}</div>}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
