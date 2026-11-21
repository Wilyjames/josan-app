# Contrôle des interrupteurs (read_from) — F3 (M8), 2026-11-21T00:07Z

Demande du propriétaire à F3 : « vérifier que tous les interrupteurs sont allumés, sauf ceux que j'ai refusés ».
Lecture seule : `select value from public.app_config where key='read_from'` en production et en staging (21.11 00:03Z), croisé avec les clés lues par le code de la prod (5e218490a6 : analyse Babel de src/ hors bancs, 2 675 fichiers ; migrations SQL sans commentaires ; fonctions Edge). Rien n'a été écrit.

## Chiffres
- Carte de prod : 1 019 clés — 885 allumées (503 « an » + 382 « ein »), 9 « aus », 125 paramètres (kv / dual / tables, valeurs, horodatages). Staging : 1 006 clés.
- Clés lues par le code de prod et NON allumées en prod : 32 (hors paramètres et clés de secours), détaillées ci-dessous.

## 1. Refusées par le propriétaire : toutes éteintes en prod — CONFORME (14)
| clé | prod | staging |
|---|---|---|
| auth:ma_sitzung_id (INTERDITE) | absente | absente |
| gf:cockpit_periode, gf:kachel_nicht_gemessen, gf:profil_v2 | absentes | absentes |
| planung:arbzg_streng | aus | aus |
| josan.arbzg_tor | aus | aus |
| planung:arbzg_nacht, d8:arbzg_zeilen | absentes | absentes |
| planung:arbzg_ausnahme_gf | absente | **an** (sans effet tant que arbzg_streng est aus) |
| ui:responsive_gesamt | aus | aus |
| verlauf:ganz | aus | aus |
| planung:woche_archivieren | aus | aus |
| lohn:urlaub_kuerzung_entscheidung | absente | absente |
| lohn:ist_schritte_schreiben_1117 | absente | absente |
| ma:homonym_kein_namensrueckfall (doit rester AUS) | aus | aus |

## 2. Éteintes en prod SANS être dans la liste des refus du MANDAT (15) — à trancher
| clé | prod | staging | note |
|---|---|---|---|
| kraftstoff:konto_verwaist_1119 | absente | absente | lue par kraftstoff/components/LeitstandBelege.jsx |
| material:miete_ende_projekt_abschluss | absente | absente | lue par material/mieteEndeProjekt.js |
| verwaltung:lesefehler_nicht_planbar | absente | absente | lue par verwaltung/leseFehlerUrteil.js |
| abwesenheit:zurueck_frisch | absente | absente | lue par abwesenheit/luSchalter.js (terrain Urlaub : M3) |
| planung:vertrag_kontingent_sperre_1119 | absente | an | + paramètre planung:vertrag_kontingent_toleranz_1120 : prod absente, staging 15 |
| netz:app_config_wache | absente | an | inventaire du 19.11 : « en dernier et seule » |
| josan.vorwarnen | aus | **ein** | l'inventaire du 19.11 la disait refusée ; elle n'est pas dans la liste du MANDAT ; écart prod / staging |
| ui:responsive_gesamt_fein | absente | absente | n'agit que si ui:responsive_gesamt est allumée (refusée) |
| lohn:ist_durchfuehrung_schreiben_1118 | absente | absente | PAIE (sœur de ist_schritte) |
| lohn:teamleiter_lesen | absente | absente | PAIE |
| lohn_nachweis_festsatz_zeile | absente | absente | PAIE |
| zeit:zf_mineurs | absente | absente | PAIE |
| lohn:zb_team_nur_sakra_1119 | absente | absente | PAIE / Zeitbefund, lue par SQL seulement (20261119130000) |
| schreib_zeile.eventlog | absente | absente | sans effet tant que verlauf:ganz est aus |
| smart.kein_modell | absente | absente | interrupteur d'arrêt : l'allumer COUPE l'appel au modèle ; absente = la fonction marche |

## 3. Allumées aujourd'hui alors qu'un document du 19.11 les disait éteintes exprès (2) — à confirmer
| clé | prod | staging | note |
|---|---|---|---|
| unterkunft:zahlung_monat_fallback | an | an | inventaire du 19.11 § 3 : « refusée (la liste dit unterkunft:zahlung) ». Absente de la liste des refus du MANDAT du 20.11 |
| fuhrpark:bedarf_glocke | an | an | éteinte le 17.11 après une salve de 99 cloches ; rallumée depuis |

## 4. Rien à poser
- « aus » voulu (valeur cible, la copie KV est arrêtée) : notifications:kv, verlauf:kv.
- Clés de secours absentes = fonction active : dokumente:koepfe, verlauf_marke, verlauf_nutzung, ln:unterschrift_server, push:abo_erinnerung, unterkunft:fristen_server, dokumente:fristen_server, unterweisung:fristen_server, bestaetigung:erinnerung_ep_server, ln_ma_digital.

## 5. Écarts staging (allumées en prod, pas au staging) : 20
lohn:ln_versionen_marke_1117 (staging = aus) ; absentes au staging : ui:zentrale_kopf, ui:zentrale_kopf_kompakt, ma:buerotage_anzeige, fuhrpark:fahrzeug_akte, projektierung:abschnitt1_offen, planung:tag_mit_personen_sichtbar_1119, planung:bestaetigte_schicht_schutz_1119, lohn:monat_zu_conf2_durchfuehrung_1118, lohn:sakra_abrechnung_knapp_1118 et 10 clés lohn:*_1117.

## Limites
- Seule la carte read_from est contrôlée (pas les autres lignes d'app_config, ni les droits par profil).
- Une clé lue uniquement par un nom construit à l'exécution peut manquer ; les familles schreib_zeile.*, lies_zeile.*, kvs:* ne sont pas détaillées.
- « Allumée » = la valeur est « an » ou « ein ». L'accord entre la valeur posée et celle que le lecteur attend a été vérifié par fonction de lecture (2 cas douteux relus : ln:ordre_entscheid_ln et perf:ma_heute_wartet, justes) ; les lectures directes de la carte n'ont pas été relues une à une.
- Le déploiement en prod des migrations qui lisent une clé n'est pas vérifié ici.
