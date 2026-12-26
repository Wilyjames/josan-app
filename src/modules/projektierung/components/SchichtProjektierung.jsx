// ============================================================
//  PROJEKTIERUNG · LA PUCE D'UNE SCHICHT, ET LE RACCORD DANS LA COQUE
//
//  Ordre du propriétaire, 16.11.2026 : « le raccord avec le reste de l'app
//  doit être optimisé ». Deux composants, tous deux ÉTEINTS quand la clé
//  `projektierung:modul` l'est (ils rendent `null` avant tout hook, toute
//  lecture et tout chargement : l'app est celle d'avant) :
//
//    · `SchichtProjektierung` (export par défaut) : dans le détail d'une
//      Schicht, une ligne par numéro de Sicherungsplan cité — l'état de sa
//      Projektierung, le lien qui ouvre le module sur ce dossier (ou sur
//      la lecture du plan quand aucun dossier n'existe) et, depuis le
//      16.11.2026 (« chaque planification commence par le SiPla »), le
//      CONTRÔLE de cette Schicht contre le plan (planKontrolle.js) : verdict
//      et une phrase par écart, rangées par thème (`KontrolleBlock`) ;
//    · `ProjektierungAnschluss` : invisible, à monter une fois dans la coque
//      de la Disposition. Il ouvre la vue quand un saut est demandé
//      (sprung.js) et tient les Erinnerungen du module dans la cloche
//      (meldungen.js), à la manière des sentinelles de la maison
//      (projekte/components/LvWaechter.jsx).
//
//  Ce fichier reste léger pour la coque : le magasin des dossiers
//  (repository.js, et avec lui les règles de calcul) n'est chargé qu'à la
//  demande, module allumé.
//
//  Calcul : verbindung.js, meldungen.js (bancs à leur nom).
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { useAutomatikDarf } from "../../../lib/automatikTor.js"; import { ladenNachDerLage } from "../../../lib/nachDerLage.js";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { berlinTag, dayDate, isoDay, montagVonWeekTag } from "../../../lib/dates.js";
import { ALLE_PROFILE } from "../../../lib/roles.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { waechterTor, sollSignatur, istVerweigerung } from "../../notifications/waechterTor.js";
import { abgleichMeldenAn, kastenSiplaAn, projektierungDarf, projektierungModulAn, prueferPersonAn } from "../schalter.js";   // prueferPersonAn : F3 C19 (30.11)
import { STAND_WORT, nummernDerSchicht, nummernImPlan, schichtVerbindung, verbindungLaden } from "../verbindung.js";
import { MELDUNG_PRAEFIX, MELDUNG_TYP, meldungEmpfaenger, projektierungMeldungen, aktiveKontenAus, pruefPersonGebraucht } from "../meldungen.js"; import { dispoKontenLesen } from "../../dispoteam/kontenLeser.js";   // G2 (C19, réserve 2) : le compte nommé encore actif ?
import { abgleichGesamt, abgleichKandidaten, besetzungMeldungen } from "../besetzungAbgleich.js";
import { abgleichStandSetzen } from "../abgleichStand.js";
import { useAbgleichDossiers } from "../abgleichAbfrage.js";
import { verbindungText } from "../hinweisTextVerbindung.js";
import { SPRUNG_ANSICHT, qualisGemerkt, qualisMerken, sprungAbonnieren, sprungAnfordern, sprungNehmen, sprungOhneZiel } from "../sprung.js";
import { THEMA_WORT, abweichungenAufteilung, kontrolleSatz, urteilWort } from "../hinweisTextKontrolle.js";
import "../projektierung.css"; import { useSinnMelden, projektierungKonstate } from "../../zwillingZustand/assistenten.js";   // Z1 fix 4 (zeilenneutral)

const STAND_CHIP = { fehlt: "kf-chip orange", entwurf: "kf-chip grau", zur_pruefung: "kf-chip orange", geprueft: "kf-chip gruen", abgelaufen: "kf-chip orange" };
const EINE_MINUTE = 60_000;

/** L'index et les validités des numéros demandés, par la porte de lecture du module. */
async function lesen(nummern) {
  const { projektierungRepository } = await import("../repository.js");
  return verbindungLaden(nummern, projektierungRepository);
}

/**
 * Le contrôle d'une Schicht contre son plan : le dossier se charge à la
 * demande, avec les réglages de la maison et le calcul (rien de tout cela
 * n'entre dans la coque tant que la clé est éteinte).
 */
