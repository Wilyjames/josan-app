// ============================================================
//  HF-TEXTE · AUTO-LN groupe 2 (14.12.2026) — clé concept:leitstand_kette_reste_1214 (AUS : jamais monté).
//  Sous la « Kette der Stunde » du Leitstand premium, ce que la StundenKette d'hier montrait et qui ne s'affichait plus
//  depuis que zwilling:leitstand_voll_1213 monte le Leitstand à sa place (audit AUTO-LN, bus e211de9f42) :
//   #15  le feu de chaque maillon contre son Soll (vert / orange / rouge) — même chaîne, même Soll, même période que le curseur ;
//   #26  le Soll du contrat (LV) par projet et par fonction, en face du plan (VertragListe, maillon 1) ;
//   #30  les étapes du LN (signé, libéré, envoyé, Rücklauf…) et les faits de la LN-Prüfung (maillon 5) ;
//   #54  la source et le Stand de chaque Ist ; une mesure trop vieille se dit « veraltet » ;
//   #24  le goulot du Soll part vers les listes des Abläufe (useEngpassMelden, comme le Leitstand d'hier).
//  #26 #30 #54 viennent de la mesure de la StundenKette (même lecture, même calcul : ketteBerechnen), sur SA période
//  (lundi dernier → aujourd'hui), dite en clair au-dessus : jamais présentée comme celle du curseur.
//  Kit du Leitstand premium (zpl-karte, Teil, Marke), jetons --tbd-*, clair et sombre, 390 à 2560. Aucune donnée de paie.
// ============================================================
import { leerSatz, oderLuecke } from "../../../lib/planUngelesen.js"; import { useMemo } from "react"; import { lesbarAn, basisText } from "../../../lib/hotfixLesbar1215.js"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js"; import { KETTE_CSS, lw, stundenKlar } from "../leitstandPremium/lageHf1214.js"; import { ZeilenKnopf, schrittZiel, lnZiel } from "../premium/kachelHf1214.jsx"; import { rahmenText, letztesGlied, schrittWieKette, offenText, PILLE_CSS } from "../../../lib/lesbarZahlen1215.js";
import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js"; import { basisNullStand, BASIS_NULL_TEXT } from "../../../lib/basisNull1219.js"; import { tt } from "../../../i18n.js";
import { GLIEDER, frische, frischeText } from "../stundenKette.js";
import { ketteAmpel } from "../conceptReste/ampel.js";
import { ketteBerechnen, zeitraum as skZeitraum, standText, wahrheitAn } from "../kettePremium/wahrheit.js";
import { useStundenKetteDaten } from "../stundenKetteLaden.js";
import { useMitLnFakten } from "../kettePremium/useLnFakten.js";
import VertragListe, { LnFaktenListe } from "../kettePremium/VertragListe.jsx";
import { vertragFenster } from "../kettePremium/vertrag.js";
import { useEngpassMelden } from "../q2rest/engpassFuehrt.js";
import { wirkungText } from "../q1Konzept/wirkung.js";
import { Teil, Marke, Skelett } from "../premium/leitstandBausteine.jsx";
import { std } from "../premium/zahlen.js";

const pz = (a) => (a == null ? "—" : `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(a * 100)} %`);
export const FEU_WORT = Object.freeze({ gruen: "im Soll", orange: "knapp unter Soll", rot: "unter Soll" });

