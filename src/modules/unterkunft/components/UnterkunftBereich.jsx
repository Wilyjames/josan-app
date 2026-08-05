// ============================================================
//  UNTERKUNFT-BEREICH — cahier §9 (Bloc 3.1) + Wortlaut 45/45bis,
//  habillé n°93 (2e vague) : cartes, faits en puces, formulaires en
//  grille étiquetée (.fgrid), mobile & sombre.
//  · périodes d'occupation RÉGLABLES (von/bis modifiables après coup)
//  · noms LIBRES (un occupant n'est pas forcément un Mitarbeiter listé)
//  · suivi des PAIEMENTS mois par mois (attendu / payé / offen)
//  · le gaspillage ET les arriérés, chiffrés, en tête d'écran
//  Les loyers remontent au Statistiker (sammler) ; la colonne 🏠 vit
//  dans l'Einsatztabelle (PlanEdit).
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { monthKey } from "../../../lib/dates.js";
import { unterkunftRepository, UNTERKUNFT_QK } from "../repository.js";
import { belegungAm, auslastungAm, kostenJeKopf, verschwendung, doppelBelegungen, zahlungsStand, unterkunftImpakt } from "../logic.js";

const heute = () => new Date().toISOString().slice(0, 10);

export default function UnterkunftBereich({ mitarbeiter = [], baustellen = [], baustellenAdr = {}, toast, akteur = "Verwaltung" }) {
  // Wortlaut 47.6 : la distance se CALCULE (géocodage + route) — le champ
  // reste éditable, le calcul est une offre, pas une vérité imposée.
  const kmBerechnen = async (adresse, baustelle) => {
    const { distanceKm } = await import("../../../lib/geo.js");
    const ziel = baustellenAdr[baustelle] || baustelle;
    if (!adresse || !ziel) throw new Error("Adresse und Baustelle angeben");
    const km = await distanceKm(adresse, ziel);
    if (km == null) throw new Error("Adresse nicht gefunden — km bitte von Hand eintragen");
    return km;
  };
  const q = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste() });
  const unterkuenfte = useMemo(() => q.data || [], [q.data]);
  const [form, setForm] = useState({ name: "", adresse: "", baustelle: "", entfernungKm: "", plaetze: "", kostenMonat: "", vertragsBeginn: "", vertragsEnde: "", kontakt: "", eigentuemer: "", notiz: "" });
  const [beleg, setBeleg] = useState(null);     // { unterkunftId, wer, von, bis }
  const [zahlung, setZahlung] = useState(null); // { unterkunftId, monat, betrag }

  // n°113 : l'IMPAKT chiffré — le suivi d'optimisation des logements pris.
  const impakt = useMemo(() => unterkunftImpakt(unterkuenfte, heute()), [unterkuenfte]);
  const funde = useMemo(() => verschwendung(unterkuenfte, { datum: heute(), baustellenAktiv: baustellen }), [unterkuenfte, baustellen]);
  const doppel = useMemo(() => doppelBelegungen(unterkuenfte, heute()), [unterkuenfte]);
  const rueckstaende = useMemo(() => unterkuenfte
    .map((u) => ({ u, stand: zahlungsStand(u, monthKey(new Date())) }))
    .filter((x) => x.stand.summeOffen > 0), [unterkuenfte]);

  const anlegen = async () => {
    try {
      await unterkunftRepository.anlegen(form, akteur);
      setForm({ name: "", adresse: "", baustelle: "", entfernungKm: "", plaetze: "", kostenMonat: "", vertragsBeginn: "", vertragsEnde: "", kontakt: "", eigentuemer: "", notiz: "" });
      toast && toast(tt("Unterkunft angelegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const belegen = async () => {
    try {
      // Wortlaut 45 : le nom s'écrit LIBREMENT — s'il correspond à un
      // Mitarbeiter connu, on garde aussi son id (la 🏠 du plan matche par id OU nom).
      const ma = mitarbeiter.find((m) => m.name === beleg.wer);
      await unterkunftRepository.belegen(beleg.unterkunftId,
        { maId: (ma && ma.id) || null, name: beleg.wer, von: beleg.von, bis: beleg.bis || "" }, akteur);
      setBeleg(null);
      toast && toast(tt("Belegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const periodeSetzen = async (u, b, feld, wert) => {
    try {
      await unterkunftRepository.belegungAendern(u.id, b.id, { [feld]: wert }, akteur);
      toast && toast(tt("Periode angepasst ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const zahlungSpeichern = async () => {
    try {
      await unterkunftRepository.zahlungErfassen(zahlung.unterkunftId,
        { monat: zahlung.monat, betrag: zahlung.betrag }, akteur);
      setZahlung(null);
      toast && toast(tt("Zahlung erfasst ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  return (
    <div className="kf-lt stk">
      {/* n°113 : L'IMPAKT — l'optimisation chiffrée, en tête d'écran. */}
      {(unterkuenfte.length > 0) &&
        <div className="kpis" style={{ marginBottom: 14 }}>
          <div className="kpi"><div className="ka" style={{ background: "#3C6598" }} />
            <div className="kpi-row"><span className="lbl">{tt("Miete gesamt / Monat")}</span></div>
            <b style={{ fontSize: 20 }}>{euro(impakt.gesamtMiete)}</b></div>
          <div className="kpi"><div className="ka" style={{ background: impakt.leerKosten > 0 ? "#A2332F" : "#3E7A4C" }} />
            <div className="kpi-row"><span className="lbl">{tt("Leer-Kosten (niemand drin)")}</span></div>
            <b style={{ fontSize: 20, color: impakt.leerKosten > 0 ? "#A2332F" : undefined }}>{euro(impakt.leerKosten)}</b></div>
          <div className="kpi"><div className="ka" style={{ background: "#B0893C" }} />
            <div className="kpi-row"><span className="lbl">{tt("Ø je Kopf")} ({impakt.koepfe} 👥)</span></div>
            <b style={{ fontSize: 20 }}>{impakt.jeKopf == null ? "—" : euro(impakt.jeKopf)}</b></div>
          <div className="kpi"><div className="ka" style={{ background: (impakt.auslaufend.length + impakt.abgelaufen.length) ? "#B06A22" : "#3E7A4C" }} />
            <div className="kpi-row"><span className="lbl">{tt("Verträge laufen aus")}</span></div>
            <b style={{ fontSize: 20 }}>{impakt.auslaufend.length}{impakt.abgelaufen.length ? <span style={{ color: "#A2332F" }}> · {impakt.abgelaufen.length} {tt("abgelaufen")}</span> : null}</b></div>
        </div>}
      {/* ---------- GASPILLAGE + ARRIÉRÉS d'abord : c'est ça qui coûte ---------- */}
      {(funde.length > 0 || doppel.length > 0 || rueckstaende.length > 0) &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">⚠</span>
            <span className="sec-t">{tt("KOSTET FÜR NICHTS · OFFENE MIETEN")} ({funde.length + doppel.length + rueckstaende.length})</span></div>
          <div className="sec-b">
            {rueckstaende.map(({ u, stand }) => (
              <div key={"r" + u.id} className="drow">
                <span className="wchip red">{tt("Miete offen")}</span>
                <span className="grow">{u.name}: {euro(stand.summeOffen)} {tt("offen")} — {stand.zeilen.filter((z) => z.status !== "bezahlt").map((z) => z.monat).join(", ")}</span>
              </div>))}
            {funde.map((f, i) => (
              <div key={i} className="drow">
                <span className={"wchip " + (f.typ === "leer" || f.typ === "vertrag_abgelaufen" ? "red" : "amber")}>
                  {f.typ === "leer" ? tt("leer") : f.typ === "unterbelegt" ? tt("unterbelegt")
                    : f.typ === "unnoetig" ? tt("unnötig") : f.typ === "vertrag_endet" ? tt("Vertrag endet") : tt("Vertrag abgelaufen")}</span>
                <span className="grow">{f.text}</span>
              </div>))}
            {doppel.map((d, i) => (
              <div key={"d" + i} className="drow">
                <span className="wchip red">{tt("doppelt")}</span>
                <span className="grow">{d.ma}: {d.orte.join(" + ")} — {tt("zweimal Miete für denselben Kopf")}</span>
              </div>))}
          </div>
        </section>}

      {/* ---------- Les logements ---------- */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🏠</span>
          <span className="sec-t">{tt("UNTERKÜNFTE")} ({unterkuenfte.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Adresse, Baustelle, Entfernung, Plätze, Kosten, Vertragszeitraum — wer wann dort schläft (Perioden frei einstellbar, Namen frei schreibbar), und der Miet-Zahlungsstand Monat für Monat. Die 🏠-Spalte der Einsatztabelle zeigt und setzt die Belegung je Tag; die Mieten steigen automatisch zu den Kosten des Statistikers auf.")}</div>
          <datalist id="uk-manames">{mitarbeiter.map((m) => <option key={m.id} value={m.name} />)}</datalist>
          {unterkuenfte.map((u) => {
            const belegt = belegungAm(u, heute());
            const quote = auslastungAm(u, heute());
            const stand = zahlungsStand(u, monthKey(new Date()));
            return (
              <div key={u.id} className="uk-karte">
                <div className="uk-kopf">
                  <b className="uk-name">🏠 {u.name}</b>
                  {quote != null && <span className={"wchip " + (quote >= 0.5 ? "green" : "amber")}>
                    {belegt.length}/{u.plaetze} {tt("belegt")}</span>}
                  {u.kostenMonat > 0 && <span className="wchip blue">
                    {euro(u.kostenMonat)}/{tt("Monat")} · {euro(kostenJeKopf(u, heute()))} {tt("je Kopf")}</span>}
                  {stand.summeOffen > 0 && <span className="wchip red">
                    {euro(stand.summeOffen)} {tt("Miete offen")}</span>}
                </div>
                {/* Les faits — chacun sa puce, plus jamais une ligne-serpent. */}
                <div className="uk-fakten">
                  {u.adresse && <span>📍 {u.adresse}</span>}
                  {u.baustelle && <span>🏗 {u.baustelle}</span>}
                  {u.entfernungKm ? <span>🌍 {u.entfernungKm} km</span> : null}
                  {(u.vertragsBeginn || u.vertragsEnde) && <span>📄 {tt("Vertrag")} {u.vertragsBeginn || "…"} → {u.vertragsEnde || tt("offen")}</span>}
                  {u.plaetze > 0 ? <span>🛏 {Math.max(0, u.plaetze - belegt.length)} {tt("Plätze frei")}</span> : null}
                  {u.kontakt && <span>☎ {u.kontakt}</span>}
                  {u.eigentuemer && <span>👤 {u.eigentuemer}</span>}
                  {u.notiz && <span>📝 {u.notiz}</span>}
                </div>

                {/* ---- Occupations : périodes RÉGLABLES, noms libres ---- */}
                {(u.belegungen || []).length > 0 &&
                  <div className="table-scroll" style={{ marginTop: 8 }}>
                  <table className="tbl"><thead><tr>
                    <th>{tt("Wer")}</th><th>{tt("von")}</th><th>{tt("bis")}</th><th className="no-print" />
                  </tr></thead><tbody>
                    {u.belegungen.map((b) => (
                      <tr key={b.id}>
                        <td className="b">{b.name || b.maId}</td>
                        <td><input className="inp cell" type="date" defaultValue={b.von}
                          onBlur={(e) => e.target.value !== b.von && periodeSetzen(u, b, "von", e.target.value)} /></td>
                        <td><input className="inp cell" type="date" defaultValue={b.bis || ""}
                          title={b.bis ? "" : tt("offen — Ende setzen = Auszug")}
                          onBlur={(e) => (e.target.value || "") !== (b.bis || "") && periodeSetzen(u, b, "bis", e.target.value)} /></td>
                        <td className="no-print">{!b.bis &&
                          <button className="linkbtn" onClick={async () => {
                            await unterkunftRepository.freigeben(u.id, b.id, heute(), akteur);
                            toast && toast(tt("Freigegeben ✓"));
                          }}>↩ {tt("auszieht heute")}</button>}</td>
                      </tr>))}
                  </tbody></table></div>}

                {/* ---- Zahlungsstand : attendu / payé, mois par mois ---- */}
                {stand.zeilen.length > 0 &&
                  <div className="table-scroll" style={{ marginTop: 8 }}>
                    <table className="tbl"><thead><tr>
                      <th>{tt("Monat")}</th><th className="r">{tt("Soll")}</th><th className="r">{tt("Bezahlt")}</th><th>{tt("Stand")}</th>
                    </tr></thead><tbody>
                      {stand.zeilen.map((z) => (
                        <tr key={z.monat}>
                          <td className="tnum">{z.monat}</td><td className="r tnum">{euro(z.soll)}</td>
                          <td className="r tnum">{z.ist ? euro(z.ist) : "—"}</td>
                          <td><span className={"wchip " + (z.status === "bezahlt" ? "green" : z.status === "teilweise" ? "amber" : "red")}>
                            {tt(z.status)}</span></td>
                        </tr>))}
                    </tbody></table>
                  </div>}
                {(u.zahlungen || []).length > 0 &&
                  <div className="uk-zahlungen">
                    {u.zahlungen.map((z) => (
                      <span key={z.id} className="wchip slate">
                        {z.monat}: {euro(z.betrag)} ({z.bezahltAm})
                        <button className="edp-del no-print" style={{ marginLeft: 4 }} onClick={async () => {
                          await unterkunftRepository.zahlungLoeschen(u.id, z.id, akteur);
                          toast && toast(tt("Zahlung entfernt"));
                        }}>{tt("×")}</button></span>))}
                  </div>}

                {/* ---- Actions ---- */}
                <div className="uk-akt no-print">
                  <button className="btn-ghost sm" onClick={() => setBeleg({ unterkunftId: u.id, wer: "", von: heute(), bis: "" })}>
                    + {tt("einquartieren")}</button>
                  <button className="btn-ghost sm" onClick={() => setZahlung({ unterkunftId: u.id, monat: monthKey(new Date()), betrag: u.kostenMonat || "" })}>
                    💶 {tt("Zahlung erfassen")}</button>
                  <button className="btn-ghost sm" title={tt("Entfernung zur Baustelle automatisch berechnen")}
                    onClick={async () => {
                      try { const km = await kmBerechnen(u.adresse, u.baustelle);
                        await unterkunftRepository.aendern(u.id, { entfernungKm: km }, akteur);
                        toast && toast(tt("Entfernung berechnet:") + " " + km + " km"); }
                      catch (e) { toast && toast(e.message, "err"); }
                    }}>🌍 {tt("km berechnen")}</button>
                  <button className="btn-ghost sm" onClick={async () => {
                    const grund = prompt(tt("Grund der Löschung?"));
                    if (grund == null) return;
                    await unterkunftRepository.loeschen(u.id, akteur, grund);
                    toast && toast(tt("Gelöscht — Akt im Verlauf dokumentiert."));
                  }}>🗑 {tt("Löschen")}</button>
                </div>
                {beleg && beleg.unterkunftId === u.id &&
                  <div className="fgrid no-print" style={{ marginTop: 8 }}>
                    <label className="f2">{tt("Name (frei oder aus der Liste)")}
                      <input className="inp" list="uk-manames" value={beleg.wer}
                        onChange={(e) => setBeleg({ ...beleg, wer: e.target.value })} /></label>
                    <label>{tt("von")}
                      <input className="inp" type="date" value={beleg.von} onChange={(e) => setBeleg({ ...beleg, von: e.target.value })} /></label>
                    <label>{tt("bis")}
                      <input className="inp" type="date" value={beleg.bis} onChange={(e) => setBeleg({ ...beleg, bis: e.target.value })} /></label>
                    <div className="fakt">
                      <button className="btn-ghost sm" onClick={() => setBeleg(null)}>{tt("Abbrechen")}</button>
                      <button className="btn-prim" style={{ width: "auto" }} onClick={belegen}>{tt("Einquartieren")}</button>
                    </div>
                  </div>}
                {zahlung && zahlung.unterkunftId === u.id &&
                  <div className="fgrid no-print" style={{ marginTop: 8 }}>
                    <label>{tt("Monat")}
                      <input className="inp" type="month" value={zahlung.monat} onChange={(e) => setZahlung({ ...zahlung, monat: e.target.value })} /></label>
                    <label>{tt("Betrag €")}
                      <input className="inp" type="number" step="0.01" value={zahlung.betrag}
                        onChange={(e) => setZahlung({ ...zahlung, betrag: e.target.value })} /></label>
                    <div className="fakt">
                      <button className="btn-ghost sm" onClick={() => setZahlung(null)}>{tt("Abbrechen")}</button>
                      <button className="btn-prim" style={{ width: "auto" }} onClick={zahlungSpeichern}>{tt("Erfassen")}</button>
                    </div>
                  </div>}
              </div>);
          })}
          {!unterkuenfte.length && <div className="hint" style={{ marginTop: 8 }}>{tt("Noch keine Unterkunft angelegt.")}</div>}

          {/* ---------- Neue Unterkunft : la grille étiquetée ---------- */}
          <div className="uk-karte no-print" style={{ marginTop: 14 }}>
            <div className="uk-kopf"><b className="uk-name">+ {tt("Neue Unterkunft")}</b></div>
            <div className="fgrid" style={{ marginTop: 8 }}>
              <label>{tt("Name")}
                <input className="inp" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label className="f2">{tt("Adresse")}
                <input className="inp" value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} /></label>
              <label>{tt("Baustelle")}
                <input className="inp" list="uk-baustellen" value={form.baustelle} onChange={(e) => setForm({ ...form, baustelle: e.target.value })} /></label>
              <datalist id="uk-baustellen">{baustellen.map((b) => <option key={b} value={b} />)}</datalist>
              <label>{tt("km")}
                <input className="inp" type="number" value={form.entfernungKm} onChange={(e) => setForm({ ...form, entfernungKm: e.target.value })} /></label>
              <label>{tt("Plätze")}
                <input className="inp" type="number" value={form.plaetze} onChange={(e) => setForm({ ...form, plaetze: e.target.value })} /></label>
              <label>{tt("€/Monat")}
                <input className="inp" type="number" value={form.kostenMonat} onChange={(e) => setForm({ ...form, kostenMonat: e.target.value })} /></label>
              <label>{tt("Vertrag von")}
                <input className="inp" type="date" value={form.vertragsBeginn} onChange={(e) => setForm({ ...form, vertragsBeginn: e.target.value })} /></label>
              <label>{tt("bis")}
                <input className="inp" type="date" value={form.vertragsEnde} onChange={(e) => setForm({ ...form, vertragsEnde: e.target.value })} /></label>
              <label>{tt("Kontakt (Tel./E-Mail)")}
                <input className="inp" value={form.kontakt} onChange={(e) => setForm({ ...form, kontakt: e.target.value })} /></label>
              <label>{tt("Eigentümer")}
                <input className="inp" value={form.eigentuemer} onChange={(e) => setForm({ ...form, eigentuemer: e.target.value })} /></label>
              <label className="f2">{tt("Bemerkungen")}
                <input className="inp" value={form.notiz} onChange={(e) => setForm({ ...form, notiz: e.target.value })} /></label>
              <div className="fakt">
                <button className="btn-ghost sm" title={tt("Entfernung Unterkunft → Baustelle automatisch berechnen (OpenStreetMap-Route)")}
                  onClick={async () => {
                    try { const km = await kmBerechnen(form.adresse, form.baustelle);
                      setForm((f) => ({ ...f, entfernungKm: km }));
                      toast && toast(tt("Entfernung berechnet:") + " " + km + " km"); }
                    catch (e) { toast && toast(e.message, "err"); }
                  }}>🌍 {tt("km berechnen")}</button>
                <button className="btn-prim" style={{ width: "auto" }} onClick={anlegen}>{tt("Anlegen")}</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
