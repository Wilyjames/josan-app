// ============================================================
//  21.10.2026 · Wortlaut 555 · Proprietaire — L'ONGLET « LAGER-ABGLEICH ».
//
//  « il faut egalement que le laga sache calculer avec les messures..les
//  metres , stuck box usw...pour que le lagariste sache exactement ce qui
//  manque ou ce qui est disponible...Uniformise egalement tout les mot qui
//  se ressemble partout »
//
//  Trois sections, une seule source :
//   ① par article, dans SON unité : ce que le plan demande, ce qui est déjà
//     sur les chantiers, ce qui reste à sortir, ce qui est au Lager, et la
//     conclusion « fehlt » ou « verfügbar ». Le détail par Baustelle se
//     déplie. Les nombres viennent de `materialEngpass(…, { alle: true })`,
//     la même lecture que l'alerte de l'onglet Woche : les deux écrans ne
//     peuvent pas se contredire ;
//   ② les noms du plan qu'aucun article ne porte, avec les candidats quand
//     plusieurs répondent (« FA » : Normal, Magnet ou Weiche ?) ;
//   ③ « Materialnamen vereinheitlichen » : les écritures du plan qui ne sont
//     pas le nom de leur article. Un bouton par groupe, une question, puis le
//     nom et l'`artikelId` posés par la porte du plan (`updateWeek`). Un mois
//     clôturé n'est pas réécrit ; une ligne qui a bougé depuis la lecture non
//     plus. Les mouvements et le stock ne sont jamais touchés.
// ============================================================
import { useMemo, useState } from "react"; import { leerSatz, zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js"; import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { clean } from "../../../lib/format.js";
import { matNormalisieren } from "../../../lib/atws.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { materialEngpass, artikelStand } from "../logic.js";
import { lagerUebersicht, mengeMitEinheit } from "../lagerBedarf.js";
import { namenVereinheitlichen } from "../materialName.js"; import { anzeigeTag } from "../../../lib/dates.js"; import { ZuordnenKnopf, ZuordnungenListe } from "./LagerZuordnen.jsx"; import { lagerZuordnenAn, zuordnungenListe } from "../../../lib/hotfixLagerZuordnen1215.js";   // n°211 ; hotfix:lager_zuordnen_1215 (AUS) : LagerZuordnen.jsx

const datumKurz = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(iso || "") ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");

export default function LagerAbgleich({ mat = null, weeks = [], updateWeek, kannSchreiben = false, now = null, toast }) {
  // Un magasin pas encore lu se peint vide, il ne fait pas tomber l'onglet.
  const inventar = useMemo(() => ((mat && Array.isArray(mat.inventar)) ? mat.inventar : []), [mat]);
  const bewegungen = useMemo(() => ((mat && Array.isArray(mat.bewegungen)) ? mat.bewegungen : []), [mat]);
  const jetzt = now instanceof Date && !Number.isNaN(now.getTime()) ? now : null;
  const verteilt = useMemo(() => materialEngpass(inventar, bewegungen, weeks || [], { now: jetzt || new Date(), alle: true }),
    [inventar, bewegungen, weeks, jetzt]);
  const sicht = useMemo(() => lagerUebersicht(verteilt, { stand: (a) => artikelStand(a, bewegungen) }),
    [verteilt, bewegungen]);
  const namen = useMemo(() => namenVereinheitlichen(weeks || [], inventar), [weeks, inventar]);
  const [busy, setBusy] = useState(""); const zuAn = lagerZuordnenAn(); const zuGesetzt = zuAn ? zuordnungenListe(inventar).length > 0 : false;   // hotfix:lager_zuordnen_1215

  const vereinheitlichen = async (g) => {
    if (!kannSchreiben || busy || typeof updateWeek !== "function") return;
    const ok = await frage({
      titel: tt("Materialnamen vereinheitlichen?"),
      text: g.von === g.ziel ? `${g.von}: ${tt("Artikel noch nicht verbunden")}` : `${g.von} → ${g.ziel}`,
      details: `${g.zeilen.length} ${tt("Zeilen")} · ${g.wochen.length} ${tt("Wochen")}. `
        + tt("Name und Artikel werden in der Planung gesetzt. Bewegungen und Lagerbestand bleiben unverändert."),
      okLabel: tt("Ja, vereinheitlichen"),
    });
    if (!ok) return;
    setBusy(`${g.artikelId}|${g.von}`);
    try {
      // Un mois clôturé ne se réécrit pas, même pour une orthographe ; un
      // état de clôture illisible compte comme clôturé : on ne réécrit pas
      // à l'aveugle.
      const monate = [...new Set(g.zeilen.map((z) => (z.datum || "").slice(0, 7)).filter(Boolean))];
      const zu = {};
      for (const m of monate) {
        try { zu[m] = !!(await abschlussRepository.istGeschlossen(m)); } catch { zu[m] = true; }
      }
      const artikel = inventar.find((a) => a && a.id === g.artikelId) || null;
      const jeWoche = new Map();
      let gesperrt = 0;
      for (const z of g.zeilen) {
        if (z.datum && zu[z.datum.slice(0, 7)]) { gesperrt += 1; continue; }
        if (!jeWoche.has(z.tag)) jeWoche.set(z.tag, []);
        jeWoche.get(z.tag).push(z);
      }
      let gesetzt = 0;
      for (const [tag, zeilen] of jeWoche) {
        gesetzt += zeilen.length;
        updateWeek(tag, (w) => {
          for (const z of zeilen) {
            const b = w && w.blocks && w.blocks[z.bi];
            const m = b && b.mat && b.mat[z.mi];
            // La ligne a bougé depuis la lecture (renommée, supprimée) : on
            // n'écrit pas sur ce qu'on n'a pas lu.
            if (!m || clean(m.name) !== g.von) continue;
            b.mat[z.mi] = matNormalisieren({ ...m, name: g.ziel, artikelId: g.artikelId }, artikel);
          }
        });
      }
      if (toast) {
        toast(`${gesetzt} ${tt("Zeilen vereinheitlicht")}: ${g.ziel}`
          + (gesperrt ? ` · ${gesperrt} ${tt("in abgeschlossenen Monaten unverändert")}` : ""), gesetzt ? "ok" : "err");
      }
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="kf-lt mat-abgleich" data-anker="mat.abgleich">
      <section className="sec" data-anker="mat.abgleich.artikel">
        <div className="sec-h"><span className="sec-n">{secIkone("⚖️")}</span>
          <span className="sec-t">{tt("Lager-Abgleich")}</span>
          <span className="sec-act fns">{zahlOderStrich(sicht.zeilen.length, QUELLE.material)} {tt("Artikel geplant")}</span>
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Was die Planung braucht, in der Einheit des Artikels. Bleibt das Material auf der Baustelle, zählt der größte Tag; „jeden Tag neu“ zählt jeden Tag. Was schon auf der Baustelle ist, wird nicht noch einmal verlangt.")}</div>
          {!sicht.zeilen.length && <div className="hint" style={{ marginTop: 8 }}>{tt(leerSatz("Kein Material aus dem Lager geplant.", QUELLE.material))}</div>}
          {sicht.zeilen.length > 0 && (
            <div className="kf-liste" style={{ marginTop: 10 }}>
              {sicht.zeilen.map((z) => (
                <details key={z.artikelId} className={"kf-item " + (z.fehlt > 0 ? "rot" : z.einheitKonflikt ? "orange" : "gruen")}
                  data-anker="mat.abgleich.zeile">
                  <summary className="kf-item-h">
                    <b className="kf-item-t">{z.name}</b>
                    <span className="grow" />
                    {z.einheitKonflikt && <span className="kf-chip orange">{tt("Einheit passt nicht")}</span>}
                    <span className={"kf-chip " + (z.fehlt > 0 ? "rot" : "gruen")} data-anker="mat.abgleich.ergebnis">
                      {z.fehlt > 0 ? `${tt("fehlt")} ${mengeMitEinheit(z.fehlt, z.einheit)}` : `${tt("reicht")} · ${tt("danach noch")} ${mengeMitEinheit(z.verfuegbar, z.einheit)}`}
                    </span>
                  </summary>
                  <div className="fns" style={{ marginTop: 6 }}>
                    {tt("Im Lager")} {mengeMitEinheit(z.imLager, z.einheit)} · {tt("Schon auf der Baustelle")} {mengeMitEinheit(z.schonDraussen, z.einheit)} · {tt("Noch auszugeben")} {mengeMitEinheit(z.nochAuszugeben, z.einheit)}
                  </div>
                  <div className="table-scroll" style={{ marginTop: 6 }}>
                    <table className="tbl">
                      <thead><tr>
                        <th>{tt("Baustelle")}</th><th>{tt("ab")}</th><th>{tt("Regel")}</th>
                        <th className="num">{tt("geplant")}</th><th className="num">{tt("Schon auf der Baustelle")}</th>
                        <th className="num">{tt("Noch auszugeben")}</th><th className="num">{tt("fehlt")}</th>
                      </tr></thead>
                      <tbody>{z.baustellen.map((p, i) => (
                        <tr key={i}>
                          <td>{p.baustelle}{p.ausAtwsBoxen ? ` · ${tt("Box aus ATWS")}` : ""}
                            {(p.fremd || []).length > 0 && <div className="fns">{tt("Einheit passt nicht")}: {p.fremd.map((f) => mengeMitEinheit(f.menge, f.einheit)).join(", ")} {tt("im Plan")}, {tt("Lager führt")} {z.einheit}</div>}</td>
                          <td>{datumKurz(p.dateIso)}</td>
                          <td>{p.regel === "taeglich" ? tt("jeden Tag neu") : tt("bleibt (Woche)")}</td>
                          <td className="num tnum">{mengeMitEinheit(p.benoetigt, z.einheit)}</td>
                          <td className="num tnum">{mengeMitEinheit(p.schonDort, z.einheit)}</td>
                          <td className="num tnum">{mengeMitEinheit(p.nochNoetig, z.einheit)}</td>
                          <td className="num tnum">{p.fehlt > 0 ? mengeMitEinheit(p.fehlt, z.einheit) : "—"}</td>
                        </tr>))}</tbody>
                    </table>
                  </div>
                </details>
              ))}
            </div>
          )}
        </div>
      </section>

      {(sicht.ohneArtikel.length > 0 || zuGesetzt) && (
        <section className="sec" data-anker="mat.abgleich.ohne-artikel">
          <div className="sec-h"><span className="sec-n">{secIkone("❓")}</span>
            <span className="sec-t">{tt("NICHT IM LAGERBESTAND")}</span>
            <span className="sec-act fns">{sicht.ohneArtikel.length}</span></div>
          <div className="sec-b">
            <div className="hint">{tt("Diese Namen aus der Planung passen zu keinem Artikel, oder zu mehreren. Der Lagerbestand rechnet sie nicht.")}</div>{zuAn && kannSchreiben && <div className="fns" style={{ marginTop: ".25rem" }}>{tt("Mit „Zuordnen“ sagst du, zu welchem Artikel im Lager ein Name aus der Planung gehört. Danach zählt er im Lagerbestand.")}</div>}
            <div className="kf-liste" style={{ marginTop: 10 }}>
              {sicht.ohneArtikel.map((p, i) => (
                <div key={i} className="kf-item orange">
                  <div className="kf-item-h"><b className="kf-item-t">{p.planNamen.join(" / ")}</b><span className="grow" />
                    <span className="kf-chip grau">{mengeMitEinheit(p.benoetigt, p.einheit)}</span></div>
                  {((fns) => (zuAn ? <ZuordnenKnopf p={p} inventar={inventar} kannSchreiben={kannSchreiben} toast={toast}>{fns}</ZuordnenKnopf> : fns))(<div className="fns">{zeichen("🚧")} {p.baustelle}{p.kandidaten.length > 1 ? ` · ${tt("Welcher Artikel?")} ${p.kandidaten.join(" / ")}` : ""}</div>)}
                </div>
              ))}
            </div>{zuAn && <ZuordnungenListe inventar={inventar} zeilen={sicht.zeilen} kannSchreiben={kannSchreiben} toast={toast} />}
          </div>
        </section>
      )}

      <section className="sec" data-anker="mat.abgleich.namen">
        <div className="sec-h"><span className="sec-n">{secIkone("🔤")}</span>
          <span className="sec-t">{tt("MATERIALNAMEN VEREINHEITLICHEN")}</span>
          <span className="sec-act fns">{zahlOderStrich(namen.gruppen.length, QUELLE.material)}</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Schreibweisen aus der Planung, die nicht der Name ihres Artikels sind. Ein Klick setzt in allen Zeilen den Namen des Artikels; ein Zusatz wie „mit Befestigung“ bleibt in Klammern.")}</div>
          {!namen.gruppen.length && !namen.offen.length && !namen.widerspruch.length && !namen.unbekannt.length
            && <div className="hint" style={{ marginTop: 8 }}>{tt(leerSatz("Alle Materialnamen der Planung sind einheitlich.", QUELLE.material))}</div>}
          {namen.gruppen.length > 0 && (
            <div className="kf-liste" style={{ marginTop: 10 }}>
              {namen.gruppen.map((g) => (
                <div key={`${g.artikelId}|${g.von}`} className="kf-item" data-anker="mat.abgleich.namensgruppe">
                  <div className="kf-item-h">
                    <b className="kf-item-t">{g.von === g.ziel ? `${g.von}: ${tt("Artikel noch nicht verbunden")}` : `${g.von} → ${g.ziel}`}</b>
                    <span className="grow" />
                    <span className="kf-chip grau">{g.zeilen.length} {tt("Zeilen")} · {g.wochen.length} {tt("Wochen")}</span>
                    {kannSchreiben && <button className="btn-ghost sm" data-anker="mat.abgleich.vereinheitlichen"
                      disabled={!!busy} onClick={() => vereinheitlichen(g)}>{g.von === g.ziel ? tt("Verbinden") : tt("Vereinheitlichen")}</button>}
                  </div>
                </div>
              ))}
            </div>
          )}
          {namen.offen.length > 0 && (
            <div className="kf-liste" style={{ marginTop: 10 }}>
              {namen.offen.map((o, i) => (
                <div key={i} className="kf-item orange">
                  <div className="kf-item-h"><b className="kf-item-t">{o.name}</b><span className="grow" />
                    <span className="kf-chip grau">{o.zeilen.length} {tt("Zeilen")}</span></div>
                  <div className="fns">{tt("Welcher Artikel?")} {o.kandidaten.join(" / ")} · {tt("Im Baustellenkasten wählen.")}</div>
                </div>
              ))}
            </div>
          )}
          {/* 24.10 (relève KW44) : les noms qu'AUCUN article ne porte — les
              lignes de matériel COMPOSÉ en font partie. Elles ne se disaient
              nulle part : ni ici, ni dans la mosaïque autrement que par un
              « nicht im Bestand » muet. */}
          {namen.unbekannt.length > 0 && (
            <div className="kf-liste" style={{ marginTop: 10 }} data-anker="mat.abgleich.namen-unbekannt">
              {namen.unbekannt.map((u, i) => (
                <div key={i} className="kf-item orange">
                  <div className="kf-item-h"><b className="kf-item-t">{u.name}</b><span className="grow" />
                    <span className="kf-chip grau">{u.zeilen.length} {tt("Zeilen")}</span></div>
                  <div className="fns">{tt("Kein Artikel trägt diesen Namen — im Lager anlegen, die Schreibweise korrigieren oder die Zeile aufteilen.")}</div>
                </div>
              ))}
            </div>
          )}
          {namen.widerspruch.length > 0 && (
            <div className="kf-liste" style={{ marginTop: 10 }}>
              {namen.widerspruch.map((x, i) => (
                <div key={i} className="kf-item rot">
                  <div className="kf-item-h"><b className="kf-item-t">{x.name}</b><span className="grow" />
                    <span className="kf-chip rot">{tt("Name und Artikel widersprechen sich")}</span></div>
                  <div className="fns">{anzeigeTag(x.tag)} · {tt("Artikel")} {x.artikel} · {tt("Name passt zu")} {x.nachName}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
