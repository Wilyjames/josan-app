// ============================================================
//  11.11.2026 · M2 — L'AUDIT-MAPPE EN PARCOURS GUIDÉ (interrupteur
//  `audit:parcours_gefuehrt`, AUS par défaut ; fiche :
//  docs/schalter/audit-parcours-gefuehrt.md).
//
//  Le propriétaire : « l'Audit-Mappe est actuellement vide et l'entrée
//  commence par un titre à saisir. Je proposerais un démarrage guidé ».
//  Six pas, dans l'ordre de celui qui prépare un contrôle :
//   ① UMFANG       type d'audit, période, client, exigences DB → le titre se
//                  propose tout seul (modifiable) ; écrit `anlegen` /
//                  `rahmenSetzen` (même magasin, même clé).
//   ② BAUSTELLEN   les chantiers de la période, cochés par défaut ; écrit
//                  `umfangSetzen` (la même porte que l'écran classique).
//   ③ NACHWEISE    ce que les sources de l'app prouvent déjà, rangé avant /
//                  pendant / après le chantier (`QM_PHASEN`) ; rien n'est
//                  recopié, tout est relu ; la main ne complète que ce qu'aucune
//                  source n'a mesuré (`befundSetzen`, comme l'écran classique).
//   ④ LÜCKEN       ce qui manque, par chantier et par exigence DB.
//   ⑤ KORREKTUREN  une Nichtkonformität (origine « Audit ») et une mesure avec
//                  responsable et échéance par manque — par les portes du
//                  registre (`erfassen`, `massnahmeHinzufuegen`,
//                  `korrekturMelden`, `wirksamkeitPruefen`). « Erledigt » sans
//                  preuve d'efficacité se dit « erledigt, Wirksamkeit offen ».
//   ⑥ PRÜFMAPPE    le dossier : résumé, indicateurs (`auditKennzahlen`),
//                  preuves, corrections.
//
//  AUCUN DROIT NEUF. L'écriture de la Mappe demande `audit_mappe`, comme
//  l'écran classique ; celle du registre demande les domaines du registre,
//  et c'est le registre qui garde sa porte (`torWache`). L'écran ne recopie
//  aucune liste de profils.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { tt } from "../../../i18n.js";
import { darfSchreiben, SCHREIB_BEREICHE } from "../../../lib/roles.js";
import { anzeigeTag, berlinTag, berlinZeit, isoTageLesbar } from "../../../lib/dates.js";
import { clean } from "../../../lib/format.js"; import { fixGros3An, verantwortlichNachId } from "../../../lib/fixGros31208.js";   /* M3 08.12 gros-3 n°7/n°8 (projekte:fix_gros3_1208, AUS = comme avant) */
import { MAILLON_STAND, luecken, mappeFuerPaket } from "../../../lib/audit/auditMappe.js";
import { DB_ANFORDERUNGEN } from "../../../lib/audit/db-anforderungen.js";
import { nichtkonformitaetenRepository as REGISTER, NK_QK } from "../../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../../lib/audit/nkGelesen1226.js";
import {
  auditMappeRepository as MAGASIN, AUDIT_MAPPE_QK, AUDIT_MAPPE_BEREICH, AUDIT_ARTEN,
} from "../../../data/repositories/auditMappe.js";
import { projekteRepository } from "../../projekte/repository.js";
import { mappeQuellenLaden } from "../mappeQuellen.js";
import { NK_BEREICH } from "../rechte.js";
import {
  PARCOURS_SCHRITTE, titelVorschlag, parcoursBaustellen, baustellenDerPeriode, kettenFuerMappe,
  nachweiseNachPhase, lueckenJeAnforderung, lueckeRef, korrekturFuer, korrekturStand, lebendeMassnahme,
  wirksamkeitsNachweis, NACHWEIS_ART, parcoursKennzahlen, paketLaeufeAus, mappeNkIds, korrekturZuweisen, massnahmeVorschlag,
} from "../parcours.js";
import { KennzahlenListe } from "./AuditKennzahlen.jsx";

const STAND_WORT = {
  [MAILLON_STAND.DA]: "vorhanden",
  [MAILLON_STAND.FEHLT]: "fehlt",
  [MAILLON_STAND.UNGEMESSEN]: "nicht gemessen",
};
const KORREKTUR_KLASSE = {
  keine: "amp-stand amp-stand-nicht_gemessen", ohne_massnahme: "amp-stand amp-stand-fehlt",
  offen: "amp-stand amp-stand-fehlt", erledigt: "amp-stand amp-stand-nicht_gemessen",
  wirksam: "amp-stand amp-stand-vorhanden", nicht_wirksam: "amp-stand amp-stand-fehlt",
  geschlossen: "amp-stand amp-stand-vorhanden",
};

function Stand({ stand, kurz = null, anker = null }) {
  return (
    <span className={`amp-stand amp-stand-${stand}`} data-anker={anker} data-stand={stand}>
      {tt(kurz || STAND_WORT[stand] || "nicht gemessen")}
    </span>
  );
}

function KorrekturPille({ stand }) {
  return (
    <span className={KORREKTUR_KLASSE[stand.code] || "amp-stand"} data-anker="parcours.korrektur.stand"
      data-korrektur={stand.code}>{tt(stand.wort)}</span>
  );
}

const leerRahmen = () => ({ art: "auftraggeber", von: "", bis: "", kunde: "", anforderungen: [] });
const rahmenAusMappe = (m) => ({
  art: (m && m.rahmen && m.rahmen.art) || "",
  von: (m && m.auswahl && m.auswahl.zeitraum && m.auswahl.zeitraum.von) || "",
  bis: (m && m.auswahl && m.auswahl.zeitraum && m.auswahl.zeitraum.bis) || "",
  kunde: (m && m.auswahl && m.auswahl.kunde) || "",
  anforderungen: (m && m.rahmen && m.rahmen.anforderungen) || [],
});
const neuerRuf = () => "r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36);

