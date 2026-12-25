// ============================================================
//  VUE ② — NICHT OPTIMIERTE FAHRTEN (Konzept 07.08 §19.2).
//  Même Baustelle, horaires proches, véhicules séparés, capacité
//  inutilisée — plus l'alerte Kraftstoff (§16) : une équipe validée à
//  N véhicules qui dépose plus de N demandes. La machine montre,
//  l'homme regroupe (Wortlaut 34).
// ============================================================
import { useWochenFilter } from "../../kraftstoff/kopfWoche1225.js"; import KopfWocheZeile from "../../kraftstoff/components/KopfWocheZeile.jsx"; import { useEffect, useRef } from "react"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { useAutomatikDarf } from "../../../lib/automatikTor.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { FAHRG_KEY } from "../repository.js";   // T28 (12.11) : la panne n'est pas « rien »
import { notificationsRepository } from "../../notifications/repository.js"; import { konfliktGlocken, FG_NUR_LESEN } from "../fgSchreibweg.js";   // 30.10.2026 · audit 07-B-03, B-04

export default function FgNichtOptimiert({ kopf = null, zusammen = [], leer = [], doppel = [],
  erkannt = [], konflikte = [], onFahrtAusVorschlag, darfIchSchreiben = false }) {
  const wf = useWochenFilter(kopf), gezeigt = wf.nur(konflikte, (k) => k.datum);   // 25.12 : die Glocken gehen weiter über alle Wochen
  const automatik = useAutomatikDarf(); const gesendet = useRef("");   // 07-B-04 : la signature du dernier lot parti
  // §16 — l'alerte carburant part chez Kraftstoff, id déterministe :
  // elle se remplace au fil des jours, elle ne s'empile pas. 07-B-04 : et seulement d'une session qui ÉCRIT, une fois par contenu.
  useEffect(() => { if (!automatik) return;   // 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne s'écrit seul (lib/automatikTor.js)
    const { senden, signatur } = konfliktGlocken(konflikte, { darf: darfIchSchreiben, zuletzt: gesendet.current }); if (!senden) return; gesendet.current = signatur;
    // Un LOT : une lecture pour tous les conflits, pas une par conflit.
    notificationsRepository.sendeAlle(konflikte.map((k) => ({
      id: `fg-kstoff:${k.datum}:${String(k.baustelle).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      an: "dispo:kraftstoff", typ: "fahrgemeinschaft_kraftstoff_konflikt",
      prioritaet: "warnung", titel: tt("Kraftstoff-Anfragen prüfen"),
      text: k.text, ziel: { view: "fuel" },
    }))).catch(() => { gesendet.current = ""; });
  }, [konflikte, darfIchSchreiben, automatik]);

  const nichts = !zusammen.length && !leer.length && !doppel.length && !erkannt.length && !konflikte.length;

  /* 14.10.2026, ANC3 — `fg-nicht-optimiert` (5 citations) nomme « la ligne d'un
     doublon / voiture vide / conflit Kraftstoff » : TROIS des quatre listes de
     cet écran, et une quatrième (« zusammenlegen? ») de même forme. Chaque liste
     a son propre `.map()` : porter le nom sur la ligne l'écrirait quatre fois
     dans le source, et une ancre nomme UN élément (banc n°467 ④). C'est donc la
     section qui le porte — les quatre sortes de ligne se visent en descendant
     (`[data-anker="fg-nicht-optimiert"] .drow`), et leur jeton d'état dit
     laquelle. Ce fichier ne portait aucune ancre. */
  return (
    <section className="sec" data-anker="fg-nicht-optimiert">
      <div className="sec-h"><span className="sec-n">{secIkone("🧐")}</span>
        {/* BUGS-947 S131-6 : le compte du titre oubliait `erkannt`, alors
            que ces cartes sont listees juste en dessous. Le titre annonçait
            « 3 » et l oeil en comptait cinq — et un etat vide se juge sur les
            CINQ listes (`nichts`, plus haut), pas sur quatre. */}
        <span className="sec-t">{tt("NICHT OPTIMIERTE FAHRTEN")} ({zusammen.length + leer.length + doppel.length + erkannt.length + konflikte.length})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Gleiche Baustelle, getrennte Autos, leere Plätze — und Kraftstoff-Anfragen, die einer bestätigten Fahrgemeinschaft widersprechen. Die App zeigt; zusammengelegt wird von Hand.")}</div>{konflikte.length > 0 && <KopfWocheZeile filter={wf} n={gezeigt.length} von={konflikte.length} />}

        {/* ============================================================
            04.09.2026, ronde « formatage » — QUATRE LISTES, QUATRE
            GABARITS. Le jeton d'état prenait la largeur de son MOT :
            « doppelt » tenait sur 60 px, « zusammenlegen? » sur 140 —
            les textes qui suivaient ne commençaient donc jamais à la même
            abscisse, et le lecteur redescendait en zigzag. Pire, la ligne
            « zusammenlegen? » collait l'économie à la phrase avec un tiret
            cadratin (« … — Einsparung: 1 Auto(s) ») : deux informations de
            rang différent dans une seule phrase de 120 caractères.

            Une seule forme désormais, celle de la maison : jeton d'état en
            colonne FIXE à gauche, texte qui replie au milieu, valeur à
            droite en chiffres tabulaires.
            ============================================================ */}
        {gezeigt.map((k, i) => (
          <div key={"k" + i} className="drow">
            <span className="w150 dchip"><span className="wchip red">⛽ {tt("Kraftstoff")}</span></span>
            <span className="grow">{k.text}</span></div>))}
        {zusammen.map((v, i) => (
          <div key={i} className="drow">
            <span className="w150 dchip"><span className="wchip blue">{tt("zusammenlegen?")}</span></span>
            <span className="grow">{v.text}</span>
            <span className="mono dwert">−{v.einsparung} {tt("Auto(s)")}</span></div>))}
        {leer.map((l, i) => (
          <div key={"l" + i} className="drow">
            <span className="w150 dchip"><span className="wchip amber">{tt("fährt leer")}</span></span>
            <span className="grow">{l.text}</span></div>))}
        {doppel.map((d, i) => (
          <div key={"d" + i} className="drow">
            <span className="w150 dchip"><span className="wchip red">{tt("doppelt")}</span></span>
            <span className="grow">{d.name}
              <span className="fns drow-sub">{tt("in zwei Autos am selben Tag")} · {d.baustellen.join(" · ")}</span></span></div>))}

        {/* n°113 : la vue d'ensemble du JOUR, tous chantiers. */}
        {erkannt.map((v, i) => (
          <div key={"e" + i} className="uk-karte">
            <div className="uk-kopf">
              <b className="uk-name">🚗 {v.baustellen.join(" + ")}</b>
              <span className="wchip slate">🕓 {v.uhrzeit || "—"}</span>
              <span className="wchip slate">{v.mitglieder.length} 👥</span>
              {v.gleicheZone && <span className="wchip green">🏠 {tt("gleiche Zone")}</span>}
              {v.baustellen.length > 1 && <span className="wchip blue">{tt("nahe Baustellen")}</span>}
            </div>
            <div className="uk-fakten">
              {v.mitglieder.map((p) => (
                <span key={p.name}>👷 {p.name}{p.zone === "nah" ? " 🏠" : p.zone === "mittel" ? " 📍" : ""} · {p.von || "?"}</span>))}
            </div>
            <div className="uk-fakten">
              {v.fahrerKandidaten.length
                ? v.fahrerKandidaten.map((f) => (
                  <span key={f.maId}>{f.art === "privat" ? "🚙" : "🚐"} {f.name} ({f.art === "privat" ? tt("Privatauto") : tt("Dienstwagen")})</span>))
                : <span className="fns">⚠ {tt("niemand mit Auto — Fahrzeug unten von Hand wählen")}</span>}
            </div>
            {/* AUDIT G04 : dire QUI a été écarté, et pourquoi. Un « niemand
                mit Auto » silencieux sur un permis périmé se lit comme une
                panne de l'app, et l'Einsatzleitung cherche au mauvais endroit.
                04.09.2026 : les jetons vivaient DANS `.uk-fakten`, qui pose sa
                propre pastille — un chip dans une pastille, deux cadres pour
                un seul fait. Ils prennent leur rangée de jetons à eux. */}
            {(v.fahrerOhneSchein || []).length > 0 &&
              <div className="uk-kopf">
                {(v.fahrerOhneSchein || []).map((f) => (
                  <span key={"os" + f.maId} className="wchip red">
                    🚫 {f.name} — {f.grund}</span>))}
              </div>}
            {darfIchSchreiben ? <div className="uk-akt kf-lt-akt no-print">
              <button className="btn-dark" onClick={() => onFahrtAusVorschlag(v)}>➕ {tt("Fahrt anlegen")} ({v.mitglieder.length} 👥)</button>
            </div> : <div className="hint" data-testid="fg.nur-lesen">{tt(FG_NUR_LESEN)}</div>}
          </div>))}

        {/* 05.09.2026, langue de design §7 : l'etat vide a une forme. */}
        {nichts && <LeerOderFehlerSchalter quelle={FAHRG_KEY}><div className="empty fg-empty">
          <span className="empty-ic" aria-hidden="true">✓</span>
          {tt(leerSatz("Nichts zu bemängeln — alles Nötige fährt gebündelt.", QUELLE.fahrgemeinschaft))}</div></LeerOderFehlerSchalter>}
      </div>
    </section>
  );
}
