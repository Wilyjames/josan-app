// ============================================================
//  M9 · 30.11.2026 · C41 — le bureau enregistre une REMISE de PSA à un
//  Mitarbeiter (« PSA & Kleidung »). Le Mitarbeiter la signe ensuite dans
//  son Profil (« Meine Unterschriften ») ; sans signature après 7 jours, le
//  serveur lui sonne UNE fois (psa_ausgabe_erinnern_ticken).
//  Sous read_from["psa:ausgabe_signatur_1130"] = "an" ; AUS : rien rendu,
//  rien lu. Le stock ne bouge pas (la remise n'est pas une sortie de stock).   // M9 (30.11) : sous psa:ausgabe_storno_bestand_1201 = an, elle l'est, une fois par remise, et le bureau peut stornieren une remise non signée (hier : ni l'un ni l'autre) — psaAusgabeBestand.js
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { clean, zahlAusDe } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { psaAusgabeAn, ausgabeFehler, ausgabenLesen, ausgabeAnlegen, ausgabeFehlerText, ausgabeLeseText, maKennung } from "../psaAusgabe.js"; import { psaAusgabeSchreibrecht } from "../psaAusgabe.js";   // M9 (30.11) : le bouton « Ausgabe » seulement avec psa.write (hier : pour tout lecteur de l'écran PSA) · M9 (30.11) : sans ausgabeZeile, remplacée par ausgabeZeileMitStorno (hier : importée)
import { ausgabeZeileMitStorno } from "../psaAusgabe.js"; import { psaStornoAn, stornoGrundFehler, stornoFehlerText, ausgabeStornieren, bestandVon, zurueckOffen, bestandBuchenSicher, ausgabeMitBestandAnlegen, stornoMitBestand } from "../psaAusgabeBestand.js"; import { verwaltungRepository } from "../repository.js"; import { useSchreibWache } from "./schreibWache.js"; import { frage } from "../../../lib/frage.js";   // M9 (30.11) : storno + sortie de stock (psa:ausgabe_storno_bestand_1201), imports statiques (aucun chunk neuf)

const neuerRuf = () => "psa-ausgabe-" + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
const LEER = () => ({ mitarbeiterId: "", artikelId: "", artikelName: "", menge: "1", datum: heuteIso() });