async function kontrollieren(id, eingabe) {
  const [{ projektierungRepository }, { schichtKontrolle, detailWoche, materialAmTag }] = await Promise.all([import("../repository.js"), import("../planKontrolle.js")]);
  const [d, r] = await Promise.all([projektierungRepository.laden(id), projektierungRepository.regelwerkLesen().catch(() => null)]);
  if (!d || d.fehler || !d.dossier) return { fehler: "dossier_nicht_gelesen" };
  const haus = r && !r.fehler && r.werte ? r.werte : {};
  const w = detailWoche({ ...eingabe, mat: materialAmTag(eingabe.planMaterial, eingabe.datum) });
  if (!w) return { fehler: "datum_unbekannt" };
  return { kontrolle: schichtKontrolle({ dossier: d.dossier, schicht: w.schicht, weeks: w.weeks, qualis: eingabe.qualis, haus, heute: eingabe.heute }),
    hausFehlt: !r || !!r.fehler || r.frisch === false };   // audit modA 08.12 : les réglages non lus se disent (le calcul garde les valeurs par défaut)
}

const URTEIL_CHIP = { entspricht: "kf-chip gruen", abweichung: "kf-chip orange", offen: "kf-chip grau" };
const STUFE_CHIP = { abweichung: "kf-chip orange", hinweis: "kf-chip grau", ok: "kf-chip gruen" };
const STUFE_WORT = { abweichung: "Abweichung", hinweis: "Hinweis", ok: "erfüllt" };

/**
 * Le verdict d'une Schicht et ses lignes, thème par thème. N'affiche que ce
 * que planKontrolle.js rend ; `mitOk` montre aussi ce qui a été vérifié et tient.
 * @param {object} p
 * @param {object} p.kontrolle  rendu par `schichtKontrolle()`
 */
export function KontrolleBlock({ kontrolle, mitOk = true }) {
  if (!kontrolle || !kontrolle.urteil) return null;
  const z = kontrolle.zaehler || { abweichungen: 0 };
  return (
    <div className="pj-kontrolle pj-ruhig" data-anker="projektierung.kontrolle" data-urteil={kontrolle.urteil}>
      {/* Une Schicht passée : son personnel et son matériel ne sont plus jugés, le vert plein ne s'affiche pas. */}
      <span className={kontrolle.urteil === "entspricht" && kontrolle.vergangen ? "kf-chip grau" : URTEIL_CHIP[kontrolle.urteil] || "kf-chip grau"} data-anker="projektierung.kontrolle.urteil" data-vergangen={kontrolle.vergangen ? "ja" : undefined}>{tt(urteilWort(kontrolle.urteil, z.abweichungen, { vergangen: kontrolle.vergangen === true }))}</span>
      {kontrolle.urteil === "abweichung" && abweichungenAufteilung(z) && <div className="fns" data-anker="projektierung.kontrolle.aufteilung">{tt(abweichungenAufteilung(z))}</div>}
      {(kontrolle.vorbehalte || []).length > 0 && kontrolle.urteil === "entspricht" && <div className="fns">{tt("Vorbehalt: nicht alles war hier prüfbar, siehe Hinweise.")}</div>}
      {(kontrolle.themen || []).map((t) => {
        const zeilen = t.zeilen.filter((x) => mitOk || x.stufe !== "ok");
        if (!zeilen.length) return null;
        return (
          <div key={t.thema} className="pj-kontrolle-thema" data-anker="projektierung.kontrolle.thema" data-thema={t.thema}>
            <div className="fns pj-kontrolle-thema-t"><b>{tt(THEMA_WORT[t.thema] || t.thema)}</b></div>
            {zeilen.map((x, i) => (
              <div key={`${x.code}|${i}`} className="fns pj-kontrolle-zeile" data-anker="projektierung.kontrolle.zeile" data-stufe={x.stufe} data-code={x.code}>
                <span className={STUFE_CHIP[x.stufe] || "kf-chip grau"}>{tt(STUFE_WORT[x.stufe] || "Hinweis")}</span>{" "}{tt(kontrolleSatz(x))}
              </div>))}
          </div>);
      })}
    </div>
  );
}

