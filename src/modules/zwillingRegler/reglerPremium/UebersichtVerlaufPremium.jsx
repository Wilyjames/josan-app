// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — ONGLETS « ÜBERSICHT » ET « VERLAUF » PREMIUM (clé zwilling:regler_premium_1213).
//   Übersicht : quatre chiffres clés, puis un tableau premium (grille, jamais de débordement) : profil, comptes,
//     Vertretung, Fristen propres, lignes et leur répartition par niveau ; filtres « Heute abwesend », « Ohne Vertretung ».
//   Verlauf   : une chronologie par jour de Berlin (« Heute », « Gestern », « Mittwoch, 09.12. »), filtres par sorte,
//     chaque réglage en mots (ce qui a été réglé, avant → après, qui, quand, pourquoi) ; un état vide élégant.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { profilName } from "../components/VerteilungRegler.jsx";
import { Held, Kennzahl, Teil, Marke, Leer, Filter } from "../premium/leitstandBausteine.jsx";
import { ReglerHuelle } from "./ZielePremium.jsx";
import { farbeAn } from "../farbePremium.js";
import { uebersicht, verlaufGruppen, VERLAUF_ARTEN } from "./modell.js"; import { Titulare, ZieleJeProfil } from "../conceptReste/TitulareZiele.jsx"; import { conceptResteAn } from "../conceptReste/schalter.js"; import { chiffresReglerAn, UEBERSICHT_ZEILEN } from "../../../lib/hotfixChiffresRegler1215.js";   // hotfix:chiffres_regler_1215 (AUS : rien) ; Z1 C-reste (13.12) : zwilling:concept_reste_1213 — AUS : rien

const berlinHeute = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

