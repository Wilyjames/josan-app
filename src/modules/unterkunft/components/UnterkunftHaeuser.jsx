// ============================================================
//  VUE ② — UNTERKÜNFTE (Konzept 07.08 §9.2) : la liste des maisons.
//  Anlegen, ändern, Belegungen par personne (périodes réglables, noms
//  libres), Zahlungsstand legacy, statut décidé (Aktiv/Voll/Nicht
//  verfügbar/Beendet) et type. La 🏠 de l'Einsatztabelle et le
//  Statistiker lisent ce qui s'écrit ici.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { monthKey } from "../../../lib/dates.js";
import { unterkunftRepository } from "../repository.js";
import { unterkunftZuordnen } from "../../../lib/befehle.metier.js";
// ============================================================
//  13.08 · DÉFAUT n°124 — LES FENÊTRES SYSTÈME ÉTAIENT REVENUES.
//
//  Décision du 10.08, écrite dans App.jsx : la boîte de la maison « remplace
//  les fenêtres système — invisibles en WebView native, incapables de dire ce
//  qu'on perd, et validées d'un geste distrait ».
//
//  Trouvé en finissant S-150 : dix `prompt()` subsistaient, TOUS dans
//  Unterkunft et Fahrgemeinschaft — les deux modules nés les 07 et 08.08,
//  après que la règle a été posée ailleurs. Même motif que le n°121 : un
//  module né après la règle ne l'apprend pas tout seul.
//
//  Mesuré : cliquer « 🗑 Löschen » sur un logement ne faisait RIEN. Le
//  `prompt()` ne s'ouvrait pas, et rien ne le disait. Sur une suppression,
//  c'est le pire des silences.
// ============================================================
import { frage } from "../../../lib/frage.js";
import { baustellenAdresse } from "../../../lib/baustellen-adresse.js";
import { belegungAm, auslastungAm, kostenJeKopf, zahlungsStand,
  unterkunftStatus, UNTERKUNFT_STATUS, UNTERKUNFT_TYPEN, kapazitaetsBilanz,
  belegungsAnzeige, monatsKostenAm } from "../logic.js";

const heute = () => new Date().toISOString().slice(0, 10);
const FORM_LEER = { name: "", typ: "", adresse: "", baustelle: "", entfernungKm: "", plaetze: "",
  kostenMonat: "", vertragsBeginn: "", vertragsEnde: "", kontakt: "", eigentuemer: "", notiz: "" };

const STATUS_FARBE = { Aktiv: "green", Voll: "blue", "Nicht verfügbar": "amber", Beendet: "red" };