export const KR_CSS = `
.zkr4{display:flex;flex-direction:column;gap:var(--tbd-s4);min-width:0}
.zkr4-raster{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s4);min-width:0}
@media (min-width:64rem){.zkr4-raster{grid-template-columns:repeat(2,minmax(0,1fr))}.zkr4-breit{grid-column:1/-1}}
.zkr4-block{display:flex;flex-direction:column;gap:var(--tbd-s2);min-width:0;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-bg)}
.zkr4-block h4{margin:0;font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-ink)}
.zkr4-leise{margin:0;font-size:var(--tbd-t-sm);line-height:1.45;color:var(--tbd-muted);overflow-wrap:anywhere}
.zkr4-feuer{display:flex;flex-wrap:wrap;gap:var(--tbd-s2);margin:0;padding:0;list-style:none;min-width:0}
.zkr4-feu{display:inline-flex;align-items:center;gap:var(--tbd-s1);min-height:var(--tap,2.75rem);padding:0 var(--tbd-s3);border-radius:999rem;border:1px solid var(--tbd-line-weich);background:var(--tbd-card);font-size:var(--tbd-t-sm);color:var(--tbd-body);font-variant-numeric:tabular-nums;max-width:100%;overflow-wrap:anywhere}
.zkr4-feu::before{content:"";flex:none;width:.5rem;height:.5rem;border-radius:999rem;background:var(--tbd-muted)}
.zkr4-feu[data-feu=gruen]::before{background:var(--tbd-ok)}
.zkr4-feu[data-feu=orange]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}.zkr4-feu[data-feu=orange]::before{background:var(--tbd-warn)}
.zkr4-feu[data-feu=rot]{background:var(--tbd-gefahr-fl);border-color:transparent;color:var(--tbd-gefahr)}.zkr4-feu[data-feu=rot]::before{background:var(--tbd-gefahr)}
.zkr4-feu b{color:inherit;font-weight:700}
.zkr4-liste{display:flex;flex-direction:column;gap:var(--tbd-s1);margin:0;padding:0;list-style:none;min-width:0}
.zkr4-liste li{display:grid;grid-template-columns:minmax(7.5rem,1fr) minmax(0,auto);gap:var(--tbd-s1) var(--tbd-s3);align-items:baseline;min-width:0;padding:var(--tbd-s1) 0;border-top:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zkr4-liste li:first-child{border-top:0}
.zkr4-liste li>span{min-width:0;overflow-wrap:anywhere}
.zkr4-liste li>b{font-weight:650;font-variant-numeric:tabular-nums;text-align:end;overflow-wrap:break-word;color:var(--tbd-ink)}
.zkr4-liste li>small{grid-column:1/-1;font-size:var(--tbd-t-xs);color:var(--tbd-muted);overflow-wrap:anywhere}
.zkr4-liste li[data-leer]>b{color:var(--tbd-muted);font-weight:500}
.zkr4-wirkung{display:flex;flex-direction:column;gap:var(--tbd-s1);margin:0;padding:0;list-style:none}
.zkr4-wirkung li{font-size:var(--tbd-t-xs);line-height:1.45;color:var(--tbd-muted);overflow-wrap:anywhere}
.zkr4-wirkung b{font-weight:600;color:var(--tbd-body)}
`;

/** #15 : les feux de la chaîne du Leitstand (période du curseur). [{ g, a }] des maillons mesurés, puis les non mesurés. */
export function feuer(kette, soll) {
  const amp = ketteAmpel(kette, soll || {});
  const mit = GLIEDER.filter((x) => x.nr > 1).map((x) => ({ g: x, a: amp[x.nr] || {} }));
  return { gemessen: mit.filter((x) => x.a.feu), ungemessen: mit.filter((x) => !x.a.feu).map((x) => x.g) };
}

const R1 = (x) => Math.round(x * 10) / 10;
/** #26 : le Soll du contrat par projet et par fonction en face du plan, sur la période de la mesure. Sous zwilling:messung_alles_1213
 *  le maillon 1 garde le plan (44-bis) et ne porte que l'enveloppe par projet (`huelle`) : le détail par fonction est relu ici
 *  (même fonction pure que la chaîne, vertragFenster), pour l'affichage seulement — la chaîne et ses pertes ne changent pas. */
export function vertragZeilen(g1, sk, z) {
  if (g1 && Array.isArray(g1.vertrag) && g1.vertrag.length) return { zeilen: g1.vertrag, mehr: null };
  if (!sk || !Array.isArray(sk.weeks) || !Array.isArray(sk.projekte) || !z) return null;
  const v = vertragFenster(sk.weeks, sk.projekte, { von: z.von, bis: z.bis });
  const vp = v && Array.isArray(v.projekte) ? v.projekte.filter((x) => x && x.soll > 0) : [];
  if (!vp.length) return null;
  return { zeilen: vp.map((x) => ({ projekt: x.projekt, baustelle: x.baustelle, soll: R1(x.soll), plan: R1(x.plan), ohneSoll: R1(x.ohneSoll || 0), posten: x.posten })),
    mehr: R1(vp.reduce((m, x) => m + Math.max(0, x.plan - x.soll), 0)) };
}

