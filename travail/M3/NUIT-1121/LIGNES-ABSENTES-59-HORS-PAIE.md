# Lignes src/supabase absentes de la prod 3208db2310 — 59 lots ABSORBÉS hors paie (demande CTRL tqeo)
Méthode : lignes ajoutées (diff merge-base..tête, hors bancs/fixtures, longueur 4-3999, espaces rognés) dont le texte n'apparaît nulle part dans le MÊME fichier en prod. Chaînes « Prénom Nom » entre guillemets remplacées par <NOM>. Généré par M3 08:29Z.

## n°541 m3/ln-ordre-w2-1112 @461291ca88
### src/modules/ln/components/LnManagementView.jsx (3)
```
<button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")}</button>
const ordreAn = lnOrdreReiterAn(); const [seg, setSeg] = useState("zeitraum"); const [ordreStart, setOrdreStart] = useState(ordreAn); if (ordreStart) { setOrdreStart(false); if (!(lnZiel && (lnZiel.key || lnZiel.unteransicht))) setSeg(LN_ORDRE_START); }   // LN-ORDRE W2 : sous AN, on entre sur la file du jour (« Nach Tag »), une fois, sauf si un lien vise un onglet (motif « ajuster pendant le rendu », comme lnZiel plus bas) ; à AUS, comme hier
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBereiche.js";   /* REV-LN 1111 · P032-1, P032-3 */ import { AusgabeRueckgabe, MaAnfragen } from "../../gemeinsam/AusgabeRueckgabe.jsx"; import { useOrdnung } from "../../gemeinsam/useOrdnung.js"; import { lnArWorte, LN_AR_STAND, rueckgabeZuPruefen } from "../ausgabeRueckgabe.js"; import LnZentrale from "./LnZentrale.jsx"; import LnBereiche from "./LnBereiche.jsx"; import LnKopf from "./LnKopf.jsx"; import { entscheidungMitLauf } from "../entscheidungLauf.js"; import { bereichVon, bereichZahlen, LN_REITER_LABEL } from "../lnBereiche.js"; import { lnOrdreReiterAn, LN_ORDRE_GRUPPEN, LN_ORDRE_START, gruppeVon, ersterOrdreReiter, ordreZahlen } from "../lnOrdre.js";   /* LN-ORDRE W2 (12.11) : quatre groupes sous AN de ln:ordre_reiter */   // K1-AUSGABE-RUECKGABE (31.10.2026) : Ausgabe ↔ Rückgabe je Baustelle und KW
```
### src/modules/ln/lnOrdre.js (1)
```
import { schalterAn } from "../../data/backendFlag.js";
```
Total n°541 : 4

## n°542 m3/ln-ordre-w2-2-1112 @0e10269cac
### src/modules/ln/components/LnManagementView.jsx (3)
```
<button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")}</button>
const ordreAn = lnOrdreReiterAn(); const [seg, setSeg] = useState("zeitraum"); const [ordreStart, setOrdreStart] = useState(ordreAn); if (ordreStart) { setOrdreStart(false); if (!(lnZiel && (lnZiel.key || lnZiel.unteransicht))) setSeg(LN_ORDRE_START); }   // LN-ORDRE W2 : sous AN, on entre sur la file du jour (« Nach Tag »), une fois, sauf si un lien vise un onglet (motif « ajuster pendant le rendu », comme lnZiel plus bas) ; à AUS, comme hier
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBereiche.js";   /* REV-LN 1111 · P032-1, P032-3 */ import { AusgabeRueckgabe, MaAnfragen } from "../../gemeinsam/AusgabeRueckgabe.jsx"; import { useOrdnung } from "../../gemeinsam/useOrdnung.js"; import { lnArWorte, LN_AR_STAND, rueckgabeZuPruefen } from "../ausgabeRueckgabe.js"; import LnZentrale from "./LnZentrale.jsx"; import LnBereiche from "./LnBereiche.jsx"; import LnKopf from "./LnKopf.jsx"; import { entscheidungMitLauf } from "../entscheidungLauf.js"; import { bereichVon, bereichZahlen, LN_REITER_LABEL } from "../lnBereiche.js"; import { lnOrdreReiterAn, LN_ORDRE_GRUPPEN, LN_ORDRE_START, gruppeVon, ersterOrdreReiter, ordreZahlen } from "../lnOrdre.js";   /* LN-ORDRE W2 (12.11) : quatre groupes sous AN de ln:ordre_reiter */   // K1-AUSGABE-RUECKGABE (31.10.2026) : Ausgabe ↔ Rückgabe je Baustelle und KW
```
### src/modules/ln/lnOrdre.js (1)
```
import { schalterAn } from "../../data/backendFlag.js";
```
Total n°542 : 4

## n°545 m3/av02-38-1113 @3238ef5132
### src/modules/verwaltung/bestandsschutzErneuerung.js (1)
```
import { readFromKarte } from "../../data/backendFlag.js";
```
### src/modules/verwaltung/components/VerwaltungBereich.jsx (2)
```
<td className="kos-datum" data-lbl={tt("Übertrag verfällt")}>{uebertragVerfaelltAm(uebertragJahrVon(k) || now.getFullYear()).split("-").reverse().join(".")}</td>
<td className="r" data-lbl={tt("Übertrag")} data-anker="urlaub-uebertrag">{(+k.uebertrag > 0 && !uebGueltig) ? uebWirk : (+k.uebertrag || 0)}{(+k.uebertrag > 0) && <span className={"kf-chip " + (uebGueltig || !uebTot ? "gruen" : "rot")} style={{ marginLeft: 6 }}>{uebGueltig ? tt("gültig") : uebTot ? tt("verfallen") : tt("verbraucht")}</span>}{(uebTot > 0 && !uebGueltig) && <div className="fns" data-testid="urlaub-uebertrag-verfallen">{tt("verfallen am")} {uebertragVerfaelltAm(uebertragJahrVon(k) || now.getFullYear()).split("-").reverse().join(".")}: {uebTot} {tt(uebTot === 1 ? "Tag" : "Tage")}{uebWirk > 0 ? ` · ${uebWirk} ${tt("vor dem Stichtag genommen")}` : ""}</div>}</td>{/* AUD-D03-G1-001 (04.11.2026) : la colonne montrait le report BRUT (1) quand Rest comptait le report APRÈS Verfall (0) : Anspruch + Übertrag − Genommen ≠ Rest sur la même ligne. La colonne dit le report EFFECTIF, et nomme ce qui est tombé et quand. */}
```
### src/modules/verwaltung/logic.js (2)
```
const jahr = uebertragJahrVon(k) || now.getFullYear();   // AD-2 : le report se juge sur SON année (uebertragJahr), à défaut celle du compte
import { clean } from "../../lib/format.js"; import { uebertragJahrVon, uebertragNachBascule } from "./uebertragJahr.js"; import { bestandsschutzBleibt } from "./bestandsschutzErneuerung.js"; import { antragGehoertZu } from "./antragZuordnung.js"; import { pflichtRestFunktionen } from "./pflichtAusnahme.js"; import { strengFuer, hinweiseBerechnen } from "./plansperreFunktion.js";   // Hotfix Sperre 10.11.2026 : Bahnarzt / Psycho ne ferment pas Helfer, BAE, SAS   // HOTFIX PLANSPERRE 11.11.2026 : réglage par Funktion (interrupteur plansperre.je_funktion, AUS = comme avant)
```
### src/modules/verwaltung/repository.js (3)
```
async dokumentPruefen(ruf) { const { id, status, akteur, notiz } = ruf;   // AV-05 : `ruf` garde la première lecture de l'Akte d'un rejeu à l'autre
import { herkunftFelder } from "../../lib/herkunft.js"; import { medizinVerdeckt } from "./medizinUrteil.js"; import { ersterPassage, gesteFertig } from "./zweiSchluesselRejeu.js"; import { schulungZwischenMonate } from "./schulungMonatZu.js"; import { av02BestandsschutzErneuerungAn, ERNEUERT_FELD } from "./bestandsschutzErneuerung.js"; import { uebertragJahrFeld } from "./uebertragJahr.js"; import { pruefungNachAenderungAn } from "./pruefungNachAenderung.js"; import { urlaubSaisieFestAn, anspruchStempel } from "./urlaubSaisieFest.js";   // AD-2 : le report garde son année · AV-02 : la marque du renouvellement sans contrôle (interrupteur AUS) · AV-17 : les mois traversés (interrupteur AUS) · DROITS-FUITES B2 tour 2 · AV-03/04/05 : la première lecture d'un geste à deux clés (fichier NEUF, même ligne)
uebertrag: feld("uebertrag", bisher.uebertrag), ...uebertragJahrFeld(bisher, ueb, feld("uebertrag", bisher.uebertrag)),   // AD-2 : la marque d'année du report suit la bascule, et tombe sur une saisie neuve
```
Total n°545 : 8

## n°546 m3/sicht-38-ui-1113 @b33a6a75e8
### src/modules/ln/components/LnZentrale.jsx (2)
```
import KpiKachel from "../../../components/KpiKachel.jsx"; import ModulKopf from "../../gemeinsam/ModulKopf.jsx"; import { zentraleKopfAn, vonSatz, kennzahl } from "../../gemeinsam/zentraleKopf.js";   // T32
{zentraleKopfAn() && <ModulKopf anker="ln-zentrale" ueber={tt("Ressort")} titel="Leistungsnachweise" satz={vonSatz(vorab.zahlen["bearb-angenommen"], vorab.zahlen["ausgabe-alle"], "angenommen")} kennzahl={kennzahl(vorab.zahlen["eingang-neu"], "zu prüfen")} />}   {/* T32 : sous ui:zentrale_kopf (AUS : rien) */}
```
Total n°546 : 2

## n°547 m3/t31-37-1113 @e091301889
### src/lib/dialogFokus.js (2)
```
/** Les attributs d'une fenêtre : rôle, nom, focus, piège de Tab. */
//  Aucun comportement visible ne change (pas d'interrupteur, concept T31).
```
### src/modules/datencenter/components/DatencenterView.jsx (1)
```
import { isoDay } from "../../../lib/dates.js"; import { dialogA11y } from "../../../lib/dialogFokus.js";
```
### src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx (1)
```
import { lesbar } from "../../../lib/farbeLesbar.js"; import { dialogA11y } from "../../../lib/dialogFokus.js";
```
Total n°547 : 4

## n°551 m3/t50-38-voie-i-1113 @6e517939a5
### src/modules/kraftstoff/repository.js (2)
```
if (alt.zurueckgenommen) return alt;
import { backendFuer, readFromKarte } from "../../data/backendFlag.js"; import { wochenArchivAn, archivierenFehler, archivEintraege, archivAusMagazin } from "./wochenArchiv.js"; import { chatZuruecknehmenAn, darfChatZuruecknehmen } from "./chatZuruecknehmen.js"; // M2.reste-non-fait 12.11 : Wortlaut 523 ① (dossier KW par MA), collé — aucune ligne ne bouge — T50 voie (i) : import chatZuruecknehmen collé de même
```
Total n°551 : 2

## n°557 m3/t40-lz-1114 @6fc88ec069
### src/modules/maDesign2/stunden/Stunden.jsx (5)
```
export function TagBlatt({ r, zu, nurLesen = false, onClose, onPlan, onReklamieren = null }) {
import { zeitMeldungAn } from "../../zeitMeldung/logic.js"; import { NachmeldenForm, ReklamierenForm, MeineMeldungen } from "../../zeitMeldung/ZeitMeldung.jsx";   // T05 (12.11, M1.ba-13) : Tag nachmelden / Reklamieren, derrière read_from["zeit:nachmeldung_reklamation"]
onReklamieren={meldungAn ? () => { setTagId(null); setMeldung({ typ: "reklamieren", r: offen }); } : null} />}
{meldung && meldung.typ === "reklamieren" && <ReklamierenForm r={meldung.r} datumIso={isoDay(meldung.r.e.date)} monatZu={!!zu[monthKey(meldung.r.e.date)]} onMeldung={onMeldung} onFertig={() => { setMeldung(null); setMeineN((n) => n + 1); }} />}
{onReklamieren && !nurLesen && !r.geplant && (zu || r.korr) ? <div className="mx-sh-f">{fuss}<button className="mx-btn line" data-anker="ma-stunden-reklamieren-knopf" onClick={onReklamieren}>{WARN}{tt("Reklamieren")}</button></div>
```
### src/modules/zeitMeldung/ZeitMeldung.jsx (6)
```
<button className="mx-btn pri full" onClick={senden} disabled={busy} data-testid="reklamieren-senden">{tt("Reklamation senden")}</button>
<label className="mx-fld">{tt("Was stimmt nicht?")}<textarea rows={3} value={motiv} onChange={(ev) => setMotiv(ev.target.value)} data-testid="reklamieren-motiv" /></label>
<span className="mx-tx"><b>{tt(ZEIT_MELDUNG_META[a.typ].label)} · {tag.slice(8, 10)}.{tag.slice(5, 7)}.</b>
catch (err) { setFehler(tt((err && err.message) || "Nicht gespeichert")); }
export function ReklamierenForm({ r, datumIso, monatZu = false, onMeldung, onFertig }) {
try { await onMeldung(REKLAMATION, reklamationPayload(f, { bezug: r, monatZu, fileAtt, entwurfId: entwurf.current, jetzt: new Date().toISOString() })); onFertig && onFertig(); }
```
### src/modules/zeitMeldung/logic.js (1)
```
export function reklamationPayload(f, { bezug = null, monatZu = false, fileAtt = null, entwurfId = null, jetzt = null } = {}) {
```
Total n°557 : 12

## n°559 m3/t40-p25-cma-1114 @acd3fd9fea
### src/modules/einsatzsteuerung/planSenden.js (1)
```
import { sGet } from "../../lib/storage.js"; import { abwesenheitsPruefer } from "../abwesenheit/deckung.js"; import { nachVersandStrengAn } from "./nachVersandStreng.js";   //  12.11 : read_from["schicht:nach_versand_streng"] (20261111430000)
```
### src/modules/maDesign2/plan/Plan.jsx (2)
```
import { fgDerSchicht } from "../../maHeute/logic.js"; import { schichtVorbei, zaehltImKopf } from "./vorbei.js"; import { istHM } from "../../../lib/bugs947/zeit.js"; import { useLnDigitalAn } from "./lnDigitalAn.js"; import { nachVersandNurLesen } from "../../einsatzsteuerung/nachVersandStreng.js";
sperre: !wocheFreigegeben ? "plan" : !selbstAntwortErlaubt(e, week.monday) ? "vorbei" : nachVersandNurLesen(week, e) ? "nach_versand" : null });   // 12.11 : read_from["schicht:nach_versand_streng"] = "an" — la case en lecture seule (nurLesenIds) n'a pas de barre de réponse
```
Total n°559 : 3

## n°560 m3/t41-p47-cma-1114 @763e437c2d
### src/modules/schale/startWahl.js (5)
```
/** Darf dieses Profil den Plan überhaupt sehen? Nur dann hat der Haken Sinn. */
//  JEDEM Profil offen, das den Plan überhaupt sehen darf (DISPO_ALLOW) —
const allow = DISPO_ALLOW[drole];
import { DISPO_ALLOW, PLAN_ANSICHT, istProfil } from "../../lib/roles.js";
return Array.isArray(allow) && allow.includes(PLAN_ANSICHT);
```
Total n°560 : 5

