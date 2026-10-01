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
}) {
  const [reiter, setReiter] = useState("zutun");
  const [entwurf, setEntwurf] = useState(null);       // { tag, r } : le brouillon et la semaine qui l'a vu naître
  const [stand, setStand] = useState({});             // par ligne : { name } posé, ou { abgelehnt:true }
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
      </header>

      <nav className="pa2-reiter" data-anker="planung.reiter">
        {[["zutun", "Zu tun", zahlZuTun], ["vorschlag", "Vorschlag", r && r.gemessen ? r.zahl.vorgeschlagen : null], ["einstellungen", "Einstellungen", null]]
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
              : liste.punkte.map((p, i) => (
                <div key={i} className="pa2-zeile" data-anker={"planung.zutun-" + p.art}>
                  <span className="pa2-tag">{tagText(p.datum, sprache)}</span>
                  <span className="pa2-was">
                    <b>{p.baustelle || tt("ohne Titel")}</b>
                    {p.art === ZU_TUN.OFFEN
                      ? <span> · {p.funktion} · {tt("Posten offen")}</span>
                      : <span> · {p.name}{p.funktion ? ` (${p.funktion})` : ""} · {p.grund}</span>}
                  </span>
                </div>
              ))}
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

      {reiter === "einstellungen" ? (
        <div className="pa2-liste" data-anker="planung.einstellungen">
          <p className="pa2-stumm">{tt("Die Reihenfolge der Vorschläge, die Entfernungs-Matrix und die Simulation stehen unter dem Plan.")}</p>
        </div>
      ) : null}
    </section>
  );
}
