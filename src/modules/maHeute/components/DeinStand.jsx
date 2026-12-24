// ============================================================
//  Z1 · HOTFIX 5 (13.12.2026) — « DEIN STAND » : le Zwilling du Mitarbeiter, en mots de chantier.
//  Clé `ma:zwilling_einfach_1213`, AUS par défaut. Fiche : docs/schalter/ma-zwilling-einfach-1213.md.
//
//  La propriétaire, sur la capture de Heute (390 px) : « chez les Mitarbeiter on parle de Funktionen, Abläufe,
//  Vertretung ? Tu vas le perdre… il ne faut pas le faire fuir avec des choses ultra compliquées. »
//  Décision de Z1 : pour le Mitarbeiter, le Zwilling est simplement SON point du jour. Aucun mot de bureau
//  (ni Funktion, ni Ablauf, ni Vertretung, ni Profil, ni Regelkreis, ni Kette).
//
//  AN :
//   · la carte « Mein digitaler Zwilling · keine Funktion » (MeinZwillingPlatz) et la bande/le tiroir « Zwilling »
//     (raccord7/MaZwilling) ne sont plus montés pour le Mitarbeiter ;
//   · « Dein Stand » se pose sous l'en-tête de Heute, avec au plus trois lignes, dans cet ordre :
//       1. sa prochaine Schicht — SEULEMENT si l'en-tête ne la montre pas déjà ;
//       2. la seule chose à faire maintenant, avec son bouton (la première ligne, la plus pressante, de la liste de
//          Heute : la même source que « Noch offen / Für dich », aucune lecture de plus) ;
//       3. « Alles erledigt » — SEULEMENT si la liste de Heute ne le dit pas déjà.
//     Sur Heute, l'en-tête montre toujours la Schicht et la liste dit toujours « Nichts offen » : la carte ne montre donc
//     que la ligne 2, et disparaît quand il n'y a rien à faire (aucun doublon).
//   · Aucun montant, aucune Krankmeldung détaillée : la ligne vient de la liste de Heute, qui n'en porte pas.
//  AUS : rien (Heute d'aujourd'hui au caractère près).
// ============================================================
import { useEffect } from "react"; import { createPortal } from "react-dom"; import { einStandAn, teilSetzen, useBeiDirStand } from "../../zwillingMa/beiDir1222.js"; import { BeiDirLeser, NichtGelesen } from "../../zwillingMa/EinStand1222.jsx";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { villeTerrainAn } from "../../planspiel1215/host/plan1222/ville-terrain/schalter.js";
import { tt } from "../../../i18n.js";
import { schalterAn } from "../../../lib/schalterKarte.js"; import { knopfFuer, maKnoepfeAn } from "../knoepfe1224.js"; import LoesKnopf from "./LoesKnopf.jsx";
import { IC } from "../../ma-design/icons.jsx";
import { nextShifts, weekEinsaetze, buildAbsences } from "../../../lib/woche.js"; import { mitEigenerKrankmeldung } from "../../ma-design/krankHeute1223.jsx";
import { schichtModell } from "../../../lib/planNachricht.js";
import { isoDay } from "../../../lib/dates.js";
import { ZU_ART } from "../../../lib/sakra-mappe.js";
import { fgDerSchicht, heuteSchichten } from "../logic.js"; import { schichtZuEnde } from "../../maDesign2/plan/vorbei.js"; import { ohneAbwesenheit } from "../ohneAbwesenheit.js"; import { useFreiUngewiss } from "../../ma-design/nichtGeladenStand.js";
import { maKette, naechsterSchritt, ersteOffene, STAND_WORT, NICHT_BEKANNT } from "../maKette.js";
import { useFuhrpark } from "../../fuhrpark/hooks.js";
import { meinFahrzeug, fuehrerscheinStatus } from "../../fuhrpark/logic.js";
import { wagenDerFahrt } from "../../fahrgemeinschaft/wagenDerFahrt1223.js"; import { maUnterkunftAm } from "../../unterkunft/logic.js";
import { unterkunftRepository, UNTERKUNFT_QK } from "../../unterkunft/repository.js";
import { mappeSchichtVon } from "../../ma-design/mappeSchicht.js";
import { eigeneEinsaetze, eigeneUnterkuenfte, eigeneFahrgemeinschaften, eigenesFahrzeug } from "../nurIch1219.js";   // I156 (ma:sicht_nur_ich_1219, AUS : rien)
import { Zp, ZpKarte, ZpListe, ZpZeile, ZpStatus, ZpErst, ZpAktion } from "../../zwillingRegler/premium/Teile.jsx"; import { maErweitertAn, maZwillingSichtbarAn, MZ_TITEL, meinZwillingOeffnen } from "../../zwillingMa/schalter.js";   // DOK 14.12 (ma:mein_zwilling_sichtbar_1214)

