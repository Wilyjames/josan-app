// ============================================================
//  17.11.2026 · HF15 — « PFLICHTANGABEN NACHTRAGEN », l'écran (LN-Management).
//  Lecture seule : la liste (pflichtListe.js) et, pour chaque Pflicht ouverte,
//  le geste qui la ferme — ouvrir le document, aller aux Kundenstammdaten,
//  aller au Wochenplan. Aucun document n'est écrit ici. Les numéros (Leistungsnachweis-Nr.,
//  Projekt-Nr., SAP…) restent visibles comme rappels : ils ne bloquent rien.
//  Sous read_from["ln:pflicht_liste"] = "an" ; éteint, l'écran n'existe pas.
//  HF16 : quand l'hôte passe `setStammdaten` (sous-clé ln:pflicht_liste_typ + droit des Betriebsregeln), le LNW-Typ
//  d'un Kunde se confirme sur place, en deux temps (choisir, puis « Bestätigen ») : une fiche des Kundenstammdaten.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js"; import { erstNachAntwort } from "../erstNachAntwort.js";
import { dokumenteListeAbfrage, useVolleDokumente } from "../../../lib/dokument/listenLeser.js";
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
import { pflichtListe, pflichtGeste, PFLICHT_ARTEN, kundenTypSetzen, pflichtArt, brauchtFiche, projektVorbereitet, istProjektVorbereitet } from "../pflichtListe.js";
import { PROJEKT_ZUSTAND } from "../lnProjektPostfach.js"; import { useBueroProjekte } from "../useBueroProjekte.js"; import PlanAbgleich from "./PlanAbgleich.jsx";
import { kundeEntscheidung, LNW_TYPEN_MIT_MUSTER, LNW_TYP_LABEL } from "../../../lib/kunden.js";

const tag = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
const zeitraumText = (z) => (z && z.von ? (z.bis && z.bis !== z.von ? `${tag(z.von)} – ${tag(z.bis)}` : tag(z.von)) : "");
const LEISE = { color: "var(--tx-muted)", fontSize: "var(--fs-sm)" };   // un texte d'accompagnement, sans la boîte de `.hint`
/** Les fiches lues entières (sous tables, la liste n'a que des têtes) : celles à qui il manque le Kunde, et celles que le plan peut compléter. */
const brauchtGanz = (d) => brauchtFiche(d) || istProjektVorbereitet(d) || (!!d && (d.zuErgaenzen || []).some((z) => z && !z.quittung && pflichtArt(z) === "zeit"));
const oeffne = (id) => phaseCOeffnen({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: id });

