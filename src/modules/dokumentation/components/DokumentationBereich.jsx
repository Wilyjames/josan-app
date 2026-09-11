// ============================================================
//  DOKUMENTATION — l'écran d'UNE Abteilung.
//
//  ORDRE DE WILFRID (11.09.2026) — Wortlaut n°189 : « Chaque Abteilung doit pouvoir
//  télécharger une documentation de tout ce qui se fait dans son Abteilung,
//  télécharger la documentation par jour, par mois ou par an. La documentation
//  de chaque Abteilung doit pouvoir être envoyée à la Chefin, au Teamleiter ou
//  au Master … La documentation doit pouvoir être téléchargeable. »
//
//  TROIS GESTES, ET RIEN D'AUTRE : choisir (Abteilung · Tag/Monat/Jahr ·
//  date), VOIR ce que la pièce contiendra avant de la produire, puis
//  TÉLÉCHARGER ou ENVOYER.
//
//  L'APERÇU N'EST PAS UN ORNEMENT. Sans lui, on télécharge une pièce de
//  trente pages pour découvrir qu'elle est vide — et une pièce vide qui part
//  à la Geschäftsführung est pire qu'un silence. L'aperçu compte les lignes
//  de chaque section AVANT le PDF, et il dit quand la période n'a rien vu.
//
//  AUCUN react-query ICI, à dessein : cet écran n'observe aucun magasin, il
//  fabrique une pièce à la demande. Il se rend donc hors ligne
//  (react-dom/server) sans Provider — c'est ce que le banc mesure.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import {
  PERIODEN, PERIODE_LABEL, EMPFAENGER, abteilungenFuer, periodeSpanne,
  dokuDateiname, tagLabel,
  // 11.09.2026, reprise — la phrase de la période vide était RECOPIÉE dans le
  // JSX à côté de la constante qui la porte. Deux vérités sur le même mot :
  // celle du document et celle de l'aperçu, libres de diverger au premier
  // correctif (et le dictionnaire, lui, n'a qu'une entrée).
  LEER_TEXT,
} from "../logic.js";
import { dokumentationRepository } from "../repository.js";
import { ausgabeFreigegeben, vorschauSchluessel, AUSGABE_SPERRE_TEXT } from "../logic.js";

/** Le mois et l'année se saisissent au même champ que le jour : une seule
 *  date vit dans l'écran, et changer de granularité ne la perd pas
 *  (`periodeSpanne` ne lit que ce dont elle a besoin). */
function Sec({ ic, t, sub, chip, children }) {
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{ic}</span><span className="sec-t">{tt(t)}</span>
        {chip != null && <span className="sec-act">{chip}</span>}</div>
      {sub && <div className="sec-sub">{tt(sub)}</div>}
      <div className="sec-b">{children}</div>
    </section>);
}