## n°561 m3/t41b-ln-a-1114 @0b716483cf
### src/data/backendFlag.js (1)
```
} import { datesSchalterLeserSetzen } from "../lib/dates.js"; datesSchalterLeserSetzen(schalterAn); import { lohnEntscheideQuelle } from "../lib/lohnEntscheide1111.js"; lohnEntscheideQuelle(schalterAn);   import { netzTotSchalterSetzen } from "./netzTot.js"; netzTotSchalterSetzen((k) => schalterAnGemerkt(k));   // 11.11.2026 · ENTSCHEIDE DES INHABERS (m2/lohn-entscheide-1111) : die Schalter `lohn:entscheide_1111_*` (src/lib/lohnEntscheide1111.js, rein) lesen `read_from` über `schalterAn` — nur "an" schaltet EIN ; Fiche docs/schalter/lohn-entscheide-1111.md // G4 (PR-off-l-03 suite) : le signal « reseau mort » (src/data/netzTot.js) lit start_wache_netz_tot par la MEMOIRE DE L'APPAREIL — hors ligne la carte des interrupteurs ne se lit pas, et c'est la qu'il sert ; fiche docs/schalter/start_wache_netz_tot.md
```
### src/data/repositories/planung.js (8)
```
async writeIndex(tags) { await kv.writeIndex(await ohneArchiv(tags, [])); },   // 12.11 · M2 ARCHIV : sous EIN, persistAll ne remet pas une semaine archivée dans plan:index (l.643)
const e = new Error((code === "monat_geschlossen" && data.meldung) || PLAN_TABELLEN_REFUS[code] || (code === "woche_archiviert" ? WOCHE_ARCHIVIERT_TEXT : "") || `plan_woche_schreiben: ${code}`);   // T14 : la phrase du serveur NOMME le mois ; archivage : sa phrase
const raus = w ? await tabellenAbgleichen(tag, w, ausKv, abgleichBeimLesen("planung")) : await archivKvSperre(tag, ausKv);
const raus = w ? await tabellenAbgleichen(tag, w, ausKv, abgleichBeimLesen("planung")) : await archivKvSperre(tag, ausKv);   // S02 : le rapprochement est un pas NOMMÉ, coupable par domaine au registre
const w = await archivKvSperre(tag, await kv.readWeek(tag)); kvPanneWerfen(tag, w);   // F23 : une lecture tombée n'est pas une semaine absente
if (!tables) { const kvA = await archivKvSperre(tag, ausKv); if (basis) basisMerken(tag, kvA); je.set(tag, kvA); return; }
return ohneArchiv(await indexMitEntscheidung({ entscheidung: async () => await planungBackendBereit(), kv: () => kv.listWeeks(), tabellen: () => listWeeksTables() }));   // 12.11 · M2 ARCHIV : sous EIN, sans les semaines archivées (l.643)
} const WOCHE_ARCHIVIERT_TEXT = "Diese Woche ist archiviert und kann nicht mehr geschrieben werden."; export const WOCHE_ARCHIV_SCHALTER = "plan.woche_archivieren"; export function wocheArchivAn() { try { return !DEMO && istTeamModus() && _archivKarte()[WOCHE_ARCHIV_SCHALTER] === "ein"; } catch { return false; } } let _archivSatz = null; export function _wocheArchivFuerBank() { _archivSatz = null; } async function archivierteWochen() { if (!wocheArchivAn()) return null; if (_archivSatz && Date.now() - _archivSatz.t < 30000) return _archivSatz.p; const p = (async () => { const supabase = await sb(); if (!(await sitzungDa(supabase.auth))) return null; const { data, error } = await supabase.from("plan_wochen").select("tag,deleted_at").not("deleted_at", "is", null); if (error) return null; return new Set((data || []).filter((r) => r && r.tag && r.deleted_at).map((r) => r.tag)); })().catch(() => null); _archivSatz = { t: Date.now(), p }; const s = await p; if (!s) _archivSatz = null; return s; } async function ohneArchiv(tags, leer = null) { if (!Array.isArray(tags) || !tags.length || !wocheArchivAn()) return tags; const s = await archivierteWochen(); if (!s || !s.size) return tags; const r = tags.filter((t) => !s.has(t)); return r.length ? r : leer; } async function archivKvSperre(tag, ausKv) { if (!ausKv || !wocheArchivAn()) return ausKv; const s = await archivierteWochen(); return s && s.has(tag) ? null : ausKv; } import { readFromKarte as _archivKarte } from "../backendFlag.js";   // 12.11 · M2 ARCHIV, part CLIENT (M4 T40 F6, 14.11 : la migration 20261111429970 de la source est REFUSÉE — elle redéfinit plan_woche_archivieren, déjà posée par 20261112402100 et gardée en écriture par 20261112431170 ; rien de neuf côté serveur ici. Interrupteur read_from["plan.woche_archivieren"] = "ein") : une semaine dont la ligne plan_wochen porte deleted_at ne revient ni par plan:index (listWeeks, writeIndex) ni par la copie KV (readWeek, wochenLesen). AUS (absent, autre valeur), DÉMO, hors équipe : rien ne change, aucune requête. Ligne neutre : planung.js est cité par numéro de ligne.
```
### src/legacy/App.jsx (1)
```
<span className="warn-gross-sub">{tt("Beleg fotografieren und in der Tank-Anfrage einreichen.")}</span></div>}{fqFehler&&<div data-anker="ma-warnung.lesefehler">⚠ <b>{tt("Tankbelege konnten nicht gelesen werden")}</b> — {tt("ob ein Beleg fehlt, ist gerade unbekannt.")}</div>}
```
### src/lib/dokument/ablage.js (1)
```
import { gabaritFuerDokument } from "./gabarite.js"; import { kopfStattDokument } from "./kopfWache.js"; import { lnAnnehmenNachZuordnungAn, dokFreigabeJeFassungAn } from "./lnL2Schalter.js";   // P76 (T41)
```
### src/lib/dokument/lnL2Schalter.js (1)
```
import { schalterAn } from "../../data/backendFlag.js";
```
### src/lib/dokument/unterschrift.js (1)
```
if (offen.length && !letzteFreigabe(d)) return refus("pflicht_vor_unterschrift", { felder: offen.map((o) => o.label) }); if (dokUnterschriftNachFreigabeAn() && /^LNW-/i.test(txt(d.vorlage)) && !letzteFreigabe(d) && [RECHT_ART.ZEILE, RECHT_ART.FUNKTION].includes(zone && zone.recht && zone.recht.art)) return refus("freigabe_vor_unterschrift");   // P76 · QCM K10.6b (AN dokument:unterschrift_nach_freigabe ; retire un geste, donc AUS) : le MITARBEITER (zone ligne, zone Sakra) signe un LN seulement après la Freigabe du LN-Management ; Kunde et zones Büro comme hier
```
### src/lib/imLeerlauf.js (3)
```
/** Pose le lecteur d'interrupteur : `(nom) => true|false`. `null` le retire (→ AUS). */
/** Vrai SEULEMENT si un lecteur est posé et dit « an ». Sans lecteur : AUS. */
try { return !!perfLeser && perfLeser(PERF_START_SCHALTER) === true; } catch { return false; }
```
### src/lib/storage.js (1)
```
import { eigenSchluessel as eigenSchluesselLokal } from "./kvEigen.js"; import { frischLesen, frischeAn, frischSitzungWechsel } from "./frische.js"; import { netzTotJetzt } from "../data/netzTot.js";   // LOT FRAÎCHEUR 11.11
```
### src/modules/abwesenheit/components/AbwesenheitenView.jsx (1)
```
const bueroQ = useQuery({ queryKey: ["abwesenheit", "buero-fuer-rest"], queryFn: () => sGet("state:buero", []), enabled: darfRest });
```
### src/modules/abwesenheit/resturlaub.js (1)
```
out.set(m.name, urlaubRestAnzeige(k, now, urlaubsAnspruchStandard(m), belegt));
```
### src/modules/ln/postfach.js (1)
```
import { normZeiger, zeigerBeweisend, zeigerOffen } from "../../lib/dokument/register.js"; import { lnPostfachTafelAn, lnPapierPruefenAn } from "../../lib/dokument/lnL2Schalter.js";   // P76 (T41)
```
### src/modules/notifications/logic.js (2)
```
const ohneZiel = !z || typeof z !== "object" || Object.keys(z).length === 0;
if (FRIST_TYPEN.includes(n.typ) && ohneZiel)
```
### src/styles/bueroEcrans.js (1)
```
html .shell .main :is(.ca-btn.ca-sm,.qmu-btn,.btn-dark.sm,.btn-addp,.dc-blick-tab,.btn-wa.sm,.sx-link,.drow.klickbar){min-height:var(--tap,44px)}
```
### src/supabase.js (1)
```
export const supabase = createClient(welt.url, welt.key, { global: { fetch: frischeFetch(ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch))) } }); try { if (supabase.rest && typeof supabase.rest.fetch === "function") supabase.rest.fetch = ohneReprisesHorsLigne(supabase.rest.fetch); } catch { /* client sans `rest` (double de banc) : comme avant */ }   /* 046-7 (11.11.2026) : hors ligne (navigator.onLine === false), UN essai part, et son échec n'est pas retenté par postgrest-js (3 reprises 1 s · 2 s · 4 s par GET : « Speichern » grisé 14 s) — l'erreur reste celle du réseau, seul `code` arrête les reprises ; en ligne, rien ne change */ function ohneReprisesHorsLigne(f) { return (u, o) => { const p = f(u, o); const vorher = typeof navigator !== "undefined" && navigator.onLine === false; return p && typeof p.then === "function" ? p.then((r) => { netzAntwort(); return r; }, (e) => { if (istNetzRejet(e)) netzTotMelden(); if (vorher || netzTotJetzt()) { try { if (e && typeof e === "object" && e.code == null) e.code = "ABORT_ERR"; } catch { /* erreur gelée */ } } throw e; }) : p; }; } import { netzTotMelden, netzAntwort, netzTotJetzt, istNetzRejet } from "./data/netzTot.js";   /* PR-off-l-03 suite (12.11, M2.fautes-app) : réseau mort, onLine vrai — interrupteur start_wache_netz_tot (AUS : comme avant) */ import { ohneSitzungFetch } from "./lib/ohneSitzungWache.js"; import { demoWeltFetch } from "./lib/demoWeltNetz.js"; import { netzGesperrt } from "./lib/demoWeltNetz.js"; if (netzGesperrt()) supabase.realtime.connect = () => {};   // AUDIT 09.11 ⑤ : dans le harnais DEV, le temps réel n'ouvre aucun WebSocket (les canaux restent muets)   // FIX-TANK 08.11 : en monde palette (DEV), rien ne part vers la base   // PERF-0311 Zusatz ③ (03.11.2026) : sans session, aucune requête app_state ni RPC ne part (Prod : 244 × 401/jour en anon) — réponse 401 locale
```
Total n°561 : 24

## n°563 m3/t42-lm-1114 @7fb66a34e3
### src/lib/lnOptimierung.js (1)
```
const e = lohnEinstellungWert("minijob.grenze", monat, null); const n = Number(String(e ?? (sd && sd.minijobGrenze) ?? "").replace(",", "."));
```
### src/lib/lohn.js (1)
```
import { lohnEinstellungWert } from "./lohnEinstellungenWirkung.js"; /* P1 P49 (lohn:einstellungen, AUS = les constantes) */ import { clean, gleicherName, parseHM, rund2 } from "./format.js"; import { einsatzWeltGeaendert } from "./einsatzWelt.js"; import { PAUSE_AUS_SCHICHTMODELL, schichtmodellPauseMin, schichtPausenTafel, zuschlagStundenOpt, satzFunktionAm } from "./lnOptimierung.js"; import { lnTag, lnOptAb } from "./lnAbgleich.js"; import { schalterAn as lohnFlagAn } from "./schalterKarte.js"; import { ohnePauseSchicht } from "./ohnePauseSchicht.js"; import { lohnEntscheidAn, LOHN_ENTSCHEIDE_SCHALTER } from "./lohnEntscheide1111.js";   // 09.11.2026 · LN-OPTIMIERUNG ③ ④ ⑤
```
### src/lib/vertrag.js (32)
```
*  `fehlt` = Teilzeit sans jours par semaine (aucun plancher vérifié) ; `angehoben` = le droit relevé au minimum. */
/** Ce que l'écran dit (des DONNÉES ; les mots passent par tt() côté écran), sous AN seulement :
/** L'écran montre-t-il le champ ? Sous AN, pour un Teilzeit. */
/** Le droit, relevé au plancher sous AN ; AUS ou hors Teilzeit : inchangé. */
/** Le minimum légal d'un Teilzeit : 4 × jours par semaine ; null hors Teilzeit ou sans le nombre. */
/** Les jours travaillés par semaine saisis pour la personne (entier 1–7), sinon null. */
//  (1–7) sur la personne, SANS SQL (il reste dans le blob, comme tout champ sans colonne) ; plancher =
//  (AUS = le droit d'avant, au jour près). Lu par `lohnMineurAn` (bancs : lohnMineurSetzen).
//  14.11.2026 · P1 P54 (b) (train 42, couloir LM) — PLANCHER LÉGAL DES CONGÉS TEILZEIT (BUrlG § 3).
//  4 × ce nombre ; champ vide = pas de plancher + une indication. Interrupteur lohn:urlaub_mindest_teilzeit
//  Audit Lohn « encore ouvert » : le défaut de 12 jours peut être sous le minimum légal d'un Teilzeit qui
//  travaille plusieurs jours par semaine. Décision M4 (11:46Z) : champ OPTIONNEL `arbeitstageProWoche`
const mindest = urlaubMindestTeilzeit(ma);
const n = Number(v);
const n = istTeilzeit(ma) ? arbeitstageProWoche(ma) : null;
const roh = eigenerAnspruch(ma) ?? 12, mindest = urlaubMindestTeilzeit(ma);
const urlaubMindestAn = () => lohnMineurAn(URLAUB_MINDEST_TEILZEIT_SCHALTER);
const v = ma && ma.arbeitstageProWoche;
export const URLAUB_MINDEST_TEILZEIT_SCHALTER = "lohn:urlaub_mindest_teilzeit";
export function arbeitstageFeldSichtbar(ma) { return urlaubMindestAn() && istTeilzeit(ma); }
export function arbeitstageProWoche(ma) {
export function urlaubMindestHinweis(ma) {
export function urlaubMindestTeilzeit(ma) {
function urlaubMindestAnwenden(ma, anspruch) {
if (!urlaubMindestAn() || !istTeilzeit(ma)) return null;
if (!urlaubMindestAn()) return anspruch;
if (arbeitstageProWoche(ma) == null) return { code: "fehlt" };
return Number.isInteger(n) && n >= 1 && n <= 7 ? n : null;
return mindest != null && anspruch != null && anspruch < mindest ? mindest : anspruch;
return n ? 4 * n : null;
return roh < mindest ? { code: "angehoben", vorher: roh, mindest } : null;
urlaubMindestAnwenden(ma, eigenerAnspruch(ma) ?? (istVollzeit(ma) ? 24 : istTeilzeit(ma) ? 12 : null));   // P1 P54 (b) (lohn:urlaub_mindest_teilzeit, AUS) : le plancher légal Teilzeit ; AUS = la valeur d'avant
```
### src/modules/lohn/ArbeitstageProWocheFeld.jsx (19)
```
//  14.11.2026 · P1 P54 (b) — le champ « Arbeitstage/Woche » d'un Teilzeit (Stammdaten › Löhne, colonne Vertrag).
//  AN, Teilzeit : un nombre 1–7 ; vide = l'indication « kein Mindesturlaub geprüft ».
//  Sous lohn:urlaub_mindest_teilzeit (AUS) : rien n'est rendu, l'écran reste celui d'avant.
// ============================================================
: `${tt("Urlaubsanspruch auf den gesetzlichen Mindesturlaub angehoben")}: ${h.vorher} → ${h.mindest}`;
: h.code === "fehlt" ? tt("Arbeitstage pro Woche fehlen — kein gesetzlicher Mindesturlaub geprüft")
</span>);
<ZahlFeld className="inp cell stkl" nachkomma={0} min={1} max={7} disabled={disabled} placeholder={tt("Tage/Wo.")}
const h = urlaubMindestHinweis(ma);
const titel = !h ? tt("Arbeitstage pro Woche (gesetzlicher Mindesturlaub: 4 × Tage)")
export default function ArbeitstageProWocheFeld({ ma, disabled = false, onSetzen }) {
if (!arbeitstageFeldSichtbar(ma)) return null;
import ZahlFeld from "../../components/ZahlFeld.jsx";
import { arbeitstageFeldSichtbar, arbeitstageProWoche, urlaubMindestHinweis } from "../../lib/vertrag.js";
import { tt } from "../../i18n.js";
return (<span className="no-print" data-anker="lohn.vertrag.arbeitstage" title={titel}>
value={arbeitstageProWoche(ma) ?? ""} onWert={(v) => onSetzen && onSetzen(v === "" || v == null ? null : Number(v))} />
{h && h.code === "angehoben" && <span className="wchip blue">{`${tt("Mindesturlaub")} ${h.mindest}`}</span>}
{h && h.code === "fehlt" && <span className="wchip orange">{tt("Tage/Woche fehlen")}</span>}
```
### src/modules/lohn/components/AbwesenheitHinweise.jsx (1)
```
import { krankAbSiebterWoche, urlaubKuerzungUnbezahlt, urlaubKuerzungAusgeblendet } from "../abwesenheitHinweise.js"; import { urlaubKuerzungEntscheidungAn, darfKuerzungEntscheiden } from "../urlaubKuerzung.js"; import UrlaubKuerzungEntscheidung from "./UrlaubKuerzungEntscheidung.jsx";   // B5 (13.11) : lohn:urlaub_kuerzung_entscheidung
```
### src/modules/lohn/einstellungen/LohnEinstellungen.jsx (5)
```
<button type="button" className="btn sm" disabled={laeuft || !vorschau || vorschau.fuer !== eingabeSchluessel(e) || !vorschau.ergebnis || !form.grund.trim() || (e.bestaetigen && !form.bestaetigt)} onClick={() => speichern(e)}>{tt("Speichern")}</button>
? <input className="inp" type="date" value={form.wert} onChange={(ev) => setForm({ ...form, wert: ev.target.value })} aria-label={tt("<NOM>")} />
? <select className="inp" value={form.wert} onChange={(ev) => setForm({ ...form, wert: ev.target.value })} aria-label={tt("<NOM>")}><option value="">—</option><option value="an">{tt("an")}</option><option value="aus">{tt("aus")}</option></select>
? <select className="inp" value={form.wert} onChange={(ev) => setForm({ ...form, wert: ev.target.value })} aria-label={tt("<NOM>")}><option value="">—</option>{(e.optionen || []).map((o) => <option key={o} value={o}>{o}</option>)}</select>
const wertDe = (e, w) => (e.typ === "schalter" ? (w ? tt("an") : tt("aus")) : `${String(w).replace(".", ",")}${e.typ === "euro" ? " €" : e.typ === "stunden" ? " h" : e.typ === "minuten" ? " min" : ""}`);
```
### src/modules/lohn/einstellungen/katalog.js (14)
```
/** Wer schreibt, solange die Rechte-Tabelle nicht gelesen ist : Administrator + Lohnbuchhaltung (Lohnmanager). */
export const LOHN_EINSTELLUNGEN_RECHT_STANDARD = Object.freeze(["master", "lohn"]);
{ id: "A11-pause-ab", erklaerung: "Ab diesem Tag wird die Pause von den Stunden mit Zuschlag abgezogen. Nur der Lohnmanager ändert den Tag, mit Bestätigung.", nr: "A11", inventar: "T1-15", label: "Pause in den Zuschlägen, ab", art: "einstellung", entscheidung: 2, schluessel: "stichtag.pauseZuschlagAb", typ: "datum", wert: LN_ABGLEICH_AB, standard: `${datum(LN_ABGLEICH_AB)} (sd.pauseZuschlagAb)`, bestaetigen: true },
{ id: "A14-mindest", erklaerung: "Kurze Tage auf der Baustelle werden auf diese Mindestminuten aufgestockt. Nicht für Minijobs.", nr: "A14", inventar: "T1-19", label: "Aufstockung auf Mindestminuten je Tag", art: "einstellung", schluessel: "mindest.tagMinuten", typ: "minuten", wert: MINDEST_TAG_MINUTEN, standard: `${MINDEST_TAG_MINUTEN} min · ab ${datum(MINDEST_PFLICHT_AB)} · nur Baustelle, kein Minijob`, min: 0, max: 600, warnung: "Wirkt auf jeden Arbeitstag jedes Mitarbeiters.", lohnarten: [1006] },
{ id: "A15-aussendienst", erklaerung: "Pauschale für Mitarbeiter im Außendienst. Wird bei den Konditionen gepflegt.", nr: "A15", inventar: "T1-22", label: "VMA Außendienst", art: "editor", editor: EDITOR_KONDITIONEN, lohnarten: [1005], standard: `${VMA_AUSSENDIENST_EUR} €` },
{ id: "A15-ln-vma-satz", erklaerung: "Der Betrag der Pauschale in den Lohnnachweisen. Höchstens der gesetzliche Satz.", nr: "A15", inventar: "T1-21", label: "LN-VMA: Satz", art: "einstellung", schluessel: "vma.ln.satz", typ: "euro", wert: LN_VMA.satz, standard: `${LN_VMA.satz} €`, min: 0, max: VMA_DEF.satz, warnung: "Pauschale steuerfrei: höchstens der gesetzliche Satz.", lohnarten: [1005] },
{ id: "A15-ln-vma-schwelle", erklaerung: "Ab wie vielen Stunden netto die Pauschale in den Lohnnachweisen gilt.", nr: "A15", inventar: "T1-21", label: "LN-VMA: ab Stunden netto", art: "einstellung", schluessel: "vma.ln.schwelle", typ: "stunden", wert: LN_VMA.schwelle, standard: `${LN_VMA.schwelle} h`, min: 1, max: 24, lohnarten: [1005] },
{ id: "A15-vma", erklaerung: "Verpflegungsmehraufwand: steuerfreie Pauschale für lange Tage außer Haus. Die Versionen werden bei den Konditionen gepflegt.", nr: "A15", inventar: "T1-20", label: "Verpflegungsmehraufwand (Versionen)", art: "editor", editor: EDITOR_KONDITIONEN, lohnarten: [1005], standard: `${VMA_DEF.modus} · ${VMA_DEF.satz} € ab ${VMA_DEF.schwelle} h` },
{ id: "A18-eur-max", erklaerung: "Der größte Betrag, den man als Zuschlag in Euro je Stunde eingeben kann. Fest im Code, schützt vor Tippfehlern.", nr: "A18", inventar: "T1-7", label: "Zuschlag in €/h: Höchstwert der Eingabe", art: "code", standard: `${EUR_PRO_STUNDE_MAX} €/h` },
{ id: "A5-basis-ab", erklaerung: "Ab diesem Tag werden Zuschläge auf den Grundlohn ohne Funktionszusatz gerechnet. Davor galt die alte Basis. Nur der Lohnmanager ändert den Tag, mit Bestätigung.", nr: "A5", inventar: "T1-9", label: "Zuschlagsbasis = Grundlohn ohne Zusatz, ab", art: "einstellung", entscheidung: 2, schluessel: "stichtag.zuschlagBasisAb", typ: "datum", wert: LN_ABGLEICH_AB, standard: `${datum(LN_ABGLEICH_AB)} (sd.zuschlagBasisAb)`, bestaetigen: true },
{ id: "A6-ausfall-ab", erklaerung: "Ab diesem Tag bekommt bezahlte Ausfallzeit keine Zuschläge mehr. Nur der Lohnmanager ändert den Tag, mit Bestätigung.", nr: "A6", inventar: "T1-10", label: "Ausfall ohne Zuschläge, Stichtag", art: "einstellung", entscheidung: 2, schluessel: "stichtag.ausfallOhneZuschlaegeAb", typ: "datum", wert: AUSFALL_OHNE_ZUSCHLAEGE_AB, standard: datum(AUSFALL_OHNE_ZUSCHLAEGE_AB), bestaetigen: true },
{ id: "A8-nz-6h", erklaerung: "Begrenzt den Nachtzuschlag auf eine Höchstzahl von Stunden je Schicht.", nr: "A8", inventar: "T1-12", label: "Nachtzuschlag höchstens N Stunden je Schicht", art: "code", standard: janein(NZ_MAX_6H), hinweis: "Q4 vom Inhaber nicht freigegeben — nicht einstellbar", lohnarten: [8100] },   // P1 P49 (14.11) : Q4 = refus du propriétaire → lecture seule, aucune clé
{ id: "A8-nz-stunden", erklaerung: "Die Höchstzahl der Stunden mit Nachtzuschlag je Schicht, wenn die Begrenzung an ist.", nr: "A8", inventar: "T1-12", label: "Nachtzuschlag: Höchststunden", art: "code", standard: `${NZ_MAX_STUNDEN} h`, hinweis: "Q4 vom Inhaber nicht freigegeben — nicht einstellbar", lohnarten: [8100] },   // P1 P49 (14.11) : Q4 → lecture seule (la borne sert aussi l'entscheid nz6h du 11.11)
{ id: "F1-minijob", erklaerung: "Die Verdienstgrenze für Minijobs je Monat. Was darüber liegt, geht ins Arbeitszeitkonto. Der Lohnmanager setzt sie mit einem Datum, ab dem sie gilt.", nr: "F1", inventar: "T2-23", label: "Minijob-Grenze (je Monat)", art: "einstellung", entscheidung: 7, schluessel: "minijob.grenze", typ: "euro", wert: MINIJOB_GRENZE_EUR, standard: `${MINIJOB_GRENZE_EUR} €`, min: 0, bestaetigen: true },
```
### src/modules/lohn/einstellungen/repository.js (2)
```
export const darfLohnEinstellungen = (drole) => rechtOderStandard(LOHN_EINSTELLUNGEN_RECHT, drole, LOHN_EINSTELLUNGEN_RECHT_STANDARD);
import { LOHN_EINSTELLUNGEN_KEY, LOHN_EINSTELLUNGEN_SCHALTER, LOHN_EINSTELLUNGEN_RECHT, LOHN_EINSTELLUNGEN_RECHT_STANDARD, eintragFuer } from "./katalog.js";
```
### src/modules/lohn/nachweis.js (3)
```
import { algoOktAn, nachweisEigeneZeilenAn, zfMineursAn } from "../../lib/lohnSchalter1114.js"; import { grundlohnLinie } from "./grundlohnVersionen.js"; import { lohnMineurAn, LOHN_MINEURS } from "../../lib/lohnMineurs.js"; import { festsatzMerken, festsatzAufteilen, festsatzZeileAn } from "./nachweisFestsatz.js"; import { azkAuszahlungFuer, azkBrauchtGuthaben, azkGuthabenAusJournal } from "./azkAuszahlungRegel.js"; import { istBueroName, istBuero } from "../../lib/einsatzbereich.js"; import { lnAbgleichGilt } from "../../lib/lnAbgleich.js"; import { azkFolgemonat, azkFolgemonatGeld, azkSchlussauszahlung } from "./azkFolgemonat.js";   /* 04.11.2026 · LN-ABGLEICH */ import { azkEntscheidAnwenden, entscheidAbschliessen } from "./azkMonatsentscheidRegel.js";   /* 05.11.2026 · AZK-Monatsentscheid des Lohnmanagers */ import { karteOder } from "../zeitbefund/leser.js"; import { lohngruppeZeile, azkImKontoGilt, minijobDeckelGilt, minijobDeckeln, minijobGrenze, vmaAussendienstZeilen, vmaAussendienstSumme, vmaAussendienstBueroZeilen } from "../../lib/lnOptimierung.js"; /* 09.11.2026 · LN-OPTIMIERUNG ① ② ⑦ */ import { azkEinstellungAm, azkStartpunkte, azkMerkmale, azkEinstellungenFuer, azkStandardReferenz } from "./azkEinstellungenRegel.js";   // 30.10.2026 · K1-AZK : les réglages de l'AZK (Soll, Startsaldo, Grenzen), « gültig ab » — sans ligne, rien ne change
jeTag(a.von, a.bis, (iso) => { if (a.typ === "krank" && !krankVerdraengtUrlaub(a) && urlaubTage.has(iso)) return; if (kuerzel === "Urlaub" && (arbeit || (arbeit = arbeitsTageVon(einsaetze, ma && ma.name, monat, heute === undefined ? berlinTag(new Date()) : heute))).has(iso)) return; out.push({ datum: iso, kuerzel, stunden: stundenProTag, ...(ue && ue.quelle === "13-wochen" ? { satz: ue.satz, satzQuelle: "13-wochen" } : {}) }); }, false, a.typ === "krank" ? geplantWE : null);   // sans AU, le jour d'Urlaub reste Urlaub (même règle que le compte) · P1 P17 (ZF-m2, §0 Entgeltausfallprinzip § 4 EFZG) : un Krank sur un samedi/dimanche PLANIFIÉ (Einsatz ni storniert ni « Ausfall unbezahlt ») se paie, sous zeit:zf_mineurs ; sans Schicht, le week-end reste non compté
jeTag(s.von, s.bis, (iso) => out.push({ datum: iso, kuerzel: "UP", stunden: s.stundenProTag == null || String(s.stundenProTag).trim() === "" || !Number.isFinite(+s.stundenProTag) ? stundenProTag : +s.stundenProTag }), true); // P1 P21 : ein einzelner Schulungstag am Wochenende zählt (unter AUS nicht) ·  23.10 : `||` avalait un 0 SAISI (paye 8 h) ; le magasin distingue vide de zero (verwaltung/repository.js l.1798) et la porte autorise 0 (verwaltung/logic.js l.700) — ce test est le LEUR, repris tel quel ; `Number.isFinite` garde le repli NaN que l ancien `||` avait par accident
```
### src/modules/lohn/urlaubKuerzung.js (2)
```
const STANDARD_ROLLEN = ["lohn", "master"];   // le standard du catalogue, tant que la table vivante ne l'a pas
export const darfKuerzungEntscheiden = (drole) => !!drole && hatRecht(URLAUB_KUERZUNG_RECHT, drole, STANDARD_ROLLEN);
```
Total n°563 : 80