function Kontrolle({ id, version, eingabe }) {
  const schluessel = JSON.stringify([id, version, eingabe.datum, eingabe.von, eingabe.bis, eingabe.z, eingabe.personen, eingabe.planMaterial, eingabe.titel, eingabe.adresse, eingabe.status, eingabe.heute, Array.isArray(eingabe.qualis) ? eingabe.qualis.length : null]);
  const q = useQuery({ queryKey: ["projektierung", "kontrolle", schluessel], queryFn: () => kontrollieren(id, eingabe), enabled: Boolean(id), staleTime: EINE_MINUTE });
  if (q.isLoading) return <div className="fns">{tt(kontrolleSatz({ code: "wird_geprueft" }))}</div>;
  if (!q.isSuccess || !q.data || q.data.fehler) return <div className="fns">{tt(kontrolleSatz({ code: (q.data && q.data.fehler) || "dossier_nicht_gelesen" }))}</div>;
  return <>{q.data.hausFehlt && <div className="fns" data-anker="projektierung.kontrolle.haus-fehlt"><span className="pj-achtung">{tt("Die Rechenregeln des Hauses konnten nicht gelesen werden.")}</span>{" "}{tt("Geprüft wurde mit den Standardwerten.")}</div>}<KontrolleBlock kontrolle={q.data.kontrolle} /></>;
}

/** Le jour de la Schicht, à partir de la clé de la Baustelle (`<weekTag>|<bi>`) et de l'index du jour. */
function schichtTag(baustelleKey, tag) {
  const weekTag = String(baustelleKey || "").split("|")[0];
  return isoDay(dayDate(montagVonWeekTag(weekTag), tag)) || null;
}

function Zeilen({ z, datum, gehZu, eingabe }) {
  const nummern = useMemo(() => nummernDerSchicht(z), [z]);
  const q = useQuery({ queryKey: ["projektierung", "verbindung", nummern.join(",")], queryFn: () => lesen(nummern), enabled: nummern.length > 0, staleTime: EINE_MINUTE });
  // « Chaque planification commence par le Sicherungsplan » : une Schicht ouverte sans numéro le dit.
  if (!nummern.length) return eingabe ? (
    <div className="hint no-print pj-ruhig" data-anker="schicht-detail.projektierung" data-stand="ohne_sipla">
      <span className="kf-chip grau">{tt("Kein Sicherungsplan eingetragen")}</span>{" "}
      <button type="button" className="linkbtn" onClick={() => (gehZu ? gehZu({}) : sprungOhneZiel())}>{tt("Sicherungsplan lesen")}</button>
      <div className="fns">{tt(kontrolleSatz({ code: "schicht_ohne_sicherungsplan" }))}</div>
    </div>) : null;
  const gelesen = q.isSuccess && q.data && Array.isArray(q.data.eintraege);
  const zeilen = gelesen ? schichtVerbindung(z, q.data.eintraege, { datum, heute: berlinTag(new Date()) }).zeilen : [];
  const springe = (ziel) => (gehZu ? gehZu(ziel) : sprungAnfordern(ziel));
  return (
    <div className="hint no-print pj-ruhig" data-anker="schicht-detail.projektierung">
      {!gelesen && <span className="kf-chip grau">{tt("Projektierung")}: {tt(q.isLoading ? "wird gelesen" : "nicht gelesen")}</span>}
      {gelesen && !q.data.frisch && <div className="fns">{tt(verbindungText("verbindung_nicht_frisch"))}</div>}
      {zeilen.map((s) => (
        <div key={s.nummer} data-anker="schicht-detail.projektierung.zeile" data-stand={s.stand}>
          <b className="tnum">{s.nummer}</b>{" "}
          <span className={STAND_CHIP[s.stand] || "kf-chip grau"}>{tt("Projektierung")}: {tt(STAND_WORT[s.stand])}</span>{" "}
          <button type="button" className="linkbtn" onClick={() => springe({ nummer: s.nummer, id: s.id })}>
            {tt(s.id ? "Projektierung öffnen" : "Sicherungsplan lesen")}
          </button>
          {s.hinweise.map((h) => <div key={h.code} className="fns">{tt(verbindungText(h.code))}</div>)}
          {eingabe && s.id && <Kontrolle id={s.id} version={s.version} eingabe={eingabe} />}
          {eingabe && !s.id && <div className="fns">{tt(kontrolleSatz({ code: "kein_dossier" }))}</div>}
        </div>
      ))}
    </div>
  );
}

