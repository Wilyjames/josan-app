// ============================================================
//  V2-MZ · V2MeinZwilling.jsx — l'apport V2 dans « Mein digitaler Zwilling » pour le bureau (concept 10.4, 11.1–11.3).
//  Clé concept:v2_ecran_mz_1217 (AUS : le relais `mitV2Mz` rend l'écran d'hier, tel quel ; rien n'est lu ni calculé).
//  Ce qui revient AUJOURD'HUI au profil dans les dossiers V2 : l'action (verbe métier), l'heure limite utile, le résultat
//  attendu, la suppléance et son retour ; mêmes verdicts et même id que la Lage et le Wochenplan.
//  Données : `datenWahl` — copie fictive (clé concept:v2_echte_daten_1217 AUS) ou réel (AN, module anschluss).
//  Le bouton ouvre le cas d'origine sur place (verdict, raisons permises, sources) : rien n'est écrit ni envoyé.
//  Monté par mz/host.jsx `mitV2Mz`, posé par tagesbericht/index.js (ligne existante complétée) ; MeinZwilling.jsx intouché.
//  LOT 2 · §10.2 (clé concept:v2_libellen_1218, AUS : rien) : au-dessus, la ligne « une phrase, une valeur » de V2-TERRAIN
//  (`mzLibell`) : eigene = les actions de ce bloc ; la liste commune comptée À PART, par la source que l'hôte passe
//  (`gemeinsamQuelle` : la file unique, même règle que « Auch in deiner Liste ») ; lecture incomplète → « Eigene Aufgaben noch nicht vollständig geprüft » + « Erneut prüfen ».
// ============================================================
import { useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke, KopieBand, VerdiktChip, VerdiktBlock } from "../Teile.jsx";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";
import { appStand, appStandAbonnieren } from "../../anschluss/appStand.js";
import { useV2Verdikte } from "../../anschluss/EchtAnsicht.jsx"; import { useLeser } from "../../anschluss/leserHook.js"; import { mitRechten, mitKopf } from "../mzRechte/rechteUngelesen.js"; import ModulKnopf from "./ModulKnopf.jsx"; import { fallZielId } from "../warum/adresse.js"; import { warumAn } from "../warum/schalter.js";   // pose l : la porte unique filtrée (sicht.js), jamais echt.js en direct ; Lot C·B (concept:v2_warum_1218, AUS : rien)
import { tagVon } from "../../kern/index.js";
import { meineProfile } from "../../../../lib/fixProfileSicht1216.js";
import { mzModell, kopieVerdikte, KOPIE_JETZT } from "./modell.js";
import { mzLibell } from "../libellen/modell.js"; import { mzErster } from "./audit104.js";   // audit 10.4 E-3 / E-4 (concept:v2_audit_10_4_1219 ; AUS : null)
import { libellDazu } from "../libellen/LibellZeile.jsx"; import { stempelEinzeln } from "../../quellen/montage.jsx";   /* QUELLEN : tampon « Stand hh:mm · Quelle » (concept:v2_quellen_1218 ; AUS : rien) */

