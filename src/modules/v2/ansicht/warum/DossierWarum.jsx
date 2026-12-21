// ============================================================
//  V2-MZ · LOT C · « Warum? » dans le Dossier 17.2 et le retour Dossier → Wochenplan (clé concept:v2_warum_1218 ; AUS :
//  rien, aucune lecture, aucun état changé → les deux écrans d'avant, à l'octet).
//  Repris de la fenêtre V2 (reprise/v2-warum-1218 @341f01f673, V2Warum.jsx + hooks.jsx) : la chaîne du besoin au paiement,
//  les conditions avec « zur Quelle », « Was hängt davon ab? », le Machbarkeitsnachweis ; un profil sans droit ne voit ni
//  nom ni motif. Le lien et le lien périmé restent ceux de Warum.jsx (?v2fall=, une seule forme) ; le retour passe par
//  ruecksprung.js (pile en mémoire de l'onglet, rien n'est écrit).
//  Monté dans V2Dossier.jsx et V2WochenplanBand.jsx en complétant des lignes existantes (aucune ligne ajoutée).
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { warumAn } from "./schalter.js";
import { bedingungen, warumKette, haengtAb, ressourcen172, nachweis172, NICHT_FREIGEGEBEN } from "./dossier.js";
import { merken, zurueckholen, anwenden } from "./ruecksprung.js";
import { kennungText, kennungTitel } from "../ohneIdNull.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */ import { VerdiktChip } from "../Teile.jsx";

const ZUSTAND = { geprueft: ["✓", "geprüft"], offen: ["⏳", "offen"], unbekannt: ["?", "unbekannt"], noch_nicht: ["—", "noch nicht"] };
const LISTE = { listStyle: "none", paddingLeft: "0rem", margin: "0rem" };   // ZUGANG-C1 : une longueur nulle en rem, jamais en pixels

const reserveText = (z) => Object.entries(z.reserve).map(([f, n]) => `${f}: ${n}`).join(" · ") || tt("nicht gemessen");

function Zustand({ z }) {
  const [ic, wort] = ZUSTAND[z] || ZUSTAND.unbekannt;
  return <span className="v2e-chip" data-pruefung={z}><span aria-hidden="true">{ic}</span> {tt(wort)}</span>;
}

function ZurQuelle({ ziel, onGehZu }) {
  if (!ziel) return null;
  return (
    <button type="button" className="v2e-knopf" data-klein="" data-geste="v2-zur-quelle" data-modul={ziel.modul} disabled={!onGehZu}
      title={onGehZu ? undefined : tt("Von hier aus nicht erreichbar: öffne das Modul im Menü.")}
      onClick={() => onGehZu && onGehZu({ view: ziel.modul, anker: null, kontext: ziel.kontext })}>{tt(ziel.text)}</button>
  );
}

function Liste({ titel, z, eintraege, onGehZu }) {
  return (
    <div className="v2e-block" data-bedingungen={z}>
      <div className="v2e-reihe"><Zustand z={z} /><b>{tt(titel)} ({eintraege.length})</b></div>
      {eintraege.length ? <ul>{eintraege.map((e, i) => <li key={`${e.text}-${i}`}><span>{tt(e.text)}</span> <ZurQuelle ziel={e.ziel} onGehZu={onGehZu} /></li>)}</ul> : <p className="v2e-leise">{tt("keine")}</p>}
    </div>
  );
}

