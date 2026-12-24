// ============================================================
//  08.10.2026 · CLAUSE 396 — L'ÉCRAN DE L'AUDIT-MAPPE.
//
//  ORDRE DE PROPRIETAIRE (Q6, 07.10) : « il doi avoir tout les outils necessaires
//  pour preparer un audit de la DB. ( et ence moment cette preparation est
//  tres mediocre et pas conforfortable) ». Clause 396 : les lots Q5, Q6 et Q7
//  entrent ensemble ; restaient « l'écran de l'Audit-Mappe et son magasin, et
//  le branchement de Q7 dans la préparation ». Les trois sont ici.
//
//  LES QUATRE PAS DE LA LOGIQUE, DANS L'ORDRE DE CELUI QUI VIENT CONTRÔLER :
//   ① LE PÉRIMÈTRE : période, client, échantillon et sa graine. Le tirage se
//     fait dans le magasin, par `umfangWaehlen`, et la graine est gardée : il
//     se rejoue devant l'auditeur.
//   ② LA CHAÎNE DE PREUVE, chantier par chantier : treize maillons à trois
//     états. Ce que la règle a MESURÉ ne se corrige pas à la main ; ce
//     qu'aucune source n'a mesuré se constate à la main, avec son auteur.
//     La GLEISSICHERUNG (Q7) se saisit ici, et ses verdicts font trois
//     maillons : Sicherungsplan, Fortbildung, Befähigung (ElBa).
//   ③ LES LACUNES DÉCLARÉES : « il manque » et « pas regardé » sous deux mots.
//   ④ LA PIÈCE : le compte à trois termes que le Nachweis-Paket reçoit. La
//     Mappe ne fabrique pas le paquet ; le Datencenter le fait.
//
//  LES SOURCES SE LISENT, ET UNE SOURCE NON LUE SE DIT. Les Mappen et les
//  Projekte passent par leur magasin ; tant qu'une requête n'a pas répondu,
//  l'écran dit « Wird geladen … », et si elle échoue, « nicht gelesen ».
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useMemo, useRef, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { MappeUrsachePanel } from "../../zwillingRegler/verhalten/QmZwilling.jsx";   /* Z1 F5b (13.12) : clé zwilling:modul_verhalten_1213 (AUS : rien) */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { darfSchreiben, SCHREIB_BEREICHE } from "../../../lib/roles.js";
import { isoDay, berlinZeit } from "../../../lib/dates.js";
import { clean } from "../../../lib/format.js"; import { schalterAn } from "../../../data/backendFlag.js"; import { MAPPE_PDF_SCHALTER, mappePdfHerunterladen } from "../mappePdf.js";   // T35 : la Mappe en PDF, AUS par défaut
import { FUNKTION_SCHEIN } from "../../../lib/planungsAssistent.js";
import { SICHERUNGSPLAN_FORMEN } from "../../../lib/gleissicherung.js";
import {
  MAILLON_STAND, ketteFuer, luecken, mappeFuerPaket, gleisBefunde, befundeZusammenfuehren,
} from "../../../lib/audit/auditMappe.js";
import {
  auditMappeRepository as MAGASIN, AUDIT_MAPPE_QK, AUDIT_MAPPE_BEREICH,
} from "../../../data/repositories/auditMappe.js";
import { mappePaketHerunterladen } from "../mappePaket.js";   /* P80/G21 : le paquet AUS der Mappe */ import AuditParcours from "./AuditParcours.jsx"; import { auditParcoursAn } from "../parcours.js";   /* P82 : le parcours guide, sous audit:parcours_gefuehrt */ import { projekteRepository } from "../../projekte/repository.js"; import { baustellenAusWochen, mappeBaustellen, mappeZusammenfuehren, wochenBefunde, mitMessHinweisen, mappeQuellenLaden } from "../mappeQuellen.js";   // R3.4 Q2/Q3

const STAND_WORT = {
  [MAILLON_STAND.DA]: "vorhanden",
  [MAILLON_STAND.FEHLT]: "fehlt",
  [MAILLON_STAND.UNGEMESSEN]: "nicht gemessen",
};
const FORTBILDUNG_WORT = {
  ja: "Fortbildung in der Frist",
  abgelaufen: "Fortbildung abgelaufen",
  nicht_gemessen: "nicht gemessen",
  ohne_pflicht: "keine Sicherungsfunktion",
};
const NACHWEIS_WORT = {
  elba: "ElBa",
  papier: "Papier reicht nicht mehr",
  nicht_gemessen: "nicht gemessen",
};

/** Les chantiers que la Mappe peut prendre : une ligne par A-Nummer d'un
 *  projet. `null` tant que les projets ne sont pas lus. */
