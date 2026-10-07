// ============================================================
//  P2 · 01.10.2026 — LE PANNEAU DU PLANUNGSASSISTENT.
//  (Wortlaut 332 et Wortlaut 333 ; docs/KONZEPT-PLANUNGSASSISTENT-V2.md,
//   sections 3 à 6 : un seul panneau, trois onglets.)
//
//  CE QU'IL FAIT. Il montre ce que la semaine DEMANDE (« Zu tun »), et il
//  PROPOSE un plan (« Vorschlag ») : pour chaque poste ouvert, une personne,
//  ses raisons en phrases, les suivantes à portée de doigt, ou le motif pour
//  lequel le poste reste vide.
//
//  CE QU'IL NE FAIT PAS. Il n'écrit rien. Le brouillon vient de
//  `lib/planung/wochenVorschlag.js`, qui travaille sur une copie ; une ligne
//  ne se pose qu'au clic, par la porte que l'hôte lui passe (`onUebernehmen`,
//  qui est `setP`), avec ses gardes et sa trace. Une ligne posée pendant la
//  session se retire d'un geste (`onZuruecknehmen`).
//
//  Le brouillon n'est PAS recalculé à chaque rendu : il se calcule au clic
//  (« Woche vorschlagen »), et il est jeté dès que la semaine affichée change,
//  parce qu'une proposition faite pour un autre plan ne vaut plus rien.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { wochenVorschlag, zuTun, vorschlagGruende, uebergangenText, offenText, ZU_TUN } from "../../../lib/planung/wochenVorschlag.js";
// 02.10.2026 · Wortlaut 340 — les lots E, F et G du concept (sections 6, 7, 8).
import { ersatzVorschlag, fehlendeAdressen, stundenText } from "../../../lib/planung/wochenLots.js";
import PlanungsVergleich from "./PlanungsVergleich.jsx";
// 07.10.2026 · Wortlaut 379 : la liste « Zu tun » se range au lieu d'énumérer.
import { zuTunGruppieren, funktionenText, ZU_TUN_FILTER } from "../../../lib/planung/zuTunGruppen.js";
// Lot H (section 9) : « Plane Hanau am Montag, 22 bis 6, eine SA und zwei SI ».
import { planSatz, kastenAusSatz } from "../../../lib/planung/planSatz.js";

/** Ce que la phrase n'a pas dit, en mots. Des clés que `tt()` traduit. */
const SATZ_FEHLT = {
  baustelle: "die Baustelle", tag: "der Tag", tag_ausserhalb: "ein Tag dieser Woche",
  uhrzeit: "die Uhrzeit (von … bis …)", posten: "mindestens eine Funktion",
};

const tagText = (iso, sprache) => {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  try { return d.toLocaleDateString(sprache, { weekday: "short", day: "2-digit", month: "2-digit" }); } catch { return iso; }
};
const schluessel = (z) => `${z.bi}|${z.pi}|${z.d}`;

