// ============================================================
//  TAGESBERICHT — LE RÉFÉRENTIEL DE LA GESCHÄFTSFÜHRUNG (lot A8, 24.11.2026, SUIVI 1065n).
//
//  <StammEditor konten={[{profil_id, name, email, schreibt?}]} /> (schreibt false = Geschäftsführung : jamais proposée) : Funktionen, Aufgaben par fonction,
//  Zuordnungen, « Funktion übergeben », Personen (Standardzeit, couleur de registre) et
//  Einstellungen (Standardzeit du bureau).
//
//  Chaque geste fabrique une LISTE d'ops (stammOps.js), jugée localement avec les règles de
//  la RPC, montrée dans « Was sich ändert », puis envoyée EN BLOC (tout ou rien) par
//  stammSchreiben. Les erreurs du serveur (22023, 40001, 42501) s'affichent par fehlerKlartext.
//  Rien ne s'efface : renommer, retirer, passer une fonction = clore à la veille, ouvrir à `ab`.
//
//  Données : useStamm() (hooks.js, A3). Écriture : le `stammSchreiben` du hook s'il en
//  donne un, sinon tagesberichtRepository.stammSchreiben (repository.js, A3) ; après un
//  envoi réussi, le hook est relu (refetch). Les noms : la prop `konten`, sinon le nom tiré de l'adresse
//  (nameAusEmail, la voie de FIX10 — namenAus de TagesberichteTeam), jamais l'adresse brute quand un nom s'en tire.
//  Tout l'état vit dans ce composant (les sections sont de simples fonctions de rendu).
//  Styles : seulement les classes tb-* du contrat §4 (les listes de choix : JosanWahl, Wortlaut 459,
//  qui porte ses propres classes jw-*). Aucun lien avec la paie.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : aucune liste native (<select>)
import { berlinTag } from "../../../lib/dates.js";
import { keinFalschesGruenAn } from "../../../lib/keinFalschesGruen1219.js"; import { nameAusEmail } from "../../../lib/roles.js"; import { schalterAn } from "../../../lib/schalterKarte.js"; const ohneIdAn = () => { try { return schalterAn("fix:namen_ohne_id_1219") === true; } catch { return false; } };   // TB-3 : la voie de FIX10 (namenAus) pour un compte que `konten` ne nomme pas
import { useStamm } from "../hooks.js";
import { tagesberichtRepository, rangOp, geteiltOp } from "../repository.js";
import { REGISTERFARBEN, STANDARDZEIT } from "../konstanten.js";
import {
  aenderungenText, datumText, einstellungOp, fokusFunktionen, funktionenReihenfolge, funktionOp, funktionUebergeben, gilt,
  neueFunktionOp, opsPruefen, personOp, themaBeenden, themaOp, themaUmbenennen, themenReihenfolge,
  verschieben, zeitListe, zuordnungBeenden, zuordnungOp,
} from "../stammOps.js";
import { tagesberichtDesignAn, tagesberichtVertretungAn } from "../schalter.js";
// D5 (Fristen, 20261126120000) : « Frist » sur chaque Aufgabe, SEULEMENT sous la clé tagesbericht:fristen (AUS : le
//  formulaire d'hier aux mêmes octets, aucune requête).
import { tagesberichtFristenAn } from "../schalter.js";
import { FristStamm } from "./Fristen.jsx";
// Konzept-Rest B (D5) : « Umbenennen ab Datum » reporte la Frist sur la tâche neuve, sous la même clé seulement.
import { fristNachholenOffen, fristUmzugAb, fristUmzugPlan, fristUmziehen, fristVorgaenger } from "../fristenRepository.js";
import { fristenNeuLaden } from "../fristenHooks.js";
const fristenAnSicher = () => { try { return tagesberichtFristenAn() === true; } catch { return false; } };

const designAn = () => { try { return tagesberichtDesignAn() === true; } catch { return false; } };
// Design TB.2 n° 6 (lot 7) : le Rang des remplaçants et la case « geteilte Funktion » (D1, op « zuordnung » + rang,
//  op « funktion » + geteilt de tagesbericht_stamm_schreiben — la RPC existante) — sous tagesbericht:design ET la clé
//  de D (sans elle, le serveur ignore rang et geteilt). AUS : le formulaire d'hier aux mêmes octets.
const rangAn = () => { try { return designAn() && tagesberichtVertretungAn() === true; } catch { return false; } };

// M8 design3b : l'en-tête du Stamm des planches TB.2 (clé tagesbericht:design seulement)
export const STAMM_TITEL = "Stammdaten Tagesbericht";
export const STAMM_SATZ = "Funktionen, Aufgaben und Zuordnungen. Nichts wird gelöscht: Änderungen gelten ab einem Datum, die Vergangenheit bleibt.";

const REITER = [
  { key: "funktionen", label: "Funktionen" },
  { key: "aufgaben", label: "Aufgaben" },
  { key: "zuordnungen", label: "Zuordnungen" },
  { key: "uebergabe", label: "Funktion übergeben" },
  { key: "personen", label: "Personen" },
  { key: "einstellungen", label: "Einstellungen" },
];
const ROLLE_LABEL = { haupt: "Haupt", vertretung: "Vertretung" };
const ZEITEN = zeitListe();

