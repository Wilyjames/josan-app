// ============================================================
//  NACHWEIS-TAB — le Vorlage-Nachweis rempli à l'écran (Bloc 2.4).
//  Le Lohn-Manager choisit le Mitarbeiter et le mois ; l'app remplit le
//  template avec SES valeurs (moteur : ../nachweis.js) et l'imprime.
//  Le solde AZK du mois précédent se saisit UNE fois (la chaîne s'établit
//  à partir du premier mois tenu ici) et reste mémorisé.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { monthKey, monthLabel, isoDay } from "../../../lib/dates.js";
import { sGet, sSet } from "../../../lib/storage.js";
import { maByName } from "../../../lib/lohn.js";
import { FUNKTIONS_KATALOG, ZEIT_KATEGORIEN } from "../../../lib/funktionen.js";
import { queryClient } from "../../../data/queryClient.js";
import { logEreignis, verlaufAkteur } from "../../../lib/verlauf.js";
// n°71 : les jours Büro VALIDÉS remontent dans le Nachweis.
import { bueroRepository } from "../buero.js";
import { nachweisMonat, kategorienAusDaten, azkVormonatAuto, azkJournalFuer } from "../nachweis.js";

const NACHWEIS_KEY = "state:nachweis"; // { `${maId}|${monat}`: { azkVormonat, autor?, datum?, grund? } }
const fh = (h) => (h ? (Math.round(h * 100) / 100).toLocaleString("de-DE") : "—");
// Saldo-Anzeige (Bloc 12) : la valeur 0 s'écrit « 0 », pas « — » — un compte
// à zéro est une information, pas une absence.
const fs = (h) => (Math.round((+h || 0) * 100) / 100).toLocaleString("de-DE");

