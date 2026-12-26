// ============================================================
//  HOTFIX 30.11.2026 · B6bis-2 ③ — LA GARDE DES LECTEURS DE state:wa.
//  Depuis B6bis (β), state:wa porte des clés « <tag>#<maId> » → { am, s: [sid] } à côté des clés
//  « <tag>_<nom> » → heure. Chaque fichier (src, scripts, supabase ; hors bancs et hors modules/lohn) qui nomme
//  state:wa ou waState est CLASSÉ ici, avec le nombre de ses lignes qui les nomment. Un fichier nouveau, ou une
//  ligne de plus ou de moins dans un fichier classé, rougit ce banc : le lecteur se relit, puis se (re)classe.
//  Classes :
//    nennt  — nomme la clé ou passe la carte (liste, droit, registre, libellé, commentaire, prop) : ne lit pas la valeur ;
//    nom    — lit par la clé par nom (« <tag>_<nom> », préfixe « <tag>_ », dernier « _ ») : une clé « # » n'y entre jamais ;
//    objet  — lit la clé « # » et son objet { am, s } (waMaIdGesendet / waMaIdWoche / SQL 960000, 960100) ;
//    ganz   — prend la valeur entière, opaque (copie, sauvegarde, remise, JSON) : la clé « # » voyage avec ;
//    filtre — parcourt toutes les clés et écarte « # » explicitement (^[^_#]+#) ;
//    casse  — casse : dit comment, et qui le reprend.
//  Fonctionnel : b6bis-wa-leser-pglite.test.js (lecteurs JS et SQL nourris d'une carte avec clés « # »).
// ============================================================
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import { istPaie } from "../../../scripts/paie-garde.mjs";
import process from "node:process";
import { describe, it, expect } from "vitest";

const RE = /state:wa(?![_a-zA-Z0-9])|\bwaState\b/;
const ROOT = process.cwd();
function scan() {
  const out = {};
  const lauf = (d) => {
    for (const n of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
      const p = path.posix.join(d, n.name);
      if (n.isDirectory()) { if (n.name === "node_modules" || n.name === "__tests__" || p === "src/modules/lohn") continue; lauf(p); continue; }
      if (!/\.(js|jsx|mjs|sql|ts)$/.test(n.name) || /\.test\./.test(n.name)) continue;
      if (istPaie(p) || /lohn/i.test(p)) continue;   // K-TOUT-4a (20.12) : la paie n'est jamais ouverte (règle de scripts/bank-wache.mjs) ; aucun fichier classé n'en est
      const z = fs.readFileSync(path.join(ROOT, p), "utf8").split("\n").filter((l) => RE.test(l)).length;
      if (z) out[p] = z;
    }
  };
  for (const d of ["src", "scripts", "supabase"]) lauf(d);
  return out;
}

