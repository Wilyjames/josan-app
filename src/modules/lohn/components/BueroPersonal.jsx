// ============================================================
//  28.10.2026 · EXT-15 · DER SCHIRM « BÜRO-PERSONAL » (Entscheid 2, Nachtrag 7,
//  Korrektur 8′–10′).
//
//  Inhaber 28.10 : « créer un Mitarbeiter-Stammdaten uniquement pour les
//  mitarbeiter qui travaillent au bureau. Ils n'ont pas nécessairement besoin
//  de compte dans l'app … mais tout le Lohn du personnel du bureau doit être
//  abgerechnet dans l'app. » — 09:33Z : « les noms des comptes de disposition
//  sont les noms de ceux qui ont un rôle dans les profils — ils sont déjà
//  d'office parmi les Stammdaten du bureau. »
//
//  DIE LISTE (8′) = alle Dispo-Profile (Verzeichnis, live gelesen) ∪ Büro-
//  Fiches ohne Konto. Name, E-Mail, Rolle → Funktion kommen aus dem Profil
//  (nur lesen). Die Fiche eines Profils entsteht erst beim ersten Speichern
//  (Geste) — Öffnen schreibt nichts. MA-Konten sind kein Büro-Personal.
//  Felder (7) : Name, DATEV-PNr., Telefon, Funktion im Büro, E-Mail (nur ohne
//  Konto, Verwaltungsrecht), Geburtsdatum, Adresse, Eintritt/Austritt,
//  Konditionen (Fixgehalt oder Stundenlohn), Soll Tag/Woche/Monat, Urlaub ;
//  Schalter « nicht über die App abrechnen » (9′).
//  Rechte aus EINER Quelle : `bueroPersonal.js` (wie am Server).
// ============================================================
import { zahlOderStrich } from "../../../lib/planUngelesen.js"; import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useMemo, useState } from "react"; import { ZAHL_UNLESBAR, zahlUnlesbar } from "./zahlLesbar.js";   /* 11.11 · revue lohn2 Z-4 */ import { aufFelderVerworfen } from "../../../lib/lohnsaetze.js";   // R355 : nie still verworfen
import EinsatzbereichFeld from "./EinsatzbereichFeld.jsx"; import { baustellenPersonal } from "../../../lib/einsatzbereich.js";   // R355 (RETEST R1, #25 6481659420) : lohn stellt Baustelle ↔ Büro HIER um — lohn hat keine Ansicht `stamm`
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { useQuery, useQueryClient } from "@tanstack/react-query"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import GeleseneZahl, { LeereListeStattZahl } from "../../gemeinsam/GeleseneZahl.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx"; import { urlaubSaisieFestAn, URLAUB_NICHT_ERFASST, urlaubAnspruchStandardFest } from "../../verwaltung/urlaubSaisieFest.js"; import { urlaubAnspruchAnzeige } from "../../verwaltung/logic.js";   // paie G6 : « 5,5 » Urlaubstage ne devient plus « 55 »
import { tt } from "../../../i18n.js";
import { euroTausend as euro, uid } from "../../../lib/format.js";   // 04.11.2026 · AUD-D16-G5-004 : l'euro des écrans Lohn porte son point de milliers
import { berlinDatum, heuteIso } from "../../../lib/dates.js";
import { sGet } from "../../../lib/storage.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { datevPnrEingabe } from "../../../lib/datevPersonalnr.js";
import { verlaufAkteur, akteurPerson } from "../../../lib/verlauf.js";
import { bueroRepository, bueroSoll, BUERO_QK } from "../buero.js";
import {
  siehtBueroPersonal, darfBueroAnlegen, darfFicheAendern, darfEinsatzbereich, darfBueroKonditionen, darfDatevPnr, darfFicheEmail,
  bueroPersonAnlegen, bueroFicheAendern, bueroKonditionenSetzen, bueroStundenlohnAnzeige, bueroMitFrist, BUERO_FICHE_FRIST, BUERO_LOHNSATZ_FRIST, istAusgetreten, bueroPersonalListe, darfGeloeschteSehen,
  DISPO_VERZEICHNIS_KEY, FICHE_RECHT_FEHLT, KONDITION_RECHT_FEHLT, DATEV_PNR_RECHT_FEHLT, EMAIL_RECHT_FEHLT, darfBueroLoeschen, darfBueroWiederherstellen, bueroPersonLoeschen, bueroPersonWiederherstellen, LOESCH_GRUND_FEHLT, WIEDERHERSTELLEN_RECHT_FEHLT,
} from "../bueroPersonal.js"; const BP_QUELLEN = [DISPO_VERZEICHNIS_KEY, "app:stammdaten"];   // C4 23.12 : eine gefallene Lesung ist nicht (0)
// 11.11.2026 · revue complète lohn (P-1, P-2) — les règles pures de cet écran.
import { krankAmAustrittHinweis } from "../krankAmAustritt.js"; import { konfigStand, konditionenSperre, fehlerText, KONDITIONEN_LESEFEHLER } from "./bueroPersonalSchirm.js";
import ArbeitstageKaesten from "./ArbeitstageKaesten.jsx";   /* T44 · P1 P54 (d2) (c) : les cases « jours de travail », M6 rv0j */
import { ficheFelderMitTagen, arbeitstageText } from "../arbeitstageFeld.js";
import { urlaubMaKonto } from "../../verwaltung/urlaubMaAnzeige.js";
import { urlaubRegelTageAn } from "../../../lib/arbeitstage.js";