/** #48 : le texte de l'effet de chaque option qui en porte un (« Wirkt auf Geplant · belastet Unterkunft »). */
export function WirkungZeilen({ optionen = [] }) {
  const mit = optionen.filter((o) => o && o.wirkung && wirkungText(o.wirkung));
  if (!mit.length) return null;
  return (
    <ul className="zkr4-wirkung" data-anker="zwilling.leitstand.wirkung" aria-label={tt("Wirkung der Handlungen")}>
      <style>{KR_CSS}</style>
      {mit.map((o, i) => <li key={`${o.text}:${i}`} data-wirkung=""><b>{tt(o.text)}</b> — {tt(wirkungText(o.wirkung))}</li>)}
    </ul>
  );
}

/**
 * @param p.daten  la lecture du Leitstand ; p.kette / p.soll : sa chaîne et son Soll (période du curseur)
 * @param p.sk     bancs : la lecture de la StundenKette déjà faite (sinon useStundenKetteDaten la fait, comme la StundenKette)
 */
export default function KetteResteKarte({ daten = null, faelle = [], heute = "", jetzt = new Date(), kette = null, soll = {}, sk = undefined, onGehZu = undefined, kw = "" }) {
  useEngpassMelden(kette);   // #24 : le goulot du Soll commande aussi les listes des Abläufe (clé n3:q2_reste_1213 : sinon rien)
  const gelesen = useStundenKetteDaten(heute);
  const skDaten = useMitLnFakten(sk !== undefined ? sk : gelesen.daten);
  const w = useMemo(() => (skDaten ? ketteBerechnen(skDaten, faelle || [], heute) : null), [skDaten, faelle, heute]);
  const f = feuer(kette, soll);
  const z = skZeitraum(heute);
  const g1 = w && w.kette ? w.kette.glieder[0] : null;   const basisNull = basisNullStand({ an: keinFalschesGruenAn(), g1, von: z && z.von, bis: z && z.bis, weeks: skDaten && skDaten.weeks });   // fix:kein_falsches_gruen_1219 : jamais une « Basis 0 Std. beauftragt » sèche
  const g5 = w && w.kette ? w.kette.glieder[4] : null;
  const vz = w ? vertragZeilen(g1, skDaten, z) : null;
  const stand = skDaten ? skDaten.stand : daten ? daten.stand : null;
  const fr = frische(stand, jetzt);
  const st = g5 && g5.stufen ? g5.stufen : null;
  return (
    <section className="zpl-karte zkr4" aria-label={tt("Kette der Stunde im Detail")} data-anker="zwilling.leitstand.kette-reste">
      <style>{KR_CSS}</style>{hfTexteAn() ? <style>{KETTE_CSS}</style> : null}{lesbarAn() ? <style>{PILLE_CSS}</style> : null}
      <Teil auge="Kette der Stunde" titel={tt(lw("Ampel, Vertrag, LN-Schritte und Quellen"))}
        rechts={fr.stufe === "veraltet" ? <Marke ton="gefahr-leise" data-anker="zwilling.leitstand.kette-reste.veraltet">{tt("veraltet")}</Marke> : null} />
      <div className="zkr4-raster">
        <div className="zkr4-block zkr4-breit" data-anker="zwilling.leitstand.ampel">
          <h4>{tt(lw("Glieder gegen Soll"))}</h4>
          {f.gemessen.length ? (
            <ul className="zkr4-feuer" aria-label={tt(lw("Glieder gegen Soll"))}>
              {f.gemessen.map(({ g, a: a0 }) => { const a = schrittWieKette(g.nr, a0, kette, soll); return (
                <li key={g.nr} className="zkr4-feu" data-feu={a.feu} data-glied={g.key} title={tt(FEU_WORT[a.feu])}>
                  {g.nr}. {tt(g.label)} <b>{pz(a.anteil)}</b>{hfTexteAn() ? <> ({tt(lw("Soll"))} {pz(a.soll)}{a.sollWort ? ` · ${tt(a.sollWort)}` : null})</> : <> / {tt("Soll")} {pz(a.soll)}</>}{lesbarAn() ? <small data-lesbar="basis"> · {basisText(a.ist != null ? a.ist : g.wirksam != null ? g.wirksam : (kette.glieder.find((x) => x.nr === g.nr) || {}).wirksam, kette.glieder[0] ? kette.glieder[0].wirksam : null, kw)}{a.offen ? ` · ${tt(offenText(a))}` : null}</small> : null}{onGehZu !== undefined && hfTexteAn() ? <ZeilenKnopf ziel={schrittZiel(g, a, onGehZu)} /> : null}
                </li>
              ); })}
            </ul>
          ) : <p className="zkr4-leise">{tt(leerSatz(lw("Noch kein Glied gegen ein Soll gemessen.")))}</p>}
          {f.ungemessen.length ? <p className="zkr4-leise">{tt(lw("Nicht gemessen"))}: {f.ungemessen.map((g) => `${g.nr}. ${tt(g.label)}`).join(", ")}</p> : null}
          <p className="zkr4-leise">{tt(lw("Grün: im Soll · Orange: knapp darunter · Rot: unter Soll."))}</p>
        </div>
        {!skDaten ? <div className="zkr4-block zkr4-breit"><Skelett zeilen={3} /></div> : !w ? (
          <div className="zkr4-block zkr4-breit"><p className="zkr4-leise" role="status">{tt(lw("Der Wochenplan ist nicht gelesen — Vertrag, LN-Schritte und Quellen erscheinen, sobald er da ist."))}</p></div>
        ) : (
          <>
            <p className="zkr4-leise zkr4-breit" data-anker="zwilling.leitstand.kette-reste.zeitraum">{tt(lw("Gemessen wie die Kette der Stunde"))}: {z ? tt(z.text) : "—"} · {tt(wahrheitAn() ? standText(stand, jetzt) : frischeText(fr))}{lesbarAn() && w.kette ? <span data-lesbar="rahmen"> · {basisNull ? [tt(BASIS_NULL_TEXT[basisNull]), rahmenText({ bis: z ? z.bis : null, basis: null, letzte: letztesGlied(w.kette.glieder) })].filter(Boolean).join(" · ") : rahmenText({ bis: z ? z.bis : null, basis: g1 && g1.gemessen ? g1.wirksam : null, letzte: letztesGlied(w.kette.glieder) })}</span> : null}</p>
            <div className="zkr4-block" data-anker="zwilling.leitstand.vertrag">
              {vz
                ? <VertragListe onGehZu={onGehZu} g={{ nr: 1, vertrag: vz.zeilen }} mehr={vz.mehr != null ? vz.mehr : w.kette.mehr || 0} />
                : <><h4>{tt(lw("Soll je Projekt und Funktion"))}</h4><p className="zkr4-leise">{tt(oderLuecke(lw("Kein Soll aus dem Vertrag gelesen — das erste Glied zählt mit dem Wochenplan.")))}</p></>}
            </div>
            <div className="zkr4-block" data-anker="zwilling.leitstand.ln-schritte">
              <h4>{tt(lw("LN-Schritte"))}</h4>
              {st && st.stufen && st.stufen.length ? (
                <ul className="zkr4-liste">
                  {st.stufen.map((x) => <li key={x.key} data-stufe={x.key}><span>{tt(lw(x.label))}</span><b>{hfTexteAn() ? stundenKlar(x.stunden) : std(x.stunden)}</b>{onGehZu !== undefined && hfTexteAn() ? <ZeilenKnopf ziel={lnZiel(x, onGehZu)} /> : null}</li>)}
                </ul>
              ) : <p className="zkr4-leise">{tt(st ? leerSatz("Für diesen Zeitraum ist hier noch nichts erfasst.") : "Die LN-Schritte sind nicht gemessen.")}</p>}
              {st ? <p className="zkr4-leise">{tt(lw("Quelle"))}: {tt(st.quelle)}{st.stand ? ` · ${tt(standText(st.stand, jetzt))}` : ""}</p> : null}
              <LnFaktenListe g={g5} />
            </div>
            <div className="zkr4-block zkr4-breit" data-anker="zwilling.leitstand.quellen">
              <h4>{tt(lw("Quelle und Stand je Glied"))}</h4>
              <ul className="zkr4-liste">
                {w.kette.glieder.map((g) => (
                  <li key={g.nr} data-glied={g.key} {...(!g.quelle ? { "data-leer": "" } : {})}>
                    <span>{g.nr}. {tt(g.label)}</span>
                    <b>{g.quelle ? tt(g.quelle) : tt(lw("nicht gemessen"))}</b>
                  </li>
                ))}
              </ul>
              {fr.stufe === "veraltet" ? <p className="zkr4-leise" role="status">{tt(lw("Messung veraltet"))} — {tt(lw("keine sichere Zahl, bis neu gemessen wird."))}</p> : null}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
