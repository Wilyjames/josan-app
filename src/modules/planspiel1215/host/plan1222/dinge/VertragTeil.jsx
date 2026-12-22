// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — I.15c : LE CONTRAT DANS LA FICHE PROJEKT DE LA VILLE (C2-PS-KONZEPT-ENTSCHEIDUNG-2).
//  Concept V2 ch. 2 Q1, 5.1, 7.6 (Art des Auftrags, Vertragspriorität) et 17.1, 17.4 (Stand der Lose L0–L7).
//  Voir : la lecture commune (v2/anschluss/auftragLesen1222.js ; host/pupitre/losStandLesen1222.js). Régler : la main commune
//  « Übernehmen » (../hand/) — liste, Ja, Rückgängig ; ce fichier n'écrit rien.
//  Clé planspiel:konzept_auftrag_daten_1222 : AUS → rien n'est rendu ni lu, la fiche d'hier. Rien de saisi = « nicht hinterlegt » ;
//  lecture refusée = « nicht gelesen ». Le Stand der Lose n'est lu que par la Geschäftsführung (la base le garde) : pas de bloc pour les autres.
// ============================================================
import { lazy, Suspense, useEffect, useState } from "react";
import { Knopf, Gesten, Liste, Zeile, Teil, Laden, Fehler } from "../design/Bauteile.jsx";
import { AUFTRAGSARTEN, PRIORITAETEN, NICHT_HINTERLEGT, auftragAusZeile, auftragDatenAn, darfVertragsdaten } from "../../../../projekte/vertragsdaten.js";
import { projekteFuerEinsatz } from "../../../../v2/ansicht/lage/auftragArt1222.js";
import { auftragArtLesen } from "../../../../v2/anschluss/auftragLesen1222.js";
import { losStandLesen, LOS_TEXT } from "../../pupitre/losStandLesen1222.js";
import { NG } from "./_form.js";

// la seule main qui écrit : chargée au moment d'un choix, jamais avant
const HandLazy = lazy(() => import("../hand/HandUebernehmen.jsx"));
const HandUebernehmen = (x) => <Suspense fallback={<Laden>Wird geöffnet …</Laden>}><HandLazy {...x} /></Suspense>;

export const vertragTeilAn = auftragDatenAn;
export const LOSE = Object.freeze(["L0", "L1", "L2", "L3", "L4", "L5", "L6", "L7"]);
const darfLose = (profil) => profil === "chefin" || profil === "master";

/** Une lecture, relue après chaque geste : undefined = en cours, null = nicht gelesen. */
function useLesung(lesen) {
  const [wert, setWert] = useState(undefined), [runde, setRunde] = useState(0);
  useEffect(() => {
    let da = true;
    Promise.resolve().then(lesen).then((x) => { if (da) setWert(x === undefined ? null : x); }, () => { if (da) setWert(null); });
    return () => { da = false; };
  }, [lesen, runde]);
  return [wert, () => setRunde((n) => n + 1)];
}
const Wahl = ({ name, liste, an, onWahl, daten }) => (
  <div role="group" aria-label={name}><Gesten>{liste.map(([wert, text]) => <Knopf key={wert} aria-pressed={an === wert} onClick={() => { if (an !== wert) onWahl(wert); }} {...{ [daten]: wert }}>{an === wert ? "✓ " : ""}{text}</Knopf>)}</Gesten></div>
);

/** La ligne d'un projet. Un profil qui ne lit pas les projets de la ville y voit la Baustelle à la place (« baustelle:<nom> ») : son projet
 *  se trouve par le nom de la Baustelle, comme dans l'app ; aucun ou plusieurs → null (jamais deviné). */
export function zeileFuer(zeilen, projektId) {
  const id = String(projektId), l = Array.isArray(zeilen) ? zeilen.filter(Boolean) : [], eins = l.find((x) => String(x.projekt_kv_id) === id);
  if (eins || !id.startsWith("baustelle:")) return eins || null;
  const g = projekteFuerEinsatz({ pnr: "", anr: "", baustelle: id.slice(10).trim().toLowerCase() }, l);
  return g.length === 1 ? g[0] : null;
}

const zeilenLesen = async () => { const r = await auftragArtLesen(); return r && r.gelesen === true ? r.zeilen : null; };