export default function PsaAusgabeErfassen({ mitarbeiter = [], artikel = [], toast = null, an = null, start = null, lesen = ausgabenLesen, anlegen = ausgabeAnlegen, darfSchreiben = null, storno = null, stornoRuf = ausgabeStornieren, buchen = null, bestandWache = undefined, fragen = frage }) {   // M9 (30.11) : `darfSchreiben` (null = psa.write du profil courant ; hier : sans) · M9 (30.11) : `storno` (null = psa:ausgabe_storno_bestand_1201), `buchen` (null = verwaltungRepository.psaArtikelAusgabeBuchen), `bestandWache` (undefined = useSchreibWache("verwaltung", "psaArtikelSpeichern"), la garde de PsaKleidungTab)
  const offen = an === null ? psaAusgabeAn() : an === true;
  const schreibt = darfSchreiben === null ? psaAusgabeSchreibrecht() : darfSchreiben === true;   // M9 (30.11) : sans psa.write, ni bouton ni formulaire — le serveur dirait 42501
  const [zeilen, setZeilen] = useState(start);
  const [form, setForm] = useState(null);
  const [fehler, setFehler] = useState("");
  const rufRef = useRef(null);
  const erfasstRef = useRef(null);   // M3 relecture (30.11) : la saisie d'une remise DÉJÀ enregistrée dont la sortie de stock a échoué — le nouvel essai la rejoue telle quelle (même article, même Menge), jamais le formulaire modifié entre-temps (hier : le formulaire courant)
  const stornoAktiv = storno === null ? psaStornoAn() : storno === true; const bestandWacheAuto = useSchreibWache("verwaltung", "psaArtikelSpeichern"); const bestandWacheFehler = bestandWache === undefined ? bestandWacheAuto : bestandWache;   // M9 (30.11) : la MÊME garde que l'édition du Bestand (PsaKleidungTab)
  const [takt, setTakt] = useState(0), [leseWeg, setLeseWeg] = useState(""); const [laeuft, setLaeuft] = useState(null); const [hinweis, setHinweis] = useState(""); const tabRunde = useTabellenRunde(/^psa_ausgaben$/); const buchenRuf = buchen || ((a) => verwaltungRepository.psaArtikelAusgabeBuchen(a));   // M9 (30.11) : la remise en cours de storno ; l'avertissement de stock
  useEffect(() => {
    if (!offen || start) return undefined;
    let weg = false;
    lesen().then((z) => { if (!weg) { setZeilen(z); setLeseWeg(""); } }, (e) => { if (!weg) setLeseWeg(ausgabeLeseText(e)); });   // MA-1 24.12 : der Lesefehler für sich, mit « Erneut laden »
    return () => { weg = true; };
  }, [offen, start, lesen, takt, tabRunde]);
  const namen = useMemo(() => new Map((mitarbeiter || []).filter((m) => m && m.id).map((m) => [maKennung(m.id), clean(m.name) || m.id])), [mitarbeiter]);
  if (!offen) return null;
  const artikelListe = (artikel || []).filter((a) => a && a.id && !a.deletedAt);
  const speichern = async () => {
    const art = artikelListe.find((a) => a.id === form.artikelId);
    const f = { ...form, artikelName: art ? [clean(art.name), clean(art.groesse)].filter(Boolean).join(" ") : form.artikelName };
    const fe = ausgabeFehler(f);
    if (fe.length) { setFehler(fe.map((x) => tt(x.text)).join(" · ")); return; }
    setFehler(""); setHinweis("");   // M9 (30.11) : + l'avertissement de stock (hier : setFehler seul)
    rufRef.current = rufRef.current || neuerRuf();   // la même clé jusqu'au succès : un double clic rend la même remise
    try {
      const eingabe = erfasstRef.current || { mitarbeiterId: f.mitarbeiterId, artikelName: f.artikelName, artikelRef: art ? art.id : null, menge: f.menge, datum: f.datum, clientRequestId: rufRef.current };   // M3 relecture (30.11) : erfasstRef d'abord (la remise existe ; anlegen la rend, neu = false)
      const { bestand: b } = await ausgabeMitBestandAnlegen({ anlegen, buchen: buchenRuf, wacheFehler: bestandWacheFehler, an: stornoAktiv, eingabe });   // M9 (30.11) : anlegen PUIS la sortie de stock (psaAusgabeBestand.js ; AUS : anlegen seul) (hier : await anlegen({…}))
      if (b) { if (!b.ok) { erfasstRef.current = eingabe; setFehler(tt("PSA-Ausgabe erfasst, aber Bestand NICHT abgebucht") + ": " + b.text + " — " + tt("„Speichern“ versucht die Abbuchung erneut (keine zweite Ausgabe).")); return; } if (b.hinweis) setHinweis(b.hinweis); }   // M9 (30.11) : la sortie de stock, une fois (la clé reste jusqu'au succès : un nouvel essai rend la MÊME remise, son tampon empêche une seconde sortie)
      rufRef.current = null; erfasstRef.current = null;
      setForm(null);
      if (toast) toast("✓ " + tt("PSA-Ausgabe erfasst — der Mitarbeiter unterschreibt in der App"));
      setZeilen(await lesen());
    } catch (e) { setFehler(ausgabeFehlerText(e)); }
  };
  // M9 (30.11, psa:ausgabe_storno_bestand_1201) : le storno d'une remise saisie par erreur (motif Pflicht), puis le stock rendu une fois
  const bestandMelden = (b) => { if (b && !b.ok) setHinweis(tt("Bestand NICHT zurückgebucht") + ": " + b.text); else if (b && b.hinweis) setHinweis(b.hinweis); };
  const zurueckGeste = async (z) => {
    setLaeuft(z.id); setHinweis("");
    try { bestandMelden(await bestandBuchenSicher(buchenRuf, bestandWacheFehler, { ausgabeId: z.id, artikelId: z.artikelRef, richtung: "zurueck" })); }
    finally { setLaeuft(null); }
  };
  const stornoGeste = async (z) => {
    if (!z.offen) { setFehler(tt("Schon unterschrieben — die PSA ist beim Mitarbeiter: das ist eine Rückgabe, kein Storno.")); return; }
    const a = await fragen({ titel: tt("PSA-Ausgabe stornieren — warum? (Pflicht)"),
      text: [namen.get(z.mitarbeiterId) || z.mitarbeiterId, z.titel, z.ausgegebenText].filter(Boolean).join(" · "),
      details: tt("Nur für eine falsch erfasste Ausgabe. Die Zeile bleibt (storniert, mit Grund), der Mitarbeiter muss nichts mehr unterschreiben, ein abgebuchter Bestand kommt zurück."),
      eingabe: { label: tt("Grund (Pflicht, 3–200 Zeichen)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Stornieren") });
    if (!a || !a.ok) return;
    const grund = String(a.text || "").trim(); const gf = stornoGrundFehler(grund);
    if (gf) { setFehler(tt(gf)); return; }
    setLaeuft(z.id); setFehler(""); setHinweis("");
    try {
      const { bestand: b } = await stornoMitBestand({ stornoRuf, buchen: buchenRuf, wacheFehler: bestandWacheFehler, id: z.id, artikelRef: z.artikelRef, grund });
      bestandMelden(b);
      if (toast) toast("✓ " + tt("PSA-Ausgabe storniert"));
      setZeilen(await lesen());
    } catch (e) { setFehler(stornoFehlerText(e)); }
    finally { setLaeuft(null); }
  };
  const liste = (Array.isArray(zeilen) ? zeilen : []).slice(0, 50).map(ausgabeZeileMitStorno);   // M9 (30.11) : + storno et artikelRef (hier : ausgabeZeile ; sans storno, le même rendu)
  const offenZahl = Array.isArray(zeilen) ? zeilen.map(ausgabeZeileMitStorno).filter((z) => z.offen).length : null;   // A3 23.12 : alle, nicht nur die 50 gezeigten ; nicht gelesen ≠ 0
  return (
    <section className="sec" data-anker="verwaltung-psa-ausgabe">
      <div className="sec-h">
        <span className="sec-n">{secIkone("✍")}</span>
        <span className="sec-t">{tt("PSA-AUSGABE AN MITARBEITER")} ({offenZahl == null ? "—" : offenZahl} {tt("ohne Unterschrift")})</span>
        {schreibt && !form && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }} data-anker="verwaltung-psa-ausgabe-anlegen"
          onClick={() => { setFehler(""); setForm(LEER()); }}>＋ {tt("Ausgabe")}</button>}
      </div>
      <div className="sec-b">
        {/* 24.12.2026 : l'explication suit le contenu, en bas (ordre du Chef, 23.12.) */}
        {leseWeg && <div className="hint orange" role="status" data-stand="lesefehler">{tt(leseWeg)}{" "}<button type="button" className="btn-ghost sm" onClick={() => setTakt((n) => n + 1)}>{tt("Erneut laden")}</button></div>}{fehler && <div className="hint orange" role="status" data-stand="fehler">{fehler}</div>}
        {hinweis && <div className="hint orange" role="status" data-stand="bestand">⚠ {hinweis}</div>}{/* M9 (30.11) : le stock n'a pas suffi — la remise est enregistrée quand même */}
        {schreibt && form && (   /* M9 (30.11) : formulaire seulement avec psa.write (hier : form seul) */
          <div className="kf-item blau" style={{ margin: "10px 0" }}>
            <div className="fp-form">
              <label className="lbl">{tt("Mitarbeiter")} *
                <JosanWahl className="inp" value={form.mitarbeiterId} onChange={(e) => setForm({ ...form, mitarbeiterId: e.target.value })}>
                  <option value="">{tt("— wählen —")}</option>
                  {[...namen.entries()].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </JosanWahl></label>
              <label className="lbl">{tt("Artikel")}
                <JosanWahl className="inp" value={form.artikelId} onChange={(e) => setForm({ ...form, artikelId: e.target.value })}>
                  <option value="">{tt("— frei —")}</option>
                  {artikelListe.map((a) => <option key={a.id} value={a.id}>{[a.name, a.groesse].filter(Boolean).join(" ")}</option>)}
                </JosanWahl></label>
              {!form.artikelId && <label className="lbl">{tt("PSA-Art (frei)")} *
                <input className="inp" value={form.artikelName} onChange={(e) => setForm({ ...form, artikelName: e.target.value })} /></label>}
              <label className="lbl">{tt("Menge")} *
                <input className="inp" inputMode="decimal" value={form.menge} onChange={(e) => setForm({ ...form, menge: e.target.value })} /></label>
              <label className="lbl">{tt("Ausgegeben am")}
                <DatumFeld className="inp" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
            </div>
            {stornoAktiv && form.artikelId && <BestandVorher bestand={bestandVon(artikelListe, form.artikelId)} menge={form.menge} />}{/* M9 (30.11) : le stock avant l'enregistrement */}
            <div className="kf-lt-akt" style={{ marginTop: 8 }}>
              <button className="btn-prim fp-einst-btn" data-anker="verwaltung-psa-ausgabe-speichern" onClick={speichern}>{tt("Speichern")}</button>
              <button className="btn-ghost sm" onClick={() => { rufRef.current = null; erfasstRef.current = null; setForm(null); }}>{tt("Abbrechen")}</button>
            </div>
          </div>
        )}
        {zeilen && !liste.length && <div className="hint" data-stand="keine">{tt("Noch keine PSA-Ausgabe erfasst.")}</div>}
        {liste.map((z) => (
          <div key={z.id} className="drow" data-anker="verwaltung-psa-ausgabe.zeile" data-offen={z.offen ? "ja" : "nein"}>
            <span className="b w150">{namen.get(z.mitarbeiterId) || tt("Ausgeschiedene Person")}</span>
            <span>{z.titel}</span>
            <span className="mono">{z.ausgegebenText}</span>
            {z.storniert ? <span className="wchip grau" data-stand="storniert">{tt("storniert")} {z.storniertText} · {tt("Grund")}: {z.stornoGrund}</span> : z.offen   /* M9 (30.11) : la remise stornée reste, avec son motif (hier : offen / unterschrieben) */
              ? <span className="wchip amber">{tt("Unterschrift fehlt")}</span>
              : <span className="wchip green">{tt("unterschrieben")} {z.unterschriebenText}</span>}
            {stornoAktiv && schreibt && <StornoKnoepfe z={z} laeuft={laeuft} zurueckOffen={z.storniert && !!z.artikelRef && zurueckOffen(artikelListe, z.id, z.artikelRef)} stornieren={() => stornoGeste(z)} zurueckbuchen={() => zurueckGeste(z)} />}{/* M9 (30.11) */}
          </div>))}
      <div className="hint" style={{ marginTop: "var(--sp-3)" }}>{tt("Wer PSA erhält, bestätigt den Erhalt mit seiner Unterschrift in der App. Fehlt sie nach 7 Tagen, wird er einmal erinnert.")}</div></div>
    </section>
  );
}

