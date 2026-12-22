// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/PlanB.jsx — le plan B du concept, en bas de la scène : profils, fonctions, modules, lignes, charge.
//  Composants communs de design/Bauteile.jsx ; ce fichier ne calcule rien, il montre profileModell(). Rien n'est écrit.
// ============================================================
import { useEffect, useMemo } from "react";
import { Teil, Liste, Zeile, Werte, Zahl, Knopf, Gesten, Reiter, Etikett, Leer, Laden } from "../design/Bauteile.jsx";
import { zuSchirm } from "../../../../suche/ziel.js";
import { PROFILE, NICHT_GELESEN, nameVon, stdText, zahlText } from "./daten.js";
import { MODULE } from "./module.js";
import { zeilenFiltern } from "./zeilen.js";
import { fensterVon, istLeitung, funktionenLesen } from "./quellen1222.js";
import { spielSetzen, abwesendUmschalten } from "./spiel.js";
import { anzahlText as n, zeilenText, farbeVon, useModell } from "./ansicht.js";
import PlanBStil from "./PlanBStil.jsx";

/** Un bouton vers un écran de l'app ; le profil n'y a pas droit → la raison, pas un clic mort. */
function FensterKnopf({ k, ansicht, text = "Fenster öffnen", art }) {
  const darf = fensterVon(k.profil).has(ansicht);
  return <Knopf art={art} gesperrt={darf ? "" : "Dieses Fenster gehört nicht zu deinem Profil."} onClick={() => zuSchirm(ansicht, "")}>{text}</Knopf>;
}
const Fuss = ({ children }) => <p className="psd-quelle">{children}</p>;

/** Une liste de choix : des boutons, jamais un menu déroulant. */
function Wahl({ name, liste, an, onWahl }) {
  return <div className="p22b-wahl" role="group" aria-label={name}>{liste.map((x) => <button key={x.id || "alle"} type="button" aria-pressed={x.id === an} onClick={() => onWahl(x.id)}>{x.name}</button>)}</div>;
}

// ---------- 1 · les 15 boucles ----------
function Profile({ k, m }) {
  const { kreise, summe, gelesen } = m.kreise;
  return (
    <>
      <div className="p22b-zahlen">
        <Zahl name="Verlorene Stunden" wert={summe ? zahlText(summe.verlust) : null} einheit="Std." />
        <Zahl name="Profile gelesen" wert={`${gelesen} von ${kreise.length}`} />
      </div>
      <Liste name="Die 15 Profile">
        {kreise.map((x) => <Zeile key={x.profil} data-profil={x.profil} zustand={farbeVon(x.zustand)} name={x.name} wert={x.verlust == null ? NICHT_GELESEN : stdText(x.verlust)}
          neben={<>{x.haeltText}{" · "}{x.ist.nichtGelesen ? (x.zustand === "nicht_gelesen" ? `Stand ${NICHT_GELESEN}` : x.zieleText) : `Soll ${x.soll.text} · Ist ${x.ist.text}${x.unterwegs ? ` · ${stdText(x.unterwegs)} unterwegs` : ""}${x.abstand == null ? "" : ` · ${x.abstandText}`}`}{x.verlust > 0 ? ` · ${x.gewicht.text}` : ""}</>}
          onClick={() => k.zoomen("profil", x.profil)} />)}
      </Liste>
      {summe && summe.rest ? <Fuss>Ohne Profil: {stdText(summe.rest)}{summe.gruende.length ? ` (${summe.gruende.map((g) => `${g.text} ${stdText(g.stunden)}`).join(", ")})` : ""}</Fuss> : null}
      <Fuss>Rechts stehen die Stunden, die bei diesem Profil verloren gehen.</Fuss>
    </>
  );
}