/** Ce que rend useStamm(), quelle que soit sa forme (react-query ou objet maison). */
function stammLage(st) {
  const s = st || {};
  const daten = s.data ?? s.stamm ?? (Array.isArray(s.funktionen) ? s : null);
  const fehler = s.error ?? s.fehler ?? null;
  return {
    stamm: daten,
    laedt: !!(s.isLoading ?? s.laedt) && !daten,
    fehler: fehler ? String(fehler.fehler ?? fehler.message ?? fehler) : null,
    neuLaden: typeof s.refetch === "function" ? s.refetch : typeof s.neuLaden === "function" ? s.neuLaden : null,
    schreiben: typeof s.stammSchreiben === "function" ? s.stammSchreiben : typeof s.schreiben === "function" ? s.schreiben : null,
  };
}

// HOTFIX 27.11 (propriétaire : « la GF doit pouvoir modifier à sa guise les Aufgaben de tout le monde ») : sous la clé
//  tagesbericht:design SEULEMENT, TagesberichteTeam ouvre le Stamm depuis Lesen sur UNE personne (`fokus` = { profil_id,
//  name }) : l'onglet « Aufgaben », limité aux Funktionen que la personne porte aujourd'hui ou plus tard (haupt ou
//  vertretung), avec une ligne qui le dit, « ‹ Zurück zum Bericht » et « Alle Funktionen ». Les gestes et la RPC sont ceux
//  d'hier (tagesbericht_stamm_schreiben, leitung) : rien de neuf côté serveur. Sans `fokus` : l'écran d'hier, à l'octet.
export const FOKUS_SATZ = "Aufgaben gehören zur Funktion und gelten für alle, die sie tragen. Neue Aufgaben und Umbenennungen gelten ab dem gewählten Datum (Vorgabe: heute) und erscheinen ab dann im Tagesbericht; frühere Tage behalten ihren Wortlaut.";

const nachPosition = (a, b) => (a.position - b.position) || String(a.id).localeCompare(String(b.id));
const zeitraum = (ab, bis) => (bis ? `${datumText(ab)} – ${datumText(bis)}` : `${tt("ab")} ${datumText(ab)}`);