## n°564 m3/t42-ma-a-1114 @3c7971a664
### src/lib/maStartPlan.js (9)
```
//  (MaPlan rendert ohne faul()). Die vier Chunks und die Katalog-Köpfe der
//  Bank : src/lib/__tests__/w2k-01-b1c-wenn-ma-steht.test.js
//  Boot-Schirm mehr da ist (spätestens nach 30 s) — danach ist der Tipp auf
//  Seit Punkt 21 ist der Start der Plan ; er braucht keinen faulen Bildschirm
//  W2-k · 01-B1 c (Audit 30.10.2026) — WAS NUR « HEUTE » BRAUCHT, WARTET, BIS DER MA STEHT.
//  `wennMaSteht(fn)` ruft `fn` einmal, sobald die MA-Reiter stehen und kein
//  und teilten Leitung, Verbindungen und CPU mit ihm.
//  « Heute » so schnell wie vorher.
//  « Heute »-Ansicht (lib/maStartVorladen.js) liefen trotzdem mitten im Boot
```
### src/lib/maStartVorladen.js (3)
```
// W2-k 01-B1 c : startet der MA auf dem Plan, braucht der Boot diese Chunks nicht — sie folgen, sobald er steht
if (aufPlan) wennMaSteht(los); else los();
import { maStartPlan, wennMaSteht } from "./maStartPlan.js";
```
### src/modules/abwesenheit/repository.js (9)
```
// P102 (train 42) — REFUS NON NOMMÉ : l'écrivain a dit non sans dire
// `neu` et `liste` — l'état qu'elle VOULAIT écrire — faisait peindre
// demande telle qu'elle est au magasin et la liste fraîche. Rendre
// pourquoi (hors ligne, 42501, conflit de version) et la demande est
// restée ouverte. La porte ne rend alors QUE ce qu'elle a lu : la
// « zurückgezogen » sur une demande qui ne l'est pas.
antrag: jetztDa, antraege: frischNach };
import { abwesenheitUeberschneidung, abwesenheitDatumFehler, abwesenheitUnentschieden, auNachreichenFehler, mitAuNachgereicht } from "./logic.js";   // K3-FIX-MA-AU · 02-H1 : la règle de l'AU nachgereicht, lue par la porte ci-dessous
return { ok: false, aus: false, fehlt: !jetztDa, fremd: false, entschieden: false,
```
### src/modules/diagnose/sammler.js (1)
```
"josan:dateien:", "josan:entwurf:" /* AUDIT 14-H2 : brouillon de la saisie de contrôle, sessionStorage (lib/entwurfWache.js) */, "josan:bestaetigung:", "josan:checkliste:", "josan:letzteRolle", "josan:ma:", /* QCM MSK.A (30.10.2026) : « Heute » et la prochaine mission, petite carte du démarrage allégé (ma/maSchale.js MA_HEUTE_KEY) */ "josan.lohnkosten_ablage.", "josan-mitteilungen-" /* 03.11.2026 : gewählter Bereich der Mitteilungen-Zentrale, gerätelokal (modules/mitteilungen/components/MitteilungenZentrale.jsx) */, "josan:ankunft" /* 04.11.2026 : sessionStorage — Ankunft per Mail-Link (type=recovery/invite, error_code), lib/ankunft.js */, "josan.push.einladung." /* 03.11.2026 : « Später » der Push-Einladung, 14 Tage Ruhe auf DIESEM Gerät, ohne Daten (modules/notifications/components/PushEinladung.jsx) */, "josan.dispoteam." /* 07.11.2026 : DispoTeam modern, nur auf DIESEM Gerät (die Diagnose liest nur die Schlüssel) — gesehene Reaktionen (bis 500 Marken id|Emoji|E-Mail des Kollegen : modern.js:251 reaktionsMarke, Deckel DispoTeamPanel.jsx:589) (modules/dispoteam/components/DispoTeamPanel.jsx GESEHEN_KEY) und zuletzt benutzte Emojis (modules/dispoteam/emojiTabelle.js ZULETZT_KEY) */, "josan.push.dispoteam." /* 07.11.2026 : clé résiduelle d'appareil, plus écrite — « Später » de l'ancienne invite de la fenêtre Team (josan.push.dispoteam.spaeter, montage retiré, arbitrage C 20261107T054201Z) ; ohne Daten */, /* 29.10.2026 K4-LESEN-LOHN (Koordinator #43 6495140528) : sessionStorage — Sperre nach 403/42501 du dépôt d'ouverture (statistik/lohnkosten.js SPERRE_KEY), sans données de personne ni montant *//* R3.5.5 EXT-27 : die zuletzt angemeldete Rolle auf CET appareil (lib/maSchlank.js, Vorladen bei ma_schlank) */ /* R34 · B5 : « Uhrzeit geändert » déjà vu, par changement, sur CET appareil (bestaetigung/logic.js uhrzeitMarke) */ // 27.10.2026 W4 : dépôts au bucket à rattraper (lib/dateienSpeicher.js, NACHHOLEN_KEY) ; 28.10.2026 R35 : le Zeitraum choisi par personne et Akte (lib/dokument/zeitraumKette.js, ZEITRAUM_MERK_PRAEFIX)
```
Total n°564 : 22

## n°566 m3/t42d-plan-b-1114 @df6396b9b8
### src/modules/diagnose/errorLog.js (2)
```
.replace(JWT_RE, "{jwt}")        //  B9 ② : le jeton ne sort pas
.replace(REL_PARAM_RE, "$1$2")   //  B9 ① : les chemins relatifs aussi
```
Total n°566 : 2

## n°568 m3/t44-41-p37-1116 @2c2ae55aeb
### src/legacy/App.jsx (1)
```
import { zaehlerFuerMenue, zaehlerUnvollstaendig } from "../lib/entscheidungen.js"; import { wmOhneGriff } from "../modules/einsatzsteuerung/wmGriffSchalter.js";   // P37 (train 44) : la poignee du Wochenplan, derriere sa cle
```
Total n°568 : 1

## n°569 m3/t44-41-p38-1116 @314aa3244b
### src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx (3)
```
[week, waState, waOhne, data, ausser, maeAn]);
const lage = useMemo(() => planSendenLage({ week, waState: maeAn ? waSicht(waState, waOhne) : waState, stammdaten: data && data.stammdaten, ...(maeAn ? { ausser } : {}) }),
import { darfSchreiben } from "../../../lib/roles.js"; import { nichtGesendetHinweisAn } from "../nichtGesendetSchalter.js";
```
Total n°569 : 3

## n°570 m3/t44-41-p38-1116b @8233cf97cc
### src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx (3)
```
[week, waState, waOhne, data, ausser, maeAn]);
const lage = useMemo(() => planSendenLage({ week, waState: maeAn ? waSicht(waState, waOhne) : waState, stammdaten: data && data.stammdaten, ...(maeAn ? { ausser } : {}) }),
import { darfSchreiben } from "../../../lib/roles.js"; import { nichtGesendetHinweisAn } from "../nichtGesendetSchalter.js";
```
Total n°570 : 3

## n°571 m3/t44-41-p39-1116b @3da98dfae1
### src/legacy/App.jsx (1)
```
return(<div className="dispo-plan" data-anker="plan">{/* T44 P38 (verdict M6 muhv) : le signal du haut, DERRIERE la cle — AUS = rien de monte, l ecran d aujourd hui */}{nichtGesendetHinweisAn()&&<PlanNichtGesendetHinweis data={data} week={week} waState={waState} drole={drole} {...(mae?{ausser:planAusser}:{})}/>}{planLeseFehler.length>0&&<div className="hint warn" role="alert" data-anker="plan.lesefehler">⚠ {tt("Konnte nicht gelesen werden")}: {planLeseFehler.map(x=>tt(x)).join(" · ")} — {tt("die Anzeige ist unvollständig.")}</div>}
```
### src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx (3)
```
[week, waState, waOhne, data, ausser, maeAn]);
const lage = useMemo(() => planSendenLage({ week, waState: maeAn ? waSicht(waState, waOhne) : waState, stammdaten: data && data.stammdaten, ...(maeAn ? { ausser } : {}) }),
import { darfSchreiben } from "../../../lib/roles.js"; import { nichtGesendetHinweisAn } from "../nichtGesendetSchalter.js"; import { sendenHinweisAn } from "../sendenHinweisSchalter.js";   /* T44 P39 (verdict M6 cfhu) : la phrase d'aide, ÉTEINTE */
```
Total n°571 : 4

## n°572 m3/t44-41-p47-1116 @337865a5c1
### src/legacy/App.jsx (2)
```
import { blockReihenfolge, bandInDerReihe, bandGefaltet } from "../lib/planung/dispoReihenfolge.js"; import { wochenIndex } from "../modules/schale/wochenziel.js"; import { startadressenMutation, startadressenAnzahl } from "../modules/schale/startadressen.js"; import ZeitumstellungHinweis from "../modules/schale/components/ZeitumstellungHinweis.jsx"; import { themenSatz, INVITE_AN_DISPOSITION, GESENDET_AN_STELLE, GESPEICHERT_OHNE_NETZ } from "../modules/schale/mitteilung-themen.js"; import { START_PLAN_FELD, startPlanMoeglich, startPlanGewaehlt, startWahlAnsicht, startWahlSetzen } from "../modules/schale/startWahl.js"; import { qcmP1SchirmAn } from "../modules/schale/qcmP1Schirm.js";   /* QCM F15 + la clef UNIQUE de la part ecran du QCM P1, ETEINTE (T44 41 P47) — imports poses sur une ligne existante */ // SIM5 X18 puis X16 : les pieces de la coque, posees sur la meme ligne — ce fichier est cite par ligne par le LAUF 4, il ne gagne aucune ligne.
useRechteStand(drole);const[gewaehlteAnsicht,setView]=useState(()=>startAnsicht(drole));const startWahlGetan=useRef(false);useEffect(()=>{if(!qcmP1SchirmAn()||startWahlGetan.current)return;const w=startWahlAnsicht(props.dispoProfiles,props.account&&props.account.email,drole);if(!w)return;startWahlGetan.current=true;setView((alt)=>(alt===startAnsicht(drole)?startAnsicht(drole,w):alt));},[props.dispoProfiles,props.account,drole]);   // K3-FIX-W1M-RECHTE · 30.10.2026 (Audit 20-H1) : la racine rend à chaque pose de la table des droits — menu, accueil et écran suivent un droit changé sans clic   /* QCM F15 : le profil qui a coché « direkt auf den Plan » y entre dès que sa fiche est lue ; sans la coche rien ne change, et un écran déjà quitté à la main n est jamais repris */
```
### src/lib/roles.js (3)
```
const s=DROLE_START[drole];  if(wahl===PLAN_ANSICHT&&allow.includes(PLAN_ANSICHT))return PLAN_ANSICHT;   // QCM F15 : « oui, en option dans son profil (désactivée par défaut) » — sans `wahl` rien ne change, et un écran que le profil ne voit pas n'est jamais rendu
export const LAGE_ANSICHT="lage"; export const PLAN_ANSICHT="plan";   // QCM F15 : l'écran que la Lage remplaça pour tous reste choisissable DANS le profil (modules/schale/startWahl.js), éteint par défaut
export function startAnsicht(drole,wahl){
```
### src/modules/schale/startWahl.js (5)
```
/** Darf dieses Profil den Plan überhaupt sehen? Nur dann hat der Haken Sinn. */
//  JEDEM Profil offen, das den Plan überhaupt sehen darf (DISPO_ALLOW) —
const allow = DISPO_ALLOW[drole];
import { DISPO_ALLOW, PLAN_ANSICHT, istProfil } from "../../lib/roles.js";
return Array.isArray(allow) && allow.includes(PLAN_ANSICHT);
```
Total n°572 : 10

