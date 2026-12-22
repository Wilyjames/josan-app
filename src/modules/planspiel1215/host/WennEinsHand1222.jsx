// ============================================================
//  PLANSPIEL · WENN-EINS P3 (compte 2, 22.12.2026) — « ÜBERNEHMEN » sous chaque résultat de « Wenn? ».
//  La liste, le Ja, la relecture avant d'écrire, le résultat et « Rückgängig » sont ceux de la main commune (plan1222/hand/) ;
//  ici : quoi lui donner (wennEinsHand1222.js) et où la montrer. Les réglages du lieu : <Hier> (einstellen/einfach1222), posé par WennEins1222.jsx.
//  Clé commune planspiel:plan_konzept_1222, chargé par import() clé AN seulement. Aucune écriture dans ce fichier.
//  La carte est montée par WennEins1222.jsx À LA PLACE du résultat : écrire change l'état de l'app, donc le résultat ; la carte,
//  elle, reste — sinon « Rückgängig » disparaîtrait juste après le Ja.
// ============================================================
import { useEffect, useMemo, useRef } from "react";
import HandUebernehmen from "./plan1222/hand/HandUebernehmen.jsx";
import { aktionenVon } from "./wennEinsHand1222.js";

const CSS = `
.we.we .wh{display:grid;gap:.5rem;padding:.75rem;border:1px solid var(--akzent);border-radius:.875rem;background:var(--flaeche-hoch)}
.we.we .wh b{font-size:.875rem}.we.we .wh .we-haupt{justify-self:stretch;text-align:center}
.we.we .wh-hand{display:grid;gap:.5rem;scroll-margin-top:9rem;outline:none}.we.we .wh ul{display:grid;gap:.375rem;margin:0;padding-left:1.125rem;font-size:.8125rem;line-height:1.4;overflow-wrap:anywhere}
`;
const n1 = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

/** Le bouton, avec ce qui se passera, avant de l'ouvrir. */
export function Angebot({ b, r, name = "", am, starten }) {
  const a = useMemo(() => aktionenVon(b, r), [b, r]);
  if (a.grund) return <p className="we-grund" data-wh-grund="">{a.grund}</p>;
  const was = [a.direkt ? `${n1(a.direkt, "Änderung", "Änderungen")} direkt in der App` : "", a.aufgaben ? n1(a.aufgaben, "Aufgabe", "Aufgaben") : ""].filter(Boolean).join(" und ");
  return (
    <div className="wh" data-wh="">
      <style>{CSS}</style>
      <b>{name ? `${name} übernehmen` : "So übernehmen"}</b>
      <p>{`${was}.${a.direkt ? "" : " Das kann die App nicht selbst ändern, deshalb geht es als Aufgabe raus."} Du siehst erst die Liste. Ohne dein Ja passiert nichts.${a.direkt ? " Eine Krankmeldung wird dabei nicht eingetragen." : ""}`}</p>
      {a.gehalten && a.gehalten.length ? <p data-wh-gehalten="">{`Der Plan wird noch nicht gesendet. Zuerst klären: ${a.gehalten.flatMap((g) => g.wo).join("; ")}.`}</p> : null}
      <button type="button" className="we-haupt" data-wh-start="" onClick={() => starten({ titel: name ? `${name} übernehmen` : "Simulation übernehmen", aktionen: a.aktionen, stunden: a.stunden, am })}>Übernehmen</button>
    </div>
  );
}

export function Blatt({ hand, zu, neu, fertig = null, porten = null }) {
  //  la main ne montre que le titre d'une tâche : son contenu se lit ici, avant le Ja
  const inhalt = hand.aktionen.filter((a) => a.werte && a.werte.beschreibung);
  //  AU-8.1 : la carte remplace un long résultat ; sans ceci le volet reste en bas et la liste s'ouvre hors de l'écran
  const oben = useRef(null);
  useEffect(() => { const el = oben.current; if (!el) return; el.scrollIntoView({ block: "start" }); el.focus({ preventScroll: true }); }, []);
  return <div className="wh-hand" data-wh-hand="" ref={oben} tabIndex={-1} role="region" aria-label={hand.titel}><style>{CSS}</style>
    <HandUebernehmen titel={hand.titel} aktionen={hand.aktionen} simuliertAm={hand.am} erwartetStunden={hand.stunden} onNeuRechnen={neu} onZu={zu} onFertig={fertig} {...(porten ? { porten } : {})} />
    {inhalt.map((a) => <section key={a.id} className="wh" data-wh-inhalt={a.werte.besitzerRolle}><b>{`Das steht in der Aufgabe: ${a.werte.titel}`}</b><ul>{a.werte.beschreibung.split("\n").filter((t) => t.startsWith("- ")).map((t) => <li key={t}>{t.slice(2)}</li>)}</ul></section>)}</div>;
}