// 23.12.2026, ordre du Chef : « la version text est suffisante ». Chez le Mitarbeiter la carte est en TEXTE : aucun dessin, aucun morceau de la ville chargé.
export const MA_EINFACH_SCHALTER = "ma:zwilling_einfach_1213";
export function maEinfachAn() {
  try { return schalterAn(MA_EINFACH_SCHALTER) === true; } catch { return false; }
}

/** Les mots de bureau qu'un Mitarbeiter ne lit jamais sur cette carte (le banc les cherche). */
export const BUERO_WOERTER = Object.freeze(["Funktion", "Ablauf", "Abläufe", "Vertretung", "Profil", "Regelkreis", "Kette", "Zwilling", "Büro"]);

/** Aucun montant sur cette carte : les morceaux du sous-texte qui portent un montant tombent (« KA-118 · 68,40 € … »). */
const BETRAG = /€|\bEUR\b/;
export function ohneBetrag(sub) {
  return String(sub || "").split(" · ").map((x) => x.trim()).filter((x) => x && !BETRAG.test(x)).join(" · ");
}
const Ic = ({ n }) => <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: IC[n] || "" }} />;
const TON = {
  jetzt: { "--c": "var(--st-warn)", "--c-s": "var(--mx-warn-fl, var(--st-warn-fl))" },
  ok: { "--c": "var(--st-ok)", "--c-s": "var(--mx-ok-fl, var(--st-ok-fl))" },
  plan: { "--c": "var(--st-info)", "--c-s": "var(--mx-info-fl)" },
};

/**
 * @param {{ jetzt?: { verb:string, sub?:string, due?:string, dueKlasse?:string, zahl?:number, tuer?:Function } | null,
 *           schicht?: { text:string, onPlan?:Function } | null, erledigt?: boolean, nurLesen?: boolean }} props
 *   `schicht` : null quand l'en-tête la montre déjà ; `erledigt` : true seulement si rien d'autre ne le dit à l'écran.
 */
export function DeinStandKarte({ jetzt = null, schicht = null, erledigt = false, nurLesen = false }) {
  if (nurLesen) return null;
  const zeilen = [];
  if (schicht && schicht.text) zeilen.push(
    <div key="schicht" className="mx-task" data-anker="dein-stand.schicht">
      <span className="mx-tic" style={TON.plan}><Ic n="plan" /></span>
      <span className="mx-tx"><b>{tt("Nächste Schicht")}</b><small>{schicht.text}</small></span>
    </div>);
  if (jetzt && jetzt.verb) {
    const inhalt = (<>
      <span className="mx-tic" style={jetzt.icStil || TON.jetzt}><Ic n={jetzt.ic && IC[jetzt.ic] ? jetzt.ic : "flag"} /></span>
      <span className="mx-tx"><b>{jetzt.zahl ? `${jetzt.zahl} ` : ""}{tt(jetzt.verb)}</b>{ohneBetrag(jetzt.sub) ? <small>{ohneBetrag(jetzt.sub)}</small> : null}</span>
      {jetzt.due ? <span className={jetzt.dueKlasse || "mx-due"}>{tt(jetzt.due)}</span> : null}</>);
    zeilen.push(typeof jetzt.tuer === "function"
      ? <button key="jetzt" type="button" className="mx-task" data-anker="dein-stand.jetzt" onClick={jetzt.tuer}>{inhalt}</button>
      : <div key="jetzt" className="mx-task" data-anker="dein-stand.jetzt">{inhalt}</div>);
  } else if (erledigt) zeilen.push(
    <div key="ok" className="mx-task" data-anker="dein-stand.erledigt">
      <span className="mx-tic" style={TON.ok}><Ic n="check" /></span>
      <span className="mx-tx"><b>{tt("Alles erledigt")}</b></span>
    </div>);
  if (!zeilen.length) return null;   // rien d'utile : la carte ne parle pas
  return (
    <section className="mx-card" data-anker="dein-stand" aria-label={tt("Dein Stand")}>
      <div className="mx-sec-h"><h3>{tt(jetzt && jetzt.verb ? "Jetzt dran" : "Dein Stand")}</h3></div>
      {zeilen.slice(0, 3)}
    </section>
  );
}

