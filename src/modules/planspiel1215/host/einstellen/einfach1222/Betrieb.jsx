// ============================================================
//  EINSTELLEN EINFACH 1222 — LA PAGE DE L'ENTREPRISE (P1, P2, P4) : Ziele · Wer vertritt wen · Was der Zwilling darf · Hat es gewirkt.
//  Une phrase par profil ; ouvrir un profil montre ses trois réglages (le même bloc que sur sa fiche).
// ============================================================
import { useEffect, useState } from "react";
import { DROLE_LABEL } from "../../../../../lib/roles.js";
import { Knopf, Reiter, Leer, Zustand } from "../../plan1222/design/Bauteile.jsx";
import { ReglerZeile, Leiste } from "./Regler.jsx";
import { useLage } from "./useLage.js";
import { OrtRegler } from "./Ort.jsx";
import { Ziele, Ziel } from "./Verbessern.jsx";
import { niemand, wertText } from "./lage.js";
import { rueckblick } from "./stufen.js";

const REITER = [{ id: "ziele", name: "Ziele" }, { id: "leute", name: "Wer vertritt wen" }, { id: "darf", name: "Was der Zwilling darf" }, { id: "wirkt", name: "Hat es gewirkt" }];

function Leute({ lage }) {
  const Z = useLage(lage), [offen, setOffen] = useState(null);
  const l = lage.katalog().regler.filter((r) => r.art === "vertretung");
  const vor = l.filter((r) => r.darf.ja && !r.fest && r.empfohlen && niemand(r.heute.wert) && !r.heute.nichtGelesen && !Object.prototype.hasOwnProperty.call(Z.entwurf, r.id));
  if (!l.length) return <Leer titel="Die Vertretungen sind noch nicht gelesen." />;
  return (
    <>
      <h3>Wer springt ein, wenn jemand fehlt?</h3>
      {vor.length ? <div className="e22-vorschlag"><p><b>{vor.length === 1 ? "Ein Profil hat" : `${vor.length} Profile haben`} noch keine Vertretung.</b> Der Zwilling schlägt für {vor.length === 1 ? "das Profil" : "jedes"} jemanden vor.</p><Knopf data-e22-alle-vorschlaege onClick={() => vor.forEach((r) => lage.waehlen(r, r.empfohlen.wert))}>{vor.length === 1 ? "Vorschlag nehmen" : `Alle ${vor.length} Vorschläge nehmen`}</Knopf></div> : null}
      <ul className="e22-profile">{l.map((r) => {
        const p = r.id.slice("vertretung.".length), neu = Object.prototype.hasOwnProperty.call(Z.entwurf, r.id), wert = neu ? Z.entwurf[r.id] : r.heute.wert, auf = offen === p, t = lage.nach(`traeger.${p}`);
        return (
          <li key={r.id} data-e22-auf={auf ? "" : undefined}>
            <button type="button" data-e22-profil={p} aria-expanded={auf} onClick={() => setOffen(auf ? null : p)}>
              <span><b>{DROLE_LABEL[p] || r.name}</b>{t && !t.heute.nichtGelesen ? <small>{t.heute.text}</small> : null}</span>
              <em data-e22-neu={neu ? "" : undefined}>{r.heute.nichtGelesen && !neu ? "nicht gelesen" : !niemand(wert) ? wertText(r, wert) : r.fest ? "niemand" : <Zustand zustand="spaet" wort="niemand" />}</em>
            </button>
            {auf ? <OrtRegler lage={lage} ort={`prof.${p}`} erst={r.id} titel="" leiste={false} leer={<ul className="e22-reglerliste"><ReglerZeile lage={lage} regler={r} /></ul>} /> : null}
          </li>
        );
      })}</ul>
    </>
  );
}

function Darf({ lage }) {
  useLage(lage);
  const alle = lage.katalog().regler.filter((r) => r.art === "selbst"), ganz = alle.find((r) => r.id === "selbst.global"), rest = alle.filter((r) => r !== ganz), [mehr, setMehr] = useState(false);
  if (!alle.length) return <Leer titel="Was der Zwilling darf, ist noch nicht gelesen." />;
  return (
    <>
      <h3>Was darf der Zwilling allein?</h3>
      {ganz ? <ul className="e22-reglerliste"><ReglerZeile lage={lage} regler={ganz} /></ul> : null}
      {rest.length ? <><Knopf art="still" aria-expanded={mehr} onClick={() => setMehr(!mehr)}>{mehr ? "Bereiche schließen" : "Für einen Bereich anders"}</Knopf>{mehr ? <ul className="e22-reglerliste">{rest.map((r) => <ReglerZeile key={r.id} lage={lage} regler={r} />)}</ul> : null}</> : null}
      {rueckblick(lage.porten.rueckblick?.()) ? <p className="e22-satz" data-e22-rueckblick="">{rueckblick(lage.porten.rueckblick())}</p> : null}
      <p className="e22-neben">Mehr Freiheit bekommt er nur, wenn du sie ihm hier gibst. Anhalten kannst du ihn jederzeit im Steuerpult.</p>
      <p className="e22-neben">An Lexoffice sendet immer ein Mensch. Beim Lohn entscheidet und stellt immer ein Mensch ein.</p>
    </>
  );
}

