// ============================================================
//  PLANSPIEL 1222 · ville-terrain (K8) — L'APP MITARBEITER : « Mein digitaler Zwilling » devient son chemin dans la ville. La chaîne est celle
//  que la carte calcule déjà (maKette, ses propres données) ; un Sakra voit aussi le sien. UNE seule prochaine action pour les deux.
//  Lectures : celles que l'app Mitarbeiter fait déjà, sous les mêmes clés (["bestaetigung", semaine], ["ln","state"]) — ses parts seulement.
//  Tout ce que la liste d'hier disait reste, dans « Als Text ». Une erreur ici rend la carte d'hier.
// ============================================================
import { Component, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../../../i18n.js";
import { ausstehendeSchreibungen, sGet } from "../../../../../lib/storage.js";
import { bestaetigungRepository } from "../../../../bestaetigung/repository.js";
import { sonstigeAntraegeRepository } from "../../../../antraege/repository.js";
import { lnRepository } from "../../../../ln/repository.js";
import { antwortWartet } from "../../../../v2/ansicht/terrain/maEcht.js";
import { rechnerLaden } from "./lesen.js";
import { meineWege, mitOffen } from "./eingabe.js";
import { WegKarte } from "./Weg.jsx";
import { ZpErst, ZpAktion } from "../../../../zwillingRegler/premium/Teile.jsx";
import { NichtGelesen } from "../../../../zwillingMa/EinStand1222.jsx";
import { teilSetzen } from "../../../../zwillingMa/beiDir1222.js";

class Sicher extends Component {
  constructor(p) { super(p); this.state = { aus: false }; }
  static getDerivedStateFromError() { return { aus: true }; }
  componentDidCatch(e) { console.error(e); }
  render() { return this.state.aus ? this.props.gestern : this.props.children; }
}
const wartetHier = () => { try { return antwortWartet(ausstehendeSchreibungen()); } catch { return false; } };
const LEER = Object.freeze([]);
function tuerFuer(w, { q, tueren, ziel }) {
  const n = w && w.naechste; if (!n || !q) return null;
  if (n.quelle === "liste") return n.tuer ? ["Öffnen", n.tuer] : null;   // la porte de la ligne elle-même
  if (w.rolle === "sakra") return q.onTab ? ["Im Plan öffnen", () => q.onTab("plan")] : null;
  if (n.quelle === "kette") return n.halt === "dokumente" ? (tueren.profil ? ["Nachweise öffnen", () => tueren.profil("mitarbeiter-nachweise")] : null) : tueren.chat ? ["Im Team melden", tueren.chat] : null;
  if (n.halt === "schicht" && n.verb !== "Auf Senden warten" && !n.warten) return ziel && q.onSchicht ? ["Schicht öffnen", () => q.onSchicht(ziel)] : q.onTab ? ["Plan öffnen", () => q.onTab("plan")] : null;
  return null;   // à signer, à lire : la ligne avec son bouton est juste dessous, sur Heute
}
function Inhalt({ q, name, zeit, kette, tueren, gestern, liste, ein = null, offen = null }) {
  const [k, setK] = useState(null), weeks = q && q.data && Array.isArray(q.data.weeks) ? q.data.weeks : null;
  useEffect(() => { let lebt = true; rechnerLaden().then((x) => { if (lebt) setK(x); }, () => {}); return () => { lebt = false; }; }, []);
  const [w0, w1] = useMemo(() => (k && weeks ? k.wochenUmHeute(weeks, zeit) : LEER), [k, weeks, zeit]);
  const b0 = useQuery({ queryKey: ["bestaetigung", (w0 && w0.tag) || "?"], queryFn: () => bestaetigungRepository.list(w0.tag), enabled: !!w0 });
  const b1 = useQuery({ queryKey: ["bestaetigung", (w1 && w1.tag) || "?"], queryFn: () => bestaetigungRepository.list(w1.tag), enabled: !!w1 });
  const lnQ = useQuery({ queryKey: ["ln", "state"], queryFn: () => lnRepository.list() });
  // Au retour sur Heute, un Nachweis envoyé depuis le Plan doit déjà être parti — la même règle que la Unterweisung (aufgabenQuellen.js, n°39).
  const qc = useQueryClient(); useEffect(() => { qc.invalidateQueries({ queryKey: ["ln", "state"] }, { cancelRefetch: false }); }, [qc]);
  const anQ = useQuery({ queryKey: ["zwilling-ma", "antraege"], queryFn: () => sGet("state:antraege", []) });
  const ciQ = useQuery({ queryKey: ["sonstige_antraege", "uebersicht"], queryFn: () => sonstigeAntraegeRepository.uebersicht() });   // la lecture de « Ich bin vor Ort », même clé, même cache
  const person = useMemo(() => ({ name, maId: (q && q.me && q.me.id) || "" }), [name, q && q.me && q.me.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  const roh = useMemo(() => {
    if (!k || !weeks || !anQ.isSuccess) return null;
    const bst = b0.isSuccess && (!w1 || b1.isSuccess) ? { conf: { ...b0.data.conf, ...((b1.data || {}).conf || {}) }, conf2: { ...b0.data.conf2, ...((b1.data || {}).conf2 || {}) } } : undefined;
    return meineWege({ k, person, kette, jetzt: zeit, lokal: wartetHier(), q: { weeks, antraege: Array.isArray(anQ.data) ? anQ.data : [], bst, ln: lnQ.isSuccess ? lnQ.data || {} : undefined, anwesen: q.anwesen || undefined, checkins: ciQ.isSuccess && ciQ.data ? ciQ.data.checkins || [] : undefined } });
  }, [k, weeks, person, kette, zeit, b0.data, b0.status, b1.data, b1.status, lnQ.data, lnQ.status, anQ.data, anQ.status, ciQ.data, ciQ.status, w1, q]);   // eslint-disable-line react-hooks/exhaustive-deps
  const wege = useMemo(() => (ein ? roh : mitOffen(roh, offen)), [roh, !ein, offen && offen.liste, offen && offen.gelesen]);   // eslint-disable-line react-hooks/exhaustive-deps
  // PLAN 22.12 (AU-4.2c) : ce que le chemin attend et que Heute ne porte pas rejoint la liste commune ; la prochaine action vient d'elle.
  const eigen = wege && wege.erste ? wege[wege.erste] : null;
  useEffect(() => { if (!ein || !wege) return; const x = eigen && tuerFuer(eigen, { q, tueren, ziel: wege.ziel }), n = eigen && eigen.naechste; teilSetzen("weg", n && n.quelle !== "kette" ? { verb: n.verb, sub: n.sub || "", halt: n.halt || null, tuer: x ? x[1] : null } : null); });
  if (!wege || !wege.ich) return gestern;
  if (ein) { const n = ein.naechste, w = !ein.bereit ? { ...wege.ich, naechste: null, bereit: false } : n ? { ...wege.ich, bereit: false, titel: wege.ich.bereit && kette.tag ? `Stand für ${kette.tag}` : wege.ich.titel, naechste: { verb: `${n.zahl ? `${n.zahl} ` : ""}${tt(n.verb)}`, sub: n.sub || "", halt: n.halt } } : wege.ich;
    return (
      <div data-anker="mein-weg" data-ein-stand={ein.anzahl} style={{ display: "grid", gap: "var(--sp-3, .75rem)" }}>
        {!ein.bereit ? null : <ZpErst anker="mein-weg.naechste" ueber="Als Nächstes" titel={n ? `${n.zahl ? `${n.zahl} ` : ""}${tt(n.verb)}` : tt(ein.nichtGelesen.length ? "Nichts offen, soweit gelesen." : "Nichts zu tun")} grund={n ? n.sub || "" : ""}
          knopf={n && n.tuer ? <ZpAktion onClick={n.tuer} data-geste="mein-weg.naechste">{tt(n.knopf || "Jetzt erledigen")}</ZpAktion> : null} />}
        <NichtGelesen ein={ein} />
        <WegKarte weg={w} kopf={tt("Du")} t={tt} mitNaechster={false} />
        {wege.sakra ? <WegKarte weg={wege.sakra} kopf={tt("Du")} t={tt} mitNaechster={false} /> : null}
        <details data-anker="mein-weg.text"><summary style={{ minHeight: "2.75rem", display: "flex", alignItems: "center", cursor: "pointer", fontWeight: 700 }}>{tt("Als Text")}</summary>{liste}</details>
      </div>); }
  const knopf = (w) => { const x = tuerFuer(w, { q, tueren, ziel: wege.ziel }); return x ? <button type="button" className="vt-knopf" data-haupt="" data-geste="mein-weg.naechste" onClick={x[1]}>{tt(x[0])}</button> : null; };
  return (
    <div data-anker="mein-weg" style={{ display: "grid", gap: "var(--sp-3, .75rem)" }}>
      <WegKarte weg={wege.ich} kopf={tt("Du")} t={tt} knopf={knopf(wege.ich)} mitNaechster={wege.erste !== "sakra"} />
      {wege.sakra ? <WegKarte weg={wege.sakra} kopf={tt("Du")} t={tt} knopf={knopf(wege.sakra)} mitNaechster={wege.erste === "sakra"} /> : null}
      <details data-anker="mein-weg.text"><summary style={{ minHeight: "2.75rem", display: "flex", alignItems: "center", cursor: "pointer", fontWeight: 700 }}>{tt("Als Text")}</summary>{liste}</details>
    </div>);
}
export default function MeinWeg(p) { return <Sicher gestern={p.gestern}><Inhalt {...p} /></Sicher>; }