// ============================================================
//  HOTFIX 5 bis (Z1, 13.12.2026, concept ch. 6 « Terrain ») — SA PROPRE CHAÎNE.
//  Une ligne par maillon (Schicht, Fahrt, Unterkunft, Material, Dokumente), un état clair, puis UNE seule prochaine
//  action avec son bouton. Tout est bon : une seule ligne « Alles bereit für Mo 14.12. ». Pas lu : « noch nicht bekannt ».
//  Lectures : seulement ce que l'app du MA lit déjà pour lui (ses parts, RLS) — Plan (q.data), Fahrgemeinschaften
//  (requête déjà posée par Heute), Fuhrpark (useFuhrpark : son véhicule, son permis), Unterkunft (UNTERKUNFT_QK, comme
//  le Profil), la Mappe (matériel de la Schicht), la Lage (pièces qui expirent et les Schichten qu'il perdrait).
//  Monté seulement clé allumée (MaHeute) : clé éteinte, aucune requête de plus.
// ============================================================

import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { kopieStandText } from "../../../lib/kopieStand.js";
const DOK_QUELLEN = ["state:verwaltung", "state:dokumente", "state:anschlaege", "state:anschlag_lesungen"];   // 24.12 : « Alles erledigt » d'une vieille copie dit de quand
/** Les entrées de maKette, depuis ce que Heute a sous la main. Pur sauf les deux hooks de lecture. */
export function useMaKetteDaten({ q, name, zeit, lage, zurUnterschrift, aushaenge, fgListe }) {
  const fp = useFuhrpark(); useLeseFehler(DOK_QUELLEN);
  const ukQ = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste() });
  const meId = (q && q.me && q.me.id) || "";
  const daten = q ? q.data : null, ungewiss = useFreiUngewiss(daten && daten.weeks, zeit);   // MA-3 (23.12) : plan pas lu → « noch nicht bekannt », jamais « Keine Schicht geplant »
  const heute = isoDay(zeit);
  let schicht, e = null, fahrer = null;   // MA-1 24.12 : plan pas lu → « noch nicht bekannt », jamais « Keine Schicht geplant »
  if (!daten || !Array.isArray(daten.weeks)) schicht = undefined;
  else {
    // MA-1 (23.12) : la Schicht d'aujourd'hui jusqu'à sa vraie fin, la nuit comprise (avant : dès 6 h après le début, « Stand für » passait à demain).
    e = ohneAbwesenheit(eigeneEinsaetze(nextShifts(daten, name, new Date(zeit.getTime() - 18 * 36e5)) || [], meId) || [], q && Array.isArray(q.antraege) ? buildAbsences(mitEigenerKrankmeldung(q.antraege, meId, name)) : q && q.abs, name).find((x) => x && x.start instanceof Date && !schichtZuEnde(x, { monday: x.monday }, zeit)) || null;
    // La carte du Plan (schichtModell) : qui conduit (« du », ou le collègue) et le matériel de la Schicht ce jour-là.
    const woche = e ? daten.weeks.find((w) => w && w.tag === e.weekTag) || null : null;
    let sm = null;
    try { sm = woche ? schichtModell(e, { week: woche, eins: weekEinsaetze(woche), name, sd: daten.stammdaten, wochen: daten.weeks }) : null; } catch { sm = null; }
    // A4 23.12 : sans Fahrgemeinschaft, celui qui conduit au plan (sa fiche, jamais son nom seul) — sa voiture est celle du trajet
    try { const n = sm && sm.fahrzeug && !sm.fahrzeug.du && (sm.fahrzeug.mit || [])[0]; fahrer = n ? weekEinsaetze(woche).find((x) => x && x.auto && x.maId && x.name === n.name && x.start instanceof Date && isoDay(x.start) === isoDay(e.start)) || null : null; } catch { fahrer = null; }
    schicht = e ? { datum: isoDay(e.start), von: (String(e.uhrzeit || "").match(/\d{1,2}[:.]\d{2}/) || [""])[0].replace(".", ":").padStart(5, "0"),
      ort: String(e.baustelle || "").split(" · ")[0], duFaehrst: sm && sm.fahrzeug ? !!sm.fahrzeug.du : !!e.auto,   // Z1 13.12 (C) : une Schicht qui n'a pas lieu (Ausfallschicht bezahlt) n'a pas de `fahrzeug`
      mit: sm && sm.fahrzeug && Array.isArray(sm.fahrzeug.mit) && sm.fahrzeug.mit.length ? sm.fahrzeug.mit.map((x) => x && x.name).filter(Boolean).join(", ") : "",
      material: sm ? (sm.material || []).map((m) => ({ name: m.name, menge: Number(m.menge) || null })) : undefined } : ungewiss ? undefined : null;
  }
  const datum = schicht ? schicht.datum : heute;
  const fgS = schicht && Array.isArray(fgListe) ? fgDerSchicht(eigeneFahrgemeinschaften(fgListe, meId, name), { maId: meId, name, datum, baustelle: e && e.baustelle }) : null;
  const fahrt = !schicht ? null : fgListe === undefined ? undefined
    : fgS ? { binFahrer: !!fgS.binFahrer, abgesagt: !!fgS.abgesagt, fahrer: (fgS.fg && fgS.fg.fahrer && fgS.fg.fahrer.name) || "" } : null;
  const fpGelesen = !!(fp && fp.geladen && !fp.lesefehler);
  const fz = fpGelesen ? (eigenesFahrzeug(meinFahrzeug(fp, meId ? { id: meId, name } : name), meId) || {}).fahrzeug || null : undefined;   // I157c : AN, un véhicule repris par un protocole sans id (ou à l'id d'un autre) n'est pas le mien
  const faehrtIch = !!(schicht && schicht.duFaehrst) || !!(fgS && fgS.binFahrer), fgFahrer = fgS && fgS.fg && fgS.fg.fahrer;
  const wagen = schicht ? wagenDerFahrt({ bestand: fpGelesen ? fp : null, fg: fgS && fgS.fg, datum, fahrer: faehrtIch ? { id: meId, name } : fgFahrer ? { id: fgFahrer.maId, name: fgFahrer.name } : fahrer ? { id: fahrer.maId, name: fahrer.name } : null }) : null;
  const fahrzeug = fz === undefined ? undefined : fz ? { kennzeichen: fz.kennzeichen || "" } : null;
  const fsRoh = fpGelesen && fp.fuehrerscheine ? fp.fuehrerscheine[meId] : null;
  const fuehrerschein = fpGelesen ? fuehrerscheinStatus(fsRoh, schicht ? new Date(`${datum}T12:00:00`) : zeit) : undefined;
  const ukGelesen = ukQ.isSuccess && Array.isArray(ukQ.data);
  const ukDaten = ukGelesen ? eigeneUnterkuenfte(ukQ.data, meId) : null;
  const uh = ukGelesen ? (maUnterkunftAm(ukDaten, meId || name, datum) || maUnterkunftAm(ukDaten, name, datum)) : undefined;
  const unterkunft = uh === undefined ? undefined : uh ? { name: (uh.unterkunft && uh.unterkunft.name) || "", bis: uh.belegung && uh.belegung.bis } : null;
  // Le matériel : la Mappe du jour s'il s'agit de la Schicht d'aujourd'hui (attendu à recevoir), sinon la carte du Plan.
  const ms = e && q && q.mappe ? mappeSchichtVon(q.mappe, e) : null;
  const material = !schicht ? [] : ms && ms.material && Array.isArray(ms.material.erwartet) ? ms.material.erwartet.map((m) => ({ name: m.name, menge: m.menge })) : (q && !q.mappe) || ms ? (Array.isArray(schicht.material) && schicht.material.length ? schicht.material : undefined) : schicht.material;   // 24.12 : la Mappe pas encore là, ou sa demande pas lue (`erwartet` null) : « noch nicht bekannt », jamais « Nichts eingetragen »
  const hz = lage && Array.isArray(lage.horizonte) ? lage.horizonte : [];
  const monat = hz.find((h) => h && h.id === "monat") || null;
  const nw = monat && monat.nachweise;
  const ablauf = nw && nw.gelesen ? (nw.liste || []).map((dd) => ({ name: dd.stueck && dd.stueck.name, bis: dd.stueck && dd.stueck.gueltigBis,
    schichtTage: (dd.schichten || []).map((x) => x && (/^\d{4}-/.test(String(x.tag || "")) ? x.tag : x.datum instanceof Date ? isoDay(x.datum) : x.datum)).filter(Boolean), sperrt: dd.stueck && dd.stueck.quelle === "maDokument" ? true : nw.dokumenteGelesen === false ? undefined : false })) : undefined;   // `sperrt` : la porte du plan ferme (vorschauAblauf) ; un Schein libre ne ferme rien
  // Le permis qui expire alors qu'il ne conduit pas : une pièce comme les autres.
  if (Array.isArray(ablauf) && fuehrerschein && fuehrerschein.status === "laeuft_ab" && !(schicht && schicht.duFaehrst) && fsRoh && fsRoh.gueltigBis)
    ablauf.push({ name: "Führerschein", bis: fsRoh.gueltigBis, schichtTage: [] });
  const unterschreiben = zurUnterschrift && zurUnterschrift.gemessen ? (zurUnterschrift.liste || []).filter((x) => x && x.art === ZU_ART.UNTERSCHREIBEN).length : undefined;
  const aush = Array.isArray(aushaenge) ? aushaenge.length : undefined;
  return { schicht, fahrt, wagen, fahrzeug, fuehrerschein, unterkunft, material, dokumente: { ablauf, unterschreiben, aushaenge: aush, standVon: kopieStandText(DOK_QUELLEN, zeit), ...(ablauf === undefined || nw.dokumenteGelesen === false || unterschreiben === undefined || aush === undefined ? { nichtZuSehen: true } : {}) }, heute, jetzt: zeit };   // 24.12 : « Alles erledigt » seulement après une vraie lecture
}