## n°573 m3/t44-41-sm04-1116 @95b32bfbcb
### src/legacy/App.jsx (1)
```
import { zaehlerFuerMenue, zaehlerUnvollstaendig } from "../lib/entscheidungen.js"; import { bandMitVorwarnen } from "../modules/assistent/bandVorwarnen.js";   // SM-04 (train 44) : la bande de l ecran vise porte aussi les Vorwarnungen (josan.vorwarnen, AUS)
```
### src/modules/assistent/bandVorwarnen.js (1)
```
let saetzeVor = [];
```
Total n°573 : 2

## n°577 m3/t44-p90-1116 @f5a02971cc
### src/legacy/App.jsx (2)
```
const best=useBestaetigung(week);const mae=maeClientAn();const planAusser=useMemo(()=>mae?planAusschluss({statusMap:best.statusMap,antraege,freigaben:vw.urlaubFreigaben,monday:week&&week.monday}):null,[mae,best.statusMap,antraege,vw.urlaubFreigaben,week]);const waOhneStandJetzt=useWaOhne();const nichtGesendet=useMemo(()=>!mae||vw.urlaubFreigabenStand==="laedt"?new Map():nichtGesendeteSchichten({week,waState,stammdaten:data&&data.stammdaten,ausser:planAusser}),[mae,week,waState,data,planAusser,vw.urlaubFreigabenStand,waOhneStandJetzt]);   /* P3 P90 mi-2 (14.11) : les marques croisent la LISTE DES ORPHELINES (sicht → ohneStand, planSenden.js:618), qui arrive APRÈS le premier rendu. Sans abonnement ni dépendance, la grille gardait les marques calculées sans elle — une cellule orpheline passait pour envoyée. */   // LAUF 4 · D1 : nicht gesendet, Schicht par Schicht ; D5 (39) : sous mae:client
const mitarbeiterUmbenennen=(mid,alt,neu)=>{const p=umbenennenPlan({mitarbeiter:data&&data.stammdaten&&data.stammdaten.mitarbeiter,weeks:data&&data.weeks,conf,wa:waState,durchfuehrung,antraege,id:mid,alt,neu});if(p.nichts)return p;const imClient=()=>{p.wochen.forEach(x=>updateWeek(x.tag,w=>{wocheUmbenennen(w,alt,neu,mid);}));if(p.zahlen.conf)setConf(p.conf);if(maeClientAn()){if(!p.geteilt)waOhneUmhaengen(alt,neu,mid).then(n=>{if(n===null){console.warn("[stammdaten] state:wa_ohne nicht frisch gelesen — Sendezeiten bleiben beim alten Namen (erneut senden)");return;}if(p.zahlen.wa)setWaState((v)=>karteUmhaengen(v,alt,neu).karte);});}else if(p.zahlen.wa)setWaState(p.wa);   /* P3 P90 m-a (14.11) : sous mae:client on ÉCRIT APRÈS une attente serveur ; p.wa a été calculé AVANT elle, et l écrire effacerait une heure d envoi posée entre-temps (temps réel, second onglet). On rejoue donc le renommage sur la carte du moment, par la fonction même qu emploie umbenennenPlan (umbenennen.js:136). La voie hors mae:client est synchrone : elle garde p.wa. */   /* D5 (39) : sous mae:client */if(p.zahlen.durchfuehrung){setDurchfuehrung(p.durchfuehrung);setDurchfuehrungState(p.durchfuehrung);sSet("state:durchfuehrung",p.durchfuehrung).catch(e=>console.warn("[stammdaten] Zeitbefund-Umbenennung",e));}if(p.zahlen.antraege)setAntraege(p.antraege);if(!p.geteilt)bestaetigungNamenRepository.umhaengen(alt,neu).catch(e=>console.warn("[stammdaten] Bestätigungs-Umbenennung",e));if(!p.geteilt){zeitbefundNamenRepository.umhaengen(alt,neu,{mitarbeiter:data&&data.stammdaten&&data.stammdaten.mitarbeiter,id:mid}).catch(e=>console.warn("[stammdaten] Zeitbefund-Umbenennung (state:zeitbefunde)",e));sonderfallNamenRepository.umhaengen(alt,neu,{mitarbeiter:data&&data.stammdaten&&data.stammdaten.mitarbeiter,id:mid}).catch(e=>console.warn("[stammdaten] Sonderfall-Umbenennung",e));}};p.fertig=umbenennenAmServer(mid,alt,neu).then(r=>{if(r===null){imClient();return true;}try{if(frischLesen.current)frischLesen.current({});}catch{/* le filet des deux minutes reste */}return true;}).catch(e=>{console.warn("[stammdaten] Umbenennung (Server)",e);toast(String((e&&e.message)||e),"err");return false;});return p;};   /* P019-F1b : le serveur d abord — la cascade du plan ne part plus du client quand le serveur la fait (25 refus « Einsatztabelle ») ; `fertig` dit si le succès peut se dire */   /* R3.3 (Befund Produktion, ´ → ’) : en équipe, toute la cascade passe par mitarbeiter_umbenennen (une transaction, droit schreiben.verwaltung) ; imClient = repli démo/hors ligne */const shared={mitarbeiterUmbenennen,onTutorial:tutOeffnen,data,wi,setWi,antraege,setAntraege,hinweise,setHinweise,conf,setConf,waState,setWaState,
```
Total n°577 : 2

## n°614 hotfix/anmeldung-speicher-voll @c61cf83a8c
### src/i18n.auto.js (5)
```
"Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren.": "Bu tarayıcının belleği dolu — bunun nedeni şifren DEĞİL. Lütfen işletmeciye haber ver.",
"Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren.": "La mémoire de ce navigateur est pleine — cela ne vient PAS de ton mot de passe. Merci d'informer l'exploitant.",
"Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren.": "Memoria acestui browser este plină — NU este din cauza parolei tale. Te rugăm să informezi operatorul.",
"Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren.": "Pamięć tej przeglądarki jest pełna — to NIE wina Twojego hasła. Poinformuj operatora.",
"Der Speicher dieses Browsers ist voll — das liegt NICHT an deinem Passwort. Bitte den Betreiber informieren.": "This browser's storage is full — this is NOT because of your password. Please inform the operator.",
```
### src/lib/sitzungsmagazin.js (1)
```
catch (e) { if (!istSpeicherVoll(e)) throw e; }
```
### src/supabase.js (1)
```
export const supabase = createClient(welt.url, welt.key, { auth: { storage: sitzungsSpeicher((() => { try { return typeof window !== "undefined" ? window.localStorage : null; } catch { return null; } })()) } }); // 23.10.2026 : session gardée quand le magasin est plein (lib/sitzungsmagazin.js)
```
Total n°614 : 7

## n°650 fix/cockpit-k11-schichtglocke @1db3e476be
### src/modules/notifications/logic.js (2)
```
const z = (n && n.ziel) || {};
if (FRIST_TYPEN.includes(n.typ) && (z.block == null || z.tag == null))
```
Total n°650 : 2

## n°684 hotfix/safari-update @0b2de44b0f
### src/lib/hartNeuLaden.js (2)
```
.then(() => (cs ? cs.keys().then((ks) => Promise.all(ks.filter((k) => String(k).startsWith(PRAEFIX)).map((k) => cs.delete(k)))) : null))
.then(() => (sw ? sw.getRegistrations().then((rs) => Promise.all(rs.map((r) => (typeof r.update === "function" ? r.update().catch(() => null) : null)))) : null))
```
Total n°684 : 2

## n°696 coord/hotfix-kaskade-ca85 @89f18bce23
### src/components/OfflineLeiste.jsx (3)
```
const beiseiteKopieren = () => { const text = kopierText(beiseite); try { const p = navigator.clipboard && navigator.clipboard.writeText(text); if (p && p.then) p.then(() => setMeldung(tt("Kopiert — in eine Nachricht einfügen, damit nichts verloren geht.")), () => setMeldung(tt("Kopieren nicht möglich"))); else setMeldung(tt("Kopieren nicht möglich")); } catch { setMeldung(tt("Kopieren nicht möglich")); } }; const beiseiteHinweis = beiseite.length > 0 ? (<div className="off-leiste no-print" role="alert" data-testid="beiseite-hinweis" style={{ background: C.amber }}><span className="off-punkt" /><b>{beiseite.length} {beiseite.length === 1 ? tt("Eingabe vom Server abgelehnt") : tt("Eingaben vom Server abgelehnt")}</b><span>{beiseite.map((x) => schluesselText(x.key).text).join(", ")} — {tt("keine Berechtigung. Nicht gespeichert — sie liegt im Papierkorb dieses Geräts.")}</span><button className="off-btn" onClick={beiseiteKopieren}>{tt("Kopieren")}</button><button className="off-btn" disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => { for (const x of beiseite) beiseiteGesehen(x.key); teilZaehlen(); }}>{tt("Verstanden")}</button>{meldung && <span className="off-wartend" role="status">{meldung}</span>}</div>) : null; const planRejeuZeile = planRejeu.length > 0 ? (<span className="off-wartend" role="alert"><b>{planRejeu.length === 1 ? tt("Plan-Woche nicht übernommen") : `${planRejeu.length} ${tt("Plan-Wochen nicht übernommen")}`}</b> {planRejeu.map((x) => `${tt("Woche")} ${x.tag}: ${tt(x.text)}`).join(" · ")}{planRejeu.some((x) => x.erneut) && <button className="off-btn" disabled={busy || nurLesen || !online} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => { planRejeuErneut().catch((e) => console.warn("[planung] rejeu erneut", e)); }}>{tt("Erneut versuchen")}</button>}{planRejeu.some((x) => x.grund !== "netz") && <button className="off-btn" disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => { for (const x of planRejeu) if (x.grund !== "netz") planRejeuVerstanden(x.tag); }}>{tt("Verstanden")}</button>}</span>) : null; const planRejeuHinweis = planRejeuZeile ? (<div className="off-leiste no-print" role="alert" style={{ background: C.amber }}><span className="off-punkt" />{planRejeuZeile}</div>) : null; const geraetHinweis = planGeraet.length > 0 ? (<div className="off-leiste no-print" role="status" style={{ background: C.slate }}><span className="off-punkt" /><b>{tt("Keine Verbindung zum Server")}</b><span className="off-alt">{tt("Du siehst zuletzt geladene Daten.")}</span></div>) : null; const r35Hinweis = (fehltHinweis || sichtHinweis || teilHinweis || beiseiteHinweis) || planRejeuHinweis || geraetHinweis || kaskadeHinweis ? <>{kaskadeHinweis}{beiseiteHinweis}{teilHinweis}{fehltHinweis}{sichtHinweis}{planRejeuHinweis}{geraetHinweis}</> : null;   // K1-OFFLINE G35/G36 : la semaine rejouée refusée se DIT, en allemand ; en ligne, le plan servi par l'appareil aussi  +  Vereinigung (K3-TRAIN-2): sichtHinweis (K4-QUELLE-NOTATION) bleibt in Bedingung und Fragment  +  HOTFIX 06.11.2026 : l'avis « Löschung unterbrochen – prüfen » (kaskadeHinweis)
{kaskaden.map((k) => (
} catch (e) { setMeldung(tt((e && e.message) || "Nichts wurde nachgeholt")); } finally {
```
### src/lib/baustelleCascade.js (22)
```
+ `Planwochen und Speicher blieben unverändert${schon.length ? "; bereits ausgeführt: " + schon.join(", ") : ""}. Die Löschung bleibt offen.`);
//     `speicher` n'a pas déjà écrit. Le reste se refait par la planification,
//     par le geste humain. Sinon : refus nommé.
//     qu'après eux : `dateien`, `dateiindex`, `glocke`) ; seule `tabellen` (le
//     rien de POSITIONNEL ne se rejoue (`chat`, `speicher`, et ce qui ne vaut
//     serveur, avant le lot comme dans le geste) peut l'être, et seulement si
//  LOT : une reprise qui ne le rejoue pas (2 bis) et l'aperçu n'en ont pas.
//  droits (décision de Wilfrid, l.88-94), pas une ligne de code.
await Promise.all(aktionen.filter((a) => a.nach && a.store != null).map((a) => sSet("chat:konv:" + a.nach, a.store)));
const NACH_DEM_LOT = Object.freeze(["chat", "dateien", "dateiindex", "speicher", "glocke"]);
const e = new Error(`${KASKADE_TABELLEN_ABGEBROCHEN} (${clean(tabellenAbbruch && tabellenAbbruch.message) || "unbekannt"}). `
const neuLoeschenRat = (eintrag) => ((eintrag.erledigt || {}).speicher || (eintrag.fehler || {}).speicher ? NICHT_NEU_LOESCHEN : NEU_LOESCHEN);
const nurZweige = offen.filter((z) => !NACH_DEM_LOT.includes(z));
const schon = [chatZuege.length ? `${chatZuege.length} Chat-Verläufe verschoben` : null,
data.forEach((m) => clean(m) && monate.add(clean(m)));
if (!nurZweige.length)
if (!plan || kaskadePlanAbdruck(plan) !== eintrag.planAbdruck) return nein(`${KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT}. ${neuLoeschenRat(eintrag)}`);
if (chatIndexImLot && !lotAn) await zweigFiel("chat", new Error("Chat-Verläufe verschoben, Index nicht geschrieben (Abbruch vor dem Lot)"));
let chatIndexImLot = false; const chatZuege = [];
return nein(`${KASKADE_WIEDERAUFNAHME_POSITIONEN}: Die Baustelle steht noch in ${kaesten} Kasten der Planung. ${NEU_LOESCHEN}`, { kaesten });
return { erlaubt: true, grund: null, nurZweige, gesperrt: offen.filter((z) => NACH_DEM_LOT.includes(z)), kaesten };
zweige: Array.isArray(nurZweige) ? nurZweige : KASKADE_ZWEIGE, planAbdruck: wiederaufnahme ? null : kaskadePlanAbdruck(plan) });
```
Total n°696 : 25

## n°697 coord/hotfix-kaskade-prod @ba372c1ba7
### src/components/OfflineLeiste.jsx (3)
```
const beiseiteKopieren = () => { const text = kopierText(beiseite); try { const p = navigator.clipboard && navigator.clipboard.writeText(text); if (p && p.then) p.then(() => setMeldung(tt("Kopiert — in eine Nachricht einfügen, damit nichts verloren geht.")), () => setMeldung(tt("Kopieren nicht möglich"))); else setMeldung(tt("Kopieren nicht möglich")); } catch { setMeldung(tt("Kopieren nicht möglich")); } }; const beiseiteHinweis = beiseite.length > 0 ? (<div className="off-leiste no-print" role="alert" data-testid="beiseite-hinweis" style={{ background: C.amber }}><span className="off-punkt" /><b>{beiseite.length} {beiseite.length === 1 ? tt("Eingabe vom Server abgelehnt") : tt("Eingaben vom Server abgelehnt")}</b><span>{beiseite.map((x) => schluesselText(x.key).text).join(", ")} — {tt("keine Berechtigung. Nicht gespeichert — sie liegt im Papierkorb dieses Geräts.")}</span><button className="off-btn" onClick={beiseiteKopieren}>{tt("Kopieren")}</button><button className="off-btn" disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => { for (const x of beiseite) beiseiteGesehen(x.key); teilZaehlen(); }}>{tt("Verstanden")}</button>{meldung && <span className="off-wartend" role="status">{meldung}</span>}</div>) : null; const planRejeuZeile = planRejeu.length > 0 ? (<span className="off-wartend" role="alert"><b>{planRejeu.length === 1 ? tt("Plan-Woche nicht übernommen") : `${planRejeu.length} ${tt("Plan-Wochen nicht übernommen")}`}</b> {planRejeu.map((x) => `${tt("Woche")} ${x.tag}: ${tt(x.text)}`).join(" · ")}{planRejeu.some((x) => x.erneut) && <button className="off-btn" disabled={busy || nurLesen || !online} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => { planRejeuErneut().catch((e) => console.warn("[planung] rejeu erneut", e)); }}>{tt("Erneut versuchen")}</button>}{planRejeu.some((x) => x.grund !== "netz") && <button className="off-btn" disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => { for (const x of planRejeu) if (x.grund !== "netz") planRejeuVerstanden(x.tag); }}>{tt("Verstanden")}</button>}</span>) : null; const planRejeuHinweis = planRejeuZeile ? (<div className="off-leiste no-print" role="alert" style={{ background: C.amber }}><span className="off-punkt" />{planRejeuZeile}</div>) : null; const geraetHinweis = planGeraet.length > 0 ? (<div className="off-leiste no-print" role="status" style={{ background: C.slate }}><span className="off-punkt" /><b>{tt("Keine Verbindung zum Server")}</b><span className="off-alt">{tt("Du siehst zuletzt geladene Daten.")}</span></div>) : null; const r35Hinweis = (fehltHinweis || sichtHinweis || teilHinweis || beiseiteHinweis) || planRejeuHinweis || geraetHinweis || kaskadeHinweis ? <>{kaskadeHinweis}{beiseiteHinweis}{teilHinweis}{fehltHinweis}{sichtHinweis}{planRejeuHinweis}{geraetHinweis}</> : null;   // K1-OFFLINE G35/G36 : la semaine rejouée refusée se DIT, en allemand ; en ligne, le plan servi par l'appareil aussi  +  Vereinigung (K3-TRAIN-2): sichtHinweis (K4-QUELLE-NOTATION) bleibt in Bedingung und Fragment  +  HOTFIX 06.11.2026 : l'avis « Löschung unterbrochen – prüfen » (kaskadeHinweis)
{kaskaden.map((k) => (
} catch (e) { setMeldung(tt((e && e.message) || "Nichts wurde nachgeholt")); } finally {
```
### src/lib/baustelleCascade.js (22)
```
+ `Planwochen und Speicher blieben unverändert${schon.length ? "; bereits ausgeführt: " + schon.join(", ") : ""}. Die Löschung bleibt offen.`);
//     `speicher` n'a pas déjà écrit. Le reste se refait par la planification,
//     par le geste humain. Sinon : refus nommé.
//     qu'après eux : `dateien`, `dateiindex`, `glocke`) ; seule `tabellen` (le
//     rien de POSITIONNEL ne se rejoue (`chat`, `speicher`, et ce qui ne vaut
//     serveur, avant le lot comme dans le geste) peut l'être, et seulement si
//  LOT : une reprise qui ne le rejoue pas (2 bis) et l'aperçu n'en ont pas.
//  droits (décision de Wilfrid, l.88-94), pas une ligne de code.
await Promise.all(aktionen.filter((a) => a.nach && a.store != null).map((a) => sSet("chat:konv:" + a.nach, a.store)));
const NACH_DEM_LOT = Object.freeze(["chat", "dateien", "dateiindex", "speicher", "glocke"]);
const e = new Error(`${KASKADE_TABELLEN_ABGEBROCHEN} (${clean(tabellenAbbruch && tabellenAbbruch.message) || "unbekannt"}). `
const neuLoeschenRat = (eintrag) => ((eintrag.erledigt || {}).speicher || (eintrag.fehler || {}).speicher ? NICHT_NEU_LOESCHEN : NEU_LOESCHEN);
const nurZweige = offen.filter((z) => !NACH_DEM_LOT.includes(z));
const schon = [chatZuege.length ? `${chatZuege.length} Chat-Verläufe verschoben` : null,
data.forEach((m) => clean(m) && monate.add(clean(m)));
if (!nurZweige.length)
if (!plan || kaskadePlanAbdruck(plan) !== eintrag.planAbdruck) return nein(`${KASKADE_WIEDERAUFNAHME_PLAN_GEAENDERT}. ${neuLoeschenRat(eintrag)}`);
if (chatIndexImLot && !lotAn) await zweigFiel("chat", new Error("Chat-Verläufe verschoben, Index nicht geschrieben (Abbruch vor dem Lot)"));
let chatIndexImLot = false; const chatZuege = [];
return nein(`${KASKADE_WIEDERAUFNAHME_POSITIONEN}: Die Baustelle steht noch in ${kaesten} Kasten der Planung. ${NEU_LOESCHEN}`, { kaesten });
return { erlaubt: true, grund: null, nurZweige, gesperrt: offen.filter((z) => NACH_DEM_LOT.includes(z)), kaesten };
zweige: Array.isArray(nurZweige) ? nurZweige : KASKADE_ZWEIGE, planAbdruck: wiederaufnahme ? null : kaskadePlanAbdruck(plan) });
```
Total n°697 : 25

