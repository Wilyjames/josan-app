// ============================================================
//  TAGESBERICHT · « TAGESBERICHT · STAND » (lot 5, A12, 24.11.2026 — ordre direct du propriétaire :
//  « le Qualitätsmanager doit pouvoir avoir un aperçu de celui qui n'est pas à la ligne sur ses
//  Tagesbericht, et doit avoir la possibilité, à travers Team, de notifier un rappel »).
//  Vue `tagesbericht_stand` : Qualitätsmanagement (sonder.tagesbericht_stand) et Leitung (sonder.vollzugriff),
//  sous les deux clés tagesbericht:modul ET tagesbericht:erinnerung (schalter.js).
//
//  CE QUE L'ÉCRAN MONTRE — et rien d'autre (jamais un texte de rapport, un statut, une heure de travail) :
//    · un filtre de période : cette semaine · ce mois · les 30 derniers jours (le serveur s'arrête à HIER :
//      aujourd'hui n'est pas encore en retard) ;
//    · d'abord les personnes en retard (le plus de jours ouverts en haut), puis celles à jour ;
//    · par personne : le nom (le compte, sinon tiré de l'adresse), « n Tage offen » et ses dates en
//      pastilles, le dernier jour saisi, le dernier rappel ;
//    · « Erinnern » (≥ 44 px) ouvre l'aperçu du message, puis « Über Team senden » : un message direct du
//      Dispo-Team au nom de l'expéditeur (repository.erinnern). Grisé, avec sa raison, quand la personne a
//      déjà été rappelée aujourd'hui (par qui que ce soit) ou quand c'est soi-même.
//    · FIX5 (C2) : Team en échec ET canal non vermerké (deux essais) → le message et « Erneut versuchen », qui
//      vermerke le canal avec l'issue de l'envoi (sans quoi la ligne « ausstehend » bloque le jour).
//  Données : hooks.js (useStand, useErinnern) ; noms : dispoKontenLesen (lecture seule), comme TagesberichteTeam.
//  EN-TÊTE : comme les autres vues du module, l'écran s'annonce à la bande du Ressort (useModulBandMelden) ;
//  quand elle le porte, il ne rend pas sa ligne de titre. Monté comme onglet « Stand » de TagesberichteTeam (A7),
//  il reçoit `bandMelden={false}` : il n'annonce RIEN (la bande est celle de l'écran d'équipe) et garde sa ligne
//  de titre discrète, en repli — comme MeinTagesbericht (A5) en lecture.
// ============================================================
/* eslint-disable react-refresh/only-export-components -- les raisons, les noms et l'envoi sont exportés pour le banc erfassungs-stand */
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { heuteIso, berlinTag } from "../../../lib/dates.js";
import { kontoAktuell } from "../../../lib/storage.js";
import { dispoKontenLesen } from "../../dispoteam/kontenLeser.js";
import { enteteVueAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js";
import { useStand, useErinnern } from "../hooks.js";
import { istFehler, TEAM_NICHT } from "../repository.js";
import { STAND_ANSICHT, tagesberichtDesignAn, tagesberichtStandSiebenAn, tagesberichtStandMonatAn } from "../schalter.js";   // M9 (30.11) : + tagesberichtStandSiebenAn (hier : sans) ; M9 (01.12) : + tagesberichtStandMonatAn
// M8 design3b (planche « Tagesbericht · Stand ») : la vue autonome porte data-design sous tagesbericht:design SEULEMENT
//  (AUS : l'attribut absent, les octets d'hier) — les règles .tb-modul[data-design] la touchent comme l'onglet du Team.
const designAn = () => { try { return tagesberichtDesignAn() === true; } catch { return false; } };
import { STAND_ZEITRAEUME, erinnerungText, offenText, standListe, tagKurz, zeitraumFuer, standZeitraumLabel, standVormonat } from "../erinnerung.js";   // M9 (30.11) : + standZeitraumLabel (hier : sans) ; M9 (01.12) : + standVormonat
import { breitAttr, breitStil } from "../bueroBreite.jsx";   // M3 hotfix 08.12 : toute la largeur sous zwilling:mein_fokus_1208 (AUS : {} / null)

export const STAND_LEITSATZ = "Wer ist mit dem Tagesbericht nicht auf dem Laufenden?";
export const GRUND_HEUTE = "Heute schon erinnert";
export const GRUND_SELBST = "Das bist du — dein eigener Bericht";
export const GESENDET = "Über Team gesendet.";

/** { profil_id: nom } depuis la liste des comptes (nom propre seulement ; sinon standListe tire le nom de l'adresse). */
export function namenAusKonten(konten) {
  const out = {};
  for (const k of Array.isArray(konten) ? konten : []) if (k && k.id && typeof k.name === "string" && k.name.trim()) out[k.id] = k.name;
  return out;
}

/** La raison pour laquelle « Erinnern » est grisé, ou null. */
export function sperrGrund(zeile, ich) {
  if (zeile && ich && zeile.profil_id === ich) return GRUND_SELBST;
  if (zeile && zeile.heute_erinnert) return GRUND_HEUTE;
  return null;
}

/** L'envoi d'un rappel (sans React) : rend la ligne d'état à montrer sous la personne.
 *  FIX5 (C2) : canal non vermerké après un Team en échec → `nachtragen: { id, kanal }` (« Erneut versuchen »). */
export async function erinnerungSenden({ zeile, erinnern, absender }) {
  const r = await erinnern({ profil: zeile.profil_id, email: zeile.email, tage: zeile.offen, absender });
  if (istFehler(r)) {
    const m = { profil_id: zeile.profil_id, fehler: true, text: r.fehler };
    if (r.vermerkFehlt && r.id && r.kanal) m.nachtragen = { id: r.id, kanal: r.kanal };
    return m;
  }
  return { profil_id: zeile.profil_id, fehler: false, text: GESENDET };
}

/** FIX5 (C2) · « Erneut versuchen » (sans React) : vermerker le canal avec l'issue de l'envoi.
 *  Réussi → la ligne d'état de l'envoi (Team en échec : TEAM_NICHT, le rappel peut repartir) ; encore manqué → la même. */
export async function vermerkNachtragen({ meldung, vermerken }) {
  const n = meldung && meldung.nachtragen;
  if (!n) return meldung;
  const k = await vermerken({ id: n.id, kanal: n.kanal });
  if (istFehler(k)) return meldung;
  return n.kanal === "team"
    ? { profil_id: meldung.profil_id, fehler: false, text: GESENDET }
    : { profil_id: meldung.profil_id, fehler: true, text: TEAM_NICHT };
}

const datumLang = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
/** « Fr 20.11.2026 » : le jour (AAAA-MM-JJ) au format de « Zuletzt erfasst » — jamais une heure. */
const tagMitJahr = (tag) => (tag ? `${tagKurz(tag)}${String(tag).slice(0, 4)}` : "");

function PersonZeile({ zeile, ich, offenVorschau, onVorschau, onSenden, onAbbrechen, onNachtragen, laeuft, meldung }) {
  const grund = sperrGrund(zeile, ich);
  const grundId = `tb-stand-grund-${zeile.profil_id}`;
  const offen = zeile.offen.length > 0;
  return (
    <li className={offen ? "tb-stand-person tb-stand-person--offen" : "tb-stand-person tb-stand-person--ok"} data-profil={zeile.profil_id}>
      <div className="tb-stand-kopf">
        <strong className="tb-stand-name">{zeile.name}</strong>
        <span className="tb-stand-zahl">{offen ? tt(offenText(zeile.offen.length)) : tt("Auf dem Laufenden")}</span>
      </div>
      {offen && (
        <ul className="tb-stand-tage" aria-label={tt("Offene Tage")}>
          {zeile.offen.map((d) => <li key={d} className="tb-stand-chip"><time dateTime={d}>{tagKurz(d)}</time></li>)}
        </ul>
      )}
      <p className="tb-stand-meta">
        <span>{tt("Zuletzt erfasst")}: {zeile.letzter_tag ? tagMitJahr(zeile.letzter_tag) : tt("noch nichts")}</span>
        {" · "}
        <span>{tt("Zuletzt erinnert")}: {zeile.letzte_erinnerung ? (tagMitJahr(berlinTag(zeile.letzte_erinnerung)) || tt("noch nie")) : tt("noch nie")}</span>
      </p>
      {offen && !offenVorschau && (
        <div className="tb-stand-aktion">
          <button type="button" className="tb-knopf" data-aktion="erinnern" disabled={!!grund || laeuft}
            title={grund ? tt(grund) : undefined} aria-describedby={grund ? grundId : undefined} onClick={() => onVorschau(zeile.profil_id)}>
            {tt("Erinnern")}
          </button>
          {grund && <span id={grundId} className="tb-stand-grund">{tt(grund)}</span>}
        </div>
      )}
      {offen && offenVorschau && (
        <div className="tb-stand-vorschau" role="region" aria-label={tt("Vorschau der Erinnerung")}>
          <p className="tb-stand-an">{tt("An")}: {zeile.name} · {tt("über Team")}</p>
          <p className="tb-stand-text">{erinnerungText(zeile.offen)}</p>
          <div className="tb-stand-aktion">
            <button type="button" className="tb-knopf-prim" data-aktion="senden" disabled={laeuft} onClick={() => onSenden(zeile)}>
              {laeuft ? tt("Wird gesendet …") : tt("Über Team senden")}
            </button>
            <button type="button" className="tb-knopf" data-aktion="abbrechen" disabled={laeuft} onClick={onAbbrechen}>{tt("Abbrechen")}</button>
          </div>
        </div>
      )}
      {meldung && meldung.profil_id === zeile.profil_id && (
        <p className={meldung.fehler ? "tb-stand-meldung tb-fehler" : "tb-stand-meldung tb-gespeichert"} role={meldung.fehler ? "alert" : "status"}>{tt(meldung.text)}</p>
      )}
      {meldung && meldung.profil_id === zeile.profil_id && meldung.nachtragen && (
        <div className="tb-stand-aktion">
          <button type="button" className="tb-knopf" data-aktion="vermerk-erneut" disabled={laeuft} onClick={() => onNachtragen(meldung)}>
            {tt("Erneut versuchen")}
          </button>
        </div>
      )}
    </li>
  );
}

function Gruppe({ id, titel, zeilen, ...rest }) {
  if (!zeilen.length) return null;
  return (
    <section className="tb-stand-gruppe" aria-labelledby={id} data-gruppe={id}>
      <h3 id={id} className="tb-stand-gruppe-titel">{tt(titel)} · {zeilen.length}</h3>
      <ul className="tb-stand-liste">
        {zeilen.map((z) => <PersonZeile key={z.profil_id} zeile={z} offenVorschau={rest.vorschau === z.profil_id} {...rest} />)}
      </ul>
    </section>
  );
}

/** L'écran, sans données ni effet (bancs) : tout arrive par les props. */
export function ErfassungsStandAnsicht({ art = "woche", onArt = () => {}, stand = null, laedt = false, fehler = null, namen = {},
  ich = null, vorschau = null, onVorschau = () => {}, onSenden = () => {}, onAbbrechen = () => {}, onNachtragen = () => {}, laeuft = false, meldung = null, bandAn = false, vormonat = false }) {   // M9 (01.12) : + vormonat (hier : sans)
  const { verzug, aktuell } = standListe(stand, namen);   // pur et bon marché : aucun hook ici (l'écran se rend aussi hors React aux bancs)
  const leer = !laedt && !fehler && stand && !verzug.length && !aktuell.length;
  const zeilenProps = { ich, vorschau, onVorschau, onSenden, onAbbrechen, onNachtragen, laeuft, meldung };
  return (
    <div className="tb-modul tb-stand" data-anker="tagesbericht.stand" data-design={designAn() ? "ja" : undefined} {...breitAttr()}>
      {!bandAn && (
        <p className="tb-kopf-unter" data-anker="tagesbericht.stand.titel">
          <strong>{tt("Tagesbericht · Stand")}</strong> · <span className="tb-leitsatz">{tt(STAND_LEITSATZ)}</span>
        </p>
      )}
      <div className="tb-werkzeug tb-stand-filter" role="group" aria-label={tt("Zeitraum")}>
        {STAND_ZEITRAEUME.map((z) => (
          <button key={z.key} type="button" aria-pressed={art === z.key} data-zeitraum={z.key}
            className={art === z.key ? "tb-knopf tb-knopf-prim" : "tb-knopf"} onClick={() => onArt(z.key)}>
            {tt(standZeitraumLabel(z, tagesberichtStandSiebenAn(), vormonat))}{/* M9 (30.11) : « Letzte 7 Tage » sous la clé (hier : tt(z.label)) ; M9 (01.12) : « Letzter Monat » le 1er sous la clé */}
          </button>
        ))}
      </div>
      {stand && <p className="tb-hinweis">{datumLang(stand.von)} – {datumLang(stand.bis)} · {tt("offen zählt bis gestern")}</p>}
      {laedt && <p className="tb-hinweis" role="status">{tt("Wird geladen …")}</p>}
      {fehler && <p className="tb-fehler" role="alert">{tt(fehler.fehler || "Tagesbericht-Stand konnte nicht geladen werden.")}</p>}
      {leer && <p className="tb-hinweis">{tt("Im Zeitraum ist niemand zugeordnet.")}</p>}
      <Gruppe id="stand-verzug" titel="Nicht auf dem Laufenden" zeilen={verzug} {...zeilenProps} />
      <Gruppe id="stand-aktuell" titel="Auf dem Laufenden" zeilen={aktuell} {...zeilenProps} />
      {breitStil()}
    </div>
  );
}

/** @param {{ heute?: string, konto?: { id?: string, email?: string, name?: string }|null, start?: string, bandMelden?: boolean }} props
 *  `heute` et `start` servent aux bancs ; `konto` = le compte connecté (l'expéditeur du message Team) ;
 *  `bandMelden` (défaut true) : false = n'annonce rien à la bande (onglet d'un autre écran), ligne de titre en repli. */
export default function ErfassungsStand({ heute: heuteVorgabe, konto = null, start = "woche", bandMelden = true, onLage = null } = {}) {   // HF4 (13.12) : onLage, la Lage premium (clé zwilling:digzw_premium_1213 ; absent : rien)
  const heute = heuteVorgabe || heuteIso();
  const [art, setArt] = useState(STAND_ZEITRAEUME.some((z) => z.key === start) ? start : "woche");
  const [konten, setKonten] = useState(null);
  const [vorschau, setVorschau] = useState(null);
  const [meldung, setMeldung] = useState(null);

  useEffect(() => {
    let lebt = true;
    Promise.resolve().then(() => dispoKontenLesen()).then(
      (r) => { if (lebt) setKonten((r && r.konten) || null); },
      () => { if (lebt) setKonten(null); });
    return () => { lebt = false; };
  }, []);

  const p = zeitraumFuer(art, heute, tagesberichtStandSiebenAn(), tagesberichtStandMonatAn()) || { von: heute, bis: heute };   // M9 (30.11) : 7 jours glissants sous la clé (hier : zeitraumFuer(art, heute)) ; M9 (01.12) : mois d'hier sous la clé
  const { stand, laedt, fehler } = useStand(p.von, p.bis);
  const { erinnern, vermerken, laeuft } = useErinnern();
  const namen = useMemo(() => namenAusKonten(konten), [konten]);
  useEffect(() => {   // HF4 : la Lage premium lit ce que l'écran montre (même période, même liste) ; sans onLage : rien
    if (typeof onLage !== "function") return;
    const z = STAND_ZEITRAEUME.find((x) => x.key === art);
    onLage({ ...(fehler || !stand ? {} : standListe(stand, namen)), laedt: !!laedt && !stand, fehler: fehler ? (fehler.fehler || String(fehler)) : null,
      zeitraum: z ? tt(standZeitraumLabel(z, tagesberichtStandSiebenAn(), standVormonat(heute, tagesberichtStandMonatAn()))) : "" });
  }, [onLage, stand, laedt, fehler, namen, art, heute]);
  let ich = (konto && konto.id) || null;
  if (!ich) { try { ich = kontoAktuell() || null; } catch { ich = null; } }

  const melden = bandMelden !== false;
  let bandAn = false;
  if (melden) { try { bandAn = enteteVueAn(STAND_ANSICHT) === true; } catch { bandAn = false; } }
  useModulBandMelden(STAND_ANSICHT, !melden ? null : { bereiche: [], aktiv: null, onWahl: () => {},
    zentrale: { id: "tagesbericht", linie: "doc", titel: "Tagesbericht · Stand", satz: STAND_LEITSATZ } });

  const absender = { id: ich, email: (konto && konto.email) || "", name: (konto && konto.name) || "" };
  const senden = async (zeile) => {
    setMeldung(null);
    const m = await erinnerungSenden({ zeile, erinnern, absender });
    setVorschau(null);
    setMeldung(m);
  };
  const nachtragen = async (m) => { setMeldung(await vermerkNachtragen({ meldung: m, vermerken })); };

  return (
    <ErfassungsStandAnsicht art={art} onArt={(x) => { setArt(x); setVorschau(null); setMeldung(null); }}
      stand={stand} laedt={laedt} fehler={fehler} namen={namen} ich={ich} vorschau={vorschau}
      onVorschau={(id) => { setMeldung(null); setVorschau(id); }} onSenden={senden} onAbbrechen={() => setVorschau(null)}
      onNachtragen={nachtragen} laeuft={laeuft} meldung={meldung} bandAn={bandAn || typeof onLage === "function" /* HF4 : la Lage premium porte le titre */} vormonat={standVormonat(heute, tagesberichtStandMonatAn())} /* M9 (01.12) : + vormonat (hier : sans) */ />
  );
}