export function StammEditor({ konten = [], nichtGelesen = false, fokus = null, onZurueck = null } = {}) {
  const lage = stammLage(useStamm());
  const { stamm } = lage;
  const heute = berlinTag(new Date());
  const fristenAn = fristenAnSicher();

  const [reiter, setReiter] = useState(fokus && fokus.profil_id ? "aufgaben" : "funktionen");
  const [fokusAn, setFokusAn] = useState(!!(fokus && fokus.profil_id));
  const [form, setForm] = useState({});
  const [vorschau, setVorschau] = useState(null);     // { titel, ops, zeilen }
  const [meldung, setMeldung] = useState(null);       // { art: "fehler"|"ok", text, code }
  const [sendet, setSendet] = useState(false);

  const setze = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const wert = (k, vorgabe = "") => (form[k] === undefined ? vorgabe : form[k]);

  // Les comptes bureau : la prop d'abord (noms), puis les e-mails du Stamm, puis les personnes.
  // FIX10 r2 (verdict k97p F1) : un compte désactivé (aktiv false) n'est proposé que s'il est déjà connu du Stamm.
  const personen = useMemo(() => {
    const m = new Map();
    const imStamm = new Set([...((stamm && stamm.zuordnungen) || []), ...((stamm && stamm.personen) || [])].map((x) => x && x.profil_id));
    for (const k of konten || []) if (k && k.profil_id && (k.aktiv !== false || imStamm.has(k.profil_id))) m.set(k.profil_id, { profil_id: k.profil_id, name: k.name || "", email: k.email || "" });
    for (const z of (stamm && stamm.zuordnungen) || []) {
      const p = m.get(z.profil_id) || { profil_id: z.profil_id, name: "", email: "" };
      if (!p.email && z.email) p.email = z.email;
      m.set(z.profil_id, p);
    }
    for (const x of (stamm && stamm.personen) || []) if (!m.has(x.profil_id)) m.set(x.profil_id, { profil_id: x.profil_id, name: "", email: "" });
    return [...m.values()];
  }, [konten, stamm]);
  // 20261127110000 (propriétaire, 27.11) : la Geschäftsführung n'écrit pas de Tagesbericht — jamais proposée (Zuordnung,
  //  Übergabe, Personen) ; le serveur refuse de toute façon une affectation neuve. Les noms restent lisibles (name()).
  const kandidaten = useMemo(() => {
    const ohne = new Set((konten || []).filter((k) => k && k.profil_id && k.schreibt === false).map((k) => k.profil_id));
    return ohne.size ? personen.filter((p) => !ohne.has(p.profil_id)) : personen;
  }, [konten, personen]);
  const name = (id) => {
    const p = personen.find((x) => x.profil_id === id);
    return (p && (p.name || nameAusEmail(p.email) || p.email)) || (ohneIdAn() ? tt("eine Person") : `${tt("Konto")} ${String(id || "").slice(0, 8)}`);   // E3 fix:namen_ohne_id_1219
  };

  const funktionen = useMemo(() => [...((stamm && stamm.funktionen) || [])].sort(nachPosition), [stamm]);
  const aktiveFunktionen = funktionen.filter((f) => !f.archiviert);
  const fName = (id) => (funktionen.find((f) => f.id === id) || { name: id }).name;

  const gesperrt = !!vorschau || sendet;

  /** Un geste → ses ops → jugées → l'aperçu. Une faute locale s'affiche, rien ne part.
   *  `fristVon` (D5, sous la clé fristen seulement) : la tâche renommée — sa Frist suivra la tâche neuve. */
  function vorbereiten(titel, baue, fristVon) {
    try {
      const ops = baue();
      const pruef = opsPruefen(ops, stamm);
      if (pruef) { setMeldung({ art: "fehler", text: pruef.meldung, code: "22023" }); return; }
      setMeldung(null);
      const plan = fristVon ? fristUmzugPlan(ops, fristVon) : null;
      if (plan) {
        // k97p R2 : daté dans le passé → la Frist de la neuve part d'aujourd'hui, et l'aperçu le dit
        const umzug = { ...plan, heute }, start = fristUmzugAb(umzug.ab, heute);
        setVorschau({ titel, ops, zeilen: [...aenderungenText(ops, stamm, { name }),
          `${tt("Frist (falls gesetzt) gilt ab")} ${datumText(start)} ${tt("für die neue Aufgabe; die alte behält ihre Erledigungen")}`
          + (start !== umzug.ab ? ` ${tt("(rückwirkend umbenannt: Fälligkeiten vor heute werden nicht übertragen)")}` : "")], fristUmzug: umzug });
        return;
      }
      setVorschau({ titel, ops, zeilen: aenderungenText(ops, stamm, { name }) });
    } catch (e) {
      setMeldung({ art: "fehler", text: fehlerKlartext(String((e && e.message) || e)), code: e && e.code });
    }
  }

  async function speichern() {
    if (!vorschau || sendet) return;
    const { ops, fristUmzug } = vorschau;
    setSendet(true);
    try {
      const r = lage.schreiben ? await lage.schreiben(ops) : await tagesberichtRepository.stammSchreiben(ops);
      if (r && r.fehler) {
        setMeldung({ art: "fehler", text: fehlerKlartext(String(r.fehler.message ?? r.fehler)), code: r.code ?? null });
        return;
      }
      const n = (r && (r.angewendet ?? (r.data && r.data.angewendet))) ?? ops.length;
      setVorschau(null);
      setForm({});
      if (fristUmzug) {
        // D5 : la tâche neuve existe ; sa Frist ensuite (la RPC existante). Un refus se dit, le renommage reste.
        const u = await fristUmziehen(fristUmzug);
        fristenNeuLaden();
        // k97p R1' : le message ne nomme le bouton que s'il s'offrira (fenêtre de rattrapage de la tâche neuve)
        const nachholen = fristNachholenOffen({ gueltig_ab: fristUmzug.ab }, fristUmzug.heute) ? ` — ${tt("„Frist erneut übertragen“ an der neuen Aufgabe")}` : "";
        const fristText = u && u.fehler ? ` · ${tt("Frist nicht übertragen")}: ${fehlerKlartext(String(u.fehler))}${nachholen}`
          : u && u.uebertragen ? ` · ${tt("Frist übertragen ab")} ${datumText((u.regel && u.regel.gueltig_ab) || fristUmzugAb(fristUmzug.ab, fristUmzug.heute))}` : "";
        setMeldung({ art: u && u.fehler ? "fehler" : "ok", text: `${tt("Gespeichert")} — ${n} ${n === 1 ? tt("Änderung") : tt("Änderungen")}${fristText}`,
          code: (u && u.code) || null });
      } else {
        setMeldung({ art: "ok", text: `${tt("Gespeichert")} — ${n} ${n === 1 ? tt("Änderung") : tt("Änderungen")}` });
      }
      if (lage.neuLaden) lage.neuLaden();
    } catch (e) {
      setMeldung({ art: "fehler", text: fehlerKlartext(String((e && (e.fehler || e.message)) || e)), code: (e && e.code) || null });
    } finally {
      setSendet(false);
    }
  }

  function verwerfen() { setVorschau(null); setMeldung(null); }

  // --- petits éléments --------------------------------------------------------
  const knopf = (label, onClick, { prim = false, aktion, aria, aus = gesperrt, grund } = {}) => (
    <button type="button" className={prim ? "tb-knopf tb-knopf-prim" : "tb-knopf"} data-aktion={aktion}
      aria-label={aria} disabled={aus} title={aus && grund ? grund : undefined} onClick={onClick}>{label}</button>
  );
  // banc 390 (audit-knopf-ohne-grund : « déjà en première place » se DIT) : une flèche au bord dit pourquoi elle refuse ;
  // sous la clé tagesbericht:design seulement (AUS : les octets d'hier, empreintes d-aus)
  const randGrund = (i, n, schritt) => (!designAn() ? undefined : schritt < 0 ? (i <= 0 ? tt("Steht schon ganz oben") : undefined)
    : (i >= n - 1 ? tt("Steht schon ganz unten") : undefined)
  );
  const textFeld = (label, k, vorgabe = "", { typ = "text" } = {}) => (
    <label className="tb-feld">
      <span className="tb-feld-label">{label}</span>
      <input className="tb-feld-text" type={typ} name={k} value={wert(k, vorgabe)} onChange={(e) => setze(k, e.target.value)} />
    </label>
  );
  const auswahl = (label, k, vorgabe, optionen) => (
    <label className="tb-feld">
      <span className="tb-feld-label">{label}</span>
      <JosanWahl className="tb-feld-text" name={k} aria-label={label} value={wert(k, vorgabe)} onChange={(e) => setze(k, e.target.value)}>
        {optionen.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </JosanWahl>
    </label>
  );
  const personOptionen = (leer) => [...(leer ? [{ value: "", label: leer }] : []),
    ...kandidaten.map((p) => ({ value: p.profil_id, label: name(p.profil_id) }))];
  const funktionOptionen = (leer, liste = aktiveFunktionen) => [...(leer ? [{ value: "", label: leer }] : []),
    ...liste.map((f) => ({ value: f.id, label: f.name }))];
  // HOTFIX 27.11 : la personne en focus (Lesen › « Aufgaben bearbeiten ») — ses Funktionen actives, sinon aucune limite
  const fokusAktiv = fokusAn && !!(fokus && fokus.profil_id);
  const fokusListe = fokusAktiv ? fokusFunktionen(stamm, fokus.profil_id, heute) : [];
  const fokusIds = new Set(fokusListe.map((x) => x.funktion_id));
  const aufgabenFunktionen = fokusAktiv ? aktiveFunktionen.filter((f) => fokusIds.has(f.id)) : aktiveFunktionen;
  const zeitOptionen = (leer) => [...(leer ? [{ value: "", label: leer }] : []), ...ZEITEN.map((z) => ({ value: z, label: z }))];

  // --- Funktionen ---------------------------------------------------------------
  function funktionenTeil() {
    const vorhandene = funktionen.map((f) => f.id);
    const naechste = Math.min(999, funktionen.reduce((m, f) => Math.max(m, f.position + 1), 0));
    return (
      <div className="tb-stamm-form">
        <ul className="tb-stamm-liste">
          {funktionen.map((f) => {
            const i = aktiveFunktionen.indexOf(f);
            return (
              <li key={f.id} className="tb-stamm-zeile" data-funktion={f.id}>
                {textFeld(f.archiviert ? `${tt("Name")} (${tt("archiviert")})` : tt("Name"), `fname.${f.id}`, f.name)}
                {!f.archiviert && knopf("↑", () => vorbereiten(tt("Reihenfolge der Funktionen"),
                  () => funktionenReihenfolge(verschieben(aktiveFunktionen, i, -1))), { aktion: `fhoch.${f.id}`, aria: tt("Nach oben"), aus: gesperrt || i <= 0, grund: randGrund(i, aktiveFunktionen.length, -1) })}
                {!f.archiviert && knopf("↓", () => vorbereiten(tt("Reihenfolge der Funktionen"),
                  () => funktionenReihenfolge(verschieben(aktiveFunktionen, i, 1))), { aktion: `frunter.${f.id}`, aria: tt("Nach unten"), aus: gesperrt || i >= aktiveFunktionen.length - 1, grund: randGrund(i, aktiveFunktionen.length, 1) })}
                {knopf(tt("Umbenennen"), () => vorbereiten(tt("Funktion umbenennen"),
                  () => [funktionOp({ ...f, name: wert(`fname.${f.id}`, f.name) })]), { aktion: `fumbenennen.${f.id}` })}
                {f.archiviert
                  ? knopf(tt("Wieder aktiv"), () => vorbereiten(tt("Funktion wieder aktiv"), () => [funktionOp({ ...f, archiviert: false })]), { aktion: `faktiv.${f.id}` })
                  : knopf(tt("Archivieren"), () => vorbereiten(tt("Funktion archivieren"), () => [funktionOp({ ...f, archiviert: true })]), { aktion: `farchiv.${f.id}` })}
              </li>
            );
          })}
        </ul>
        {!funktionen.length && <p className="tb-hinweis">{tt("Noch keine Funktion angelegt.")}</p>}
        <div className="tb-werkzeug">
          {textFeld(tt("Neue Funktion"), "neueFunktion")}
          {knopf(tt("Funktion anlegen"), () => vorbereiten(tt("Neue Funktion"),
            () => [neueFunktionOp({ name: wert("neueFunktion"), position: naechste, vorhandene })]), { aktion: "fanlegen" })}
        </div>
      </div>
    );
  }

  // --- HOTFIX 27.11 : la ligne de la personne en focus ---------------------------
  function fokusZeile(fid) {
    const fp = (id) => (funktionen.find((f) => f.id === id) || { position: 999 }).position;
    const teile = [...fokusListe].sort((a, b) => fp(a.funktion_id) - fp(b.funktion_id))
      .map((x) => `${fName(x.funktion_id)} (${tt(ROLLE_LABEL[x.art] || x.art)})`);
    return (
      <div className="tb-stamm-fokus" data-anker="tagesbericht.stamm.fokus" data-profil={fokus.profil_id}>
        <p className="tb-stamm-fokus-titel">{tt("Aufgaben von")} <strong>{fokus.name || name(fokus.profil_id)}</strong></p>
        <p className="tb-stamm-fokus-unter">{teile.length ? `${tt("Funktionen")}: ${teile.join(" · ")}` : tt("Keine Funktion zugeordnet — unter „Zuordnungen“ eine Funktion zuweisen.")}</p>
        <p className="tb-stamm-fokus-unter">{tt(FOKUS_SATZ)}</p>
        <div className="tb-werkzeug">
          {onZurueck ? knopf(tt("‹ Zurück zum Bericht"), onZurueck, { aktion: "fokus-zurueck", aus: sendet }) : null}
          {knopf(tt("Alle Funktionen"), () => { setFokusAn(false); if (fid) setze("aufgabenFunktion", fid); }, { aktion: "fokus-aus", aus: sendet })}
        </div>
      </div>
    );
  }

  // --- Aufgaben -----------------------------------------------------------------
  function aufgabenTeil() {
    const fid0 = wert("aufgabenFunktion", (aufgabenFunktionen[0] || {}).id || "");
    const fid = fokusAktiv && !fokusIds.has(fid0) ? (aufgabenFunktionen[0] || {}).id || "" : fid0;
    const alle = ((stamm && stamm.themen) || []).filter((t) => t.funktion_id === fid);
    const aktuelle = alle.filter((t) => !t.archiviert && (!t.gueltig_bis || t.gueltig_bis >= heute)).sort(nachPosition);
    const fruehere = alle.filter((t) => !aktuelle.includes(t)).sort((a, b) => String(b.gueltig_ab).localeCompare(String(a.gueltig_ab)));
    const naechste = Math.min(999, alle.reduce((m, t) => Math.max(m, t.position + 1), 0));
    return (
      <div className="tb-stamm-form">
        {fokusAktiv ? fokusZeile(fid) : null}
        {fokusAktiv
          ? auswahl(tt("Funktion"), "aufgabenFunktion", fid, funktionOptionen(aufgabenFunktionen.length ? null : tt("— keine Funktion —"), aufgabenFunktionen))
          : auswahl(tt("Funktion"), "aufgabenFunktion", fid, funktionOptionen(aktiveFunktionen.length ? null : tt("— keine Funktion —")))}
        <ul className="tb-stamm-liste">
          {aktuelle.map((t, i) => (
            <li key={t.id} className="tb-stamm-zeile" data-thema={t.id}>
              <span className="tb-thema-nr">{i + 1}</span>
              {textFeld(`${tt("Titel")} · ${zeitraum(t.gueltig_ab, t.gueltig_bis)}`, `ttitel.${t.id}`, t.titel)}
              {textFeld(tt("ab"), `tab.${t.id}`, heute, { typ: "date" })}
              {knopf("↑", () => vorbereiten(tt("Reihenfolge der Aufgaben"), () => themenReihenfolge(verschieben(aktuelle, i, -1))),
                { aktion: `thoch.${t.id}`, aria: tt("Nach oben"), aus: gesperrt || i <= 0, grund: randGrund(i, aktuelle.length, -1) })}
              {knopf("↓", () => vorbereiten(tt("Reihenfolge der Aufgaben"), () => themenReihenfolge(verschieben(aktuelle, i, 1))),
                { aktion: `trunter.${t.id}`, aria: tt("Nach unten"), aus: gesperrt || i >= aktuelle.length - 1, grund: randGrund(i, aktuelle.length, 1) })}
              {knopf(tt("Umbenennen ab Datum"), () => vorbereiten(tt("Aufgabe umbenennen"),
                () => themaUmbenennen({ thema: t, neuerTitel: wert(`ttitel.${t.id}`, t.titel), ab: wert(`tab.${t.id}`, heute) }),
                fristenAn ? t : undefined), { aktion: `tumbenennen.${t.id}` })}
              {knopf(tt("Entfällt ab Datum"), () => vorbereiten(tt("Aufgabe entfällt"),
                () => themaBeenden({ thema: t, ab: wert(`tab.${t.id}`, heute) })), { aktion: `tbeenden.${t.id}` })}
              {fristenAn ? <FristStamm thema={t} heute={heute} vorgaenger={fristVorgaenger(t, alle)} /> : null}
            </li>
          ))}
        </ul>
        {fid && !aktuelle.length && <p className="tb-hinweis">{tt("Keine aktuelle Aufgabe in dieser Funktion.")}</p>}
        {fid && (
          <div className="tb-werkzeug">
            {textFeld(tt("Neue Aufgabe"), "neueAufgabe.titel")}
            {textFeld(tt("gültig ab"), "neueAufgabe.ab", heute, { typ: "date" })}
            {knopf(tt("Aufgabe anlegen"), () => vorbereiten(tt("Neue Aufgabe"), () => [themaOp({
              funktion_id: fid, titel: wert("neueAufgabe.titel"), position: naechste, gueltig_ab: wert("neueAufgabe.ab", heute) })]), { aktion: "tanlegen" })}
          </div>
        )}
        {!!fruehere.length && (
          <>
            <p className="tb-hinweis">{tt("Frühere Aufgaben (bleiben in den alten Berichten sichtbar)")}</p>
            <ul className="tb-stamm-liste">
              {fruehere.map((t) => (
                <li key={t.id} className="tb-stamm-zeile">
                  {t.titel} · {zeitraum(t.gueltig_ab, t.gueltig_bis)}{t.archiviert ? ` · ${tt("archiviert")}` : ""}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    );
  }

  // --- Zuordnungen --------------------------------------------------------------
  function zuordnungenTeil() {
    const fpos = (id) => (funktionen.find((f) => f.id === id) || { position: 999 }).position;
    const liste = ((stamm && stamm.zuordnungen) || []).filter((z) => !z.archiviert)
      .sort((a, b) => (fpos(a.funktion_id) - fpos(b.funktion_id)) || String(a.art).localeCompare(String(b.art))
        || String(a.gueltig_ab).localeCompare(String(b.gueltig_ab)));
    const mitRang = rangAn();
    const nzFunktion = aktiveFunktionen.find((f) => f.id === wert("nz.funktion")) || null;
    const nzGeteilt = form["nz.geteilt"] === undefined ? !!(nzFunktion && nzFunktion.geteilt === true) : form["nz.geteilt"] === true;
    const rangFeld = (k, vorgabe) => (
      <label className="tb-feld tb-stamm-rang">
        <span className="tb-feld-label">{tt("Rang (1 = zuerst)")}</span>
        <input className="tb-feld-text" type="number" inputMode="numeric" min="1" max="20" step="1" name={k}
          value={wert(k, vorgabe)} onChange={(e) => setze(k, e.target.value)} />
      </label>
    );
    // la nouvelle affectation : la case « geteilt » (si elle change) part dans le MÊME lot que la Zuordnung — le serveur
    //  juge l'état final du lot (« Zwei Hauptverantwortliche … »)
    const neueZuordnungOps = () => {
      const zop = zuordnungOp({ profil_id: wert("nz.profil"), funktion_id: wert("nz.funktion"), rolle: wert("nz.rolle", "haupt"),
        gueltig_ab: wert("nz.ab", heute), gueltig_bis: wert("nz.bis") });
      if (!mitRang) return [zop];
      const rang = String(wert("nz.rang", "")).trim();
      if (zop.rolle === "vertretung" && rang !== "") zop.rang = Number(rang);
      const vorab = nzFunktion && nzGeteilt !== (nzFunktion.geteilt === true) ? [geteiltOp(nzFunktion, nzGeteilt)] : [];
      return [...vorab, zop];
    };
    return (
      <div className="tb-stamm-form">
        <ul className="tb-stamm-liste">
          {liste.map((z) => {
            const offen = !z.gueltig_bis || z.gueltig_bis >= heute;
            return (
              <li key={z.id} className={z.art === "vertretung" ? "tb-stamm-zeile tb-funktion--vertretung" : "tb-stamm-zeile"} data-zuordnung={z.id}>
                <span className="tb-person-name">{name(z.profil_id)}</span>
                {" · "}{fName(z.funktion_id)}{" · "}{tt(ROLLE_LABEL[z.art] || z.art)}{" · "}{zeitraum(z.gueltig_ab, z.gueltig_bis)}
                {offen && textFeld(tt("endet ab"), `zab.${z.id}`, heute, { typ: "date" })}
                {offen && knopf(tt("Beenden ab Datum"), () => vorbereiten(tt("Zuordnung beenden"),
                  () => zuordnungBeenden({ zuordnung: z, ab: wert(`zab.${z.id}`, heute) })), { aktion: `zbeenden.${z.id}` })}
                {mitRang && offen && z.art === "vertretung" ? rangFeld(`zrang.${z.id}`, Number.isInteger(z.rang) ? String(z.rang) : "") : null}
                {mitRang && offen && z.art === "vertretung" ? knopf(tt("Rang setzen"), () => vorbereiten(tt("Rang setzen"),
                  () => [rangOp(z, String(wert(`zrang.${z.id}`, Number.isInteger(z.rang) ? String(z.rang) : "")).trim())]), { aktion: `zrang.${z.id}` }) : null}
              </li>
            );
          })}
        </ul>
        {!liste.length && <p className="tb-hinweis">{tt("Noch keine Zuordnung.")}</p>}
        <div className="tb-werkzeug">
          {auswahl(tt("Person"), "nz.profil", "", personOptionen(tt("— Person wählen —")))}
          {auswahl(tt("Funktion"), "nz.funktion", "", funktionOptionen(tt("— Funktion wählen —")))}
          {auswahl(tt("Rolle"), "nz.rolle", "haupt", [{ value: "haupt", label: tt("Haupt") }, { value: "vertretung", label: tt("Vertretung") }])}
          {textFeld(tt("gültig ab"), "nz.ab", heute, { typ: "date" })}
          {textFeld(tt("gültig bis (leer = offen)"), "nz.bis", "", { typ: "date" })}
          {mitRang && wert("nz.rolle", "haupt") === "vertretung" ? rangFeld("nz.rang", "") : null}
          {mitRang ? (
            <label className="tb-vertr-check tb-stamm-geteilt">
              <input type="checkbox" name="nz.geteilt" checked={nzGeteilt} disabled={!nzFunktion}
                onChange={(e) => setze("nz.geteilt", !!e.target.checked)} />
              <span>{tt("Funktion wird geteilt")}</span>
            </label>
          ) : null}
          {knopf(tt("Zuordnung anlegen"), () => vorbereiten(tt("Neue Zuordnung"), mitRang ? neueZuordnungOps : () => [zuordnungOp({
            profil_id: wert("nz.profil"), funktion_id: wert("nz.funktion"), rolle: wert("nz.rolle", "haupt"),
            gueltig_ab: wert("nz.ab", heute), gueltig_bis: wert("nz.bis") })]), { aktion: "zanlegen" })}
        </div>
        {!kandidaten.length && <p className="tb-hinweis">{tt(nichtGelesen && keinFalschesGruenAn() ? "Büro-Konten sind nicht gelesen." : "Keine Büro-Konten bekannt.")}</p>}
      </div>
    );
  }

  // --- Funktion übergeben -----------------------------------------------------------
  function uebergabeTeil() {
    const fid = wert("ue.funktion", (aktiveFunktionen[0] || {}).id || "");
    const ab = wert("ue.ab", heute);
    const inhaber = ((stamm && stamm.zuordnungen) || []).filter((z) => z.funktion_id === fid && z.art === "haupt" && gilt(z, ab));
    const von = wert("ue.von", (inhaber[0] || {}).profil_id || "");
    const vonWirdVertretung = wert("ue.vertretung", true) !== false;
    return (
      <div className="tb-stamm-form">
        <p className="tb-hinweis">{tt("Die Funktion geht ab dem Datum an die neue Person. Die bisherige Zuordnung endet am Vortag; die alten Berichte bleiben unverändert.")}</p>
        {auswahl(tt("Funktion"), "ue.funktion", fid, funktionOptionen(aktiveFunktionen.length ? null : tt("— keine Funktion —")))}
        {auswahl(tt("von"), "ue.von", von, personOptionen(tt("— Person wählen —")))}
        {auswahl(tt("an"), "ue.an", "", personOptionen(tt("— Person wählen —")))}
        {textFeld(tt("ab"), "ue.ab", heute, { typ: "date" })}
        <label className="tb-feld">
          <input type="checkbox" name="ue.vertretung" checked={vonWirdVertretung} onChange={(e) => setze("ue.vertretung", !!e.target.checked)} />
          <span className="tb-feld-label">{tt("Die bisherige Person wird Vertretung")}</span>
        </label>
        <div className="tb-werkzeug">
          {knopf(tt("Übergabe vorbereiten"), () => vorbereiten(tt("Funktion übergeben"), () => funktionUebergeben({
            stamm, funktion_id: fid, von_profil: von, an_profil: wert("ue.an"), ab, vonWirdVertretung })), { prim: true, aktion: "uebergeben" })}
        </div>
      </div>
    );
  }

  // --- Personen ---------------------------------------------------------------------
  function personenTeil() {
    const eintrag = (id) => ((stamm && stamm.personen) || []).find((x) => x.profil_id === id) || {};
    return (
      <div className="tb-stamm-form">
        <ul className="tb-stamm-liste">
          {kandidaten.map((p) => {
            const alt = eintrag(p.profil_id);
            const farbe = wert(`p.farbe.${p.profil_id}`, alt.farbe || "");
            const anzeige = name(p.profil_id);
            return (
              <li key={p.profil_id} className="tb-stamm-zeile" data-person={p.profil_id}>
                <span className={farbe ? `tb-monogramm tb-farbe-${farbe}` : "tb-monogramm"} aria-hidden="true">{anzeige.slice(0, 2).toUpperCase()}</span>
                <span className="tb-person-name">{anzeige}</span>
                {auswahl(tt("Standard von"), `p.von.${p.profil_id}`, alt.std_von || "", zeitOptionen(tt("Büro")))}
                {auswahl(tt("Standard bis"), `p.bis.${p.profil_id}`, alt.std_bis || "", zeitOptionen(tt("Büro")))}
                {auswahl(tt("Farbe"), `p.farbe.${p.profil_id}`, alt.farbe || "",
                  [{ value: "", label: tt("— keine —") }, ...REGISTERFARBEN.map((f) => ({ value: f.key, label: tt(f.label) }))])}
                {knopf(tt("Übernehmen"), () => vorbereiten(tt("Person"), () => [personOp({
                  profil_id: p.profil_id, std_von: wert(`p.von.${p.profil_id}`, alt.std_von || ""),
                  std_bis: wert(`p.bis.${p.profil_id}`, alt.std_bis || ""), farbe })]), { aktion: `person.${p.profil_id}` })}
              </li>
            );
          })}
        </ul>
        {!kandidaten.length && <p className="tb-hinweis">{tt(nichtGelesen && keinFalschesGruenAn() ? "Büro-Konten sind nicht gelesen." : "Keine Büro-Konten bekannt.")}</p>}
      </div>
    );
  }

  // --- Einstellungen ------------------------------------------------------------------
  function einstellungenTeil() {
    const std = (stamm && stamm.einstellungen && stamm.einstellungen.standardzeit) || STANDARDZEIT;
    return (
      <div className="tb-stamm-form">
        <p className="tb-hinweis">{tt("Standardzeit des Büros: gilt für jede Person ohne eigene Standardzeit.")}</p>
        {auswahl(tt("von"), "e.von", std.von, zeitOptionen(null))}
        {auswahl(tt("bis"), "e.bis", std.bis, zeitOptionen(null))}
        <div className="tb-werkzeug">
          {knopf(tt("Übernehmen"), () => vorbereiten(tt("Standardzeit des Büros"),
            () => [einstellungOp({ von: wert("e.von", std.von), bis: wert("e.bis", std.bis) })]), { aktion: "einstellung" })}
        </div>
      </div>
    );
  }

  const TEILE = { funktionen: funktionenTeil, aufgaben: aufgabenTeil, zuordnungen: zuordnungenTeil,
    uebergabe: uebergabeTeil, personen: personenTeil, einstellungen: einstellungenTeil };

  return (
    <section className="tb-modul tb-stamm" aria-label={tt("Stammdaten Tagesbericht")}>
      {/* FIX8 : plus de tb-kopf propre — la bande du Ressort porte le titre (règle de la maison) */}

      {/* M8 design3b (planches TB.2 « Team · Stamm ») : sous tagesbericht:design SEULEMENT, l'en-tête « Stammdaten
          Tagesbericht » et sa phrase, dans le MÊME emplacement d'enfant que « wird geladen » (fragment sous la clé) :
          clé AUS, l'expression d'hier, à l'octet */}
      {designAn()
        ? <><header className="tb-stamm-kopf" data-anker="tagesbericht.stamm.kopf">
          <h2 className="tb-stamm-titel">{tt(STAMM_TITEL)}</h2>
          <p className="tb-stamm-satz">{tt(STAMM_SATZ)}</p>
        </header>{lage.laedt && <p className="tb-hinweis">{tt("Stammdaten werden geladen …")}</p>}</>
        : lage.laedt && <p className="tb-hinweis">{tt("Stammdaten werden geladen …")}</p>}
      {lage.fehler && <p className="tb-fehler" role="alert">{lage.fehler}</p>}

      {meldung && meldung.art === "fehler" && (
        <div className="tb-fehler" role="alert" data-code={meldung.code || undefined}>
          {meldung.text}
          {meldung.code === "40001" && lage.neuLaden && knopf(tt("Neu laden"), () => { verwerfen(); lage.neuLaden(); }, { aktion: "neuladen", aus: sendet })}
        </div>
      )}
      {meldung && meldung.art === "ok" && <p className="tb-gespeichert" role="status">{meldung.text}</p>}

      {vorschau && (
        <section className="tb-stamm-form" aria-label={tt("Was sich ändert")} data-vorschau="">
          <h3 className="tb-kopf-titel">{tt("Was sich ändert")}</h3>
          <p className="tb-kopf-unter">{vorschau.titel} · {vorschau.ops.length} {vorschau.ops.length === 1 ? tt("Änderung") : tt("Änderungen")} · {tt("werden zusammen gespeichert (alles oder nichts)")}</p>
          <ul className="tb-stamm-liste">
            {vorschau.zeilen.map((z, i) => <li key={i} className="tb-stamm-zeile">{z}</li>)}
          </ul>
          <div className="tb-werkzeug">
            {knopf(sendet ? tt("Wird gespeichert …") : tt("Speichern"), speichern, { prim: true, aktion: "speichern", aus: sendet })}
            {knopf(tt("Verwerfen"), verwerfen, { aktion: "verwerfen", aus: sendet })}
          </div>
        </section>
      )}

      {stamm && (
        <>
          <div className="tb-reiter" role="tablist">
            {REITER.map((r) => (
              <button key={r.key} type="button" role="tab" aria-selected={reiter === r.key} data-reiter={r.key}
                className={reiter === r.key ? "tb-knopf tb-reiter-aktiv" : "tb-knopf"} onClick={() => setReiter(r.key)}>{tt(r.label)}</button>
            ))}
          </div>
          {TEILE[reiter]()}
        </>
      )}
    </section>
  );
}

export default StammEditor;
