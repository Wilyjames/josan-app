// ============================================================
//  N3 · Q2 RESTE (13.12.2026), point 3 — l'onglet « Schwellen » du Regler : la carte « Vorgeschlagene Schwellen ».
//  Clé n3:q2_reste_1213 (AUS : l'onglet n'existe pas, rien n'est lu). Calcul : ./schwellenVorschlag.js (pur).
//  Lecture : P.ziel(modell) pour chaque objectif (la même porte que l'onglet Ziele). RIEN ne change tant que la Leitung
//  n'a pas dit « Übernehmen » : alors la porte EXISTANTE du réglage (P.fristSetzen / P.sollSetzen) écrit, le serveur
//  vérifie les droits (Geschäftsführung, Administrator) et trace dans zwilling_regler_verlauf. « Verwerfen » est retenu
//  par lecteur (localStorage, protégé) — aucune écriture serveur.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { Held, Teil, Marke, Leer, Skelett, Aufklapper } from "../premium/leitstandBausteine.jsx";
import { ReglerHuelle } from "../reglerPremium/ZielePremium.jsx";
import { schwellenVorschlaege, vorschlagUebernehmen, verworfenLesen, verworfenMerken, letzteAenderungen, aenderungZurueck, ZIEL_ANTEIL, MIN_STICHPROBE } from "./schwellenVorschlag.js"; import { zeitVorschlaege } from "./zeitVorschlag1225.js"; import { fristenKatalog } from "../leitstand/fristenWirken.js"; import { zieleDefinition } from "../leitstand/ziele.js"; import { nurAnsehen, tiefDarf } from "../../../lib/planspielRecht1223.js";

const ZIELE_MAX = 12;
const zahl = (x) => String(Math.round(Number(x) * 10) / 10).replace(".", ",");
const nb = (t) => String(t).replace(/(\d) %/g, "$1\u00a0%");   // « 89 % » ne se coupe jamais
const EIN = { werktage: ["Werktag", "Werktage"], tage: ["Tag", "Tage"], stunden: ["Stunde", "Stunden"], faelle: ["Fall", "Fälle"] };
const wert = (v, x) => (x == null ? tt("Standard") : v.einheit === "prozent" ? `${zahl(x)}\u00a0%` : `${zahl(x)} ${tt((EIN[v.einheit] || EIN.werktage)[Number(x) === 1 ? 0 : 1])}`);
/** Wie die Änderung heißt : der Satz des Katalogs, das Ziel des Profils, oder der Schritt des Ablaufs. */
function wasName(a, daten) {
  const w = a.was;
  if (w.profil) { const d = zieleDefinition(w.profil), z = d && [...d.ziele, ...(d.def.ziele || [])].find((x) => x.id === w.ziel); return z ? z.text : w.ziel; }
  if (w.objektiv) { const z = ((daten && daten.ziele) || []).find((x) => x && `ablauf_fristgerecht:${x.modell}` === w.objektiv); return `Soll · ${z ? z.name : "Ablauf"}`; }
  const k = fristenKatalog().find((x) => x.art === w.art && x.element === w.element); if (k) return k.wo;
  const m = /^([a-z0-9_]+)#(\d)$/.exec(w.element), z = m && ((daten && daten.ziele) || []).find((x) => x && x.modell === m[1]); return m ? `${z ? z.name : "Ablauf"} · Schritt ${m[2]}` : "Frist";
}