function baustellenAusProjekten(projekte) {
  if (!Array.isArray(projekte)) return null;
  const vu = new Map();
  for (const p of projekte) {
    if (!p) continue;
    for (const a of Array.isArray(p.anrs) ? p.anrs : []) {
      const an = clean(a);
      if (!an || vu.has(an)) continue;
      vu.set(an, {
        aNummer: an, name: clean(p.titel) || null, kunde: clean(p.kunde) || null,
        von: clean(p.zeitraum && p.zeitraum.von) || null, bis: clean(p.zeitraum && p.zeitraum.bis) || null,
      });
    }
  }
  return [...vu.values()];
}

function neuerStartwert() {
  return `audit-${isoDay(new Date())}-${Math.random().toString(36).slice(2, 6)}`;
}

/** Une pastille d'état. Celle d'un inconnu ne ressemble pas à celle d'un manque. */
function Stand({ stand, anker, kurz = null }) {
  return (
    <span className={`amp-stand amp-stand-${stand}`} data-anker={anker} data-stand={stand}>
      {tt(kurz || STAND_WORT[stand] || "nicht gemessen")}
    </span>
  );
}

/** La saisie de la Gleissicherung d'un chantier (Q7). */
// ------------------------------------------------------------
//  S093-1 (BUGS-947) — N IMPORTE QUEL AUTRE ENREGISTREMENT JETAIT LA SAISIE EN
//  COURS DE CE FORMULAIRE.
//
//  Sa clef React etait `${aNummer}:${mappe.version}`, et `befundSetzen`
//  — comme tout autre geste de la mappe — fait monter `mappe.version`. Une
//  clef qui change REMONTE le composant : l auditeur qui avait tape trois noms
//  de la Gleissicherung les perdait parce qu un collegue, ou lui-meme dans la
//  liste d a cote, venait de poser un befund. Rien ne le disait.
//
//  LA CLEF NE PORTE PLUS QUE L IDENTITE DU CHANTIER (`aNummer`) : le
//  formulaire ne remonte que quand on change de chantier. Et comme il ne
//  remonte plus, il faut dire ce qu il fait des valeurs qui arrivent du
//  magasin : il les reprend tant que PERSONNE N A TOUCHE au formulaire, et il
//  garde la saisie en cours sinon. Un ecran qui ecrase ce qu on tape est ce
//  qu on vient de corriger ; un ecran qui ignore pour toujours le magasin
//  serait l autre moitie du meme defaut.
// ------------------------------------------------------------
function GleisFormular({ eintrag, detail, darf, busy, onSpeichern }) {
  const ausEintrag = (e) => ({
    sp: {
      erwartet: (e && e.sicherungsplan && e.sicherungsplan.erwartet) || "",
      vorhanden: (e && e.sicherungsplan && e.sicherungsplan.vorhanden) || "",
    },
    posten: (e && Array.isArray(e.posten)) ? e.posten : [],
  });
  const [sp, setSp] = useState(() => ausEintrag(eintrag).sp);
  const [posten, setPosten] = useState(() => ausEintrag(eintrag).posten);
  // « Touche » : pose par le premier geste de l auditeur, leve par l envoi.
  const [beruehrt, setBeruehrt] = useState(false); const aend = useRef(0); const beruehren = () => { aend.current += 1; setBeruehrt(true); };   // REV-AUDIT 4 : chaque geste compte — une frappe PENDANT l'envoi ne se jette pas
  //  LE RECALAGE SE FAIT AU RENDU, pas dans un effet : c est la forme que React
  //  recommande pour « reprendre une valeur quand la propriete change » (et la
  //  regle `react-hooks/set-state-in-effect` de la maison refuse l autre).
  const basis = JSON.stringify(eintrag || null);
  const [gesehen, setGesehen] = useState(basis); const [geladen, setGeladen] = useState(basis); const [speichert, setSpeichert] = useState(false);   // REV-AUDIT 1 (11.11.2026) : `geladen` = le stand du magasin que la saisie a repris en dernier
  if (basis !== gesehen) {
    setGesehen(basis); if (geladen === null) setGeladen(basis);   // REV-AUDIT 4 : après son propre envoi réussi, la saisie tardive garde sa main, le stand relu devient la référence
    if (!beruehrt) {
      const f = ausEintrag(eintrag);
      setSp(f.sp); setPosten(f.posten); setGeladen(basis);
    }
  }
  const setzePosten = (i, feld, wert) => {
    beruehren();
    setPosten((l) => l.map((p, j) => (j === i ? { ...p, [feld]: wert } : p)));
  };
  const urteil = (i) => (detail && detail.posten ? detail.posten.find((p) => p.id === (posten[i] && posten[i].id)) : null);
  const spd = detail && detail.sicherungsplan; const uebernehmen = () => { const f = ausEintrag(eintrag); setSp(f.sp); setPosten(f.posten); setGeladen(basis); setBeruehrt(false); }; const fremd = beruehrt && !speichert && basis !== geladen ? [eintrag && eintrag.sicherungsplan && eintrag.sicherungsplan.vorhanden, ...((eintrag && Array.isArray(eintrag.posten)) ? eintrag.posten.map((p) => clean(p && p.name)) : [])].filter(Boolean).join(", ") || "—" : null;   // REV-AUDIT 1 : un stand enregistré ENTRE-TEMPS par un autre se DIT — jamais écrasé en silence par le second « Speichern » (n°428)

  return (
    <div className="amp-gleis" data-anker="auditmappe.gleis">
      <b className="amp-gleis-t">{tt("Gleissicherung")}</b>
      <div className="amp-felder">
        <label className="amp-feld">
          <span>{tt("Sicherungsplan")} · {tt("Gefordert")}</span>
          <JosanWahl className="amp-inp" value={sp.erwartet} disabled={!darf}
            data-anker="auditmappe.gleis.erwartet"
            onChange={(e) => { beruehren(); setSp({ ...sp, erwartet: e.target.value }); }}>
            <option value="">{tt("nicht gemessen")}</option>
            {SICHERUNGSPLAN_FORMEN.map((f) => <option key={f} value={f}>{f}</option>)}
          </JosanWahl>
        </label>
        <label className="amp-feld">
          <span>{tt("Sicherungsplan")} · {tt("Vorhanden")}</span>
          <JosanWahl className="amp-inp" value={sp.vorhanden} disabled={!darf}
            data-anker="auditmappe.gleis.vorhanden"
            onChange={(e) => { beruehren(); setSp({ ...sp, vorhanden: e.target.value }); }}>
            <option value="">{tt("fehlt")}</option>
            {SICHERUNGSPLAN_FORMEN.map((f) => <option key={f} value={f}>{f}</option>)}
          </JosanWahl>
        </label>
      </div>
      {spd && spd.stand === "falsche_form"
        ? <p className="amp-warn" data-anker="auditmappe.gleis.falscheform">
          {tt("Vorhanden")}: {spd.vorhanden} · {tt("Gefordert")}: {spd.erwartet}
        </p>
        : null}{fremd !== null ? <p className="amp-warn" role="status" data-anker="auditmappe.gleis.fremd">{tt("Inzwischen anders gespeichert")}: {fremd}{" "}<button type="button" className="amp-btn" data-anker="auditmappe.gleis.uebernehmen" onClick={uebernehmen}>{tt("Gespeicherten Stand übernehmen")}</button></p> : null}

      <ul className="amp-posten" data-anker="auditmappe.gleis.posten">
        {posten.map((p, i) => {
          const u = urteil(i);
          return (
            <li key={p.id || i} className="amp-posten-z" data-anker="auditmappe.gleis.person">
              <input className="amp-inp" value={p.name || ""} disabled={!darf}
                aria-label={tt("Name")} placeholder={tt("Name")}
                onChange={(e) => setzePosten(i, "name", e.target.value)} />
              <JosanWahl className="amp-inp" value={p.funktion || ""} disabled={!darf} aria-label={tt("Funktion")}
                onChange={(e) => setzePosten(i, "funktion", e.target.value)}>
                <option value="">{tt("Funktion")}</option>
                {Object.keys(FUNKTION_SCHEIN).map((c) => (
                  <option key={c} value={c}>{c + " · " + FUNKTION_SCHEIN[c][0]}</option>
                ))}
              </JosanWahl>
              <label className="amp-feld amp-feld-eng">
                <span>{tt("Letzte Fortbildung")}</span>
                <DatumFeld className="amp-inp" value={p.fortbildung || ""} disabled={!darf}
                  onChange={(e) => setzePosten(i, "fortbildung", e.target.value)} />
              </label>
              <JosanWahl className="amp-inp" value={p.nachweisArt || ""} disabled={!darf} aria-label={tt("Befähigungsnachweis")}
                onChange={(e) => setzePosten(i, "nachweisArt", e.target.value)}>
                <option value="">{tt("Befähigungsnachweis")}</option>
                <option value="ELBA">{NACHWEIS_WORT.elba}</option>
                <option value="PAPIER">{tt("Papier")}</option>
              </JosanWahl>
              {u
                ? <span className="amp-urteil" data-anker="auditmappe.gleis.urteil">
                  <span data-stand={u.fortbildung}>{tt(FORTBILDUNG_WORT[u.fortbildung] || "nicht gemessen")}</span>
                  <span data-stand={u.nachweis}>
                    {u.nachweis === "elba" ? NACHWEIS_WORT.elba : tt(NACHWEIS_WORT[u.nachweis] || "nicht gemessen")}
                  </span>
                </span>
                : null}
              {darf
                ? <button type="button" className="amp-btn" onClick={() => { beruehren(); setPosten((l) => l.filter((_, j) => j !== i)); }}>
                  {tt("Entfernen")}
                </button>
                : null}
            </li>
          );
        })}
      </ul>
      {darf
        ? <div className="amp-gesten">
          <button type="button" className="amp-btn" data-anker="auditmappe.gleis.hinzufuegen"
            onClick={() => { beruehren(); setPosten((l) => [...l, { id: `p${Date.now().toString(36)}`, name: "", funktion: "", fortbildung: "", nachweisArt: "" }]); }}>
            {tt("Person hinzufügen")}
          </button>
          <button type="button" className="amp-btn amp-btn-stark" data-anker="auditmappe.gleis.speichern"
            disabled={busy} title={busy ? tt("Wird gespeichert …") : undefined}
            onClick={async () => { setSpeichert(true); const vor = aend.current; const r = await onSpeichern({ sicherungsplan: sp, posten }); setSpeichert(false); if (r && !r.refus) { if (aend.current === vor) setBeruehrt(false); else setGeladen(null); setGesehen(""); } }}>   {/* 11.11.2026 · MOD-AUDIT 6 : « touché » ne tombe qu'APRÈS un enregistrement réussi (un refus ne jette plus la saisie) ; puis le formulaire reprend le magasin */}
            {tt("Speichern")}
          </button>
        </div>
        : null}
    </div>
  );
}

