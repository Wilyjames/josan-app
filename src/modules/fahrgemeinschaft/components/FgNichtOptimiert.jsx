// ============================================================
//  VUE ② — NICHT OPTIMIERTE FAHRTEN (Konzept 07.08 §19.2).
//  Même Baustelle, horaires proches, véhicules séparés, capacité
//  inutilisée — plus l'alerte Kraftstoff (§16) : une équipe validée à
//  N véhicules qui dépose plus de N demandes. La machine montre,
//  l'homme regroupe (Wortlaut 34).
// ============================================================
import { useEffect } from "react";
import { tt } from "../../../i18n.js";
import { notificationsRepository } from "../../notifications/repository.js";

export default function FgNichtOptimiert({ zusammen = [], leer = [], doppel = [],
  erkannt = [], konflikte = [], onFahrtAusVorschlag }) {

  // §16 — l'alerte carburant part chez Kraftstoff, id déterministe :
  // elle se remplace au fil des jours, elle ne s'empile pas.
  useEffect(() => {
    if (!konflikte.length) return;
    // Un LOT : une lecture pour tous les conflits, pas une par conflit.
    notificationsRepository.sendeAlle(konflikte.map((k) => ({
      id: `fg-kstoff:${k.datum}:${String(k.baustelle).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      an: "dispo:kraftstoff", typ: "fahrgemeinschaft_kraftstoff_konflikt",
      prioritaet: "warnung", titel: tt("Kraftstoff-Anfragen prüfen"),
      text: k.text, ziel: { view: "fuel" },
    }))).catch(() => {});
  }, [konflikte]);

  const nichts = !zusammen.length && !leer.length && !doppel.length && !erkannt.length && !konflikte.length;

  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🧐</span>
        <span className="sec-t">{tt("NICHT OPTIMIERTE FAHRTEN")} ({zusammen.length + leer.length + doppel.length + konflikte.length})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Gleiche Baustelle, getrennte Autos, leere Plätze — und Kraftstoff-Anfragen, die einer bestätigten Fahrgemeinschaft widersprechen. Die App zeigt; zusammengelegt wird von Hand.")}</div>

        {konflikte.map((k, i) => (
          <div key={"k" + i} className="drow"><span className="wchip red">⛽ {tt("Kraftstoff")}</span>
            <span className="grow">{k.text}</span></div>))}
        {zusammen.map((v, i) => (
          <div key={i} className="drow"><span className="wchip blue">{tt("zusammenlegen?")}</span>
            <span className="grow">{v.text} — {tt("Einsparung")}: {v.einsparung} {tt("Auto(s)")}</span></div>))}
        {leer.map((l, i) => (
          <div key={"l" + i} className="drow"><span className="wchip amber">{tt("fährt leer")}</span>
            <span className="grow">{l.text}</span></div>))}
        {doppel.map((d, i) => (
          <div key={"d" + i} className="drow"><span className="wchip red">{tt("doppelt")}</span>
            <span className="grow">{d.name}: {tt("in zwei Autos am selben Tag")} ({d.baustellen.join(" + ")})</span></div>))}

        {/* n°113 : la vue d'ensemble du JOUR, tous chantiers. */}
        {erkannt.map((v, i) => (
          <div key={"e" + i} className="uk-karte">
            <div className="uk-kopf">
              <b className="uk-name">🚗 {v.baustellen.join(" + ")}</b>
              <span className="wchip slate">{v.uhrzeit || "—"}</span>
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
              {/* AUDIT G04 : dire QUI a été écarté, et pourquoi. Un « niemand
                  mit Auto » silencieux sur un permis périmé se lit comme une
                  panne de l'app, et l'Einsatzleitung cherche au mauvais endroit. */}
              {(v.fahrerOhneSchein || []).map((f) => (
                <span key={"os" + f.maId} className="wchip red">
                  🚫 {f.name} — {f.grund}</span>))}
            </div>
            <div className="uk-akt no-print">
              <button className="btn-dark" onClick={() => onFahrtAusVorschlag(v)}>➕ {tt("Fahrt anlegen")} ({v.mitglieder.length} 👥)</button>
            </div>
          </div>))}

        {nichts && <div className="hint" style={{ marginTop: 8 }}>{tt("Nichts zu bemängeln — alles Nötige fährt gebündelt.")}</div>}
      </div>
    </section>
  );
}