export default function UnterkunftHaeuser({ unterkuenfte = [], zuordnungen = [],
  zahlungen = [], vertraege = [], mitarbeiter = [], baustellen = [], baustellenAdr = {}, toast,
  akteur = "Verwaltung", drole = "verwaltung" }) {
  // Wortlaut 47.6 : la distance se CALCULE (géocodage + route) — le champ
  // reste éditable, le calcul est une offre, pas une vérité imposée.
  // ============================================================
  //  TEST 15 · DÉFAUT n°175 — ON GÉOCODAIT LE NOM DU CHANTIER.
  //
  //  `baustellenAdr[baustelle] || baustelle` : faute d'adresse, on envoyait
  //  au service de géocodage le NOM du chantier — « T12-C ». Mesuré en
  //  production le 16.08 : la carte de l'Unterkunft affichait « 🌍 482.8 km »
  //  entre Speyer et… ce que le service a bien voulu comprendre de « T12-C ».
  //  Un chiffre inventé, écrit comme un fait, avec son icône et sans réserve
  //  — et il nourrit la décision « qui a besoin d'un lit » puis les coûts.
  //
  //  Le reste de l'app ne fait jamais ça : `fehlendeStrecken` refuse de
  //  calculer un trajet depuis une adresse absente (« sans adresse, rien à
  //  calculer »), et le tableau des besoins affiche « ADRESSEN PRÜFEN »
  //  plutôt que de deviner. Ici le même manque était comblé par un pari.
  //
  //  CAUSE, famille (i) — une porte de trop, à l'envers : le repli `||` a
  //  transformé « je n'ai pas l'adresse » en « prends ça à la place ».
  //  On refuse désormais AVANT l'appel, en disant quoi faire.
  // ============================================================
  const kmBerechnen = async (adresse, baustelle) => {
    const { distanceKm } = await import("../../../lib/geo.js");
    if (!adresse) throw new Error(tt("Adresse der Unterkunft angeben"));
    if (!baustelle) throw new Error(tt("Baustelle angeben"));
    const ziel = baustellenAdresse(baustellenAdr, baustelle);
    if (!ziel) throw new Error(tt("Für diese Baustelle ist keine Adresse hinterlegt"));
    const km = await distanceKm(adresse, ziel);
    if (km == null) throw new Error("Adresse nicht gefunden — km bitte von Hand eintragen");
    return km;
  };
  const [form, setForm] = useState(FORM_LEER);
  const [beleg, setBeleg] = useState(null);     // { unterkunftId, wer, von, bis }
  const [zahlung, setZahlung] = useState(null); // { unterkunftId, monat, betrag }

  const anlegen = async () => {
    try {
      await unterkunftRepository.anlegen(form, akteur);
      setForm(FORM_LEER);
      toast && toast(tt("Unterkunft angelegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const belegen = async () => {
    try {
      // Wortlaut 45 : le nom s'écrit LIBREMENT — s'il correspond à un
      // Mitarbeiter connu, on garde aussi son id (la 🏠 du plan matche par id OU nom).
      const ma = mitarbeiter.find((m) => m.name === beleg.wer);
      const { auswirkungen } = await unterkunftZuordnen({
        unterkunftId: beleg.unterkunftId, akteur, drole,
        belegung: { maId: (ma && ma.id) || null, name: beleg.wer, von: beleg.von, bis: beleg.bis || "" } });
      setBeleg(null);
      const k = auswirkungen.find((a) => a.was === "kosten");
      toast && toast(tt("Belegt ✓") + (k ? " · " + tt(k.text) : ""));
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
    <section className="sec">
      <div className="sec-h"><span className="sec-n">🏠</span>
        <span className="sec-t">{tt("UNTERKÜNFTE")} ({unterkuenfte.length})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Adresse, Baustelle, Entfernung, Plätze, Kosten, Vertragszeitraum — wer wann dort schläft (Perioden frei einstellbar, Namen frei schreibbar), und der Miet-Zahlungsstand Monat für Monat. Die 🏠-Spalte der Einsatztabelle zeigt und setzt die Belegung je Tag; die Mieten steigen automatisch zu den Kosten des Statistikers auf.")}</div>
        <datalist id="uk-manames">{mitarbeiter.map((m) => <option key={m.id} value={m.name} />)}</datalist>
        {unterkuenfte.map((u) => {
          const belegt = belegungAm(u, heute());
          // AUDIT G05 : meme source de verite que la carte du dessous.
          const quote = auslastungAm(u, heute(), zuordnungen);
          const stand = zahlungsStand(u, monthKey(new Date()), zahlungen, vertraege);
          const status = unterkunftStatus(u, zuordnungen, heute());
          const bilanz = kapazitaetsBilanz(u, zuordnungen, heute());
          // n°99 : la SEULE source de la façon de dire une occupation.
          const anzeige = belegungsAnzeige(u, zuordnungen, heute(), belegt.length);
          const miete = monatsKostenAm(u, vertraege, heute());
          return (
            <div key={u.id} className="uk-karte">
              <div className="uk-kopf">
                <b className="uk-name">🏠 {u.name}{u.typ ? <span className="dim"> · {tt(u.typ)}</span> : null}</b>
                {/* Konzept §5A : le statut — dérivé, ou DÉCIDÉ via le select. */}
                <span className={"wchip " + (STATUS_FARBE[status] || "slate")}>{tt(status)}</span>
                {/* n°99 : le QUATRIÈME lecteur du même fait. La pastille disait
                    « 0/12 belegt » et la ligne du dessous « 9 Plätze frei » —
                    0 + 9 ≠ 12, les trois places RÉSERVÉES disparaissaient entre
                    les deux. Pire : sa COULEUR vient de `quote`, qui compte
                    max(geplant, tatsächlich) = 3. Le même chip était donc ambre
                    à cause d'un nombre qu'il refusait d'écrire. Même remède que
                    le n°97 — on ne fusionne pas, on nomme. */}
                {quote != null && <span className={"wchip " + (quote >= 0.5 ? "green" : "amber")}>
                  {anzeige.belegt}/{u.plaetze} {tt("belegt")}
                  {anzeige.zeigeGeplant && <> · {anzeige.geplant} {tt("geplant")}</>}</span>}
                {/* n°100 : la pastille lisait `u.kostenMonat` — un champ que
                    plus aucun écran ne peut renseigner après la création. Une
                    maison à 3 000 €/Monat par contrat n'affichait donc AUCUN
                    montant ici, pendant que le KPI en annonçait 3 000. */}
                {miete > 0 && <span className="wchip blue">
                  {euro(miete)}/{tt("Monat")} · {euro(kostenJeKopf(u, heute(), zuordnungen, vertraege))} {tt("je Kopf")}</span>}
                {stand.summeOffen > 0 && <span className="wchip red">
                  {euro(stand.summeOffen)} {tt("Miete offen")}</span>}
              </div>
              {/* Les faits — chacun sa puce, plus jamais une ligne-serpent. */}
              <div className="uk-fakten">
                {u.adresse && <span>📍 {u.adresse}</span>}
                {u.baustelle && <span>🏗 {u.baustelle}</span>}
                {u.entfernungKm ? <span>🌍 {u.entfernungKm} km</span> : null}
                {(u.vertragsBeginn || u.vertragsEnde) && <span>📄 {tt("Vertrag")} {u.vertragsBeginn || "…"} → {u.vertragsEnde || tt("offen")}</span>}
                {u.plaetze > 0 ? <span>🛏 {bilanz.frei} {tt("Plätze frei")}</span> : null}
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
                {/* Konzept §5A : « Nicht verfügbar » / « Beendet » se DÉCIDENT. */}
                <select className="inp sm" style={{ width: "auto" }} value={u.status || "Aktiv"}
                  title={tt("Status setzen — Voll wird auch automatisch erkannt")}
                  onChange={async (e) => {
                    try { await unterkunftRepository.aendern(u.id, { status: e.target.value }, akteur);
                      toast && toast(tt("Status gesetzt ✓")); }
                    catch (err) { toast && toast(err.message, "err"); }
                  }}>
                  {UNTERKUNFT_STATUS.map((s) => <option key={s} value={s}>{tt(s)}</option>)}
                </select>
                <button className="btn-ghost sm" onClick={async () => {
                  // n°124 : on NOMME la maison, on dit ce qu'elle emporte, et
                  // on exige le mot — comme pour une Baustelle. Un logement
                  // supprimé emmène ses contrats et ses affectations.
                  const a = await frage({
                    titel: tt("Unterkunft wirklich löschen?"), text: u.name || u.id, gefahr: true,
                    // n°125 (c) : le texte disait « Verträge & Zuordnungen
                    // gehen mit ». Les contrats NE partent pas — l'écran
                    // Verträge le dit lui-même : « Ein Vertrag wird nie
                    // gelöscht ». Un dialogue qui promet une destruction qui
                    // n'a pas lieu est aussi faux que l'inverse.
                    details: `${u.plaetze || 0} ${tt("Plätze")} · `
                      + tt("Zuordnungen dieser Unterkunft gehen mit.") + "\n"
                      + tt("Verträge & Zahlungen bleiben lesbar — sie sind Buchhaltung.") + "\n\n"
                      + tt("Die Löschung wird im Verlauf protokolliert."),
                    wort: tt("LÖSCHEN"), okLabel: tt("OK, löschen"),
                    eingabe: { label: tt("Grund (Pflicht)"), pflicht: true,
                      platzhalter: tt("z. B. Testdaten") },
                  });
                  if (!a || !a.ok) return;
                  try {
                    await unterkunftRepository.loeschen(u.id, akteur, a.text);
                    toast && toast(tt("Gelöscht — Akt im Verlauf dokumentiert."));
                  } catch (err) { toast && toast(err.message, "err"); }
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
            <label>{tt("Typ")}
              <select className="inp" value={form.typ} onChange={(e) => setForm({ ...form, typ: e.target.value })}>
                <option value="">{tt("—")}</option>
                {UNTERKUNFT_TYPEN.map((t) => <option key={t} value={t}>{tt(t)}</option>)}
              </select></label>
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
  );
}
