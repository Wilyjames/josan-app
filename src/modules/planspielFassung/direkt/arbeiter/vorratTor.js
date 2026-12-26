// PLANSPIEL-FASSUNG, DIRECT (C2-VITESSE-SERVEUR, 23.12.2026) : ce qui part d'avance (vorrat.gen.js) ne part que si le serveur y répond.
//  La liste a été relevée avec toutes les clés allumées. En production, « planspiel:plan_konzept_1222 » est éteinte : zwilling_frist_wirkung refusait
//  treize fois à chaque ouverture (500 « Ausgeschaltet »), alors que le calcul, lui, regarde la clé et ne demande rien.
//  Ici, par fonction, les clés sans lesquelles le serveur répond 55000. Relevé dans la base, tenu par le banc vorratTor-pglite.test.js.
//  Depuis (K7, 23.12.2026) l'effet des réglages ne part plus d'avance du tout : seulement quand « Einstellungen » s'ouvre (../nachfrage.js).
//  Une clé éteinte retire seulement la demande d'avance : qui a besoin de la réponse la demande lui-même, comme toujours.
import { REGEL, vorabOffen } from '../../../../lib/refusVorab1218.js'
const REGLER = 'zwilling:regler_1213', KATALOG = 'zwilling:katalog_verteilung_1213', NETZ17 = 'concept:vernetzung_1217', LEITSTAND = ['zwilling:leitstand_voll_1213', 'zwilling:q6_konzept_1213']
export const TOR = Object.freeze({
  zwilling_ablauf_stufen_lesen: [NETZ17, 'vernetzung:kette_1217', REGLER], zwilling_schutz_regler_lesen: [NETZ17, 'vernetzung:schutz_regler_1217', REGLER], zwilling_auftraege_lesen: [NETZ17, 'vernetzung:ausfuehrer_1217', REGLER],
  zwilling_soll_lesen: ['zwilling:stundenkette_1213'], zwilling_regler_lesen: [REGLER], zwilling_autonomie_lesen: [REGLER], zwilling_profilziel_soll_lesen: [REGLER], planspiel_motoren_lesen_1223: [REGLER],
  zwilling_selbststaendigkeit_lesen: [REGLER, 'zwilling:autopilot_1214'], zwilling_stufe5_lesen: [REGLER, 'zwilling:stufe5_1213'], zwilling_dossier_lesen: [REGLER, 'zwilling:concept_reste_1213'],
  zwilling_katalog_stand: [KATALOG], zwilling_katalog_lesen: [KATALOG], zwilling_traeger_lesen: [KATALOG, 'fix:nur_hauptprofil_1213'], zwilling_buero_offen_lesen: ['concept:v2_zwilling_echt_1218', KATALOG],
  zwilling_kette_woche_spanne: LEITSTAND, zwilling_ersatz_offene: LEITSTAND, zwilling_vorausblick_fakten: LEITSTAND,
  zwilling_fristen_wirksam: ['zwilling:fristen_wirken_1213'], zwilling_messung_lesen: ['zwilling:messung_alles_1213'], zwilling_fakten_lesen: ['zwilling:ein_zustand_1213'],
  n3_ereignis_starts_lesen: ['n3:q2_reste_1213'], netz_eskalation_lesen: ['zwilling:eskalation_1204'], netz_profil_verteilung_lesen: ['netz:profil_verteilung_1207'], netz_schritt_ende_lesen: ['netz:schritt_ende_1204'],
  v2_praeferenzen_lesen: ['concept:v2_praeferenzen_1220'], planspiel_prognose_datiert_lesen: ['planspiel:prognose_datiert_1223'],
  netz_dossier_profil_lesen: ['netz:dossier_profil_aktuell_1208'], netz_messung: ['zwilling:messung_1203'], netz_leitung_lesen: ['netz:leitung_entscheid_1201'],
})
/** Et par droit : ce que « alles lesen » n'ouvre pas ne part d'avance que si la PERSONNE l'a (lib/refusVorab1218.js). Droits pas encore lus : la direction demande, une autre attend. */
export const RECHT = Object.freeze({ verbandbuch_lesen: REGEL.VERBANDBUCH, bautagebuch_liste: REGEL.BAUTAGEBUCH, ma_status_lesen: REGEL.PLAN_SCHREIBEN, planspiel_tagesberichte_kurz_1223: REGEL.TAGESBERICHT_KURZ,
  lohnkosten_je_baustelle: REGEL.LOHNKOSTEN, 'admin-accounts': REGEL.KONTEN_LISTE })
export const nurMitRecht = (rufe, leitung) => rufe.filter(([, pfad]) => { const r = RECHT[pfad.slice(pfad.lastIndexOf('/') + 1)]; return !r || vorabOffen(r, leitung) })
/** Les demandes d'avance que le serveur ne refusera pas pour une clé éteinte. `an(clé)` : la carte de l'app. */
//  24.12 (Z1) : die Köpfe der Dokumente nicht mehr im Voraus, sobald die App nach dem fragt, was sich seit ihrer Kopie geändert hat (perf:start_lesen_1223, lib/dokument/koepfe.js) :
//  im Voraus geholt käme die ganze Liste (2 bis 8 MB), und niemand nähme sie. AUS: dieselbe Frage wie immer, sie darf vorausgehen.
const GANZE_KOEPFE = 'dokumente_koepfe_stand_seit', SEIT_SCHALTER = 'perf:start_lesen_1223'
export const nurOffene = (rufe, an) => rufe.filter(([, pfad]) => { const m = /\/rpc\/([a-z0-9_]+)$/.exec(pfad); if (m && m[1] === GANZE_KOEPFE) return !an(SEIT_SCHALTER); return !m || !TOR[m[1]] || TOR[m[1]].every((k) => an(k)) })
