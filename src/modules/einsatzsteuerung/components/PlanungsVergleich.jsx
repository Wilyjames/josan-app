// ============================================================
//  P2 · 02.10.2026 — « VERGLEICH » : COMPARER AVANT DE DÉCIDER.
//  (Wortlaut 340 ; docs/KONZEPT-PLANUNGSASSISTENT-V2.md, section 7, lot F.)
//
//  Trois lectures, et aucune n'écrit :
//   ① deux ordres de préférence côte à côte (« günstigste » contre
//     « wenigste Änderungen »), avec leurs chiffres et les postes où ils ne
//     proposent pas la même personne ;
//   ② la barre d'équité : qui a le plus et le moins d'heures cette semaine,
//     avant et après le brouillon ;
//   ③ « Was wäre wenn » : retirer une personne, et voir qui reprend ses postes.
//
//  CE QUI N'EST PAS MESURÉ SE DIT. Les kilomètres et les nuits de logement
//  d'une variante ne sont pas calculés ici : l'écran l'écrit, il n'affiche pas
//  un zéro. La barre d'équité porte sur la SEMAINE affichée, pas sur le mois,
//  et elle le dit aussi.
//
//  Chaque calcul se lance au clic : comparer deux brouillons d'une semaine de
//  trente Kasten n'est pas gratuit, et un panneau qui recalcule à chaque
//  rendu fait ramer le plan qu'il est censé aider.
// ============================================================
import { useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { fairness, variantenVergleich, wasWaereWenn, stundenText } from "../../../lib/planung/wochenLots.js";
import { offenText } from "../../../lib/planung/wochenVorschlag.js";
import { STRATEGIE_LABEL } from "../logic.js"; import { medizinVorab } from "../../verwaltung/medizinUrteil.js";   // 11.11 (audit F13) : comme PlanungsPanel — on juge APRÈS le oui / non médical du serveur

export default function PlanungsVergleich({ week = null, ctxFuer = null, gewichte = null, vorschlag = null, tagText = (x) => x }) {
  const wochenTag = week ? week.tag : null;
  const [vergleich, setVergleich] = useState(null);     // { tag, r }
  const [ohne, setOhne] = useState("");
  const [wenn, setWenn] = useState(null);                // { tag, r }
  const lesbar = !!week && typeof ctxFuer === "function";

  const v = vergleich && vergleich.tag === wochenTag ? vergleich.r : null;
  const w = wenn && wenn.tag === wochenTag ? wenn.r : null;
  // La barre d'équité se lit sur la semaine affichée et sur le brouillon
  // s'il existe : elle est légère, elle suit donc le rendu.
  const f = week ? fairness({ week, vorschlag }) : null;
  const hoechst = f && f.gemessen ? Math.max(1, ...f.personen.map((p) => Math.max(p.vorher, p.nachher))) : 1;

  return (
    <div className="pa2-liste" data-anker="planung.vergleich">
      {/* ---- ① deux variantes ---- */}
      <section className="pa2-block" data-anker="planung.varianten">
        <div className="pa2-block-kopf">
          <h4 className="pa2-block-t">{tt("Zwei Varianten nebeneinander")}</h4>
          <button type="button" className="pa2-btn" data-anker="planung.varianten-vergleichen" disabled={!lesbar}
            title={lesbar ? tt("Zwei Entwürfe rechnen und vergleichen — nichts wird eingetragen.") : tt("Der Plan ist noch nicht gelesen.")}
            onClick={async () => { const r = await medizinVorab(() => variantenVergleich({ week, ctxFuer })); setVergleich({ tag: wochenTag, r }); }}>
            {tt("Varianten vergleichen")}</button>
        </div>
        {!v ? <p className="pa2-stumm">{tt("Noch nicht gerechnet.")}</p>
          : !v.gemessen ? <p className="pa2-stumm">{tt("Der Plan ist noch nicht gelesen.")}</p>
            : (<>
              <div className="pa2-var">
                {v.varianten.map((x) => (
                  <article key={x.strategie} className="pa2-karte" data-anker="planung.variante">
                    <b className="pa2-ort">{tt(STRATEGIE_LABEL[x.strategie] || x.strategie)}</b>
                    <dl className="pa2-zahlen">
                      <div><dt>{tt("Posten besetzt")}</dt><dd>{x.zahlen.besetzt} / {x.zahlen.besetzt + x.zahlen.leer}</dd></div>
                      <div><dt>{tt("Personen")}</dt><dd>{x.zahlen.personen}</dd></div>
                      <div><dt>{tt("Stunden")}</dt><dd>{stundenText(x.zahlen.minuten)}</dd></div>
                      <div><dt>{tt("Abstand meiste / wenigste Stunden")}</dt><dd>{x.zahlen.spanne == null ? tt("nicht berechnet") : stundenText(x.zahlen.spanne)}</dd></div>
                      <div><dt>{tt("Kilometer, Unterkunftsnächte")}</dt><dd>{tt("nicht berechnet")}</dd></div>
                    </dl>
                  </article>
                ))}
              </div>
              {!v.unterschiede.length
                ? <p className="pa2-hinweis" data-anker="planung.varianten-gleich">{tt("Beide Varianten schlagen dieselben Personen vor: die Reihenfolge ändert in dieser Woche nichts.")}</p>
                : (
                  <ul className="pa2-diff" data-anker="planung.varianten-unterschiede">
                    {v.unterschiede.map((u) => (
                      <li key={`${u.bi}|${u.pi}|${u.d}`}>
                        <span className="pa2-tag">{tagText(u.datum)}</span>{" "}
                        <b>{u.baustelle || tt("ohne Titel")}</b> · {u.funktion}: {u.a || tt("offen")} ↔ {u.b || tt("offen")}
                      </li>
                    ))}
                  </ul>
                )}
            </>)}
      </section>

      {/* ---- ② la barre d'équité ---- */}
      <section className="pa2-block" data-anker="planung.fairness">
        <h4 className="pa2-block-t">{tt("Stunden dieser Woche je Person")}</h4>
        {!f || !f.gemessen ? <p className="pa2-stumm">{tt("Der Plan ist noch nicht gelesen.")}</p>
          : !f.personen.length ? <p className="pa2-stumm">{tt("In dieser Woche ist niemand eingeplant.")}</p>
            : (<>
              <p className="pa2-kopfsatz">
                {tt("Am meisten")}: {f.nachher.max.name} ({stundenText(f.nachher.max.minuten)}) · {tt("am wenigsten")}: {f.nachher.min.name} ({stundenText(f.nachher.min.minuten)})
              </p>
              <ul className="pa2-balken">
                {f.personen.slice().sort((a, b) => b.nachher - a.nachher || a.name.localeCompare(b.name)).map((p) => (
                  <li key={p.name} data-anker="planung.fairness-zeile">
                    <span className="pa2-balken-n" title={p.name}>{p.name}</span>
                    <span className="pa2-balken-b" aria-hidden="true">
                      <span className="pa2-balken-v" style={{ width: `${(p.vorher / hoechst) * 100}%` }} />
                      {p.nachher > p.vorher
                        ? <span className="pa2-balken-p" style={{ width: `${((p.nachher - p.vorher) / hoechst) * 100}%` }} /> : null}
                    </span>
                    <span className="pa2-balken-z">
                      {stundenText(p.vorher)}{p.nachher !== p.vorher ? ` → ${stundenText(p.nachher)}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="pa2-hinweis">
                {tt("Gezählt sind die Schichten der angezeigten Woche, mit dem Entwurf, falls einer offen ist — nicht der Monat.")}
                {f.ungemessen ? ` ${f.ungemessen} ${tt("Einsätze ohne lesbare Uhrzeit sind nicht mitgezählt.")}` : ""}
              </p>
            </>)}
      </section>

      {/* ---- ③ « Was wäre wenn » ---- */}
      <section className="pa2-block" data-anker="planung.was-waere-wenn">
        <h4 className="pa2-block-t">{tt("Was wäre, wenn jemand ausfällt?")}</h4>
        {f && f.gemessen && f.personen.length ? (
          <div className="pa2-akt">
            <JosanWahl className="pa2-wahl" data-anker="planung.wenn-person" aria-label={tt("Person")} value={ohne}
              onChange={(e) => { setOhne(e.target.value); setWenn(null); }}>
              <option value="">{tt("Person wählen")}</option>
              {f.personen.filter((p) => p.vorher > 0).map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
            </JosanWahl>
            <button type="button" className="pa2-btn" data-anker="planung.wenn-rechnen" disabled={!lesbar || !ohne}
              title={!ohne ? tt("Zuerst eine Person wählen.") : tt("Nichts wird eingetragen: gezeigt wird nur, wer ihre Posten übernehmen könnte.")}
              onClick={async () => { const r = await medizinVorab(() => wasWaereWenn({ week, ctxFuer, gewichte, ohne })); setWenn({ tag: wochenTag, r }); }}>
              {tt("Durchrechnen")}</button>
          </div>
        ) : <p className="pa2-stumm">{tt("In dieser Woche ist niemand eingeplant.")}</p>}
        {w && w.gemessen ? (<>
          <p className="pa2-kopfsatz" data-anker="planung.wenn-kopf">
            {w.ohne}: {w.posten} {tt("Posten")} · {w.zahl.uebernommen} {tt("mit Ersatz")} · {w.zahl.offen} {tt("bleiben offen.")}
            {w.zahl.ohneFunktion ? ` ${w.zahl.ohneFunktion} ${tt("ohne eingetragene Funktion, nicht gerechnet.")}` : ""}
          </p>
          <ul className="pa2-diff">
            {w.zeilen.map((z) => (
              <li key={`${z.bi}|${z.pi}|${z.d}`} data-anker="planung.wenn-zeile">
                <span className="pa2-tag">{tagText(z.datum)}</span>{" "}
                <b>{z.baustelle || tt("ohne Titel")}</b> · {z.funktion}: {z.vorschlag ? `→ ${z.vorschlag}` : offenText(z, tt)}
              </li>
            ))}
          </ul>
        </>) : null}
      </section>
    </div>
  );
}
