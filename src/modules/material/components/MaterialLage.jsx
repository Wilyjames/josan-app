// ============================================================
//  MaterialLage — Konzept Optimierung 08.08 §6, l'écran.
//    6.3 l'état RÉEL du stock, lu à travers les neuf états du concept
//    6.2 ce qui est réutilisable avant de sortir du neuf
//    6.6 ce que le matériel coûte pour rien
//
//  Les trois volets qui font gagner de l'argent tout de suite. La
//  prévision (6.1), le retour par exception (6.4) et la cascade Storniert
//  (6.5) se jouent dans les écrans où le geste a lieu — pas ici.
// ============================================================
import { useMemo, useState } from "react"; import { leerSatz, zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js"; import VerlustMelden from "./VerlustMelden.jsx"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { clean, euro } from "../../../lib/format.js";
import { frage } from "../../../lib/frage.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import {
  MAT_LAGE, LAGE_WORT, lageVon, bestandsLage, wiederverwendung, materialAnalyse,
} from "../bestandslage.js";
import { einheitenWort } from "../verfolgungKpis.js";   // §17.24 : le mot des unités, une seule autorité

const LAGE_FARBE = {
  verfuegbar: "green", reserviert: "amber", vorbereitet: "amber", unterwegs: "blue",
  geliefert: "blue", benutzt: "slate", zurueck: "green", defekt: "red", verloren: "red",
};

/**
 * `positionen` : ce qui est actuellement dehors ou promis, une ligne par
 * article et par endroit — [{ artikelId, name, menge, status, baustelle,
 * preisCt?, seitTagen?, benutzt? }].
 * `bestand` : le stock du Lager — [{ artikelId, name, menge, minMenge?,
 * verbrauch30? }].
 */