export default function PlanungsPanel({
  week = null, ctxFuer = null, gewichte = null, stammdaten = null, tuerKontext = null,
  sprache = "de", nurLesen = false,
  onUebernehmen = null, onZuruecknehmen = null,
  // Lot G : l'hôte ouvre sa saisie groupée des adresses. Sans ce fil, la file
  // se LIT et ne propose pas de geste : un bouton sans porte serait un geste mort.
  onAdressenErfassen = null,
  // Lot H : l'hôte pose le Kasten du brouillon par SA porte (`mut`, avec ses
  // gardes de mois clos et de lecture seule). Sans ce fil, la phrase se lit
  // et le brouillon se montre, mais rien ne propose de le poser.
  onKastenAnlegen = null,
  // Wortlaut 379 : une ligne de postes ouverts ouvre SON Kasten. Sans ce fil,
  // la ligne se lit et ne propose pas de bouton.
  onKastenOeffnen = null,
}) {
  const [reiter, setReiter] = useState("zutun");
  const [entwurf, setEntwurf] = useState(null);       // { tag, r } : le brouillon et la semaine qui l'a vu naître
  const [stand, setStand] = useState({});             // par ligne : { name } posé, ou { abgelehnt:true }
  // Lot E : le remplaçant proposé pour une affectation, par ligne. Calculé au
  // clic ; jeté avec la semaine, comme le brouillon.
  const [ersatz, setErsatz] = useState({ tag: null, zeilen: {} });
  // Lot H : la phrase tapée, et ce que la maison en a lu.
  const [satz, setSatz] = useState("");
  // Lot I (Wortlaut 343) : au téléphone, le contenu du panneau vit dans un
  // TIROIR qui monte du bas. L'entrée (le titre, les comptes, « Woche
  // vorschlagen ») reste en haut, avant le plan (Wortlaut 338). Au bureau, cet
  // état ne joue pas : la feuille montre toujours le contenu.
  const [tiroir, setTiroir] = useState(false);
  // Wortlaut 379 : le filtre de la liste et les jours que l'usager a repliés
  // ou dépliés lui-même (par index de jour ; absent = le choix par défaut).
  const [zuTunFilter, setZuTunFilter] = useState(ZU_TUN_FILTER.ALLE);
  const [zuTunZu, setZuTunZu] = useState({});
  const [gelesen, setGelesen] = useState(null);
  const wochenTag = week ? week.tag : null;

  // « Zu tun » se lit sur la semaine affichée : il suit chaque écriture.
  const liste = useMemo(
    () => zuTun({ week, stammdaten, tuerKontext, t: tt }),
    [week, stammdaten, tuerKontext],
  );

  // Un brouillon né pour une autre semaine ne se montre pas.
  const r = entwurf && entwurf.tag === wochenTag ? entwurf.r : null;

  const vorschlagen = () => {
    setStand({});
    setEntwurf({ tag: wochenTag, r: wochenVorschlag({ week, ctxFuer, gewichte }) });
    setReiter("vorschlag");
    setTiroir(true);
  };
  const uebernehmen = (z, name) => {
    if (nurLesen || !onUebernehmen || !name) return;
    onUebernehmen(z, name);
    setStand((s) => ({ ...s, [schluessel(z)]: { name } }));
  };
  const zuruecknehmen = (z) => {
    if (nurLesen || !onZuruecknehmen) return;
    onZuruecknehmen(z);
    setStand((s) => { const n = { ...s }; delete n[schluessel(z)]; return n; });
  };
  const ablehnen = (z) => setStand((s) => ({ ...s, [schluessel(z)]: { abgelehnt: true } }));

  const offeneZeilen = r && r.gemessen ? r.zeilen.filter((z) => z.vorschlag && !stand[schluessel(z)]) : [];
  const alleUebernehmen = () => { for (const z of offeneZeilen) uebernehmen(z, z.vorschlag); };

  const zahlZuTun = liste.gemessen ? liste.punkte.length : null;

  // ---- lot E : « Ersatz vorschlagen », là où le conflit se voit ----
  const ersatzZeilen = ersatz.tag === wochenTag ? ersatz.zeilen : {};
  const ersatzSuchen = (p) => {
    const e = ersatzVorschlag({ week, ctxFuer, gewichte, punkt: p });
    setErsatz((alt) => ({ tag: wochenTag, zeilen: { ...(alt.tag === wochenTag ? alt.zeilen : null), [schluessel(p)]: e } }));
  };
  const ersetzen = (p, name) => {
    if (nurLesen || !onUebernehmen || !name) return;
    onUebernehmen(p, name);
    setErsatz((alt) => { const z = { ...(alt.tag === wochenTag ? alt.zeilen : null) }; delete z[schluessel(p)]; return { tag: wochenTag, zeilen: z }; });
  };

  // ---- lot H : un Kasten depuis une phrase ----
  const satzLesen = () => setGelesen({ tag: wochenTag, r: planSatz(satz, { week }) });
  const satzR = gelesen && gelesen.tag === wochenTag ? gelesen.r : null;
  const satzKasten = satzR ? kastenAusSatz(satzR) : null;
  const kastenAnlegen = () => {
    if (nurLesen || !onKastenAnlegen || !satzKasten) return;
    const r0 = onKastenAnlegen(satzKasten, satzR.werte);
    if (r0 === false) return;          // la porte de l'hôte a refusé, et l'a dit
    setSatz(""); setGelesen(null); setEntwurf(null); setReiter("zutun");
  };

  // ---- lot G : les adresses qui manquent, comme une file ----
  const adressen = useMemo(() => fehlendeAdressen({ week, stammdaten }), [week, stammdaten]);
  const zahlAdressen = adressen.gemessen ? adressen.zahl.baustellen + (adressen.zahl.personen || 0) : null;

  return (
    <section className="pa2" data-anker="planung.panel" aria-label={tt("Planungsassistent")}>
      <header className="pa2-kopf">
        <h3 className="pa2-titel">{tt("Planungsassistent")}</h3>
        {!nurLesen ? (
          <button type="button" className="pa2-btn pa2-btn-stark" data-anker="planung.woche-vorschlagen"
            disabled={!week || typeof ctxFuer !== "function"}
            title={!week || typeof ctxFuer !== "function" ? tt("Der Plan ist noch nicht gelesen.") : tt("Für jeden offenen Posten eine Person vorschlagen — nichts wird ohne dein Ja eingetragen.")}
            onClick={vorschlagen}>{tt("Woche vorschlagen")}</button>
        ) : null}
        {/* La poignée du tiroir : visible au téléphone seulement (la feuille). */}
        <button type="button" className="pa2-btn pa2-griff" data-anker="planung.tiroir-oeffnen"
          aria-expanded={tiroir} onClick={() => setTiroir(true)}>
          {tt("Öffnen")}{zahlZuTun ? <span className="pa2-zahl">{zahlZuTun}</span> : null}
        </button>
      </header>

      {tiroir ? <div className="pa2-schleier" data-anker="planung.tiroir-schleier" onClick={() => setTiroir(false)} /> : null}
      <div className={"pa2-koerper" + (tiroir ? " pa2-auf" : "")} data-anker="planung.tiroir"
        role={tiroir ? "dialog" : undefined} aria-label={tiroir ? tt("Planungsassistent") : undefined}>
        <div className="pa2-tiroir-kopf">
          <b>{tt("Planungsassistent")}</b>
          <button type="button" className="pa2-btn" data-anker="planung.tiroir-schliessen"
            onClick={() => setTiroir(false)}>{tt("Schließen")}</button>
        </div>

      {/* Lot H — la phrase. Elle ne pose rien : elle se LIT, le brouillon se
          montre, et « Kasten anlegen » passe par la porte de l'hôte. */}
      {!nurLesen ? (
        <div className="pa2-satz" data-anker="planung.satz">
          <input className="pa2-satz-feld" data-anker="planung.satz-feld" type="text" value={satz}
            aria-label={tt("In einem Satz planen")}
            placeholder={tt("Plane Hanau am Montag, 22 bis 6, eine SA und zwei SI")}
            onChange={(e) => { setSatz(e.target.value); setGelesen(null); }}
            onKeyDown={(e) => { if (e.key === "Enter" && satz.trim()) satzLesen(); }} />
          <button type="button" className="pa2-btn" data-anker="planung.satz-lesen" disabled={!satz.trim() || !week}
            title={!week ? tt("Der Plan ist noch nicht gelesen.") : !satz.trim() ? tt("Zuerst einen Satz schreiben.") : ""}
            onClick={satzLesen}>{tt("Entwurf zeigen")}</button>
          {satzR && !satzR.erkannt
            ? <p className="pa2-leer pa2-satz-antwort" data-anker="planung.satz-antwort">{tt("Das ist kein Planungssatz. Er beginnt mit „Plane“, dann Baustelle, Tag, Uhrzeit und Funktionen.")}</p> : null}
          {satzR && satzR.erkannt ? (
            <div className="pa2-ersatz pa2-satz-antwort" data-anker="planung.satz-antwort">
              <p className="pa2-wer">
                {satzR.werte.baustelle || "…"} · {satzR.werte.datum ? tagText(satzR.werte.datum, sprache) : "…"} · {satzR.werte.von ? `${satzR.werte.von}-${satzR.werte.bis}` : "…"}
              </p>
              {satzR.werte.posten.length
                ? <p className="pa2-gruende">{satzR.werte.posten.map((x) => `${x.anzahl} × ${x.funktion}`).join(" · ")}</p> : null}
              {satzR.fehlend.length
                ? <p className="pa2-leer" data-anker="planung.satz-fehlt">{tt("Es fehlt noch")}: {satzR.fehlend.map((f) => tt(SATZ_FEHLT[f] || f)).join(", ")}.</p>
                : (
                  <div className="pa2-akt">
                    <button type="button" className="pa2-btn pa2-btn-stark" data-anker="planung.kasten-anlegen"
                      disabled={!onKastenAnlegen}
                      title={tt("Legt die Baustelle mit ihren offenen Posten in dieser Woche an. Namen trägt erst der Vorschlag ein, nach deinem Ja.")}
                      onClick={kastenAnlegen}>{tt("Baustelle anlegen")}</button>
                    <button type="button" className="pa2-btn" data-anker="planung.satz-verwerfen"
                      onClick={() => { setGelesen(null); setSatz(""); }}>{tt("Verwerfen")}</button>
                  </div>
                )}
            </div>
          ) : null}
        </div>
      ) : null}

      <nav className="pa2-reiter" data-anker="planung.reiter">
        {[["zutun", "Zu tun", zahlZuTun], ["vorschlag", "Vorschlag", r && r.gemessen ? r.zahl.vorgeschlagen : null],
          ["vergleich", "Vergleich", null], ["einstellungen", "Einstellungen", zahlAdressen || null]]
          .map(([id, label, zahl]) => (
            <button key={id} type="button" className={"pa2-reit" + (reiter === id ? " pa2-reit-an" : "")}
              data-anker={"planung.reiter-" + id} aria-pressed={reiter === id} onClick={() => setReiter(id)}>
              {tt(label)}{zahl != null ? <span className="pa2-zahl">{zahl}</span> : null}
            </button>
          ))}
      </nav>

      {reiter === "zutun" ? (
        <div className="pa2-liste" data-anker="planung.zutun">
          {!liste.gemessen ? <p className="pa2-stumm">{tt("Der Plan ist noch nicht gelesen.")}</p>
            : !liste.punkte.length ? <p className="pa2-stumm">{tt("Für diese Woche ist nichts offen.")}</p>
              : (() => {
                const g = zuTunGruppieren(liste.punkte, { offenArt: ZU_TUN.OFFEN, filter: zuTunFilter });
                // Repliés par défaut au-delà du premier jour quand la liste est
                // longue : l'en-tête du jour porte ses comptes, rien n'est caché
                // sans être compté.
                const lang = liste.punkte.length > 8;
                const istZu = (t, i) => (zuTunZu[t.d] !== undefined ? zuTunZu[t.d] : (lang && i > 0));
                const einzelZeile = (p, key) => (
<div key={key} className="pa2-zeile" data-anker={"planung.zutun-" + p.art}>
                  <span className="pa2-tag">{tagText(p.datum, sprache)}</span>
                  <span className="pa2-was">
                    <b>{p.baustelle || tt("ohne Titel")}</b>
                    {p.art === ZU_TUN.OFFEN
                      ? <span> · {p.funktion} · {tt("Posten offen")}</span>
                      : <span> · {p.name}{p.funktion ? ` (${p.funktion})` : ""} · {p.grund}</span>}
                  </span>
                  {/* Lot E — le conflit se répare là où il se voit. La ligne
                      offre un remplaçant, sa raison et ce que cela coûte à ses
                      heures ; rien n'est écrit avant « Ersetzen ». */}
                  {p.art === ZU_TUN.TUER && !nurLesen && p.funktion ? (() => {
                    const e = ersatzZeilen[schluessel(p)] || null;
                    if (!e) return (
                      <button type="button" className="pa2-btn pa2-ersatz-btn" data-anker="planung.ersatz-vorschlagen"
                        disabled={typeof ctxFuer !== "function"}
                        title={typeof ctxFuer !== "function" ? tt("Der Plan ist noch nicht gelesen.") : ""}
                        onClick={() => ersatzSuchen(p)}>{tt("Ersatz vorschlagen")}</button>);
                    if (!e.gemessen) return <p className="pa2-leer pa2-ersatz" data-anker="planung.ersatz">{tt("Der Ersatz ließ sich nicht berechnen.")}</p>;
                    if (!e.zeile.vorschlag) return <p className="pa2-leer pa2-ersatz" data-anker="planung.ersatz">{offenText(e.zeile, tt)}</p>;
                    return (
                      <div className="pa2-ersatz" data-anker="planung.ersatz">
                        <p className="pa2-wer">→ {e.zeile.vorschlag}</p>
                        <p className="pa2-gruende">{vorschlagGruende(e.zeile.fakten, tt).map((g) => g.text).join(" · ")}</p>
                        <p className="pa2-gruende" data-anker="planung.ersatz-kosten">
                          {e.kosten.minuten == null ? tt("Schichtdauer nicht lesbar.")
                            : `${tt("Diese Woche")}: ${stundenText(e.kosten.wocheVorher)} → ${stundenText(e.kosten.wocheNachher)}.`}
                          {" "}{tt("Kilometer und Unterkunft: nicht berechnet.")}
                        </p>
                        <div className="pa2-akt">
                          <button type="button" className="pa2-btn pa2-btn-stark" data-anker="planung.ersetzen"
                            disabled={!onUebernehmen}
                            title={!onUebernehmen ? tt("In dieser Ansicht wird nichts eingetragen.") : ""}
                            onClick={() => ersetzen(p, e.zeile.vorschlag)}>{tt("Ersetzen")}</button>
                          {e.zeile.alternativen.map((a) => (
                            <button key={a.name} type="button" className="pa2-chip"
                              title={vorschlagGruende(a.fakten, tt).map((g) => g.text).join(" · ")}
                              onClick={() => ersetzen(p, a.name)}>{a.name}</button>
                          ))}
                        </div>
                      </div>);
                  })() : null}
                </div>
                );
                return (<>
                  <div className="pa2-filter" role="group" aria-label={tt("Filter")} data-anker="planung.zutun-filter">
                    {[[ZU_TUN_FILTER.ALLE, "Alle", g.anzahl], [ZU_TUN_FILTER.KONFLIKTE, "Konflikte", g.konflikte],
                      [ZU_TUN_FILTER.OFFEN, "Offene Posten", g.offen]].map(([id, label, zahl]) => (
                      <button key={id} type="button" className={"pa2-chip" + (zuTunFilter === id ? " pa2-chip-an" : "")}
                        aria-pressed={zuTunFilter === id} disabled={!zahl && id !== ZU_TUN_FILTER.ALLE}
                        title={!zahl && id !== ZU_TUN_FILTER.ALLE ? tt("Unter diesem Filter steht nichts offen.") : undefined}
                        onClick={() => setZuTunFilter(id)}>{tt(label)} <span className="pa2-zahl">{zahl}</span></button>
                    ))}
                  </div>
                  {g.tage.map((t, i) => {
                    const zu = istZu(t, i);
                    return (
                      <section key={t.d} className="pa2-tag-gruppe" data-anker="planung.zutun-tag">
                        <button type="button" className="pa2-tag-kopf" aria-expanded={!zu}
                          onClick={() => setZuTunZu((alt) => ({ ...alt, [t.d]: !zu }))}>
                          <span className="pa2-tag">{tagText(t.datum, sprache)}</span>
                          <span className="pa2-tag-zahl">
                            {t.konflikte ? <span className="pa2-tag-konflikt">{t.konflikte} {t.konflikte === 1 ? tt("Konflikt") : tt("Konflikte")}</span> : null}
                            {t.offen ? <span>{t.offen} {tt("Posten offen")}</span> : null}
                          </span>
                          <span className="pa2-tag-pfeil" aria-hidden="true">{zu ? "▸" : "▾"}</span>
                        </button>
                        {!zu ? t.zeilen.map((z, j) => (z.art === "einzeln"
                          ? einzelZeile(z.punkt, "e" + j)
                          : (
                            <div key={"o" + z.bi} className="pa2-zeile pa2-gruppe" data-anker={"planung.zutun-" + ZU_TUN.OFFEN}>
                              <span className="pa2-was">
                                <b>{z.baustelle || tt("ohne Titel")}</b>
                                <span> · {z.anzahl} {tt("Posten offen")}</span>
                                <span className="pa2-funktionen">{funktionenText(z.funktionen)}</span>
                              </span>
                              {onKastenOeffnen ? (
                                <button type="button" className="pa2-btn" data-anker="planung.kasten-oeffnen"
                                  onClick={() => onKastenOeffnen(z.bi)}>{tt("Öffnen")}</button>
                              ) : null}
                            </div>
                          ))) : null}
                      </section>);
                  })}
                </>);
              })()}
          {liste.gemessen && !liste.tuerGemessen
            ? <p className="pa2-hinweis">{tt("Die Planungsregeln wurden hier nicht gelesen; gezeigt werden nur die offenen Posten.")}</p> : null}
        </div>
      ) : null}

      {reiter === "vorschlag" ? (
        <div className="pa2-liste" data-anker="planung.vorschlag">
          {!r ? <p className="pa2-stumm">{tt("Noch kein Vorschlag. „Woche vorschlagen“ füllt die offenen Posten als Entwurf.")}</p>
            : !r.gemessen ? <p className="pa2-stumm">{tt("Der Plan ist noch nicht gelesen.")}</p>
              : !r.zeilen.length ? <p className="pa2-stumm">{tt("Für diese Woche ist nichts offen.")}</p>
                : (<>
                  <p className="pa2-kopfsatz" data-anker="planung.vorschlag-kopf">
                    {r.zahl.vorgeschlagen} / {r.zahl.offen} {tt("offene Posten haben einen Vorschlag.")}
                    {r.zahl.leer ? ` ${r.zahl.leer} ${tt("bleiben offen.")}` : ""}
                  </p>
                  {r.zeilen.map((z) => {
                    const s = stand[schluessel(z)] || null;
                    return (
                      <article key={schluessel(z)} className={"pa2-karte" + (s && s.name ? " pa2-karte-fest" : "")} data-anker="planung.vorschlag-zeile">
                        <div className="pa2-karte-kopf">
                          <span className="pa2-tag">{tagText(z.datum, sprache)}</span>
                          <b className="pa2-ort">{z.baustelle || tt("ohne Titel")}</b>
                          <span className="pa2-pille">{z.funktion}</span>
                          {z.uhrzeit ? <span className="pa2-zeit">{z.uhrzeit}</span> : null}
                        </div>
                        {z.vorschlag ? (
                          <>
                            <p className="pa2-wer" data-anker="planung.vorschlag-name">
                              {s && s.name ? `✓ ${s.name}` : `→ ${z.vorschlag}`}
                            </p>
                            <p className="pa2-gruende" data-anker="planung.vorschlag-gruende">
                              {vorschlagGruende(z.fakten, tt).map((g) => g.text).join(" · ")}
                            </p>
                            {!nurLesen && !(s && s.name) && !(s && s.abgelehnt) ? (
                              <div className="pa2-akt">
                                <button type="button" className="pa2-btn pa2-btn-stark" data-anker="planung.uebernehmen"
                                  onClick={() => uebernehmen(z, z.vorschlag)}>{tt("Übernehmen")}</button>
                                <button type="button" className="pa2-btn" data-anker="planung.ablehnen"
                                  onClick={() => ablehnen(z)}>{tt("Nicht so")}</button>
                              </div>
                            ) : null}
                            {!nurLesen && s && s.name ? (
                              <div className="pa2-akt">
                                <button type="button" className="pa2-btn" data-anker="planung.zuruecknehmen"
                                  onClick={() => zuruecknehmen(z)}>{tt("Zurücknehmen")}</button>
                              </div>
                            ) : null}
                            {!nurLesen && !(s && s.name) && z.alternativen.length ? (
                              <div className="pa2-alt" data-anker="planung.alternativen">
                                <span className="pa2-alt-t">{tt("Oder")}:</span>
                                {z.alternativen.map((a) => (
                                  <button key={a.name} type="button" className="pa2-chip"
                                    title={vorschlagGruende(a.fakten, tt).map((g) => g.text).join(" · ")}
                                    onClick={() => uebernehmen(z, a.name)}>{a.name}</button>
                                ))}
                              </div>
                            ) : null}
                          </>
                        ) : (
                          <p className="pa2-leer" data-anker="planung.vorschlag-leer">{offenText(z, tt)}</p>
                        )}
                        {z.uebergangen.length ? (
                          <details className="pa2-warum">
                            <summary>{tt("Wer nicht vorgeschlagen wurde")} ({z.uebergangen.length})</summary>
                            <ul>
                              {z.uebergangen.map((u) => <li key={u.name}>{u.name}: {uebergangenText(u, tt)}</li>)}
                            </ul>
                          </details>
                        ) : null}
                      </article>
                    );
                  })}
                  {!nurLesen && offeneZeilen.length > 1 ? (
                    <button type="button" className="pa2-btn pa2-btn-stark pa2-alle" data-anker="planung.alle-uebernehmen"
                      onClick={alleUebernehmen}>{tt("Alle übernehmen")} ({offeneZeilen.length})</button>
                  ) : null}
                  <p className="pa2-hinweis">{tt("Ein Vorschlag ist ein Entwurf: eingetragen wird erst mit „Übernehmen“, durch dieselbe Planungsregel wie von Hand.")}</p>
                </>)}
        </div>
      ) : null}

      {reiter === "vergleich" ? (
        <PlanungsVergleich week={week} ctxFuer={ctxFuer} gewichte={gewichte} vorschlag={r}
          tagText={(iso) => tagText(iso, sprache)} />
      ) : null}

      {reiter === "einstellungen" ? (
        <div className="pa2-liste" data-anker="planung.einstellungen">
          {/* Lot G — les données qui manquent deviennent une tâche. Tant
              qu'une adresse manque, la distance de cette paire n'est pas
              calculée, et l'assistant classe sans elle, en le disant. */}
          <section className="pa2-block" data-anker="planung.adressen">
            <div className="pa2-block-kopf">
              <h4 className="pa2-block-t">{tt("Fehlende Adressen")}</h4>
              {!nurLesen && onAdressenErfassen && zahlAdressen ? (
                <button type="button" className="pa2-btn" data-anker="planung.adressen-erfassen"
                  onClick={onAdressenErfassen}>{tt("Adressen erfassen")}</button>
              ) : null}
            </div>
            {!adressen.gemessen ? <p className="pa2-stumm">{tt("Der Plan ist noch nicht gelesen.")}</p> : (<>
              {adressen.baustellen.length ? (
                <ul className="pa2-diff" data-anker="planung.adressen-baustellen">
                  {adressen.baustellen.map((b) => <li key={b.bi}><b>{b.titel || tt("ohne Titel")}</b> · {tt("ohne Adresse")}</li>)}
                </ul>
              ) : <p className="pa2-stumm">{tt("Jede Baustelle dieser Woche hat eine Adresse.")}</p>}
              {!adressen.personenGelesen
                ? <p className="pa2-hinweis">{tt("Die Startadressen der Mitarbeiter wurden hier nicht gelesen.")}</p>
                : adressen.personen.length ? (
                  <details className="pa2-warum" data-anker="planung.adressen-personen">
                    <summary>{adressen.zahl.personen} / {adressen.zahl.personenGesamt} {tt("Mitarbeiter ohne Startadresse")}</summary>
                    <ul>{adressen.personen.map((m) => <li key={m.id || m.name}>{m.name}</li>)}</ul>
                  </details>
                ) : <p className="pa2-stumm">{tt("Jeder Mitarbeiter hat eine Startadresse.")}</p>}
              {zahlAdressen ? <p className="pa2-hinweis">{tt("Solange eine Adresse fehlt, ist die Entfernung für dieses Paar nicht berechnet; die Reihenfolge wird dann ohne sie gebildet.")}</p> : null}
            </>)}
          </section>
          <p className="pa2-stumm">{tt("Die Reihenfolge der Vorschläge, die Entfernungs-Matrix und die Simulation stehen unter dem Plan.")}</p>
        </div>
      ) : null}
      </div>
    </section>
  );
}