export default function NachweisTab({ einsaetze, sd, toast, suche }) {
  const [name, setName] = useState("");
  const [monat, setMonat] = useState(monthKey(new Date()));
  const ma = maByName(sd, name) || null;

  const q = useQuery({
    queryKey: ["nachweis", "quellen"],
    queryFn: async () => ({
      antraege: await sGet("state:antraege", []),
      verwaltung: await sGet("state:verwaltung", {}),
      merk: await sGet(NACHWEIS_KEY, {}),
      buero: await bueroRepository.liste(),   // n°71 : jour après jour
    }),
  });
  const quellen = useMemo(() => q.data || { antraege: [], verwaltung: {}, merk: {}, buero: [] }, [q.data]);
  const merkKey = ma ? `${ma.id}|${monat}` : null;
  // Wortlaut 47.5 : la chaîne est AUTOMATIQUE — le NEU du mois précédent
  // nourrit le Vormonat de celui-ci. Une saisie manuelle mémorisée garde
  // la priorité et arrête la remontée.
  const handWert = merkKey != null && quellen.merk[merkKey] != null
    ? +quellen.merk[merkKey].azkVormonat || 0 : null;
  const autoWert = useMemo(() => {
    if (!ma || handWert != null) return null;
    const kategorienVon = (m) => kategorienAusDaten({ monat: m, ma,
      antraege: quellen.antraege || [],
      schulungen: (quellen.verwaltung && quellen.verwaltung.schulungen) || [],
      buero: quellen.buero || [] });
    return azkVormonatAuto({ monat, name: ma.name, sd, einsaetze,
      kategorienVon, merk: quellen.merk || {}, maId: ma.id });
  }, [ma, monat, sd, einsaetze, quellen, handWert]);
  const azkVormonat = handWert != null ? handWert : (autoWert || 0);

  const setVormonat = async (v) => {
    if (!merkKey) return;
    const merk = await sGet(NACHWEIS_KEY, {});
    // Bloc 12 : une correction manuelle est un MOUVEMENT du journal AZK —
    // elle porte son auteur, sa date et son motif, et se trace au Verlauf.
    const davor = merk[merkKey] && merk[merkKey].azkVormonat != null
      ? +merk[merkKey].azkVormonat : (autoWert != null ? autoWert : null);
    const wert = v === "" ? 0 : +v;
    const wer = (verlaufAkteur() && verlaufAkteur().name) || "Lohnbüro";
    await sSet(NACHWEIS_KEY, { ...merk, [merkKey]: {
      azkVormonat: wert, autor: wer, datum: isoDay(new Date()),
      grund: "AZK Vormonat von Hand gesetzt" } });
    logEreignis({ domaene: "lohn", aktion: "azk_korrektur",
      vorher: davor == null ? "automatisch" : String(davor),
      nachher: String(wert), ref: { maId: ma.id, monat },
      grund: `AZK Vormonat ${ma.name} · ${monat} von Hand gesetzt`,
    }).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ["nachweis"] });
  };

  const n = useMemo(() => {
    if (!ma) return null;
    const kategorien = kategorienAusDaten({
      monat, ma, antraege: quellen.antraege || [],
      schulungen: (quellen.verwaltung && quellen.verwaltung.schulungen) || [],
      buero: quellen.buero || [],
    });
    return nachweisMonat({ monat, name: ma.name, sd, einsaetze, kategorien, azkVormonat });
  }, [ma, monat, sd, einsaetze, quellen, azkVormonat]);

  // Bloc 12 : le journal AZK — chaque mouvement (Datum, Aufbau/Abbau/Korrektur,
  // Stunden, Grund, Schicht, Autor, Saldo davor → danach), jusqu'au mois choisi.
  const journal = useMemo(() => {
    if (!ma) return [];
    const kategorienVon = (m) => kategorienAusDaten({ monat: m, ma,
      antraege: quellen.antraege || [],
      schulungen: (quellen.verwaltung && quellen.verwaltung.schulungen) || [],
      buero: quellen.buero || [] });
    return azkJournalFuer({ name: ma.name, sd, einsaetze, kategorienVon,
      merk: quellen.merk || {}, maId: ma.id, bisMonat: monat });
  }, [ma, monat, sd, einsaetze, quellen]);

  const monate = useMemo(() => {
    const s = new Set([monat]);
    for (const e of einsaetze) if (e.date) s.add(monthKey(e.date));
    return [...s].sort().reverse();
  }, [einsaetze, monat]);

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">📄</span>
          <span className="sec-t">{tt("STUNDENZETTEL – ZUSAMMENSTELLUNG")}</span>
          <span className="grow" />
          {n && <button className="btn-ghost sm no-print" title={tt("Bloc 15b: das PDF auf DER Vorlage — der neue Template ersetzt den alten vollständig")}
            onClick={async () => {
              try { const { nachweisPdfErzeugen } = await import("../nachweisPdf.js");
                await nachweisPdfErzeugen(n); toast && toast(tt("PDF erzeugt ✓")); }
              catch (e) { toast && toast(tt(e.message || "PDF fehlgeschlagen"), "err"); }
            }}>⬇ {tt("PDF (Vorlage)")}</button>}
          {n && <button className="btn-ghost sm no-print" onClick={() => window.print()}>🖨 {tt("Drucken")}</button>}
        </div>
        <div className="sec-b">
          <div className="hint no-print">{tt("Das offizielle Vorlage-Nachweis, von der App gefüllt — je Mitarbeiter, je Monat, mit SEINEN Werten. Storniert, gelöscht oder nicht bestätigt: erscheint hier nie.")}</div>
          <div className="kf-lt-akt no-print" style={{ marginTop: 8, flexWrap: "wrap", gap: 6 }}>
            <select className="inp" style={{ maxWidth: 240 }} value={name} onChange={(e) => setName(e.target.value)}>
              <option value="">{tt("— Mitarbeiter wählen —")}</option>
              {/* Bloc 11 : la recherche globale filtre aussi le Nachweis/AZK. */}
              {(sd.mitarbeiter || [])
                .filter((m) => !suche || String(m.name || "").toLowerCase().includes(String(suche).toLowerCase()))
                .map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
            </select>
            <select className="inp" value={monat} onChange={(e) => setMonat(e.target.value)}>
              {monate.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
            </select>
            <label className="fns" title={tt("Kette automatisch: das NEU des Vormonats fließt hierher; eine Hand-Eingabe hat Vorrang")}>
              {tt("AZK Vormonat (h)")}{" "}
              <input className="inp" style={{ width: 90 }} type="number" step="0.5" value={azkVormonat}
                onChange={(e) => setVormonat(e.target.value)} disabled={!ma} />
              {handWert == null && ma && <span className="wchip blue" style={{ marginLeft: 4 }}>{tt("automatisch")}</span>}</label>
          </div>

          {!ma && <div className="hint" style={{ marginTop: 10 }}>{tt("Bitte einen Mitarbeiter wählen.")}</div>}

          {n && <>
            {/* ---------- En-tête du template ---------- */}
            <div className="ln-panel" style={{ marginTop: 10 }}>
              <div className="ln-panel-t">{n.kopf.firma} · {tt(n.kopf.titel)}</div>
              <div className="fns" style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 4 }}>
                <span><b>{tt("Mitarbeiter")}:</b> {n.kopf.mitarbeiter}</span>
                <span><b>{tt("Monat")}:</b> {monthLabel(monat)}</span>
                {/* Bloc 14 : Monat ET Jahr — deux champs du modèle, comme imprimé. */}
                <span><b>{tt("Jahr")}:</b> {n.kopf.jahr}</span>
                <span><b>{tt("Stand – Arbeitsvertrag")}:</b> {n.kopf.standArbeitsvertrag}</span>
                <span><b>{tt("Grundlohn")}:</b> {fh(n.kopf.grundlohnStunden)} {tt("Std.")}</span>
                <span><b>{tt("Zus. Lohnk.")}:</b> {fh(n.kopf.zusLohnkStunden)} {tt("Std.")}</span>
                <span><b>{tt("Ges. Lohn Stunden")}:</b> {fh(n.kopf.gesLohnStunden)} {tt("Std.")}</span>
              </div>
            </div>

            {/* ---------- Le damier des compteurs (Bloc 14 : la structure du
                 modèle — chaque Funktionscode et chaque Kategorie, ses heures
                 du mois) ---------- */}
            <div className="table-scroll" style={{ marginTop: 10 }}>
              <table className="tbl"><thead><tr>
                {FUNKTIONS_KATALOG.map((f) => <th key={f.code} className="r" title={f.name}>{f.code}<small> {f.kuerzel}</small></th>)}
                {ZEIT_KATEGORIEN.filter((z) => z.id !== "azk_auf" && z.id !== "azk_ab")
                  .map((z) => <th key={z.id} className="r" title={z.name}>{z.kuerzel}</th>)}
              </tr></thead><tbody><tr>
                {FUNKTIONS_KATALOG.map((f) => <td key={f.code} className="r">{fh(n.zaehler.funktionen[f.code])}</td>)}
                {ZEIT_KATEGORIEN.filter((z) => z.id !== "azk_auf" && z.id !== "azk_ab")
                  .map((z) => <td key={z.id} className="r">{fh(n.zaehler.kategorien[z.id])}</td>)}
              </tr></tbody></table>
            </div>

            {/* ---------- Tableau journalier ---------- */}
            <div className="table-scroll" style={{ marginTop: 10 }}>
              <table className="tbl"><thead><tr>
                <th>{tt("Tag")}</th><th>{tt("Datum")}</th><th>{tt("als")}</th>
                <th>{tt("von")}</th><th>{tt("bis")}</th><th className="r">{tt("Pause")}</th>
                <th className="r">{tt("Std.")}</th><th className="r">{tt("ÜZ")}</th><th className="r">{tt("NZ")}</th>
                <th className="r">{tt("SZ")}</th><th className="r">{tt("FZ")}</th><th>{tt("Baustelle")}</th><th className="r">{tt("VMA")}</th>
              </tr></thead><tbody>
                {n.zeilen.map((z, i) => (
                  <tr key={i}>
                    <td>{z.tagKurz}</td><td>{z.datum.slice(8)}.{z.datum.slice(5, 7)}.</td>
                    <td className="b">{z.als}{z.ausfall && <span className="wchip red" style={{ marginLeft: 4 }}>{tt("Ausfall")}</span>}</td>
                    <td>{z.von || "—"}</td><td>{z.bis || "—"}</td><td className="r">{fh(z.pause)}</td>
                    <td className="r b">{fh(z.std)}</td>
                    <td className="r">{fh(z.uez)}</td><td className="r">{fh(z.nz)}</td>
                    <td className="r">{fh(z.sz)}</td><td className="r">{fh(z.fz)}</td>
                    <td>{z.baustelle}</td><td className="r">{z.vma ? euro(z.vma) : "—"}</td>
                  </tr>))}
                {!n.zeilen.length && <tr><td colSpan={13} className="fns">{tt("Kein Eintrag in diesem Monat.")}</td></tr>}
              </tbody></table>
            </div>

            {/* ---------- Panneau Lohnkosten + AZK ---------- */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 12 }}>
              <div className="ln-panel" style={{ flex: "1 1 340px" }}>
                <div className="ln-panel-t">{tt("Lohnkosten")}</div>
                <div className="table-scroll">
                <table className="tbl"><thead><tr>
                  <th>{tt("Funktion")}</th><th className="r">{tt("Total (h)")}</th>
                  <th className="r">{tt("Menge (€)")}</th><th className="r">{tt("Summe")}</th>
                </tr></thead><tbody>
                  <tr><td className="b">{tt("Grundlohn")}</td><td className="r">{fh(n.lohnkosten.grundlohn.stunden)}</td>
                    <td className="r">{euro(n.lohnkosten.grundlohn.satz)}</td><td className="r b">{euro(n.lohnkosten.grundlohn.summe)}</td></tr>
                  {FUNKTIONS_KATALOG.filter((f) => n.lohnkosten.funktionen[f.code]).map((f) => {
                    const x = n.lohnkosten.funktionen[f.code];
                    return (<tr key={f.code}><td>{f.code} – {f.kuerzel}</td>
                      <td className="r">{fh(x.stunden)}</td><td className="r">{x.zusatz ? euro(x.zusatz) : "—"}</td>
                      <td className="r">{x.summe ? euro(x.summe) : "—"}</td></tr>);
                  })}
                  {ZEIT_KATEGORIEN.filter((z) => n.lohnkosten.kategorien[z.id]).map((z) => {
                    const x = n.lohnkosten.kategorien[z.id];
                    return (<tr key={z.id}><td>{z.kuerzel}</td>
                      <td className="r">{fh(x.stunden)}</td><td className="r">{x.bezahlt ? euro(x.satz) : "—"}</td>
                      <td className="r">{x.bezahlt ? euro(x.summe) : "—"}</td></tr>);
                  })}
                  {["uez", "nz", "sz", "fz"].map((k) => {
                    const x = n.lohnkosten.zuschlaege[k];
                    return (<tr key={k}><td>{k.toUpperCase()} – {x.prozent} %</td>
                      <td className="r">{fh(x.stunden)}</td><td className="r">—</td>
                      <td className="r">{x.summe ? euro(x.summe) : "—"}</td></tr>);
                  })}
                  <tr><td className="b">{tt("Lohnkosten-Std. + Zulagen")}</td><td /><td />
                    <td className="r b">{euro(n.lohnkosten.stdUndZulagen)}</td></tr>
                  <tr><td>{tt("Lohnkosten-VMA")}</td><td /><td />
                    <td className="r">{euro(n.lohnkosten.vma)}</td></tr>
                  <tr><td className="b">{tt("Lohnkosten-Gesamt")}</td><td /><td />
                    <td className="r b">{euro(n.lohnkosten.gesamt)}</td></tr>
                </tbody></table>
                </div>
              </div>
              <div className="ln-panel" style={{ flex: "0 1 260px" }}>
                <div className="ln-panel-t">{tt("AZK")}</div>
                <div className="table-scroll">
                <table className="tbl"><tbody>
                  {/* Bloc 12 : Soll, Ist et Überschreitung stehen ausdrücklich da. */}
                  <tr><td>{tt("Sollstunden (Vertrag)")}</td><td className="r">{fs(n.azk.soll)}</td></tr>
                  <tr><td>{tt("Iststunden")}</td><td className="r">{fs(n.azk.ist)}</td></tr>
                  <tr><td>{tt("Überschreitung")}</td><td className="r">{fs(Math.max(0, n.azk.ist - n.azk.soll))}</td></tr>
                  <tr><td>{tt("AZK Vormonat")}</td><td className="r">{fh(n.azk.vormonat)}</td></tr>
                  <tr><td>{tt("AZK Aufbau (−)")}</td><td className="r">{fh(n.azk.aufbau)}</td></tr>
                  <tr><td>{tt("AZK Abbau (+)")}</td><td className="r">{fh(n.azk.abbau)}</td></tr>
                  <tr><td className="b">{tt("AZK NEU")}</td><td className={"r b" + (n.azk.unterdeckung ? " red" : "")}>{fh(n.azk.neu)}</td></tr>
                </tbody></table>
                </div>
                {n.azk.ohneVertrag &&
                  <div className="hint">{tt("Kein Vertrag hinterlegt — das AZK rechnet erst, wenn die Vertragsart (Konditionen/Stundenlöhne) gesetzt ist.")}</div>}
                {n.azk.unterdeckung &&
                  <div className="hint" style={{ color: "#C0392B" }}>{tt("Unterdeckung: das Konto ist im Minus.")}</div>}
              </div>
            </div>

            {/* ---------- Journal AZK (Bloc 12) : chaque mouvement, avec date,
                 Aufbau/Abbau, heures, motif, Schicht éventuelle, auteur,
                 solde avant et solde après. ---------- */}
            <div className="ln-panel" style={{ marginTop: 12 }}>
              <div className="ln-panel-t">{tt("AZK-Journal — jede Bewegung")}</div>
              {journal.length === 0
                ? <div className="hint">{tt("Noch keine AZK-Bewegung: kein Monat lag über oder unter dem Vertragsvolumen.")}</div>
                : <div className="table-scroll"><table className="tbl"><thead><tr>
                    <th>{tt("Datum")}</th><th>{tt("Bewegung")}</th><th className="r">{tt("Std.")}</th>
                    <th>{tt("Grund")}</th><th>{tt("Schicht")}</th><th>{tt("Autor")}</th>
                    <th className="r">{tt("Saldo davor")}</th><th className="r">{tt("Saldo danach")}</th>
                  </tr></thead><tbody>
                    {journal.map((b, i) => (
                      <tr key={i}>
                        <td>{b.datum}</td>
                        <td className="b">{b.art === "aufbau" ? tt("AZK Aufbau") : b.art === "abbau" ? tt("AZK Abbau") : tt("Korrektur (Hand)")}</td>
                        <td className="r b">{b.richtung}{fs(b.stunden)}</td>
                        <td className="fns">{b.grund}</td>
                        <td>{b.schicht || "—"}</td><td>{b.autor}</td>
                        <td className="r">{fs(b.davor)}</td><td className="r b">{fs(b.danach)}</td>
                      </tr>))}
                  </tbody></table></div>}
            </div>
            {!(n.kontrollen.zeilenGleichZaehler && n.kontrollen.azkKette) &&
              <div className="hint" style={{ marginTop: 8, color: "#C0392B" }}>
                {tt("Selbstkontrolle fehlgeschlagen — bitte melden (Zeilen/Zähler oder AZK-Kette).")}</div>}
          </>}
          {q.isError && toast ? null : null}
        </div>
      </section>
    </div>
  );
}