// M9 (30.11, psa:ausgabe_storno_bestand_1201) — les aides de l'écran (fin de fichier).
/** Le stock de l'article choisi, et l'avertissement quand la quantité le dépasse (la remise s'enregistre quand même). */
function BestandVorher({ bestand, menge }) {
  if (bestand == null) return null;
  const m = zahlAusDe(menge) ?? NaN;
  const reicht = !(Number.isFinite(m) && m > bestand);
  return (
    <div className={"hint" + (reicht ? "" : " orange")} data-stand={reicht ? "bestand-reicht" : "bestand-reicht-nicht"}>
      {tt("Bestand")}: {String(bestand).replace(".", ",")}
      {reicht ? ` — ${tt("wird bei „Speichern“ abgebucht")}` : ` — ⚠ ${tt("reicht nicht: die Ausgabe wird trotzdem erfasst, der Bestand geht auf 0")}`}
    </div>
  );
}

/** Les gestes d'une ligne : Stornieren (non signée), refus dit (signée), Bestand zurückbuchen (stornée, stock pas encore rendu). */
function StornoKnoepfe({ z, laeuft, zurueckOffen, stornieren, zurueckbuchen }) {
  if (z.storniert) {
    return zurueckOffen
      ? <button type="button" className="linkbtn no-print" data-anker="verwaltung-psa-ausgabe.zurueckbuchen" disabled={laeuft === z.id} onClick={zurueckbuchen}>{tt("Bestand zurückbuchen")}</button>
      : null;
  }
  if (!z.offen) {
    return <button type="button" className="linkbtn no-print" data-anker="verwaltung-psa-ausgabe.stornieren" disabled
      title={tt("Schon unterschrieben — die PSA ist beim Mitarbeiter: das ist eine Rückgabe, kein Storno.")}>{tt("Stornieren")}</button>;
  }
  return <button type="button" className="linkbtn no-print" data-anker="verwaltung-psa-ausgabe.stornieren" disabled={laeuft === z.id} onClick={stornieren}>{tt("Stornieren")}</button>;
}