// BA-05 · VT2609 material-7 — DÉCISION M1 (12.11.2026, option A) : `freigeworden` = les positions LIBÉRÉES
// par une annulation (ne pèsent ni sur la Lage ni sur l'analyse, seulement sur le réemploi) ; « Team » = la
// Baustelle choisie ici (« für Baustelle »). Le branchement de `freigeworden` est dans App.jsx (FAUTE à A).
export default function MaterialLage({ positionen = [], bestand = [], freigeworden = [] }) {
  const [suche, setSuche] = useState("");
  const [zielBs, setZielBs] = useState("");
  const baustellen = useMemo(() => [...new Set([...positionen, ...freigeworden].map((p) => clean(p && p.baustelle)).filter(Boolean))].sort(), [positionen, freigeworden]);

  const lage = useMemo(() => bestandsLage([
    // §17.24 : l'unité voyage avec la quantité, des deux côtés — sinon le juge
    // ne pourrait jamais dire « complet », même le jour où App.jsx la passe.
    ...bestand.map((a) => ({ menge: a.menge, einheit: a.einheit, status: "im Lager" })),
    ...positionen,
  ]), [positionen, bestand]);

  const analyse = useMemo(() => materialAnalyse(positionen, bestand), [positionen, bestand]);

  // ============================================================
  //  11.11.2026 · REVUE c-material §17.24 — « 77 Einheiten » peut être 20
  //  Kegel, 50 Meter et 7 Rollen : le mot « Einheiten » RECOUVRE le mélange
  //  au lieu de le dire (BUGS-947 · S169-4/6). Le juge (`bestandsLage`)
  //  prépare la vérité par famille d'unité ; il ne l'invente pas : tant
  //  qu'une seule ligne arrive sans son unité, il le DIT, et l'écran s'en
  //  tient au nombre d'aujourd'hui plutôt que de signer « Stück » par défaut.
  //  (Les lignes viennent d'`App.jsx` l. 15766-15777 et ne portent pas encore
  //  l'unité — demande partie, le fichier n'est pas à moi.)
  // ============================================================
  const zahlWort = (feld) => (lage.einheitenVollstaendig && (lage.einheiten[feld] || []).length
    ? einheitenWort(lage.einheiten[feld]) : lage[feld]);

  // ------------------------------------------------------------
  //  04.09.2026 (règle 2 de Proprietaire) — audit C-6 / C-7 : les tuiles de « CE QUE
  //  LE MATÉRIEL COÛTE POUR RIEN » nommaient une perte en euros et ne
  //  s'ouvraient sur rien. Cet écran est monté par le legacy avec DEUX props
  //  seulement (`positionen`, `bestand`) : aucun `goto` n'arrive ici, et le
  //  fabriquer demanderait de toucher un fichier qui ne m'appartient pas.
  //  La tuile ouvre donc la BOÎTE DE LECTURE de la maison : elle détaille ce
  //  que la ligne agrège et NOMME l'écran où les mouvements se corrigent.
  // ------------------------------------------------------------
  const verlustLesen = (v) => frage({
    titel: `🚧 ${v.baustelle}`,
    text: [v.verloren > 0 ? `${v.verloren} ${tt("verloren")}` : null,
      v.defekt > 0 ? `${v.defekt} ${tt("defekt")}` : null,
      euro(v.wertCt / 100)].filter(Boolean).join(" · "),
    details: tt("Jede einzelne Meldung steht im Verlauf des Material-Journals — dort wird sie auch korrigiert."),
    gefahr: false, okLabel: tt("Schließen"),
  });
  const immobilLesen = (x) => frage({
    titel: x.einheit ? `${x.menge} ${x.einheit} ${clean(x.name)}` : `${x.menge}× ${clean(x.name)}`,
    text: `🚧 ${x.baustelle} · ${x.tage} ${tt("Tage")} · ${euro(x.wertCt / 100)}`,
    details: tt("Diese Menge liegt draußen, ohne gebraucht zu werden.") + " "
      + tt("In der Echtzeit-Übersicht des Material-Journals lässt sie sich zurückholen oder umbuchen."),
    gefahr: false, okLabel: tt("Schließen"),
  });
  /** Enter/Espace = clic : ce qui s'ouvre à la souris s'ouvre au clavier. */
  const tasteOeffnen = (fn) => (ev) => {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    ev.preventDefault(); fn();
  };

  // 6.2 — pour l'article cherché : qu'est-ce qui traîne déjà dehors ?
  const wieder = useMemo(() => {
    const n = clean(suche);
    if (!n) return null;
    const treffer = [...bestand, ...positionen]
      .find((a) => clean(a.name).toLowerCase().includes(n.toLowerCase()));
    if (!treffer) return null;
    return { name: treffer.name, einheit: clean(treffer.einheit) || "", ...wiederverwendung(
      { artikelId: treffer.artikelId, name: treffer.name, menge: 9999, baustelle: zielBs },
      { vorhanden: [...positionen.map((p) => ({ ...p, lage: p.lage || lageVon(p.status), benutzt: p.benutzt })),
        ...freigeworden.map((p) => ({ ...p, lage: p.lage || "verfuegbar", storniert: true }))] }) };   // team (même Baustelle) · storniert · benutzt
  }, [suche, positionen, bestand, freigeworden, zielBs]);

  return (
    // 05.09.2026, ronde PREMIUM — `mat-lage` n'ajoute aucun texte et ne
    // déplace rien : c'est l'ancre qui permet à la feuille de donner à CET
    // écran la matière du territoire (cartes, chiffres tabulaires, anneau
    // de focus sur les tuiles cliquables) sans toucher au `.kf-lt` que onze
    // autres écrans partagent.
    <div className="kf-lt mat-lage">{/* H-MAT-VERLUST (12.11) : la perte en tête de Lage — rien sans l'interrupteur */}<VerlustMelden />
      {/* ---------- 6.3 ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📦")}</span>
          <span className="sec-t">{tt("BESTANDSLAGE")}</span>
          <span className="sec-act fns">{lage.einheitenVollstaendig && lage.einheiten.gesamt.length
            ? einheitenWort(lage.einheiten.gesamt) : `${zahlOderStrich(lage.gesamt, QUELLE.material)} ${tt("Einheiten")}`}</span>
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Neun echte Zustände statt einer Liste von Statustexten. « Frei » ist, was niemandem versprochen ist — alles andere ist gebunden, auch wenn es im Lager steht.")}</div>
          <div className="kf-zahlen" style={{ marginTop: 10 }}>
            {MAT_LAGE.filter((l) => lage[l] > 0).map((l) => (
              <div key={l} className="kf-zahl">
                <b className={"tnum " + (LAGE_FARBE[l] || "")}>{zahlWort(l)}</b>
                <span>{tt(LAGE_WORT[l])}</span>
              </div>
            ))}
            <div className="kf-zahl"><b className="tnum green">{zahlOderStrich(zahlWort("frei"), QUELLE.material)}</b>
              <span>{tt("frei verfügbar")}</span></div>
            <div className="kf-zahl"><b className="tnum amber">{zahlOderStrich(zahlWort("gebunden"), QUELLE.material)}</b>
              <span>{tt("gebunden")}</span></div>
          </div>
        </div>
      </section>

      {/* ---------- 6.2 ---------- */}
      <section className="sec" data-anker="material-lage-reutilisation">
        <div className="sec-h"><span className="sec-n">{secIkone("♻")}</span>
          <span className="sec-t">{tt("VOR DEM NEU-AUSGEBEN")}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Bevor etwas Neues rausgeht: was liegt schon draußen? Beim Team, durch eine Stornierung frei geworden, in Rückgabe, ausgegeben und nachweislich unbenutzt, oder auf einer Baustelle nebenan — in dieser Reihenfolge.")}</div>
          {/* 04.09.2026, audit des champs (R7) : la maison a déjà `.inp.search`
              (max-width 280) — 320 px réinventait la largeur pour rien. */}
          <label className="lbl" style={{ marginTop: 8 }}>{tt("Artikel suchen")}
            <input className="inp search" value={suche}
              placeholder={tt("Artikel suchen …")} onChange={(e) => setSuche(e.target.value)} /></label>
          {baustellen.length > 0 && <label className="lbl" style={{ marginTop: 8 }}>{tt("Für Baustelle")}
            <JosanWahl className="inp" data-anker="material-lage-ziel-baustelle" value={zielBs} onChange={(e) => setZielBs(e.target.value)}>
              <option value="">{tt("— keine bestimmte —")}</option>
              {baustellen.map((x) => <option key={x} value={x}>{x}</option>)}
            </JosanWahl></label>}
          {wieder && (
            <div className="kf-liste" style={{ marginTop: 10 }}>
              {!wieder.quellen.length && (
                <div className="hint">{clean(wieder.name)}: {tt(leerSatz("nichts wiederverwendbar — neu ausgeben", QUELLE.material))}</div>
              )}
              {wieder.quellen.map((q, i) => (
                <div key={i} className="kf-item gruen">
                  <div className="kf-item-h">
                    {/* §17.24 : « 50× Kabel » promet des pièces. Quand l'unité
                        est connue, elle se dit ; sinon le « × » d'aujourd'hui reste. */}
                    <b className="kf-item-t">{wieder.einheit
                      ? `${q.nutzbar} ${wieder.einheit} ${clean(wieder.name)}`
                      : `${q.nutzbar}× ${clean(wieder.name)}`}</b>
                    <span className="grow" />
                    <span className="kf-chip gruen">{tt(q.grund)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------- 6.6 ---------- */}
      <section className="sec" data-anker="material-lage-cout-pour-rien">
        <div className="sec-h"><span className="sec-n">{secIkone("📉")}</span>
          <span className="sec-t">{tt("WAS DAS MATERIAL UMSONST KOSTET")}</span>
          <span className="sec-act fns">{tt(leerSatz(analyse.text, QUELLE.material))}</span>
        </div>
        <div className="sec-b">
          {analyse.verlusteJeBaustelle.length > 0 && (
            <>
              <div className="lbl">{tt("Verluste & Schäden je Baustelle")}</div>
              <div className="kf-liste">
                {analyse.verlusteJeBaustelle.map((v) => (
                  <div key={v.baustelle} className="kf-item rot klickbar"
                    role="button" tabIndex={0} title={tt("Öffnen")}
                    onClick={() => verlustLesen(v)} onKeyDown={tasteOeffnen(() => verlustLesen(v))}>
                    <div className="kf-item-h"><b className="kf-item-t">{v.baustelle}</b>
                      <span className="grow" />
                      {v.verloren > 0 && <span className="kf-chip rot">{v.verloren} {tt("verloren")}</span>}
                      {v.defekt > 0 && <span className="kf-chip orange">{v.defekt} {tt("defekt")}</span>}
                      <b className="tnum">{euro(v.wertCt / 100)}</b>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          {analyse.immobil.length > 0 && (
            <>
              <div className="lbl" style={{ marginTop: 10 }}>{tt("Liegt draußen und wird nicht gebraucht")}</div>
              <div className="kf-liste">
                {analyse.immobil.slice(0, 8).map((x, i) => (
                  <div key={i} className="kf-item orange klickbar"
                    role="button" tabIndex={0} title={tt("Öffnen")}
                    onClick={() => immobilLesen(x)} onKeyDown={tasteOeffnen(() => immobilLesen(x))}>
                    <div className="kf-item-h"><b className="kf-item-t">{x.einheit ? `${x.menge} ${x.einheit} ${x.name}` : `${x.menge}× ${x.name}`}</b>
                      <span className="grow" />
                      <span className="kf-chip grau">{x.baustelle}</span>
                      <span className="kf-chip orange">{x.tage} {tt("Tage")}</span>
                      <b className="tnum">{euro(x.wertCt / 100)}</b>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          {analyse.knapp.length > 0 && (
            <>
              <div className="lbl" style={{ marginTop: 10 }}>{tt("Unter Mindestbestand")}</div>
              <div className="kf-liste">
                {/* BUGS-947 · S170-7 — DEUX ARTICLES DU MEME NOM NE PARTAGENT
                    PAS UNE CLE. Le nom NU, pose en cle, fabriquait des doublons
                    des que le catalogue porte deux homonymes (le meme doublon
                    qui causait S175-8) : React avertit, et il peut reutiliser
                    la mauvaise ligne au re-rendu — un chiffre de stock sous le
                    mauvais nom. L'id quand il existe, sinon le nom ET le rang,
                    qui est unique par construction. */}
                {analyse.knapp.map((k, i) => (
                  <div key={k.id ?? `${k.name}|${i}`} className="kf-item rot">
                    <div className="kf-item-h"><b className="kf-item-t">{k.name}</b>
                      <span className="grow" />
                      <span className="fns">{k.menge} / {k.minMenge}{k.einheit ? ` ${k.einheit}` : ""}</span>
                      <span className="kf-chip rot">−{k.fehlt}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          {analyse.ueberbestand.length > 0 && (
            <>
              <div className="lbl" style={{ marginTop: 10 }}>{tt("Überbestand — Geld, das im Regal liegt")}</div>
              <div className="kf-liste">
                {/* BUGS-947 · S170-7 — meme regle pour la liste du surstock. */}
                {analyse.ueberbestand.slice(0, 8).map((u, i) => (
                  <div key={u.id ?? `${u.name}|${i}`} className="kf-item">
                    <div className="kf-item-h"><b className="kf-item-t">{u.name}</b>
                      <span className="grow" />
                      <span className="fns">{u.menge}{u.einheit ? ` ${u.einheit}` : ""} {tt("auf Lager")}</span>
                      <span className="kf-chip grau">
                        {u.monate == null ? tt("nie verbraucht") : `${u.monate} ${tt("Monate Vorrat")}`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          {analyse.text === "nichts Auffälliges" && (
            <div className="hint">{tt(leerSatz("Nichts Auffälliges — kein Verlust, nichts Liegengebliebenes.", QUELLE.material))}</div>
          )}
        </div>
      </section>
    </div>
  );
}