const ZP_STAND = { ok: "ok", info: "info", offen: "offen", warn: "warn", gefahr: "gefahr", ungemessen: "ungemessen" };

/** La carte, pure : la chaîne calculée + la prochaine action (même forme que `jetzt` de DeinStandKarte). */
export function DeinStandKetteKarte({ kette, jetzt: fuerDich = null, tueren = {}, nurLesen = false, ungelesen = false, ein = null, platz = false, unten = null, danach = undefined }) {
  if (nurLesen || !kette) return null;
  const jetzt = ein ? ein.naechste : naechsterSchritt(kette, fuerDich, tueren);   // Z1 13.12 : le maillon le plus grave passe avant la tâche de « Für dich »
  const zeile = (j) => (
    <ZpErst anker="dein-stand.jetzt" ueber="Als Nächstes" titel={`${j.zahl ? `${j.zahl} ` : ""}${tt(j.verb)}`} grund={ohneBetrag(j.sub)}
      knopf={maKnoepfeAn() && knopfFuer(j) ? <LoesKnopf key={j.id} k={knopfFuer(j)} klasse="zp-aktion" /> : typeof j.tuer === "function" ? <ZpAktion onClick={j.tuer} data-geste="dein-stand.jetzt">{tt(j.knopf || "Öffnen")}</ZpAktion> : null} />);
  const schritt = jetzt && jetzt.verb ? zeile(jetzt) : ein && ein.nichtGelesen.length ? <NichtGelesen ein={ein} /> : null;
  // MA-1 (24.12) : l'ordre du 22.12. Ce que SA chaîne demande reste en haut ; la ligne reprise de « Noch offen » vient juste après cette liste (`danach` : sa place dans Heute).
  const spaeter = danach !== undefined && !!(jetzt && jetzt.verb) && jetzt.quelle !== "kette" && !/^glied-/.test(String(jetzt.id || "")), eigener = spaeter ? naechsterSchritt(kette, null, tueren) : null, erst = spaeter ? (eigener ? zeile(eigener) : null) : schritt;   // le Führerschein du conducteur reste en haut même quand la liste commence par autre chose
  const nachListe = spaeter && danach ? createPortal(<Zp anker="dein-stand-danach"><ZpKarte anker="dein-stand-danach.karte" label={tt("Als Nächstes")}>{schritt}</ZpKarte></Zp>, danach) : null;
  if (platz && maZwillingSichtbarAn()) {   // ma:platz_1223 : en haut ce qui demande un geste, tout le reste en bas de Heute ; rien n'est caché
    const jetztDran = kette.glieder.filter((g) => ["offen", "warn", "gefahr"].includes(g.stand));
    return (<>
      {jetztDran.length || erst ? (
        <Zp anker="dein-stand-jetzt"><ZpKarte anker="dein-stand-jetzt.karte" label={tt(MZ_TITEL)}>
          {jetztDran.length ? <ZpListe label={tt(MZ_TITEL)}>{jetztDran.map((g) => <GliedZeile key={g.id} g={g} anker={`dein-stand-jetzt.${g.id}`} />)}</ZpListe> : null}
          {erst}
        </ZpKarte></Zp>) : null}
      {unten ? createPortal(<MeinZwillingSichtbar kette={kette} erst={null} offen={!!schritt} ungelesen={ungelesen} />, unten) : null}{nachListe}
    </>);
  }
  if (maZwillingSichtbarAn()) return <><MeinZwillingSichtbar kette={kette} erst={erst} offen={spaeter} ungelesen={ungelesen} />{nachListe}</>;   // DOK 14.12 : jamais caché, tout visible
  return (<>
    <Zp anker="dein-stand" data-bereit={kette.bereit ? "ja" : "nein"}>
      <ZpKarte anker="dein-stand.karte" label={tt("Dein Stand")}>
        {kette.bereit ? (
          <p className="zp-zeile-titel" data-anker="dein-stand.bereit" style={{ margin: 0, display: "flex", alignItems: "center", gap: "var(--sp-2)" }}>
            <ZpStatus stand="ok" />{tt(kette.titel)}
          </p>
        ) : (
          <>
            <h3 className="zp-titel" data-klein="" style={{ margin: 0 }}>{tt(kette.titel)}</h3>
            <ZpListe label={tt("Dein Stand")}>
              {kette.glieder.map((g) => (
                <ZpZeile key={g.id} anker={`dein-stand.${g.id}`} data-stand={g.stand}
                  vorne={<ZpStatus stand={ZP_STAND[g.stand] || "offen"} />}
                  titel={<>{tt(g.wort)}{STAND_WORT[g.stand] && g.stand !== "ok" && g.stand !== "ungemessen" ? <span className="zp-zeile-meta" style={{ display: "inline", marginLeft: "var(--sp-2)" }}>{tt(STAND_WORT[g.stand])}</span> : null}</>}
                  meta={g.hinweis ? `${g.wert} — ${g.hinweis}` : g.wert} />
              ))}
            </ZpListe>
          </>
        )}
        {erst}
      </ZpKarte>
    </Zp>{nachListe}
  </>);
}