const LEER = { name: "", tel: "", bueroFunktion: "", email: "", geburtstag: "", start: "", eintritt: "", austritt: "",
  datevPersonalnr: "", urlaubTage: "", nichtAbrechnen: false, arbeitstage: null,
  modus: "fix", fixgehalt: "", stundenlohn: "", stundenlohnAb: "", stundenTag: "", stundenWoche: "", stundenMonat: "" };
const FICHE = ["name", "tel", "bueroFunktion", "email", "geburtstag", "start", "eintritt", "austritt", "datevPersonalnr", "urlaubTage", "nichtAbrechnen"];
const KOND = ["modus", "fixgehalt", "stundenTag", "stundenWoche", "stundenMonat"];
const FUNKTIONS_VORSCHLAEGE = ["Lohnbuchhaltung", "Verwaltung", "Disposition", "Statistik", "Qualitätsmanagement", "Geschäftsführung", "Buchhaltung", "Empfang"];

const tag = (iso) => (iso ? berlinDatum(iso) : "—");
const giltAb = (ab, heute) => (ab && ab !== heute ? ` · ${tt("gilt ab")} ${tag(ab)}` : "");   // K3-FIX-BUERO : ein Satz ab dem ersten offenen Lohnmonat sagt, ab wann

export default function BueroPersonal({ sd, drole, toast = null, mutiere = null, schreibRechte = null, urlaubKonto = null }) { const droitFest = (m) => { const k = ((m && urlaubKonto) || {})[m && m.id] || {}, { konto, std } = urlaubMaKonto(k, new Date(), { standard: urlaubAnspruchStandardFest(m, k.jahr), ma: m }); return urlaubAnspruchAnzeige(konto, std).wert; };   /* P1 P54 (d1) delta M5 (2xnd · 1) : l'ANNÉE DU COMPTE, pour que le droit se lise à SA date */   // 12.11 · EIN : le droit de la Verwaltung (compte saisi, puis « Urlaub/J. », jamais le contrat) ; `urlaubKonto` = `uebersicht().urlaubKonto` déjà chargé par le parent
  const qc = useQueryClient();
  const sieht = siehtBueroPersonal(drole);
  const q = useQuery({ queryKey: [...BUERO_QK, "personal-konfig"], queryFn: () => bueroRepository.konfigListe(), enabled: sieht });
  const qv = useQuery({ queryKey: [...BUERO_QK, "dispo-verzeichnis"], queryFn: () => sGet(DISPO_VERZEICHNIS_KEY, {}), enabled: sieht });
  const konfig = q.data || {};
  const [geloeschte, setGeloeschte] = useState(false); const liste = useMemo(() => bueroPersonalListe(sd, qv.data || {}, { mitGeloeschten: geloeschte && darfGeloeschteSehen(drole) }), [sd, qv.data, geloeschte, drole]);
  const [offen, setOffen] = useState(null);         // null | "neu" | Zeilen-key
  const [form, setForm] = useState(LEER);
  const [start, setStart] = useState(LEER);         // was beim Öffnen galt : nur Geändertes wird geschrieben
  const [fehler, setFehler] = useState("");
  const [laeuft, setLaeuft] = useState(false); const [lesbar, setLesbar] = useState({ offen: null, felder: {} }); const unlesbar = lesbar.offen === offen && zahlUnlesbar(lesbar.felder);   // Z-4 : lu pour CETTE fiche seulement
  const [kGelesenBeimOeffnen, setKGelesenBeimOeffnen] = useState(false);   // P-1 : les Konditionen étaient-elles LUES quand ce formulaire s'est ouvert ?
  const [umWer, setUmWer] = useState(""); const [ehemalige, setEhemalige] = useState(false); const [loeschGrund, setLoeschGrund] = useState(null); useEffect(() => aufFelderVerworfen((funde) => { for (const f of funde || []) toast && toast(`${tt("Nicht übernommen")} · ${f.name || f.ref}: ${(f.felder || []).join(", ")} — ${tt("nur Verwaltung/Administrator")}`, "warn"); }), [toast]);   // R353 (b) : « Gelöschte anzeigen » ; null = keine Lösch-Frage offen

  if (!sieht) return null;
  const anlegen = darfBueroAnlegen(drole) && !!mutiere;
  const kStand = konfigStand(q);
  // P-1 : le DROIT (`kRecht`) et l'ÉTAT (`kSperre`) sont deux questions ; `konditionen` reste « peut éditer maintenant ».
  const kRecht = darfBueroKonditionen(drole, schreibRechte);
  const kSperre = offen ? konditionenSperre({ neu: offen === "neu", gelesenBeimOeffnen: kGelesenBeimOeffnen, stand: kStand }) : "";
  const konditionen = kRecht && !kSperre;
  const pnr = darfDatevPnr(drole);
  const mail = darfFicheEmail(drole, schreibRechte);
  const wer = akteurPerson(verlaufAkteur()) || tt("Lohnbüro");
  const heute = heuteIso();
  const sichtbar = liste.filter((z) => ehemalige || !(z.fiche && istAusgetreten(z.fiche, heute)));
  const zeile = offen && offen !== "neu" ? liste.find((z) => z.key === offen) || null : null;
  const fiche = zeile && zeile.fiche;
  const ausProfil = !!(zeile && zeile.profil);
  const umstellen = darfEinsatzbereich(drole) && !!mutiere;   // dasselbe Recht wie am Server (mitarbeiter.write ∪ lohn.write) — nichts gelockert
  const baustelle = umstellen ? (baustellenPersonal((sd && sd.mitarbeiter) || []) || []).filter((m) => m && m.id != null && m.name && !m.geloescht && !istAusgetreten(m, heute)) : [];
  const umMa = baustelle.find((m) => String(m.id) === String(umWer)) || null;

  const oeffnen = (z) => {
    setFehler(""); setLoeschGrund(null); setKGelesenBeimOeffnen(kStand === "gelesen");
    if (!z) { setForm(LEER); setStart(LEER); setOffen("neu"); return; }
    const m = z.fiche || {};
    const k = (m.id && konfig[m.id]) || {};
    const { satz, ab: satzAb } = bueroStundenlohnAnzeige(sd, m.id, heute);   // K3-FIX-BUERO : der heute gültige oder der nächste künftige Satz — nie leer, weil er erst ab dem ersten offenen Lohnmonat gilt
    const f = { ...LEER };
    for (const x of ficheFelderMitTagen(FICHE)) if (m[x] != null) f[x] = m[x];
    f.name = z.name; f.email = z.email || m.email || ""; f.bueroFunktion = m.bueroFunktion || z.funktion || "";
    Object.assign(f, { modus: k.modus === "stunden" ? "stunden" : k.modus === "fix" ? "fix" : LEER.modus, fixgehalt: k.fixgehalt ?? "",
      stundenlohn: satz > 0 ? String(satz) : "", stundenlohnAb: satz > 0 && satzAb ? satzAb : "", stundenTag: k.stundenTag ?? "", stundenWoche: k.stundenWoche ?? "", stundenMonat: k.stundenMonat ?? "" });
    setForm(f); setStart(f); setOffen(z.key);
  };
  const set = (f) => (e) => setForm({ ...form,
    [f]: f === "datevPersonalnr" ? datevPnrEingabe(e.target.value) : f === "nichtAbrechnen" ? e.target.checked : e.target.value });
  const gueltig = (f) => (g) => setLesbar((x) => ({ offen, felder: { ...(x.offen === offen ? x.felder : {}), [f]: g } }));   // 23.12 : « 3.000 » se lit 3 000 € (hier : 3,00 €), une frappe illisible ferme « Speichern »
  const geaendert = (f) => String(form[f] ?? "") !== String(start[f] ?? "");
  const ficheFelder = () => {
    const out = {};
    for (const f of ficheFelderMitTagen(FICHE)) {
      if (!geaendert(f)) continue;
      if (f === "datevPersonalnr" && !pnr) continue;
      if (f === "email" && (ausProfil || !mail)) continue;
      // R354 (Inhaber 28.10) : der Name geht auch bei Profil-Zeilen mit — er korrigiert die Fiche, nie das Profil.
      out[f] = form[f];
    }
    return out;
  };
  const kWerte = () => ({ modus: form.modus, fixgehalt: form.fixgehalt, stundenlohn: geaendert("stundenlohn") ? form.stundenlohn : "",
    stundenTag: form.stundenTag, stundenWoche: form.stundenWoche, stundenMonat: form.stundenMonat });
  const kGeaendert = () => KOND.some(geaendert) || geaendert("stundenlohn");

  const speichern = async () => { if (unlesbar) return;
    setLaeuft(true); setFehler("");
    try {
      if (!fiche) {
        // « neu », oder die ERSTE Bearbeitung eines Dispo-Profils (8′) : jetzt entsteht die Fiche.
        const felder = ficheFelder();
        if (!ausProfil) felder.name = form.name;
        const r = await bueroPersonAnlegen({ sd, id: uid(), felder, profil: ausProfil ? zeile.profil : null,
          k: konditionen && kGeaendert() ? kWerte() : null, mutiere, drole, akteur: wer, schreibRechte });
        if (!r.ok) { setFehler(r.fehler); toast && toast(r.fehler, "warn"); return; }
        if (r.hinweis) toast && toast(r.hinweis, "warn");
        toast && toast(`✓ ${r.fiche.name} · ${tt("als Büro-Personal angelegt")}${giltAb(r.konditionen && r.konditionen.gueltigAb, heute)}`);
      } else {
        if (darfFicheAendern(drole, fiche) && mutiere) {
          const r = await bueroMitFrist(bueroFicheAendern({ sd, maId: fiche.id, felder: ficheFelder(), mutiere, drole, schreibRechte }), tt(BUERO_FICHE_FRIST));   // K3-FIX-BUERO (B) : Frist mit Meldung
          if (!r.ok) { setFehler(r.fehler); toast && toast(r.fehler, "warn"); return; } if (r.urlaubKontoFehler) toast && toast(r.urlaubKontoFehler, "err");   // fix congés ③ : le compte Urlaub n'a pas suivi — dit, pas tu
        }
        const kr = konditionen && kGeaendert() ? await bueroMitFrist(bueroKonditionenSetzen({ maId: fiche.id, k: kWerte(),
          ab: form.eintritt && (form.eintritt > heute || !start.stundenlohn || !!start.stundenlohnAb) ? form.eintritt : heute, akteur: wer, drole, schreibRechte }), tt(BUERO_LOHNSATZ_FRIST)) : null;   // K3-FIX-BUERO (ii) : galt heute noch kein Satz, gilt der erste ab dem Eintritt (die Tür schiebt ihn auf den ersten offenen Monat)
        toast && toast(`✓ ${form.name} · ${tt("gespeichert")}${giltAb(kr && kr.gueltigAb, heute)}`); if (fiche && form.austritt && form.austritt !== start.austritt) { const kh = await krankAmAustrittHinweis(fiche, form.austritt); if (kh && toast) toast(kh, "warn"); }
      }
      // R355 : die Liste wird im finally aufgefrischt — auch im Fehlerfall (#25 6477110335)
      setOffen(null);
    } catch (e) { const t = e && e.message ? e.message : String(e); setFehler(t); toast && toast(t, "warn"); }
    finally { setLaeuft(false); try { qc.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ } }
  };

  const austreten = async () => {
    const datum = form.austritt || heute;
    setLaeuft(true); setFehler("");
    try {
      const r = await bueroMitFrist(bueroFicheAendern({ sd, maId: fiche.id, felder: { austritt: datum }, mutiere, drole, schreibRechte }), tt(BUERO_FICHE_FRIST));
      if (!r.ok) { setFehler(r.fehler); toast && toast(r.fehler, "warn"); return; }
      toast && toast(`✓ ${fiche.name} · ${tt("Austritt")} ${tag(datum)}`); const kh = await krankAmAustrittHinweis(fiche, datum); if (kh && toast) toast(kh, "warn");
      setOffen(null);
    } catch (e) { const t = fehlerText(e); setFehler(t); toast && toast(t, "warn"); }   // P-2 : un rejet de la porte ne se tait plus
    finally { setLaeuft(false); try { qc.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ } }
  };

  const ficheGesperrt = fiche ? !(darfFicheAendern(drole, fiche) && mutiere) : !anlegen;
  const loeschbar = !!zeile && !zeile.geloescht && darfBueroLoeschen(drole, fiche) && !!mutiere;

  const loeschen = async () => {
    setLaeuft(true); setFehler("");
    try {
      const r = await bueroPersonLoeschen({ sd, zeile, grund: loeschGrund, mutiere, drole, akteur: wer, id: uid() });
      if (!r.ok) { setFehler(r.fehler); return; }
      toast && toast(`✓ ${r.fiche.name} · ${tt("aus dem Büro-Personal gelöscht")}`);
      try { qc.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
      setLoeschGrund(null); setOffen(null);
    } catch (e) { setFehler(klartextBreit(e && e.message ? e.message : String(e))); }
    finally { setLaeuft(false); }
  };
  const wiederherstellen = async (z) => {
    setLaeuft(true); setFehler("");
    try {
      const r = await bueroPersonWiederherstellen({ sd, maId: z.fiche.id, mutiere, drole });
      if (!r.ok) { setFehler(r.fehler); toast && toast(r.fehler, "warn"); return; }
      toast && toast(`✓ ${z.name} · ${tt("wiederhergestellt")}`);
      try { qc.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    } catch (e) { const t = fehlerText(e); setFehler(t); toast && toast(t, "warn"); }   // P-2 : ce bouton vit dans la LISTE — `fehler` ne s'y rend pas, le toast si
    finally { setLaeuft(false); }
  };
  if (qv.isPending && !sichtbar.length) return <section className="sec" data-anker="lohn.buero-personal"><div className="sec-h"><span className="sec-n">{secIkone("👥")}</span><span className="sec-t">{tt("BÜRO-PERSONAL")}</span></div><div className="sec-b"><div className="hint" role="status" data-anker="lohn.buero-personal.laedt">{tt("Wird geladen …")}</div></div></section>;   // 24.12.2026 : die Konten sind unterwegs, also weder « (0) » noch « Noch kein Büro-Personal »
  return (
    <section className="sec" data-anker="lohn.buero-personal">
      <div className="sec-h"><span className="sec-n">{secIkone("👥")}</span>
        <span className="sec-t">{tt("BÜRO-PERSONAL")} (<GeleseneZahl n={zahlOderStrich(sichtbar.length)} quelle={BP_QUELLEN} />)</span>
        <span className="grow" />
        {anlegen && <button className="btn-prim sm no-print" onClick={() => oeffnen(null)}>{tt("+ Büro-Mitarbeiter")}</button>}
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Büro-Personal = jedes Profil mit Dispositions-Rolle (automatisch, aus den Konten gelesen) und Büro-Mitarbeiter ohne Konto. Es erscheint in keinem Baustellen-Ablauf — sein Lohn läuft über Lohn › Büro.")}</div>
        {!anlegen && <div className="hint" role="note">🔒 {tt(FICHE_RECHT_FEHLT)}</div>}
        {!kRecht && <div className="hint" role="note">🔒 {tt(KONDITION_RECHT_FEHLT)}</div>}
        {kStand === "fehler" && <div className="hint rot" role="alert" data-testid="buero-personal-konfig-lesefehler">{tt(KONDITIONEN_LESEFEHLER)}</div>}
        {qv.isError && <div className="hint" role="alert">{tt("Die Dispositions-Konten konnten nicht gelesen werden — die Liste zeigt nur die Büro-Fiches.")}</div>}
        <label className="lbl no-print"><input type="checkbox" checked={ehemalige} onChange={(e) => setEhemalige(e.target.checked)} /> {tt("Ausgetretene zeigen")}</label>
        {darfGeloeschteSehen(drole) && <label className="lbl no-print"><input type="checkbox" checked={geloeschte} onChange={(e) => setGeloeschte(e.target.checked)} /> {tt("Gelöschte anzeigen")}</label>}
        {umstellen && <div className="ln-panel no-print" style={{ marginTop: 8 }} data-anker="lohn.buero-personal.umstellen">
          <div className="ln-panel-t">{tt("Baustelle → Büro umstellen")}</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span data-anker="lohn.buero-personal.umstellen.wer"><JosanWahl className="inp" value={umMa ? String(umMa.id) : ""} aria-label={tt("Baustellen-Mitarbeiter")} onChange={(e) => setUmWer(e.target.value)}>
              <option value="">{tt("Baustellen-Mitarbeiter wählen …")}</option>
              {baustelle.map((m) => <option key={m.id} value={String(m.id)}>{m.name}</option>)}
            </JosanWahl></span>
            {umMa && <EinsatzbereichFeld key={umMa.id} ma={umMa} sd={sd} drole={drole} mutiere={mutiere} toast={toast} className="inp" nachher={() => setUmWer("")} />}
          </div>
          {umMa && !darfFicheAendern(drole, umMa) && <div className="hint" role="note" data-anker="lohn.buero-personal.umstellen.feldsperre">🔒 {tt("Hier nur der Einsatzbereich — die übrigen Felder einer Baustellen-Fiche ändert nur Verwaltung/Administrator.")}</div>}
        </div>}
        {!sichtbar.length
          ? <div className="fns" data-anker="lohn.buero-personal.leer"><LeereListeStattZahl quelle={BP_QUELLEN} leer>{tt("Noch kein Büro-Personal.")}</LeereListeStattZahl></div>
          : <div className="table-scroll ts-karten"><table className={"tbl" + karten(sichtbar.length)}>
            <thead><tr><th>{tt("Name")}</th><th>{tt("Funktion")}</th><th>{tt("Eintritt")}</th><th>{tt("Austritt")}</th><th>{tt("DATEV-PNr.")}</th>
              <th>{tt("Konditionen")}</th><th>{tt("Soll")}</th><th>{tt("Urlaub/J.")}</th>{urlaubRegelTageAn() && <th>{tt("Arbeitstage")}</th>}<th /></tr></thead>
            <tbody>{sichtbar.map((z) => {
              const m = z.fiche || {};
              const k = (m.id && konfig[m.id]) || null;
              const s = bueroSoll(k);
              const { satz: std, ab: stdAb } = bueroStundenlohnAnzeige(sd, m.id, heute);   // K3-FIX-BUERO : wie das Formular
              const kText = m.nichtAbrechnen ? tt("nicht über die App abgerechnet")
                : k && k.modus === "fix" && +k.fixgehalt > 0 ? `${tt("Fixgehalt")} ${euro(+k.fixgehalt)}`
                : std > 0 ? `${tt("Stundenlohn")} ${euro(+std)}/h${giltAb(stdAb, heute)}` : "—";
              return (<tr key={z.key} data-buero-key={z.key}>
                <td data-lbl={tt("Name")}><b>{z.name}</b>{z.profil && <span className="fns"> · {tt("Konto")}</span>}
                  {!z.fiche && <span className="fns"> · {tt("Stammblatt noch leer")}</span>}
                  {z.fiche && istAusgetreten(z.fiche, heute) && <span className="fns"> · {tt("ausgetreten")}</span>}
                  {z.geloescht && <span className="fns" data-anker="lohn.buero-personal.geloescht"> · {tt("gelöscht")} {tag(z.fiche.geloescht.am)} · {z.fiche.geloescht.grund}</span>}</td>
                <td data-lbl={tt("Funktion")}>{z.funktion || "—"}</td>
                <td data-lbl={tt("Eintritt")}>{tag(m.eintritt)}</td>
                <td data-lbl={tt("Austritt")}>{tag(m.austritt)}</td>
                <td data-lbl={tt("DATEV-PNr.")}>{m.datevPersonalnr || "—"}</td>
                <td data-lbl={tt("Konditionen")}>{kText}</td>
                <td data-lbl={tt("Soll")}>{[s.tag && `${s.tag} h/${tt("Tag")}`, s.woche && `${s.woche} h/${tt("Woche")}`, s.monat && `${s.monat} h/${tt("Monat")}`].filter(Boolean).join(" · ") || "—"}</td>
                <td data-lbl={tt("Urlaub/J.")} data-anker="lohn.buero-personal.urlaubtage">{urlaubSaisieFestAn() ? (droitFest(m) == null ? tt(URLAUB_NICHT_ERFASST) : droitFest(m)) : (m.urlaubTage ?? "—")}</td>
                {urlaubRegelTageAn() && (() => { const a = arbeitstageText(m.arbeitstage); return <td data-lbl={tt("Arbeitstage")} data-anker="lohn.buero-personal.arbeitstage-spalte" className={a.standard ? "fns" : undefined}>{a.text}</td>; })()}
                <td className="no-print">{z.geloescht
                  ? <button className="btn-ghost sm" disabled={laeuft || !darfBueroWiederherstellen(drole, z.fiche) || !mutiere}
                    title={darfBueroWiederherstellen(drole, z.fiche) ? "" : tt(WIEDERHERSTELLEN_RECHT_FEHLT)} onClick={() => wiederherstellen(z)}>{tt("Wiederherstellen")}</button>
                  : <button className="btn-ghost sm" data-testid="buero-personal-bearbeiten" disabled={kStand === "liest"}
                    title={kStand === "liest" ? tt(konditionenSperre({ stand: kStand })) : ""} onClick={() => oeffnen(z)}>{tt("Bearbeiten")}</button>}</td>
              </tr>);
            })}</tbody></table></div>}

        {offen && <div className="ln-panel no-print" style={{ marginTop: 12 }} data-anker="lohn.buero-personal.form">
          <div className="ln-panel-t">{offen === "neu" ? tt("Neuer Büro-Mitarbeiter") : `${tt("Büro-Mitarbeiter bearbeiten")} · ${form.name}`}</div>
          {fiche && ficheGesperrt && mutiere && <div className="hint" data-anker="lohn.buero-personal.nur-verwaltung">{tt("Diese Fiche ist keine Büro-Fiche — ihre Felder ändert nur Verwaltung/Administrator.")}</div>}{ausProfil && !fiche && <div className="hint">{tt("E-Mail und Rolle kommen aus dem Konto, der Name ist korrigierbar (nur in der Büro-Fiche). Die Fiche entsteht beim ersten Speichern.")}</div>}
          <div className="fgrid" style={{ marginTop: 8 }}>
            <label>{tt("Name")} *<input className="inp" value={form.name} disabled={ficheGesperrt} title={tt("Pflichtfeld — eine Person entfernen heißt löschen, nicht den Namen leeren.")} onChange={set("name")} />{zeile && zeile.profil && zeile.profil.name && <span className="fns">{tt("Name im Profil:")} {zeile.profil.name}</span>}</label>
            <label>{tt("Funktion im Büro")}<input className="inp" list="bp-funktionen" value={form.bueroFunktion} disabled={ficheGesperrt} onChange={set("bueroFunktion")} /></label>
            <datalist id="bp-funktionen">{[...new Set([...(zeile && zeile.profil ? [DROLE_LABEL[zeile.profil.drole] || zeile.profil.drole] : []), ...FUNKTIONS_VORSCHLAEGE])].map((f) => <option key={f} value={f} />)}</datalist>
            <label>{tt("E-Mail")}<input className="inp" type="email" value={form.email} disabled={ficheGesperrt || ausProfil || !mail}
              title={ausProfil ? tt("aus dem Konto") : mail ? undefined : tt(EMAIL_RECHT_FEHLT)} onChange={set("email")} /></label>
            <label>{tt("Telefon")}<input className="inp" inputMode="tel" value={form.tel} disabled={ficheGesperrt} onChange={set("tel")} /></label>
            <label>{tt("Geburtsdatum")}<DatumFeld className="inp" value={form.geburtstag} disabled={ficheGesperrt} onChange={set("geburtstag")} /></label>
            <label>{tt("Adresse")}<input className="inp" value={form.start} disabled={ficheGesperrt} onChange={set("start")} /></label>
            <label>{tt("Eintritt")}<DatumFeld className="inp" value={form.eintritt} disabled={ficheGesperrt} onChange={set("eintritt")} /></label>
            <label>{tt("Austritt")}<DatumFeld className="inp" value={form.austritt} disabled={ficheGesperrt} onChange={set("austritt")} /></label>
            <label>{tt("DATEV-PNr.")}<input className="inp" inputMode="numeric" maxLength={5} value={form.datevPersonalnr}
              disabled={ficheGesperrt || !pnr} title={pnr ? tt("DATEV-Personalnummer: 1–5 Ziffern, eindeutig") : tt(DATEV_PNR_RECHT_FEHLT)} onChange={set("datevPersonalnr")} /></label>
            <label>{tt("Urlaubsanspruch (Tage/Jahr)")}<ZahlFeld className="inp" nachkomma={1} min="0" max="60" value={form.urlaubTage} placeholder={urlaubSaisieFestAn() ? (fiche && droitFest(fiche) != null ? String(droitFest(fiche)) : tt(URLAUB_NICHT_ERFASST)) : undefined} disabled={ficheGesperrt} onGueltig={gueltig("urlaubTage")} onChange={set("urlaubTage")} /></label>
          </div>
          {urlaubRegelTageAn() && <ArbeitstageKaesten wert={form.arbeitstage} disabled={ficheGesperrt}
            onChange={(v) => setForm({ ...form, arbeitstage: v })} />}
          {fiche && umstellen && <div style={{ marginTop: 8 }}><span className="fns">{tt("Einsatzbereich")} </span><EinsatzbereichFeld key={fiche.id} ma={fiche} sd={sd} drole={drole} mutiere={mutiere} toast={toast} className="inp" nachher={() => setOffen(null)} /></div>}
          <label className="lbl" style={{ marginTop: 8 }}><input type="checkbox" checked={!!form.nichtAbrechnen} disabled={ficheGesperrt} onChange={set("nichtAbrechnen")} /> {tt("nicht über die App abrechnen (z. B. Test-, System- oder Inhaber-Konto)")}</label>
          {kRecht && !!kSperre && <div className="hint rot" role="alert" data-anker="lohn.buero-personal.konditionen-sperre">🔒 {tt(kSperre)}</div>}
          <div className="fgrid" style={{ marginTop: 8 }}>
            <label>{tt("Modus")}
              <JosanWahl className="inp" value={form.modus} disabled={!konditionen} onChange={set("modus")}>
                <option value="fix">{tt("Fixgehalt (monatlich)")}</option>
                <option value="stunden">{tt("Stundenlohn (Grundlohn)")}</option>
              </JosanWahl></label>
            {form.modus === "fix"
              ? <label>{tt("Fixgehalt (€/Monat)")}<ZahlFeld className="inp" geld value={form.fixgehalt} disabled={!konditionen} onGueltig={gueltig("fixgehalt")} onChange={set("fixgehalt")} /></label>
              : <label>{tt("Stundenlohn (€/h)")}<ZahlFeld className="inp" punktIstDezimal value={form.stundenlohn} disabled={!konditionen} onGueltig={gueltig("stundenlohn")} onChange={set("stundenlohn")} />{form.stundenlohnAb && <span className="hint" data-anker="lohn.buero-personal.satz-ab">{tt("gilt ab")} {tag(form.stundenlohnAb)}</span>}</label>}
            <label>{tt("Soll Tag (h)")}<ZahlFeld className="inp" punktIstDezimal value={form.stundenTag} disabled={!konditionen} onGueltig={gueltig("stundenTag")} onChange={set("stundenTag")} /></label>
            <label>{tt("Soll Woche (h)")}<ZahlFeld className="inp" punktIstDezimal value={form.stundenWoche} disabled={!konditionen} onGueltig={gueltig("stundenWoche")} onChange={set("stundenWoche")} /></label>
            <label>{tt("Soll Monat (h)")}<ZahlFeld className="inp" punktIstDezimal value={form.stundenMonat} disabled={!konditionen} onGueltig={gueltig("stundenMonat")} onChange={set("stundenMonat")} /></label>
          </div>
          {fehler && <div className="hint" role="alert">{fehler}</div>}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
            <button className="btn-prim" disabled={laeuft || (ficheGesperrt && !konditionen)} onClick={speichern}
              title={ficheGesperrt && !konditionen ? tt(FICHE_RECHT_FEHLT) : ""} {...(unlesbar ? { disabled: true, title: tt(ZAHL_UNLESBAR) } : {})}>
              {laeuft ? tt("Speichert …") : offen === "neu" ? tt("Anlegen") : tt("Speichern")}</button>
            {fiche && !ficheGesperrt && <button className="btn-ghost" disabled={laeuft}
              title={tt("Setzt das Austrittsdatum (leer = heute). Die Fiche bleibt, der letzte Monat wird abgerechnet.")}
              onClick={austreten}>{tt("Austreten")}</button>}
            {loeschbar && loeschGrund === null && <button className="btn-ghost" disabled={laeuft} onClick={() => setLoeschGrund("")}
              title={tt("Weiche Löschung: die Person verschwindet aus dem Büro-Personal und ab diesem Monat aus dem Büro-Lohn; wiederherstellbar.")}>{tt("Löschen")}</button>}
            <button className="btn-ghost" disabled={laeuft} onClick={() => setOffen(null)}>{tt("Abbrechen")}</button>
          </div>
          {loeschbar && loeschGrund !== null && <div className="hint" role="group" data-anker="lohn.buero-personal.loeschen" style={{ marginTop: 8 }}>
            <label>{tt("Grund der Löschung")} *<input className="inp" value={loeschGrund} onChange={(e) => setLoeschGrund(e.target.value)} /></label>
            {ausProfil && <div className="fns">{tt("Nur die Büro-Fiche wird gelöscht — das Konto und das Profil bleiben unverändert.")}</div>}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
              <button className="btn-prim sm" disabled={laeuft || !loeschGrund.trim()} title={loeschGrund.trim() ? "" : tt(LOESCH_GRUND_FEHLT)} onClick={loeschen}>{tt("Löschen bestätigen")}</button>
              <button className="btn-ghost sm" disabled={laeuft} onClick={() => setLoeschGrund(null)}>{tt("Abbrechen")}</button>
            </div>
          </div>}
        </div>}
      </div>
    </section>
  );
}