export default function DokumentationBereich({ drole = "", akteur = "",
  schreibRechte = null, toast = null }) {
  const meine = useMemo(() => abteilungenFuer(drole, schreibRechte), [drole, schreibRechte]);
  const [abteilungId, setAbteilungId] = useState(() => (meine[0] ? meine[0].id : ""));
  const [art, setArt] = useState("tag");
  const [datum, setDatum] = useState(() => heuteIso());
  const [an, setAn] = useState("chefin");
  const [busy, setBusy] = useState("");
  const [vorschau, setVorschau] = useState(null);

  const spanne = useMemo(() => periodeSpanne({ art, datum }), [art, datum]);
  const gewaehlt = meine.find((a) => a.id === abteilungId) || null;
  const dateiname = gewaehlt ? dokuDateiname({ abteilungId, spanne }) : "";
  const sagen = (txt, stil) => { if (toast) toast(stil ? tt(txt) : "✓ " + tt(txt), stil); };

  const gemeinsam = () => ({
    abteilungId, art, datum, drole, akteur,
    schreibRechte: schreibRechte || null,
  });

  const anzeigen = async () => {
    if (!gewaehlt) return;
    setBusy("vorschau");
    try {
      const r = await dokumentationRepository.zusammenstellen(gemeinsam());
      // Wortlaut 191 : le document ENTIER (le même objet que le PDF) est montré,
      // et sa clé dit pour quel choix ; télécharger et envoyer s'ouvrent après.
      setVorschau({
        schluessel: vorschauSchluessel(gemeinsam()),
        dok: r.dok,
        abteilung: r.abteilung.label,
        zeitraum: r.spanne.label || r.spanne.schluessel,
        vorgaenge: r.eintraege.length,
        ausArchiv: r.ausArchiv,
        abschnitte: r.abschnitte.map((a) => ({ titel: a.titel, anzahl: (a.objekte || []).length })),
      });
    } catch (e) { sagen(e.message, "err"); }
    setBusy("");
  };

  // Wortlaut 191 : sans la documentation lue à l'écran pour CE choix, ni PDF ni envoi.
  const freigegeben = ausgabeFreigegeben(vorschau, { abteilungId, art, datum });

  const herunterladen = async () => {
    if (!gewaehlt) return;
    if (!freigegeben) { sagen(AUSGABE_SPERRE_TEXT, "warn"); return; }
    setBusy("pdf");
    try {
      const r = await dokumentationRepository.erstellen(gemeinsam());
      // Le moteur PDF de la maison — le MÊME gabarit que le Nachweis et la
      // Rentabilität ; il déclenche lui-même le téléchargement du navigateur.
      const { erzeugePremiumPdf } = await import("../../../lib/export/pdf.js");
      await erzeugePremiumPdf(r.dok);
      sagen("Dokumentation heruntergeladen");
    } catch (e) { sagen(e.message, "err"); }
    setBusy("");
  };

  const senden = async () => {
    if (!gewaehlt) return;
    if (!freigegeben) { sagen(AUSGABE_SPERRE_TEXT, "warn"); return; }
    setBusy("senden");
    try {
      const r = await dokumentationRepository.erstellen(gemeinsam());
      // La MÊME pièce que le téléchargement, en data-URL : elle est déposée au
      // magasin (`file:<id>`) puis voyage avec la cloche. Deux moteurs pour la
      // même pièce, ce serait deux gabarits qui divergent.
      const { pdfDatenUrl } = await import("../../../lib/export/pdf.js");
      const datei = await pdfDatenUrl(r.dok);
      const res = await dokumentationRepository.senden({
        abteilungId, spanne: r.spanne, an, datei,
        akteur, drole, schreibRechte: schreibRechte || null,
      });
      sagen(`Dokumentation an ${res.an.label} gesendet`);
    } catch (e) { sagen(e.message, "err"); }
    setBusy("");
  };

  if (!meine.length) {
    return (
      <Sec ic="📘" t="DOKUMENTATION">
        <div className="hint">{tt("Für dieses Profil ist keine Abteilung zum Dokumentieren hinterlegt.")}
          {" "}{tt("Die Geschäftsführung vergibt dieses Recht unter Stammdaten › Schreibrechte.")}</div>
      </Sec>);
  }

  return (
    <Sec ic="📘" t="DOKUMENTATION DER ABTEILUNG"
      sub="Alles, was in diesem Zeitraum getan wurde: die Fachdaten der Abteilung und jeder Vorgang des Verlaufs mit Person, Uhrzeit, Grund und Belegen."
      chip={<span className="kf-chip grau">{DROLE_LABEL[drole] || drole}</span>}>

      {/* 11.09.2026, 23 h — « formate mieux l'onglet Dokumentation » (Wilfrid) :
          trois pas lisibles, une feuille. Pas 1 le choix, pas 2 la lecture à
          l'écran, pas 3 la sortie (PDF ou envoi), qui ne s'ouvre qu'après le pas 2. */}
      <div className="dok-schritte no-print">
        <div className={"dok-schritt " + (vorschau ? "done" : "on")}>
          <span className="nr">1</span><span>{tt("Auswahl")}: {tt("Abteilung")} · {tt("Zeitraum")} · {tt("Datum")}</span></div>
        <div className={"dok-schritt " + (freigegeben ? "done" : vorschau ? "on" : "")}>
          <span className="nr">2</span><span>{tt("Vorschau")}: {tt("Inhalt anzeigen")}</span></div>
        <div className={"dok-schritt " + (freigegeben ? "on" : "")}>
          <span className="nr">3</span><span>{tt("Als PDF herunterladen")} · {tt("Senden")}</span></div>
      </div>

      <div className="dok-wahl">
        <label className="lbl">{tt("Abteilung")}
          <select className="inp" value={abteilungId} onChange={(e) => { setAbteilungId(e.target.value); setVorschau(null); }}>
            {meine.map((a) => <option key={a.id} value={a.id}>{a.ikone} {tt(a.label)}</option>)}
          </select></label>
        <label className="lbl">{tt("Zeitraum")}
          <select className="inp" value={art} onChange={(e) => { setArt(e.target.value); setVorschau(null); }}>
            {PERIODEN.map((p) => <option key={p} value={p}>{tt(PERIODE_LABEL[p])}</option>)}
          </select></label>
        <label className="lbl">{tt("Datum")}
          <DatumFeld className="inp" value={datum} onChange={(e) => { setDatum(e.target.value); setVorschau(null); }} /></label>
      </div>

      <div className="dok-meta">
        <span>{tt("Erfasster Zeitraum")}: <b>{tagLabel(spanne.von)} – {tagLabel(spanne.bis)}</b></span>
        <span>{tt("Datei")}: <b className="fns">{dateiname}</b></span>
      </div>

      {/* La règle propre à l'Einsatzleitung se lit AVANT de produire la pièce,
          pas seulement dedans : celui qui l'envoie doit savoir ce qu'elle
          contient (Anordnung 11.09.2026). */}
      {abteilungId === "einsatzleitung" &&
        <div className="dok-hinweis">
          {tt("In dieser Abteilung zählt ausschließlich der Mitarbeiter, der in der Spalte „Abgerechnet als\" steht.")}
        </div>}

      <div className="dok-aktion no-print">
        <button className="btn-dark" disabled={!!busy} onClick={anzeigen}>
          👁 {busy === "vorschau" ? tt("…") : tt("Inhalt anzeigen")}</button>
        {!freigegeben &&
          <span className="fns">{tt("Zuerst „Inhalt anzeigen“: die Dokumentation wird vor dem Herunterladen oder Senden auf dem Bildschirm gelesen.")}</span>}
      </div>

      {vorschau && (
        <div className="kf-liste" style={{ marginTop: 12 }}>
          <div className="kf-item">
            <div className="kf-item-h">
              <b className="kf-item-t">📘 {tt(vorschau.abteilung)} · {vorschau.zeitraum}</b>
              <span className="grow" />
              <span className={"kf-chip " + (vorschau.vorgaenge ? "blau" : "grau")}>
                {vorschau.vorgaenge} {tt("Vorgänge im Verlauf")}</span>
              {vorschau.ausArchiv > 0 &&
                <span className="kf-chip grau">{vorschau.ausArchiv} {tt("aus dem Archiv")}</span>}
            </div>
          </div>
          {vorschau.abschnitte.map((a) => (
            <div key={a.titel} className="kf-item">
              <div className="kf-item-h">
                <b className="kf-item-t">{tt(a.titel)}</b>
                <span className="grow" />
                <span className={"kf-chip " + (a.anzahl ? "gruen" : "grau")}>{a.anzahl}</span>
              </div>
            </div>
          ))}
          {!vorschau.vorgaenge && !vorschau.abschnitte.some((a) => a.anzahl) &&
            <div className="hint">{tt(LEER_TEXT)}</div>}
        </div>
      )}
      {vorschau && <DokumentAnsicht dok={vorschau.dok} />}

      <div className={"dok-ausgabe no-print" + (freigegeben ? "" : " zu")}>
        <button className="btn-prim" disabled={!!busy || !freigegeben}
          title={!freigegeben ? tt("Zuerst „Inhalt anzeigen“: die Dokumentation wird vor dem Herunterladen oder Senden auf dem Bildschirm gelesen.") : ""}
          onClick={herunterladen}>
          📄 {busy === "pdf" ? tt("…") : tt("Als PDF herunterladen")}</button>
        <span className="grow" />
        <label className="lbl">{tt("Senden an")}
          <select className="inp w-kurz" value={an} onChange={(e) => setAn(e.target.value)}>
            {EMPFAENGER.map((e) => <option key={e.id} value={e.id}>{tt(e.label)}</option>)}
          </select></label>
        <button className="btn-prim" disabled={!!busy || !freigegeben}
          title={!freigegeben ? tt("Zuerst „Inhalt anzeigen“: die Dokumentation wird vor dem Herunterladen oder Senden auf dem Bildschirm gelesen.") : ""}
          onClick={senden}>
          📨 {busy === "senden" ? tt("…") : tt("Senden")}</button>
      </div>
    </Sec>
  );
}