/** fichier → [lignes qui nomment state:wa/waState, classe, comment] */
export const LESER = {
  // ---- client : src -------------------------------------------------------------------------------------
  /* 24.12. (JOSAN HANDELN 12) : 36 → 37, le montage de Josan chez le Mitarbeiter passe la valeur à schichtFreigegeben, comme sa carte */ "src/legacy/App.jsx": [37, "nom", "23.12 (A1) : waState passé en prop à BaustelleKarte ; Z5 23.12 : + 1 ligne, passe state:wa et sa porte d'écriture à ErsatzKetteHost (envoi du plan au remplaçant), aucune clé lue ; S5-LAGE (23.12, josan:zwilling_eins_1223) : l.19573 schichtFreigegeben, le même appel que l.19790/19962 (session MA : objet par sitzungsMaId, ②), pour la bande du Mitarbeiter ; 22.12 (planspiel:plan_konzept_1222) : waState passé en prop à handFensterMelden (« Übernehmen », hand/handgriffe/plan.js, classé), qui ne lit rien ici ; l.13065 (couche F5B, Z1 13.12 ; M11 : version HF3) : waState passé en prop à ZwVh.ZwillingWaErinnerung (avec eins et best.statusVon de l'écran), qui ne lit rien lui-même ; l.1137 waGeladen → schluesselKarteNormalisieren (filtre, format.js:138) ; l.1964 setWaState : diff par clé (!==), les objets « # » gardés par référence ; l.3050 karteUmhaengen (nom) ; l.4351/6389/7237/9085/12874/12973/13083 par la clé par nom ou waPersonGesendet ; l.8882/8908 (couche L1PLAN, posée dans l'arbre par L1 v2, 269870688c) : schichtFreigegeben AVEC maId (m2.id / id) puis wocheAnMaIdGesendet — objet (hier : SANS maId, par le nom) ; l.19537 weltFuerMa (objet, zellUrteil δ) ; l.19790/19915/19962/20006 schichtFreigegeben (session MA : objet par sitzungsMaId, ②) ; l.12868 planAnAlleSenden écrit « # » ; l.13024 envoi individuel AUS : clé par nom seule (patch ④, docs/einsatzsteuerung/B6BIS-APP-PATCH.md) ; le reste : props"],
  "src/data/kvLeseQuellen.js": [1, "nennt", "registre de lecture « wa » (eigen, wochenplan_versand) : sous read_from[\"kvs:wa\"] = \"tables\" (prod 24.11) la porte recompose les clés par nom depuis wochenplan_versand et y FUSIONNE les clés « # » du KV (20261130180000 ; hier « casse » : perdues depuis 960200)"],
  "src/data/kvSpiegelKv4.js": [1, "nennt", "registre du miroir"],
  "supabase/functions/ks-schaetz-waechter/rechner.gen.js": [1, "nennt", "24.12. (K7) : paquet bâti par script ; la clé dans les registres de lecture de src/data (kvLeseQuellen, kvSpiegelKv4), ne lit pas la valeur"],
  "src/lib/backup.js": [3, "ganz", "liste des clés sauvegardées, valeur entière ; défaut {}"],
  "src/lib/baustelleCascade.js": [2, "ganz", "lue (LESE_KEYS), plus écrite (07.11) : rien à recaler"],
  "src/lib/bugs947/umbenennen.js": [3, "nom", "karteUmhaengen : dernier « _ », suffixe = nom ; « <tag>#<maId> » n'a pas de « _ » (une maId à « _ » : suffixe ≠ nom)"],
  "src/lib/dates.js": [1, "nennt", "commentaire"],
  "src/lib/demoData.js": [1, "nom", "démo : écrit des clés par nom"],
  "src/lib/dispo/kw41Loeschplan.js": [4, "nom", "efface par préfixe « <tag>_ » ET, pour la famille « _ », « <tag># » (L1 30.11, l.73 raute + l.261) : la clé « <tag>#<maId> » part avec la semaine, plus orpheline (hier : limite signalée) ; ne lit pas la valeur — M9, fusion b6bis-l1-garde"],
  "src/lib/dispo/wocheUmschluesseln.js": [2, "nom", "PERSONEN_FAMILIEN : recale « <tag>_… » ; la clé « # » porte des sid (stables) : rien à recaler"],
  "src/lib/echtzeitKarte.js": [1, "nennt", "carte temps réel (fichier fabriqué)"],
  "src/lib/fehlerZaehler.js": [1, "nennt", "KV_PRAEFIXE : liste des noms de clé du compteur d'erreurs client (train50) ; ne lit pas la valeur"],
  "src/lib/format.js": [1, "filtre", "schluesselKarteNormalisieren l.138 : écarte ^[^_#]+# (M9 B6bis-2) ; hier une maId à « _ » était coupée et minusculée"],
  "src/modules/ketten/ersatzPlanSenden1223.js": [3, "objet", "Z5 23.12 (ketten:ersatz_plan_senden_1223) : state:wa ENTIÈRE → zelleBestaetigbar avec pi (planSenden.js, clé « # » lue par waMaIdGesendet) ; l'envoi lui-même est planAnAlleSenden"],
  "src/modules/ketten/components/ErsatzKetteHost.jsx": [1, "objet", "Z5 23.12 : passe state:wa ENTIÈRE à ersatzSendeLage ; aucune clé lue"],
  "src/lib/ketten/repository.js": [2, "objet", "l.1305-1306 ersatzSiehtSchicht (L1 30.11, sous ketten:bestaetigung_nach_senden_1130) : state:wa ENTIÈRE → zelleBestaetigbar (planSenden.js) avec pi : la clé « # » lue par waMaIdGesendet (typeof object, Array.isArray(s), sid du jour) ; sinon la clé par nom (wKey) — M9, fusion b6bis-l1-garde"],
  "src/lib/kollisionsText.js": [1, "nennt", "libellé"],
  "src/lib/kvEigen.js": [1, "nennt", "liste des clés à part MA"],
  "src/lib/ladeplan.js": [1, "nennt", "défaut {}"],
  "src/lib/storage.js": [1, "nennt", "commentaire (valeurs aux lignes simples) ; lignes par clé : l'objet est une ligne"],
  "src/lib/umzug/d6Ziele.js": [1, "nennt", "registre D6"],
  "src/lib/vernetzung/pontDomaenen/plan.js": [1, "nennt", "LOT 59 (18.12, pont) : libellé de la table PLAN_NICHT (« App.jsx (state:wa) ») ; ne lit pas la valeur"],
  "src/modules/bestaetigung/components/UnbestaetigtBoard.jsx": [4, "nom", "useUnbestaetigt (rueck.js) ; frei(n) = schichtFreigegeben sans maId (session Dispo)"],
  "src/modules/bestaetigung/hooks.js": [3, "nom", "useUnbestaetigt → rueck.js"],
  "src/modules/bestaetigung/logic.js": [3, "objet", "l.614-617 wocheAnMaIdGesendet (L1 30.11) : lit « <tag>#<maId> » et son objet { am, s } — typeof object, Array.isArray(s), s non vide, am string (même lecture que waMaIdWoche) ; l.612 commentaire — M9, fusion b6bis-l1-garde"],
  "src/modules/bestaetigung/namenUmhaengen.js": [1, "nennt", "commentaire"],
  "src/modules/bestaetigung/planTor.js": [2, "objet", "maSichtWoche : weltFuerMa sur state:wa entière (zellUrteil δ)"],
  "src/modules/bestaetigung/rueck.js": [3, "nom", "l.92 waState[wKey] puis new Date(…) : la clé par nom seule"],
  "src/modules/bestaetigung/verdiktSetter.js": [1, "nennt", "commentaire"],
  "src/modules/planspiel1215/host/plan1222/hand/handgriffe/plan.js": [8, "ganz", "24.12 (Z3) : + 1 ligne, le nom de la clé dans `schluessel` (planSenden), pour ne dire « Gesendet » que si rien n'attend plus sur l'appareil ; aucune clé lue ; 23.12 (h96e) : `vorschau` passe la même prop à la même lage(), pour nommer qui recevra le plan après les pas d'avant ; aucune clé lue ; PLAN 22.12 (planspiel:plan_konzept_1222) : « Übernehmen » passe la prop waState du Wochenplan telle quelle à planSenden (geste de l'app) ; aucune clé lue ici"],
  "src/modules/zwillingRegler/verhalten/AppZwilling.jsx": [9, "objet", "Z1 F5b (13.12, clé zwilling:modul_verhalten_1213, 16f992bc92/e06d4f65a4) : PlanAblaufInnen lit state:wa ENTIÈRE (l.94, sGet, rien écrit) ou la prop waState, et la passe telle quelle à planAblaufBefund (planZwilling.js) ; ne lit aucune clé elle-même — l.87 commentaire, l.89/100/102/106/120/121/123 prop"],
  "src/modules/zwillingRegler/verhalten/planZwilling.js": [10, "objet", "Z1 F5b (13.12, e06d4f65a4) : gesendetAm (l.77-83) lit la clé par nom wKey(tag, nom) (heure, Date.parse), puis la clé « <tag>#<maId> » seulement par wocheAnMaIdGesendet (bestaetigung/logic.js) et son .am ; jamais une clé « # » comme heure — autres lignes : commentaires et paramètre"],
  "src/modules/zwillingRegler/verhalten/bestaetigungRisiko.js": [7, "nom", "Z1 fix 5 (13.12, clé zwilling:modul_verhalten_1213) : l.9 commentaire ; antwortGewohnheit lit waState[`<tag>_<nom>`] (heure d'envoi des semaines PASSÉES, par le nom seul, comme rueck.js) pour l'habitude de réponse ; paramètres transmis"],
  "src/modules/zwillingRegler/verhalten/useBestaetigungRisiko.js": [3, "nom", "Z1 fix 5 : transmet waState (prop du board) à risikoBild ; ne lit pas lui-même"],
  "src/modules/zwillingRegler/verhalten/WaErinnerung.jsx": [6, "nom", "Z1 HF3 annexe 5 (13.12, clé zwilling:modul_verhalten_1213) : prop waState transmise à erinnerungsPlan et à ohnePlan (O4, 23.12) ; ne lit pas lui-même"],
  "src/modules/zwillingRegler/verhalten/erinnerungZeitpunkt.js": [9, "objet", "Z1 HF3 annexe 5 : transmet waState à antwortGewohnheit (bestaetigungRisiko.js, clé par nom « <tag>_<nom> », semaines passées) ; O4 (23.12) : gesendetAm (planZwilling.js) juge la semaine affichée par le nom, puis par « <tag>#<maId> »"],
  "src/modules/bestaetigung/zurueckGlocke.js": [2, "objet", "l.78-79 (L1 30.11) : schichtFreigegeben AVEC la maId de la case (waMaIdWoche, objet) OU wocheAnMaIdGesendet (logic.js, objet) ; hier l.68 par le nom seul, sans maId (« non aligné, signalé ») : L1 l'aligne — M9, fusion b6bis-l1-garde"],
  "src/modules/demo/global.js": [1, "nennt", "liste démo"],
  "src/modules/diagnose/components/DiagnoseView.jsx": [1, "nom", "useUnbestaetigt → rueck.js"],
  "src/modules/durchfuehrung/repository.js": [1, "objet", "l.463 glockeFuerMaGesendet + maId (②)"],
  "src/modules/einsatzsteuerung/aviseNurOffen.js": [1, "nennt", "commentaire"],
  "src/modules/einsatzsteuerung/components/BaustelleKarte.jsx": [2, "nom", "23.12 (A1, baustelle:karte_1223) : letzterVersand (préfixe « <tag>_ », typeof string), la semaine est-elle déjà partie ; ne rend aucune clé"],
  "src/modules/einsatzsteuerung/components/PlanSendenKnopf.jsx": [13, "nom", "26.12. (JUMEAU-2, planung:zusage_folgt_1226, relu) : + 1 ligne, la carte passe en `anstoss` à ZusagenNachziehen, seulement pour relire quand elle change ; planSendenLage / letzterVersand (préfixe « <tag>_ », typeof string) / planAnAlleSenden"],
  "src/modules/einsatzsteuerung/personen.js": [1, "nennt", "commentaire"],
  "src/modules/einsatzsteuerung/planSenden.js": [58, "objet", "23.12 (A1) : + 1 ligne, les destinataires calculés avant la question « Nachweis abgelaufen » passent state:wa ENTIÈRE à planSendenLage ; écrit « # » (waMaIdEintraege) ; lit par waMaIdGesendet / waMaIdWoche (zellUrteil, zelleBestaetigbar, schichtFreigegeben, glockeFuerMaGesendet) ; le reste par la clé par nom ou le préfixe « <tag>_ » (nichtGesendeteSchichten, waZelleGesendet, letzterVersand, waPersonGesendet) ; waSicht copie la carte"],
  "src/modules/einsatzsteuerung/planStille.js": [3, "nom", "offeneEmpfaenger : ws[wKey]"],
  "src/modules/koordination/components/GfAbteilungLeiste.jsx": [2, "nennt", "prop → GfCockpit"],
  "src/modules/koordination/components/GfCockpit.jsx": [5, "nom", "useUnbestaetigt → rueck.js"],
  "src/modules/koordination/components/TeamleiterBereich.jsx": [1, "nennt", "commentaire"],
  "src/modules/ma-design/seedPalette.js": [1, "nom", "palette : écrit des clés par nom"],
  "src/modules/maDesign2/seedPalette.plan.js": [1, "nom", "palette : écrit des clés par nom"],
  "src/lib/v2Zufuhr.js": [3, "objet", "22.12 (réunion h94, fix:planspiel_plan_stand_1222) : v2PlanVersandLaden donne state:wa et wa_ohne tels quels aux juges de planSenden.js (waSicht, waZelleGesendet, nichtGesendeteSchichten : maId comprise) ; seul, « au moins un envoi » par le préfixe « <tag>_ »"],
  "src/modules/planspiel1215/host/plan1222/stunde/anschluss.js": [2, "nennt", "22.12 : versandLesen lit state:wa et la passe telle quelle à totzeit.js"],
  "src/modules/planspiel1215/host/plan1222/stunde/stand.js": [1, "nennt", "22.12 : commentaire (paramètre wa)"],
  "src/modules/planspiel1215/host/plan1222/stunde/totzeit.js": [1, "objet", "22.12 : zeitVon lit « <tag>#<maId> » par son .am ET la clé par nom (wKeySuchen) par Date.parse ; jamais une clé « # » comme heure"],
  "src/modules/planspiel1215/host/plan1222/ville-module-planung/module.js": [4, "objet", "22.12 (planspiel:ville_module_planung_1222) : passe b.wa tel quel à planAblaufBefund, unbestaetigteZeilen, risikoBild et erinnerungsPlan (lecteurs classés) ; ne lit aucune clé lui-même"],
  "src/modules/planspiel1215/host/plan1222/ville-module-planung/quellen.js": [2, "nennt", "22.12 : lit state:wa entière et la rend à module.js ; l'autre ligne est son nom allemand"],
  "src/modules/planspiel1215/host/planStand1222.js": [1, "nennt", "22.12 : commentaire (v2PlanVersandLaden)"],
  "src/modules/v2/ansicht/zeit/listeVersand1221.js": [1, "nennt", "22.12 : commentaire"],
  "scripts/c2-nicht-gelesen/weltKomplett.mjs": [1, "nom", "22.12 : monde inventé du banc, écrit des clés par nom ; ne lit pas"],
  "src/modules/planspiel1215/host/plan1222/ville-module-planung/inventar.js": [1, "nennt", "22.12 : liste des sources du module (nom allemand et clé) ; ne lit pas la valeur"],
  "src/modules/planspiel1215/lesen/klingel.js": [1, "nennt", "22.12 : liste des clés dont un changement fait relire la Lage ; ne lit pas la valeur"],
  "src/modules/planspielFassung/direkt/teile/graph.js": [2, "nennt", "23.12 (direct, Teil graph) : lit state:wa entière et la passe telle quelle à standBauen (plan1222/stunde, totzeit.js classé) ; la seconde ligne la nomme dans `tabellen`"],
  "src/modules/planspielFassung/direkt/teile/appstand.js": [1, "nennt", "23.12 (direct) : liste des clés dont un changement fait relire l'état de l'app ; ne lit pas la valeur"],
  "src/modules/planspielFassung/direkt/teile/woche.js": [1, "nennt", "23.12 (direct) : liste des clés dont un changement fait relire la semaine ; ne lit pas la valeur"],
  "src/modules/planspielFassung/direkt/bauer/ged.js": [1, "nennt", "23.12 : commentaire"],
  "src/modules/planspiel1215/host/innenW3Lesen1222.js": [2, "objet", "23.12 : lit state:wa entière et la passe telle quelle à unbestaetigteZeilen (lecteur classé) ; ne lit aucune clé lui-même"],
  // ---- scripts --------------------------------------------------------------------------------------------
  "scripts/rechte/zurueck-auf-27-10.mjs": [1, "nennt", "liste"],
  "scripts/v10/balayage/excel-import-zuruecknehmen.mjs": [3, "nom", "SIDECAR_MAP_KEYS : retire « <tag>_… » ET « <tag>#… » (L1 30.11, l.229) : la clé « # » part avec la semaine retirée, plus orpheline (hier : limite signalée) ; ne lit pas la valeur — M9, fusion b6bis-l1-garde"],
  "scripts/v10/balayage/reset-september.mjs": [2, "nom", "par le nom (minuscules)"],
  "scripts/v10/balayage/staging-sol.mjs": [1, "nennt", "liste"],
  "scripts/v10/balayage/zeugen-wiederherstellen.mjs": [5, "nom", "tranche par clé de NOM (marker) : « # » ignorée"],
  "scripts/v10/lauf4/banc/pruefer.mjs": [2, "nom", "glockeFuerMaGesendet sans maId : la règle par nom"],
  "scripts/v10/lauf4/kontrollen.mjs": [1, "nennt", "texte de contrôle"],
  "scripts/v10/oeil/r08-a6-nettoyage-urgence.mjs": [5, "ganz", "sonde : lit et parse la valeur entière"],
  "scripts/v10/oeil/r08-a6-repetition-probe.mjs": [2, "ganz", "sonde : lit la valeur entière"],
  "scripts/v10/oeil/r08-phantomkarte-probe.mjs": [3, "ganz", "sonde : lit la valeur entière"],
  "scripts/v10/reparatur/20261107-kw45-wa-wiederherstellen.sql": [7, "nom", "réparation unique KW45 : clés par nom (|| patch, ?&)"],
  // ---- serveur : supabase/migrations (la DERNIÈRE définition fait foi) -------------------------------------------
  "supabase/migrations/20260912210000_verwaltung_personal_notation_prozesstabellen.sql": [5, "nom", "uebernahme_verf_wa_psaq_showroom (reprise unique du 12.09) : « continue when position('_') = 0 » ; une maId à « _ » ferait lever le cast ::timestamptz — non rejouée"],
  "supabase/migrations/20261016090000_bugs947_001_app_state_rechte_serverseitig.sql": [1, "nennt", "droits"],
  "supabase/migrations/20261027010700_kvs_wa.sql": [5, "filtre", "kvs_wa / kvs_wa_paritaet : remplacés par 960200 / 960300 (filtre ^[^_#]+#)"],
  "supabase/migrations/20261027035900_w4_rls_schreiben_eigene_eintraege.sql": [1, "nennt", "droits"],
  "supabase/migrations/20261027060000_w4_kv_lesen_tabellen.sql": [1, "nennt", "kv_lese_quellen « wa » : recomposition par wochenplan_versand sous kvs:wa = tables ; les clés « # » y sont fusionnées depuis le KV par 20261130180000 (hier « casse »)"],
  "supabase/migrations/20261029110100_r33_mitarbeiter_umbenennen.sql": [2, "nom", "r33_umbenennen_karte forme « tag » : dernier « _ »"],
  "supabase/migrations/20261031160100_c15_e16_ma_lesung_dispo_interna.sql": [1, "nennt", "commentaire"],
  "supabase/migrations/20261031510000_umzug_d6_zeilen_ziele.sql": [4, "nennt", "registre D6"],
  "supabase/migrations/20261103180000_s1_lesen_schreiben_schliessen.sql": [1, "nennt", "droits"],
  "supabase/migrations/20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql": [5, "nennt", "projecteur wkarte (dernière définition : 960100, objet)"],
  "supabase/migrations/20261106120500_droits_fuites_b2_verwaltung_medizin.sql": [1, "nennt", "liste"],
  "supabase/migrations/20261106120600_lauf4_bestaetigung_erinnerung.sql": [7, "nom", "bestaetigung_erinnern : jsonb_typeof objet, puis bestaetigung_offen (p_wa ->> wk, kv_ts)"],
  "supabase/migrations/20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql": [4, "nom", "bestaetigung_erinnern (dernière déf.) : filtre « ohne: », bestaetigung_offen_anwesend (p_wa ->> wk)"],
  "supabase/migrations/20261106150600_hotfix_schicht_woche_bestaetigen_nur_gesendet.sql": [4, "nom", "schicht_sicht_fuer_ma : v_wa ? '<tag>_<nk>' puis ->>::timestamptz"],
  "supabase/migrations/20261107138000_hotfix_plansenden_kopie_richter.sql": [2, "nom", "idem (dernière déf. : 433810)"],
  "supabase/migrations/20261107180100_ps03_einsatzplanung_bestaetigung_erinnerung.sql": [3, "nom", "bestaetigung_einsatzplanung_erinnern : idem"],
  "supabase/migrations/20261108100100_kv_droits_schreibregeln.sql": [1, "nennt", "règle d'écriture « norm »"],
  "supabase/migrations/20261111111950_lot_l_stunden_schreiben_nicht_mit_plan_write_allein.sql": [6, "nennt", "droits (paie, lu : ne lit pas la valeur)"],
  "supabase/migrations/20261111111960_lot_l_stunden_wa_bleibt_dem_ln_manager.sql": [6, "nennt", "droits (paie, lu : ne lit pas la valeur)"],
  "supabase/migrations/20261111310000_f30_umbenennen_rueckmeldungen_faelle_erinner.sql": [1, "nom", "renommage forme « tag »"],
  "supabase/migrations/20261111429500_aus06_lesbar_ohne_else.sql": [1, "nennt", "liste"],
  "supabase/migrations/20261112418520_ba09_umbenennen_warueck_verwaltung.sql": [1, "nom", "renommage forme « tag »"],
  "supabase/migrations/20261113432940_lauf4_wa_ohne_schluessel.sql": [6, "nennt", "droits de state:wa_ohne"],
  "supabase/migrations/20261113432950_d5_wa_ohne_umbenennen.sql": [2, "nom", "mitarbeiter_umbenennen (dernière déf.) : r33_umbenennen_karte forme « tag »"],
  "supabase/migrations/20261113433300_lot_l_stunden_eigene_fiche_wie_mitarbeiter.sql": [4, "nennt", "stunden_fiche_eigen (paie, lu) : droits par clé, ne lit pas la valeur"],
  "supabase/migrations/20261113433655_b6_schichten_unversendet_projektion.sql": [5, "nom", "B6 d'origine (dernière déf. : 960000, objet)"],
  "supabase/migrations/20261113433810_p89_schicht_sicht_pro_zelle.sql": [3, "nom", "schicht_sicht_fuer_ma (dernière déf.)"],
  "supabase/migrations/20261116140100_hf2_wa_ohne_lese_rest.sql": [4, "nennt", "lecture de state:wa_ohne"],
  "supabase/migrations/20261119141500_hf_conf2_maid_schreiben.sql": [1, "nennt", "commentaire"],
  "supabase/migrations/20261122100000_sakra_grund_neutral.sql": [1, "nennt", "commentaire"],
  "supabase/migrations/20261122200000_hf_homonym_server_lesen_recale.sql": [2, "nennt", "commentaire"],
  "supabase/migrations/20261123110000_homonym_conf2_fusion.sql": [1, "nennt", "commentaire"],
  "supabase/migrations/20261128090000_hotfix_a22_homonym_nur_aktive.sql": [1, "nennt", "commentaire"],
  "supabase/migrations/20261128230000_bestaetigung_erinnerung_nur_aktive.sql": [2, "nom", "bestaetigung_offen (dernière déf.) : p_wa ->> wk, kv_ts ; jsonb_each_text filtré « ohne: »"],
  "supabase/migrations/20261129901800_hf_b6_woche_gesendet_per_zellname.sql": [3, "nom", "B6 par nom de case (dernière déf. : 960000)"],
  "supabase/migrations/20261129950000_hf_bestaetigung_vorbei_neue_fassung.sql": [1, "nennt", "commentaire"],
  "supabase/migrations/20261129960000_hf_b6bis_woche_gesendet_per_maid.sql": [3, "objet", "app_state_b6_woche_sichtbar : v_wa -> '<tag>#<maid>'"],
  "supabase/migrations/20261129960100_hf_b6bis_wkarte_maid_schluessel.sql": [2, "objet", "app_state_ma_wkarte_sicht : rend SES clés « # »"],
  "supabase/migrations/20261129960200_hf_b6bis_kvs_wa_ohne_maid.sql": [1, "filtre", "kvs_wa : continue when ^[^_#]+#"],
  "supabase/migrations/20261129960300_hf_b6bis_kvs_wa_paritaet_ohne_maid.sql": [5, "filtre", "kvs_wa_paritaet : kv sans « # », fehler_24h sans leur empreinte"],
  "supabase/migrations/20261130040000_client_fehler_zaehler.sql": [1, "nennt", "liste des noms de clé du compteur d'erreurs client (train50) ; ne lit pas la valeur"],
  "supabase/migrations/20261130180000_hf_b6bis_kv_tabellen_lesen_maid.sql": [6, "filtre", "kv_tabellen_lesen (branche tables, domaine wa) : clés par nom des tables, clés ^[^_#]+# du KV telles quelles"],
  "supabase/migrations/20261130198600_g4fix_glocke_neues_senden.sql": [5, "nom", "G4-fix : bestaetigung_erinnern et bestaetigung_einsatzplanung_erinnern re-émis (dernière déf.) — lecture de state:wa inchangée (corps de 150200 / 180100, + « gesendet » dans daten)"], "supabase/migrations/20261217120600_vernetzung_ereignis.sql": [1, "nennt", "C23 : libellé d'une ligne de données (l.65, « kv:state:wa ») de la table des événements Vernetzung V7 ; ne lit pas la valeur (relu le 17.12)"],
  "supabase/migrations/20261218520000_v2_erinnerung_sofort_l3.sql": [2, "nom", "V2-TERRAIN L3 (18.12, concept:v2_erinnerung_sofort_1218, AUS = rien lu) : déclencheur v2_erinnerung_sofort sur state:conf2 ; l.44 lit state:wa ENTIÈRE comme les ticks G4-fix 20261130198600 (même lecture, même fusion « ohne: » de state:wa_ohne) et la passe au MÊME juge bestaetigung_offen_anwesend (p_wa ->> wk par nom, kv_ts) ; l.14 commentaire. Fonction SECURITY DEFINER, exécution retirée à public/anon/authenticated : ne rend rien, ne pose aucune cloche, ne fait que poser zurueckgezogen_am sur les rappels de confirmation devenus sans objet — aucune donnée d'un MA montrée à un autre"],
  "supabase/migrations/20261223304000_josan_wachen_fakten_1223.sql": [2, "nom", "S2-HANDELN (23.12, josan:zwilling_eins_1223 AUS ; écrite, non posée) : l.33 nomme les clés d'une veille ; l.111 josan_wache_antworten lit state:wa ENTIÈRE, fusionne « ohne: » comme 20261130198600 et la passe au MÊME juge bestaetigung_offen (p_wa par nom). SECURITY DEFINER, exécution retirée à tous ; la demande est refusée sans app_state_lesbar(state:conf2) : elle ne rend qu'un nombre et une heure, jamais la réponse d'une personne"],
  "src/modules/notifications/maZiel.js": [1, "nennt", "MA-1 (24.12) : la clé est demandée à la relecture de l'app au clic sur la cloche du soir ; la valeur n'est pas lue ici"],
  "supabase/migrations/20261224009400_wily_abend_schicht_1224.sql": [1, "nom", "MA-1 (24.12, message du soir de Wily) : josan_abend_schicht lit la clé « <semaine>_<nom> » de la personne ou « <semaine>#<maId> » ; le jour est cherché par maId, le nom ne sert que si la carte n'a pas d'id"],
  "supabase/migrations/20261219506301_v2_erinnerung_version_server.sql": [1, "nom", "L3-version (053564a1ea, écrite, non appliquée ; K-TOUT-4a 20.12 classée) : redéfinit v2_erinnerung_sofort — l.76 lit state:wa ENTIÈRE comme 20261218520000, filtre « ohne: » (l.86), la passe au MÊME juge bestaetigung_offen_anwesend (p_wa ->> wk par nom) ; clé AN : une réponse sur une version dépassée ne compte pas"],
  "supabase/rollback/20261123110000_homonym_conf2_fusion_inverse.sql": [1, "nennt", "inverse (commentaire)"],
  "supabase/rollback/20261129960000_hf_b6bis_woche_gesendet_per_maid_inverse.sql": [2, "nom", "inverse : B6 par nom (JAMAIS JOUÉ D'OFFICE)"],
  "supabase/rollback/20261129960100_hf_b6bis_wkarte_maid_schluessel_inverse.sql": [1, "nennt", "inverse (JAMAIS JOUÉ D'OFFICE)"],
  "supabase/rollback/20261129960300_hf_b6bis_kvs_wa_paritaet_ohne_maid_inverse.sql": [1, "nennt", "inverse : la parité d'avant (JAMAIS JOUÉ D'OFFICE)"],
  "src/lib/zwilling/loesen/beweis-leser.js": [2, "nom", "25.12. (COORD, relu) : la preuve après l’appui (SMART-3) lit state:wa entière et la passe à schichtFreigegeben / au juge des Zusagen, comme u-plan-tueren.js ; n’interprète aucune clé, n’écrit rien"],
  "src/lib/zwilling/loesen/u-plan-tueren.js": [1, "nom", "25.12. (Z1, relu) : passe state:wa entière à schichtFreigegeben avec le nom ET le maId, le même appel que legacy/App.jsx ; n'interprète aucune clé"],
  "supabase/functions/zwilling-ersatz/rechner.gen.js": [3, "objet", "25.12. (LOTS-RESTES, relu) : fichier ERZEUGT ; deux lignes de listes de noms, et la lecture de lib/ketten/repository.js (ersatzSiehtSchicht) mise en paquet : state:wa ENTIÈRE → zelleBestaetigbar avec pi, la clé « # » lue par waMaIdGesendet"],
  "scripts/zwilling-loest-1224/welt-ursachen.mjs": [1, "nennt", "25.12. (Z3, relu) : un commentaire du monde inventé, aucune lecture"],
  "supabase/functions/zwilling-nacht/rechner.gen.js": [2, "nennt", "25.12. (LOTS-RESTES, relu) : fichier ERZEUGT (scripts/zwilling-nacht-buendel-1224.mjs), deux longues lignes : les listes de noms de clés des modules réunis (familles, tables kvs, valeurs vides), aucune valeur lue"],
  "src/modules/planspielFassung/direkt/teile/bau.js": [1, "nennt", "23.12. : la liste des clés dont le Teil dépend (quand relire) ; la valeur est lue par host/planspiel1215, classé à part"],
  "src/modules/zwillingNeu/kern/oeffnungsFenster.js": [1, "nennt", "23.12. (S5-LAGE, josan:zwilling_eins_1223) : liste des clés demandées d'avance en un seul appel ; ne lit pas la valeur, la réponse va telle quelle au lecteur classé qui la redemande"],
  "src/modules/assistent/wissen/fragen-quellen/grund.js": [1, "ganz", "26.12. (Z0 k9, relu) : planWa lit la valeur entière et la passe telle quelle au lecteur « Plan verschickt » (leser/einsatz.js) ; aucune clé n'est interprétée ici, rien d'écrit"],
  "src/lib/assistent/wissen/fragen/leser/einsatz.js": [1, "nom", "26.12. (Z0 k9, relu) : la ligne comptée est un commentaire ; le lecteur prend planWa[« <tag>_<nom> »] (namensSchluessel), une heure ; une clé « # » n'y entre jamais"],
  "src/modules/assistent/voll1224/geldPlan.js": [3, "ganz", "24.12. (JOSAN HANDELN) : lit la valeur entière et la passe telle quelle à planAnAlleSenden, la porte de l'écran, qui l'écrit ; aucune clé n'est interprétée ici"],
  "src/modules/planspielFassung/direkt/teile/bs_alt.js": [1, "nennt", "23.12. : même liste de clés, même raison"],
  "src/modules/planspielFassung/direkt/teile/entschieden.js": [1, "nennt", "23.12. (h96c) : la liste des clés dont un changement fait relire le Teil ; ne lit pas la valeur"],
  "src/modules/planspielFassung/direkt/teile/kosten.js": [2, "nennt", "23.12. (h96c) : même liste, et le commentaire qui dit pourquoi elle y est ; ne lit pas la valeur"],
  "src/modules/planspielFassung/direkt/teile/profilstand.js": [1, "nennt", "23.12. (h96c) : même liste ; ne lit pas la valeur"],
  "src/modules/planspielFassung/direkt/arbeiter/vorrat.gen.js": [2, "nennt", "23.12. : liste des clés que le moteur direct lit de toute façon à l'ouverture, demandées d'avance ; la valeur passe telle quelle au lecteur (Teile, classés) ; rien n'est interprété ici"],
  "src/modules/planspiel1215/host/plan1222/ville-prognose/fakten.js": [1, "nennt", "23.12. (h97b) : commentaire ; le calcul prend l'heure par minuteVon(wa[tag_personne]), clé exacte, jamais une clé « # »"],
  "src/modules/planspiel1215/host/plan1222/ville-prognose/lesen.js": [2, "nennt", "23.12. (h97b) : lit state:wa entière et la passe à fakten.js ; l'autre ligne est un commentaire"],
  "src/modules/planspielFassung/direkt/gefallen.js": [1, "nennt", "24.12. (JUMEAU-1) : le nom allemand de la clé, pour dire quelle source est tombée ; ne lit pas la valeur"],
  "src/modules/planspielFassung/direkt/hilfe/luecke.js": [1, "nennt", "23.12. (h97b) : le nom allemand de la clé, pour dire ce qui n'a pas été lu"],
  "src/modules/planspielFassung/direkt/teile/raeumePlus.js": [1, "nennt", "23.12. (h97b) : la liste des clés dont un changement fait relire le Teil"],
  "scripts/planspiel-ville-prognose-1222/vergangenheit.mjs": [1, "nom", "23.12. (h97b) : banc, monde inventé : pose des envois dans la banque locale"],
  "src/modules/planspielFassung/direkt/teile/sakra.js": [1, "nennt", "23.12. (h96c) : même liste ; ne lit pas la valeur"],
  "src/modules/planspielFassung/direkt/teile/wirtschaft.js": [1, "nennt", "23.12. (h96c) : même liste ; ne lit pas la valeur"],
  "scripts/ma-arbeit-1223/welt.mjs": [1, "ganz", "23.12. (MA-1) : banc, monde inventé : pose deux réponses dans la banque locale"],
  "scripts/ma-telefon-1223/welt-ma-gross.mjs": [1, "nom", "24.12. (MA-TELEFON) : banc, monde inventé : la clé dans une liste de noms, un an de données inventées dans la banque locale"],
  "scripts/planspiel-direkt-1223/gleich-zeit.mjs": [1, "filtre", "23.12. (h96c) : banc, monde inventé : recule des dates, parcourt toutes les clés et écarte ^[^_#]+#"],
  "scripts/planspiel-direkt-1223/kette-ja-1225.mjs": [2, "filtre", "25.12. (ZWILLING-SMART-4, relu) : banc, monde inventé : parcourt toute la banque locale pour la comparer avant et après, puis écarte state:wa par son motif"],
  "scripts/srv2-schnell/messen17.mjs": [1, "nom", "23.12. (h96f) : banc de vitesse du serveur : la clé dans une liste de noms, seules les durées et l'égalité des réponses sont comparées"],
  "supabase/migrations/20261224018200_zwilling_zeiten_lesen_1225.sql": [3, "filtre", "Z1 25.12 : combien de temps jusqu'à la première réponse ; ne prend que les clés « <tag>_ » dont la valeur est une heure, une clé « # » (objet) n'y entre jamais ; rend des comptes, aucune clé"],
  "supabase/rollback/20261130180000_hf_b6bis_kv_tabellen_lesen_maid_inverse.sql": [1, "nennt", "inverse : la porte de 20261030130400, sans fusion — rendrait « casse » la lecture par tables (JAMAIS JOUÉ D'OFFICE)"],
  "supabase/rollback/20261130198600_g4fix_glocke_neues_senden_inverse.sql": [5, "nom", "inverse G4-fix : les corps de 150200 / 180100 (JAMAIS JOUÉ D'OFFICE)"],
  "supabase/rollback/20261219506301_v2_erinnerung_version_server_inverse.sql": [1, "nom", "inverse de 20261219506301 (053564a1ea) : remet v2_erinnerung_sofort de 20261218520000 — l.18 même lecture de state:wa entière (JAMAIS JOUÉ D'OFFICE)"],
};
/** Lecteurs INDIRECTS (ne nomment pas state:wa : la reçoivent par une liste importée ou un paramètre). */
export const INDIREKT = {
  "scripts/dispo/woche-leeren.mjs": ["nom", /PERSONEN_FAMILIEN/, "ABHAENGIG : les clés des jours vidés sont DITES (motif ^<tag>_\\d+_(\\d)_), jamais écrites"],
  "scripts/dispo/woche-ersetzen.mjs": ["ganz", /schluessel/, "remet une clé entière à une version d'avant : la clé « # » suit la valeur"],
  "src/lib/dispo/wocheLeeren.js": ["nennt", /FAMILIEN|plan:week/, "le plan seulement"],
};
const KLASSEN = new Set(["nennt", "nom", "objet", "ganz", "filtre", "casse"]);