export default function PflichtListe({ dokumente = undefined, onZuStammdaten = undefined, onZumPlan = undefined, stammdaten = undefined, setStammdaten = undefined, toast = undefined, plan = undefined, drole = "" }) {
  const [wahl, setWahl] = useState(null);   // { kunde, typ } en attente de confirmation
  const [refus, setRefus] = useState("");
  const bestaetigen = () => {
    if (!wahl || !setStammdaten) return;
    const r = kundenTypSetzen(stammdaten, wahl.kunde, wahl.typ);
    if (r.refus) { setRefus(r.refus.text || tt("Der LNW-Typ konnte nicht gespeichert werden.")); return; }
    setRefus(""); const lauf = setStammdaten(r.stammdaten); setWahl(null);
    erstNachAntwort(lauf, toast, `✓ ${wahl.kunde} · ${tt(LNW_TYP_LABEL[wahl.typ] || wahl.typ)} · ${tt("Kundenstammdaten gespeichert")}`, "app:stammdaten");   // A1 23.12 : après la réponse du serveur
  };
  const q = useQuery({ ...dokumenteListeAbfrage(), enabled: dokumente === undefined });
  const koepfe = dokumente === undefined ? q.data : dokumente;
  // Sous tables la liste est faite de têtes, sans le nom du Kunde : les pièces « LNW-Typ » sont lues entières ; en attendant, les têtes.
  const voll = useVolleDokumente(koepfe, brauchtGanz);
  const ganz = voll || koepfe;
  const quelle = useMemo(() => (Array.isArray(ganz) ? ganz.filter((d) => !istProjektVorbereitet(d)) : ganz), [ganz]);   // les LN de projets ont leur propre carte, au-dessus : chacun une seule fois
  const [art, setArt] = useState(null);
  const L = useMemo(() => pflichtListe(quelle, { art }), [quelle, art]);
  const gesamt = useMemo(() => (art ? pflichtListe(quelle).dokumente : L.dokumente), [quelle, art, L]);
  const gelesen = Array.isArray(quelle);
  const bueroProjekte = useBueroProjekte();
  const vorbereitet = useMemo(() => projektVorbereitet(ganz, bueroProjekte), [ganz, bueroProjekte]);   // 24.12 (Chef) : les LN préparés des projets, là où ils étaient
  const fiche = useMemo(() => new Map((Array.isArray(ganz) ? ganz : []).map((d) => [d && d.id, d])), [ganz]);
  /** Les manques d'un LN ; ceux que le Wochenplan sait fermer cèdent la place à son heure et à son geste (PlanAbgleich). */
  const mitPlan = (d, von, kasten, zeile, nurZeit) => <PlanAbgleich dok={fiche.get(d.id)} data={plan} bueroProjekte={bueroProjekte} drole={drole} toast={toast} nurZeit={nurZeit} onZumPlan={onZumPlan ? () => onZumPlan(kasten, von) : null}
    fehlt={(noch) => d.pflicht.filter(noch).map(zeile)} />;
  const zumZiel = (geste, kasten, von = null) => (geste.ziel === "kunde" ? onZuStammdaten : geste.ziel === "plan" && onZumPlan ? () => onZumPlan(kasten, von) : null);
  return (<>
    {vorbereitet.length > 0 && <section className="sec" data-anker="ln-projekte-vorbereitet">
      <div className="sec-h"><span className="sec-n">LN</span><span className="sec-t">{tt("VORBEREITETE LEISTUNGSNACHWEISE DER PROJEKTE")} ({vorbereitet.length})</span></div>
      <div className="sec-b ganz-buero"><div className="kf-liste ganz-buero">
        {vorbereitet.map((d) => (
          <div key={d.id} className="kf-item" data-anker="ln-projekt-vorbereitet" data-dokument={d.id}>
            <div className="kf-item-h"><b className="kf-item-t">{d.baustelle}</b>{d.kunde && <span className="kf-chip grau">{d.kunde}</span>}
              <span className="grow" /><span className={"kf-chip " + PROJEKT_ZUSTAND[d.zustand].ton}>{tt(PROJEKT_ZUSTAND[d.zustand].label)}</span></div>
            <div className="kf-item-z" style={{ flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)" }}>
              {d.nummer && <b>{d.nummer}</b>}{zeitraumText(d.zeitraum) && <span>{zeitraumText(d.zeitraum)}</span>}{d.projekt && d.projekt !== d.baustelle && <span style={LEISE}>{d.projekt}</span>}
              {d.version > 1 && <span className="kf-chip grau">v{d.version}</span>}
              <span className="grow" /><button type="button" className="btn-ghost" data-anker="ln-projekt-oeffnen" onClick={() => oeffne(d.id)}>{tt("Dokument öffnen")}</button>
            </div>
            {mitPlan(d, d.zeitraum && d.zeitraum.von, d.baustelle, (p, i) => { const geste = pflichtGeste(p.art), ziel = zumZiel(geste, d.baustelle, d.zeitraum && d.zeitraum.von); return (
              <div key={p.feld + i} data-anker="ln-projekt-fehlt" data-art={p.art} style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "var(--sp-2)" }}>
                <span className="kf-chip orange" title={p.grund || undefined}>{tt("Fehlt")}: {p.label}</span><span style={LEISE}>{tt(geste.text)}</span>
                {ziel && <button type="button" className="linkbtn" onClick={ziel}>{tt(geste.ziel === "kunde" ? "→ Kundenstammdaten" : "→ Wochenplan")}</button>}</div>); })}
            {d.offen.length > 0 && <div style={LEISE} data-anker="ln-projekt-offen">{tt("Noch leer (hält nichts auf)")}: {d.offen.join(" · ")}</div>}
          </div>))}
      </div></div>
    </section>}
    <section className="sec" data-anker="ln-pflicht-liste">
      <div className="sec-h"><span className="sec-n">!</span>
        <span className="sec-t">{tt("PFLICHTANGABEN NACHTRAGEN")} ({gelesen ? gesamt : "…"})</span></div>
      <div className="sec-b ganz-buero">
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
            {!setStammdaten && <div className="kf-item-z">{L.kundenOhneTyp.map((k) => <span key={k.kunde} className="kf-chip grau">{k.kunde} · {k.dokumente}</span>)}</div>}
            {setStammdaten && L.kundenOhneTyp.map((k) => { const e = kundeEntscheidung(stammdaten, k.kunde), offen = wahl && wahl.kunde === k.kunde; return (
              <div key={k.kunde} className="kf-item-z" data-anker="ln-pflicht-kunde" data-kunde={k.kunde} style={{ flexWrap: "wrap", alignItems: "center", gap: "var(--sp-2)" }}>
                <b>{k.kunde}</b><span className="kf-chip grau">{k.dokumente} {tt(k.dokumente === 1 ? "Dokument" : "Dokumente")}</span><span className="grow" />
                {e.geregelt && <span className="kf-chip" data-anker="ln-pflicht-typ-bestaetigt">✓ {tt(LNW_TYP_LABEL[e.kunde.lnwTyp] || e.kunde.lnwTyp)} · {tt("bestätigt, die Dokumente folgen")}</span>}
                {!e.geregelt && !offen && <div className="seg" role="group" aria-label={`${tt("LNW-Typ für")} ${k.kunde}`} style={{ flexWrap: "wrap" }}>
                  {LNW_TYPEN_MIT_MUSTER.map((t) => <button type="button" key={t} data-anker="ln-pflicht-typ" data-typ={t} title={tt(LNW_TYP_LABEL[t] || t)} onClick={() => { setRefus(""); setWahl({ kunde: k.kunde, typ: t }); }}>{t}</button>)}</div>}
                {!e.geregelt && offen && <>
                  <span style={{ flexBasis: "100%" }}>{tt(LNW_TYP_LABEL[wahl.typ] || wahl.typ)} {tt("für")} „{k.kunde}“ {tt("bestätigen? Gilt für alle Leistungsnachweise dieses Kunden.")}</span>
                  <button type="button" className="btn-mini green" data-anker="ln-pflicht-typ-ja" onClick={bestaetigen}>{tt("Bestätigen")}</button>
                  <button type="button" className="btn-ghost" data-anker="ln-pflicht-typ-nein" onClick={() => setWahl(null)}>{tt("Abbrechen")}</button></>}
              </div>
            ); })}
            {refus && <div className="hint" role="alert" data-anker="ln-pflicht-typ-refus">{refus}</div>}
            <div style={LEISE}>{tt("Ein bestätigter LNW-Typ gilt für alle Leistungsnachweise dieses Kunden: sie folgen beim nächsten Durchgang des Wochenplans.")}</div>
          </div>
        )}
        <div className="kf-liste ganz-buero" style={{ marginTop: "var(--sp-2)" }}>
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
                  {mitPlan(d, d.zeitraum && d.zeitraum.von, g.kasten, (p, i) => { const geste = pflichtGeste(p.art), ziel = zumZiel(geste, g.kasten, d.zeitraum && d.zeitraum.von); return (
                    <div key={p.feld + i} data-anker="ln-pflicht-angabe" data-art={p.art} style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "var(--sp-2)" }}>
                      <span className="kf-chip" title={p.grund || undefined}>{p.label}</span>
                      <span style={LEISE}>{tt(geste.text)}</span>
                      {ziel && <button type="button" className="linkbtn" onClick={ziel}>{tt(geste.ziel === "kunde" ? "→ Kundenstammdaten" : "→ Wochenplan")}</button>}
                    </div>
                  ); }, true)}
                  {d.hinweise.length > 0 && <div style={LEISE} data-anker="ln-pflicht-hinweise">{tt("Hinweise (halten nichts auf)")}: {d.hinweise.map((h) => h.label).join(" · ")}</div>}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  </>);
}
