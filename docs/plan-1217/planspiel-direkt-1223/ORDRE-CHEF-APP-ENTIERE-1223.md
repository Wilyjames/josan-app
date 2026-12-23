# TROISIÈME ORDRE DU CHEF (23.12.2026, 09:05) → COORD4, compte 4 : Projekte, Lohn, Leistungsnachweise automatiques, serveur mail ; audit de TOUTE l'app, côté Mitarbeiter compris ; tout le serveur corrigé et optimisé

**Les mots du Chef, recopiés, dans l'ordre :**
> « Les module projekt et lohn doivent avoir un audit en profondeur et doivent etre completemenzt corrigé a 100%.. »
> « Lautre compte peut egalemnt s en occuper »
> « L automatisation des projets les ln automazique des projets,le serveur mail »
> « l'automatisation des projets, les Leistungsnachweise et le serveur mail. Je c est deja fait öes erreurs et manquement doivent etre corriger »
> « Il doit avoir un audit complet de tt l app..meme cote mitarbeiter..et tt ls erreurs et tt les rouges doivent etre corrigés..l autre compte s en occupe.. »
> « Tout le serveur doit etre corrigé et optimiser »
> « Ce travail-ci, ce n'est pas toi qui dois t'en occuper. Tu partages ça à l'autre compte. »
> « Un audit profond en CSS doit être fait dans l'application et tous les problèmes de CSS doivent être corrigés sur le téléphone comme sur l'ordinateur. »

**Donc : tout ce qui suit est au compte 4.** Le compte 2 garde seulement : la page du Planspiel (vitesse, première page, téléphone), le démarrage de l'app au téléphone, le bandeau « Quelle fehlt », et toutes les poses (staging, puis production).
**« C'est déjà fait »** : ces parties existent. On cherche les erreurs et les manques, on les corrige EN PLACE. On ne recommence rien.

**Ordre d'importance :** ce qui fait mal aujourd'hui en production, puis Projekte et Lohn, puis le reste de l'app. Petits lots, je pose après chaque lot.

---

## Partie A : Projekte, Lohn, LN automatiques, mail (une fenêtre par bloc)

| Bloc | Quoi | Où | Faits de production, lus aujourd'hui (nombres seulement) |
|---|---|---|---|
| **P1-PROJEKTE** | Projekte et Nachträge, LV, Tracker, Soll et Ist, Rechnung, Dokumentation, Machbarkeit | `src/modules/projekte/` (104 fichiers, 17 129 lignes, 200 bancs) ; cahier : `ANFORDERUNGEN-WORTLAUT.md` à partir de la ligne 1552 | les tables `projekte`, `projekt_*` sont vides : tout vit dans l'ancien magasin ; dire si c'est voulu |
| **P2-PROJEKTIERUNG** | Projektierung : lecture Betra et Sipla, Lageplan, Aufstellplan, Dossier, quatre yeux | `src/modules/projektierung/` (187 fichiers, 38 696 lignes, 97 bancs) ; `KONZEPT-PROJEKTIERUNG-2026-11-16.md` | |
| **P3-PROJEKT-AUTO** | L'automatisation des projets | `lib/vernetzung/wirkung/` (domaine projekte), `20261218600000_projekte_deckel.sql` | **`vernetzung:wirkung_projekte_1217` n'est pas allumée en production**, alors que verw, plan, terrain, ln, res, komm, netz, geld et notation le sont : aucun déclencheur des projets ne passe. Dire pourquoi, corriger ce qui manque, puis PRÊT : je l'allume. `vernetzung:wirkung_lohn_1217` n'est pas allumée non plus : ne rien changer sans le oui du Chef |
| **P4-LN-AUTO** | Les Leistungsnachweise des projets, de la Schicht jusqu'à la Rechnung, sans saisie en double | `src/modules/ln/` (141 fichiers, 27 725 lignes, 174 bancs), `planFolger.js`, `projekte/lnVersand/` | `state:ln` : 41 lignes, 14 « hochgeladen », 11 « whatsapp », 6 « geprüft », 1 « abgelehnt », 9 sans état, **aucune « freigegeben »** : la chaîne s'arrête avant la Freigabe, donc rien ne part. 7 pièces nées seules (4 LN le 11.12., 3 Checklisten le 18.12.) : ne rien effacer, le Chef décide |
| **P5-MAIL-LN** | L'envoi des LN par e-mail (Microsoft Graph) et la lecture des retours signés | `supabase/functions/ln-mail/`, `docs/schalter/ln-mail-einrichtung-1204.md` | clé allumée, appel toutes les 10 min, 143 appels en 24 h, tous « 200 » ; 5 projets actifs, 4 avec destinataires, **1 seul avec expéditeur**, 0 avec `plan` ; mail d'essai bon le 12.12. ; 12 passages « gelaufen » du 12.12. au 21.12. ; **0 mail parti depuis toujours**, 0 retour lu. Trouver pourquoi, et l'écran doit DIRE que rien n'est parti et pourquoi, au lieu de « gelaufen » |
| **P6-MAIL-KONTO** | Les mails de connexion : invitation, mot de passe oublié | réglage de connexion Supabase, `admin-accounts`, `supabase/SMTP-BREVO.md`, ordre 335 (`ANFORDERUNGEN-WORTLAUT.md`, ligne 7152) | staging et production : Strato, port 465, expéditeur sur l'ancien domaine ; **ni SPF ni DMARC sur les deux domaines** (relu aujourd'hui) ; le 01.10. le paquet Strato était verrouillé et le Chef avait dit « une autre fois » : c'est maintenant |
| **P7-LOHN** | Lohn entier : heures, suppléments, Feiertag, Urlaub, Krank, AZK, Abzüge, Vorschuss, Abschluss, Export, Nachweis, Abrechnungen | `src/modules/lohn/` (168 fichiers, 28 755 lignes, 397 bancs), `docs/EXT-F2-LOHN.md` | environ 130 clés `lohn` allumées ; tables `lohn_*` presque vides : tout vit dans l'ancien magasin |