/** DOK 14.12.2026 — ordre de la propriétaire (« où il voit tout ; pourquoi cacher ? ») : clé ma:mein_zwilling_sichtbar_1214.
 *  « Mein digitaler Zwilling » : TOUS les maillons, toujours (même quand tout est prêt : la ligne « Alles bereit » vient
 *  EN PLUS, jamais à la place), la prochaine action, et « Alles ansehen » qui ouvre la vue complète (menu de l'avatar).
 *  Jamais « Alles bereit / Alles erledigt » quand une chose reste à faire (passation Z1 1d8fbd5a8f) : alors « Dein Stand für … ». */
const GliedZeile = ({ g, anker }) => (
  <ZpZeile anker={anker} data-stand={g.stand}
    vorne={<ZpStatus stand={ZP_STAND[g.stand] || "offen"} />}
    titel={<>{tt(g.wort)}{STAND_WORT[g.stand] && g.stand !== "ungemessen" ? <span className="zp-zeile-meta" style={{ display: "inline", marginLeft: "var(--sp-2)" }}>{tt(STAND_WORT[g.stand])}</span> : null}</>}
    meta={g.hinweis ? `${g.wert} — ${g.hinweis}` : g.wert} />
);
function MeinZwillingSichtbar({ kette, erst, offen = false, ungelesen = false }) {
  const fertig = kette.bereit && !erst && !offen && !ungelesen;   // AU-4.2c : jamais « bereit » tant que la liste « Noch offen » n'est pas toute lue
  return (
    <Zp anker="dein-stand" data-bereit={kette.bereit ? "ja" : "nein"} data-sichtbar="ja">
      <ZpKarte anker="dein-stand.karte" label={tt(MZ_TITEL)}>
        <h3 className="zp-titel" data-anker="mein-zwilling.titel" style={{ margin: 0 }}>{tt(MZ_TITEL)}</h3>
        <p className="zp-zeile-titel" data-anker={fertig ? "dein-stand.bereit" : "dein-stand.tag"} style={{ margin: 0, display: "flex", alignItems: "center", gap: "var(--sp-2)" }}>
          {fertig ? <><ZpStatus stand="ok" />{tt(kette.titel)}</> : tt(kette.tag ? `Dein Stand für ${kette.tag}` : "Dein Stand")}
        </p>
        <ZpListe label={tt(MZ_TITEL)}>
          {kette.glieder.map((g) => <GliedZeile key={g.id} g={g} anker={`dein-stand.${g.id}`} />)}
        </ZpListe>
        {erst}
        {maErweitertAn() ? <ZpAktion art="sek" breit onClick={meinZwillingOeffnen} data-geste="mein-zwilling.alles" data-anker="mein-zwilling.alles">{tt("Alles ansehen")}</ZpAktion> : null}
      </ZpKarte>
    </Zp>
  );
}