describe("③ la garde : tout lecteur de state:wa est classé", () => {
  it("la liste vivante (src, scripts, supabase ; hors bancs et modules/lohn) est EXACTEMENT la liste classée, ligne pour ligne", () => {
    const ist = scan();
    const neu = Object.keys(ist).filter((f) => !LESER[f]);
    const weg = Object.keys(LESER).filter((f) => !ist[f]);
    const anders = Object.keys(LESER).filter((f) => ist[f] && ist[f] !== LESER[f][0]).map((f) => `${f} : ${ist[f]} lignes (classé : ${LESER[f][0]})`);
    expect(neu, "un lecteur NOUVEAU de state:wa : le lire, le classer").toEqual([]);
    expect(weg, "un lecteur disparu : le retirer de la table").toEqual([]);
    expect(anders, "un lecteur classé a changé : relire ses lignes, puis reclasser").toEqual([]);
  });
  it("chaque entrée a une classe connue et dit comment ; les lecteurs indirects existent et portent encore leur lien", () => {
    for (const [f, [n, k, wie]] of Object.entries(LESER)) {
      expect(KLASSEN.has(k), f).toBe(true);
      expect(n, f).toBeGreaterThan(0);
      expect(String(wie).length, f).toBeGreaterThan(3);
    }
    for (const [f, [k, re]] of Object.entries(INDIREKT)) {
      expect(KLASSEN.has(k), f).toBe(true);
      expect(fs.readFileSync(path.join(ROOT, f), "utf8"), f).toMatch(re);
    }
  });
  it("plus aucun lecteur ne CASSE : la lecture par tables de « wa » (kvLeseQuellen.js, 20261027060000) fusionne les clés « # » depuis 20261130180000", () => {   // hier : ces deux fichiers, « casse »
    expect(Object.entries(LESER).filter(([, [, k]]) => k === "casse").map(([f]) => f).sort())
      .toEqual([]);
  });
});