**Limites du Lohn et du mail, inchangées :**
- Un calcul ou un montant n'est corrigé qu'avec sa preuve : même mois, avant et après, règle citée, banc rouge puis vert, relu par une deuxième fenêtre. Un mois clos ne change pas. Si une correction change ce qui a déjà été payé : nombre de cas seulement sur le bus, et question au Chef.
- Lexoffice jamais automatique. Le Zwilling ne lit et ne change aucune paie d'une personne.
- **Aucun mail à une vraie personne pendant les essais** : base inventée, ou l'adresse que le Chef donne lui-même. Aucun mot de passe saisi par nous. Ce qui se pose chez l'hébergeur (SPF, DKIM, DMARC, facture, mot de passe) : une page en français simple pour le Chef, ligne par ligne, prête à recopier.

---

## Partie B : audit complet de l'app, tous les profils et le Mitarbeiter

**Méthode, la même pour chaque bloc :** chaque écran, chaque bouton, chaque chiffre, chaque automatisme, pour chaque profil qui y a droit. Trois questions : est-ce juste ? est-ce compréhensible ? est-ce rapide ? Tableau `inventaire/<FENETRE>.md` : défaut, preuve (capture ou banc), correction, preuve après. Deux états : FAIT ou MANQUE. Les anciens audits (`docs/audit-1216/`, `docs/plan-1217/audit/`, `docs/z1-audits/`) disent ce qui restait ouvert ; le code d'aujourd'hui décide.

| Bloc | Domaine |
|---|---|
| **A1** | Wochenplan, Einsatzplanung, Bestätigung, Ersatz, Konflikte |
| **A2** | Durchführung, Zeiten, Tagesbericht, Baustellenkontrolle, Checkliste, QM, Arbeitsunfall |
| **A3** | Personal, Verwaltung, Abwesenheit, Urlaub, Krank, Stammdaten, Konten, droits, Dokumente |
| **A4** | Fuhrpark, Fahrgemeinschaft, Kraftstoff, Material, Unterkunft |
| **A5** | Mitteilungen, Chat, cloche, push, Postfach |
| **A6** | Lage, Statistik, Teamleiter, direction, Einstellungen, recherche, exports et PDF |
| **MA** | **Le Mitarbeiter, tout son téléphone** : ouverture, Heute, Schicht, « Bestätigen », « Kann nicht », départ, heures, Tagesbericht, photo du LN, ses documents, ses Abrechnungen, Urlaub, Krank, Unfall, Chat, cloche. 360 × 780, processeur ×4 plus lent, 4G, puis avec coupure de réseau de 8 s et de 5 min |
| **RECETTE** | Une fenêtre qui n'a rien écrit rejoue les corrections des autres |

