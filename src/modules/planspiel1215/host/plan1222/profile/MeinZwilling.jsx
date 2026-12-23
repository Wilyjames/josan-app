// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/MeinZwilling.jsx — le jumeau d'UN profil, dans « Mein Platz » et dans la fiche de son bâtiment :
//  sa boucle dessinée, ses trois mesures au plus avec « Übernehmen », ce qui la frappe, ce qu'elle attend des autres, ses objectifs.
//  Leviers, charge et modules restent derrière « Mehr ». Une cause de lecture manquante est dite une fois, pas à chaque ligne.
// ============================================================
import { Suspense } from "react"; import { faul } from "../../../../../components/FaulerBildschirm.jsx";
import { Teil, Liste, Zeile, Werte, Knopf, Gesten, Zustand, Leer } from "../design/Bauteile.jsx";
import { NICHT_GELESEN, nameVon, zahlText } from "./daten.js";
import { fensterVon, istLeitung } from "./quellen1222.js";
import { useModell, farbeVon, zeilenText, planBZeigen } from "./ansicht.js";
import KreisBild from "./KreisBild.jsx";
import Massnahmen from "./Massnahmen.jsx";
import PlanBStil from "./PlanBStil.jsx";

const HandGesten = faul(() => import("../hand/HandGesten.jsx"), { still: true });
const Z_FARBE = { erreicht: "ok", abweichung: "spaet", still: "neutral" };
const ungelesen = (z) => z.stand === "nicht_gemessen" || z.stand === "nicht_messbar";
const zeile = (id) => planBZeigen({ reiter: "zeilen", zeile: id });

function Ziele({ ziele, eigen }) {
  const offen = ziele.filter(ungelesen), gruende = [...new Set(offen.map((z) => z.grund).filter(Boolean))];
  const satz = !eigen ? "Gemessen werden sie nur beim Profil selbst." : gruende.length ? `Grund: ${gruende.join("; ")}` : offen.some((z) => z.stand === "nicht_gemessen") ? "Die Liste der Fälle ist nicht ganz gelesen, oder die App hat dafür keine Quelle." : "Die App hat dafür noch keine Quelle.";
  return <Teil titel="Ziele"><Liste name="Ziele">{ziele.map((y) => <Zeile key={y.id} zustand={ungelesen(y) ? "ungelesen" : Z_FARBE[y.stand]} name={y.text} neben={ungelesen(y) ? null : y.standText} />)}</Liste>
    {offen.length ? <p className="psd-quelle">{offen.length === ziele.length ? "Kein Ziel ist gemessen." : `${offen.length} von ${ziele.length} Zielen ${offen.length === 1 ? "ist" : "sind"} nicht gemessen.`} {satz}</p> : null}</Teil>;
}
const namen = (l) => l.map((x) => x.text || x.label).join(" · ");
function Stoerungen({ l, eigen }) {
  const jetzt = l.filter((x) => x.anzahl > 0), ruhig = namen(l.filter((x) => x.stand === "ruhig")), ohne = namen(l.filter((x) => x.stand === "ohne_messung")), still = namen(l.filter((x) => x.stand === "still")), ungel = namen(l.filter((x) => x.stand === "nicht_gelesen"));
  return <Teil titel="Was dazwischenkommt">{jetzt.length ? <Liste name="Störungen">{jetzt.map((x) => <Zeile key={x.text} data-stoerung={x.stand} zustand={x.zustand} name={x.text} neben={`${zahlText(x.anzahl)} ${x.anzahl === 1 ? "Fall" : "Fälle"} jetzt${x.teile ? ` (${x.teile})` : ""}`} />)}</Liste> : null}
    {ungel ? <p className="psd-satz">{ungel}</p> : null}
    {ungel ? <p className="psd-quelle">{eigen ? "Die Liste der Fälle ist nicht gelesen." : "Ob es gerade trifft, sieht nur das Profil selbst."}</p> : null}
    {ruhig ? <p className="psd-quelle">Gerade kein Fall: {ruhig}</p> : null}
    {still ? <p className="psd-quelle">Noch nicht geprüft: {still}</p> : null}
    {ohne ? <p className="psd-quelle">Zählt die App noch nicht: {ohne}</p> : null}</Teil>;
}
function Braucht({ l, k }) {
  const da = l.filter((x) => x.zustand === "spaet" || x.zustand === "blockiert"), gut = l.filter((x) => x.zustand === "ok"), still = l.filter((x) => x.zustand === "neutral"), weg = l.filter((x) => x.zustand === "ungelesen");
  return <Teil titel={k.profilHier === "chefin" ? "Wo es abweicht" : "Was es von anderen braucht"}>
    {!l.length ? <p className="psd-satz">{k.profilHier === "chefin" ? "Kein Regelkreis weicht ab." : "Dieser Regelkreis hängt von keinem anderen ab."}</p> : null}
    {da.length ? <Liste name="Bedingungen">{da.map((x) => <Zeile key={x.id} data-braucht={x.id} zustand={x.zustand} name={x.label} neben={x.name && x.name !== x.label ? `${x.text} · ${x.name}` : x.text} onClick={x.profil ? () => k.zoomen("profil", x.profil) : undefined} />)}</Liste> : null}
    {gut.length ? <p className="psd-quelle">Kein Problem: {gut.map((x) => x.label).join(" · ")}</p> : null}
    {still.length ? <p className="psd-quelle">Kein Fall in deiner Liste: {still.map((x) => x.label).join(" · ")}</p> : null}
    {weg.length ? <p className="psd-quelle">Nicht gelesen: {weg.map((x) => x.label).join(" · ")}</p> : null}</Teil>;
}