// ---------- 2 · les 17 fonctions ----------
const F_FARBE = { gedeckt: "ok", vertreten: "spaet", ungedeckt: "blockiert", konflikt: "blockiert", frei: "neutral", ausser_kraft: "neutral", fehlt: "neutral", nicht_gelesen: "ungelesen" };
const personen = (l) => (l == null ? NICHT_GELESEN : !l.length ? "niemand" : l.map((p) => `${p.name}${p.text ? ` (${p.text})` : p.kannNicht ? " (kann heute nicht)" : ""}`).join(", "));
function Funktionen({ k, m, s }) {
  const heute = m.heute, leitung = istLeitung(k.profil), geladen = s.funktionen && s.funktionen.heute === heute;
  useEffect(() => {
    if (!leitung || geladen) return undefined;
    let da = true;
    funktionenLesen({ profil: k.profil, heute }).then((r) => { if (da) spielSetzen({ funktionen: Object.freeze({ ...r, heute }) }); });
    return () => { da = false; };
  }, [leitung, geladen, heute, k.profil]);
  const f = m.funktionen;
  if (leitung && !geladen) return <Laden>Der Vertretungsplan wird gelesen …</Laden>;
  return (
    <>
      {f.gelesen ? <div className="p22b-zahlen"><Zahl name="Heute ohne Träger" wert={zahlText(f.ungedeckt)} zustand={f.ungedeckt ? "blockiert" : "ok"} /><Zahl name="Heute vertreten" wert={zahlText(f.vertreten)} /></div>
        : <Leer titel={f.grund}><p>Die Funktionen und ihre Abteilung stehen fest. Wer heute trägt, fehlt hier.</p></Leer>}
      <Liste name="Die Funktionen">
        {f.funktionen.map((x) => <Zeile key={x.id} data-funktion={x.id} zustand={F_FARBE[x.zustand]} name={x.label} wert={f.gelesen && x.traeger ? x.traeger.name : null}
          neben={f.gelesen ? <><span className="p22b-block">{x.zustandText} · {x.abteilungText}</span><span className="p22b-block">Träger: {personen(x.titular)}</span><span className="p22b-block">Vertretung: {personen(x.vertretung)}</span>{x.naechsteLuecke ? <span className="p22b-block">Nächster Tag ohne Träger: {x.naechsteLuecke}</span> : null}</> : x.abteilungText} />)}
      </Liste>
    </>
  );
}

// ---------- 3 · les 73 modules ----------
function Module({ k, m, s }) {
  const d = m.module.domaenen, id = s.modul, x = id && d.flatMap((y) => y.module.map((z) => ({ ...z, dom: y }))).find((z) => z.id === id);
  if (x) {
    return (
      <div data-modul={x.id}>
        <Gesten><Knopf art="still" onClick={() => spielSetzen({ modul: null })}>Alle Module</Knopf></Gesten>
        <h3 className="p22b-titel">{x.label}</h3>
        <p className="psd-satz">{x.tut}</p>
        <Werte paare={[["Bereich", x.dom.label], ["Zeilen des Zwillings", x.technisch ? "Technik, ohne eigene Zeile" : x.zeilen == null ? null : `${zahlText(x.zeilen)}: ${n(x.nachArt.aktion, "Aktion", "Aktionen")}, ${n(x.nachArt.entscheidung, "Entscheidung", "Entscheidungen")}, ${n(x.nachArt.meldung, "Meldung", "Meldungen")}`],
          ["Bekommen von hier", x.technisch ? "niemand" : x.profile == null ? null : x.profile.map((p) => `${p.name} ${p.zeilen}`).join(", ")]]} />
        <Gesten>
          {x.ansicht ? <FensterKnopf k={k} ansicht={x.ansicht} art="haupt" /> : null}
          {x.zeilen ? <Knopf onClick={() => spielSetzen({ reiter: "zeilen", suche: "", nurModul: x.id, nurProfil: null, mehr: 1, zeile: null })}>Zeilen ansehen</Knopf> : null}
        </Gesten>
        {!x.ansicht ? <Fuss>Dieses Modul hat kein eigenes Fenster im Büro.</Fuss> : null}
      </div>
    );
  }
  const dom = d.find((y) => y.id === s.domaene) || d[0];
  return (
    <>
      <Wahl name="Bereich" an={dom.id} liste={d.map((y) => ({ id: y.id, name: y.label }))} onWahl={(v) => spielSetzen({ domaene: v })} />
      <Liste name={dom.label}>{dom.module.map((y) => <Zeile key={y.id} data-modul-zeile={y.id} name={y.label} neben={y.tut} wert={y.technisch ? "Technik" : y.zeilen == null ? NICHT_GELESEN : zeilenText(y.zeilen)} onClick={() => spielSetzen({ modul: y.id })} />)}</Liste>
      {dom.ausserhalb.length ? <Fuss>Dazu ohne eigenes Modul: {dom.ausserhalb.map((y) => `${y.label} ${zeilenText(y.zeilen)}`).join(", ")}</Fuss> : null}
      <Fuss>{m.module.anzahl} Module in {d.length} Bereichen{m.module.zeilen == null ? `, Katalog ${NICHT_GELESEN}` : `, ${zeilenText(m.module.zeilen)} im Katalog`}.</Fuss>
    </>
  );
}

