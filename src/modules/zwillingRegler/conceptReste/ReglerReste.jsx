// ============================================================
//  Z1 · C-reste (13.12.2026) — LES ÉCRANS DU RESTE DU CONCEPT (clé zwilling:concept_reste_1213 ; AUS : jamais montés).
//   · Titulare (R10) : dans la matrice du Regler, QUI tient le profil (au lieu du seul nombre de comptes), absent ou non ;
//   · Dossier (R6) : l'onglet « Verlauf » du Regler devient le Dossier — chaque décision du régulateur, Regler et Soll de la
//     chaîne dans une seule liste ; une lecture tombée garde la liste d'hier et le dit ;
//   · StoerungMelden (R2) : sous un fait de la bande qui porte une Schicht (ou un véhicule), « Störung melden » →
//     Sperrpause entfällt / Panne, en deux temps (choisir, confirmer), puis le serveur route l'événement à ses profils.
//  Jetons de la maison ; textes allemands ; ni <select> ni date native ; aucun message technique brut.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { useTitulare, dossierLesen, STOERUNGEN, stoerungMelden, dossierAlsVerlauf } from "./reglerReste.js";
import { Wahl, VerlaufPremium } from "../reglerPremium/index.jsx";
import ReglerMatrixZiele from "./ReglerMatrixZiele.jsx";

