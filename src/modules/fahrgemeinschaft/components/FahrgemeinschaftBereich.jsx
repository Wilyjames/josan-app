// ============================================================
//  FAHRGEMEINSCHAFT-BEREICH — le cockpit du Konzept 07.08 (§19) :
//    ① Vorschläge      — l'analyse (§6) : Unterkunft > domicile, direction
//                        par le détour, économies km/L/€, score expliqué ;
//                        Bestätigen / Ablehnen (motif Pflicht), FG traitées
//    ② Fahrten         — les trajets du jour, saisis à la main (Bloc 25)
//    ③ Nicht optimiert — doublons, voitures vides, conflit Kraftstoff (§16)
//    ④ Probleme        — les cas à décision humaine (§19.3)
//    ⑤ Statistik       — estimé vs CONFIRMÉ (§19.4) + Regeln (§23)
//  Géré à deux mains (Einsatzplanung + Fuhrpark) ; le Mitarbeiter voit SA
//  Fahrgemeinschaft dans son app (§12), jamais les adresses privées.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { fahrgemeinschaftRepository, FAHRG_QK, fgVorschlagRepository,
  fahrgemeinschaftenRepository, fgRegelnRepository, fgProblemRepository } from "../repository.js";
import { freiePlaetze, zusammenlegungsVorschlaege, leerfahrten, doppelFahrer,
  planVorschlaege, fahrzeugEinsatzFehler, sitzplaetze, kraftstoffKonflikte,
  FG_REGELN_STANDARD, fahrtenOhneSchicht } from "../logic.js";
// Géré à DEUX MAINS avec le Fuhrpark (cahier §9) : les véhicules viennent de lui.
import { useFuhrpark, fahrzeugNutzungssperre } from "../../fuhrpark/index.js";
import { unterkunftRepository, UNTERKUNFT_QK } from "../../unterkunft/repository.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay, heuteIso as heute } from "../../../lib/dates.js";
import { sGet } from "../../../lib/storage.js";
import FgVorschlaege from "./FgVorschlaege.jsx";
import FgNichtOptimiert from "./FgNichtOptimiert.jsx";
import FgProbleme from "./FgProbleme.jsx";
import FgStatistik from "./FgStatistik.jsx";
// n°124 : la boîte de la maison remplace la fenêtre système —
// invisible en WebView native, et validée d'un geste distrait.
import { frage } from "../../../lib/frage.js";


