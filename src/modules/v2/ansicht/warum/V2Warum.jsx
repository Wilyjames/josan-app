// ============================================================
//  V2 · LOT C · V2Warum.jsx — « Warum? » dans le Dossier 17.2 (clé concept:v2_ecran_warum_1218 ; AUS : rien).
//  Pour une Schicht : la chaîne du besoin au paiement, les conditions geprüft / offen / unbekannt avec « zur Quelle »,
//  « Was hängt davon ab? » depuis une personne, le Machbarkeitsnachweis (Disposition), le lien vers cette Schicht et,
//  pour un lien périmé, la version courante avec le résumé des changements. Sur COPIE : rien n'est lu, écrit ni envoyé.
//  Un profil sans droit (`darf` faux) ne voit ni nom ni motif : « nicht freigegeben ».
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../../i18n.js";
import { v2WarumAn } from "./schalter.js";
import { bedingungen, warumKette, haengtAb, ressourcen172, nachweis172, NICHT_FREIGEGEBEN } from "./modell.js";
import { linkBauen, standMerken } from "./link.js";
import { VerdiktChip } from "../Teile.jsx";

const ZUSTAND = { geprueft: ["✓", "geprüft"], offen: ["⏳", "offen"], unbekannt: ["?", "unbekannt"], noch_nicht: ["—", "noch nicht"] };
const TAG_ISO = { normal: "2026-12-14", tausch: "2026-12-14", sonntag: "2026-12-13", quelle: "2026-12-14" };
const LISTE = { listStyle: "none", paddingLeft: 0, margin: 0 };
const sitzung = () => { try { return typeof window !== "undefined" ? window.sessionStorage : null; } catch { return null; } };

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

/** `d` : le dossier 17.2 affiché ; `start` : la Baustelle choisie au départ ; `link` : le lien lu (périmé : bandeau). */
export function V2Warum({ d, szenario = "normal", mitY = false, start = null, darf = true, onGehZu = null, veraltet = null, onAktuell = null }) {
  const ids = d.bedarf.map((b) => b.id);
  const [wahl, setWahl] = useState(start && ids.includes(start) ? start : ids[0]);
  const [person, setPerson] = useState(null);
  const [kopiert, setKopiert] = useState(null);
  const nachweis = useMemo(() => nachweis172({ szenario, mitY, darf }), [szenario, mitY, darf]);
  if (!v2WarumAn()) return null;
  const v = d.verdikte[wahl];
  const kette = warumKette(d, wahl, { darf, nachweis });
  const spaeter = kette.filter((k) => k.zustand === "noch_nicht");
  const bed = bedingungen(d, wahl, { darf });
  const abh = person ? haengtAb(d, person, { szenario, mitY, darf }) : null;
  const link = linkBauen({ tag: TAG_ISO[szenario] || TAG_ISO.normal, baustelle: wahl, schicht: v ? v.id : "", szenario, mitY });
  const kopieren = () => {
    const sp = sitzung(); if (sp) standMerken(sp, { szenario, mitY });
    const voll = typeof window !== "undefined" && window.location ? `${window.location.origin}${window.location.pathname}${link}` : link;
    try { navigator.clipboard.writeText(voll).then(() => setKopiert("ok"), () => setKopiert("nein")); } catch { setKopiert("nein"); }
  };
  return (
    <div className="v2e-karte" data-anker="v2.warum" data-schicht={v ? v.id : ""}>
      <h3>{tt("6 · Warum?")}</h3>
      {veraltet && veraltet.veraltet ? (
        <div className="v2e-ergebnis" data-ton="warn" data-veraltet="" role="note">
          <p><b>{tt("Dieser Link zeigt einen älteren Stand.")}</b> {tt("Seitdem hat sich etwas geändert; unten steht die aktuelle Version.")}</p>
          {veraltet.aenderungen == null ? <p className="v2e-leise">{tt("Änderungen nicht gelesen: der alte Stand ist in diesem Fenster nicht mehr vorhanden.")}</p>
            : <ul data-aenderungen="">{veraltet.aenderungen.map((a) => <li key={a}>{tt(a)}</li>)}</ul>}
          {onAktuell ? <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-haupt="" data-geste="v2-aktuelle-version" onClick={onAktuell}>{tt("Aktuelle Version öffnen")}</button></div> : null}
        </div>
      ) : null}
      <div className="v2e-wahl" role="group" aria-label={tt("Schicht wählen")}>
        {d.bedarf.map((b) => <button key={b.id} type="button" aria-pressed={wahl === b.id} data-warum-baustelle={b.id} onClick={() => setWahl(b.id)}>{tt("Baustelle")} {b.id}</button>)}
      </div>
      <p className="v2e-reihe"><VerdiktChip v={v} vor={`${wahl} · `} /><span className="v2e-id" title={v ? v.id : ""}>{v ? v.kurz : ""}</span><span className="v2e-leise">{d.tag}</span></p>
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
            {abh ? (abh.posten.length ? <ul>{abh.posten.map((p) => <li key={p.knoten} data-posten={p.knoten} data-schicht={p.schicht}>{tt("Baustelle")} {p.baustelle} · {p.funktion} · {tt(p.wie)} · <span className="v2e-id" title={p.schicht}>{p.kurz}</span></li>)}</ul>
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
      <div className="v2e-reihe">
        <button type="button" className="v2e-knopf" data-klein="" data-geste="v2-link-kopieren" data-link={link} onClick={kopieren}>{tt("Link zu dieser Schicht kopieren")}</button>
        {kopiert === "ok" ? <span className="v2e-leise" role="status">{tt("Link kopiert")}</span> : null}
        {kopiert === "nein" ? <span className="v2e-leise" role="status">{tt("Kopieren nicht möglich. Der Link:")} <span className="v2e-id" data-link-text="">{link}</span></span> : null}
      </div>
    </div>
  );
}