export default function MeinZwilling({ k }) {
  const { m } = useModell(k), z = m.mein;
  if (!z) return <section className="p22b"><PlanBStil /><Leer titel="Kein Profil des Büros."><p>Wähle ein Profil in der Organisation.</p></Leer></section>;
  const x = z.kreis, r = z.regelkreis, l = z.last, eigen = z.profil === k.profil, mass = z.massnahmen;
  return (
    <section className="p22b" data-mein-zwilling={z.profil} data-eingebettet={k.eingebettet ? "" : undefined} aria-label={`Zwilling ${z.name}`}>
      <PlanBStil />
      <h2 className="p22b-kopf">{eigen ? "Mein Regelkreis" : k.eingebettet ? "Sein Regelkreis" : z.name}</h2>
      <p className="p22b-unter"><Zustand zustand={farbeVon(x.zustand)} wort={x.zustandText} />{eigen ? ` ${z.name}` : ` ${x.haeltText}`}</p>
      <KreisBild r={r} name={z.name} />
      {x.rolle ? <p className="psd-quelle">{x.rolle}</p> : null}
      <div className="p22b-mein">
        <Teil titel={z.erledigt.wahr ? "Alles erledigt" : "Der Zwilling schlägt vor"}>
          {mass == null ? <p className="psd-satz">{eigen ? "Der Zwilling hat deine Liste noch nicht geladen." : `Was ansteht, sieht und entscheidet ${z.name} selbst.`}</p>
            : mass.length ? <Massnahmen liste={mass} darf={fensterVon(k.profil)} />
              : <p className="psd-satz">{z.erledigt.wahr ? "Alle Ziele sind gemessen und erreicht. Kein Fall ist offen." : "Kein Fall ist in deiner Liste."}</p>}
          {z.fremd ? <p className="psd-quelle">{z.fremd === 1 ? "Ein weiteres Thema in deiner Liste entscheidet ein anderes Profil." : `${zahlText(z.fremd)} weitere Themen in deiner Liste entscheiden andere Profile.`}</p> : null}
        </Teil>
        <Ziele ziele={x.ziele} eigen={eigen} />
        <Stoerungen l={r.stoerungen} eigen={eigen} />
        <Braucht l={r.braucht} k={{ ...k, profilHier: z.profil }} />
      </div>
      {r.totzeit ? <p className="psd-quelle">{r.totzeit}</p> : null}
      <details><summary>Mehr: Hebel, Last, Fenster</summary>
        <Teil titel="Hebel"><Liste name="Hebel">{x.hebel.map((y) => <Zeile key={y.text} name={y.text} neben={y.zeile ? (y.stufe.stufe == null ? istLeitung(k.profil) ? `Selbstständigkeit ${NICHT_GELESEN}` : "Selbstständigkeit: das sieht nur die Leitung" : y.stufe.text) : "ohne eigene Zeile im Katalog"} onClick={y.zeile && y.imKatalog ? () => zeile(y.zeile) : undefined} />)}</Liste></Teil>
        <Teil titel="Last">
          <Werte paare={[["Bekommt heute", l ? zeilenText(l.heute) : null], ["Übernimmt", !l ? null : z.uebernimmt.length ? z.uebernimmt.map((u) => `${zeilenText(u.zeilen)} von ${u.name}`).join(", ") : "nichts"], ["Fehlt", !l || l.stand === "unbekannt" ? null : l.stand === "da" ? "nein" : l.an ? `ja, ${nameVon(l.an)} vertritt` : "ja, ohne Vertretung"]]} />
          <Gesten><Knopf onClick={() => planBZeigen({ reiter: "zeilen", nurProfil: z.profil, nurModul: null, suche: "", zeile: null, mehr: 1 })}>{l ? `${zahlText(l.eigen + l.alle)} Zeilen ansehen` : "Zeilen ansehen"}</Knopf><Knopf onClick={() => planBZeigen({ reiter: "last" })}>Abwesenheit spielen</Knopf></Gesten>
          {istLeitung(k.profil) && !m.spielt ? <Suspense fallback={null}><HandGesten objekt={{ typ: "profil", id: z.profil, name: z.name }} /></Suspense> : null}
        </Teil>
        <Teil titel="Gemessen in"><Gesten>{x.module.map((y) => <Knopf key={y.id} data-modul-link={y.id} onClick={() => planBZeigen({ reiter: "module", modul: y.id })}>{y.label}</Knopf>)}</Gesten></Teil>
      </details>
    </section>
  );
}