// ------------------------------------------------------------
//  LE BOUTON DES POSTFÄCHER — « Le Baustellen-Postfach doit pouvoir être
//  téléchargeable ainsi que le Fahrzeug-Postfach ».
//
//  Il vit ICI, avec le reste de la documentation, et les deux Postfächer
//  l'importent : un seul bouton, un seul comportement, un seul journal.
//  L'écran apporte ses `stuecke` — c'est lui qui sait ce que SON Postfach
//  contient ; la porte relit les binaires et nomme ce qui manque.
// ------------------------------------------------------------
export function PostfachDownload({ art = "baustelle", titel = "", stuecke = [],
  akteur = "", drole = "", toast = null, className = "btn-ghost sm" }) {
  const [busy, setBusy] = useState(false);
  const anzahl = (stuecke || []).length;
  const laden = async () => {
    setBusy(true);
    try {
      const r = await dokumentationRepository.postfachArchiv({
        art, titel, stuecke, akteur, drole });
      // Le téléchargement passe par le mécanisme de la maison — un Blob, un
      // <a download>, une URL révoquée (`lib/files.js#downloadText` fait de
      // même pour le texte ; ici le contenu est binaire).
      const blob = new Blob([r.daten], { type: "application/zip" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = r.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 500);
      if (toast) toast("✓ " + tt("Postfach heruntergeladen") + " — " + r.anzahl + " " + tt("Datei(en)")
        + (r.fehlend ? " · " + r.fehlend + " " + tt("ohne Datei im Speicher") : ""));
    } catch (e) { if (toast) toast(tt(clean(e.message)), "err"); }
    setBusy(false);
  };
  return (
    <button className={className + " no-print"} disabled={busy || !anzahl}
      title={tt("Alle Dokumente dieses Postfachs als ZIP-Archiv, mit Inhaltsverzeichnis als PDF.")}
      onClick={laden}>
      ⬇ {busy ? tt("…") : tt("Postfach herunterladen")}{anzahl ? ` (${anzahl})` : ""}
    </button>
  );
}

// ============================================================
//  11.09.2026, 22 h 45 — WORTLAUT 191 : LE DOCUMENT LUI-MÊME, SUR LA PAGE.
//  Wilfrid : « il faut qu'on puisse voir d'abord cette documentation sur la
//  page […] elle n'est pas visible ». L'aperçu ne montrait que des comptes.
//  Cette vue rend le MÊME objet que le PDF (`dok` de dokumentBauen : titre,
//  bornes, KPIs, remarques, chaque table avec ses colonnes et ses lignes),
//  bloc par bloc, dans l'ordre du fichier. Rien n'est recalculé ici : ce que
//  l'homme lit est ce qui partira.
// ============================================================
export function DokumentAnsicht({ dok }) {
  if (!dok || !Array.isArray(dok.bloecke)) return null;
  const rechts = (b, j) => (b.ausrichtung && b.ausrichtung[j] === "r");
  return (
    <div className="dok-blatt" data-testid="dok-ansicht">
      <div className="dok-blatt-kopf">
        <h3>📄 {dok.titel}</h3>
        <span className="unter">{dok.untertitel}</span>
      </div>
      {Array.isArray(dok.meta) && dok.meta.length > 0 &&
        <div className="dok-blatt-meta">
          {dok.meta.map(([k, v]) => <div key={k}>{tt(k)}<b>{v || "—"}</b></div>)}
        </div>}
      <div className="dok-blatt-body">
        <div className="dok-hinweis">{tt("Das ist Seite für Seite die Datei, die heruntergeladen oder gesendet wird.")}</div>
        {dok.bloecke.map((b, i) => {
          if (b.typ === "kpis") {
            return (
              <div key={i} className="dok-kpis">
                {(b.kpis || []).map((k) => (
                  <div key={k.label} className="dok-kpi"><span>{tt(k.label)}</span><b>{k.wert}</b></div>))}
              </div>);
          }
          if (b.typ === "text") {
            return <div key={i} className={b.stil === "hinweis" ? "dok-hinweis" : "dok-text"}>{b.text}</div>;
          }
          if (b.typ === "tabelle") {
            const kopf = b.kopf || [];
            const zeilen = b.zeilen || [];
            return (
              <div key={i} className="dok-abschnitt">
                <div className="dok-abschnitt-h">
                  <h4>{b.titel ? tt(b.titel) : tt("Tabelle")}</h4>
                  <span className={"dok-zahl" + (zeilen.length ? " voll" : "")}>{zeilen.length}</span>
                </div>
                <div className="tbl-wrap">
                  <table className="tbl">
                    <thead><tr>{kopf.map((h, j) => <th key={j} className={rechts(b, j) ? "r" : ""}>{tt(h)}</th>)}</tr></thead>
                    <tbody>
                      {zeilen.length
                        ? zeilen.map((z, r) => (
                          <tr key={r}>{z.map((c, j) => <td key={j} className={rechts(b, j) ? "r tnum" : ""}>{c}</td>)}</tr>))
                        : <tr><td colSpan={kopf.length} className="leer">—</td></tr>}
                    </tbody>
                    {Array.isArray(b.summe) && b.summe.length > 0 &&
                      <tfoot><tr>{b.summe.map((c, j) => <td key={j} className={rechts(b, j) ? "r tnum" : ""}>{c}</td>)}</tr></tfoot>}
                  </table>
                </div>
              </div>);
          }
          return null;
        })}
      </div>
    </div>
  );
}