/**
 * La puce du détail d'une Schicht.
 * @param {object} p
 * @param {object} p.z              le Zusatz de la cellule de jour
 * @param {string} [p.baustelleKey] `<weekTag>|<bi>` (donne le jour de la Schicht, avec `tag`)
 * @param {number} [p.tag]          index du jour dans la semaine
 * @param {string} [p.datum]        le jour de la Schicht en ISO, s'il est déjà connu de l'appelant
 * @param {string} [p.drole]        profil courant
 * @param {Function} [p.gehZu]      reçoit `{ nummer, id }` ; sans elle, le saut est demandé à `ProjektierungAnschluss`
 * Pour le contrôle (sans elles, seule la puce paraît) :
 * @param {Array}  [p.personen]     les personnes du jour (SchichtDetail : `{ name, funktion, id }`)
 * @param {string} [p.von]          début de la Schicht « HH:MM » ; [p.bis] fin
 * @param {Array}  [p.planMaterial] le matériel du chantier (nachweis.js `materialAusPlan`) ; null = pas lu
 * @param {string} [p.titel]        le nom du Kasten ; [p.adresse] son adresse (lieu, km)
 * @param {string} [p.status]       le statut de la Schicht (« Storniert » : pas jugée)
 * @param {Array}  [p.qualis]       le registre des titres ; absent = pas lu ici (dit comme Hinweis)
 */
export default function SchichtProjektierung({ z, baustelleKey = "", tag = 0, datum = null, drole = null, gehZu = null, personen = null, von = "", bis = "", planMaterial = null, titel = "", adresse = "", qualis = null, status = "" }) {
  if (!projektierungModulAn() || !projektierungDarf(drole)) return null;
  const tagIso = datum || schichtTag(baustelleKey, tag);
  const eingabe = Array.isArray(personen) ? { z, datum: tagIso, tag, von, bis, personen, planMaterial, titel, adresse, status, qualis: Array.isArray(qualis) ? qualis : qualisGemerkt(), heute: berlinTag(new Date()) } : null;
  return <Zeilen z={z} datum={tagIso} gehZu={gehZu} eingabe={eingabe} />;
}