## n°699 coord/refonte-fix-b @7fba0fd3e7
### src/styles/refonte/szene.js (1)
```
${MB} .mod-bereich .ln-card-t{white-space:normal;overflow-wrap:anywhere;text-align:left}
```
Total n°699 : 1

## n°713 coord/css-mobile-a929 @06863467e9
### src/styles/mobilFein.js (3)
```
.maapp .mahead .ma-name{white-space:normal;text-overflow:clip;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2}
.mz-zeile-kopf>.mz-name{flex:1 1 100%;min-width:0;overflow-wrap:anywhere}
//  Ordre de Wilfrid (21:14Z) : « le CSS doit être corrigé ». Capture d'un
```
### src/styles/qualitaet.js (2)
```
` + WOCHENPLAN_CSS + STARTSEITE_CSS + LN_ZENTRALE_CSS + LN_MODUL_CSS + MODUL_PREMIUM_CSS + MENUE_ZENTRALEN_CSS + DUNKEL_CSS + MA_WOCHE_CSS + HAUT_DE_GAMME_CSS + MA_PREMIUM_CSS + MITTEILUNGEN_CSS + ZENTRALE_V2_CSS + STARTSEITE_FEIN_CSS + STARTSEITE_REAL_CSS + MA_PLAN_FEIN_CSS + SCROLL_FEIN_CSS + SCROLL_FEIN_VOILE_CSS + DISPO_TEAM_CSS + BAUSTELLEN_CHAT_CSS + MITTEILUNGEN_CHAT_CSS + BREITE_FEIN_CSS + REFONTE_CSS + MOBIL_FEIN_CSS;   // 03.11. : MA-Woche (Kalender + nächste Aktion)
import { REFONTE_CSS } from "./refonte/index.js"; import { MOBIL_FEIN_CSS } from "./mobilFein.js";   /* 06.11 lot css-mobile : le téléphone, en dernier */ import { MA_START_CSS } from "./ma-start.js"; import { MATERIAL_UX_CSS } from "./material-ux.js"; export const QUALITAET_CSS = MA_START_CSS + MATERIAL_UX_CSS + `
```
Total n°713 : 5

## n°716 coord/ln-ml1 @ae0b02b8f9
### src/modules/ln/logic.js (1)
```
//  NE PAS ALIGNER l'une sur l'autre sans décision de Wilfrid : aligner
```
Total n°716 : 1

## n°735 a/l-revue-b-1111 @4751b27e6e
### src/lib/dokument/ablage.js (7)
```
// balayage ne lit que l'appel littéral du code ; le citer ici le leurre. Les quinze
const gewaehlt = String(gewaehltName || "").trim();
const strengHier = await strengAktiv({ schalter });
const treffer = (kandidaten || []).find((k) => k.name === gewaehlt)
if (strengHier ? istUnterwegs(dok) : istVerteilt(dok)) {
von: erstes ? erstes.von : akteurPerson(von),
|| (kandidaten || []).find((k) => gleicherName(k.name, gewaehlt))
```
### src/lib/dokument/kontrolleErfassenTuer.js (3)
```
//  A.chef-lib, 11.11.2026 — ce refus RETIRE un geste que des écrans
//  `schon_unterwegs_streng`, ÉTEINT par défaut (cf. schonUnterwegsStreng.js).
if (await strengAktiv({ schalter }) && istUnterwegs(alt)) {
```
### src/lib/dokument/register.js (2)
```
const rohRolle = txt(d.rolle);
const rolle = rohRolle ? rohRolle.toLowerCase() : "original";
```
### src/lib/dokument/suche.js (3)
```
/** L'A-Nummer : son texte, tel quel, entre les deux frontières. */
const kennzeichenGrenze = (wert) => {
const mitGrenzen = (kern) => new RegExp(`(^|[^A-Z0-9-])${kern}(?![A-Z0-9-])`);
```
### src/lib/dokument/vertrauen.js (1)
```
? anfragen.filter((a) => {
```
### src/lib/feldPassung.js (7)
```
//  n°51 — et une fois de plus quand les polices du poste sont posées : la
//  première mesure s'est faite avec la police de remplacement.
// <html> n'a pas de `dataset` — le `catch` l'avale, et la génération se tait
// FUSION DU TRAIN 32c : le train avait retiré le même `|| {}` par l'autre
// main (`const d = w.dataset;`), ce qui laisse `d.fsProzent` JETER quand un
// porte et nomme le cas au lieu de le rattraper. Rien ne remet `dataset` ici.
// sans le dire. Les deux corrigent le même défaut ; celle-ci garde UNE seule
```
### src/lib/feldVorschlaege.js (2)
```
*  NE LE CONTINUE ? Alors la frappe est finie : c'est le choix dans la liste,
*  et la porte peut juger.
```
### src/lib/herkunft.js (3)
```
// ni une heure (l'horaire d'une Schicht). Les deux sens étrangers.
// n°55 — `von` n'est un NOM que s'il n'est ni une date (début de période)
const siehtNachUhrzeitAus = (v) => /^\d{1,2}:\d{2}(:\d{2})?$/.test(String(v).trim());
```
### src/lib/kontenFehler.js (11)
```
//  @266ea098ea) sur la table UNIQUE, `src/lib/fehlerKlartext.js` :
//  App.jsx:3606 dit maintenant `setErr(tt(fehlerKlartext(error)))`.
//  AuthWeakPasswordError) n'y est reconnu par rien — il arrive à l'écran en
//  Ce module a porté un moment `passwortFehlerText`, une SECONDE table des
//  Deux copies d'une règle finissent par différer — celle-ci s'en va.
//  Reste dit (FAUTE routée à A.chef-uniques) : la table unique juge sur le
//  TEXTE, pas sur `error.code`, et le mot d'Auth « Password should contain at
//  anglais. C'est le seul des cinq refus mesurés qui passe encore.
//  l-revue-b (11.11.2026) · P100-11 — LA COPIE EST PARTIE.
//  least one character of each: … » (code `weak_password`,
//  refus d'Auth. A.chef-uniques a posé la part App.jsx (a/u-app1-e-1111
```
Total n°735 : 39

## n°736 a/rev-dateien-1111 @c0e04acd4e
### src/modules/dateien/components/BaustellenPostfach.jsx (5)
```
// (le LN déposé se lit déjà depuis state:ln — `postfachLn`) ; sans le
// droit `plan`, l'écriture refusée criait « Keine Berechtigung » après
// un dépôt réussi.
lnPlanMarkeSetzen(updateWeek, z);   // P016-F5 : la marque du plan seulement pour qui peut écrire le plan
postfachMaterial, postfachEreignisse, postfachTeam, postfachNks, gleicherTagZiele, GLEICHER_TAG_HINWEIS, fotoKorbVon, fotoKorbMischen, ablageZiele, ZEITRAUM_FEHLT, dateiLaden, lnPlanMarkeSetzen, planSchreiben, hinzufuegenSatz, fotoBeiSichtLaden, fotoOeffnen,   // EXT-26 · Inhaber-Entscheid (a)
```
### src/modules/dateien/logic.js (1)
```
import { materialPlanStatus, keinMaterialAusgang } from "../material/logic.js"; import { nkSichtbarFuer, nkFuerBaustellen } from "../../lib/audit/nichtkonformitaeten.js"; import { schreibWacheFehler } from "../verwaltung/components/schreibWache.js";   // EXT-04 · PF2 · P016-F5
```
Total n°736 : 6

## n°737 a/rev-fahrgemeinschaft-1111 @432e0667d0
### src/modules/fahrgemeinschaft/repository.js (3)
```
if (patch && ["fahrzeugId", "fahrerId", "datum", "abfahrtZeit"].some((k) => k in patch && patch[k] !== f[k])) { const belegt = belegungsFehler(alt, neu, { ausserId: id, fahrzeuge: patch.fahrzeuge }); if (belegt) throw new Error(belegt); } if (patch && ("baustelle" in patch || "datum" in patch)) {   // PR-dispo-c-01/02 : « Fahrt bearbeiten » aussi (une voiture, un conducteur)
import { fahrtFehler, freiePlaetze, fahrzeugEinsatzFehler, fuehrerscheinPruefen, maFahrtAm, sitzplaetze, ueberbelegt, plaetzeVorgabe, belegungsFehler } from "./logic.js";
throw new Error(MEHRFAHRZEUG_PFLICHT); { const belegt = belegungsFehler(alt, daten, { fahrzeuge: daten.fahrzeuge }); if (belegt) throw new Error(belegt); }   // PR-dispo-c-01/02 : une voiture, un conducteur, une Fahrt à la fois — sur la liste FRAÎCHE
```
Total n°737 : 3

## n°744 m2/hotfix-team-css-1111 @598069c11f
### src/modules/dispoteam/komm/kommRahmen.css (5)
```
(8 px) entre lui et le titre — le même 8 px que Wilfrid a montré du doigt pour « + Vollbild ». Elle passe à --sp-3 (12 px),
/* ---- HOTFIX-TEAM-CSS-6 (11.11.2026 · tour des 7 onglets au téléphone, ordre de Wilfrid « hotfix css Team dispo (computer et tel) ») ----
/* HOTFIX-TEAM-CSS-10 · le point 4 de Wilfrid AU TÉLÉPHONE (« + Vollbild collé au titre ») : le §55 de M1.t-dispoteam le règle
/* HOTFIX-TEAM-CSS-11 · le point 4 de Wilfrid EN PLEIN ÉCRAN AU BUREAU : la zone réservée au geste ne laissait que --sp-2
souris l'allure du redessin est intacte, et 44 au doigt est plus près de la messagerie dont Wilfrid a demandé l'allure. */
```
Total n°744 : 5

## n°771 a/u-app3-h-1111 @b58306c489
### src/legacy/App.jsx (5)
```
const fgQ=useQuery({queryKey:["fahrgemeinschaft","bestaetigt"],queryFn:()=>fahrgemeinschaftenRepository.liste()});const fgMeldQ=useQuery({queryKey:["fahrgemeinschaft","meine-probleme",name],queryFn:()=>fgProblemRepository.liste(),enabled:!!clean(name)});const meineFg=meineFgMeldungen(fgMeldQ.data||[],{maName:name}); /* BA-05 AB-11 : mes signalements, relus */
const fp=useFuhrpark();const meineMeld=meineMeldungen(fp,{maId:me?.id||null,maName:me?.name||""}); /* BA-05 AB2-0 : mes pannes et demandes, même source que la fiche */
import { fahrgemeinschaftenRepository, fgProblemRepository, fgVorschlagRepository, FG_PROBLEM_EMPFAENGER } from "../modules/fahrgemeinschaft/repository.js"; import { maFgStatusAm, fgPlanGeaendert, planEintraegeAm, kraftstoffKonflikte, rolleAufTagen } from "../modules/fahrgemeinschaft/logic.js"; import { fahrtNachPlanaenderungListe } from "../modules/fahrgemeinschaft/menue.js"; import { meineFgMeldungen } from "../modules/fahrgemeinschaft/meineMeldungen.js";
rolle:session.drole||"dispo",drole:session.drole||"",droles:droleList,email:account?.email||"",maId:account?.mitarbeiter_id||""});   /* S2 client (M2 t1lt) : le compte de bureau porte sa fiche — même source que la session MA (account.mitarbeiter_id) */
{!fp.laedt&&!fp.fehler&&(meineMeld.pannen.length||meineMeld.anfragen.length)?<div data-anker="fuhrpark-meine-meldungen-ma" style={{marginTop:10}}><div className="lbl">{tt("<NOM>")}</div>{meineMeld.pannen.map(x=><div key={"p"+x.id} className="hint" data-id={x.id}>⚠ {tt("Panne")}{x.kennzeichen?" · "+x.kennzeichen:""}{x.beschreibung?" · "+x.beschreibung:""} — <b>{tt(x.status)}</b></div>)}{meineMeld.anfragen.map(x=><div key={"a"+x.id} className="hint" data-id={x.id}>🙋 {tt("Fahrzeug-Anfrage")}{x.kennzeichen?" · "+x.kennzeichen:""}{x.grund?" · "+x.grund:""} — <b>{tt(x.status)}</b>{x.antwort?<> · {x.antwort}</>:null}</div>)}</div>:null}</Sec>}
```
### src/lib/echtzeitKarte.js (1)
```
"chat:bilanz": [["akten"],["antraege"],["bestaetigung"],["chat"],["chat-abt-buero"],["chat-abt-ma"],["chat-unread"],["dokumente"],["erloeszuordnung"],["eventlog"],["fahrgemeinschaft"],["fuhrpark"],["koordination"],["kraftstoff"],["ln"],["lohn"],["material"],["nachweis"],["nichtkonformitaeten"],["notation"],["notifications"],["postfach"],["unbestaetigt"],["verwaltung"]],
```
### src/modules/fahrgemeinschaft/components/FgProbleme.jsx (1)
```
const [alleGeklaert, setAlleGeklaert] = useState(false);   // BA-05 · VT2609 AB2-6 : au-delà des 8 derniers, un cas clarifié reste réouvrable
```
### src/modules/fahrgemeinschaft/repository.js (2)
```
import { fahrtFehler, freiePlaetze, fahrzeugEinsatzFehler, fuehrerscheinPruefen, maFahrtAm, sitzplaetze, ueberbelegt, plaetzeVorgabe, belegungsFehler, fgAlsFahrten } from "./logic.js";
} export const FG_REGISTER_RECHT_SCHALTER = "fahrgemeinschaft_register_recht"; function registerRechtPruefen(rolle, schreibRechte) { let an = false; try { an = schalterAn(FG_REGISTER_RECHT_SCHALTER); } catch { an = false; } const ak = verlaufAkteur() || {}; const rf = an ? fahrgemeinschaftRechtFehler(clean(rolle) || ak.drole || null, schreibRechte ?? schreibRechteAktuell()) : null; if (rf) throw new Error(rf); } function berlinMinute(x) { const t = berlinTeile(x); if (!t) return String(x || "").slice(0, 16).replace("T", " "); const z = (n) => String(n).padStart(2, "0"); return `${t.jahr}-${z(t.monat)}-${z(t.tag)} ${z(t.stunde)}:${z(t.minute)}`; }   // BA-05 · AB2-3 (VT2609) : le registre §23b (bestaetigen/ablehnen/statusSetzen) garde le droit, DERRIÈRE l'interrupteur AUS ; fiche docs/schalter/fahrgemeinschaft-register-recht.md
```
### src/modules/material/components/MaterialMaBereich.jsx (1)
```
// BA-05 · DÉCISION M1 (12.11.2026, option B) : le motif se dit AVANT l'envoi, par issue, même hors ligne — la dette ci-dessous est tranchée.
```
### src/modules/material/components/MaterialVerfolgung.jsx (2)
```
// BA-05 · VT2609 material-13 : le mois clos se dit AVANT la boîte — même verrou et même phrase que la porte.
if (monat) { let zu = false; try { zu = !!(await abschlussRepository.istGeschlossen(monat)); } catch { zu = false; }
```
### src/modules/material/repository.js (6)
```
// BA-05 · VT2609 material-1 (+ A9) : le droit Material, derrière l'interrupteur
// DÉCISION M1 « Teilannahme fehlt » : un reliquat déclaré manquant le reste à la correction.
// Le reliquat « fehlt » déjà tranché par le Lager (`defektErledigen`) ne se retire plus.
// `material_inventarfeld_recht` (AUS = comme avant) — docs/schalter/material-inventarfeld-recht.md
const fehltRest = annahme === "teilweise" && zurueck > 0 && !strittig && teilannahmeFehltAn()
import { schalterAn } from "../../data/backendFlag.js";   // BA-05 : interrupteur material_inventarfeld_recht
```
Total n°771 : 18

