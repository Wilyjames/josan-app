// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/MeinZwilling.jsx — dans « Mein Platz » et dans la fiche du bâtiment d'un profil : « Mein Zwilling » = le Planspiel filtré sur un
//  profil. L'état, trois actions au plus par heures débloquées, les objectifs, les leviers, la charge, les modules. Rien n'est écrit.
// ============================================================
import { Teil, Liste, Zeile, Werte, Knopf, Gesten, Zustand, Leer } from "../design/Bauteile.jsx";
import { zuSchirm } from "../../../../suche/ziel.js";
import { NICHT_GELESEN, nameVon, stdText, zahlText } from "./daten.js";
import { fensterVon } from "./quellen1222.js";
import { useModell, farbeVon, zeilenText, planBZeigen } from "./ansicht.js";
import PlanBStil from "./PlanBStil.jsx";

const Z_FARBE = { erreicht: "ok", abweichung: "spaet", nicht_gemessen: "ungelesen", nicht_messbar: "ungelesen" };
const zeile = (id) => planBZeigen({ reiter: "zeilen", zeile: id });

export default function MeinZwilling({ k }) {
  const { m } = useModell(k), z = m.mein;
  if (!z) return <section className="p22b"><PlanBStil /><Leer titel="Kein Profil des Büros."><p>Wähle ein Profil in der Organisation.</p></Leer></section>;
  const x = z.kreis, l = z.last, eigen = z.profil === k.profil, offen = z.aktionen == null ? [] : z.erledigt.offen, darf = fensterVon(k.profil);
  // d'abord ce qu'il faut faire ; un profil dont on ne voit pas la liste commence par son état
  const jetzt = (
        <Teil titel={z.erledigt.wahr ? "Alles erledigt" : "Jetzt zuerst"}>
          {z.aktionen == null ? <Leer titel="Aufgaben nicht gelesen."><p>{eigen ? "Der Zwilling hat deine Liste noch nicht geladen." : "Die Aufgaben sieht nur das Profil selbst."}</p></Leer>
            : z.aktionen.length ? <Liste name="Höchstens drei Aktionen">{z.aktionen.map((a) => <Zeile key={a.id} data-aktion="" name={a.text} neben={`${a.stundenText}${a.geschaetzt ? " (geschätzt)" : ""}`} onClick={a.ziel && darf.has(a.ziel) ? () => zuSchirm(a.ziel, a.anker || "") : undefined} />)}</Liste>
              : z.erledigt.wahr ? <p className="psd-satz">Alle Ziele sind gemessen und erreicht. Kein Fall ist offen.</p> : null}
          {offen.length ? <Liste name="Noch offen">{offen.map((t) => <Zeile key={t} name={t} zustand={/nicht (gelesen|gemessen)/.test(t) ? "ungelesen" : "spaet"} />)}</Liste> : null}
        </Teil>
  );
  return (
    <section className="p22b" data-mein-zwilling={z.profil} data-eingebettet={k.eingebettet ? "" : undefined} aria-label={`Zwilling ${z.name}`}>
      <PlanBStil />
      <h2 className="p22b-kopf">{eigen ? "Mein Zwilling" : k.eingebettet ? "Sein Regelkreis" : z.name}</h2>
      <p className="p22b-unter"><Zustand zustand={farbeVon(x.zustand)} wort={x.zustandText} /> {eigen ? `${z.name} · ` : ""}{x.haeltText}</p>
      <div className="p22b-mein">
        {z.aktionen == null ? null : jetzt}
        <Teil titel="Stand">
          <Werte paare={[["Soll", x.soll.wert == null ? (x.ist.nichtGelesen ? null : x.soll.text) : `${x.soll.text}${x.soll.herkunft ? ` · ${x.soll.herkunft}` : ""}`], ["Ist", x.ist.nichtGelesen ? null : `${x.ist.text}${x.ist.geschaetzt ? " (geschätzt)" : ""}${x.ist.quelle ? ` · ${x.ist.quelle}` : ""}`],
            ...(x.unterwegs ? [["Unterwegs", stdText(x.unterwegs)]] : []), ["Abstand", x.abstand == null ? (x.ist.nichtGelesen ? null : "ohne Soll nicht messbar") : x.abstandText], ["Verloren", x.verlust == null ? null : `${x.verlustText}${x.verlust > 0 ? ` · ${x.gewicht.text}` : ""}`]]} />
          {x.ist.nichtGelesen ? <p className="psd-quelle">Es fehlt: {x.ist.nichtGelesen}</p> : null}
          <p className="psd-quelle">Gemessen in:</p>
          <Gesten>{x.module.map((y) => <Knopf key={y.id} data-modul-link={y.id} onClick={() => planBZeigen({ reiter: "module", modul: y.id })}>{y.label}</Knopf>)}</Gesten>
        </Teil>
        {z.aktionen == null ? jetzt : null}
        <Teil titel="Ziele"><Liste name="Ziele">{x.ziele.map((y) => <Zeile key={y.id} zustand={Z_FARBE[y.stand]} name={y.text} neben={`${y.standText}${y.stand !== "erreicht" && y.grund ? ` · ${y.grund}` : ""}`} />)}</Liste></Teil>
        <Teil titel="Hebel"><Liste name="Hebel">{x.hebel.map((y) => <Zeile key={y.text} name={y.text} neben={y.zeile ? (y.stufe.stufe == null ? `Selbstständigkeit ${NICHT_GELESEN}` : y.stufe.text) : "ohne eigene Zeile im Katalog"} onClick={y.zeile && y.imKatalog ? () => zeile(y.zeile) : undefined} />)}</Liste></Teil>
        <Teil titel="Last">
          <Werte paare={[["Bekommt heute", l ? zeilenText(l.heute) : null], ["Übernimmt", !l ? null : z.uebernimmt.length ? z.uebernimmt.map((u) => `${zeilenText(u.zeilen)} von ${u.name}`).join(", ") : "nichts"], ["Fehlt", !l || l.stand === "unbekannt" ? null : l.stand === "da" ? "nein" : l.an ? `ja, ${nameVon(l.an)} vertritt` : "ja, ohne Vertretung"]]} />
          <Gesten><Knopf onClick={() => planBZeigen({ reiter: "zeilen", nurProfil: z.profil, nurModul: null, suche: "", zeile: null, mehr: 1 })}>{l ? `${zahlText(l.eigen + l.alle)} Zeilen ansehen` : "Zeilen ansehen"}</Knopf><Knopf onClick={() => planBZeigen({ reiter: "last" })}>Abwesenheit spielen</Knopf></Gesten>
        </Teil>
      </div>
    </section>
  );
}