const NICHT_BEREIT = Object.freeze({ bereit: false, naechste: null, zeilen: [], anzahl: 0, nichtGelesen: [] });
/** Le montage dans Heute (clé allumée seulement). */
export function DeinStandKette({ q, name, zeit, lage, zurUnterschrift, aushaenge, fgListe, jetzt, nurLesen, offen = null, platz = false, unten = null, danach = undefined }) {
  const S = useBeiDirStand(), meId = (q && q.me && q.me.id) || "";
  const ein = !einStandAn() || nurLesen ? null : S.stand && S.aktiv && S.person === meId ? S.stand : NICHT_BEREIT;
  const dRoh = useMaKetteDaten({ q, name, zeit, lage, zurUnterschrift, aushaenge, fgListe }), d = dRoh.schicht === null && q && q.data ? { ...dRoh, heuteFertig: heuteSchichten(q.data, name, meId, zeit).length > 0 } : dRoh;
  const tueren = { chat: q && q.onTab ? () => q.onTab("chat") : null, profil: (q && q.onProfil) || null };   // les portes de l'app (aufgabenQuellen : Team = onTab("chat"), Profil = onProfil(anker))
  // PLAN 22.12 (AU-4.2c) : `ein`, la liste commune ; sa première ligne est la prochaine action, la même partout. AUS : null, celle d'hier.
  const glieder = ein ? maKette(d).glieder.filter((g) => g.aktion) : null;
  useEffect(() => { if (glieder) teilSetzen("glieder", glieder); });
  // AU-4.2c (planspiel:ville_terrain_1222) : « Als Nächstes » suit la liste « Noch offen » de Heute, en mots ; AUS : le maillon de sa chaîne seul.
  const mitWeg = villeTerrainAn() && !nurLesen, mitListe = mitWeg && !ein ? offen : null;
  // Au retour sur Heute, un Nachweis envoyé depuis le Plan est relu : la liste et « Als Nächstes » en dépendent (même règle que la Unterweisung, aufgabenQuellen.js n°39).
  const qc = useQueryClient(); useEffect(() => { if (mitWeg) qc.invalidateQueries({ queryKey: ["ln", "state"] }, { cancelRefetch: false }); }, [qc, mitWeg]);
  const karte = <DeinStandKetteKarte kette={maKette(d)} jetzt={ersteOffene(mitListe) || jetzt} tueren={tueren} nurLesen={nurLesen} ungelesen={ein ? !ein.bereit : !!mitListe && mitListe.gelesen === false} ein={ein} platz={platz} unten={unten} danach={danach} />;
  return ein ? <>{karte}<BeiDirLeser daten={q && q.data} meId={meId} name={name} /></> : karte;
}
export { NICHT_BEKANNT };

export default DeinStandKarte;   // audit-schirm-rendu : chaque écran a un composant par défaut, peint sans poison