## n°773 m1/ba-01-ma-propre-1112 @d6037fbe43
### src/modules/maB3/MaterialMa.jsx (1)
```
onArt={(id) => { setBlatt(null); setAlt({ id: artOeffnenId(id, artikelVon(id)) }); }} onScan={() => { setBlatt(null); setScan(true); }} />}
```
### src/modules/maDesign2/plan/Plan.jsx (2)
```
<button className="mx-btn pri" disabled={!!gesperrt} title={gesperrt} onClick={wocheOk}>✓✓ {tt(WOCHENPLAN_KNOPF)}</button>{/* Wortlaut 558 ③ (ba-01) : le geste de la semaine dit toujours « Wochenplan bestätigen » ; après un update il ne confirme que l'update (best.wocheBestaetigen) */}
useEffect(() => { const el = psaRef.current && psaRef.current.closest ? psaRef.current.closest("details") : null; if (!psaZiel || !el) return; el.open = true; if (typeof el.scrollIntoView === "function") el.scrollIntoView({ block: "start" }); }, [psaZiel]);
```
### src/modules/maTeamB1/TeamMaB1.jsx (1)
```
useEffect(() => { const u = startUnterRef.current; if (!u) return; startUnterRef.current = null; standardOffen.current = true; setUnter(u); setAnsicht("unter"); }, []);   // pas le chantier d'office non plus
```
Total n°773 : 4

## n°774 m1/ba-02-dispo-1111 @f5d21f9261
### src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx (8)
```
<DispoFalte k="plan-senden" telefon={telefon} titel={tt("Plan senden")} zahl={n || null} offen={n > 0}>
[week, waState, data]);
const lage = useMemo(() => planSendenLage({ week, waState, stammdaten: data && data.stammdaten }),
const { darf, lage } = useSendeLage({ data, week, waState, drole });
export function PlanNichtGesendetHinweis({ data, week, waState, drole }) {
function useSendeLage({ data, week, waState, drole }) {
if (!darf || !week || !n) return null;
return { darf, lage };
```
### src/modules/einsatzsteuerung/components/PlanungsPanel.jsx (1)
```
const zahlZuTun = liste.gemessen ? liste.punkte.length + sollLuecken.length : null;
```
### src/modules/koordination/components/Entscheidungsfeld.jsx (2)
```
import { quellenSchweigenText } from "../quelleLabel.js";   /* BA07-F6 */
{quellenSchweigenText(unvollstaendig)}{/* BA07-F6 : la source par le libellé de son menu, plus la clé brute */}
```
### src/modules/koordination/components/GfCockpit.jsx (4)
```
A.u-app1). Un hôte qui jette le second argument ouvre la
désormais SA personne (`stammZielFuer`, ../stammZiel.js) ;
import { stammZielFuer } from "../stammZiel.js";   // VT2609 #26 (M1.ba-02) : la ligne vise la personne
l'hôte la pose dans la recherche des Stammdaten (FAUTE à
```
### src/modules/koordination/stammZiel.js (1)
```
//  Règle (2) de Wilfrid (04.09.2026, audit C-17) : « ligne par Mitarbeiter :
```
Total n°774 : 16

## n°777 m1/ba-04-t01-ohne-netz-1112 @db2c8225ea
### src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx (9)
```
const an = await anhangOderOhneNetz(id, pf);   // hors ligne, le binaire attend dans la file des fichiers (IndexedDB), jamais dans celle-ci
const r = await arbeitsunfallRepository.meldenOderWarten({ ...f, id: idRef.current, fotoDatei });
if (an.gespeichert) fotoDatei = id; else ohneFoto = true;
import { unfallFehler, jetztLokal, GESENDET_TEXT, AU_HINWEIS, WARTET_UNFALL_TEXT, FOTO_SPAETER_TEXT, WARTET_LISTE_TEXT, wannText } from "../logic.js";
let fotoDatei = null; let ohneFoto = false;
setFertig({ ...r, ohneFoto });
toast && toast(tt(r && r.wartet ? WARTET_UNFALL_TEXT : GESENDET_TEXT), r && r.wartet ? "warn" : undefined);
{fertig.ohneFoto && <p className="mx-sd-warn sm">{tt(FOTO_SPAETER_TEXT)}</p>}
{warten.map((w) => <small key={w.id} data-wartet={w.id}>⏳ {wannText(w.am)} · {w.baustelle}{w.fehler ? " — " + tt(w.fehler) : ""} <button type="button" className="mx-chip" data-verwerfen={w.id} onClick={async () => { const r = await frage({ titel: tt("Meldung verwerfen?"), text: tt("Die Unfallmeldung wurde noch NICHT gesendet. Verworfen ist sie weg."), gefahr: true, okLabel: tt("Verwerfen") }); if (!r || r.ok === false) return; await arbeitsunfallRepository.verwerfen(w.id); wartenLesen(); }}>{tt("Verwerfen")}</button></small>)}</div>}
```
Total n°777 : 9

## n°783 m3/ln-ordre-w1-1112 @bc4ce9fa4e
### src/modules/ln/components/LnManagementView.jsx (3)
```
<button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")}</button>
<div className="ln-mgmt rf-ln" data-anker="ln"> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <LnKopf wocheTag={week && week.tag} bilanz={bilanz} boxBilanz={boxBilanz} zuPruefen={arZp.hier} onSchritt={setSeg} onAnmahnen={() => mgmt.anmahnen()} laedt={!!mgmt.zaehlerLaedt} mitRe={kopfAn} />
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBereiche.js";   /* REV-LN 1111 · P032-1, P032-3 */ import { AusgabeRueckgabe, MaAnfragen } from "../../gemeinsam/AusgabeRueckgabe.jsx"; import { useOrdnung } from "../../gemeinsam/useOrdnung.js"; import { lnArWorte, LN_AR_STAND, rueckgabeZuPruefen } from "../ausgabeRueckgabe.js"; import LnZentrale from "./LnZentrale.jsx"; import LnBereiche from "./LnBereiche.jsx"; import LnKopf from "./LnKopf.jsx"; import { entscheidungMitLauf } from "../entscheidungLauf.js"; import { bereichVon, bereichZahlen, LN_REITER_LABEL } from "../lnBereiche.js"; import { lnOrdreReiterAn, LN_ORDRE_GRUPPEN, LN_ORDRE_START, gruppeVon, ersterOrdreReiter, ordreZahlen, lnOrdreKopfAn } from "../lnOrdre.js";   /* LN-ORDRE W2 (12.11) : quatre groupes sous AN de ln:ordre_reiter */   // K1-AUSGABE-RUECKGABE (31.10.2026) : Ausgabe ↔ Rückgabe je Baustelle und KW
```
### src/modules/ln/lnOrdre.js (1)
```
import { schalterAn } from "../../data/backendFlag.js";
```
Total n°783 : 4

## n°784 m3/ln-ordre-w1-2-1112 @c6bf3ec98b
### src/modules/ln/components/LnManagementView.jsx (3)
```
<button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")}</button>
<div className="ln-mgmt rf-ln" data-anker="ln"> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <LnKopf wocheTag={week && week.tag} bilanz={bilanz} boxBilanz={boxBilanz} zuPruefen={arZp.hier} onSchritt={setSeg} onAnmahnen={() => mgmt.anmahnen()} laedt={!!mgmt.zaehlerLaedt} mitRe={kopfAn} />
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBereiche.js";   /* REV-LN 1111 · P032-1, P032-3 */ import { AusgabeRueckgabe, MaAnfragen } from "../../gemeinsam/AusgabeRueckgabe.jsx"; import { useOrdnung } from "../../gemeinsam/useOrdnung.js"; import { lnArWorte, LN_AR_STAND, rueckgabeZuPruefen } from "../ausgabeRueckgabe.js"; import LnZentrale from "./LnZentrale.jsx"; import LnBereiche from "./LnBereiche.jsx"; import LnKopf from "./LnKopf.jsx"; import { entscheidungMitLauf } from "../entscheidungLauf.js"; import { bereichVon, bereichZahlen, LN_REITER_LABEL } from "../lnBereiche.js"; import { lnOrdreReiterAn, LN_ORDRE_GRUPPEN, LN_ORDRE_START, gruppeVon, ersterOrdreReiter, ordreZahlen, lnOrdreKopfAn } from "../lnOrdre.js";   /* LN-ORDRE W2 (12.11) : quatre groupes sous AN de ln:ordre_reiter */   // K1-AUSGABE-RUECKGABE (31.10.2026) : Ausgabe ↔ Rückgabe je Baustelle und KW
```
### src/modules/ln/lnOrdre.js (1)
```
import { schalterAn } from "../../data/backendFlag.js";
```
Total n°784 : 4

## n°785 m3/ln-ordre-w3-1112 @3faa6d5c39
### src/modules/ln/components/LnManagementView.jsx (3)
```
<button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")}</button>
<div className="ln-mgmt rf-ln" data-anker="ln"> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <LnKopf wocheTag={week && week.tag} bilanz={bilanz} boxBilanz={boxBilanz} zuPruefen={arZp.hier} onSchritt={setSeg} onAnmahnen={() => mgmt.anmahnen()} laedt={!!mgmt.zaehlerLaedt} mitRe={kopfAn} />
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBereiche.js";   /* REV-LN 1111 · P032-1, P032-3 */ import { AusgabeRueckgabe, MaAnfragen } from "../../gemeinsam/AusgabeRueckgabe.jsx"; import { useOrdnung } from "../../gemeinsam/useOrdnung.js"; import { lnArWorte, LN_AR_STAND, rueckgabeZuPruefen } from "../ausgabeRueckgabe.js"; import LnZentrale from "./LnZentrale.jsx"; import LnBereiche from "./LnBereiche.jsx"; import LnKopf from "./LnKopf.jsx"; import { entscheidungMitLauf } from "../entscheidungLauf.js"; import { bereichVon, bereichZahlen, LN_REITER_LABEL } from "../lnBereiche.js"; import { lnOrdreReiterAn, LN_ORDRE_GRUPPEN, LN_ORDRE_START, gruppeVon, ersterOrdreReiter, ordreZahlen, lnOrdreKopfAn } from "../lnOrdre.js";   /* LN-ORDRE W2 (12.11) : quatre groupes sous AN de ln:ordre_reiter */   // K1-AUSGABE-RUECKGABE (31.10.2026) : Ausgabe ↔ Rückgabe je Baustelle und KW
```
### src/modules/ln/components/LnPostfach.jsx (1)
```
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LnPruefDialog from "./LnPruefDialog.jsx"; import { lnOrdreZutunAn } from "../lnOrdre.js";   /* LN-ORDRE W3 (12.11) : « Prüfen » depuis la lecture Eingang */ import { lnKorrekturGrundListe, grundListeSetzen, grundListeTor } from "../korrekturGrund.js"; import { unterschriftAnfordern, anforderungMeldung } from "../unterschriftAnfordern.js"; import { zurUnterschriftMelden } from "../zurUnterschrift.js"; import LnEingangTafel from "./LnEingangTafel.jsx";   // K3-LN-MITTEL (Audit 13-M1, 13-M2, 13-K1) · K3-LN-NAVI (#43 6534206218) : la vue de l'EINGANG
```
### src/modules/ln/lnOrdre.js (1)
```
import { schalterAn } from "../../data/backendFlag.js";
```
Total n°785 : 5

## n°786 m3/ln-ordre-w3-2-1112 @aadf1f73f9
### src/modules/ln/components/LnManagementView.jsx (3)
```
<button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")}</button>
<div className="ln-mgmt rf-ln" data-anker="ln"> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <LnKopf wocheTag={week && week.tag} bilanz={bilanz} boxBilanz={boxBilanz} zuPruefen={arZp.hier} onSchritt={setSeg} onAnmahnen={() => mgmt.anmahnen()} laedt={!!mgmt.zaehlerLaedt} mitRe={kopfAn} />
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBereiche.js";   /* REV-LN 1111 · P032-1, P032-3 */ import { AusgabeRueckgabe, MaAnfragen } from "../../gemeinsam/AusgabeRueckgabe.jsx"; import { useOrdnung } from "../../gemeinsam/useOrdnung.js"; import { lnArWorte, LN_AR_STAND, rueckgabeZuPruefen } from "../ausgabeRueckgabe.js"; import LnZentrale from "./LnZentrale.jsx"; import LnBereiche from "./LnBereiche.jsx"; import LnKopf from "./LnKopf.jsx"; import { entscheidungMitLauf } from "../entscheidungLauf.js"; import { bereichVon, bereichZahlen, LN_REITER_LABEL } from "../lnBereiche.js"; import { lnOrdreReiterAn, LN_ORDRE_GRUPPEN, LN_ORDRE_START, gruppeVon, ersterOrdreReiter, ordreZahlen, lnOrdreKopfAn } from "../lnOrdre.js";   /* LN-ORDRE W2 (12.11) : quatre groupes sous AN de ln:ordre_reiter */   // K1-AUSGABE-RUECKGABE (31.10.2026) : Ausgabe ↔ Rückgabe je Baustelle und KW
```
### src/modules/ln/components/LnPostfach.jsx (1)
```
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LnPruefDialog from "./LnPruefDialog.jsx"; import { lnOrdreZutunAn } from "../lnOrdre.js";   /* LN-ORDRE W3 (12.11) : « Prüfen » depuis la lecture Eingang */ import { lnKorrekturGrundListe, grundListeSetzen, grundListeTor } from "../korrekturGrund.js"; import { unterschriftAnfordern, anforderungMeldung } from "../unterschriftAnfordern.js"; import { zurUnterschriftMelden } from "../zurUnterschrift.js"; import LnEingangTafel from "./LnEingangTafel.jsx";   // K3-LN-MITTEL (Audit 13-M1, 13-M2, 13-K1) · K3-LN-NAVI (#43 6534206218) : la vue de l'EINGANG
```
### src/modules/ln/lnOrdre.js (1)
```
import { schalterAn } from "../../data/backendFlag.js";
```
Total n°786 : 5

## n°787 m3/ln-ordre-w6-1112 @2092874656
### src/modules/ln/components/LnManagementView.jsx (3)
```
<button className={seg === "kanal" ? "on" : ""} data-gruppe="vorbereitung" data-ordre="mehr" onClick={() => setSeg("kanal")}>{tt("Sakra-Kanal")}</button>
<div className="ln-mgmt rf-ln" data-anker="ln"> {/* 03.11.2026 · der Kopf (LnKopf.jsx) ; die Reihenfolge der Blöcke setzt styles.js (.ln-mgmt > order) */} <LnKopf wocheTag={week && week.tag} bilanz={bilanz} boxBilanz={boxBilanz} zuPruefen={arZp.hier} onSchritt={setSeg} onAnmahnen={() => mgmt.anmahnen()} laedt={!!mgmt.zaehlerLaedt} mitRe={kopfAn} />
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js"; import { panelZeigen } from "../panelZeigen.js"; import { lnZielReiter } from "../lnBereiche.js";   /* REV-LN 1111 · P032-1, P032-3 */ import { AusgabeRueckgabe, MaAnfragen } from "../../gemeinsam/AusgabeRueckgabe.jsx"; import { useOrdnung } from "../../gemeinsam/useOrdnung.js"; import { lnArWorte, LN_AR_STAND, rueckgabeZuPruefen } from "../ausgabeRueckgabe.js"; import LnZentrale from "./LnZentrale.jsx"; import LnBereiche from "./LnBereiche.jsx"; import LnKopf from "./LnKopf.jsx"; import { entscheidungMitLauf } from "../entscheidungLauf.js"; import { bereichVon, bereichZahlen, LN_REITER_LABEL } from "../lnBereiche.js"; import { lnOrdreReiterAn, LN_ORDRE_GRUPPEN, LN_ORDRE_START, gruppeVon, ersterOrdreReiter, ordreZahlen, lnOrdreKopfAn } from "../lnOrdre.js";   /* LN-ORDRE W2 (12.11) : quatre groupes sous AN de ln:ordre_reiter */   // K1-AUSGABE-RUECKGABE (31.10.2026) : Ausgabe ↔ Rückgabe je Baustelle und KW
```
### src/modules/ln/components/LnPostfach.jsx (1)
```
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import LnPruefDialog from "./LnPruefDialog.jsx"; import { lnOrdreZutunAn } from "../lnOrdre.js";   /* LN-ORDRE W3 (12.11) : « Prüfen » depuis la lecture Eingang */ import { lnKorrekturGrundListe, grundListeSetzen, grundListeTor } from "../korrekturGrund.js"; import { unterschriftAnfordern, anforderungMeldung } from "../unterschriftAnfordern.js"; import { zurUnterschriftMelden } from "../zurUnterschrift.js"; import LnEingangTafel from "./LnEingangTafel.jsx";   // K3-LN-MITTEL (Audit 13-M1, 13-M2, 13-K1) · K3-LN-NAVI (#43 6534206218) : la vue de l'EINGANG
```
### src/modules/ln/lnOrdre.js (2)
```
import { schalterAn } from "../../data/backendFlag.js";
try { return schalterAn(LN_ORDRE_ENTSCHEID_SCHALTER) === true; } catch { return false; }
```
Total n°787 : 6

## n°802 m1/a3-lib-fix-1113 @f32dc0cf2f
### src/legacy/App.jsx (3)
```
// 13.11 · A3-lib-07 : réglé = la porte du LN (kundeEntscheidung), comme l'écran Kunden.
const e=kundeEntscheidung(sd,n);
return !e.geregelt;}).length;})();
```
### src/lib/eigene-unterweisungen.js (1)
```
const nurEigene = nurEigeneAn(), q = supabase   // A3-lib-03 : interrupteur `unterweisung:nur_eigene` (docs/schalter/unterweisung-nur-eigene.md) — AUS = la requête d'avant, au bit près
```
### src/modules/ln/logic.js (1)
```
import { istStorniert } from "../../lib/istStorniert.js";   // 13.11 · A3-lib-09 : « storniert » se lit plié, comme la paie
```
Total n°802 : 5

## n°807 m2/verw-c-38-1113 @5963b21cbd
### src/modules/kraftstoff/schaetzQuellen.js (12)
```
/** Les tags de l'index dont la semaine finit entre heute−21 j et heute+7 j (un tag illisible est gardé). */
const TAG = 86400000;
const e = tagEnde(t);
const h = Date.parse(`${heuteIsoTag}T12:00:00Z`);
const vu = new Set(), aus = [];
export function nahe(idx, heuteIsoTag) {
for (const t of idx || []) {
if (!e || (e.getTime() >= h - 21 * TAG && e.getTime() <= h + 7 * TAG)) aus.push(t);
if (vu.has(t)) continue;
import { tagEnde } from "../../lib/ladeplan.js";
return aus;
vu.add(t);
```
Total n°807 : 12