const profilText = (p) => tt(DROLE_LABEL[p] || p || "");
const zeit = (iso) => { try { return new Date(iso).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch { return ""; } };
const zahl = (x) => String(Math.round(Number(x) * 10) / 10).replace(".", ",");

const CSS = `
.zrr-tit{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px 6px;min-width:0}
.zrr-tit>span{display:inline-flex;align-items:center;gap:6px;min-height:26px;padding:0 10px;border-radius:999px;background:var(--tbd-bg);border:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm);font-weight:600;color:var(--tbd-ink);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zrr-tit>span[data-abwesend]{background:var(--tbd-warn-fl);border-color:transparent;color:var(--tbd-warn)}
.zrr-tit>em{font-style:normal;font-size:var(--tbd-t-sm);color:var(--tbd-gefahr);font-weight:650}
.zrr-tit>small{font-size:var(--tbd-t-xs);color:var(--tbd-muted)}
/* Revue d'intégration 13.12 : dans Regler › Übersicht, la colonne « Getragen von » reçoit des NOMS (hier : un nombre de
   Konten, 70 px) — elle s'élargit, la cellule peut rétrécir, le nom trop long finit en « … » (titre au survol). */
@container zpl (min-width:761px){.zpl-tabelle:has(.zrr-tit)>:is(.zr-ue-kopf,.zr-ue-zeile){grid-template-columns:minmax(0,1.2fr) minmax(0,1.4fr) minmax(0,1fr) 56px minmax(0,1.5fr)}}
.zr-ue-zeile>span:has(>.zrr-tit){min-width:0}
.zrr-tit>span{display:inline-block;line-height:24px}
.zrr-dossier{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0}
.zrr-hinweis{margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body);max-width:90ch}
.zrr-liste{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card);min-width:0}
.zrr-liste>li{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"was quelle" "wert wert" "wer wer";gap:4px var(--tbd-s3);align-items:baseline;padding:var(--tbd-s3) var(--tbd-s4);border-top:1px solid var(--tbd-line-weich);min-width:0}
.zrr-liste>li:first-child{border-top:0}
@container zrr (min-width:900px){.zrr-liste>li{grid-template-columns:minmax(150px,190px) minmax(200px,1.1fr) minmax(200px,1fr) 150px;grid-template-areas:"wer was wert quelle";align-items:center}}
.zrr-was{grid-area:was;font-size:var(--tbd-t-md);font-weight:700;color:var(--tbd-ink);overflow-wrap:anywhere}
.zrr-wert{grid-area:wert;font-size:var(--tbd-t-md);font-weight:600;font-variant-numeric:tabular-nums;color:var(--tbd-ink);overflow-wrap:anywhere}
.zrr-wert i{font-style:normal;color:var(--tbd-muted);padding:0 6px}
.zrr-wer{grid-area:wer;display:flex;flex-direction:column;gap:1px;font-size:var(--tbd-t-xs);color:var(--tbd-muted);min-width:0}
.zrr-wer b{font-size:var(--tbd-t-sm);font-weight:650;color:var(--tbd-body);font-variant-numeric:tabular-nums}
.zrr-quelle{grid-area:quelle;justify-self:end;display:inline-flex;align-items:center;min-height:24px;padding:0 10px;border-radius:999px;background:var(--tbd-bg);border:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-xs);font-weight:650;color:var(--tbd-body);white-space:nowrap}
.zrr-quelle[data-quelle=kette]{background:var(--tbd-gold-blass);border-color:transparent;color:var(--tbd-gold-tief)}
.zrr-leer{margin:0;padding:var(--tbd-s4);border:1px dashed var(--tbd-line);border-radius:var(--tbd-r-l);font-size:var(--tbd-t-sm);color:var(--tbd-body)}
.zrr-huelle{container-type:inline-size;container-name:zrr;min-width:0}
.zrr-warn{margin:0;padding:var(--tbd-s2) var(--tbd-s3);border-radius:var(--tbd-r);background:var(--tbd-warn-fl);color:var(--tbd-warn);font-size:var(--tbd-t-sm)}
.zrr-st{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0}
.zrr-st .zrr-k{display:inline-flex;align-items:center;gap:6px;min-height:30px;padding:0 12px;border:1px solid var(--linie);border-radius:999px;background:transparent;color:var(--tx-body);font:inherit;font-size:var(--fs-sm);font-weight:600;cursor:pointer;white-space:nowrap}
.zrr-st .zrr-k[aria-pressed=true]{border-color:var(--akzent);background:var(--akzent-weich);color:var(--akzent-tx)}
.zrr-st .zrr-k[data-haupt]{border-color:transparent;background:var(--tinte);color:var(--flaeche)}
.zrr-st .zrr-k:disabled{opacity:.55;cursor:default}
.zrr-st .zrr-k:focus-visible{outline:2px solid var(--akzent);outline-offset:2px}
.zrr-frage{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:8px 12px;border:1px solid var(--linie-weich);border-radius:12px;background:var(--grund);font-size:var(--fs-md);color:var(--tinte)}
.zrr-frage small{flex:1 1 100%;font-size:var(--fs-sm);color:var(--tx-muted)}
.zrr-antwort{flex:1 1 100%;margin:0;font-size:var(--fs-md);font-weight:600}
.zrr-antwort[data-ton=ok]{color:var(--st-ok)}.zrr-antwort[data-ton=fehler]{color:var(--st-gefahr)}
@media(pointer:coarse){.zrr-st .zrr-k{min-height:44px}}
.zrr-ziele{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0;container-type:inline-size;container-name:zrz}
.zrr-ziele h3{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px var(--tbd-s3);margin:0;font-size:var(--tbd-t-lg);font-weight:750;color:var(--tbd-ink)}
.zrr-ziele h3 small{font-size:var(--tbd-t-xs);font-weight:500;color:var(--tbd-muted)}
.zrr-ziele ul{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);margin:0;padding:0;list-style:none}
@container zrz (min-width:700px){.zrr-ziele ul{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container zrz (min-width:1100px){.zrr-ziele ul{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container zrz (min-width:1600px){.zrr-ziele ul{grid-template-columns:repeat(4,minmax(0,1fr))}}
.zrr-ziele li{display:flex;flex-direction:column;gap:6px;min-width:0;padding:var(--tbd-s3) var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:var(--tbd-card)}
.zrr-ziele li>b{font-size:var(--tbd-t-md);font-weight:700;color:var(--tbd-ink)}
`;

/** Le grand écran (bureau 2560×1080, 1920×1080) : la page du Regler prend la largeur, la matrice passe à 4 puis 5 colonnes. */
const BREIT = `
.zrg-m-karte dt{white-space:nowrap}.zrg-m-karte dd{min-width:0}
@media(min-width:1800px){.zrg-ueber.tb-modul[data-seite] .zrg-panel{max-width:1640px}.zrg-ueber[data-seite] .zrg-matrix{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(min-width:2300px){.zrg-ueber.tb-modul[data-seite] .zrg-panel{max-width:2040px}.zrg-ueber[data-seite] .zrg-matrix{grid-template-columns:repeat(5,minmax(0,1fr))}}
`;
export function ReglerBreit() { return <style>{BREIT}</style>; }

/** R10 : qui tient le profil. `liste` : bancs et scènes ; sinon la lecture commune. */
export function Titulare({ profil, konten = null, liste = undefined }) {
  const gelesen = useTitulare(liste === undefined);
  const t = liste !== undefined ? liste : gelesen;
  const z = Array.isArray(t) ? t.find((x) => x.profil === profil) : null;
  return (
    <span className="zrr-tit" data-anker="zwilling.regler.titulare" data-profil={profil}>
      <style>{CSS}</style>
      {z ? (z.titulare.length
        ? z.titulare.map((x, i) => <span key={i} title={x.name} {...(x.abwesend ? { "data-abwesend": "" } : {})}>{x.name}{x.abwesend ? ` · ${tt("abwesend")}` : ""}</span>)
        : <em>{tt("Niemand trägt dieses Profil")}</em>)
        : t && t.fehler ? <small>{konten != null ? `${konten} ${tt(konten === 1 ? "Konto" : "Konten")} · ` : ""}{tt("Namen nicht gelesen")}</small>
          : <small>{konten != null ? `${konten} ${tt(konten === 1 ? "Konto" : "Konten")}` : "–"}</small>}
    </span>
  );
}

const ART = Object.freeze({ frist: "Frist", soll: "Soll", autonomie: "Selbstständigkeit", szenario: "Szenario übernommen" });
const QUELLE = Object.freeze({ regler: "Regler", kette: "Kette der Stunde" });
const wert = (x, quelle) => {
  if (!x) return "–";
  if (x.geste === "zuruecksetzen" || (x.aktiv === false && x.wert == null)) return tt("abgeleiteter Wert");
  if (x.wert != null) {
    const anteil = x.einheit === "anteil" || (quelle === "kette" && x.einheit == null && Number(x.wert) <= 1);
    const e = x.einheit === "werktage" ? ` ${tt("Werktage")}` : x.einheit === "tage" ? ` ${tt("Tage")}` : x.einheit === "stunden" ? ` ${tt("Stunden")}` : " %";
    return `${zahl(anteil ? Number(x.wert) * 100 : x.wert)}${anteil ? " %" : e}`;
  }
  return x.stufe != null ? `${tt("Stufe")} ${x.stufe}` : x.titel || "–";
};
const zielText = (z) => { const m = /^glied:(\d)$/.exec(String(z || "")); return m ? `${tt("Glied")} ${m[1]}` : z === "gesamt" ? tt("Gesamt-Soll") : String(z || "").replace(/^bedingung:/, `${tt("Bedingung")} `); };

/** R6 : le Dossier — chaque décision du régulateur. `ersatz` : la liste d'hier (Regler seul), gardée si la lecture tombe. */
export function Dossier({ ersatz = [], start = undefined, lesen = dossierLesen }) {
  const [eigen, setD] = useState(null);
  const gegeben = start !== undefined;   // null : la lecture du parent est en cours
  useEffect(() => { if (gegeben) return undefined; let aus = false; lesen().then((x) => { if (!aus) setD(x); }); return () => { aus = true; }; }, [gegeben, lesen]);
  const d = gegeben ? start : eigen;
  const gefallen = d && d.fehler;
  const liste = d && !gefallen ? d.eintraege : (ersatz || []).map((h) => ({ ...h, quelle: "regler" }));
  return (
    <div className="zrr-huelle"><div className="zrr-dossier" data-anker="zwilling.regler.dossier">
      <style>{CSS}</style>
      <p className="zrr-hinweis">{tt("Das Dossier: jede Entscheidung des Reglers — Fristen, Soll, Selbstständigkeit, Szenarien und das Soll der Kette der Stunde. Wer, wann, vorher, nachher. Nichts wird gelöscht.")}</p>
      {gefallen ? <p className="zrr-warn" role="status">{tt("Das Soll der Kette konnte nicht gelesen werden — hier steht nur der Regler.")}</p> : null}
      {d == null ? <p className="zrr-leer" role="status">{tt("Dossier wird gelesen …")}</p>
        : liste.length ? (
          <ul className="zrr-liste" aria-label={tt("Dossier")}>
            {liste.map((h, i) => (
              <li key={`${h.am}:${i}`} data-quelle={h.quelle}>
                <span className="zrr-was">{tt(ART[h.art] || h.art)}{h.ziel && h.quelle === "kette" ? ` · ${zielText(h.ziel)}` : ""}</span>
                <span className="zrr-wert">{h.vorher ? <>{wert(h.vorher, h.quelle)}<i>→</i></> : null}{wert(h.nachher, h.quelle)}</span>
                <span className="zrr-wer"><b>{zeit(h.am)}</b>{profilText(h.von_profil)}{h.grund ? ` · ${h.grund}` : ""}</span>
                <span className="zrr-quelle" data-quelle={h.quelle}>{tt(QUELLE[h.quelle] || h.quelle)}</span>
              </li>
            ))}
          </ul>
        ) : <p className="zrr-leer">{tt("Noch keine Entscheidung. Jede Änderung erscheint hier — wer, wann, vorher, nachher.")}</p>}
    </div></div>
  );
}

/**
 * R6 avec le Regler premium (zwilling:regler_premium_1213) : la chronologie premium reçoit le Dossier entier (Regler + Soll
 * de la chaîne, mis dans sa forme) — ses jours, ses filtres, ses mots restent ; rien n'est montré deux fois.
 * Sans le premium : le Dossier de ce fichier. Lecture tombée : la liste d'hier du Regler.
 */
export function DossierWahl({ ersatz = [], ziele = [], heute = null, start = undefined, lesen = dossierLesen }) {
  const [d, setD] = useState(start === undefined ? null : start);
  useEffect(() => { if (start !== undefined) return undefined; let aus = false; lesen().then((x) => { if (!aus) setD(x); }); return () => { aus = true; }; }, [start, lesen]);
  const liste = d && !d.fehler ? dossierAlsVerlauf(d.eintraege) : ersatz;
  return <Wahl p={VerlaufPremium} a={Dossier} liste={liste} ziele={ziele} heute={heute} ersatz={ersatz} start={d} />;
}

/** Les objectifs de chaque profil (ch. 11) sous le tableau premium de la Übersicht — la matrice d'hier les avait par carte. */
export function ZieleJeProfil({ profile = [] }) {
  if (!profile.length) return null;
  return (
    <section className="zrr-ziele" aria-label={tt("Ziele je Profil")} data-anker="zwilling.regler.ziele-je-profil">
      <style>{CSS}</style>
      <h3>{tt("Ziele je Profil")}<small>{tt("Startwerte Kap. 11, solange nichts festgelegt ist")}</small></h3>
      <ul>
        {profile.map((p) => <li key={p}><b>{profilText(p)}</b><ReglerMatrixZiele profil={p} /></li>)}
      </ul>
    </section>
  );
}

/** R2 : signaler une perturbation sur l'objet d'un fait (Schicht → Sperrpause ; véhicule → Panne). Deux temps. */
export function StoerungMelden({ e, schutz = null, melden = stoerungMelden }) {
  const [art, setArt] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [antwort, setAntwort] = useState(null);
  if (!e || schutz === "lohn") return null;
  const ziele = [e.sid ? ["sperrpause", e.sid] : null, e.fahrzeug ? ["panne", e.fahrzeug] : null].filter(Boolean);
  if (!ziele.length) return null;
  const ref = art ? ziele.find((z) => z[0] === art)[1] : null;
  const los = async () => {
    setLaeuft(true);
    try {
      const r = await melden(art, ref);
      setAntwort(r && !r.fehler ? { ok: true, text: tt("Gemeldet — die zuständigen Profile sehen es jetzt in ihrer Liste.") }
        : { ok: false, text: tt(r && r.code === "55000" ? "Melden ist gerade ausgeschaltet." : r && r.code === "42501" ? "Dafür fehlt das Recht." : "Nicht gemeldet — bitte erneut versuchen.") });
      if (r && !r.fehler) setArt(null);
    } finally { setLaeuft(false); }
  };
  return (
    <div className="zrr-st" data-geste="stoerung">
      <style>{CSS}</style>
      {ziele.map(([a]) => (
        <button key={a} type="button" className="zrr-k" aria-pressed={art === a} data-stoerung={a} onClick={() => { setArt(art === a ? null : a); setAntwort(null); }}>
          {tt("Störung")}: {tt(STOERUNGEN[a].titel)}
        </button>
      ))}
      {art ? (
        <div className="zrr-frage" role="group" aria-label={tt("Störung melden")}>
          <span>{tt(STOERUNGEN[art].titel)} — {tt("jetzt melden?")}</span>
          <button type="button" className="zrr-k" data-haupt="" disabled={laeuft} onClick={los}>{tt("Ja, melden")}</button>
          <button type="button" className="zrr-k" disabled={laeuft} onClick={() => setArt(null)}>{tt("Abbrechen")}</button>
          <small>{tt(STOERUNGEN[art].hinweis)}</small>
        </div>
      ) : null}
      {antwort ? <p className="zrr-antwort" data-ton={antwort.ok ? "ok" : "fehler"} role={antwort.ok ? "status" : "alert"}>{antwort.text}</p> : null}
    </div>
  );
}