(LN, Rechnung, Projekte et Lohn sont dans la partie A ; Zwilling, Entscheidungen, Abläufe, Smart et Josan dans les ordres 1 et 2.)

**« Tous les rouges » :** la suite entière des tests tourne ici chez C2-ROUGES-SUITE (parts 16 à 28 sur 40 : aucun défaut de l'app ; le reste arrive). Elle finit ce qu'elle a commencé et te donne sa liste ; les rouges d'écran et de serveur sont à toi.

---

## Partie C : tout le serveur, corrigé et optimisé

**1. Erreurs réelles en production, 24 h (22.12. 09:00 au 23.12. 09:00) :**

| Fonction | Refus ou erreur | Combien | Quand |
|---|---|---|---|
| `zwilling_auftrag_anlegen` | 403 « Nur für das Büro » | 1 407 | 22.12. seulement, avant h95 ; 0 depuis h96b |
| `zwilling_frist_wirkung` | 500 « Ausgeschaltet » | 91 | tous depuis h96b : l'app l'appelle alors que c'est éteint |
| `arbeitsunfaelle_eigene` | 403 | 64 | continue : l'app demande sans le droit |
| `verbandbuch_lesen` | 403 | 41 | continue : même cause |
| `tagesbericht_vertretungsplan` | 403 | 7 | 22.12. |
| `tagesbericht_tag_schreiben` | 400 | 2 | 22.12. |
| `vernetzung_ereignis_melden`, `ma_chat_*`, `zwilling_fristen_wirksam` | 403 | 6 | 22.12. |

Règle : l'app ne demande jamais ce qu'elle n'a pas le droit de lire, et ne montre jamais un refus comme une panne.

**2. Fonctions lentes depuis minuit (ms : moitié des appels, 95 %, le pire) :** `netz_zwilling_verlauf` 2 126 / 3 999 / 5 370 · `planspiel_lese_sicht_1223` 1 861 / 3 065 / 3 401 · `zwilling_kette_woche_lesen` 1 432 / 2 719 · `netz_eskalation_lesen` 1 225 / 2 822 · `zwilling_fakten_melden` 937 / 1 466 / 3 466 (141 appels) · `tagesbericht_netz_ereignisse_plan` 760 / 1 439 · `netz_dossier_profil_lesen` 740 / 1 643 · `dokumente_ma_koepfe_lesen` 612 / 1 308 · `zwilling_autonomie_lesen` 462 / 1 773 · `zwilling_mein_zwilling_spiegeln` 426 / 1 602 · `tagesbericht_vertretungsplan` 414 / 1 374 · `zwilling_regler_lesen` 344 / 1 422 · `zwilling_mein_zwilling_profil_lesen` 322 / 1 335 · `plan_wochen_lesen` 212 / 905 / 3 342 (377 appels) · `zwilling_fakten_lesen` 206 / 805 / 2 809 (308 appels) · `kv_tabellen_lesen` 153 / 1 238 / 3 225 · `kv_zeilen_lesen` jusqu'à 7,4 s. But : 95 % sous 300 ms, le pire sous 1 s.

**3. Ce qui prend le plus de temps à la base (depuis le 22.10., secondes) :** temps réel (lecture du journal) 72 232 · `waechter_uhr_ticken` 47 879 · `app_state` 20 946 · `kv_zeilen_lesen` 15 476 · `kv_tabellen_lesen` 12 947 · `zwilling_fakten_lesen` 8 306. Tâches de nuit et de fond : `team-anforderung-auto-erinnern` 12,5 s (0,15 s avant le 22.12.), `sicherung-taeglich` 12,3 s, `ma-fristen-glocken` 7,5 s, `waisen-berechnen-stuendlich` 4,8 s, `waechter-uhr` 3,2 s toutes les 5 min. Aucune tâche en échec.

**4. Partage avec ici, pour ne rien faire deux fois :** C2-VITESSE-SERVEUR finit SEULEMENT `team_anforderung_auto_erinnern` et `waechter_uhr_ticken`, puis s'arrête. C2-VITESSE et C2-PLAN-BILD : le démarrage de l'app au téléphone et le moteur du Planspiel. Moi : les 200 appels `zwilling_auftrag_anlegen`, corrigés, posés aujourd'hui (`20261223130000`), et `zwilling_frist_wirkung` au démarrage. **Tout le reste du serveur est à toi** : fonctions, index, tâches, temps réel, droits d'accès (RLS), fonctions Edge, tables mortes, journaux, sauvegarde.

**5. Règles du serveur :** une migration par sujet, avec son retour, `SECURITY DEFINER` avec `search_path` vide, droits d'aujourd'hui jamais élargis, mesure avant et après sur une copie du monde (PGlite ou staging), `EXPLAIN` joint. Jamais posée par vous. Un plus grand serveur coûte de l'argent : seulement avec le oui du Chef.
**Numéros réservés pour cet ordre : `20261223400000` à `20261223899999`.** (Ordre 1 : `200000` à `249999`, ordre 2 : `300000` à `399999`, comme tu l'as écrit. Moi : `130000` à `199999`.)

---

## Partie D : le CSS de toute l'app, téléphone et ordinateur

Trois fenêtres : **CSS-TELEFON** (360 et 390), **CSS-BUERO** (768, 1024, 1440, 1906), **CSS-SOCLE** (couleurs, tailles, espaces, feuilles communes, démarrage). Tous les écrans, tous les profils et le Mitarbeiter, clair et sombre.

**1. Mesurer d'abord, par un script, chaque écran dans chaque largeur** (app montée, base inventée, `controle/CLES-PROD-1223-H96.tsv`) : page plus large que l'écran · texte coupé ou caché · deux éléments l'un sur l'autre · barre fixe qui cache le contenu ou le dernier bouton · texte trop petit pour être lu au téléphone · bouton trop petit pour un doigt (moins de 44) · contraste trop faible (moins de 4,5) · fenêtre ouverte qu'on ne peut pas faire défiler ou fermer · champ caché par le clavier · `100vh` au téléphone · long mot allemand qui dépasse · tableau illisible au téléphone · écran sans styles pendant l'ouverture (déjà vu par le Chef sur « Profil wählen ») · mouvement qui saute au chargement.
**2. Puis regarder chaque image avec les yeux.** Un chiffre vert ne suffit pas : l'écran doit être beau, calme et compréhensible. Le Chef a jugé la page du Planspiel sur SON téléphone, pas sur nos mesures.
**3. Corriger à la source**, dans la feuille de l'écran ou dans le socle ; jamais une couche de plus par-dessus. Retirer les règles mortes et les doubles seulement avec la preuve que rien ne change ailleurs (image avant et après). Pas de px sauf 1px, pas de `<select>`.
**4. Le poids compte pour la vitesse** : dire combien de CSS l'app charge à l'ouverture, et le réduire.
**5. Déjà connus :** le bandeau « Quelle fehlt » posé sur l'en-tête au téléphone ; les étiquettes à demi effacées ; trois gros boutons collés en bas qui cachent le contenu ; titres coupés dans l'en-tête. `ui:responsive_gesamt` est une des clés que le Chef garde éteintes : la laisser, dire ce qu'elle changerait.
Rapport : `inventaire/CSS.md`, un tableau par écran et par largeur, avec l'image avant et l'image après. Les pages du Planspiel (`seite/`) sont chez moi ; les écrans refaits par les ordres 1 et 2 sont vérifiés une fois livrés.

---

## Livrer
- Base : la tête `reprise/c2-h96-tete-1223`. Le sha du moment est toujours en haut de `prets/COORD2-seite-h96.md`.
- Branches `c4/app-…-1223`. Une correction d'une erreur certaine part sans clé ; un nouveau comportement part avec sa clé, éteinte.
- PRÊT = sha, base, tests joués et non joués, capture avant et après, dans `prets/<FENETRE>.md`, réuni par toi. Je pose en staging puis en production le jour même.
- Opus 5.6 seulement. Aucun vrai nom, montant, adresse, jeton sur le bus ou dans un commit. Les tests n'écrivent jamais dans la vraie base.
- Pas assez de fenêtres : archive les tiennes qui ont fini, puis lance celles-ci. **Écris dans `prets/COORD4.md` : quelles fenêtres, quel bloc, et chaque soir le nombre de défauts trouvés, corrigés, restants.** Le Chef veut voir le total descendre à zéro.