const CSS = `
.zsv-liste{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--tbd-s3);margin:0;padding:0;list-style:none;min-width:0}
@container zpl (min-width:980px){.zsv-liste{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container zpl (min-width:1700px){.zsv-liste{grid-template-columns:repeat(3,minmax(0,1fr))}}
.zsv-v{display:flex;flex-direction:column;gap:var(--tbd-s3);min-width:0;padding:var(--tbd-s4);border:1px solid var(--tbd-line-weich);border-radius:var(--tbd-r-l);background:linear-gradient(160deg,color-mix(in oklab,var(--tbd-gold) 6%,var(--tbd-card)),var(--tbd-card) 55%)}
.zsv-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--tbd-s2);min-width:0}
.zsv-kopf>div{display:flex;flex-direction:column;gap:2px;min-width:0}
.zsv-kopf b{font-size:var(--tbd-t-md);font-weight:750;color:var(--tbd-ink);overflow-wrap:anywhere}
.zsv-kopf small{font-size:var(--tbd-t-xs);color:var(--tbd-muted);overflow-wrap:anywhere}
.zsv-wechsel{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--tbd-s2) var(--tbd-s3);margin:0}
.zsv-wechsel s{font-size:var(--tbd-t-lg);font-weight:650;color:var(--tbd-muted);text-decoration-thickness:1px}
.zsv-wechsel i{font-style:normal;color:var(--tbd-muted)}
.zsv-wechsel strong{font-size:var(--tbd-t-xxl);font-weight:800;letter-spacing:-.02em;line-height:1.1;color:var(--tbd-ink);font-variant-numeric:tabular-nums}
.zsv-grund{margin:0;font-size:var(--tbd-t-sm);line-height:1.5;color:var(--tbd-body)}
.zsv-tun{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:var(--tbd-s2)}
.zsv-ohne{display:flex;flex-direction:column;margin:0;padding:0;list-style:none}
.zsv-ohne li{display:grid;grid-template-columns:minmax(0,1fr);gap:2px;padding:var(--tbd-s2) 0;border-top:1px solid var(--tbd-line-weich);font-size:var(--tbd-t-sm);color:var(--tbd-body);min-width:0}
.zsv-ohne li:first-child{border-top:0}
.zsv-zuletzt li{grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:var(--tbd-s3)}
.zsv-zuletzt li>span{grid-row:2;color:var(--tbd-muted)}
.zsv-zuletzt li>button{grid-row:1/span 2;grid-column:2}
.zsv-ohne b{font-weight:650;color:var(--tbd-ink);overflow-wrap:anywhere}
.zsv-ohne small{font-size:var(--tbd-t-xs);color:var(--tbd-muted);overflow-wrap:anywhere}
@container zpl (max-width:420px){.zsv-tun{justify-content:stretch}.zsv-tun>.zpl-knopf{flex:1 1 0}}
`;

function VorschlagKarte({ v, darf, laeuft, uebernehmen, verwerfen }) {
  return (
    <li className="zsv-v" data-vorschlag={v.id} data-art={v.art}>
      <div className="zsv-kopf">
        <div><b>{tt(v.schwelle)}</b><small>{v.ziel}</small></div>
        <Marke ton={v.sicher ? "ok" : "warn"}>{v.sicher ? tt("Sicher") : tt("Kleine Stichprobe")}</Marke>
      </div>
      <p className="zsv-wechsel" aria-label={`${tt("Heute")} ${wert(v, v.aktuell)}, ${tt("Vorschlag")} ${wert(v, v.vorschlag)}`}>
        <s>{wert(v, v.aktuell)}</s><i aria-hidden="true">→</i><strong>{wert(v, v.vorschlag)}</strong>
        <Marke ton={v.richtung === "enger" ? "info" : "gold"}>{tt(v.richtung === "enger" ? "strenger" : "großzügiger")}</Marke>
      </p>
      <p className="zsv-grund">{nb(tt(v.begruendung))}</p>
      {darf ? (
        <div className="zsv-tun">
          <button type="button" className="zpl-knopf" data-geste="schwelle-verwerfen" disabled={laeuft} onClick={() => verwerfen(v)}>{tt("Verwerfen")}</button>
          <button type="button" className="zpl-knopf" data-haupt="" data-geste="schwelle-uebernehmen" disabled={laeuft} onClick={() => uebernehmen(v)}>{tt("Übernehmen")}</button>
        </div>
      ) : null}
    </li>
  );
}