export const MZ_CSS = `
.v2mz-kopf{display:flex;flex-direction:column;gap:.25rem}
.v2e .v2mz-satz{font-size:var(--fs-2xl,var(--fs-xl));font-weight:750;letter-spacing:-.02em;line-height:1.15}
.v2e .v2mz-satz[data-ton=ungemessen]{color:var(--tx-muted)}
.v2mz-rolle{display:flex;flex-wrap:wrap;gap:.375rem;align-items:center;font-size:var(--fs-sm);color:var(--tx-muted)}
.v2mz-rolle b{color:var(--tinte)}
.v2mz-abschnitt{display:flex;flex-direction:column;gap:.5rem;padding-top:.75rem;border-top:1px solid var(--linie-weich)}
.v2mz-titel{display:flex;align-items:center;gap:.5rem;margin:0;font-size:var(--fs-sm);font-weight:750;letter-spacing:.04em;text-transform:uppercase;color:var(--akzent-tx)}
.v2mz-titel span{display:inline-grid;place-items:center;min-width:1.5rem;height:1.5rem;padding:0 .375rem;border-radius:62.5rem;background:color-mix(in oklab,var(--akzent) 18%,var(--flaeche));color:var(--akzent-tx);font-size:var(--fs-xs);letter-spacing:0}
.v2mz-aufgabe{display:grid;gap:.5rem .875rem;padding:.875rem 1rem;border:1px solid var(--linie-weich);border-left:.25rem solid var(--akzent);border-radius:.875rem;background:var(--grund);min-width:0}
.v2mz-aufgabe[data-zustand=nicht_moeglich]{border-left-color:var(--st-gefahr)}
.v2mz-aufgabe[data-zustand=zu_bestaetigen]{border-left-color:var(--st-warn)}
.v2mz-aufgabe[data-dringend]{box-shadow:0 0 0 1px color-mix(in oklab,var(--st-gefahr) 45%,transparent)}
@container v2e (min-width:44rem){.v2mz-aufgabe{grid-template-columns:9.5rem minmax(0,1fr) auto;align-items:start}.v2mz-aufgabe>.v2e-block{grid-column:1/-1}}
.v2mz-zeit{display:flex;flex-direction:column;gap:.125rem;font-variant-numeric:tabular-nums}
.v2mz-frist{font-size:var(--fs-sm);font-weight:700;color:var(--tinte)}
.v2mz-rest{font-size:var(--fs-xs);color:var(--tx-muted)}
.v2mz-rest[data-ton=gefahr]{color:var(--st-gefahr);font-weight:700}
.v2mz-mitte{display:flex;flex-direction:column;gap:.3125rem;min-width:0}
.v2mz-was{font-weight:650;overflow-wrap:anywhere}
.v2mz-unsicher{align-self:flex-start;display:inline-flex;gap:.375rem;align-items:center;padding:.125rem .625rem;border:1px dashed var(--st-warn);border-radius:62.5rem;color:var(--st-warn);font-size:var(--fs-xs);font-weight:650}
.v2mz-fuer{align-self:flex-start;padding:.0625rem .5rem;border-radius:62.5rem;background:color-mix(in oklab,var(--akzent) 14%,var(--flaeche));color:var(--akzent-tx);font-size:var(--fs-xs);font-weight:700}
.v2mz-hinweis{display:flex;flex-direction:column;gap:.375rem;padding:.75rem .875rem;border-radius:.875rem;border:1px solid color-mix(in oklab,var(--st-warn) 45%,var(--linie-weich));background:var(--st-warn-fl)}
.v2mz-hinweis b{color:var(--st-warn)}
.v2mz-leer{display:flex;flex-direction:column;gap:.25rem;padding:.75rem .875rem;border-radius:.875rem;border:1px solid var(--linie-weich);background:var(--grund)}
.v2mz-zeile{display:flex;flex-wrap:wrap;gap:.375rem .625rem;align-items:center;padding:.5rem 0;border-top:1px solid var(--linie-weich);font-size:var(--fs-sm)}
.v2mz-zeile:first-of-type{border-top:0}
.v2mz-vertretung{display:flex;flex-direction:column;gap:.375rem;padding:.75rem .875rem;border:1px solid color-mix(in oklab,var(--akzent) 40%,var(--linie-weich));border-radius:.875rem;background:color-mix(in oklab,var(--akzent) 7%,var(--flaeche))}
.v2mz-fuss{font-size:var(--fs-xs);color:var(--tx-muted)}
`;

const jetztMin = () => Math.floor(Date.now() / 60000);
const heuteIso = () => tagVon(jetztMin());