## n°820 m4/t40-socle-1114 @d3882d13ba
### src/data/backendFlag.js (1)
```
} import { datesSchalterLeserSetzen } from "../lib/dates.js"; datesSchalterLeserSetzen(schalterAn); import { lohnEntscheideQuelle } from "../lib/lohnEntscheide1111.js"; lohnEntscheideQuelle(schalterAn);   import { netzTotSchalterSetzen } from "./netzTot.js"; netzTotSchalterSetzen((k) => schalterAnGemerkt(k));   // 11.11.2026 · ENTSCHEIDE DES INHABERS (m2/lohn-entscheide-1111) : die Schalter `lohn:entscheide_1111_*` (src/lib/lohnEntscheide1111.js, rein) lesen `read_from` über `schalterAn` — nur "an" schaltet EIN ; Fiche docs/schalter/lohn-entscheide-1111.md // G4 (PR-off-l-03 suite) : le signal « reseau mort » (src/data/netzTot.js) lit start_wache_netz_tot par la MEMOIRE DE L'APPAREIL — hors ligne la carte des interrupteurs ne se lit pas, et c'est la qu'il sert ; fiche docs/schalter/start_wache_netz_tot.md
```
### src/lib/storage.js (1)
```
import { eigenSchluessel as eigenSchluesselLokal } from "./kvEigen.js"; import { frischLesen, frischeAn, frischSitzungWechsel } from "./frische.js"; import { netzTotJetzt } from "../data/netzTot.js";   // LOT FRAÎCHEUR 11.11
```
### src/supabase.js (1)
```
export const supabase = createClient(welt.url, welt.key, { global: { fetch: frischeFetch(ohneSitzungFetch(() => demoWeltFetch(globalThis.fetch))) } }); try { if (supabase.rest && typeof supabase.rest.fetch === "function") supabase.rest.fetch = ohneReprisesHorsLigne(supabase.rest.fetch); } catch { /* client sans `rest` (double de banc) : comme avant */ }   /* 046-7 (11.11.2026) : hors ligne (navigator.onLine === false), UN essai part, et son échec n'est pas retenté par postgrest-js (3 reprises 1 s · 2 s · 4 s par GET : « Speichern » grisé 14 s) — l'erreur reste celle du réseau, seul `code` arrête les reprises ; en ligne, rien ne change */ function ohneReprisesHorsLigne(f) { return (u, o) => { const p = f(u, o); const vorher = typeof navigator !== "undefined" && navigator.onLine === false; return p && typeof p.then === "function" ? p.then((r) => { netzAntwort(); return r; }, (e) => { if (istNetzRejet(e)) netzTotMelden(); if (vorher || netzTotJetzt()) { try { if (e && typeof e === "object" && e.code == null) e.code = "ABORT_ERR"; } catch { /* erreur gelée */ } } throw e; }) : p; }; } import { netzTotMelden, netzAntwort, netzTotJetzt, istNetzRejet } from "./data/netzTot.js";   /* PR-off-l-03 suite (12.11, M2.fautes-app) : réseau mort, onLine vrai — interrupteur start_wache_netz_tot (AUS : comme avant) */ import { ohneSitzungFetch } from "./lib/ohneSitzungWache.js"; import { demoWeltFetch } from "./lib/demoWeltNetz.js"; import { netzGesperrt } from "./lib/demoWeltNetz.js"; if (netzGesperrt()) supabase.realtime.connect = () => {};   // AUDIT 09.11 ⑤ : dans le harnais DEV, le temps réel n'ouvre aucun WebSocket (les canaux restent muets)   // FIX-TANK 08.11 : en monde palette (DEV), rien ne part vers la base   // PERF-0311 Zusatz ③ (03.11.2026) : sans session, aucune requête app_state ni RPC ne part (Prod : 244 × 401/jour en anon) — réponse 401 locale
```
Total n°820 : 3

## n°823 m4/t41-a11y-1114 @da3aeb8841
### src/styles/bueroEcrans.js (1)
```
html .shell .main :is(.ca-btn.ca-sm,.qmu-btn,.btn-dark.sm,.btn-addp,.dc-blick-tab,.btn-wa.sm,.sx-link,.drow.klickbar){min-height:var(--tap,44px)}
```
### src/styles/responsive-gesamt.js (16)
```
.drow>.time-pill,.drow>.tagfn{justify-self:start}
.kf-chip:not(:where([hidden])),.wchip:not(:where([hidden])){display:inline-block}
.ki-kat,.ki-wahl,.ki-wahl-z,.ki-status{grid-column:1/-1}
.ki-kopf,.ki-zeile{grid-template-columns:minmax(calc(160px * var(--gross-faktor)),1.3fr) minmax(calc(176px * var(--gross-faktor)),1.2fr) calc(150px * var(--gross-faktor)) minmax(calc(128px * var(--gross-faktor)),.9fr) calc(128px * var(--gross-faktor))}
.ki-wirkt,.ki-betrag{grid-column:1/-1;justify-content:space-between}
//  Auftrag des Inhabers (Wilfrid), wörtlich : « il faut d'urgence une
:root{
:root{--tabellen-faktor:1}
@media screen and (min-width:1021px){[data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media screen and (min-width:1600px){:root{--gross-faktor:1.1}}
@media screen and (min-width:1600px){:root{--tabellen-faktor:1.05}}
@media screen and (min-width:1800px){[data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(8,minmax(0,1fr))}}
@media screen and (min-width:1920px){:root{--gross-faktor:1.2}}
@media screen and (min-width:1920px){:root{--tabellen-faktor:1.1}}
@media screen and (min-width:2400px){:root{--gross-faktor:1.3}}
@media screen and (min-width:2400px){:root{--tabellen-faktor:1.15}}
```
Total n°823 : 17

## n°827 m4/t42-a11y-1114 @951e0e35b0
### src/modules/maHeute/components/HeuteKarten.jsx (1)
```
if (barrierefreiAn()) return sheetOeffnen({ doc: document, zuRef, knopf: xRef.current });   // EIN : une seule ecoute d'Echap pour la vie de la feuille, focus sur « Schliessen », rendu a l'element d'avant const esc = (ev) => { if (ev.key === "Escape") setOffen(null); }; document.addEventListener("keydown", esc); return () => document.removeEventListener("keydown", esc);   // AUS : l'Echap d'aujourd'hui, mot pour mot
```
### src/styles/bueroEcrans.js (1)
```
html .shell .main :is(.ca-btn.ca-sm,.qmu-btn,.btn-dark.sm,.btn-addp,.dc-blick-tab,.btn-wa.sm,.sx-link,.drow.klickbar){min-height:var(--tap,44px)}
```
### src/styles/responsive-gesamt.js (16)
```
.drow>.time-pill,.drow>.tagfn{justify-self:start}
.kf-chip:not(:where([hidden])),.wchip:not(:where([hidden])){display:inline-block}
.ki-kat,.ki-wahl,.ki-wahl-z,.ki-status{grid-column:1/-1}
.ki-kopf,.ki-zeile{grid-template-columns:minmax(calc(160px * var(--gross-faktor)),1.3fr) minmax(calc(176px * var(--gross-faktor)),1.2fr) calc(150px * var(--gross-faktor)) minmax(calc(128px * var(--gross-faktor)),.9fr) calc(128px * var(--gross-faktor))}
.ki-wirkt,.ki-betrag{grid-column:1/-1;justify-content:space-between}
//  Auftrag des Inhabers (Wilfrid), wörtlich : « il faut d'urgence une
:root{
:root{--tabellen-faktor:1}
@media screen and (min-width:1021px){[data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media screen and (min-width:1600px){:root{--gross-faktor:1.1}}
@media screen and (min-width:1600px){:root{--tabellen-faktor:1.05}}
@media screen and (min-width:1800px){[data-anker="cockpit"]>.kpis.big{grid-template-columns:repeat(8,minmax(0,1fr))}}
@media screen and (min-width:1920px){:root{--gross-faktor:1.2}}
@media screen and (min-width:1920px){:root{--tabellen-faktor:1.1}}
@media screen and (min-width:2400px){:root{--gross-faktor:1.3}}
@media screen and (min-width:2400px){:root{--tabellen-faktor:1.15}}
```
Total n°827 : 18

## n°834 m5/t41-c8-unterkunft-1114 @9b02e7da68
### src/modules/unterkunft/components/UkProbleme.jsx (2)
```
{!offen.length && <div className="empty"><span className="empty-ic" aria-hidden="true">✓</span>{tt("Kein offenes Problem.")}</div>}
{q.isError && !vorgegeben && <div className="hint" role="alert">{tt("Die gemeldeten Probleme konnten nicht geladen werden — die Liste ist also nicht unbedingt leer.")}</div>}
```
### src/modules/unterkunft/components/UnterkunftBereich.jsx (3)
```
<UnterkunftEntscheidung faelle={mitElBerechtigung(faelleMitVerbund, { marken: qEl.isSuccess ? qEl.data : null, dossiers: qEnt.isSuccess ? ukEntscheidungenAus(qEnt.data) : null })} unterkuenfte={unterkuenfte}
const kandidaten = useMemo(() => ukKandidatenAus(qKand.data).filter((k) => k && !k.entfernt), [qKand.data]);   // 14.11 : l'extracteur AUSSI ici — `select` ne tourne pas partout
vertraege={vertraege} zahlungen={zahlungen} regeln={regeln} baustellen={baustellen} sucheAufgaben={sucheSichtbarFuer(drole) && qEnt.isSuccess && ukEntscheidungenAus(qEnt.data).length ? planFreigaben({ entscheidungen: ukEntscheidungenAus(qEnt.data), tt, ortVon: (e) => ortDesDossiers(e, { faelle, baustellenAdr }) }).aufgaben : []}
```
### src/modules/unterkunft/components/UnterkunftEntscheidung.jsx (1)
```
const entscheidungen = qE.isSuccess ? ukEntscheidungenAus(qE.data) : null;   // 14.11 : l'extracteur AUSSI ici — `select` ne tourne pas partout
```
### src/modules/unterkunft/components/UnterkunftWaechter.jsx (3)
```
const f = freigabeGlocken({ entscheidungen: ukEntscheidungenAus(qEnt.data),
const kandidatenAlle = qK.isSuccess ? ukKandidatenAus(qK.data) : null;   // 14.11 : l'extracteur AUSSI ici
if (!qEnt.isSuccess) return;
```
### src/modules/unterkunft/entscheidungRoh.js (16)
```
//  (`src/__tests__/audit-schirm-rendu.test.js`, pavé ①) remplace `useQuery`
//  14.11.2026, rouge mesuré par M4 (…dkol) — CES EXTRACTEURS SONT
//  IDEMPOTENTS, ET C'EST LEUR TRAVAIL.
//  Une liste qui entre ressort donc telle quelle, et chaque lecteur applique
//  `select` ne tourne pas partout : le banc des écrans
//  cockpit y recevait donc `{ entscheidungen, kandidaten }` au lieu d'une
//  en silence, le quatrième appelait `.filter` sur l'objet et cassait l'écran.
//  l'extracteur sur `q.data`. Avec `select` c'est un passage à vide ; sans
//  liste : trois lecteurs se gardaient par `Array.isArray` et rendaient VIDE
//  lui, c'est la lecture qui manquait. Aucune règle d'affaires ne change.
//  par un double qui rend la valeur BRUTE du cache et ignore `select`. Le
// ------------------------------------------------------------
: (roh && Array.isArray(roh[feld]) ? roh[feld] : []));
const listeAus = (roh, feld) => (Array.isArray(roh) ? roh
export const ukEntscheidungenAus = (roh) => listeAus(roh, "entscheidungen");
export const ukKandidatenAus = (roh) => listeAus(roh, "kandidaten");
```
### src/modules/unterkunft/logic.js (1)
```
import { schalterAn } from "../../data/backendFlag.js";   // UK-05 : unterkunft:miete_anteilig (AUS)
```
### src/modules/unterkunft/repository.js (4)
```
if (!p && await ukProblemGlockeSchonDa(drole, titel, text)) continue;   // UK-10 : la même panne ne sonne pas deux fois (AUS unterkunft:problem_keine_dublette)
nachfassLage, nachfassFaelligAm, NACHFASS_STUNDEN, vertragStornoFehler, vertragStorniert, VERTRAG_STORNIERT, zuordnungDoppel, vertraegeImZeitraum, monatsEnde, planSollImMonat } from "./logic.js";   // UK-05 : planSollImMonat
titel, text: clean(text), ziel: { view: "unterkunft" } });
try { await notificationsRepository.zurueckziehenAlle(UNTERKUNFT_PROBLEM_EMPFAENGER.map((d) => ukProblemGlockenId(id, d))); }
```
Total n°834 : 30

## n°839 m5/t42-leerstand-1114 @636b59b9f5
### src/modules/unterkunft/components/UkProbleme.jsx (2)
```
{!offen.length && <div className="empty"><span className="empty-ic" aria-hidden="true">✓</span>{tt("Kein offenes Problem.")}</div>}
{q.isError && !vorgegeben && <div className="hint" role="alert">{tt("Die gemeldeten Probleme konnten nicht geladen werden — die Liste ist also nicht unbedingt leer.")}</div>}
```
### src/modules/unterkunft/components/UnterkunftBereich.jsx (3)
```
<UnterkunftEntscheidung faelle={mitElBerechtigung(faelleMitVerbund, { marken: qEl.isSuccess ? qEl.data : null, dossiers: qEnt.isSuccess ? ukEntscheidungenAus(qEnt.data) : null })} unterkuenfte={unterkuenfte}
const kandidaten = useMemo(() => ukKandidatenAus(qKand.data).filter((k) => k && !k.entfernt), [qKand.data]);   // 14.11 : l'extracteur AUSSI ici — `select` ne tourne pas partout
vertraege={vertraege} zahlungen={zahlungen} regeln={regeln} baustellen={baustellen} sucheAufgaben={sucheSichtbarFuer(drole) && qEnt.isSuccess && ukEntscheidungenAus(qEnt.data).length ? planFreigaben({ entscheidungen: ukEntscheidungenAus(qEnt.data), tt, ortVon: (e) => ortDesDossiers(e, { faelle, baustellenAdr }) }).aufgaben : []}
```
### src/modules/unterkunft/components/UnterkunftEntscheidung.jsx (1)
```
const entscheidungen = qE.isSuccess ? ukEntscheidungenAus(qE.data) : null;   // 14.11 : l'extracteur AUSSI ici — `select` ne tourne pas partout
```
### src/modules/unterkunft/components/UnterkunftWaechter.jsx (3)
```
const f = freigabeGlocken({ entscheidungen: ukEntscheidungenAus(qEnt.data),
const kandidatenAlle = qK.isSuccess ? ukKandidatenAus(qK.data) : null;   // 14.11 : l'extracteur AUSSI ici
if (!qEnt.isSuccess) return;
```
### src/modules/unterkunft/entscheidungRoh.js (16)
```
//  (`src/__tests__/audit-schirm-rendu.test.js`, pavé ①) remplace `useQuery`
//  14.11.2026, rouge mesuré par M4 (…dkol) — CES EXTRACTEURS SONT
//  IDEMPOTENTS, ET C'EST LEUR TRAVAIL.
//  Une liste qui entre ressort donc telle quelle, et chaque lecteur applique
//  `select` ne tourne pas partout : le banc des écrans
//  cockpit y recevait donc `{ entscheidungen, kandidaten }` au lieu d'une
//  en silence, le quatrième appelait `.filter` sur l'objet et cassait l'écran.
//  l'extracteur sur `q.data`. Avec `select` c'est un passage à vide ; sans
//  liste : trois lecteurs se gardaient par `Array.isArray` et rendaient VIDE
//  lui, c'est la lecture qui manquait. Aucune règle d'affaires ne change.
//  par un double qui rend la valeur BRUTE du cache et ignore `select`. Le
// ------------------------------------------------------------
: (roh && Array.isArray(roh[feld]) ? roh[feld] : []));
const listeAus = (roh, feld) => (Array.isArray(roh) ? roh
export const ukEntscheidungenAus = (roh) => listeAus(roh, "entscheidungen");
export const ukKandidatenAus = (roh) => listeAus(roh, "kandidaten");
```
### src/modules/unterkunft/logic.js (1)
```
import { schalterAn } from "../../data/backendFlag.js";   // UK-05 : unterkunft:miete_anteilig (AUS)
```
### src/modules/unterkunft/repository.js (4)
```
if (!p && await ukProblemGlockeSchonDa(drole, titel, text)) continue;   // UK-10 : la même panne ne sonne pas deux fois (AUS unterkunft:problem_keine_dublette)
nachfassLage, nachfassFaelligAm, NACHFASS_STUNDEN, vertragStornoFehler, vertragStorniert, VERTRAG_STORNIERT, zuordnungDoppel, vertraegeImZeitraum, monatsEnde, planSollImMonat } from "./logic.js";   // UK-05 : planSollImMonat
titel, text: clean(text), ziel: { view: "unterkunft" } });
try { await notificationsRepository.zurueckziehenAlle(UNTERKUNFT_PROBLEM_EMPFAENGER.map((d) => ukProblemGlockenId(id, d))); }
```
Total n°839 : 30

## n°865 m5/t41-ks04-fix-1115 @8b16b09145
### src/modules/kraftstoff/repository.js (1)
```
import { schichtBereitsFreigegeben, fahrtenDerAnfrage, fahrtenEinreichenFehler, fahrtenFreigabeFehler, fahrtenFreigegebenDer, fahrtenText, DOPPEL_FREIGABE_FEHLER, anfrageZeitpunkt, rund2, belegDifferenz, saldoAus, baustellenkaesten, ocrLuecken, darfFehlendesGeldBuchen, korrekturBrauchtHand, freigabeStand, freigabeZielFehler, freigabeZieleAusserhalb, rueckforderungBetrag, belegBasis, zuordnungMitStatus, istGenehmigt } from "./logic.js"; import { sSeriell } from "../../lib/storage.js"; import { vollVerrechnet, VOLL_VERRECHNET_HINWEIS } from "./k3Hinweise.js"; import { betragDerAnfrage } from "./logic.js"; import { AUSNAHME_STATUS, AUSNAHME_ZEUGEN, AUSNAHME_AUS_TEXT, AUSNAHME_ERLEDIGT_TEXT, ausnahmeAn, ausnahmeBasis, ausnahmeEintrag, ausnahmeGrundFehler, ausnahmeNachAbschluss, ausnahmeSetzen } from "./rueckzahlungAusnahme.js"; // KS-08 · 10-K4 · 27.10.2026 (audit, défaut 8) : la carte des attributions s'écrit dans SA file (`zuordnungAendern`, fin de fichier)
```
Total n°865 : 1