// ---------- 4 · les lignes à toucher ----------
const E_WORT = { bekommt: "bekommt die Zeile", vertritt: "vertritt heute", abwesend: "abwesend", ohne_vertretung: "abwesend, ohne Vertretung", unbekannt: `Anwesenheit ${NICHT_GELESEN}` };
const E_FARBE = { bekommt: "ok", vertritt: "ok", abwesend: "spaet", ohne_vertretung: "blockiert", unbekannt: "ungelesen" };
function ZeileFiche({ k, z }) {
  const kr = (l) => l.map((x) => x.label).join(", ");
  return (
    <div data-zeile={z.id}>
      <h3 className="p22b-titel">{z.titel}</h3>
      <p className="psd-satz">{z.wo}</p>
      <Werte paare={[["Art", z.art], ["Modul", z.modul.label], ["Selbstständigkeit", z.stufe.stufe == null ? null : z.stufe.text], ["Hält", z.wirkung.eigen.length ? kr(z.wirkung.eigen) : "kein Glied der Kette"]]} />
      {z.lohn ? <Fuss>Lohn: sichtbar, wird nie gespielt.</Fuss> : null}
      <Teil titel="Wer sie bekommt">
        <Liste name="Empfänger">{z.empfaenger.map((e) => <Zeile key={e.profil} data-empfaenger={e.profil} zustand={E_FARBE[e.stand]} name={e.name}
          neben={<><span className="p22b-block">{e.fuer.length ? `Vertritt ${e.fuer.map(nameVon).join(", ")}` : E_WORT[e.stand]}</span>{e.warum.map((r) => <span key={r.nr} className="p22b-block">Regel {r.nr}, {r.label}: {r.satz}</span>)}</>}
          onClick={PROFILE.includes(e.profil) ? () => k.zoomen("profil", e.profil) : undefined} />)}</Liste>
      </Teil>
      <Teil titel="Was sie noch berührt">
        {z.wirkung.kreuz.length ? <Liste name="Kreuzwirkung">{z.wirkung.kreuz.map((x) => <Zeile key={x.key} name={x.label} neben={x.grund} />)}</Liste> : <p className="psd-satz">Nichts außerhalb des eigenen Glieds.</p>}
      </Teil>
      <Gesten>{z.modul.ansicht ? <FensterKnopf k={k} ansicht={z.modul.ansicht} art="haupt" /> : null}{z.modul.id ? <Knopf onClick={() => spielSetzen({ reiter: "module", modul: z.modul.id })}>Modul ansehen</Knopf> : null}</Gesten>
    </div>
  );
}
const SEITE = 25;
function Zeilen({ k, m, s }) {
  const l = useMemo(() => zeilenFiltern(m.zeilen, { profil: s.nurProfil, modul: s.nurModul || null, suche: s.suche }), [m.zeilen, s.nurProfil, s.nurModul, s.suche]);
  const fiche = s.zeile ? m.zeile(s.zeile) : null;
  if (!l) return <Leer titel="Der Katalog ist nicht gelesen."><p>Ohne Katalog zeigt das Planspiel keine Zeile. Lies die Stadt neu.</p></Leer>;
  if (fiche) return <><Gesten><Knopf art="still" onClick={() => spielSetzen({ zeile: null })}>Zurück zur Liste</Knopf></Gesten><ZeileFiche k={k} z={fiche} /></>;
  const nurM = s.nurModul && MODULE.find((x) => x.id === s.nurModul);
  return (
    <>
      <label className="p22b-suche"><span>Zeile suchen</span><input type="search" value={s.suche} onChange={(e) => spielSetzen({ suche: e.target.value, mehr: 1 })} /></label>
      <Wahl name="Profil" an={s.nurProfil} liste={[{ id: null, name: "Alle" }, ...PROFILE.map((p) => ({ id: p, name: nameVon(p) }))]} onWahl={(v) => spielSetzen({ nurProfil: v, mehr: 1 })} />
      {nurM ? <Gesten><Knopf onClick={() => spielSetzen({ nurModul: null, mehr: 1 })}>Nur {nurM.label} · aufheben</Knopf></Gesten> : null}
      <p className="p22b-treffer" role="status">{l.length ? `${zeilenText(l.length)} von ${zahlText(m.zeilen.length)}` : "Keine Zeile passt."}</p>
      <Liste name="Zeilen des Katalogs">{l.slice(0, SEITE * s.mehr).map((z) => <Zeile key={z.id} data-zeile-id={z.id} name={z.e} neben={z.b} onClick={() => spielSetzen({ zeile: z.id })} />)}</Liste>
      {l.length > SEITE * s.mehr ? <Gesten><Knopf onClick={() => spielSetzen({ mehr: s.mehr + 1 })}>Mehr Zeilen</Knopf></Gesten> : null}
    </>
  );
}

