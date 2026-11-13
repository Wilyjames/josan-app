# CLASSE C — qui perd quoi (M1.allumage, 13.11)

STAGING SEUL. Rien ne part en prod sans la décision du propriétaire (« un retrait de droit ou de vue s'allume quand le propriétaire le décide »). Valeurs live : toutes ∅ en staging et en prod (Q1), sauf indication.

## C1-LN-droits — STAGING SEUL. Retraits LN et chantier.

| clé | EIN | qui perd quoi | fiche |
|---|---|---|---|
| `dokumente:umlauf_natur` | ein | les lecteurs v_umlauf ne voient plus que « korrektur_angefordert » (fuite fermée) | ln-ordre-umlauf-natur.md |
| `ln.box_manuell_nur_ln` | an | profils hors domaine ln : plus de Box manuell (dépôt LN reste, sans confirmation de période) | ln.box_manuell_nur_ln.md |
| `ln_einreichen_streng` | ein | compte bureau sans fiche MA et sans ln.bearbeiten : plus de dépôt LN hors Sakra | lot-l-sicherheit.md |
| `chantier:foto_eigen` | an | foto:<maId> exige mitarbeiter.write ; foto:d:<email> au seul titulaire ou sonder.vollzugriff | chantier-foto-eigen.md |

## C2-antraege — STAGING SEUL. Retraits Anträge.

| clé | EIN | qui perd quoi | fiche |
|---|---|---|---|
| `antraege.sonstige_tabelle_garde` | ein | Einsatzleiter, Verwaltung : décider/créer décidé un Vorschuss (table) ; Lohn, Admin : retenue sur mois clos | antraege-sonstige-tabelle-garde.md |
| `antraege.tausch_nur_entscheider` | ein | tout profil sans sonder.antrag_tausch : décider un Tausch | antraege-tausch-nur-entscheider.md |
| `antraege.vorschuss_nicht_selbst` | ein | Admin, GF, Lohn : décider SON PROPRE Vorschuss | antraege.vorschuss_nicht_selbst.md |
| `antraege_daten_nur_ansicht` | ein | porteurs de antraege.daten_lesen sans schreiben.antraege : lecture de state:antraege | lot-l-sicherheit.md |
| `komm:antraege_ansicht` | eigene | 8 profils sans vue antr (unterkunft, fahrgemeinschaft, statistiker, kraftstoff, fuhrpark, material, lnb, projektmanager) : ne voient plus que LEURS Anträge | komm-antraege-ansicht.md |
| `datei_name_eindeutig` | ein | MA : son vieil Antrag sans maId n est plus lisible en entier (fichier) jusqu à la maId | lot-l-antraege-eigen-strikt.md |

## C3-vues — STAGING SEUL. Retraits de vue (Verlauf, Personalakte, Statistik, cloches, Bilanz).

| clé | EIN | qui perd quoi | fiche |
|---|---|---|---|
| `verlauf:lohn_verdeckt` | an | tout rôle sans lohn.betraege_lesen : montants de paie masqués dans le Verlauf | verlauf-lohn-verdeckt.md |
| `verlauf:lohnsatz_maske` | an | tout profil sauf Admin, GF, Lohn : taux horaires masqués dans le Verlauf | verlauf-lohnsatz-maske.md |
| `verlauf_richtigstellung_recht` | ein | qui ne lit pas tout le journal : plus de Richtigstellung | lot-l-sicherheit.md |
| `personalakte_datei_folgt` | ein | compte bureau qui connaît la clé sans lire la ligne state:personal… : plus de lecture du fichier | lot-l-sicherheit.md |
| `statistik:regeln_lesen` | ein | tout profil sans statistik.select / regeln.write : 0 ligne (aucun lecteur client) | statistik-regeln-lesen.md |
| `glocke:kraftstoff_geld_buero` | ein | session bureau sans kraftstoff.select ni profil master/chefin/statistiker/lohn/kraftstoff/fuhrpark : cloches Kraftstoff sans montants | glocke-kraftstoff-geld-buero.md |
| `smart.bilanz_lesen_recht` | ein | 11 profils (einsatzleiter, unterkunft, fahrgemeinschaft, statistiker, projektmanager, lohn, kraftstoff, fuhrpark, verwaltung, materialwirtschaft, lnb) : lecture de l instantané Bilanz (aucun écran ne le montrait) | smart-bilanz-lesen-recht.md |

## C4-gestes — STAGING SEUL. Retraits de gestes.

| clé | EIN | qui perd quoi | fiche |
|---|---|---|---|
| `admin.passwort_nur_rechte` | ein | GF : poser un mot de passe sur un compte GF ou Lohn (seul l Admin) | admin-passwort-nur-rechte.md |
| `lo_setzen_nur_schreiber` | ein | qm, teamleiter, statistiker : « übernehmen » ; lohn : « LO setzen » (le serveur refusait déjà l écriture) | lo-setzen-nur-schreiber.md |
| `plan:treffpunkt_nur_uk_kraft` | an | Einsatzleitung, Teamleiter, autres planificateurs : modifier le Treffpunkt (reste master, chefin, unterkunft, kraftstoff) | plan-treffpunkt-nur-uk-kraft.md |
| `stunden_ohne_plan_write` | ein | porteurs de plan.write sans plan.anlegen : écrire les heures (ist, wa, conf, conf2, durchfuehrung, anwesen) | lot-l-sicherheit.md |
| `dispoprofile_fremd_fest` | ein | plus d écriture des dispoprofiles d un autre ; EXECUTE retiré à authenticated | lot-l-sicherheit.md |
| `inaktiv_ohne_identitaet` | ein | compte désactivé avec jeton valide : plus « lui-même » (fiches de paie, documents) | lot-l-sicherheit.md |
| `werksreset.nur_sonderrecht` | ein | werksreset réservé au droit spécial (fiche : « à trancher ») | werksreset-nur-sonderrecht.md |
| `projekte:loeschen-nur-mit-nachtrag` | an | suppression de projet retirée sauf avec Nachtrag (décision du propriétaire 12.11 13:48Z) | projekte-loeschen-nur-mit-nachtrag.md |

## C5-plan-ki — STAGING SEUL. ArbZG strict (T37 + JA4), motif Kraftstoff, homonymes paie, moderation chat, KI coupé.

| clé | EIN | qui perd quoi | fiche |
|---|---|---|---|
| `planung:arbzg_streng` | an | planificateurs : poser une Schicht qui viole l ArbZG (refusée au serveur) | ETAT-CIBLE.json |
| `josan.arbzg_tor` | ein | planificateurs : poser un nom qui viole l ArbZG (refusé avant écriture ; retirer reste permis) | josan-arbzg-tor.md |
| `kraftstoff:motiv_pflicht` | ein | MA et bureau : demande Kraftstoff hors plan SANS motif | kraftstoff-motiv-pflicht.md |
| `lohn.ma_uuid_eindeutig` | ein | deux actifs homonymes : perdent le lien automatique par NOM de la ligne de paie | lohn-ma-uuid-eindeutig.md |
| `chat:tabellen_schutz` | an | appel direct : modifier/retirer le message d un autre (fiche : demander d abord si une modération bureau est voulue) | chat-tabellen-schutz.md |
| `smart.kein_modell` | ein | les 16 profils : plus aucun appel au modèle KI (bouton KI muet) — CH13, décision du propriétaire | smart-kein-modell.md |

## C6-montants-paie — STAGING SEUL. Change un MONTANT de paie : décision du propriétaire.

| clé | EIN | qui perd quoi | fiche |
|---|---|---|---|
| `lohn:bestaetigt_ein_richter` | an | MONTANT : Schichten confirmées sous une ancienne graphie de clé deviennent payées | lohn-bestaetigt-ein-richter.md |
| `lohn:feiertag_stundengenau` | an | MONTANT : heures de nuit sur jour férié comptées à l heure (dès 01.12.2026) | lohn-feiertag-stundengenau.md |
| `lohn:minijob_baustelle_mindest` | an | MONTANT : plancher journalier pour Minijob sur Baustelle | lohn-minijob-baustelle-mindest.md |
| `lohn:urlaub_ohne_vertrag_unbezahlt` | an | MONTANT : Urlaub d un MA sans Vertragsart n est plus payé | lohn-urlaub-ohne-vertrag-unbezahlt.md |
| `lohn_grundlage_ausgleich` | ein | MONTANT affiché : la Lohn-Grundlage inclut le Ausgleich d un mois rouvert | lohn-grundlage-ausgleich.md |

## Déjà tranchés par le propriétaire (d'après les fiches)
- `projekte:loeschen-nur-mit-nachtrag` : décision du 12.11 13:48Z, « la suppression est retirée ».
- `verlauf:lohn_verdeckt` : décision du 12.11 16:5xZ, étendue à tous les rôles sans lohn.betraege_lesen. Les migrations 431350 et 431410 sont posées (Q3).
- `verlauf:lohnsatz_maske` : décision n° 26.

## À trancher en premier (montant ou fonction coupée)
- C6 (5 clés) : change un MONTANT de paie.
- `smart.kein_modell` : coupe le KI pour 16 profils (CH13).
- `chat:tabellen_schutz` : la fiche demande d'abord si une modération bureau est voulue.
- `werksreset.nur_sonderrecht` : la fiche dit « à trancher ».

## Gestes quotidiens (relecture du 13.11 05:33Z, rôles tirés de supabase/baseline/rollenrechte-produktion.json)
Base : DECISIONS 05:05Z (le propriétaire : « tranche selon ta proposition ») et M1 05:29Z (C en prod un lot à la fois, dans l'ordre C1, C3, C4, C5, C2 ; C6 bloqué ; kein_modell NON).
- **À sortir** : `plan:treffpunkt_nur_uk_kraft` (C4). Einsatzleitung et Teamleiter perdent la modification du Treffpunkt. C'est un geste de planification courant, et aucune porte serveur n'offre d'autre chemin.
- **Lecture d'abord** : `ln_einreichen_streng` (C1). `select count(*) from public.event_log e where e.aktion = 'rpc.ln_einreichen' and e.am > now() - interval '60 days'`. Si le compte est > 0, la clé sort.
- **Lecture d'abord** : `stunden_ohne_plan_write` (C4). Rôles avec `plan.write` sans `plan.anlegen` : fuhrpark, kraftstoff, ln_manager, materialwirtschaft. Ils perdent la voie REST des 6 clés d'heures ; ln_manager garde `wa`.
- **Lecture d'abord** : `verlauf_richtigstellung_recht` (C3). `select rolle, count(*) from public.event_log where quelle_key='verlauf' and aktion='eintrag_richtiggestellt' group by 1`.
- **Un autre chemin existe** : `planung:arbzg_streng` et `josan.arbzg_tor` (exception par `sonder.arbzg_ausnahme`, chefin, avec motif) ; `kraftstoff:motiv_pflicht` (choisir un motif dans la liste).