const WANN = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const wannText = (iso) => { const d = new Date(iso || NaN); return Number.isNaN(d.getTime()) ? "Zeit nicht gelesen" : WANN.format(d); };

/** La règle à corriger, quand quatre semaines pleines le justifient. « Vorschlag nehmen » la met au brouillon ; la barre l'enregistre. */
function Korrektur({ lage, k }) {
  const Z = useLage(lage), r = lage.nach(k.id), an = Object.prototype.hasOwnProperty.call(Z.entwurf, k.id);
  return <div className="e22-vorschlag" data-e22-korrektur={k.id}><p><b>Der Zwilling schlägt vor: {k.text}.</b> {k.warum}</p>{an ? <p className="e22-neben">Ausgewählt. Unten kannst du es übernehmen.</p> : <Knopf gesperrt={Z.laeuft ? "Wird gespeichert" : r.darf.ja ? "" : r.darf.warum} onClick={() => lage.waehlen(r, k.wert)}>Vorschlag nehmen</Knopf>}</div>;
}

function Gewirkt({ lage }) {
  const Z = useLage(lage), l = lage.porten.verlauf() || [], luecke = lage.porten.verlaufLuecke ? lage.porten.verlaufLuecke() : "";
  if (!l.length) return <Leer titel={/nicht gelesen/.test(luecke) ? luecke : "Noch nichts geändert."}><p>Nach deiner ersten Änderung siehst du hier, was sie bewirkt hat, und kannst sie rückgängig machen.</p></Leer>;
  return (
    <>
      <h3>Hat es gewirkt?</h3>
      <ul className="e22-verlauf">{l.map((x, i) => (
        <li key={`${x.am}-${i}`}>
          <p><b>{x.name}</b><br />{x.vorherText} → {x.nachherText}</p>
          <p className="e22-neben">{x.wannText || wannText(x.am)} · {x.wer}</p>
          <p className="e22-gemessen">{x.wirkung ? x.wirkung.satz : "Noch keine volle Woche gemessen."}</p>
          {x.wirkung && (x.wirkung.versprechen || x.wirkung.korrekturWarum) ? <p className="e22-neben" data-e22-versprechen="">{[x.wirkung.versprechen, x.wirkung.korrekturWarum].filter(Boolean).join(" ")}</p> : null}
          {x.wirkung && x.wirkung.korrektur && lage.nach(x.wirkung.korrektur.id) ? <Korrektur lage={lage} k={x.wirkung.korrektur} /> : null}
          {x.beleg ? <Knopf data-e22-verlauf-zurueck={i} gesperrt={Z.laeuft ? "Wird gespeichert" : ""} onClick={() => lage.zurueck([x])}>Rückgängig</Knopf> : x.zurueckWarum ? <p className="e22-neben">{x.zurueckWarum}</p> : null}
        </li>
      ))}</ul>
      {luecke ? <p className="e22-neben">{luecke}</p> : null}
    </>
  );
}

// Le Steuerpult reste en bas de la page, sous la ville (Chef 22.12) ; d'ici on y descend d'un geste. Pas à l'écran : pas de bouton.
const pultFinden = () => (typeof document === "undefined" ? null : document.querySelector(".ps-pult"));
export function zumPult(pult = pultFinden(), ruhig = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion:reduce)").matches) {
  if (!pult) return false;
  const ziel = pult.querySelector("h3") || pult;
  ziel.setAttribute("tabindex", "-1"); pult.scrollIntoView({ block: "start", behavior: ruhig ? "auto" : "smooth" }); ziel.focus({ preventScroll: true });
  return true;
}
function PultWeg() {
  const [da, setDa] = useState(false);
  useEffect(() => { setDa(!!pultFinden()); }, []);
  return da ? <div className="e22-pult"><Knopf data-e22-pult="" onClick={() => zumPult()}>Steuerpult des Zwillings</Knopf><p className="e22-neben">Jeden Ablauf einzeln regeln, einen Bereich stoppen. Es steht unter der Stadt.</p></div> : null;
}

export function Betrieb({ lage }) {
  const [an, setAn] = useState("ziele"), [ziel, setZiel] = useState(null), [zusammen, setZusammen] = useState(null);
  useEffect(() => { lage.porten.oeffnen?.(); }, [lage]);
  return (
    <section className="e22 e22-betrieb" aria-label="Einstellen">
      {an === "ziele" && ziel ? null : <Reiter name="Einstellen" liste={REITER} an={an} onWahl={(x) => { setAn(x); setZiel(null); }} />}
      <div className="e22-inhalt" role={an === "ziele" && ziel ? undefined : "tabpanel"}>
        {an === "ziele" ? (ziel ? <Ziel lage={lage} ziel={ziel} zusammenSetzen={setZusammen} onZurueck={() => setZiel(null)} /> : <Ziele lage={lage} onWahl={setZiel} />) : an === "leute" ? <Leute lage={lage} /> : an === "darf" ? <Darf lage={lage} /> : <Gewirkt lage={lage} />}
      </div>
      {an === "ziele" && ziel ? null : <PultWeg />}
      <Leiste lage={lage} zusammen={zusammen} />
    </section>
  );
}