export default function FahrgemeinschaftBereich({ mitarbeiter = [], baustellen = [], weeks = [], baustellenAdr = {}, toast, akteur = "Einsatzplanung", drole = "einsatzleiter" }) {
  const fpk = useFuhrpark();
  // Stabilisé : sans cela le `|| []` fabrique un tableau neuf à chaque rendu et
  // relance les useMemo qui en dépendent.
  const fahrzeuge = useMemo(() => fpk.fahrzeuge || [], [fpk.fahrzeuge]);
  const [seg, setSeg] = useState("vorschlaege");
  const [datum, setDatum] = useState(heute());
  const [form, setForm] = useState({ baustelle: "", abfahrtOrt: "", abfahrtZeit: "", zielOrt: "", fahrerId: "", fahrzeugId: "", plaetze: "", mehrfahrzeugGrund: "" });
  const [zustieg, setZustieg] = useState(null); // { fahrtId, maId }

  // Les cinq clés du module + l'Unterkunft (point de départ §5C) + le
  // Kraftstoff (§16) — invalidées par le préfixe "fahrgemeinschaft".
  const q = useQuery({ queryKey: FAHRG_QK, queryFn: () => fahrgemeinschaftRepository.liste() });
  const qV = useQuery({ queryKey: ["fahrgemeinschaft", "vorschlaege"], queryFn: () => fgVorschlagRepository.liste() });
  const qF = useQuery({ queryKey: ["fahrgemeinschaft", "bestaetigt"], queryFn: () => fahrgemeinschaftenRepository.liste() });
  const qR = useQuery({ queryKey: ["fahrgemeinschaft", "regeln"], queryFn: () => fgRegelnRepository.lesen() });
  const qP = useQuery({ queryKey: ["fahrgemeinschaft", "probleme"], queryFn: () => fgProblemRepository.liste() });
  const qU = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste() });
  const qKs = useQuery({ queryKey: ["fahrgemeinschaft", "fuelanfragen"],
    queryFn: async () => ((await sGet("state:fuelreq", {})) || {}).anfragen || [] });

  const alle = useMemo(() => q.data || [], [q.data]);
  const vorschlaege = useMemo(() => qV.data || [], [qV.data]);
  const fahrgemeinschaften = useMemo(() => qF.data || [], [qF.data]);
  const regeln = qR.data || FG_REGELN_STANDARD;
  const probleme = useMemo(() => qP.data || [], [qP.data]);
  const unterkuenfte = useMemo(() => qU.data || [], [qU.data]);

  const fahrten = useMemo(() => alle.filter((f) => f.datum === datum), [alle, datum]);

  // §6 — qui est planifié CE jour (toutes Baustellen), Schicht par Schicht.
  const tagEintraege = useMemo(() => {
    const out = [];
    for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
      const d = dayDate(w.monday, e.tag);
      if (!d || isoDay(d) !== datum || !String(e.name || "").trim()) continue;
      out.push({ name: e.name, baustelle: e.baustelle, von: e.von || "", bis: e.bis || "", status: e.status || "" });
    }
    return out;
  }, [weeks, datum]);

  // S-077 : les Fahrten du jour dont plus personne ne va sur le chantier.
  const ohneSchicht = useMemo(() => fahrtenOhneSchicht({ fahrten, eintraege: tagEintraege }),
    [fahrten, tagEintraege]);

  // §4 — « déjà en route » : les Fahrten manuelles ET les FG confirmées.
  const unterwegsFahrten = useMemo(() => [
    ...alle,
    ...fahrgemeinschaften.filter((f) => f.status === "Bestätigt").map((f) => ({
      datum: f.datum, baustelle: f.baustelle,
      fahrerId: f.fahrer && f.fahrer.maId, fahrerName: f.fahrer && f.fahrer.name,
      mitfahrer: f.mitfahrer || [],
    })),
  ], [alle, fahrgemeinschaften]);

  // §16 — les Anfragen carburant du jour, datées via leur Schicht.
  const konflikte = useMemo(() => {
    const anfragen = (qKs.data || [])
      .filter((a) => !["abgelehnt", "storniert"].includes(String(a && a.status || "").toLowerCase()))
      .map((a) => {
      const si = a.schichtInfo || {};
      let tag = null;
      if (a.schichtId) {
        const [wTag, , tIdx] = String(a.schichtId).split("_");
        const w = (weeks || []).find((x) => x.tag === wTag);
        const d = w ? dayDate(w.monday, +tIdx) : null;
        tag = d ? isoDay(d) : null;
      }
      return { maId: a.maId, name: a.name, datum: tag, baustelle: si.baustelle || "" };
    }).filter((a) => a.datum && a.baustelle);
    return kraftstoffKonflikte(fahrgemeinschaften, anfragen);
  }, [qKs.data, weeks, fahrgemeinschaften]);

  const zusammen = useMemo(() => zusammenlegungsVorschlaege(alle, datum), [alle, datum]);
  const leer = useMemo(() => leerfahrten(alle, datum), [alle, datum]);
  const doppel = useMemo(() => doppelFahrer(alle, datum), [alle, datum]);
  const erkannt = useMemo(() => planVorschlaege({ weeks, datumIso: datum, mitarbeiter,
    fuehrerscheine: fpk.fuehrerscheine || {}, zuordnungen: fpk.zuordnungen || [],
    baustellenAdr, fahrten: alle, unterkuenfte,
    zeitfenster: +regeln.zeitToleranzMin || 60 }),
    [weeks, datum, mitarbeiter, fpk.fuehrerscheine, fpk.zuordnungen, baustellenAdr, alle,
      unterkuenfte, regeln.zeitToleranzMin]);

  const fahrtAusVorschlag = async (v) => {
    try {
      const fahrer = v.fahrerKandidaten[0];
      if (!fahrer) { toast && toast(tt("Kein Fahrer mit Auto — Fahrzeug unten von Hand wählen."), "warn"); return; }
      const neu = await fahrgemeinschaftRepository.anlegen({ datum: v.datum,
        baustelle: v.baustellen[0], abfahrtZeit: v.uhrzeit,
        fahrerId: fahrer.maId, fahrerName: fahrer.name,
        fahrzeugId: fahrer.fahrzeugId, privatAuto: fahrer.art === "privat",
        plaetze: fahrer.art === "privat" ? sitzplaetze({ typ: "auto" })
          : sitzplaetze(fahrzeuge.find((z) => z.id === fahrer.fahrzeugId) || { typ: "auto" }),
        fahrzeuge, fuehrerscheine: fpk.fuehrerscheine || {} }, akteur);
      const passagiere = v.mitglieder.filter((p) => p.maId !== fahrer.maId);
      const passen = passagiere.slice(0, Math.max(0, +neu.plaetze || 0));
      const draussen = passagiere.slice(passen.length);
      for (const p of passen)
        await fahrgemeinschaftRepository.einsteigen(neu.id, { maId: p.maId, name: p.name }, akteur);
      toast && toast(tt("Fahrgemeinschaft angelegt ✓") + ` — ${1 + passen.length} 👥`
        + (draussen.length ? ` · ${draussen.length} ${tt("ohne Platz — zweites Auto nötig")}` : ""),
      draussen.length ? "warn" : undefined);
    } catch (e) { toast && toast(e.message, "err"); }
  };

  const maName = (id) => ((mitarbeiter.find((m) => m.id === id) || {}).name) || id || "";

  const anlegen = async () => {
    try {
      // n°151 — LE DÉCLENCHEUR MANQUANT. La règle 7 du module dit « sans
      // Führerschein VALIDE, personne ne conduit », `fuehrerscheinStatus`
      // rend `fahrbereit: false` pour un permis absent ou périmé, et
      // `fgAktualitaet` (§14) le vérifie. Trois écrans la lisaient — les
      // Vorschläge, l'analyse, le contrôle d'actualité — et la création À LA
      // MAIN, jamais. Mesuré au TEST 52 : `T4-MA-STORNO`, marqué
      // « FÜHRERSCHEIN FEHLT » dans le Fuhrpark, accepté comme Fahrer sans
      // un mot. C'est ici que le Fuhrpark et l'Einsatzplanung devaient se
      // parler, et ils se taisaient.
      //
      // On REFUSE, on ne se contente pas de nommer : contrairement au
      // logement d'un autre chantier (n°149), conduire sans permis n'a aucun
      // cas légitime. Un permis qui expire bientôt reste `fahrbereit: true`
      // — il n'est donc pas bloqué, seulement les absents et les périmés.
      const neuF = await fahrgemeinschaftRepository.anlegen({ ...form, datum,
        fahrerName: maName(form.fahrerId) || form.fahrerId, fahrzeuge,
        fuehrerscheine: fpk.fuehrerscheine || {} }, akteur);
      // n°151, seconde face — DOCTRINE CORRIGÉE le 03.09.2026 (R14, batterie
      // A15/clause 170). Ce commentaire disait : « un permis ABSENT du dossier
      // ne peut pas l'être [refusé] — on ne sait rien, et bloquer sur une
      // lacune de saisie fermerait la fonction entière. » Le Wortlaut 170
      // (réponse de Wilfrid à Q16 du 26.08, appliquée par le n°347) a tranché
      // l'inverse : « personne ne conduit pour l'entreprise sans permis au
      // dossier », et « La Fahrgemeinschaft, seule exception mesurée,
      // s'ALIGNE ». `fuehrerscheinPruefen` REFUSE donc l'absent comme le
      // périmé, en nommant l'endroit où compléter — mesuré par
      // `agenten-axe-r14-a1-a4-a10-a12-a14-a15.test.js` (« CLAUSE 170 ·
      // JOUEE »). Ce qui reste ici n'est plus le rattrapage d'une lacune
      // tolérée, mais le cas résiduel du dossier INCOMPLET : une entrée de
      // permis existe et laisse conduire, sans porter de NUMÉRO. On le dit au
      // moment du geste, et on renvoie là où la donnée se saisit.
      if (neuF && neuF.fahrerId && !((fpk.fuehrerscheine || {})[neuF.fahrerId] || {}).nummer)
        toast && toast(`${tt("Achtung: für diesen Fahrer ist kein Führerschein hinterlegt")} — ${tt("im Fuhrpark unter Führerscheine nachtragen")}`, "warn");
      setForm({ baustelle: "", abfahrtOrt: "", abfahrtZeit: "", zielOrt: "", fahrerId: "", fahrzeugId: "", plaetze: "", mehrfahrzeugGrund: "" });
      toast && toast(tt("Fahrt angelegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  const offeneProbleme = probleme.filter((p) => p.status === "offen").length;

  return (
    <div className="kf-lt">
      <div className="seg2 wide no-print" style={{ marginBottom: 12 }}>
        <button className={seg === "vorschlaege" ? "on" : ""} onClick={() => setSeg("vorschlaege")}>🎯 {tt("Vorschläge")}</button>
        <button className={seg === "fahrten" ? "on" : ""} onClick={() => setSeg("fahrten")}>🚗 {tt("Fahrten")}</button>
        <button className={seg === "nichtoptimiert" ? "on" : ""} onClick={() => setSeg("nichtoptimiert")}>🧐 {tt("Nicht optimiert")}</button>
        <button className={seg === "probleme" ? "on" : ""} onClick={() => setSeg("probleme")}>
          ⚠ {tt("Probleme")}{offeneProbleme ? ` (${offeneProbleme})` : ""}</button>
        <button className={seg === "statistik" ? "on" : ""} onClick={() => setSeg("statistik")}>📊 {tt("Statistik")}</button>
        <span className="grow" />
        <input className="inp no-print" type="date" value={datum} onChange={(e) => setDatum(e.target.value)} />
      </div>

      {seg === "vorschlaege" &&
        <FgVorschlaege datum={datum} weeks={weeks} mitarbeiter={mitarbeiter}
          unterkuenfte={unterkuenfte} fuehrerscheine={fpk.fuehrerscheine || {}}
          zuordnungen={fpk.zuordnungen || []} fahrzeuge={fahrzeuge}
          fahrten={unterwegsFahrten} vorschlaege={vorschlaege}
          fahrgemeinschaften={fahrgemeinschaften} regeln={regeln}
          baustellenAdr={baustellenAdr} tagEintraege={tagEintraege}
          toast={toast} akteur={akteur} drole={drole} />}

      {seg === "nichtoptimiert" &&
        <FgNichtOptimiert zusammen={zusammen} leer={leer} doppel={doppel}
          erkannt={erkannt} konflikte={konflikte} onFahrtAusVorschlag={fahrtAusVorschlag} />}

      {seg === "probleme" &&
        <FgProbleme probleme={probleme} fahrgemeinschaften={fahrgemeinschaften}
          toast={toast} akteur={akteur} drole={drole} />}

      {seg === "statistik" &&
        <FgStatistik fahrgemeinschaften={fahrgemeinschaften} vorschlaege={vorschlaege}
          regeln={regeln} toast={toast} akteur={akteur} />}

      {seg === "fahrten" && <>
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🚗</span>
          <span className="sec-t">{tt("FAHRGEMEINSCHAFTEN")} ({fahrten.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Fahrer, Mitfahrer, Fahrzeug, Plätze, Abfahrt, Ziel — geführt von Einsatzplanung UND Fuhrpark, gegen Doppelfahrten und leere Autos.")}</div>

          {fahrten.map((f) => (
            <div key={f.id} className="uk-karte">
              {/* S-077 : la Schicht n'a plus lieu — on le dit, on ne supprime
                  rien. Une Fahrt n'a pas de statut à basculer ; le fait, le
                  motif, et la décision revient à celui qui la lit. */}
              {ohneSchicht.get(f.id) &&
                <div className="warn-gross" style={{ marginBottom: 8 }} role="alert">
                  🚫 <b>{tt("Schicht findet nicht statt")}</b> —{" "}
                  {ohneSchicht.get(f.id).wirkung === "aufloesen"
                    ? tt("niemand aus dieser Fahrt ist noch für diese Baustelle eingeplant. Fahrt prüfen — automatisch entfernt wird nichts.")
                    : `${ohneSchicht.get(f.id).weg.map((p) => p.name).join(", ")} — `
                      + tt("nicht mehr eingeplant. Fahrt neu ordnen.")}
                </div>}
              <div className="uk-kopf"><b className="uk-name">🚗 {f.baustelle}</b>
                <span className="wchip slate">{f.abfahrtZeit || "—"} {f.abfahrtOrt ? `· ${f.abfahrtOrt}` : ""}</span>
                <span className={"wchip " + (freiePlaetze(f) ? "green" : "amber")}>
                  {freiePlaetze(f)} {tt("Platz/Plätze frei")}</span>
                {f.mehrfahrzeugGrund ? <span className="wchip amber"
                  title={tt("Weiteres Fahrzeug — begründet")}>🚗+ {f.mehrfahrzeugGrund}</span> : null}
              </div>
              {/* Bloc 25 + n°93 : les faits en puces — plus de ligne-serpent. */}
              <div className="uk-fakten">
                <span>👤 {tt("Fahrer")}: <b>{f.fahrerName || "—"}</b></span>
                {f.privatAuto || f.fahrzeugId === "privat"
                  ? <span>🚙 {tt("Privatauto")}</span>
                  : f.fahrzeugId ? <span>🚙 {((fahrzeuge.find((x) => x.id === f.fahrzeugId) || {}).kennzeichen) || f.fahrzeugId}</span> : null}
                <span>🧑‍🤝‍🧑 {(f.mitfahrer || []).map((m) => m.name || m.maId).join(", ") || tt("noch niemand")}</span>
                {f.zielOrt && f.zielOrt !== f.baustelle ? <span>🎯 {tt("Ziel")}: {f.zielOrt}</span> : null}
              </div>
              <div className="uk-akt no-print">
                {zustieg && zustieg.fahrtId === f.id
                  ? <>
                    <select className="inp" value={zustieg.maId} onChange={(e) => setZustieg({ ...zustieg, maId: e.target.value })}>
                      <option value="">{tt("— Mitarbeiter —")}</option>
                      {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                    <button className="btn-prim" style={{ width: "auto" }} onClick={async () => {
                      try {
                        await fahrgemeinschaftRepository.einsteigen(f.id, { maId: zustieg.maId, name: maName(zustieg.maId) }, akteur);
                        setZustieg(null); toast && toast(tt("Eingestiegen ✓"));
                      } catch (e) { toast && toast(e.message, "err"); }
                    }}>{tt("Einsteigen")}</button>
                    <button className="btn-ghost sm" onClick={() => setZustieg(null)}>{tt("Abbrechen")}</button>
                  </>
                  : <button className="btn-ghost sm" onClick={() => setZustieg({ fahrtId: f.id, maId: "" })}>+ {tt("Mitfahrer")}</button>}
                {(f.mitfahrer || []).map((m) => (
                  <button key={m.maId || m.name} className="btn-ghost sm" title={tt("aussteigen")}
                    onClick={async () => {
                      // 02.09.2026, agents : la descente refuse désormais un
                      // homme qui n'est pas à bord (vue périmée, double clic).
                      // Le refus se montre, comme celui de la montée juste
                      // au-dessus — il ne part pas en promesse non tenue.
                      try {
                        await fahrgemeinschaftRepository.aussteigen(f.id, m.maId || m.name, akteur);
                        toast && toast(tt("Ausgestiegen"));
                      } catch (e) { toast && toast(e.message, "err"); }
                    }}>
                    ↩ {m.name || m.maId}</button>))}
                <button className="btn-ghost sm" onClick={async () => {
                  const a = await frage({
                    titel: tt("Fahrt wirklich löschen?"),
                    text: `${f.datum || ""} · ${f.fahrer || f.id}`, gefahr: true,
                    details: `${(f.mitfahrer || []).length} ${tt("Mitfahrer")} · `
                      + tt("Die Löschung wird im Verlauf protokolliert."),
                    wort: tt("LÖSCHEN"), okLabel: tt("OK, löschen"),
                    eingabe: { label: tt("Grund (Pflicht)"), pflicht: true } });
                  if (!a || !a.ok) return;
                  try {
                    await fahrgemeinschaftRepository.loeschen(f.id, akteur, a.text);
                    toast && toast(tt("Fahrt gelöscht — Akt im Verlauf."));
                  } catch (err) { toast && toast(err.message, "err"); }
                }}>🗑</button>
              </div>
            </div>))}
          {!fahrten.length && <div className="hint" style={{ marginTop: 8 }}>{tt("Keine Fahrt an diesem Tag.")}</div>}

          {/* ---------- Neue Fahrt ---------- */}
          <div className="uk-karte no-print" style={{ marginTop: 14 }}>
            <div className="uk-kopf"><b className="uk-name">+ {tt("Neue Fahrt")} · {datum}</b></div>
            <div className="fgrid" style={{ marginTop: 8 }}>
              <label className="f2">{tt("Ziel (Baustelle)")}
                <input className="inp" list="fg-baustellen" value={form.baustelle}
                  onChange={(e) => setForm({ ...form, baustelle: e.target.value })} /></label>
              <datalist id="fg-baustellen">{baustellen.map((b) => <option key={b} value={b} />)}</datalist>
              <label>{tt("Fahrer")}
                <select className="inp" value={form.fahrerId} onChange={(e) => setForm({ ...form, fahrerId: e.target.value })}>
                  <option value="">{tt("— Fahrer —")}</option>
                  {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select></label>
              <label>{tt("Fahrzeug")}
                <select className="inp" value={form.fahrzeugId} onChange={(e) => setForm({ ...form, fahrzeugId: e.target.value })}>
                  <option value="">{tt("— Fahrzeug —")}</option>
                  {/* §12 : ne pas proposer une voiture qui ne peut pas rouler.
                      Elle reste VISIBLE — désactivée et motivée — pour que
                      l'on sache pourquoi elle n'est pas là. */}
                  {fahrzeuge.map((z) => {
                    const sperrgrund = fahrzeugEinsatzFehler(z, { sperre: fahrzeugNutzungssperre(z) });
                    return (
                      <option key={z.id} value={z.id} disabled={!!sperrgrund}>
                        {(z.kennzeichen || z.id) + (sperrgrund ? " — " + tt(sperrgrund) : "")}
                      </option>
                    );
                  })}
                </select></label>
              <label>{tt("Plätze")}
                <input className="inp" type="number" value={form.plaetze}
                  onChange={(e) => setForm({ ...form, plaetze: e.target.value })} /></label>
              <label>{tt("Abfahrt")}
                <input className="inp" value={form.abfahrtZeit}
                  onChange={(e) => setForm({ ...form, abfahrtZeit: e.target.value })} /></label>
              <label>{tt("Abfahrtsort")}
                <input className="inp" value={form.abfahrtOrt}
                  onChange={(e) => setForm({ ...form, abfahrtOrt: e.target.value })} /></label>
              {/* Bloc 25 : la DESTINATION est un champ propre (défaut Baustelle). */}
              <label>{tt("Ziel-Adresse (Standard: Baustelle)")}
                <input className="inp" value={form.zielOrt}
                  onChange={(e) => setForm({ ...form, zielOrt: e.target.value })} /></label>
              {/* Bloc 25 : un DEUXIÈME véhicule vers la même Baustelle exige un Grund. */}
              {alle.some((x) => x.datum === datum
                && String(x.baustelle || "").trim().toLowerCase() === String(form.baustelle || "").trim().toLowerCase()
                && String(form.baustelle || "").trim()) &&
                <label className="f2">{tt("Warum ein weiteres Fahrzeug? (Pflicht)")}
                  <input className="inp" value={form.mehrfahrzeugGrund}
                    onChange={(e) => setForm({ ...form, mehrfahrzeugGrund: e.target.value })} /></label>}
              <div className="fakt">
                <button className="btn-prim" style={{ width: "auto" }} onClick={anlegen}>{tt("Anlegen")}</button>
              </div>
            </div>
          </div>
        </div>
      </section>
      </>}
    </div>
  );
}