function Aufgabe({ a }) {
  const [auf, setAuf] = useState(() => fallZielId() === a.verdiktId);   // Lot C·B : revenu du module (?v2fall=), le cas est rouvert ; AUS : false
  const v = { id: a.verdiktId, kurz: a.kurz, zustand: a.zustand, baustelle: a.baustelle, gruende: a.gruende, quellen: a.quellen };
  return (
    <article className="v2mz-aufgabe" data-zustand={a.zustand} data-verdikt-id={a.verdiktId} data-profil={a.profil} {...(a.dringend ? { "data-dringend": "" } : {})}>
      <div className="v2mz-zeit">
        <span className="v2mz-frist">{tt(a.fristText)}</span>
        <span className="v2mz-rest" {...(a.ueberschritten || a.dringend ? { "data-ton": "gefahr" } : {})}>{tt(a.restText)}</span>
      </div>
      <div className="v2mz-mitte">
        <div className="v2e-reihe"><VerdiktChip v={v} /><b>{tt("Baustelle")} {a.baustelle}{a.tag ? ` · ${a.tag}` : ""}</b><span className="v2e-id" title={a.verdiktId}>{a.kurz}</span></div>
        <p className="v2mz-was">{tt(a.was)}</p>
        <p className="v2e-leise">{tt("Ergebnis")}: {tt(a.ergebnis)}</p>
        {a.unsicher ? <span className="v2mz-unsicher" data-v2mz="unsicher">{tt(a.unsicher)}</span> : null}
        {a.fuer ? <span className="v2mz-fuer">{tt("in Vertretung für")} {a.fuer}</span> : null}
      </div>
      <button type="button" className="v2e-knopf" data-haupt="" data-geste="v2-mz-fall" aria-expanded={auf} onClick={() => setAuf(!auf)}>{tt(auf ? "Fall schließen" : a.verb)}</button>
      {auf ? (
        <VerdiktBlock v={v} titel={`${tt("Fall")} · ${tt("Baustelle")} ${a.baustelle}`}>
          {a.verborgen ? <p className="v2e-leise" data-v2mz="verborgen">{a.verborgen} {tt(a.verborgen === 1 ? "weiterer Grund nur für die Einsatzleitung sichtbar." : "weitere Gründe nur für die Einsatzleitung sichtbar.")}</p> : null}
          <p className="v2e-leise">{tt("Dieselbe Kennung wie in Lage und Wochenplan. Nichts wird gespeichert, niemand wird benachrichtigt.")}</p><ModulKnopf a={a} />
        </VerdiktBlock>
      ) : null}
    </article>
  );
}

function Abschnitt({ titel, anzahl = null, anker, children }) {
  return (
    <section className="v2mz-abschnitt" data-anker={anker} aria-label={tt(titel)}>
      <h4 className="v2mz-titel">{tt(titel)}{anzahl != null ? <span>{anzahl}</span> : null}</h4>
      {children}
    </section>
  );
}

/** La liste commune : `quelle` = { liste(), abonnieren, version } passée par l'hôte ; absente ou non lue → null (« nicht gelesen »). */
export function gemeinsamZahl(quelle = null) {
  try { const l = quelle && typeof quelle.liste === "function" ? quelle.liste() : null; return Array.isArray(l) ? l.length : null; } catch { return null; }
}
const OHNE = () => () => {};
const NULL_VERSION = () => 0;
const hinScrollen = (anker) => { try { const e = document.querySelector(`[data-anker="${anker}"]`); if (e && e.scrollIntoView) e.scrollIntoView({ behavior: "smooth", block: "start" }); } catch { /* rien */ } };