export default function AuditParcours({ drole = "", schreibRechte = null, onGehZu = null, Klassisch = null, heute = null, anfangsSchritt = null, mitarbeiter = null }) {
  const qc = useQueryClient();
  const mappenQ = useQuery({ queryKey: AUDIT_MAPPE_QK, queryFn: () => MAGASIN.liste() });
  const projekteQ = useQuery({ queryKey: ["projekte"], queryFn: () => projekteRepository.liste() });
  const quellenQ = useQuery({ queryKey: ["audit", "mappe-quellen"], queryFn: mappeQuellenLaden });
  const nkQ = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() });
  const quellen = quellenQ.data || null;
  const nks = nkQ.isError ? null : (Array.isArray(nkQ.data) ? nkQ.data : null);
  const tag = heute || berlinTag(new Date());

  const [gewaehlt, setGewaehlt] = useState("");
  const [neu, setNeu] = useState(false);
  const [schritt, setSchritt] = useState(anfangsSchritt);   // `anfangsSchritt` : bancs de rendu (un rendu statique ne clique pas)
  const [ausfuehrlich, setAusfuehrlich] = useState(false);
  const [rahmenForm, setRahmenForm] = useState(null);   // null : ce que la Mappe porte
  const [titel, setTitel] = useState("");
  const [titelBeruehrt, setTitelBeruehrt] = useState(false);
  const [wahl, setWahl] = useState(null);                // null : le choix par défaut
  const [lueckenSicht, setLueckenSicht] = useState("baustelle");
  const [zuweisung, setZuweisung] = useState({});
  const [wirk, setWirk] = useState({});
  const [busy, setBusy] = useState(false);
  const [meldung, setMeldung] = useState("");
  const rufe = useRef({});

  const darf = darfSchreiben(AUDIT_MAPPE_BEREICH, drole, schreibRechte);
  const darfNkZuweisen = darfSchreiben(NK_BEREICH.melden, drole, schreibRechte) && darfSchreiben(NK_BEREICH.massnahme, drole, schreibRechte);
  const darfNkMelden = darfSchreiben(NK_BEREICH.massnahme, drole, schreibRechte);
  const darfNkPruefen = darfSchreiben(NK_BEREICH.bearbeiten, drole, schreibRechte);
  const grund = darf ? "" : `${tt("Dein Profil darf in diesem Bereich nicht schreiben")}: ${tt(SCHREIB_BEREICHE[AUDIT_MAPPE_BEREICH].label)}`;

  const mappen = Array.isArray(mappenQ.data) ? mappenQ.data : null;
  const mappe = neu || !mappen ? null : (mappen.find((m) => m.id === gewaehlt) || mappen[0] || null);
  const darfHier = darf && !!mappe && !mappe.zurueckgezogen;   const grundGeste = !darf ? grund : (mappe && mappe.zurueckgezogen ? `${tt("Zurückgezogen")}: ${mappe.zurueckgezogen.grund}` : !mappe ? tt("Noch keine Audit-Mappe angelegt.") : "");   // B10 (15.11.2026) : un bouton qui refuse dit pourquoi — banc src/__tests__/audit-knopf-ohne-grund.test.js ; mot pour mot les deux phrases deja a l ecran de ce meme fichier (l.301 {grund} et l.303 Zurueckgezogen: grund). NAV37 5.3 (15.11.2026, RENDU 4ugh ; VERDICT M4 mpje) : le trou du cas « darf, mais pas de Mappe » est bouche — phrase deja a l ecran de ce meme fichier (l.306). MESURE : au bouton parcours.baustelle (l.395) ce cas est INATTEIGNABLE, sa section est gardee par « aktiv === 2 && mappe » (l.378) ; a parcours.anforderung (l.352) il l etait deja car !darf y donne grund. Le trou est donc bouche par precaution, pour que grundGeste soit total si la garde de la section changeait un jour.
  const projekte = projekteQ.isError ? null : (Array.isArray(projekteQ.data) ? projekteQ.data : undefined);
  const baustellen = useMemo(() => parcoursBaustellen(projekte, quellen), [projekte, quellen]);
  const kunden = useMemo(() => [...new Set((baustellen || []).map((b) => b.kunde).filter(Boolean))].sort(), [baustellen]);

  const rahmen = rahmenForm || (mappe ? rahmenAusMappe(mappe) : leerRahmen()); const rahmen6 = fixGros3An() && mappe ? rahmenAusMappe(mappe) : rahmen;   // gros-3 n°7 : la Prüfmappe dit le cadre ENREGISTRÉ, jamais une saisie non sauvée
  const artWort = AUDIT_ARTEN[rahmen.art] || "";
  const titelEffektiv = mappe ? mappe.titel : (titelBeruehrt ? titel : titelVorschlag({ artWort, von: rahmen.von, bis: rahmen.bis, kunde: rahmen.kunde }));
  const verkehrt = !!(rahmen.von && rahmen.bis && rahmen.von > rahmen.bis);

  const ketten = useMemo(() => kettenFuerMappe({ mappe, baustellen, quellen, heute: tag }), [mappe, baustellen, quellen, tag]);
  const lueckenListe = useMemo(() => luecken(ketten), [ketten]);
  const nachweise = useMemo(() => nachweiseNachPhase(ketten), [ketten]);
  // Le « Von » choisit les chantiers, il ne coupe pas leurs jours (REV-AUDIT 9) :
  // sans cette phrase, « 118 von 118 Tagen » se lit comme la période choisie.
  const zeitBis = mappe && mappe.auswahl && mappe.auswahl.zeitraum && mappe.auswahl.zeitraum.bis;
  const zaehlSatz = mappe ? <p className="amp-satz" data-anker="parcours.zaehlzeit">{tt("Gezählt sind alle Einsatztage je Baustelle seit ihrem Beginn bis")} {anzeigeTag(zeitBis && zeitBis < tag ? zeitBis : tag)}{tt(", auch vor dem Beginn des gewählten Zeitraums.")}</p> : null;
  const paket = useMemo(() => (mappe ? mappeFuerPaket({ umfang: mappe.umfang, ketten }) : null), [mappe, ketten]);
  const bericht = useMemo(() => (mappe ? parcoursKennzahlen({
    nks, ids: nks ? mappeNkIds(nks, mappe) : null,
    zeitraum: (mappe.auswahl && mappe.auswahl.zeitraum) || null,
    ziel: { art: "auditmappe", id: mappe.id, bezeichnung: mappe.titel }, mehr: { paketLaeufe: paketLaeufeAus([mappe]) },
  }) : null), [mappe, nks]);

  const mitUmfang = !!(mappe && mappe.umfang);
  const aktiv = schritt || (!mappe ? 1 : mitUmfang ? 3 : 1);
  const erreichbar = (n) => n === 1 || (n === 2 && !!mappe) || (n > 2 && mitUmfang);

  const kandidaten = useMemo(() => {
    const periode = baustellenDerPeriode(baustellen, rahmen);
    const da = new Set(periode.map((b) => b.aNummer));
    const ausMappe = (mappe ? mappe.baustellen : []).filter((b) => !da.has(b.aNummer));
    return [...periode, ...ausMappe];
  }, [baustellen, rahmen, mappe]);
  const gewaehlteANr = wahl || (mappe && mappe.baustellen.length
    ? mappe.baustellen.map((b) => b.aNummer)
    : kandidaten.map((b) => b.aNummer));

  const tun = async (fn) => {
    setBusy(true);
    setMeldung("");
    try {
      const r = await fn();
      if (r && r.refus) setMeldung(tt(r.refus.text));
      qc.invalidateQueries({ queryKey: ["audit", "mappe-quellen"] }).catch(() => {});
      await Promise.all([qc.invalidateQueries({ queryKey: AUDIT_MAPPE_QK }), qc.invalidateQueries({ queryKey: NK_QK })]);
      return r;
    } catch (e) {
      setMeldung(klartextBreit(tt("Nicht gespeichert") + ": " + String((e && e.message) || e)));
      return null;
    } finally { setBusy(false); }
  };

  const mappeWechseln = (id) => {
    setGewaehlt(id); setNeu(false); setSchritt(null); setRahmenForm(null); setWahl(null);
    setTitel(""); setTitelBeruehrt(false); setAusfuehrlich(false); setMeldung("");
  };
  const neuesAudit = () => {
    setNeu(true); setSchritt(1); setRahmenForm(leerRahmen()); setWahl(null);
    setTitel(""); setTitelBeruehrt(false); setAusfuehrlich(false); setMeldung("");
  };
  const setzeRahmen = (feld, wert) => setRahmenForm({ ...rahmen, [feld]: wert });
  const anforderungUmschalten = (code) => setzeRahmen("anforderungen",
    rahmen.anforderungen.includes(code) ? rahmen.anforderungen.filter((c) => c !== code) : [...rahmen.anforderungen, code].sort());

  // ① — la Mappe naît ici (ou reçoit son cadre), puis le pas 2.
  const umfangWeiter = async () => {
    if (!mappe) {
      const r = await tun(() => MAGASIN.anlegen({ titel: titelEffektiv, rahmen: { art: rahmen.art, anforderungen: rahmen.anforderungen } }));
      if (r && r.mappe) { setGewaehlt(r.mappe.id); setNeu(false); setSchritt(2); }
      return;
    }
    if (darfHier) {
      const r = await tun(() => MAGASIN.rahmenSetzen({ id: mappe.id, basis: mappe.version, art: rahmen.art, anforderungen: rahmen.anforderungen }));
      if (!r || r.refus) return;
    }
    setSchritt(2);
  };

  // ② — le périmètre, par la porte de l'écran classique.
  const umfangFestlegen = async () => {
    const r = await tun(() => MAGASIN.umfangSetzen({
      id: mappe.id, basis: mappe.version, baustellen: baustellen || [],
      auswahl: {
        zeitraum: rahmen.von || rahmen.bis ? { von: rahmen.von || null, bis: rahmen.bis || null } : null,
        kunde: rahmen.kunde, aNummern: gewaehlteANr,
      },
      clientRequestId: (rufe.current.umfang = rufe.current.umfang || neuerRuf()),
    }));
    if (r && !r.refus) { delete rufe.current.umfang; setWahl(null); setSchritt(3); }
  };

  // ⑤ — une correction par manque, par les portes du registre.
  const zuweisen = async (l) => {
    const ref = lueckeRef(mappe.id, l.aNummer, l.glied);
    const f0 = { text: massnahmeVorschlag(l), verantwortlich: "", frist: "", ...(zuweisung[ref] || {}) }; const vId = fixGros3An() && (mitarbeiter || []).length ? verantwortlichNachId(mitarbeiter, f0.verantwortlich) : null; const f = vId ? { ...f0, verantwortlich: vId.name, verantwortlichId: vId.verantwortlichId } : f0;   // gros-3 n°8 : sous la clé, la personne de l'annuaire (par ID)
    const r = await tun(() => korrekturZuweisen({
      register: REGISTER, mappe, luecke: l, nks, ...f,
      ruf: (rufe.current[ref] = rufe.current[ref] || neuerRuf()),
    }));
    if (r && !r.refus) { delete rufe.current[ref]; setZuweisung((z) => { const n = { ...z }; delete n[ref]; return n; }); }
  };
  const erledigtMelden = (nk) => {
    const m = lebendeMassnahme(nk);
    if (!m) return null;
    return tun(() => REGISTER.korrekturMelden({ id: nk.id, massnahmeId: m.id, text: "" }));
  };
  const wirksamkeitFesthalten = async (nk) => {
    const w = wirk[nk.id] || {};
    const n = wirksamkeitsNachweis({ ...w, heute: tag });
    if (n.refus) { setMeldung(tt(n.refus)); return; }
    const r = await tun(() => REGISTER.wirksamkeitPruefen({ id: nk.id, wirksam: w.wirksam === "ja", nachweis: n.nachweis, text: n.text }));
    if (r && !r.refus) setWirk((x) => { const y = { ...x }; delete y[nk.id]; return y; });
  };

  if (mappenQ.isError) {
    return (
      <div className="amp" data-anker="auditmappe.schirm">
        <div className="amp-stumm" data-anker="auditmappe.ungelesen">
          <b>{tt("Audit-Mappe")}</b> <em>{tt("nicht gelesen")}</em>
        </div>
      </div>
    );
  }
  if (!mappen) {
    return (
      <div className="amp" data-anker="auditmappe.schirm">
        <p className="amp-leer" data-anker="auditmappe.laedt">{tt("Wird geladen …")}</p>
      </div>
    );
  }

  if (ausfuehrlich && mappe && Klassisch) {
    return (
      <div className="amp" data-anker="parcours.ausfuehrlich">
        <div className="amp-gesten">
          <button type="button" className="amp-btn amp-btn-stark" data-anker="parcours.zurueck-zum-parcours"
            onClick={() => setAusfuehrlich(false)}>{tt("Zurück zum geführten Audit")}</button>
        </div>
        <Klassisch drole={drole} schreibRechte={schreibRechte} onGehZu={onGehZu} anfangsId={mappe.id} />
      </div>
    );
  }

  const kopfZahl = (wert, klasse, wort, anker) => (
    <><span className={`amp-z ${klasse}`} data-anker={anker}>{wert}</span><span>{tt(wort)}</span></>
  );

  return (
    <div className="amp" data-anker="auditmappe.schirm" data-parcours="ein">
      <header className="amp-kopf" data-anker="auditmappe.kopf">
        <h3 className="amp-h3">
          {tt("Audit-Mappe")}
          <span className="amp-info" tabIndex={0} role="note"
            title={tt("Geführt in sechs Schritten: Umfang, Baustellen, Nachweise übernehmen, Lücken, Korrekturen zuweisen, Prüfmappe. Eine erledigte Korrektur gilt erst mit Nachweis der Wirksamkeit als wirksam.")}>
            ⓘ
          </span>
        </h3>
        {mappen.length
          ? <JosanWahl className="amp-inp" value={mappe ? mappe.id : ""} data-anker="auditmappe.wahl"
            aria-label={tt("Audit-Mappe")} onChange={(e) => mappeWechseln(e.target.value)}>
            {neu ? <option value="">{tt("Neues Audit")}</option> : null}
            {mappen.map((m) => <option key={m.id} value={m.id}>{m.titel}</option>)}
          </JosanWahl>
          : null}
        {mappe ? <span className="amp-version" data-anker="auditmappe.version">{tt("Version")} {mappe.version}</span> : null}
      </header>

      <div className="amp-gesten" data-anker="parcours.gesten">
        {darf && !neu
          ? <button type="button" className="amp-btn" data-anker="parcours.neu" disabled={busy} onClick={neuesAudit}>{tt("Neues Audit")}</button>
          : null}
        {mappe && Klassisch
          ? <button type="button" className="amp-btn" data-anker="parcours.ausfuehrlich.oeffnen"
            onClick={() => setAusfuehrlich(true)}>{tt("Ausführliche Ansicht")}</button>
          : null}
      </div>

      {meldung ? <p className="amp-warn" role="alert" data-anker="auditmappe.meldung">{meldung}</p> : null}
      {!darf ? <p className="amp-leer" data-anker="auditmappe.nurlesen">{grund}</p> : null}
      {mappe && mappe.zurueckgezogen
        ? <p className="amp-warn" data-anker="auditmappe.zurueckgezogen">{tt("Zurückgezogen")}: {mappe.zurueckgezogen.grund}</p>
        : null}

      {!mappe && !darf
        ? <p className="amp-leer" data-anker="auditmappe.leer">{tt("Noch keine Audit-Mappe angelegt.")}</p>
        : <>
          <nav aria-label={tt("Schritte")} className="amp-gesten" data-anker="parcours.schritte">
              {PARCOURS_SCHRITTE.map((s) => (
                  <button key={s.code} type="button" className={`amp-btn${aktiv === s.n ? " amp-btn-stark" : ""}`}
                    data-anker="parcours.schritt" data-schritt={s.code} aria-current={aktiv === s.n ? "step" : undefined}
                    disabled={!erreichbar(s.n)} title={erreichbar(s.n) ? undefined : tt(s.n === 2 ? "Erst den Umfang festlegen" : "Erst die Baustellen festlegen")}
                    onClick={() => setSchritt(s.n)}>
                    <span className="amp-n" aria-hidden="true">{s.n}</span> {tt(s.wort)}
                  </button>
              ))}
          </nav>

          {aktiv === 1
            ? <section className="amp-teil" data-anker="parcours.umfang">
              <h4 className="amp-h4"><span className="amp-n" aria-hidden="true">1</span>{tt("Umfang")}</h4>
              <p className="amp-satz">{tt("Welches Audit, für welchen Zeitraum, nach welchen Anforderungen? Der Titel ergibt sich daraus und bleibt änderbar.")}</p>
              <div className="amp-felder">
                <label className="amp-feld"><span>{tt("Art des Audits")}</span>
                  <JosanWahl className="amp-inp" value={rahmen.art} disabled={!(mappe ? darfHier : darf)} data-anker="parcours.umfang.art"
                    onChange={(e) => setzeRahmen("art", e.target.value)}>
                    <option value="">{tt("Bitte wählen")}</option>
                    {Object.entries(AUDIT_ARTEN).map(([k, w]) => <option key={k} value={k}>{tt(w)}</option>)}
                  </JosanWahl>
                </label>
                <label className="amp-feld"><span>{tt("Von")}</span>
                  <DatumFeld className="amp-inp" value={rahmen.von} disabled={!(mappe ? darfHier : darf)} onChange={(e) => setzeRahmen("von", e.target.value)} />
                </label>
                <label className="amp-feld"><span>{tt("Bis")}</span>
                  <DatumFeld className="amp-inp" value={rahmen.bis} disabled={!(mappe ? darfHier : darf)} onChange={(e) => setzeRahmen("bis", e.target.value)} />
                </label>
                <label className="amp-feld"><span>{tt("Kunde")}</span>
                  <JosanWahl className="amp-inp" value={rahmen.kunde} disabled={!(mappe ? darfHier : darf)} onChange={(e) => setzeRahmen("kunde", e.target.value)}>
                    <option value="">{tt("Alle")}</option>
                    {kunden.map((k) => <option key={k} value={k}>{k}</option>)}
                  </JosanWahl>
                </label>
              </div>
              <details className="amp-versionen" data-anker="parcours.umfang.anforderungen">
                <summary data-anker="parcours.umfang.anforderungen.oeffnen">{tt("Anforderungen der DB")} · {rahmen.anforderungen.length ? rahmen.anforderungen.join(", ") : tt("alle")}</summary>
                <ul className="amp-liste">
                  {DB_ANFORDERUNGEN.map((a) => {
                    const an = rahmen.anforderungen.includes(a.code);
                    return (
                      <li key={a.code}>
                        <button type="button" className="amp-bs-kopf" aria-pressed={an} data-anker="parcours.anforderung" data-code={a.code} title={grundGeste}
                          disabled={!(mappe ? darfHier : darf)} onClick={() => anforderungUmschalten(a.code)}>
                          <span className={`amp-stand amp-stand-${an ? "vorhanden" : "nicht_gemessen"}`}>{an ? "✓" : "–"}</span>
                          <b>{a.code}</b> <span className="amp-glied-t">{tt(a.anforderung)}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </details>
              <label className="amp-feld"><span>{tt("Titel")}</span>
                <input className="amp-inp" value={titelEffektiv} data-anker="parcours.umfang.titel" aria-label={tt("Titel")}
                  disabled={!!mappe || !darf} onChange={(e) => { setTitelBeruehrt(true); setTitel(e.target.value); }} />
              </label>
              {verkehrt ? <p className="amp-warn" data-anker="parcours.umfang.verkehrt">{tt("Von liegt nach Bis")}</p> : null}
              <div className="amp-gesten">
                <button type="button" className="amp-btn amp-btn-stark" data-anker="parcours.weiter"
                  disabled={busy || verkehrt || (!mappe && (!darf || !clean(titelEffektiv)))}
                  title={busy ? tt("Wird gespeichert …") : verkehrt ? tt("Von liegt nach Bis") : !mappe && !clean(titelEffektiv) ? tt("Zuerst einen Titel eingeben") : undefined}
                  onClick={umfangWeiter}>
                  {tt(mappe ? "Weiter zu den Baustellen" : "Audit anlegen und weiter")}
                </button>
              </div>
            </section>
            : null}

          {aktiv === 2 && mappe
            ? <section className="amp-teil" data-anker="parcours.baustellen">
              <h4 className="amp-h4"><span className="amp-n" aria-hidden="true">2</span>{tt("Baustellen")}</h4>
              <p className="amp-satz">
                {rahmen.von || rahmen.bis ? `${tt("Zeitraum")}: ${rahmen.von ? anzeigeTag(rahmen.von) : "…"} – ${rahmen.bis ? anzeigeTag(rahmen.bis) : "…"}` : tt("Ohne Zeitraum: alle Baustellen.")}
                {rahmen.kunde ? ` · ${tt("Kunde")}: ${rahmen.kunde}` : ""}
              </p>
              {baustellen === undefined ? <p className="amp-leer" data-anker="parcours.baustellen.laedt">{tt("Wird geladen …")}</p> : null}
              {baustellen === null ? <p className="amp-stumm" data-anker="auditmappe.projekte.ungelesen">{tt("Projekte")} · {tt("nicht gelesen")}</p> : null}
              {Array.isArray(baustellen) && !kandidaten.length
                ? <p className="amp-leer" data-anker="parcours.baustellen.keine">{tt("Für diesen Umfang wurde keine Baustelle gefunden.")}</p>
                : null}
              <ul className="amp-liste">
                {kandidaten.map((b) => {
                  const an = gewaehlteANr.includes(b.aNummer);
                  return (
                    <li key={b.aNummer} className="amp-bs">
                      <button type="button" className="amp-bs-kopf" aria-pressed={an} data-anker="parcours.baustelle" data-anummer={b.aNummer} title={grundGeste}
                        disabled={!darfHier}
                        onClick={() => setWahl(an ? gewaehlteANr.filter((x) => x !== b.aNummer) : [...gewaehlteANr, b.aNummer])}>
                        <span className={`amp-stand amp-stand-${an ? "vorhanden" : "nicht_gemessen"}`}>{an ? "✓" : "–"}</span>
                        <b className="amp-bs-t">{b.aNummer}{b.name && b.name !== b.aNummer ? " · " + b.name : ""}</b>
                        <span className="amp-herkunft">{[b.kunde, b.von || b.bis ? `${b.von ? anzeigeTag(b.von) : "…"} – ${b.bis ? anzeigeTag(b.bis) : "…"}` : null].filter(Boolean).join(" · ")}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {darfHier
                ? <div className="amp-gesten">
                  <button type="button" className="amp-btn" data-anker="parcours.baustellen.alle" onClick={() => setWahl(kandidaten.map((b) => b.aNummer))}>{tt("Alle")}</button>
                  <button type="button" className="amp-btn" data-anker="parcours.baustellen.keine-wahl" onClick={() => setWahl([])}>{tt("Keine")}</button>
                  <button type="button" className="amp-btn amp-btn-stark" data-anker="parcours.baustellen.festlegen"
                    disabled={busy || !gewaehlteANr.length || !Array.isArray(baustellen) || verkehrt}
                    title={!gewaehlteANr.length ? tt("Mindestens eine Baustelle wählen") : busy ? tt("Wird gespeichert …") : undefined}
                    onClick={umfangFestlegen}>
                    {tt("Umfang festlegen und Nachweise übernehmen")} ({gewaehlteANr.length})
                  </button>
                </div>
                : null}
            </section>
            : null}

          {aktiv === 3 && mitUmfang
            ? <section className="amp-teil" data-anker="parcours.nachweise">
              <h4 className="amp-h4"><span className="amp-n" aria-hidden="true">3</span>{tt("Nachweise übernehmen")}</h4>
              <p className="amp-satz">{tt("Was die App schon belegt, wird übernommen — vor, auf und nach der Baustelle. Von Hand wird nur ergänzt, was keine Quelle gemessen hat.")}</p>{zaehlSatz}
              <div className="amp-summe amp-summe-gross" data-anker="parcours.nachweise.summe">
                {kopfZahl(nachweise.summe.gemessen, "amp-z-da", "aus den Quellen übernommen", "parcours.nachweise.gemessen")}
                {kopfZahl(nachweise.summe.hand, "", "von Hand", "parcours.nachweise.hand")}
                {kopfZahl(nachweise.summe.offen, "amp-z-stumm", "noch offen", "parcours.nachweise.offen")}
              </div>
              {!quellen ? <p className="amp-stumm" data-anker="parcours.nachweise.quellen-laden">{tt("Die Quellen werden gelesen …")}</p> : null}
              <ul className="amp-baustellen">
                {nachweise.baustellen.map((k) => (
                  <li key={k.aNummer} className="amp-bs" data-anker="parcours.nachweise.baustelle" data-anummer={k.aNummer}>
                    <details open={nachweise.baustellen.length === 1}>
                      <summary className="amp-bs-kopf">
                        <b className="amp-bs-t">{k.aNummer}{k.baustelle && k.baustelle !== k.aNummer ? " · " + k.baustelle : ""}</b>
                        <span className="amp-summe">
                          <span className="amp-z amp-z-da">{k.da}</span>
                          <span className="amp-z amp-z-fehlt">{k.fehlt}</span>
                          <span className="amp-z amp-z-stumm">{k.ungemessen}</span>
                        </span>
                      </summary>
                      <div className="amp-bs-inhalt">
                        {k.phasen.map((p) => (
                          <div key={p.code} data-anker="parcours.phase" data-phase={p.code}>
                            <b className="amp-gleis-t">{tt(p.wort)}</b>
                            <ol className="amp-glieder">
                              {p.glieder.map((g) => (
                                <li key={g.code} className="amp-glied" data-anker="parcours.glied" data-glied={g.code}>
                                  <span className="amp-glied-t">{tt(g.wort)}</span>
                                  <Stand stand={g.stand} kurz={g.kurz} />
                                  {g.herkunft ? <span className="amp-herkunft">{tt(g.herkunft === "hand" ? "von Hand" : "übernommen")}</span> : null}
                                  {g.hinweis ? <span className="amp-herkunft">{isoTageLesbar(g.hinweis)}</span> : null}
                                  {darfHier && g.herkunft !== "gemessen"
                                    ? <JosanWahl className="amp-inp amp-inp-klein" value={g.stand} disabled={busy}
                                      data-anker="parcours.glied.setzen" aria-label={tt(g.wort)}
                                      onChange={(e) => tun(() => MAGASIN.befundSetzen({
                                        id: mappe.id, basis: mappe.version, aNummer: k.aNummer, glied: g.code, stand: e.target.value,
                                      }))}>
                                      {Object.values(MAILLON_STAND).map((s) => <option key={s} value={s}>{tt(STAND_WORT[s])}</option>)}
                                    </JosanWahl>
                                    : null}
                                </li>
                              ))}
                            </ol>
                          </div>
                        ))}
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
              {Klassisch ? <p className="amp-satz">{tt("Die Gleissicherung (Sicherungsplan, Fortbildung, Befähigung) wird in der ausführlichen Ansicht erfasst.")}</p> : null}
            </section>
            : null}

          {aktiv === 4 && mitUmfang
            ? <section className="amp-teil" data-anker="parcours.luecken">
              <h4 className="amp-h4"><span className="amp-n" aria-hidden="true">4</span>{tt("Lücken")}</h4>{zaehlSatz}
              <div className="amp-summe amp-summe-gross" data-anker="parcours.luecken.summe">
                {kopfZahl(lueckenListe.filter((l) => l.stand === MAILLON_STAND.FEHLT).length, "amp-z-fehlt", "fehlt", "parcours.luecken.fehlt")}
                {kopfZahl(lueckenListe.filter((l) => l.stand === MAILLON_STAND.UNGEMESSEN).length, "amp-z-stumm", "nicht gemessen", "parcours.luecken.ungemessen")}
              </div>
              <div className="amp-gesten" role="group" aria-label={tt("Ansicht")}>
                <button type="button" className={`amp-btn${lueckenSicht === "baustelle" ? " amp-btn-stark" : ""}`} aria-pressed={lueckenSicht === "baustelle"}
                  data-anker="parcours.luecken.je-baustelle" onClick={() => setLueckenSicht("baustelle")}>{tt("Je Baustelle")}</button>
                <button type="button" className={`amp-btn${lueckenSicht === "anforderung" ? " amp-btn-stark" : ""}`} aria-pressed={lueckenSicht === "anforderung"}
                  data-anker="parcours.luecken.je-anforderung" onClick={() => setLueckenSicht("anforderung")}>{tt("Je Anforderung")}</button>
              </div>
              {!lueckenListe.length ? <p className="amp-leer" data-anker="parcours.luecken.keine">{tt("Keine offene Lücke.")}</p> : null}
              {lueckenSicht === "baustelle"
                ? ketten.filter((k) => lueckenListe.some((l) => l.aNummer === k.aNummer)).map((k) => (
                  <div key={k.aNummer} data-anker="parcours.luecken.baustelle" data-anummer={k.aNummer}>
                    <b className="amp-gleis-t">{k.aNummer}{k.baustelle && k.baustelle !== k.aNummer ? " · " + k.baustelle : ""}</b>
                    <ul className="amp-liste">
                      {lueckenListe.filter((l) => l.aNummer === k.aNummer).map((l) => (
                        <li key={l.glied} className={`amp-luecke amp-luecke-${l.stand}`} data-anker="parcours.luecke" data-glied={l.glied}>
                          <span className="amp-glied-t">{tt(l.wort)}</span>
                          <Stand stand={l.stand} />
                          {l.hinweis ? <span className="amp-herkunft">{isoTageLesbar(l.hinweis)}</span> : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
                : (() => {
                  const ja = lueckenJeAnforderung(lueckenListe, rahmen.anforderungen);
                  return (
                    <>
                      {ja.je.map((a) => (
                        <div key={a.code} data-anker="parcours.luecken.anforderung" data-code={a.code} data-anzahl={a.luecken.length}>
                          <b className="amp-gleis-t">{a.code} · {a.luecken.length}</b>
                          <p className="amp-satz">{tt(a.anforderung)}</p>
                          {a.luecken.length
                            ? <ul className="amp-liste">
                              {a.luecken.map((l) => (
                                <li key={`${l.aNummer}:${l.glied}`} className={`amp-luecke amp-luecke-${l.stand}`} data-anker="parcours.luecke">
                                  <b>{l.aNummer}</b><span className="amp-glied-t">{tt(l.wort)}</span><Stand stand={l.stand} />
                                </li>
                              ))}
                            </ul>
                            : <p className="amp-leer">{tt("Für diese Anforderung fehlt in der Mappe nichts.")}</p>}
                        </div>
                      ))}
                      {ja.ohneZuordnung.length
                        ? <div data-anker="parcours.luecken.ohne-anforderung">
                          <b className="amp-gleis-t">{tt("Keiner DB-Anforderung zugeordnet")} · {ja.ohneZuordnung.length}</b>
                          <ul className="amp-liste">
                            {ja.ohneZuordnung.map((l) => (
                              <li key={`${l.aNummer}:${l.glied}`} className={`amp-luecke amp-luecke-${l.stand}`} data-anker="parcours.luecke">
                                <b>{l.aNummer}</b><span className="amp-glied-t">{tt(l.wort)}</span><Stand stand={l.stand} />
                              </li>
                            ))}
                          </ul>
                        </div>
                        : null}
                    </>
                  );
                })()}
            </section>
            : null}

          {aktiv === 5 && mitUmfang
            ? <section className="amp-teil" data-anker="parcours.korrekturen">
              <h4 className="amp-h4"><span className="amp-n" aria-hidden="true">5</span>{tt("Korrekturen zuweisen")}</h4>
              <p className="amp-satz">{tt("Jede Lücke bekommt eine Korrektur mit verantwortlicher Person und Frist, im Register der Abweichungen. Erledigt ist nicht wirksam: wirksam wird eine Korrektur erst mit Nachweis — Beschreibung und Beleg oder datierte Nachkontrolle.")}</p>
              {nks === null
                ? <p className="amp-stumm" data-anker="parcours.korrekturen.ungelesen">{tt("Register der Abweichungen")} · {tt("nicht gelesen")}</p>
                : null}
              {!lueckenListe.length ? <p className="amp-leer">{tt("Keine offene Lücke.")}</p> : null}
              <ul className="amp-liste">
                {[...lueckenListe].sort((a, b) => (a.stand === MAILLON_STAND.FEHLT ? 0 : 1) - (b.stand === MAILLON_STAND.FEHLT ? 0 : 1)).map((l) => {   // ce qui MANQUE d abord, puis ce que personne n a mesuré
                  const ref = lueckeRef(mappe.id, l.aNummer, l.glied);
                  const nk = korrekturFuer(nks, ref);
                  const st = korrekturStand(nk);
                  const m = lebendeMassnahme(nk);
                  const f = { text: massnahmeVorschlag(l), verantwortlich: "", frist: "", ...(zuweisung[ref] || {}) };
                  const setF = (feld, wert) => setZuweisung((z) => ({ ...z, [ref]: { ...f, [feld]: wert } }));
                  const w = (nk && wirk[nk.id]) || { wirksam: "", text: "", art: "", beleg: "", datum: "" };
                  const setW = (feld, wert) => setWirk((x) => ({ ...x, [nk.id]: { ...w, [feld]: wert } }));
                  const pruefung = wirksamkeitsNachweis({ ...w, heute: tag });
                  return (
                    <li key={ref} className="amp-bs" data-anker="parcours.korrektur" data-ref={ref} data-korrektur={st.code}>
                      <div className="amp-bs-inhalt">
                        <div className="amp-zeile">
                          <b className="amp-bs-t">{l.aNummer} · {tt(l.wort)}</b>
                          <Stand stand={l.stand} />
                          <KorrekturPille stand={st} />
                        </div>
                        {m
                          ? <p className="amp-satz" data-anker="parcours.korrektur.massnahme">
                            {m.text} · {m.verantwortlich} · {tt("Frist")} {anzeigeTag(m.frist)}{nk ? ` · ${nk.id}` : ""}
                          </p>
                          : null}
                        {nk && nk.wirksamkeit
                          ? <p className="amp-satz" data-anker="parcours.korrektur.nachweis">
                            {tt("Wirksamkeit")}: {nk.wirksamkeit.nachweis}{nk.wirksamkeit.text ? ` · ${nk.wirksamkeit.text}` : ""} · {berlinZeit(nk.wirksamkeit.am)}
                          </p>
                          : null}
                        {nks !== null && (st.code === "keine" || st.code === "ohne_massnahme") && darfHier && darfNkZuweisen
                          ? <details className="amp-versionen" open={!!zuweisung[ref]}>
                            <summary data-anker="parcours.korrektur.zuweisen.oeffnen">{tt("Korrektur zuweisen")}</summary>
                            <div className="amp-felder" data-anker="parcours.korrektur.zuweisen">
                            <label className="amp-feld"><span>{tt("Maßnahme")}</span>
                              <input className="amp-inp" value={f.text} onChange={(e) => setF("text", e.target.value)} />
                            </label>
                            <label className="amp-feld"><span>{tt("Verantwortlich")}</span>
                              {fixGros3An() && (mitarbeiter || []).length ? <JosanWahl className="amp-inp" value={f.verantwortlich} data-anker="parcours.korrektur.verantwortlich" onChange={(e) => setF("verantwortlich", e.target.value)}><option value="">{tt("— Person wählen —")}</option>{(mitarbeiter || []).filter((m) => m && m.id && m.name).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</JosanWahl> : <input className="amp-inp" value={f.verantwortlich} data-anker="parcours.korrektur.verantwortlich" onChange={(e) => setF("verantwortlich", e.target.value)} />}
                            </label>
                            <label className="amp-feld"><span>{tt("Frist")}</span>
                              <DatumFeld className="amp-inp" value={f.frist} onChange={(e) => setF("frist", e.target.value)} />
                            </label>
                            <button type="button" className="amp-btn amp-btn-stark" data-anker="parcours.korrektur.zuweisen.senden"
                              disabled={busy || !clean(f.text) || !clean(f.verantwortlich) || !clean(f.frist)}
                              title={!clean(f.verantwortlich) ? tt("Ohne verantwortliche Person: eine Maßnahme ohne Namen wird nicht nachgehalten.") : !clean(f.frist) ? tt("Ohne Frist: eine Maßnahme ohne Termin wird nicht nachgehalten.") : undefined}
                              onClick={() => zuweisen(l)}>{tt("Korrektur zuweisen")}</button>
                            </div>
                          </details>
                          : null}
                        {st.code === "offen" && darfNkMelden
                          ? <div className="amp-gesten">
                            <button type="button" className="amp-btn" data-anker="parcours.korrektur.erledigt" disabled={busy}
                              onClick={() => erledigtMelden(nk)}>{tt("Als erledigt melden")}</button>
                          </div>
                          : null}
                        {st.code === "nicht_wirksam"
                          ? <p className="amp-leer" data-anker="parcours.korrektur.nicht-wirksam">{tt("Nicht wirksam: eine neue Maßnahme wird im Register der Abweichungen eingetragen.")}</p>
                          : null}
                        {st.code === "erledigt" && !darfNkPruefen
                          ? <p className="amp-leer" data-anker="parcours.korrektur.wirksamkeit.ohne-recht">{tt("Die Wirksamkeit prüft das Qualitätsmanagement.")}</p>
                          : null}
                        {st.code === "erledigt" && darfNkPruefen
                          ? <div className="amp-felder" data-anker="parcours.korrektur.wirksamkeit">
                              <label className="amp-feld"><span>{tt("Hat die Maßnahme gewirkt?")}</span>
                                <JosanWahl className="amp-inp" value={w.wirksam} onChange={(e) => setW("wirksam", e.target.value)}>
                                  <option value="">{tt("Bitte wählen")}</option>
                                  <option value="ja">{tt("Ja, bestätigt")}</option>
                                  <option value="nein">{tt("Nein, nicht wirksam")}</option>
                                </JosanWahl>
                              </label>
                              <label className="amp-feld"><span>{tt("Was wurde geprüft?")}</span>
                                <input className="amp-inp" value={w.text} data-anker="parcours.korrektur.wirksamkeit.text" onChange={(e) => setW("text", e.target.value)} />
                              </label>
                              <label className="amp-feld"><span>{tt("Nachweis")}</span>
                                <JosanWahl className="amp-inp" value={w.art} onChange={(e) => setW("art", e.target.value)}>
                                  <option value="">{tt("Bitte wählen")}</option>
                                  {Object.entries(NACHWEIS_ART).map(([k, v]) => <option key={k} value={k}>{tt(v)}</option>)}
                                </JosanWahl>
                              </label>
                              {w.art === "beleg"
                                ? <label className="amp-feld"><span>{tt("Beleg (Dokument, Foto, Nummer)")}</span>
                                  <input className="amp-inp" value={w.beleg} onChange={(e) => setW("beleg", e.target.value)} />
                                </label>
                                : null}
                              {w.art === "nachkontrolle"
                                ? <label className="amp-feld"><span>{tt("Datum der Nachkontrolle")}</span>
                                  <DatumFeld className="amp-inp" value={w.datum} max={tag} onChange={(e) => setW("datum", e.target.value)} />
                                </label>
                                : null}
                              <button type="button" className="amp-btn amp-btn-stark" data-anker="parcours.korrektur.wirksamkeit.senden"
                                disabled={busy || !w.wirksam || !!pruefung.refus}
                                title={!w.wirksam ? tt("Urteil fehlt.") : pruefung.refus ? tt(pruefung.refus) : undefined}
                                onClick={() => wirksamkeitFesthalten(nk)}>{tt("Wirksamkeit festhalten")}</button>
                            </div>
                          : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
            : null}

          {aktiv === 6 && mitUmfang
            ? <section className="amp-teil" data-anker="parcours.pruefmappe">
              <h4 className="amp-h4"><span className="amp-n" aria-hidden="true">6</span>{tt("Prüfmappe")}</h4>
              <dl className="amp-liste" data-anker="parcours.pruefmappe.kopf">
                <div className="amp-zeile"><dt className="amp-feld">{tt("Titel")}</dt><dd className="amp-satz">{mappe.titel}</dd></div>
                <div className="amp-zeile"><dt className="amp-feld">{tt("Art des Audits")}</dt><dd className="amp-satz">{AUDIT_ARTEN[rahmen6.art] ? tt(AUDIT_ARTEN[rahmen6.art]) : "—"}</dd></div>
                <div className="amp-zeile"><dt className="amp-feld">{tt("Zeitraum")}</dt><dd className="amp-satz">{rahmen6.von || rahmen6.bis ? `${rahmen6.von ? anzeigeTag(rahmen6.von) : "…"} – ${rahmen6.bis ? anzeigeTag(rahmen6.bis) : "…"}` : "—"}</dd></div>
                <div className="amp-zeile"><dt className="amp-feld">{tt("Anforderungen der DB")}</dt><dd className="amp-satz">{rahmen6.anforderungen.length ? rahmen6.anforderungen.join(", ") : tt("alle")}</dd></div>
                <div className="amp-zeile"><dt className="amp-feld">{tt("Baustellen")}</dt><dd className="amp-satz">{mappe.baustellen.map((b) => b.aNummer).join(", ")}</dd></div>
              </dl>
              {paket
                ? <div className="amp-summe amp-summe-gross" data-anker="parcours.pruefmappe.summe">
                  {kopfZahl(paket.summe.baustellen, "", "Baustellen", "parcours.pruefmappe.baustellen")}
                  {kopfZahl(paket.summe.da, "amp-z-da", "vorhanden", "parcours.pruefmappe.da")}
                  {kopfZahl(paket.summe.fehlt, "amp-z-fehlt", "fehlt", "parcours.pruefmappe.fehlt")}
                  {kopfZahl(paket.summe.ungemessen, "amp-z-stumm", "nicht gemessen", "parcours.pruefmappe.ungemessen")}
                </div>
                : null}

              <b className="amp-gleis-t">{tt("Kennzahlen")}</b>
              <KennzahlenListe bericht={bericht} />

              <b className="amp-gleis-t">{tt("Nachweise")}</b>
              <ul className="amp-liste" data-anker="parcours.pruefmappe.nachweise">
                {ketten.flatMap((k) => k.glieder.filter((g) => g.stand === MAILLON_STAND.DA).map((g) => (
                  <li key={`${k.aNummer}:${g.code}`} className="amp-glied" data-anker="parcours.pruefmappe.nachweis">
                    <b>{k.aNummer}</b><span className="amp-glied-t">{tt(g.wort)}</span>
                    <span className="amp-herkunft">{tt(g.herkunft === "hand" ? "von Hand" : "übernommen")}{g.hinweis ? ` · ${isoTageLesbar(g.hinweis)}` : ""}</span>
                  </li>
                )))}
              </ul>

              <b className="amp-gleis-t">{tt("Korrekturen")}</b>
              <ul className="amp-liste" data-anker="parcours.pruefmappe.korrekturen">
                {lueckenListe.map((l) => {
                  const nk = korrekturFuer(nks, lueckeRef(mappe.id, l.aNummer, l.glied));
                  const st = korrekturStand(nk);
                  const m = lebendeMassnahme(nk);
                  return (
                    <li key={`${l.aNummer}:${l.glied}`} className={`amp-luecke amp-luecke-${l.stand}`} data-anker="parcours.pruefmappe.korrektur" data-korrektur={st.code}>
                      <b>{l.aNummer}</b><span className="amp-glied-t">{tt(l.wort)}</span>
                      <KorrekturPille stand={st} />
                      {m ? <span className="amp-herkunft">{m.verantwortlich} · {anzeigeTag(m.frist)}</span> : null}
                      {nk && nk.wirksamkeit ? <span className="amp-herkunft">{nk.wirksamkeit.nachweis}</span> : null}
                    </li>
                  );
                })}
              </ul>
              <p className="amp-satz" data-anker="parcours.pruefmappe.datencenter-hinweis">{tt("Das Nachweis-Paket entsteht im Datencenter. Umfang und Lücken dieser Mappe werden dorthin noch nicht mitgegeben: dort wird das Paket neu zusammengestellt, und die Lücken oben gehören dazu.")}</p>
              {onGehZu
                ? <button type="button" className="amp-btn" data-anker="auditmappe.paket.datencenter"
                  onClick={() => onGehZu("datencenter")}>{tt("Zum Datencenter")}</button>
                : null}
            </section>
            : null}

          {aktiv > 1 && aktiv < 6 && erreichbar(aktiv + 1) && aktiv !== 2
            ? <div className="amp-gesten">
              <button type="button" className="amp-btn amp-btn-stark" data-anker="parcours.naechster"
                onClick={() => setSchritt(aktiv + 1)}>{tt("Weiter")}: {tt(PARCOURS_SCHRITTE[aktiv].wort)}</button>
            </div>
            : null}
        </>}
    </div>
  );
}