export function VertragTeil({ projektId, profil, lesen = zeilenLesen, porten = null }) {
  const [zeilen, neu] = useLesung(lesen), [hand, setHand] = useState(null);
  useEffect(() => { setHand(null); }, [projektId]);
  const z = zeileFuer(zeilen, projektId), w = z ? auftragAusZeile(z) : null, darf = darfVertragsdaten(profil);
  const stellen = (feld) => (wert) => setHand({ id: `${feld}|${wert}`, aktionen: [{ art: "projekt.auftrag", werte: { projektId: String(z.projekt_kv_id), feld, wert } }] });
  return (
    <Teil titel="Vertrag"><div data-vertrag={zeilen === undefined ? "liest" : w ? "gelesen" : "nicht-gelesen"}>
      {zeilen === undefined ? <Laden>Vertrag wird gelesen …</Laden> : !w ? (
        <Fehler titel={`Art des Auftrags und Vertragspriorität: ${NG}`}><Gesten><Knopf onClick={neu}>Noch einmal lesen</Knopf></Gesten></Fehler>
      ) : <>
        <Liste name="Vertrag"><Zeile name="Art des Auftrags" wert={w.artText} data-vertrag-art={w.art || ""} /></Liste>
        {darf ? <Wahl name="Art des Auftrags" daten="data-art-wahl" an={w.art || ""} liste={[...AUFTRAGSARTEN.map((a) => [a.key, a.text]), ["", NICHT_HINTERLEGT]]} onWahl={stellen("art")} /> : null}
        <Liste name="Priorität"><Zeile name="Vertragspriorität" wert={w.prioritaetText} data-vertrag-prioritaet={w.prioritaet || ""} /></Liste>
        {darf ? <Wahl name="Vertragspriorität" daten="data-prio-wahl" an={w.prioritaet ? String(w.prioritaet) : ""} liste={[...PRIORITAETEN.map((p) => [String(p), p === 1 ? "1 (höchste)" : String(p)]), ["", NICHT_HINTERLEGT]]} onWahl={stellen("prioritaet")} /> : <p className="psd-satz">Art und Priorität stellen Geschäftsführung, Administrator und Projektmanager ein.</p>}
        <p className="psd-quelle">Bei „Wenn?“ zählen zuerst die Stunden. Kosten zwei Möglichkeiten gleich viele Stunden, schützt der Zwilling den wichtigeren Vertrag.</p>
      </>}
      {hand ? <HandUebernehmen key={hand.id} titel="Vertrag einstellen" eingebettet aktionen={hand.aktionen} onFertig={neu} onZu={() => { setHand(null); neu(); }} {...(porten ? { porten } : {})} /> : null}
    </div></Teil>
  );
}

const loseLesen = () => losStandLesen();
export function LoseTeil({ lesen = loseLesen, porten = null }) {
  const [zeilen, neu] = useLesung(lesen), [los, setLos] = useState(null), [hand, setHand] = useState(null);
  const je = new Map((Array.isArray(zeilen) ? zeilen : []).filter((z) => z && LOS_TEXT[z.stand]).map((z) => [z.los, z])), text = (l) => (je.has(l) ? LOS_TEXT[je.get(l).stand] : NICHT_HINTERLEGT);
  const zahl = new Map(); for (const l of LOSE) zahl.set(text(l), (zahl.get(text(l)) || 0) + 1);
  if (zeilen === undefined) return <Teil titel="Stand der Lose L0 bis L7"><Laden>Stand wird gelesen …</Laden></Teil>;
  return (
    <Teil titel="Stand der Lose L0 bis L7"><div data-lose={zeilen ? "gelesen" : "nicht-gelesen"}>
      {!zeilen ? <Fehler titel={`Stand der Lose: ${NG}`}><Gesten><Knopf onClick={neu}>Noch einmal lesen</Knopf></Gesten></Fehler> : <details open={!!los || undefined}>
        <summary>{[...zahl].map(([t, n]) => `${n} ${t}`).join(", ")}</summary>
        <p className="psd-satz">Die Lose sind die Ausbaustufen des Zwillings. Sie gelten für alle Projekte.</p>
        <Liste name="Lose">{LOSE.map((l) => <Zeile key={l} name={`Los ${l}`} neben={je.has(l) && je.get(l).nachweis ? je.get(l).nachweis : null} wert={text(l)} gewaehlt={los === l} data-los-zeile={l} data-los-stand={je.has(l) ? je.get(l).stand : ""} onClick={() => { setLos(los === l ? null : l); setHand(null); }} />)}</Liste>
        {los ? <><p className="psd-satz">Los {los} ist jetzt:</p><Wahl name={`Stand von Los ${los}`} daten="data-los-wahl" an={je.has(los) ? je.get(los).stand : ""} liste={[...Object.entries(LOS_TEXT), ["", NICHT_HINTERLEGT]]} onWahl={(stand) => setHand({ id: `${los}|${stand}`, aktionen: [{ art: "los.stand", werte: { los, stand } }] })} /></> : null}
        {hand ? <HandUebernehmen key={hand.id} titel="Stand setzen" eingebettet aktionen={hand.aktionen} onFertig={neu} onZu={() => { setHand(null); neu(); }} {...(porten ? { porten } : {})} /> : null}
      </details>}
    </div></Teil>
  );
}

/** Dans la fiche Projekt (DingeAnsicht.jsx#ProjektInnen). `projekt` : l'objet lu ({ id, ohneProjekt }). */
export function VertragImProjekt({ projekt, profil, an = vertragTeilAn }) {
  if (!an() || !projekt) return null;
  return <>{projekt.ohneProjekt ? <Teil titel="Vertrag"><p className="psd-satz">Kein Projekt zugeordnet: ohne Projekt kein Vertrag.</p></Teil> : <VertragTeil projektId={projekt.id} profil={profil} />}
    {darfLose(profil) ? <LoseTeil /> : null}</>;
}