function Anschluss({ weeks, oeffneZiel, qualis }) {
  useEffect(() => { qualisMerken(qualis); return () => qualisMerken(null); }, [qualis]);
  // ① Le saut : la puce dépose sa cible (sprung.js), la coque ouvre la vue ;
  //    refusée, la cible est retirée pour ne pas ouvrir un dossier plus tard.
  useEffect(() => sprungAbonnieren(() => {
    if (typeof oeffneZiel !== "function" || oeffneZiel({ view: SPRUNG_ANSICHT }) === false) sprungNehmen();
  }), [oeffneZiel]);

  // ② Les Erinnerungen. Le jour est un état : il réveille le calcul tous les quarts d'heure.
  const [heute, setHeute] = useState(() => berlinTag(new Date()));
  useEffect(() => {
    const id = setInterval(() => setHeute(berlinTag(new Date())), 15 * EINE_MINUTE);
    return () => clearInterval(id);
  }, []);
  const nummern = useMemo(() => nummernImPlan(weeks), [weeks]);
  const q = useQuery({ queryKey: ["projektierung", "verbindung", nummern.join(",")], queryFn: () => ladenNachDerLage(() => lesen(nummern)), staleTime: EINE_MINUTE });
  const [tor] = useState(() => waechterTor());
  // Les destinataires suivent les droits d'écriture du Wochenplan : la sentinelle se rejoue quand ils changent.
  const adressen = meldungEmpfaenger(ALLE_PROFILE, projektierungDarf).join(",");
  // ③ L'Abgleich der Besetzung (17.11.2026) : les dossiers des Schichten des prochains jours se
  //    chargent à part ; leur personnel est jugé contre le Sicherungsplan (besetzungAbgleich.js).
  const frisch = q.isSuccess && q.data && Array.isArray(q.data.eintraege) && q.data.frisch === true;
  const kandidaten = useMemo(() => (frisch ? abgleichKandidaten({ weeks, eintraege: q.data.eintraege, heute }) : []), [frisch, q.data, weeks, heute]);
  const qa = useAbgleichDossiers(kandidaten);
  // Un seul calcul de l'Abgleich, pour la cloche ET pour le Wochenplan (abgleichStand.js).
  // `fuer` dit de quelles entrées vient le rendu : un rendu d'avant n'est jamais pris pour l'actuel.
  const [gerechnet, setGerechnet] = useState(null);
  const dossiersGelesen = qa.isSuccess && qa.data && Array.isArray(qa.data.dossiers);
  useEffect(() => {
    if (!frisch || !kandidaten.length || !dossiersGelesen) return undefined;
    let lebt = true;
    (async () => {
      const { abgleichRechnen } = await import("../besetzungAbgleichLaden.js");
      const liste = abgleichRechnen({ dossiers: qa.data.dossiers, haus: qa.data.haus, weeks, qualis: Array.isArray(qualis) ? qualis : null, heute });
      if (lebt) setGerechnet({ fuer: { weeks, heute, qualis, kandidaten, daten: qa.data }, liste, ganz: qa.data.fehlend === 0 });
    })().catch((e) => console.warn("[projektierung] Abgleich", e));
    return () => { lebt = false; };
  }, [frisch, kandidaten, dossiersGelesen, qa.data, weeks, qualis, heute]);
  const abgleich = useMemo(() => {
    if (!frisch) return null;
    if (!kandidaten.length) return { liste: [], ganz: true };
    const f = gerechnet && gerechnet.fuer;
    return f && f.weeks === weeks && f.heute === heute && f.qualis === qualis && f.kandidaten === kandidaten && f.daten === qa.data ? gerechnet : null;
  }, [frisch, kandidaten, gerechnet, weeks, heute, qualis, qa.data]);
  // Le Wochenplan lit ce rendu ; entre deux calculs il garde le précédent (pas de clignotement).
  useEffect(() => { if (abgleich && kastenSiplaAn()) abgleichStandSetzen({ heute, schichten: abgleichGesamt(abgleich.liste).schichten }); }, [abgleich, heute]);
  const automatik = useAutomatikDarf(); useEffect(() => () => abgleichStandSetzen(null), []); useSinnMelden("projektierung_besetzung", (a) => projektierungKonstate(abgleichGesamt(a.liste)), abgleich && abgleich.ganz ? abgleich : null);   // Z1 fix 4 (zwilling:alle_sinne_1213, AUS : rien n'est bâti)
  useEffect(() => {
    // Jamais sur une source vide ou non lue (n°266) : un plan pas encore chargé
    // ou un index lu dans le miroir ressemblerait à « plus rien à signaler ».
    if (!Array.isArray(weeks) || !weeks.length || !frisch || !automatik) return undefined;   // 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne s'écrit seul (lib/automatikTor.js)
    // Des Schichten à juger et leurs dossiers pas (encore) lus : on attend. Ranger maintenant
    // effacerait les avertissements de l'Abgleich, qui portent le même préfixe.
    // Sous-clé `projektierung:abgleich_melden` éteinte : aucune cloche d'Abgleich, et les rappels n'attendent pas son calcul.
    const melden = abgleichMeldenAn();
    if (melden && (!abgleich || !abgleich.ganz)) return undefined;
    const empfaenger = adressen ? adressen.split(",") : [];
    if (!empfaenger.length) return undefined;
    let lebt = true;
    (async () => {
      const person = prueferPersonAn(); const aktiveKonten = person && pruefPersonGebraucht(q.data.eintraege) ? aktiveKontenAus(await dispoKontenLesen()) : null;   // G2 (C19, réserve 2) : lu seulement quand un compte est nommé
      if (!lebt) return;
      const erinnerungen = projektierungMeldungen({ weeks, eintraege: q.data.eintraege, heute, empfaenger, pruefPerson: person, aktiveKonten });   // F3 C19 : « pruefung » au compte nommé (clé AUS = les profils)
      const besetzung = melden && abgleich.liste.length ? besetzungMeldungen({ abgleiche: abgleich.liste, empfaenger, heute }) : { meldungen: [], soll: [] };
      if (!lebt) return;
      const meldungen = [...erinnerungen.meldungen, ...besetzung.meldungen];
      const soll = [...erinnerungen.soll, ...besetzung.soll];
      await tor.lauf(sollSignatur(meldungen.map((m) => [m.id, m.titel, m.text, m.prioritaet])), async () => {
        if (meldungen.length) await notificationsRepository.sendeAlle(meldungen);
        await notificationsRepository.raeumeAuf({ praefix: MELDUNG_PRAEFIX, typen: [MELDUNG_TYP], sollIds: soll });
      });
    })().catch((e) => { if (!istVerweigerung(e)) console.warn("[projektierung] Erinnerungen", e); });
    return () => { lebt = false; };
  }, [weeks, heute, frisch, q.data, tor, abgleich, adressen, automatik]);
  return null;
}

/**
 * Le raccord invisible, à monter une fois dans la coque de la Disposition.
 * @param {object} p
 * @param {Array} p.weeks          `data.weeks`
 * @param {string} p.drole         profil courant
 * @param {Function} p.oeffneZiel  la porte de navigation de la coque
 * @param {Array} [p.qualis]       le registre des titres de la coque (pour le contrôle des Schichten)
 */
export function ProjektierungAnschluss({ weeks, drole, oeffneZiel, qualis = null }) {
  if (!projektierungModulAn() || !projektierungDarf(drole)) return null;
  return <Anschluss weeks={weeks} oeffneZiel={oeffneZiel} qualis={qualis} />;
}