/** « Warum? » du dossier : `d` le dossier 17.2 affiché ; `start` la Baustelle choisie au départ (celle du Wochenplan). */
export function DossierWarum({ d, szenario = "normal", mitY = false, start = null, darf = true, onGehZu = null }) {
  const ids = d.bedarf.map((b) => b.id);
  const [wahl, setWahl] = useState(start && ids.includes(start) ? start : ids[0]);
  const [person, setPerson] = useState(null);
  const nachweis = useMemo(() => nachweis172({ szenario, mitY, darf }), [szenario, mitY, darf]);
  if (!warumAn()) return null;
  const v = d.verdikte[wahl];
  const kette = warumKette(d, wahl, { darf, nachweis });
  const spaeter = kette.filter((k) => k.zustand === "noch_nicht");
  const bed = bedingungen(d, wahl, { darf });
  const abh = person ? haengtAb(d, person, { szenario, mitY, darf }) : null;
  return (
    <div className="v2e-karte" data-anker="v2.warum.dossier" data-schicht={v ? v.id : ""}>
      <h3>{tt("6 · Warum?")}</h3>
      <div className="v2e-wahl" role="group" aria-label={tt("Schicht wählen")}>
        {d.bedarf.map((b) => <button key={b.id} type="button" aria-pressed={wahl === b.id} data-warum-baustelle={b.id} onClick={() => setWahl(b.id)}>{tt("Baustelle")} {b.id}</button>)}
      </div>
      <p className="v2e-reihe"><VerdiktChip v={v} vor={`${wahl} · `} /><span className="v2e-id" title={kennungTitel(v ? v.id : "")}>{kennungText(v ? v.kurz : "")}</span><span className="v2e-leise">{d.tag}</span></p>
      <ol className="v2e-stapel" data-warum-kette="" style={LISTE}>
        {kette.filter((k) => k.zustand !== "noch_nicht").map((k) => <li key={k.schritt} data-schritt={k.schritt} data-zustand={k.zustand}><div className="v2e-reihe"><Zustand z={k.zustand} /><b>{tt(k.titel)}</b></div><p className="v2e-leise">{tt(k.text)}</p></li>)}
        {spaeter.length ? (
          <li data-schritt="danach" data-zustand="noch_nicht">
            <div className="v2e-reihe"><Zustand z="noch_nicht" /><b>{tt("Danach")}</b></div>
            <p className="v2e-reihe">{spaeter.map((k) => <span key={k.schritt} className="v2e-chip" data-schritt={k.schritt}>{tt(k.titel)}</span>)}</p>
            <p className="v2e-leise">{tt(spaeter[0].text)}</p>
          </li>
        ) : null}
      </ol>
      <div className="v2e-raster">
        <Liste titel="Geprüft" z="geprueft" eintraege={bed.geprueft} onGehZu={onGehZu} />
        <Liste titel="Offen" z="offen" eintraege={bed.offen} onGehZu={onGehZu} />
        <Liste titel="Unbekannt" z="unbekannt" eintraege={bed.unbekannt} onGehZu={onGehZu} />
      </div>
      <div className="v2e-block" data-haengt-ab="">
        <b>{tt("Was hängt davon ab?")}</b>
        {darf ? (
          <>
            <div className="v2e-wahl" role="group" aria-label={tt("Person wählen")}>
              {ressourcen172({ mitY }).map((r) => <button key={r} type="button" aria-pressed={person === r} data-person={r} onClick={() => setPerson(person === r ? null : r)}>{r}</button>)}
            </div>
            {abh ? (abh.posten.length ? <ul>{abh.posten.map((p) => <li key={p.knoten} data-posten={p.knoten} data-schicht={p.schicht}>{tt("Baustelle")} {p.baustelle} · {p.funktion} · {tt(p.wie)} · <span className="v2e-id" title={kennungTitel(p.schicht)}>{kennungText(p.kurz)}</span></li>)}</ul>
              : <p className="v2e-leise">{tt("Nichts hängt auf der Kopie davon ab.")}</p>)
              : <p className="v2e-leise">{tt("Tippe eine Person an: alle Schichten, die von ihr abhängen, mit derselben Kennung für jeden Bereich.")}</p>}
          </>
        ) : <p className="v2e-leise" data-nicht-freigegeben="">{tt(NICHT_FREIGEGEBEN)}</p>}
      </div>
      <details data-nachweis=""><summary>{tt("Machbarkeitsnachweis (für die Disposition)")}</summary>
        <div className="v2e-vgl-tabelle" data-ansicht="tabelle"><div className="v2e-scroll"><table data-tabelle="nachweis">
          <thead><tr><th scope="col">{tt("Baustelle")}</th><th scope="col">{tt("Stand")}</th><th scope="col">{tt("Mit wem")}</th><th scope="col">{tt("Reserve")}</th><th scope="col">{tt("Erste Frist mit Risiko")}</th></tr></thead>
          <tbody>{nachweis.zeilen.map((z) => (
            <tr key={z.baustelle}><td>{z.baustelle}</td><td><VerdiktChip v={{ zustand: z.zustand }} /><div className="v2e-leise">{tt(z.gewissheit)}</div></td>
              <td>{z.mitWem.join(" · ") || tt("niemand")}</td><td>{reserveText(z)}</td>
              <td>{z.ersteRisikoFrist || "—"}{z.konflikt ? <div className="v2e-leise">{tt(z.konflikt.alternative)}</div> : null}</td></tr>
          ))}</tbody>
        </table></div></div>
        <div className="v2e-vgl-karten" data-ansicht="karten">
          {nachweis.zeilen.map((z) => (
            <div key={z.baustelle} className="v2e-block" data-nachweis-karte={z.baustelle}>
              <div className="v2e-reihe"><VerdiktChip v={{ zustand: z.zustand }} vor={`${z.baustelle} · `} /></div>
              <p className="v2e-leise">{tt(z.gewissheit)}</p>
              {[["Mit wem", z.mitWem.join(" · ") || tt("niemand")], ["Reserve", reserveText(z)], ["Erste Frist mit Risiko", z.ersteRisikoFrist || "—"]].map(([t, w]) => <div key={t} className="v2e-vgl-zeile"><span className="v2e-leise">{tt(t)}</span><span>{w}</span></div>)}
              {z.konflikt ? <p className="v2e-leise">{tt(z.konflikt.alternative)}</p> : null}
            </div>
          ))}
        </div>
        <p className="v2e-leise">{tt(nachweis.zusammenfassung)}</p>
      </details>
          </div>
  );
}

/** Dans V2Dossier : → { panel } (panel null si AUS). `props` : les props du dossier (schicht, darf, onGehZu). */
export function useDossierWarum(props, { d, szenario, mitY }) {
  const p = props || {};
  if (!warumAn()) return { panel: null };
  return { panel: <DossierWarum d={d} szenario={szenario} mitY={mitY} start={p.schicht || null} darf={p.darf !== false} onGehZu={p.onGehZu || null} /> };
}

/** Dans le Wochenplan : « Im Dossier ansehen » garde la sélection et la position de lecture ; fermer le dossier (par le
 *  bouton de la ligne ou celui du dossier) les rend, focus sur le geste de départ. → null si AUS ; sinon { hin, zu, start, schicht }. */
export function useWochenplanRueck({ auf, setAuf, dossier, setDossier }) {
  if (!warumAn()) return null;
  const zu = () => {
    setDossier(false);
    let r = zurueckholen(); while (r && !String(r.anker).startsWith("wochenplan:")) r = zurueckholen();   // Lot C·F : ce qui a été ouvert DANS le dossier (un « Warum? » arrivé par le lien) se ferme avec lui
    if (!r) return;
    if (r.auswahl) setAuf(r.auswahl);
    setTimeout(() => anwenden(r), 0);
  };
  const hin = () => {
    if (dossier) { zu(); return; }
    merken({ anker: `wochenplan:${auf}`, auswahl: auf });
    setDossier(true);
  };
  return { hin, zu, start: { "data-warum-start": `wochenplan:${auf}` }, schicht: auf };
}
