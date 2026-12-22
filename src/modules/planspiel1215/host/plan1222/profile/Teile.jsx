// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/Teile.jsx — les morceaux que la fiche d'un bâtiment et « Mein Platz » partagent :
//  une fonction (fn.*), un module (mod.*), une ligne du catalogue (kat.*). Montrés seulement ; rien n'est écrit.
// ============================================================
import { Teil, Liste, Zeile, Werte, Knopf, Gesten } from "../design/Bauteile.jsx";
import { zuSchirm } from "../../../../suche/ziel.js";
import { PROFILE, NICHT_GELESEN, nameVon, zahlText } from "./daten.js";
import { fensterVon } from "./quellen1222.js";
import { anzahlText as n, planBZeigen } from "./ansicht.js";

/** Un bouton vers un écran de l'app ; le profil n'y a pas droit → la raison, pas un clic mort. */
function FensterKnopf({ k, ansicht, text = "Fenster öffnen", art }) {
  const darf = fensterVon(k.profil).has(ansicht);
  return <Knopf art={art} gesperrt={darf ? "" : "Dieses Fenster gehört nicht zu deinem Profil."} onClick={() => zuSchirm(ansicht, "")}>{text}</Knopf>;
}
export const Fuss = ({ children }) => <p className="psd-quelle">{children}</p>;

const F_FARBE = { gedeckt: "ok", vertreten: "spaet", ungedeckt: "blockiert", konflikt: "blockiert", frei: "neutral", ausser_kraft: "neutral", fehlt: "neutral", nicht_gelesen: "ungelesen" };
const personen = (l) => (l == null ? NICHT_GELESEN : !l.length ? "niemand" : l.map((p) => `${p.name}${p.text ? ` (${p.text})` : p.kannNicht ? " (kann heute nicht)" : ""}`).join(", "));
export const FunktionZeile = ({ x, gelesen }) => <Zeile data-funktion={x.id} zustand={F_FARBE[x.zustand]} name={x.label} wert={gelesen && x.traeger ? x.traeger.name : null}
  neben={gelesen ? <><span className="p22b-block">{x.zustandText} · {x.abteilungText}</span><span className="p22b-block">Träger: {personen(x.titular)}</span><span className="p22b-block">Vertretung: {personen(x.vertretung)}</span>{x.naechsteLuecke ? <span className="p22b-block">Nächster Tag ohne Träger: {x.naechsteLuecke}</span> : null}</> : x.abteilungText} />;

export function ModulDetail({ k, x, kurz = false }) {
    return (
      <div data-modul={x.id}>
        {kurz ? null : <h3 className="p22b-titel">{x.label}</h3>}
        <p className="psd-satz">{x.tut}</p>
        <Werte paare={[["Bereich", x.dom.label], ["Zeilen des Zwillings", x.technisch ? "Technik, ohne eigene Zeile" : x.zeilen == null ? null : `${zahlText(x.zeilen)}: ${n(x.nachArt.aktion, "Aktion", "Aktionen")}, ${n(x.nachArt.entscheidung, "Entscheidung", "Entscheidungen")}, ${n(x.nachArt.meldung, "Meldung", "Meldungen")}`],
          ["Bekommen von hier", x.technisch ? "niemand" : x.profile == null ? null : x.profile.map((p) => `${p.name} ${p.zeilen}`).join(", ")]]} />
        <Gesten>
          {x.ansicht ? <FensterKnopf k={k} ansicht={x.ansicht} art="haupt" /> : null}
          {x.zeilen ? <Knopf onClick={() => planBZeigen({ reiter: "zeilen", suche: "", nurModul: x.id, nurProfil: null, mehr: 1, zeile: null })}>Zeilen ansehen</Knopf> : null}
        </Gesten>
        {!x.ansicht ? <Fuss>Dieses Modul hat kein eigenes Fenster im Büro.</Fuss> : null}
      </div>
    );
}

const E_WORT = { bekommt: "bekommt die Zeile", vertritt: "vertritt heute", abwesend: "abwesend", ohne_vertretung: "abwesend, ohne Vertretung", unbekannt: `Anwesenheit ${NICHT_GELESEN}` };
const E_FARBE = { bekommt: "ok", vertritt: "ok", abwesend: "spaet", ohne_vertretung: "blockiert", unbekannt: "ungelesen" };
export function ZeileFiche({ k, z, kurz = false }) {
  const kr = (l) => l.map((x) => x.label).join(", ");
  return (
    <div data-zeile={z.id}>
      {kurz ? null : <><h3 className="p22b-titel">{z.titel}</h3><p className="psd-satz">{z.wo}</p></>}
      <Werte paare={[...(kurz ? [] : [["Art", z.art]]), ["Modul", z.modul.label], ["Selbstständigkeit", z.stufe.stufe == null ? null : z.stufe.text], ["Hält", z.wirkung.eigen.length ? kr(z.wirkung.eigen) : "kein Glied der Kette"]]} />
      {z.lohn ? <Fuss>Lohn: sichtbar, wird nie gespielt.</Fuss> : null}
      <Teil titel="Wer sie bekommt">
        <Liste name="Empfänger">{z.empfaenger.map((e) => <Zeile key={e.profil} data-empfaenger={e.profil} zustand={E_FARBE[e.stand]} name={e.name}
          neben={<><span className="p22b-block">{e.fuer.length ? `Vertritt ${e.fuer.map(nameVon).join(", ")}` : E_WORT[e.stand]}</span>{e.warum.map((r) => <span key={r.nr} className="p22b-block">Regel {r.nr}, {r.label}: {r.satz}</span>)}</>}
          onClick={PROFILE.includes(e.profil) ? () => k.zoomen("profil", e.profil) : undefined} />)}</Liste>
      </Teil>
      <Teil titel="Was sie noch berührt">
        {z.wirkung.kreuz.length ? <Liste name="Kreuzwirkung">{z.wirkung.kreuz.map((x) => <Zeile key={x.key} name={x.label} neben={x.grund} />)}</Liste> : <p className="psd-satz">Nichts außerhalb des eigenen Glieds.</p>}
      </Teil>
      <Gesten>{z.modul.ansicht ? <FensterKnopf k={k} ansicht={z.modul.ansicht} art="haupt" /> : null}{z.modul.id ? <Knopf onClick={() => planBZeigen({ reiter: "module", modul: z.modul.id })}>Modul ansehen</Knopf> : null}</Gesten>
    </div>
  );
}