/** Le bloc V2 de « Mein digitaler Zwilling ». `daten` : la réponse de l'écran (ou une fonction qui la rend). Bancs : `profile`, `jetzt`. */
export function V2MeinZwilling({ ich = null, daten = null, profile = null, jetzt = null, gemeinsamQuelle = null, erneut = null }) {
  const gq = gemeinsamQuelle || {};
  useSyncExternalStore(gq.abonnieren || OHNE, gq.version || NULL_VERSION, gq.version || NULL_VERSION);
  const stand = useSyncExternalStore(appStandAbonnieren, appStand, appStand);
  const echtAn = v2EchteDatenAn(); const L = useLeser();   // I161f (fix:v2_mz_rechte_ungelesen_1219, AUS : L sans effet) : droits non lus → « nicht gelesen »
  const [runde, setRunde] = useState(0);
  const d = typeof daten === "function" ? (() => { try { return daten(); } catch { return null; } })() : daten;
  const heute = (d && typeof d.heute === "string" && d.heute) || heuteIso();
  const meine = profile || (() => { const p = meineProfile(ich || undefined); return p.length ? p : ich && ich.drole ? [ich.drole] : []; })();
  const gw = useV2Verdikte(kopieVerdikte, { heute, runde, voll: true, heuteWoche: warumAn() }); const wahl = useMemo(() => {
    void runde;
    if (echtAn && !stand) return { daten: [], echt: true, grund: null, gelesen: false };
    const w = gw; if (echtAn && (!w || w.daten == null)) return { daten: [], echt: true, grund: (w && w.grund) || "Echte Daten nicht gelesen", gelesen: false };   // HOTFIX7 : clé AN non lue → « nicht gelesen », jamais « · Kopie » ; le choix copie / réel et le filtre de droits faits par la porte (même datenWahl qu'avant)
    return mitRechten({ ...w, gelesen: true }, L);
  }, [echtAn, stand, gw, runde, L]);
  const m = useMemo(() => mitKopf(mzModell({   // I161g (même clé, AUS : même objet) : lecture incomplète ET tâches → « Eigene Aufgaben noch nicht vollständig geprüft » (concept §10.2)
    profile: meine, verdikte: wahl.daten || [], jetzt: jetzt ?? (wahl.echt ? jetztMin() : KOPIE_JETZT),
    vertretung: d && d.vertretung, heute, echt: wahl.echt, grund: wahl.grund, gelesen: wahl.gelesen,
  })), [meine.join("|"), wahl, jetzt, d, heute]);   // eslint-disable-line react-hooks/exhaustive-deps

  const imVertreten = m.vertretungen.map((x) => x.funktion);
  const hz = mzErster({ m, daten: d, heute, gemeinsam: gemeinsamZahl(gemeinsamQuelle) }); const libell = mzLibell(hz ? { eigene: hz.eigene, gemeinsam: gemeinsamZahl(gemeinsamQuelle), vollstaendig: hz.vollstaendig } : { eigene: m.eigene, gemeinsam: gemeinsamZahl(gemeinsamQuelle), vollstaendig: !m.unvollstaendig }); const nochmal = () => { setRunde(runde + 1); if (erneut) erneut(); };
  const libellAktion = () => (libell.aktion === "Erneut prüfen" ? nochmal() : hz ? (hz.ziel(libell.aktion) ? hinScrollen(hz.ziel(libell.aktion)) : null)
    : libell.aktion === "Meine Aufgaben öffnen" ? hinScrollen("v2.mz.aufgaben")
    : hinScrollen(m.imBlick.length ? "v2.mz.blick" : "zwilling.gemeinsame-liste"));
  return libellDazu(
    <section className="v2e v2mz" aria-label={tt("Mein Zwilling · V2")} data-anker="v2.mz" data-echt={m.echt ? "ja" : "nein"}>
      <V2Stil /><style>{MZ_CSS}</style>
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <div className="v2mz-kopf">
          <p className="v2e-ueber">{tt(m.echt ? "Mein Zwilling · heute in den Dossiers" : "Mein Zwilling · heute in den Dossiers · Kopie")}</p>
          <h3 className="v2mz-satz" data-v2mz="satz" {...(m.unvollstaendig && !m.eigene ? { "data-ton": "ungemessen" } : {})}>{tt(m.satz)}</h3>
          <p className="v2mz-rolle">
            {tt("Deine Rolle heute")}: <b>{m.profile.length ? m.profile.map((p) => tt(p.name)).join(" · ") : tt("nicht gemessen")}</b>
            {imVertreten.length ? <> · {tt("in Vertretung")}: <b>{imVertreten.join(" · ")}</b></> : null}
          </p>
        </div>
        <KopieBand />

        {m.unvollstaendig ? (
          <div className="v2mz-hinweis" role="status" data-v2mz="unvollstaendig">
            <p><b>{tt(m.unvollstaendig.text)}</b></p>
            <p className="v2e-leise">{tt(m.unvollstaendig.grund)}</p>
            <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-klein="" data-geste="v2-mz-erneut" onClick={nochmal}>{tt("Erneut prüfen")}</button></div>
          </div>
        ) : null}

        <Abschnitt titel="Meine Aufgaben heute" anzahl={m.eigeneText || m.eigene} anker="v2.mz.aufgaben">
          {m.prioritaer.map((a) => <Aufgabe key={a.key} a={a} />)}
          {m.weitere.length ? (
            <details data-v2mz="weitere">
              <summary>{tt("Alle anzeigen")} ({m.prioritaer.length + m.weitere.length})</summary>
              <div className="v2e-stapel">{m.weitere.map((a) => <Aufgabe key={a.key} a={a} />)}</div>
            </details>
          ) : null}
          {m.leer ? (
            <div className="v2mz-leer" data-v2mz="leer">
              <p><b>{tt(m.leer.text)}</b></p>
              <p className="v2e-leise">{tt(m.leer.umfang)}</p>
              {m.leer.geteilt ? <p className="v2e-leise">{tt("Gemeinsame Hinweise stehen getrennt unter „Im Blick behalten“.")}</p> : null}
            </div>
          ) : null}
        </Abschnitt>

        {m.vertretungen.length || m.michVertreten || (d && d.fehler) ? (
          <Abschnitt titel="Heute in Vertretung" anzahl={m.vertretungen.length || null} anker="v2.mz.vertretung">
            {m.vertretungen.map((x) => (
              <div key={x.key} className="v2mz-vertretung" data-vertretung={x.profil || ""}>
                <p><b>{x.funktion}</b> · {tt(x.dauer)}{x.titular ? ` · ${tt("für")} ${x.titular}` : ""}</p>
                <p className="v2e-leise">{tt("Umfang")}: {x.umfang.length ? x.umfang.map((u) => tt(u)).join(" · ") : tt("Schritte dieser Funktion stehen in „Meine Schritte“.")} · {tt("Lohn nie übertragen")}</p>
                {x.rueckgabe ? <p className="v2e-leise" data-v2mz="rueckgabe">{tt(x.rueckgabe.text)}</p> : null}
              </div>
            ))}
            {stempelEinzeln({ quelle: "Vertretungsplan", gelesen: !!d && !d.fehler })}{d && d.fehler ? <p className="v2e-leise" data-v2mz="vertretung-nicht-gelesen">{tt("Vertretung: nicht gelesen.")}{erneut ? <> <button type="button" className="v2e-knopf" data-klein="" data-geste="v2-mz-vertretung-erneut" onClick={nochmal}>{tt("Erneut prüfen")}</button></> : null}</p> : null}
            {m.michVertreten ? <p className="v2e-leise" data-v2mz="mich-vertreten">{tt("Heute vertritt dich jemand: deine Aufgaben liegen auch dort. Bei deiner Rückkehr bekommst du Entscheidungen und offene Punkte zusammengefasst.")}</p> : null}
          </Abschnitt>
        ) : null}

        {m.imBlick.length ? (
          <Abschnitt titel="Im Blick behalten" anzahl={m.imBlick.length} anker="v2.mz.blick">
            <div>
              {m.imBlick.map((b) => (
                <div key={b.key} className="v2mz-zeile" data-verdikt-id={b.verdiktId}>
                  <VerdiktChip v={{ id: b.verdiktId, zustand: b.zustand }} />
                  <b>{tt("Baustelle")} {b.baustelle}</b>
                  <span>{tt(b.was)}</span>
                  <span className="v2e-leise">· {tt("handelt")}: {tt(b.wer)}</span>
                  <span className="v2e-id" title={b.verdiktId}>{b.kurz}</span>
                </div>
              ))}
            </div>
          </Abschnitt>
        ) : null}

        <p className="v2mz-fuss">{tt("Dieselben Verdikte und Kennungen wie in Lage und Wochenplan · nur lesen.")}</p>
      </div>
    </section>
  , libell, { onAktion: libellAktion, ort: "mein-zwilling" });
}