// ---------- 5 · la charge, l'absence jouée, les anciens chemins ----------
function Last({ k, m, s }) {
  const neu = () => { if (typeof k.neu === "function") k.neu(); };   // la scène redessine les lignes de Vertretung
  const weg = (s.spiel && s.spiel.abwesend) || [], last = m.last;
  const max = last ? Math.max(...PROFILE.map((p) => last[p].heute), 1) : 1;
  return (
    <>
      {!last ? <Leer titel="Der Katalog ist nicht gelesen."><p>Die Last der Profile fehlt deshalb.</p></Leer> : (
        <>
          <p className="psd-satz">Tippe ein Profil an und spiele, dass es fehlt. Seine Zeilen gehen zur Vertretung und kommen beim zweiten Tippen zurück.</p>
          <ul className="psd-liste p22b-last" aria-label="Last je Profil">
            {PROFILE.map((p) => { const x = last[p], fehlt = weg.includes(p);
              const text = x.stand === "abwesend" ? `${zeilenText(x.abgegeben)} bei ${nameVon(x.an)}` : x.stand === "ohne_vertretung" ? "fehlt, keine Vertretung: die Zeilen bleiben liegen" : x.uebernommen ? `davon ${zahlText(x.uebernommen)} übernommen von ${x.von.map(nameVon).join(", ")}` : x.stand === "unbekannt" ? `Anwesenheit ${NICHT_GELESEN}` : x.von.length ? `vertritt ${x.von.map(nameVon).join(", ")}, keine Zeile mehr` : "da";
              return <li key={p}><button type="button" className="psd-zeile" data-last={p} aria-pressed={fehlt} disabled={x.stand === "unbekannt"} onClick={() => { abwesendUmschalten(p); neu(); }}>
                <span className="psd-zeile-text"><span className="psd-zeile-name">{x.name}{fehlt ? <> <Etikett zustand="probe">gespielt: fehlt</Etikett></> : null}</span><span className="psd-zeile-neben">{text}</span>
                  <span className="p22b-balken" aria-hidden="true"><i style={{ "--w": (x.heute - x.uebernommen) / max }} /><b style={{ "--w": x.uebernommen / max }} /></span></span>
                <span className="psd-zeile-wert">{zahlText(x.heute)}</span></button></li>; })}
          </ul>
          <Fuss>Rechts: Zeilen des Katalogs, die das Profil heute bekommt.{m.spielt ? " Gespielt ist nur diese Ansicht, geschrieben wird nichts." : ""}</Fuss>
          {m.spielt ? <Gesten><Knopf onClick={() => { spielSetzen({ spiel: null }); neu(); }}>Alle wieder da</Knopf></Gesten> : null}
        </>
      )}
      <Teil titel="Alte Verteilwege">
        <p className="psd-satz">{m.wege.satz}</p>
        <Liste name="Alte Verteilwege">{m.wege.liste.map((w) => <Zeile key={w.id} zustand={w.zustand === "abgeloest" ? "ok" : w.zustand === "nicht_gelesen" ? "ungelesen" : "spaet"} name={w.label} neben={w.zustandText} />)}</Liste>
        <Fuss>{m.wege.ausnahme}</Fuss>
      </Teil>
    </>
  );
}

const REITER = [{ id: "profile", name: "Profile" }, { id: "funktionen", name: "Funktionen" }, { id: "module", name: "Module" }, { id: "zeilen", name: "Zeilen" }, { id: "last", name: "Last" }];
const INHALT = { profile: Profile, funktionen: Funktionen, module: Module, zeilen: Zeilen, last: Last };
export default function PlanB({ k }) {
  const { s, m } = useModell(k), Inhalt = INHALT[s.reiter] || Profile;
  return (
    <section className="p22b" data-plan1222-profile="" aria-label="Organisation">
      <PlanBStil />
      <h2 className="p22b-kopf">Organisation</h2>
      <Reiter name="Organisation" liste={REITER} an={s.reiter} onWahl={(id) => spielSetzen({ reiter: id })} />
      <div className="p22b-inhalt" data-reiter={s.reiter}><Inhalt k={k} m={m} s={s} /></div>
    </section>
  );
}