function AuditMappeKlassisch({ drole = "", schreibRechte = null, onGehZu = null, anfangsId = "" }) {   // P82 (M2) : l'ecran d'hier ; la porte `AuditMappe` est en fin de fichier
  const qc = useQueryClient();
  const mappenQ = useQuery({ queryKey: AUDIT_MAPPE_QK, queryFn: () => MAGASIN.liste() });
  const projekteQ = useQuery({ queryKey: ["projekte"], queryFn: () => projekteRepository.liste() }); const quellenQ = useQuery({ queryKey: ["audit", "mappe-quellen"], queryFn: mappeQuellenLaden }); const quellen = quellenQ.data || null;   // R3.4 Q2/Q3 : le plan et ses magasins (LN, Durchführung, Kontrolle, NK), lecture seule
  const [gewaehlt, setGewaehlt] = useState(anfangsId);
  const [titel, setTitel] = useState("");
  const [form, setForm] = useState({ von: "", bis: "", kunde: "", stichprobe: "", graine: "" });
  // `null` : rien n'a encore été choisi, et le premier chantier s'ouvre ;
  // "" : la personne a tout refermé.
  const [offen, setOffen] = useState(null);
  const [busy, setBusy] = useState(false);
  const [meldung, setMeldung] = useState("");
  const [rueckzugGrund, setRueckzugGrund] = useState(""); const [paketLauf, setPaketLauf] = useState(false); const [paketStand, setPaketStand] = useState(null);   // P80/G21

  const darf = darfSchreiben(AUDIT_MAPPE_BEREICH, drole, schreibRechte);
  const grund = darf ? "" : `${tt("Dein Profil darf in diesem Bereich nicht schreiben")}: ${tt(SCHREIB_BEREICHE[AUDIT_MAPPE_BEREICH].label)}`;

  const mappen = Array.isArray(mappenQ.data) ? mappenQ.data : null;
  const mappe = mappen ? (mappen.find((m) => m.id === gewaehlt) || mappen[0] || null) : null;
  // Une Mappe RETIRÉE se lit et ne s'écrit plus, jusqu'à son rétablissement.
  const darfHier = darf && !!mappe && !mappe.zurueckgezogen;
  const projekte = projekteQ.isError ? null : (Array.isArray(projekteQ.data) ? projekteQ.data : undefined);
  const baustellen = useMemo(() => (projekte === undefined ? undefined : mappeBaustellen(baustellenAusProjekten(projekte), quellen ? baustellenAusWochen(quellen.weeks) : null)), [projekte, quellen]);   // R3.4 Q2 : projets ET Wochenplan, sans doublon
  const kunden = useMemo(() => [...new Set((baustellen || []).map((b) => b.kunde).filter(Boolean))].sort(), [baustellen]);

  // LE JOUR DU CONTRÔLE : la fin de la période de la Mappe, sinon aujourd'hui.
  const stichtag = (mappe && mappe.auswahl && mappe.auswahl.zeitraum && mappe.auswahl.zeitraum.bis) || isoDay(new Date());

  const ketten = useMemo(() => {
    if (!mappe) return [];
    const bekannte = new Set((baustellen || []).filter((b) => b.quelle !== "wochenplan").map((b) => b.aNummer));
    // R34 · Q2′ : une Mappe déjà enregistrée qui porte le chantier deux fois
    // (projet + plan sans ANR) le montre une fois, mesuré sur les deux clés.
    return mappeZusammenfuehren(mappe.baustellen, baustellen).map((b) => {
      const gleis = gleisBefunde(mappe.gleis[b.aNummer], stichtag);
      const woche = quellen ? wochenBefunde({ aNummer: b.aNummer, planSchluessel: b.planSchluessel || [], stichtag, ...quellen }) : {}; const gemessen = { ...woche, ...gleis.befunde };   // R3.4 Q3 : LN, Besetzung, Kontrolle, Abweichungen mesurés
      // L'Auftrag est mesuré quand les projets sont lus et portent l'A-Nummer.
      if (Array.isArray(baustellen) && bekannte.has(b.aNummer)) gemessen.auftrag = MAILLON_STAND.DA;
      const kette = ketteFuer(b, mitMessHinweisen(befundeZusammenfuehren(gemessen, mappe.hand[b.aNummer]), woche));
      // R34 · Q3′ : le mot MESURÉ d'un maillon (« Wirksamkeit nicht geprüft »)
      // remplace le « fehlt » nu — seulement là où la mesure a tranché.
      const glieder = (kette.glieder || []).map((g) => (g.herkunft === "gemessen" && woche[`${g.code}_kurz`] ? { ...g, kurz: woche[`${g.code}_kurz`] } : g));
      return { ...kette, glieder, gleis: gleis.detail };
    });
  }, [mappe, baustellen, stichtag, quellen]);
  const lueckenListe = useMemo(() => luecken(ketten), [ketten]);
  const pakete = useMemo(() => (mappe ? mappeFuerPaket({ umfang: mappe.umfang, ketten }) : null), [mappe, ketten]); const paketAusMappe = async () => { if (paketLauf || !mappe) return; setPaketLauf(true); setPaketStand(null); try { setPaketStand(await mappePaketHerunterladen({ mappe, ketten, baustellen: mappeZusammenfuehren(mappe.baustellen, baustellen), weeks: quellen && Array.isArray(quellen.weeks) ? quellen.weeks : [], stichtag, drole: drole || null })); qc.invalidateQueries({ queryKey: AUDIT_MAPPE_QK }).catch(() => {}); } finally { setPaketLauf(false); } };   // P80/G21 (Audit 24 #2) : la Mappe remet Umfang et Lücken a la MEME porte que le Datencenter et l'Akte (mappePaket.js) ; lecture et telechargement seuls

  const tun = async (fn) => {
    setBusy(true);
    setMeldung("");
    try {
      const r = await fn();
      if (r && r.refus) setMeldung(tt(r.refus.text));
      qc.invalidateQueries({ queryKey: ["audit", "mappe-quellen"] }).catch(() => {}); await qc.invalidateQueries({ queryKey: AUDIT_MAPPE_QK });   // R3.4 Q3 : les maillons relus — REV-AUDIT 3 (11.11.2026) : sans les ATTENDRE (tout le plan + six magasins, des secondes de `busy` pour un geste qui n'en change aucun)
      return r;
    } catch (e) {
      setMeldung(klartextBreit(tt("Nicht gespeichert") + ": " + String((e && e.message) || e)));
      return null;
    } finally { setBusy(false); }
  };

  const anlegen = async () => {
    const r = await tun(() => MAGASIN.anlegen({ titel }));
    if (r && r.mappe) { setGewaehlt(r.mappe.id); setTitel(""); }
  };
  const verkehrt = !!(form.von && form.bis && form.von > form.bis); const umfangZiehen = () => verkehrt ? null : tun(() => MAGASIN.umfangSetzen({
    id: mappe.id, basis: mappe.version, baustellen: baustellen || [],
    auswahl: {
      zeitraum: form.von || form.bis ? { von: form.von || null, bis: form.bis || null } : null,
      kunde: form.kunde, stichprobe: Number(form.stichprobe) || 0, graine: form.graine,
    },
  }));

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

  return (
    <div className="amp" data-anker="auditmappe.schirm">
      <header className="amp-kopf" data-anker="auditmappe.kopf">
        <h3 className="amp-h3">
          {tt("Audit-Mappe")}
          <span className="amp-info" tabIndex={0} role="note"
            title={tt("Ein Audit wird vorbereitet, wie der Prüfer es führt: Umfang mit wiederholbarer Stichprobe, die Nachweiskette je Baustelle, die offenen Lücken und die Übergabe an das Nachweis-Paket.")}>
            ⓘ
          </span>
        </h3>
        {mappen.length
          ? <JosanWahl className="amp-inp" value={mappe ? mappe.id : ""} data-anker="auditmappe.wahl"
            aria-label={tt("Audit-Mappe")} onChange={(e) => { setGewaehlt(e.target.value); setOffen(null); }}>
            {mappen.map((m) => <option key={m.id} value={m.id}>{m.titel}</option>)}
          </JosanWahl>
          : null}
        {mappe
          ? <span className="amp-version" data-anker="auditmappe.version">
            {tt("Version")} {mappe.version}
          </span>
          : null}
      </header>

      {meldung ? <p className="amp-warn" role="alert" data-anker="auditmappe.meldung">{meldung}</p> : null}
      {!darf ? <p className="amp-leer" data-anker="auditmappe.nurlesen">{grund}</p> : null}

      {darf
        ? <div className="amp-anlegen" data-anker="auditmappe.anlegen">
          <input className="amp-inp" value={titel} placeholder={tt("Titel")} aria-label={tt("Titel")}
            onChange={(e) => setTitel(e.target.value)} />
          <button type="button" className="amp-btn" disabled={busy || !clean(titel)} onClick={anlegen} title={busy ? tt("Wird gespeichert …") : !clean(titel) ? tt("Zuerst einen Titel eingeben") : undefined}>
            {tt("Neue Audit-Mappe")}
          </button>
        </div>
        : null}

      {mappe && mappe.zurueckgezogen
        ? <div className="amp-warn" data-anker="auditmappe.zurueckgezogen">
          {tt("Zurückgezogen")}: {mappe.zurueckgezogen.grund}
          {darf
            ? <button type="button" className="amp-btn" data-anker="auditmappe.wiederherstellen" disabled={busy} title={busy ? tt("Wird gespeichert …") : undefined}
              onClick={() => tun(() => MAGASIN.wiederherstellen({ id: mappe.id, basis: mappe.version }))}>
              {tt("Wiederherstellen")}
            </button>
            : null}
        </div>
        : null}
      {darfHier
        ? <details className="amp-rueckzug" data-anker="auditmappe.zurueckziehen">
          <summary>{tt("Audit-Mappe zurückziehen")}</summary>
          <div className="amp-anlegen">
            <input className="amp-inp" value={rueckzugGrund} placeholder={tt("Grund")} aria-label={tt("Grund")}
              onChange={(e) => setRueckzugGrund(e.target.value)} />
            <button type="button" className="amp-btn" disabled={busy || !clean(rueckzugGrund)} title={busy ? tt("Wird gespeichert …") : !clean(rueckzugGrund) ? tt("Zurückziehen braucht einen Grund") : undefined}
              onClick={async () => {
                const r = await tun(() => MAGASIN.zurueckziehen({ id: mappe.id, basis: mappe.version, grund: rueckzugGrund }));
                if (r && !r.refus) setRueckzugGrund("");
              }}>
              {tt("Zurückziehen")}
            </button>
          </div>
        </details>
        : null}

      {!mappe
        ? <p className="amp-leer" data-anker="auditmappe.leer">{tt("Noch keine Audit-Mappe angelegt.")}</p>
        : <>
          <section className="amp-teil" data-anker="auditmappe.umfang">
            <h4 className="amp-h4"><span className="amp-n" aria-hidden="true">1</span>{tt("Umfang")}</h4>
            {mappe.umfang
              ? <p className="amp-satz" data-anker="auditmappe.umfang.stand">
                {mappe.baustellen.map((b) => b.aNummer).join(", ")}
                {mappe.umfang.graine
                  ? <span className="amp-graine"> · {tt("Startwert")}: <code>{mappe.umfang.graine}</code> · {mappe.umfang.stichprobe}/{mappe.umfang.ausWievielen}</span>
                  : null}
              </p>
              : <p className="amp-leer">{tt("Noch kein Umfang festgelegt.")}</p>}
            {baustellen === null
              ? <p className="amp-stumm" data-anker="auditmappe.projekte.ungelesen">{tt("Projekte")} · {tt("nicht gelesen")}</p>
              : null}
            {darfHier && baustellen !== null
              ? <div className="amp-felder">
                <label className="amp-feld"><span>{tt("Von")}</span>
                  <DatumFeld className="amp-inp" value={form.von} onChange={(e) => setForm({ ...form, von: e.target.value })} />
                </label>
                <label className="amp-feld"><span>{tt("Bis")}</span>
                  <DatumFeld className="amp-inp" value={form.bis} onChange={(e) => setForm({ ...form, bis: e.target.value })} />
                </label>
                <label className="amp-feld"><span>{tt("Kunde")}</span>
                  <JosanWahl className="amp-inp" value={form.kunde} onChange={(e) => setForm({ ...form, kunde: e.target.value })}>
                    <option value="">{tt("Alle")}</option>
                    {kunden.map((k) => <option key={k} value={k}>{k}</option>)}
                  </JosanWahl>
                </label>
                <label className="amp-feld"><span>{tt("Stichprobe")}</span>
                  <input className="amp-inp" type="number" min="0" inputMode="numeric" value={form.stichprobe}
                    onChange={(e) => setForm({ ...form, stichprobe: e.target.value })} />
                </label>
                <label className="amp-feld"><span>{tt("Startwert")}</span>
                  <span className="amp-zeile">
                    <input className="amp-inp" value={form.graine} onChange={(e) => setForm({ ...form, graine: e.target.value })} />
                    <button type="button" className="amp-btn" data-anker="auditmappe.graine.neu"
                      onClick={() => setForm({ ...form, graine: neuerStartwert() })}>{tt("Neu")}</button>
                  </span>
                </label>
                <button type="button" className="amp-btn amp-btn-stark" data-anker="auditmappe.ziehen"
                  disabled={busy || baustellen === undefined || verkehrt} onClick={umfangZiehen}   // REV-AUDIT 2 : Von après Bis écartait tous les chantiers datés — un Umfang vide, enregistré sans un mot
                  title={busy || baustellen === undefined ? tt("Wird geladen …") : verkehrt ? tt("Von liegt nach Bis") : ""}>
                  {tt("Umfang festlegen")}
                </button>
              </div>
              : null}
          </section>

          <section className="amp-teil" data-anker="auditmappe.kette">
            <h4 className="amp-h4"><span className="amp-n" aria-hidden="true">2</span>{tt("Nachweiskette")}</h4><MappeUrsachePanel ketten={ketten} nks={quellen ? quellen.nks : null} />{/* Z1 F5b (13.12) : Abweichung mit ihrer Ursache in der Kette (AUS : rien) */}
            {!ketten.length ? <p className="amp-leer">{tt("Noch kein Umfang festgelegt.")}</p> : null}
            {/* R3.3 : la liste porte la MAPPE comme clef. Sans elle, changer
                de mappe gardait le formulaire Gleissicherung d une A-Nummer
                commune avec sa saisie non enregistree, et « Speichern » la
                posait dans l AUTRE mappe. Une nouvelle version de la meme
                mappe ne remonte rien (S093-1). */}
            <ul className="amp-baustellen" key={mappe.id}>
              {ketten.map((k) => {
                const auf = (offen === null ? ketten[0] && ketten[0].aNummer : offen) === k.aNummer;
                return (
                  <li key={k.aNummer} className="amp-bs" data-anker="auditmappe.baustelle" data-anummer={k.aNummer}>
                    <button type="button" className="amp-bs-kopf" aria-expanded={auf}
                      data-anker="auditmappe.baustelle.oeffnen" onClick={() => setOffen(auf ? "" : k.aNummer)}>
                      <b className="amp-bs-t">{k.aNummer}{k.baustelle && k.baustelle !== k.aNummer ? " · " + k.baustelle : ""}</b>
                      <span className="amp-summe">
                        <span className="amp-z amp-z-da">{k.da}</span>
                        <span className="amp-z amp-z-fehlt">{k.fehlt}</span>
                        <span className="amp-z amp-z-stumm">{k.ungemessen}</span>
                      </span>
                    </button>
                    {auf
                      ? <div className="amp-bs-inhalt">
                        <ol className="amp-glieder">
                          {k.glieder.map((g) => (
                            <li key={g.code} className="amp-glied" data-anker="auditmappe.glied" data-glied={g.code}>
                              <span className="amp-glied-t">{tt(g.wort)}</span>
                              <Stand stand={g.stand} kurz={g.kurz} anker="auditmappe.glied.stand" />
                              {g.herkunft
                                ? <span className="amp-herkunft">{tt(g.herkunft === "hand" ? "von Hand" : "gemessen")}</span>
                                : null}
                              {darfHier && g.herkunft !== "gemessen"
                                ? <JosanWahl className="amp-inp amp-inp-klein" value={g.stand} disabled={busy}
                                  data-anker="auditmappe.glied.setzen" aria-label={tt(g.wort)}
                                  onChange={(e) => tun(() => MAGASIN.befundSetzen({
                                    id: mappe.id, basis: mappe.version, aNummer: k.aNummer, glied: g.code, stand: e.target.value,
                                  }))}>
                                  {Object.values(MAILLON_STAND).map((s) => <option key={s} value={s}>{tt(STAND_WORT[s])}</option>)}
                                </JosanWahl>
                                : null}
                            </li>
                          ))}
                        </ol>
                        <GleisFormular key={k.aNummer} eintrag={mappe.gleis[k.aNummer]}
                          detail={k.gleis} darf={darfHier} busy={busy}
                          onSpeichern={(w) => tun(() => MAGASIN.gleisSetzen({
                            id: mappe.id, basis: mappe.version, aNummer: k.aNummer, ...w,
                          }))} />
                      </div>
                      : null}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="amp-teil" data-anker="auditmappe.luecken">
            <h4 className="amp-h4"><span className="amp-n" aria-hidden="true">3</span>{tt("Lücken")}</h4>
            {!lueckenListe.length
              ? <p className="amp-leer">{ketten.length ? tt("Keine offene Lücke.") : tt("Noch kein Umfang festgelegt.")}</p>
              : <ul className="amp-liste">
                {lueckenListe.map((l) => (
                  <li key={`${l.aNummer}:${l.glied}`} className={`amp-luecke amp-luecke-${l.stand}`} data-anker="auditmappe.luecke">
                    <b>{l.aNummer}</b>
                    <span className="amp-glied-t">{tt(l.wort)}</span>
                    <Stand stand={l.stand} anker="auditmappe.luecke.stand" />
                  </li>
                ))}
              </ul>}
          </section>

          <section className="amp-teil" data-anker="auditmappe.paket">
            <h4 className="amp-h4"><span className="amp-n" aria-hidden="true">4</span>{tt("Nachweis-Paket")}</h4>
            {pakete
              ? <div className="amp-summe amp-summe-gross" data-anker="auditmappe.paket.summe">
                <span className="amp-z">{pakete.summe.baustellen}</span><span>{tt("Baustellen")}</span>
                <span className="amp-z amp-z-da">{pakete.summe.da}</span><span>{tt("vorhanden")}</span>
                <span className="amp-z amp-z-fehlt">{pakete.summe.fehlt}</span><span>{tt("fehlt")}</span>
                <span className="amp-z amp-z-stumm">{pakete.summe.ungemessen}</span><span>{tt("nicht gemessen")}</span>
              </div>
              : null}
            <p className="amp-satz">{tt("Das Nachweis-Paket aus dieser Mappe trägt ihren Umfang (die Kästen ihrer Baustellen im Zeitraum) und jedes Glied als Prüfpunkt: Lücken und nicht Gemessenes stehen im Manifest, nichts wird verschwiegen.")}</p><button type="button" className="amp-btn" data-anker="auditmappe.paket.vorbereiten" onClick={paketAusMappe} disabled={paketLauf || !ketten.length} title={!ketten.length ? tt("Noch kein Umfang festgelegt.") : tt("JSON-Manifest mit Prüfsummen und PDF-Fassung herunterladen")}>{paketLauf ? tt("Wird vorbereitet …") : tt("Nachweis-Paket aus dieser Mappe")}</button>{paketStand ? <p className="amp-satz" role="status" data-anker="auditmappe.paket.stand">{paketStand.kaesten != null ? `${tt("Nachweis-Paket vorbereitet")}: ${paketStand.kaesten} ${tt("Kästen")} · ${tt("Lücken")}: ${paketStand.luecken} · ${paketStand.vollstaendig ? tt("vollständig") : tt("nicht vollständig")}` : null}{paketStand.fehler ? <span className="amp-warn"> {tt(paketStand.fehler)}</span> : null}</p> : null}{schalterAn(MAPPE_PDF_SCHALTER) ? <button type="button" className="amp-btn" data-anker="auditmappe.pdf" disabled={busy} title={busy ? tt("Wird gespeichert …") : undefined} onClick={() => mappePdfHerunterladen({ mappe, ketten, lueckenListe, pakete, stichtag }).catch((e) => setMeldung(klartextBreit(tt("PDF nicht erstellt") + ": " + String((e && e.message) || e))))}> {tt("Als PDF")}</button> : null}
            {onGehZu
              ? <button type="button" className="amp-btn" data-anker="auditmappe.paket.datencenter"
                onClick={() => onGehZu("datencenter")}>{tt("Zum Datencenter")}</button>
              : null}
            {mappe.versionen.length
              ? <details className="amp-versionen" data-anker="auditmappe.versionen">
                <summary>{tt("Versionen")}</summary>
                <ol className="amp-liste">
                  {mappe.versionen.slice().reverse().map((v) => (
                    <li key={v.version} className="amp-satz">
                      {/* S093-2 (BUGS-947) : la date se composait en coupant la
                          chaine ISO aux 16 premiers caracteres — donc l heure de
                          Greenwich. Une version posee a 00:30 a Berlin
                          s affichait la veille a 22:30, et l auditeur qui lit
                          l historique de la mappe ne lisait pas l heure a
                          laquelle le geste a eu lieu. `berlinZeit` est la porte
                          de la maison pour cela, et elle nomme Europe/Berlin. */}
                      {tt("Version")} {v.version} · {v.am ? berlinZeit(v.am) : "—"}{v.von ? " · " + (/@/.test(String(v.von)) ? tt("Konto") : v.von) : ""}{/* REV-AUDIT 6 : une adresse e-mail n'est pas un nom (AUD-D15-004) */}
                    </li>
                  ))}
                </ol>
              </details>
              : null}
          </section>
        </>}
    </div>
  );
}

// ------------------------------------------------------------
//  14.11.2026 · P82 (M2) — LA PORTE DU PARCOURS GUIDE, en fin de fichier : les
//  lignes au-dessus sont citees par numero, aucune ne bouge. Interrupteur
//  `audit:parcours_gefuehrt` (carte `read_from`, valeur "ein") : EIN, l'ecran
//  s'ouvre sur l'assistant en six pas (AuditParcours.jsx), qui garde l'ecran
//  d'hier sous « Ausfuehrliche Ansicht ». AUS (par defaut) : l'ecran d'hier,
//  avec les memes proprietes. `parcours` ne sert qu'aux bancs et a la scene
//  locale, qui n'ont pas de carte.
// ------------------------------------------------------------
export default function AuditMappe({ parcours = null, ...props }) {
  const an = parcours === null ? auditParcoursAn() : !!parcours;
  return an ? <AuditParcours {...props} Klassisch={AuditMappeKlassisch} /> : <AuditMappeKlassisch {...props} />;
}