/** `details` : bancs et scène (sinon lu par P.ziel) ; `speicher` : bancs (sinon localStorage). */
export default function SchwellenVorschlaege({ daten, P, melden = () => {}, neu = async () => {}, details: detailsStart = null, zeiten: zeitenStart = undefined, speicher = null }) {
  const darf = !!(daten && daten.darf_regeln === true), darfFuer = (v) => (v.art === "soll" || v.art === "profilziel" ? tiefDarf(darf) : darf);   // RECHTE-1223 : une Frist selon einstellen, un Soll à l'Administrator
  const modelle = useMemo(() => (daten && Array.isArray(daten.ziele) ? daten.ziele.map((z) => z && z.modell).filter(Boolean).slice(0, ZIELE_MAX) : []), [daten]);
  const [details, setDetails] = useState(detailsStart);
  const [verworfen, setVerworfen] = useState(() => verworfenLesen(speicher));
  const [laeuft, setLaeuft] = useState(false);
  const [zeiten, setZeiten] = useState(zeitenStart);   // Z1 25.12 : undefined = wird gelesen ; { fehler } = nicht gelesen
  const [ohneOffen, setOhneOffen] = useState(false);
  const lesen = useCallback(() => Promise.all(modelle.map(async (m) => { try { return await P.ziel(m); } catch { return { fehler: true }; } })), [modelle, P]);
  const zeitenLesen = useCallback(async () => (P && typeof P.zeitenLesen === "function" ? P.zeitenLesen().catch(() => ({ fehler: true })) : { fehler: true }), [P]);
  const holen = useCallback(async () => { const [d, z] = await Promise.all([lesen(), zeitenLesen()]); setDetails(d); setZeiten(z); }, [lesen, zeitenLesen]);
  useEffect(() => {
    if (detailsStart) return undefined;
    let lebt = true;
    lesen().then((r) => { if (lebt) setDetails(r); }); if (zeitenStart === undefined) zeitenLesen().then((r) => { if (lebt) setZeiten(r); });
    return () => { lebt = false; };
  }, [lesen, detailsStart, zeitenLesen, zeitenStart]);
  const { vorschlaege, ohne } = useMemo(() => { const a = schwellenVorschlaege(details || []), b = zeitVorschlaege(zeiten); return { vorschlaege: [...b.vorschlaege, ...a.vorschlaege], ohne: [...b.ohne, ...a.ohne] }; }, [details, zeiten]);
  const geaendert = useMemo(() => letzteAenderungen(daten && daten.verlauf), [daten]);
  const offen = vorschlaege.filter((v) => !verworfen.includes(v.id));
  const nVerworfen = vorschlaege.length - offen.length;

  const uebernehmen = async (v) => {
    setLaeuft(true);
    try {
      const r = await vorschlagUebernehmen(P, v);
      melden(r, "Übernommen — der neue Wert gilt ab jetzt und steht im Verlauf.");
      if (!(r && r.fehler)) { await neu(); await holen(); }
    } finally { setLaeuft(false); }
  };
  const zurueck = async (a) => {
    setLaeuft(true);
    try { const r = await aenderungZurueck(P, a); melden(r, "Rückgängig gemacht. Der Wert davor gilt wieder."); if (!(r && r.fehler)) { await neu(); await holen(); } } finally { setLaeuft(false); }
  };
  const verwerfen = (v) => { setVerworfen(verworfenMerken(v.id, speicher)); melden({}, "Verworfen — nichts wurde geändert."); };

  return (
    <ReglerHuelle anker="zwilling.regler.premium.schwellen">
      <style>{CSS}</style>
      <Held auge="Schwellen" anker="zwilling.regler.schwellen.held"
        satz={!details ? tt("Der Zwilling misst die letzten Wochen …") : offen.length ? tt("Der Zwilling schlägt neue Schwellen vor — aus dem, was wirklich passiert ist.") : tt("Keine neue Schwelle nötig.")}
        text={`${tt(zeiten && !zeiten.fehler ? "Gemessen an dem, was wirklich passiert ist: Fristen aus 90 Tagen, Schritte der Abläufe aus 4 Wochen. Ziel:" : "Gemessen auf den echten Schritten der letzten 4 Wochen (Fristen) und 12 Wochen (Soll). Ziel:")} ${Math.round(ZIEL_ANTEIL * 100)}\u00a0% ${tt("der Schritte fristgerecht. Nichts ändert sich ohne dein „Übernehmen“.")}`}
        zahl={details ? String(offen.length) : null} zahlText={tt(offen.length === 1 ? "Vorschlag" : "Vorschläge")}
        zahlFuss={nVerworfen ? `${nVerworfen} ${tt("verworfen")}` : null} />
      <section className="zpl-karte" aria-label={tt("Vorgeschlagene Schwellen")} data-anker="zwilling.regler.schwellen">
        <Teil auge="Lernen" titel={tt("Vorgeschlagene Schwellen")} rechts={darf ? null : <Marke ton="leer">{tt("Nur ansehen")}</Marke>} />
        {!details ? <Skelett zeilen={3} /> : null}
        {details && offen.length ? (
          <ul className="zsv-liste">{offen.map((v) => <VorschlagKarte key={v.id} v={v} darf={darfFuer(v)} laeuft={laeuft} uebernehmen={uebernehmen} verwerfen={verwerfen} />)}</ul>
        ) : null}
        {details && !offen.length ? (
          <Leer ikon="ziel" titel={tt(vorschlaege.length ? "Alle Vorschläge verworfen" : "Die Schwellen passen zum gemessenen Verlauf")}
            text={tt(ohne.length ? "Wo zu wenig gemessen ist, schlägt der Zwilling nichts vor — er rät nie." : "Noch kein Ablauf mit gemessenen Schritten.")} />
        ) : null}
        {!darf ? <p className="zpl-leise">{tt(nurAnsehen("Nur die Geschäftsführung übernimmt eine Schwelle — du siehst die Vorschläge."))}</p> : null}
      </section>
      {geaendert.length ? (
        <section className="zpl-karte" aria-label={tt("Zuletzt geändert")} data-anker="zwilling.regler.schwellen.zuletzt">
          <Teil auge="Verlauf" titel={tt("Zuletzt geändert")} />
          <ul className="zsv-ohne zsv-zuletzt">{geaendert.map((a) => (
            <li key={a.id} data-aenderung={a.id}><b>{tt(wasName(a, daten))}</b><span>{wert(a, a.vorher)} → {wert(a, a.nachher)}</span>
              {darfFuer({ art: a.was.profil ? "profilziel" : a.was.objektiv ? "soll" : "zeit" }) ? <button type="button" className="zpl-knopf" data-geste="schwelle-zurueck" disabled={laeuft} onClick={() => zurueck(a)}>{tt("Rückgängig")}</button> : null}</li>))}</ul>
        </section>
      ) : null}
      {details && ohne.length ? (
        <section className="zpl-karte" aria-label={tt("Ohne Vorschlag")} data-anker="zwilling.regler.schwellen.ohne">
          <Aufklapper offen={ohneOffen} setzen={setOhneOffen} titel={`${ohne.length} ${tt(ohne.length === 1 ? "Schwelle ohne Vorschlag" : "Schwellen ohne Vorschlag")}`}
            unter={`${tt("Mindestens")} ${MIN_STICHPROBE} ${tt("Schritte je Frist, 4 gemessene Wochen je Soll")}`}>
            <ul className="zsv-ohne">{ohne.map((o, i) => <li key={`${o.element || o.objektiv || o.schwelle || ""}:${i}`}><b>{tt(o.schwelle)}</b><small>{o.ziel}</small><span>{nb(tt(o.grund))}</span></li>)}</ul>
          </Aufklapper>
        </section>
      ) : null}
    </ReglerHuelle>
  );
}