export function UebersichtPremium({ daten }) {
  const [filter, setFilter] = useState("alle");
  const m = useMemo(() => daten.matrix || [], [daten]);
  const u = useMemo(() => uebersicht(m), [m]);
  const zeilen = m.filter((x) => filter === "alle" || (filter === "abwesend" ? x.abwesend : !x.vertretung));
  const farbe = farbeAn();
  if (!m.length) {
    return <ReglerHuelle anker="zwilling.regler.premium.uebersicht"><Leer ikon="leer" titel={tt("Noch keine Einstellung zu zeigen")} text={tt("Sobald Profile Konten haben, steht hier die ganze Einstellung auf einer Seite.")} /></ReglerHuelle>;
  }
  return (
    <ReglerHuelle anker="zwilling.regler.premium.uebersicht">
      <Held auge="Übersicht" satz={tt("Die ganze Einstellung auf einer Seite.")}
        text={tt("Wer jedes Profil trägt, wer es vertritt, eigene Fristen, wie viele Katalogzeilen es bekommt und auf welcher Stufe.")}
        zahl={String(u.ohneVertretung)} zahlText={tt(u.ohneVertretung === 1 ? "Profil ohne Vertretung" : "Profile ohne Vertretung")}
        zahlFuss={u.abwesend ? `${u.abwesend} ${tt("heute abwesend")}` : tt("heute niemand abwesend")} fussTon={u.abwesend ? "gefahr" : "ok"} />
      <ul className="zpl-zahlen" aria-label={tt("Kennzahlen")}>
        <Kennzahl label="Profile" wert={u.profile} fuss={`${u.konten} ${tt("Konten")}`} />
        <Kennzahl label="Heute abwesend" wert={u.abwesend} ton={u.abwesend ? "gefahr" : null} fuss={tt(u.abwesend ? "Vertretung prüfen" : "alle da")} />
        <Kennzahl label={chiffresReglerAn() ? UEBERSICHT_ZEILEN.label : "Katalogzeilen"} wert={u.zeilen.toLocaleString("de-DE")} fuss={tt(chiffresReglerAn() ? UEBERSICHT_ZEILEN.fuss : "verteilt auf die Profile")} />
        <Kennzahl label="Eigene Fristen" wert={u.fristen} fuss={tt("je Profil eingestellt")} ton="nacht" />
      </ul>
      <section className="zpl-karte" aria-label={tt("Profile")}>
        <Teil auge="Profile" titel={tt("Wer trägt, wer vertritt")} />
        <Filter label="Filter" wert={filter} setzen={setFilter} optionen={[["alle", "Alle", u.profile], ["abwesend", "Heute abwesend", u.abwesend], ["ohne", "Ohne Vertretung", u.ohneVertretung]]} />
        {zeilen.length ? (
          <ul className="zpl-tabelle">
            <li data-kopf="" className="zr-ue-kopf"><span>{tt("Profil")}</span><span>{tt(conceptResteAn() ? "Getragen von" : "Konten")}</span><span>{tt("Vertretung")}</span><span>{tt("Fristen")}</span><span>{tt("Zeilen und Stufen")}</span></li>
            {zeilen.map((x) => {
              const st = x.stufen || {};
              const summe = Object.values(st).reduce((s, n) => s + (Number(n) || 0), 0) || 1;
              return (
                <li key={x.profil} className="zr-ue-zeile" data-matrix={x.profil} {...(x.abwesend ? { "data-abwesend": "" } : {})}>
                  <span className="zr-ue-profil"><b>{tt(profilName(x.profil))}</b>{x.abwesend ? <small><Marke ton="warn">{tt("heute abwesend")}</Marke></small> : null}</span>
                  {conceptResteAn() ? <span><span className="zr-schmal-label">{tt("Getragen von")} </span><Titulare profil={x.profil} konten={x.konten} /></span> : <span><span className="zr-schmal-label">{tt("Konten")} </span><b>{x.konten}</b></span>}
                  {farbe ? <span className="zr-ue-vertretung"><span className="zr-schmal-label">{tt("Vertretung")}: </span>{x.vertretung ? <span className="zr-mit-vertretung">{tt(profilName(x.vertretung))}</span> : <span className="zr-ohne-vertretung">{tt("Keine Vertretung")}</span>}</span>
                    : <span className="zr-ue-vertretung">{x.vertretung ? <><span className="zr-schmal-label">{tt("Vertretung")}: </span>{tt(profilName(x.vertretung))}</> : <span className="zpl-leise" title={tt("keine Vertretung")}><span className="zr-schmal-label">{tt("Vertretung")}: </span>—</span>}</span>}
                  <span><span className="zr-schmal-label">{tt("Fristen")} </span><b>{x.fristen}</b></span>
                  <span className="zr-ue-zeilen">
                    <span><span>{Object.entries(st).map(([s, n]) => `${tt("Stufe")}\u00a0${s}:\u00a0${n}`).join(" · ") || tt("keine Stufen")}</span><b>{x.zeilen} {tt("Zeilen")}</b></span>
                    <span className="zr-verteilung" style={{ height: 8, width: `${Math.max(8, (Number(x.zeilen) / u.maxZeilen) * 100)}%` }} role="img" aria-label={`${x.zeilen} ${tt("Zeilen")}`}>
                      {[1, 2, 3, 4].map((n) => (st[n] ? <i key={n} className={`zr-v${n}`} style={{ width: `${(st[n] / summe) * 100}%` }} /> : null))}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        ) : <Leer ikon="leer" titel={tt(filter === "abwesend" ? "Heute fehlt niemand" : "Jedes Profil hat eine Vertretung")} text={tt("Mit „Alle“ siehst du wieder jedes Profil.")} aktion={<button type="button" className="zpl-knopf" onClick={() => setFilter("alle")}>{tt("Alle zeigen")}</button>} />}
      </section>{conceptResteAn() ? <section className="zpl-karte"><ZieleJeProfil profile={zeilen.map((x) => x.profil)} /></section> : null}
    </ReglerHuelle>
  );
}

export function VerlaufPremium({ liste = [], ziele = [], heute = null }) {
  const [filter, setFilter] = useState("alle");
  const namen = useMemo(() => Object.fromEntries((ziele || []).map((z) => [z.modell, z.name])), [ziele]);
  const v = useMemo(() => verlaufGruppen(liste, { heute: heute || berlinHeute(), filter, namen }), [liste, heute, filter, namen]);
  if (!liste.length) {
    return (
      <ReglerHuelle anker="zwilling.regler.premium.verlauf">
        <Leer ikon="verlauf" titel={tt("Noch keine Einstellung")} text={tt("Jede Änderung erscheint hier — was, vorher und nachher, wer, wann und warum.")} />
      </ReglerHuelle>
    );
  }
  return (
    <ReglerHuelle anker="zwilling.regler.premium.verlauf">
      <section className="zpl-karte" aria-label={tt("Verlauf")}>
        <Teil auge="Verlauf" titel={tt("Jede Einstellung, nachvollziehbar")} rechts={<span className="zpl-leise">{liste.length} {tt(liste.length === 1 ? "Eintrag" : "Einträge")}</span>} />
        <Filter label="Filter" wert={filter} setzen={setFilter}
          optionen={[["alle", "Alle", v.anzahl.alle], ...Object.keys(VERLAUF_ARTEN).filter((k) => v.anzahl[k]).map((k) => [k, { frist: "Fristen", soll: "Soll", autonomie: "Selbstständigkeit", szenario: "Szenarien" }[k], v.anzahl[k]])]} />
        {v.gruppen.length ? (
          <ol className="zr-tage">
            {v.gruppen.map((g) => (
              <li key={g.tag} className="zr-tag">
                <h4>{tt(g.label)}</h4>
                <ol className="zr-chrono">
                  {g.zeilen.map((z, i) => (
                    <li key={`${z.am}:${i}`} className="zr-ereignis" data-art={z.art}>
                      <div>
                        <b>{tt(z.titel)}{z.was ? ` · ${tt(z.was)}` : ""}</b>
                        {z.wechsel ? <span className="zr-wechsel">{z.neu ? <span className="zpl-leise">{tt("neu")}:</span> : <><s>{tt(z.vorherText)}</s><span aria-hidden="true">→</span></>}<b>{tt(z.nachherText)}</b></span> : null}
                        <small>{tt(profilName(z.von_profil))}{z.grund ? ` · „${z.grund}“` : ""}</small>
                      </div>
                      <time dateTime={z.am}>{z.uhr} {tt("Uhr")}</time>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
        ) : <Leer ikon="verlauf" titel={tt("Nichts in dieser Auswahl")} aktion={<button type="button" className="zpl-knopf" onClick={() => setFilter("alle")}>{tt("Alle zeigen")}</button>} />}
      </section>
    </ReglerHuelle>
  );
}