## n°867 m6/diag-gel41-gatesweep-f6-1115 @4cebc8f85b
### src/diagnose/gate-sweep.json (8)
```
"erzeugtAm": "2026-11-15T14:45:32.143Z",
"herkunft": {"leser":"scripts/v10/lauf4/register-spalten.mjs","leserEmpreinte":"897cf5f1","regeln":"quatre états (PASS, FAIL, BLOCKED, nicht gespielt) depuis le 13.10.2026","fenster":{"von":"2026-11-26","bis":"2026-12-16"},"gelesen":{"banc":{"dateien":21,"zeilen":7069,"bytes":16196178},"ecran":{"dateien":6,"zeilen":6313,"bytes":18272065}}},
"quellenLauf4": {"banc":{"ordner":"docs/AUTOPILOT/VT2609/LAUF-4","dateien":["BEWEIS-BANC-2026-11-26.jsonl","BEWEIS-BANC-2026-11-27.jsonl","BEWEIS-BANC-2026-11-28.jsonl","BEWEIS-BANC-2026-11-29.jsonl","BEWEIS-BANC-2026-11-30.jsonl","BEWEIS-BANC-2026-12-01.jsonl","BEWEIS-BANC-2026-12-02.jsonl","BEWEIS-BANC-2026-12-03.jsonl","BEWEIS-BANC-2026-12-04.jsonl","BEWEIS-BANC-2026-12-05.jsonl","BEWEIS-BANC-2026-12-06.jsonl","BEWEIS-BANC-2026-12-07.jsonl","BEWEIS-BANC-2026-12-08.jsonl","BEWEIS-BANC-2026-12-09.jsonl","BEWEIS-BANC-2026-12-10.jsonl","BEWEIS-BANC-2026-12-11.jsonl","BEWEIS-BANC-2026-12-12.jsonl","BEWEIS-BANC-2026-12-13.jsonl","BEWEIS-BANC-2026-12-14.jsonl","BEWEIS-BANC-2026-12-15.jsonl","BEWEIS-BANC-2026-12-16.jsonl"],"zeilen":7069,"gesten":7069,"passagen":7069,"unlesbar":0,"nichtZuordenbar":0},"ecran":{"ordner":"docs/AUTOPILOT/VT2609/LAUF-4","dateien":["BEWEIS-2026-11-26.jsonl","BEWEIS-2026-11-27.jsonl","BEWEIS-2026-11-28.jsonl","BEWEIS-2026-11-29.jsonl","BEWEIS-2026-11-30.jsonl","BEWEIS-2026-12-16.jsonl"],"zeilen":6313,"gesten":4038,"passagen":4133,"unlesbar":0,"nichtZuordenbar":0}},
"summe": {"portes":763,"gruen":4804,"rot":74,"ohne":3515},
"summeSpalten": {"banc":{"pass":3945,"fail":30,"blockiert":2032,"ohneObjekt":106,"nichtGespielt":2280},"ecran":{"pass":22,"fail":37,"blockiert":4155,"ohneObjekt":11,"nichtGespielt":4168}},
"summeWarumSpalten": {"banc":{"ohne Zeile":2280},"ecran":{"wartet":3275,"nicht spielbar":401,"ohne Zeile":492}},
{"porte":"bestaetigungRepository.list","repository":"bestaetigungRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":351,"schreibend":false,"geschwisterFelder":{},"kontrollen":{"GOOD ACTOR":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|bestaetigungRepository.list#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"WRONG ACTOR":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|bestaetigungRepository.list#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"LIVE RIGHT REMOVED":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|bestaetigungRepository.list#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"CLOSED MONTH":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|bestaetigungRepository.list#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"MISSING REASON":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|bestaetigungRepository.list#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"STALE VERSION/CAS":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|bestaetigungRepository.list#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"DOUBLE CLICK":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|bestaetigungRepository.list#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"IDEMPOTENCE":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|bestaetigungRepository.list#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"AUDIT":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|bestaetigungRepository.list#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"NOTIFICATION":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|bestaetigungRepository.list#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"RÜCKWEG":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|bestaetigungRepository.list#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}}}},
{"porte":"rueckRepository.uebersicht","repository":"rueckRepository","modul":"bestaetigung","datei":"src/modules/bestaetigung/repository.js","zeile":627,"schreibend":false,"geschwisterFelder":{},"kontrollen":{"GOOD ACTOR":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|rueckRepository.uebersicht#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"WRONG ACTOR":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|rueckRepository.uebersicht#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"LIVE RIGHT REMOVED":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|rueckRepository.uebersicht#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"CLOSED MONTH":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|rueckRepository.uebersicht#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"MISSING REASON":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|rueckRepository.uebersicht#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"STALE VERSION/CAS":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|rueckRepository.uebersicht#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"DOUBLE CLICK":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|rueckRepository.uebersicht#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"IDEMPOTENCE":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|rueckRepository.uebersicht#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"AUDIT":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|rueckRepository.uebersicht#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"NOTIFICATION":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|rueckRepository.uebersicht#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}},"RÜCKWEG":{"stand":"ohne","grund":"L","banc":{"stand":"nicht gespielt","warum":{"art":"ohne Zeile","gesten":1,"beispiele":["2026-12-02|master|lesung|rueckRepository.uebersicht#kontrolle"],"tage":["2026-12-02"]}},"ecran":{"stand":"nicht gespielt","warum":{"art":"wartet","phase":"F","tage":["2026-12-02"]}}}}},
```
### src/diagnose/seiten-abdeckung.json (4)
```
"erzeugtAm": "2026-11-15T14:52:10.307Z",
"herkunft": {"leser":"scripts/v10/lauf4/register-spalten.mjs","leserEmpreinte":"897cf5f1","regeln":"quatre états (PASS, FAIL, BLOCKED, nicht gespielt) depuis le 13.10.2026","fenster":{"von":"2026-11-26","bis":"2026-12-16"},"gelesen":{"banc":{"dateien":21,"zeilen":7069,"bytes":16196178},"ecran":{"dateien":6,"zeilen":6313,"bytes":18272065}}},
"quellenLauf4": {"banc":{"ordner":"docs/AUTOPILOT/VT2609/LAUF-4","dateien":["BEWEIS-BANC-2026-11-26.jsonl","BEWEIS-BANC-2026-11-27.jsonl","BEWEIS-BANC-2026-11-28.jsonl","BEWEIS-BANC-2026-11-29.jsonl","BEWEIS-BANC-2026-11-30.jsonl","BEWEIS-BANC-2026-12-01.jsonl","BEWEIS-BANC-2026-12-02.jsonl","BEWEIS-BANC-2026-12-03.jsonl","BEWEIS-BANC-2026-12-04.jsonl","BEWEIS-BANC-2026-12-05.jsonl","BEWEIS-BANC-2026-12-06.jsonl","BEWEIS-BANC-2026-12-07.jsonl","BEWEIS-BANC-2026-12-08.jsonl","BEWEIS-BANC-2026-12-09.jsonl","BEWEIS-BANC-2026-12-10.jsonl","BEWEIS-BANC-2026-12-11.jsonl","BEWEIS-BANC-2026-12-12.jsonl","BEWEIS-BANC-2026-12-13.jsonl","BEWEIS-BANC-2026-12-14.jsonl","BEWEIS-BANC-2026-12-15.jsonl","BEWEIS-BANC-2026-12-16.jsonl"],"zeilen":7069,"gesten":7069,"passagen":7069,"unlesbar":0,"nichtZuordenbar":0},"ecran":{"ordner":"docs/AUTOPILOT/VT2609/LAUF-4","dateien":["BEWEIS-2026-11-26.jsonl","BEWEIS-2026-11-27.jsonl","BEWEIS-2026-11-28.jsonl","BEWEIS-2026-11-29.jsonl","BEWEIS-2026-11-30.jsonl","BEWEIS-2026-12-16.jsonl"],"zeilen":6313,"gesten":4038,"passagen":4133,"unlesbar":0,"nichtZuordenbar":0}},
{"pdf":68,"profil":"lohn","funktion":"Klärung › Fall anlegen (« Klärung erforderlich »)","szenario":"BE|lohn|lohn-klaerung-anlegen","input":"Onglet Klärung — soit formulaire « Fall anlegen » (nom, mois, Schicht, motif), soit un clic sur un candidat de la liste klaerungsKandidaten(einsaetze…","upstream":"Un cas ne se règle pas tout seul : une Schicht à « Datum unlesbar » remontée automatiquement, ou une situation que Michaela repère elle-même (contrat…","downstream":"Le cas retient le mois : tant qu'il n'est pas « für Lohn freigegeben » ou écarté, il compte dans offeneFaelleImMonat , lu par le point « Lohn-Klärung…","wrongRole":"Aucune garde de rôle explicite dans la porte elle-même (l'écran KlaerungTab n'est monté que sous lohn /master/chefin) ; Mitarbeiter (nom) et motif ob…","rueckweg":"nicht genannt","monatLock":"erwartet","notification":"erwartet","verlauf":"erwartet","orakel":"mitarbeiter : M03 Camille Perrin , gewollt : M03 Camille Perrin , marke : BE-LOHN-S68 , grund : BE-LOHN-S68 (0923212032…","result":"PASS","anker":"lohn-klaerung-anlegen","kanal":"anker","schluessel":["anlegen","erforderlich"],"gesten":1,"rolle":"lohn","fremdesProfil":0,"fremdeProfile":[],"profileDeklariert":["lohn"],"profilGespielt":["lohn"],"profilBelegt":true,"zusicherungen":1,"selbstErklaert":false,"gegenCommit":[],"banc":{"stand":"FAIL","beweis":{"geste":"2026-12-15|lohn|klaerung-anlegen|M09-2026-12-14#woche3","datei":"BEWEIS-BANC-2026-12-15.jsonl","zeile":43,"statut":"FAIL","grund":"relecture en échec : lohnauto (9 ligne(s) au registre des Abzüge, aucune ne porte « Klärung erforderlich » (états vus : kraftstoff, vorschuss-genehmi…"},"n":3},"ecran":{"stand":"nicht gespielt","warum":{"art":"nicht spielbar","grund":"non jouable à l'écran : porte lohnKlaerungRepository.anlegen (src/modules/lohn/klaerung.js:478) : champ (schicht) sans correspondance connue dans le …","beweis":{"geste":"2026-11-29|lohn|funktion|lohn-klaerung-anlegen#v3","datei":"BEWEIS-2026-11-29.jsonl","zeile":227,"statut":"SKIP"}}},"tore":["lohnKlaerungRepository.anlegen","lohnRepository.freigeben"],"folgen":{"rueckweg":{"banc":{"stand":"nicht gespielt","fehlt":"lohnKlaerungRepository.anlegen"},"ecran":{"stand":"nicht gespielt","fehlt":"lohnKlaerungRepository.anlegen"}},"monatLock":{"banc":{"stand":"FAIL","beweis":{"tor":"lohnKlaerungRepository.anlegen","kontrolle":"CLOSED MONTH","geste":"2026-12-03|lohn|monat-zu|lohnKlaerungRepository.anlegen#kontrolle","datei":"BEWEIS-BANC-2026-12-03.jsonl","zeile":510,"statut":"FAIL","grund":"2026-11 clos, l'écriture datée de 2026-11 passe"}},"ecran":{"stand":"nicht gespielt","fehlt":"lohnKlaerungRepository.anlegen"}},"notification":{"banc":{"stand":"FAIL","beweis":{"tor":"lohnRepository.freigeben","kontrolle":"NOTIFICATION","geste":"2026-12-06|lohn|t8-8-freigeben|M01#v3","datei":"BEWEIS-BANC-2026-12-06.jsonl","zeile":104,"statut":"FAIL","grund":"aucun avis n'est parti"}},"ecran":{"stand":"nicht gespielt","fehlt":"lohnKlaerungRepository.anlegen"}},"verlauf":{"banc":{"stand":"PASS","beweis":{"tor":"lohnKlaerungRepository.anlegen","kontrolle":"AUDIT","geste":"2026-12-15|lohn|klaerung-anlegen|M09-2026-12-14#woche3","datei":"BEWEIS-BANC-2026-12-15.jsonl","zeile":43},"tore":2},"ecran":{"stand":"nicht gespielt","fehlt":"lohnKlaerungRepository.anlegen"}}}},
```
Total n°867 : 12

## n°873 m3/t44-41-p44-1116 @e6e6562c01
### src/legacy/App.jsx (1)
```
const me=(authSchalterAn("auth:ma_sitzung_id")&&maId&&((data.stammdaten&&data.stammdaten.mitarbeiter)||[]).find(x=>x.id===maId))||(maeClientAn()?meineFiche(data.stammdaten,name,!viewAs&&konto&&konto.mitarbeiter_id):maByName(data.stammdaten,name));   // LAUF 4 · D3 tour 2 ; D5 (39) : sous mae:client. T-08 (P44) : AN, la session donne l id ; AUS, la ligne d hier mot pour mot
```
Total n°873 : 1

## n°879 m6/ma-status-heute-1117 @c89632c1dc
### src/modules/maDesign2/plan/planGesten.js (1)
```
import { schreibFehlerText } from "../../../lib/storage.js"; import { readFromKarte } from "../../../data/backendFlag.js";
```
Total n°879 : 1

## n°880 m6/nachfuehren-auf-kommando-1117 @cba05da740
### src/modules/phasec/PlanVeraltetLeiste.jsx (12)
```
<b>{tt("Plan geändert — Dokumente warten auf Aktualisierung")}</b>
<b>{vorlageName(m.vorlage) || m.vorlage}</b>{m.baustelle ? " · " + m.baustelle : ""}{datum(m.zeitraum) ? " · " + datum(m.zeitraum) : ""}
<div className="hint" style={{ margin: "var(--sp-1) 0 var(--sp-2)" }}>{tt("Der Wochenplan hat sich nach diesen Dokumenten geändert. Eine neue Version entsteht erst, wenn du sie anstößt.")}</div>
<section className="card" data-anker="plan-veraltet.leiste" style={{ margin: "0 0 var(--sp-3)", padding: "var(--sp-3)" }}>
<span className="lnp-zahl"><b>{liste.length}</b> {tt(liste.length === 1 ? "Dokument" : "Dokumente")}</span>
<span style={{ display: "grid", justifyItems: "end", gap: 2 }}>
<span style={{ minWidth: 0, overflowWrap: "anywhere" }}>
<ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "var(--sp-2)" }}>
style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", alignItems: "center", justifyContent: "space-between", minWidth: 0 }}>
{!darf && <small className="hint" data-anker="plan-veraltet.grund">{grund}</small>}
{" · "}{tt("Version")} {m.version} <span className="wchip orange">{tt("Plan geändert")}</span>
{liste.map((m) => {
```
Total n°880 : 12

## n°881 m6/pflicht-liste @43a451c55a
### src/modules/ln/components/LnManagementView.jsx (2)
```
import LnwTab from "./LnwTab.jsx"; import { lnwAbwesenheitQuelleSetzen } from "../../../lib/lnwPlanEingaben.js"; import PflichtListe from "./PflichtListe.jsx"; import { pflichtListeAn } from "../pflichtListe.js";
{seg === "lnw" && pflichtListeAn() && <PflichtListe onZuStammdaten={props.goto ? () => props.goto("stamm", { anker: "stammdaten.kunden" }) : undefined} onZumPlan={props.goto ? () => props.goto("plan", wi) : undefined} />}{seg === "lnw" &&   /* HF15 : « Pflichtangaben nachtragen », sous ln:pflicht_liste */
```
### src/modules/ln/components/PflichtListe.jsx (5)
```
//  aller au Wochenplan. Rien n'est écrit ici. Les numéros (Leistungsnachweis-Nr.,
const quelle = dokumente === undefined ? q.data : dokumente;
export default function PflichtListe({ dokumente = undefined, onZuStammdaten = undefined, onZumPlan = undefined }) {
import { dokumenteListeAbfrage } from "../../../lib/dokument/listenLeser.js";
import { pflichtListe, pflichtGeste, PFLICHT_ARTEN } from "../pflichtListe.js";
```
### src/modules/ln/pflichtListe.js (1)
```
const kunde = txt(d.kunde);
```
Total n°881 : 8

## n°910 m6/hotfix-direct-1128 @2918eb0192
### src/components/KaskadeListe.jsx (3)
```
<details className="off-kaskaden" open={!telefon} data-testid="kaskade-kompakt">
export default function KaskadeListe({ kaskaden = [], kompakt = false, telefon = false, puce }) {
if (!kompakt || kaskaden.length < 2) return <>{puces}</>;
```
Total n°910 : 3

## n°913 m6/projektierung-fa-telefon-1118 @7567f7f41f
### src/modules/projektierung/components/FaAbschnitt1.jsx (2)
```
const a1 = useMemo(() => faAbschnitt1(modell || null, plan || null, eingaben, { gleis, akteurName, akteurEmail: email, akteurTelefon: telefon }), [modell, plan, eingaben, gleis, akteurName, email, telefon]);
import { faTelefonMerkenAn } from "../schalter.js";
```
### src/modules/projektierung/faAbschnitt1.js (3)
```
const vor = vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon });
export function faAbschnitt1(modell, plan, eingaben = {}, { gleis, akteurName, akteurEmail, akteurTelefon } = {}) {
function vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon } = {}) {
```
Total n°913 : 5

## n°914 m6/projektierung-fa-telefon-1129b @517bef32c0
### src/modules/projektierung/components/FaAbschnitt1.jsx (2)
```
const a1 = useMemo(() => faAbschnitt1(modell || null, plan || null, eingaben, { gleis, akteurName, akteurEmail: email, akteurTelefon: telefon }), [modell, plan, eingaben, gleis, akteurName, email, telefon]);
import { faTelefonMerkenAn } from "../schalter.js";
```
### src/modules/projektierung/faAbschnitt1.js (3)
```
const vor = vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon });
export function faAbschnitt1(modell, plan, eingaben = {}, { gleis, akteurName, akteurEmail, akteurTelefon } = {}) {
function vorschlaege(modell, fa, { akteurName, akteurEmail, akteurTelefon } = {}) {
```
Total n°914 : 5

## n°926 m6/hf-entzogen-karte-1119 @6345b26513
### src/modules/maDesign2/plan/Plan.jsx (1)
```
import ZeitFeld from "../../../components/ZeitFeld.jsx"; import { istBisAntwort } from "./istOffen.js"; import { EntzogeneSchichten } from "./EntzogeneSchichten.jsx"; import { verlasseneZeile, entzugZeile, schichtOrt } from "../../../lib/planung/bestaetigteSchichtSchutz.js";   // AUDIT2-1113 A2-ma-19 ; HF 19.11 planung:bestaetigte_schicht_schutz_1119
```
Total n°926 : 1

## n°927 m6/hf-entzogen-karte-2-1120 @e503898796
### src/modules/maDesign2/plan/Plan.jsx (1)
```
import ZeitFeld from "../../../components/ZeitFeld.jsx"; import { istBisAntwort } from "./istOffen.js"; import { EntzogeneSchichten } from "./EntzogeneSchichten.jsx"; import { verlasseneZeile, entzugZeile, schichtOrt } from "../../../lib/planung/bestaetigteSchichtSchutz.js";   // AUDIT2-1113 A2-ma-19 ; HF 19.11 planung:bestaetigte_schicht_schutz_1119
```
Total n°927 : 1

**TOTAL 59 lots : 554 lignes absentes**
