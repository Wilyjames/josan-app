// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z3 — L'ÉCRAN BRANCHÉ : quelle.js lit, modell.js range, et « Diesen Weg nehmen » ouvre la feuille « Übernehmen »
//  de l'app (planspielFassung/geste), celle-là même que la page du Planspiel appelle. Rien n'est écrit avant le Ja d'une personne dans cette feuille ;
//  hors de « Mein digitaler Zwilling », le choix y est porté et la feuille s'y ouvre (anschluss.js#uebergeben). Elle relit le plan, applique les droits, garde « Rückgängig ». La décision arrive ensuite dans la ville et ici par le direct.
//  Deux entrées : l'écran entier (défaut), et UN dossier seul pour « Mein digitaler Zwilling » (EntscheidungDossier), avec les mêmes Wege et le même bouton.
//  Seule la clé planspiel:fassung_geste_1223 ouvre le bouton, comme dans la page ; AUS : les Wege se lisent, la personne les inscrit elle-même.
//  Un profil ne prend que ce qui est chez lui ; la Geschäftsführung et l'Administrator peuvent prendre partout.
// ============================================================
import { Suspense, useEffect, useInsertionEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { NUR_SUIVI_ROLLEN } from "../../lohn/rechte.js";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { berlinMinuten } from "../../v2/kern/zeit.js";
import { berlin, montagVon } from "../../planspielFassung/direkt/kontext.js";
import { wochenTag } from "../../planspielFassung/direkt/faelle/regeln.js";
import { dranFuerFall } from "../../planspielFassung/direkt/dran.js";
import { wahlLesen } from "../../planspielFassung/geste/vertrag.js";
import { fassungGesteAn } from "../../planspielFassung/geste/schalter.js";
import { darfPlanen } from "../../../lib/zwilling/planungNur1225.js";
import Entscheidungen, { Fall } from "./Entscheidungen.jsx";
import { ebenEntschieden, entscheidungen, entschieden, lueckenVon, nachricht } from "./modell.js";
import { dossiersAus, zusammen } from "./dossiers.js";
import { rechnerNeu, VERDECKT } from "./kosten.js";
import { stilSetzen } from "./stil.js";
import { quelleNeu } from "./quelle.js";
import { ohneMedizin } from "./privat.js";
import { zeigen, sucheVon } from "../kern/zeigen.js";
import { lohnPerson } from "./lohnPerson.js";
import { geldSicht, imMeinZwilling, uebergeben, zeitText, profilJetzt, zielOeffnen } from "./anschluss.js";

const GesteBlatt = faul(() => import("../../planspielFassung/geste/GesteEmpfang.jsx").then((m) => ({ default: m.GesteBlatt })));
/** La paie : lue seulement pour qui a l'écran Lohn dans son menu (LohnTeil juge encore), et après les décisions du plan : la page montre d'abord ce qui presse. */
const LohnTeil = faul(() => import("./lohn/LohnTeil.jsx"));
const LEITUNG = ["chefin", "master"];
const ECHT = { quelle: quelleNeu, jetzt: () => Date.now(), handDa: () => fassungGesteAn(), hier: imMeinZwilling, uebergeben, oeffnen: zielOeffnen, geld: geldSicht, Blatt: GesteBlatt };

/** FAELLE, DRAN → les décisions rangées ; undefined = on lit encore, null = nicht gelesen. */
function useStand({ FAELLE, DRAN, KOSTEN, profil, jetzt }) {
  return useMemo(() => {
    if (!profil || FAELLE === null) return null; if (!FAELLE) return undefined;
    const dran = new Map(DRAN !== undefined ? FAELLE.faelle.map((f) => [f.id, DRAN ? dranFuerFall(f, DRAN) : { offen: "Vertretung nicht gelesen" }]) : []);
    const kosten = KOSTEN === false ? VERDECKT : KOSTEN === undefined ? tt("wird gelesen …") : KOSTEN ? rechnerNeu(KOSTEN.welt, KOSTEN.regel) : null;
    return entscheidungen({ FAELLE: ohneMedizin(FAELLE, profil), jetzt, profil, dran, minuteVon: berlinMinuten, kosten });
  }, [FAELLE, DRAN, KOSTEN, jetzt, profil]);
}
/** Le bouton « Diesen Weg nehmen » et sa feuille : la même pour l'écran entier et pour un dossier seul. */
function useNehmen({ p, profil, gelesen, jetzt, nachJa, eben = null }) {
  const [wahl, setWahl] = useState(null), [satz, setSatz] = useState(""), getan = useRef(false), wt = wochenTag(montagVon(berlin(gelesen || jetzt).tag));   // les places « schicht:b-t » sont celles de la semaine lue
  const nehmen = (e, w) => {
    if (!(e.meine || LEITUNG.includes(profil))) return null;
    if (eben && eben.has(e.id)) return `Eben entschieden, ${zeitText(eben.get(e.id))}. Dieser Fall ist noch vom Stand davor, er wird neu gerechnet.`;
    if (!p.handDa()) return "Die App trägt Wege hier noch nicht selbst ein.";   // planspiel:fassung_geste_1223 AUS : ce geste écrit vraiment, aucune autre clé ne l'ouvre
    const m = nachricht(e, w, { wochenTag: wt, stand: gelesen ? new Date(gelesen).toISOString() : "", ruf: `z${jetzt.toString(36)}${w.nr}` }), r = m ? wahlLesen(m) : null;
    if (!r || !r.ok) return "Diesen Weg kann die App nicht selbst eintragen. Bitte im Wochenplan einteilen.";
    const f = () => { getan.current = false; setSatz(""); if (p.hier()) setWahl(r.wahl); else if (!p.uebergeben(m)) setSatz(tt("Die Liste ließ sich nicht öffnen. Bitte noch einmal versuchen.")); };
    return r.wahl.schichten.length && !darfPlanen(profil) ? Object.assign(f, { wort: "Aufgabe an Einsatzleitung" }) : f;   // seule l'Einsatzleitung planifie : la feuille en fait l'Aufgabe (GesteBlatt)
  };
  const wo = () => (globalThis.location ? globalThis.location.pathname : null);
  // l'écran ouvert montre la chose du Fall (véhicule, Baustelle, personne) ; un Kasten du Wochenplan s'ouvre déjà de lui-même
  const ziel = (z, e = null) => { const von = wo(); if (e && lohnPerson(z, { name: e.person, id: e.personId }, { von })) return undefined; if (!p.oeffnen(z, wt)) return setSatz(tt("Dieser Schirm ist für dein Profil nicht offen.")); const selbst = /kasten-\d/.test(decodeURIComponent(z.ziel || "")); if (von) zeigen(selbst || !e ? [] : sucheVon({ was: e.titel, wo: (/^([^:]{2,60}): \S/.exec(e.titel) || [])[1] || "", person: e.person }), { von, anker: selbst }); };
  const lohn = (z, goto, f = null) => { const von = wo(); if (!z.anker && lohnPerson(z, { name: z.name || String((f && f.wer) || "").split(/, | und /)[0] }, { von })) return; if ((goto ? goto(z.view, z) : p.oeffnen({ ziel: `/?ort=%2F${z.view}` }, wt)) === false) setSatz(tt("Dieser Schirm ist für dein Profil nicht offen.")); else if (von) { const erster = z.name || String((f && f.wer) || "").split(/, | und /)[0]; zeigen(erster && !z.anker ? [erster] : [], { stelle: z.anker || null, von }); } };   // l'écran Lohn se charge après le clic : sa ligne (la première personne nommée) vient sous les yeux quand elle est là
  const zu = () => { setWahl(null); if (getan.current) nachJa(); };   // la sonnette le dirait aussi ; ici la personne attend le résultat
  return { nehmen, ziel, lohn, meldung: satz ? <p role="status" className="zne-ruhe" data-anker="zne.meldung">{satz}</p> : null,
    blatt: wahl ? <Suspense fallback={null}><p.Blatt wahl={wahl} onZu={zu} onStand={(st, text) => { getan.current = true; setSatz(text || ""); }} /></Suspense> : null };
}
const useMinute = (p) => { const [jetzt, setJetzt] = useState(() => p.jetzt()); useEffect(() => { const t = setInterval(() => setJetzt(p.jetzt()), 60000); return () => clearInterval(t); }, [p]); return jetzt; };

/**
 * UN dossier : ce Fall avec ses Wege, ses suites et son bouton. Ne lit rien : l'écran qui l'ouvre donne FAELLE et DRAN qu'il a déjà, et leur heure.
 * null si ce Fall n'est pas une décision, ou s'il n'est pas chez ce profil (la Geschäftsführung et l'Administrator les ouvrent tous).
 */
export function EntscheidungDossier({ fallId, FAELLE, DRAN = null, gelesen = null, KOSTEN = null, profil, onErledigt = () => {}, porten = ECHT }) {
  useInsertionEffect(() => { stilSetzen(); }, []);
  const p = useMemo(() => ({ ...ECHT, ...porten }), [porten]), jetzt = useMinute(p), [auf, setAuf] = useState(true), stand = useStand({ FAELLE, DRAN, KOSTEN: p.geld(profil) ? KOSTEN : false, profil, jetzt });
  const N = useNehmen({ p, profil, gelesen, jetzt, nachJa: onErledigt }), e = stand && stand.offen.find((x) => x.id === fallId);
  if (!e || !(e.meine || LEITUNG.includes(profil))) return N.meldung;
  return <div className="zne" data-anker="entscheidung-dossier">{N.meldung}<ol className="zne-liste"><Fall e={e} auf={auf} onAuf={() => setAuf(!auf)} onNehmen={N.nehmen} onZiel={N.ziel} /></ol>{N.blatt}</div>;
}

export default function EntscheidungenNeu({ profil: gegeben = null, porten = ECHT, weiteres = null, goto = null }) {
  const p = useMemo(() => ({ ...ECHT, ...porten }), [porten]), [profil] = useState(() => gegeben || profilJetzt()), Q = useRef(null), [bild, setBild] = useState(null), [lohn, setLohn] = useState(false), jetzt = useMinute(p);
  useEffect(() => { if (!profil) return undefined; const q = p.quelle({ profil, zeige: setBild }); Q.current = q; return () => q.stop(); }, [p, profil]);
  const B = bild || {}, gelesen = B.gelesen || null, stand = useStand({ ...B, profil, jetzt });
  const fertig = stand !== undefined; useEffect(() => { if (!fertig) return undefined; const t = setTimeout(() => setLohn(true), 0); return () => clearTimeout(t); }, [fertig]);   // la paie passe après l'affichage des décisions, et reste
  const dossiers = useMemo(() => dossiersAus(B.DOSSIERS, { zeit: zeitText }), [B.DOSSIERS]);
  const gemacht = useMemo(() => (!profil || B.ENTSCHIEDEN === null ? null : B.ENTSCHIEDEN ? zusammen(entschieden(B.ENTSCHIEDEN, { zeit: zeitText }), dossiers) : undefined), [B.ENTSCHIEDEN, dossiers, profil]);
  const eben = useMemo(() => ebenEntschieden(stand && stand.offen, gemacht, gelesen), [stand, gemacht, gelesen]);
  const N = useNehmen({ p, profil, gelesen, jetzt, eben, nachJa: () => { if (Q.current) Q.current.neu(); } });
  // Ordre du Chef, 24.12. : la recherche, les cinq filtres et les boutons de chaque carte sont à leur place d'avant, en haut, sans clic ; les décisions avec leurs Wege suivent dessous.
  const wieFrueher = !!weiteres && ansichtenVon(profil).includes("gfcockpit");
  return (
    <>
      {wieFrueher ? <div className="zne-bisher" data-anker="zne.bisher">{weiteres()}</div> : null}
      {N.meldung}
      <Entscheidungen titel={wieFrueher ? "Entscheidungen mit Lösungsweg" : undefined} stand={stand} gemacht={gemacht} luecken={lueckenVon(B.ENTSCHIEDEN)} dossiers={dossiers} nehmen={N.nehmen} um={B.alt && gelesen ? zeitText(gelesen) : ""} standUm={gelesen ? zeitText(gelesen) : ""} onZiel={N.ziel} />
      {ansichtenVon(profil).includes("lohnauto") && !NUR_SUIVI_ROLLEN.includes(profil) ? <div className="zne-lohn-auf" data-anker="zne.lohn-auf">{lohn ? <Suspense fallback={<p className="zne-ruhe" role="status">{tt("Wird gelesen …")}</p>}><LohnTeil profil={profil} onZiel={(z, f) => N.lohn(z, goto, f)} /></Suspense> : null}</div> : null}
      {N.blatt}
    </>
  );
}
