# Comparaison des réponses de Wily avec la base du banc (suite)

Base lue : `/tmp/claude-0/s/542888767230/scratchpad/bank/welt-fff9124e150c.tar` (lecture seule, `scripts/z0-smart-v5/schau.mjs`).
« Aujourd'hui » = jeudi 24.12.2026, KW 52. Réponses lues dans `wily-alle.json` (`art == "antwort"`).

À savoir avant de lire :
- La liste donnée compte **41 phrases**, pas 48. Les 41 sont traitées ci-dessous.
- Dans `wily-alle.json`, le texte de chaque réponse est coupé à 700 caractères. Pour 8 réponses longues, la fin n'est donc pas vérifiable (c'est dit dans la ligne).
- Les comptes sont faits par moi sur les données brutes (clés `app_state`, tables), pas avec le code de l'app. Le code n'a servi qu'à savoir quelle source et quelle règle une réponse annonce.

## Tableau

| Phrase | Profil | Wily dit (court) | La base dit (court, avec le nombre) | Verdict |
|---|---|---|---|---|
| Wer kann die SA in Musterstadt machen? | einsatzleiter | le 24.12. : 2 personnes libres avec 150 SA (Ida Fantasius, Sverre Morgental), 9 libres sans cette fonction, 11 au plan | 24 personnes ; 11 au plan le 24.12. ; 2 absentes (Piet Entwurf malade, Nico Versuch en congé) ; 11 libres, dont 2 avec « 150 SA » dans `maFunktionen` (Ida, Sverre) et 9 sans | JUSTE |
| Wer hat diese Woche zu wenig Ruhe? | einsatzleiter | KW 52 : personne sous 11 h | plus petit repos entre deux Schichten de KW 52 : 16 h ; aucune personne dans deux blocs | JUSTE |
| Welche Schichten sind unvollständig? | einsatzleiter | KW 52 : 18, dont 8 dès aujourd'hui (Material manque) | 22 Schichten non annulées en KW 52 ; 4 ont du matériel et tout le reste ; 18 incomplètes : 10 du lundi au mercredi, 8 dès jeudi (7 sans matériel + Testdorf vendredi, poste 100 SI sans nom) | JUSTE |
| Was ist seit gestern im Chat Beispielhausen passiert? | einsatzleiter | aucun nouveau message depuis le 23.12. | aucune clé `chat:…` ni `state:chatindex` dans `app_state` (0 ligne) | VIDE VRAI |
| Welche Frage ist seit zwei Stunden unbeantwortet? | einsatzleiter | « Keine Nachricht wartet seit mehr als **einer** Stunde auf Antwort » | `state:msgs` : 3 messages de Mitarbeiter du 24.12. sans réponse, dont la question « Wo ist der Treffpunkt? » de Gesa Platzhalter à 05:48 (12 h avant) | FAUX |
| Wer hat die Planänderung noch nicht gelesen? | einsatzleiter | toutes les Schichten changées sont reconfirmées | dès le 24.12. : aucune Schicht confirmée dont la copie (`state:conf2`, champ `v`) diffère du plan, sauf le mot « 200 HELFER » pour « 200 ARB » (même fonction, autre nom) ; donc aucune Schicht changée | VIDE VRAI |
| Was wäre, wenn Enno Sandmark nächste Woche krank ist? | einsatzleiter | « von heute bis Sonntag, 27.12. » : 1 Schicht, 7,5 Std. (ven. 25.12.) ; ensuite 10 Schichten jusqu'au 20.01. | les chiffres sont vrais pour cette semaine (1 Schicht restante), mais la question porte sur KW 53 : 5 Schichten d'Enno du 28.12. au 01.01. (37,5 Std.) | À CÔTÉ |
| Wer ist nicht planbar und warum? | verwaltung | 1 personne : Falk Demowski, pas comme 100 SI, SiPo-Schein expiré le 19.12. | `maDokumente` : une seule pièce exigée pour une fonction est expirée (pa-ma-06 = Falk Demowski, `dt-si`, 19.12.2026) ; l'autre pièce expirée (Erste Hilfe, 04.12.) n'est exigée pour aucune fonction ; personne n'a une pièce exigée manquante | JUSTE |
| Welche Unterweisungen fehlen für Musterstadt? | verwaltung | aucune, « soweit eingetragen » | `schulungen` = 0 ligne ; aucune marque d'Einweisung dans les Schichten de Musterstadt en KW 52 | VIDE VRAI |
| Wo ist der Mietvertrag der Unterkunft? | verwaltung | aucun document trouvé | les 3 Unterkünfte ont `dateien: []` ; table `dateien` = 0 ligne ; le mot « Mietvertrag » n'est dans aucune clé | VIDE VRAI |
| Welche Dokumentation hat die Verwaltung? | verwaltung | aucune | la clé `state:dokumentationen` n'existe pas | VIDE VRAI |
| Welche Scans sind nicht zugeordnet? | lnb | tous les fichiers sont attribués | 533 fichiers de LN dans `state:ln`, tous sous une Schicht avec Baustelle (0 sans) ; tables `dateien` et `ln_dateien` = 0 ligne | VIDE VRAI |
| Was fehlt dem Entwurf von Musterstadt? | lnb | 3 Entwürfe ouverts : un fichier manque sur 2 jours (21.–25.12.), 5 jours (28.12.–01.01.), 5 jours (04.–08.01.) | `state:ln`, bloc Musterstadt : KW 52 lun.–mer. « geprueft », jeu. et ven. sans LN (2) ; KW 53 : 0 sur 5 ; semaine du 04.01. : 0 sur 5 | JUSTE |
| Was blockiert den Abschluss? | lohn | novembre 2026 : 1 point, 165 Schichten sans Stundensatz | novembre : 253 lignes, 15 personnes ; 10 personnes sans `loehne…std` = 165 lignes ; les 253 sont confirmées, avec Ist « ok » ; aucune Lohn-Klärung | JUSTE |
| Was blockiert Enno Sandmark? | lohn | novembre : 1 point ouvert, « Es fehlt: Pflichtnachweis (wird geprüft) » | Enno a ses 2 pièces exigées (SiPo jusqu'au 20.10.2027, Aufsicht jusqu'au 31.08.2027), les deux « geprueft » ; il a un Stundensatz (18) ; ses 21 Schichten de novembre sont confirmées, Ist « ok » : rien ne manque | FAUX |
| Erkläre mir die Zuschläge von Bruno Probst-Probe. | lohn | décembre : 23 Schichten, 0 le dimanche, 0 de plus de 8 h, 0 de nuit | 23 lignes en décembre, toutes 07:00–15:00 à Musterstadt, du lundi au vendredi. À voir : la réponse affiche « Baustelle : probeheim » (lu dans le nom « Probst-Probe », sans effet sur le compte) et ne dit pas que le 25.12. est férié | JUSTE |
| Wer hat Ist unter Plan ohne Grund? | lohn | décembre : aucune ; 10 Ist pas encore confirmées | décembre : 185 Ist « ok », toutes aux heures du plan ; 10 Ist « offen » | VIDE VRAI |
| Was geht heute raus? | material | 1 position au plan : Handlampe, 4 Stück, Probeheim Strecke (pas en stock) ; aucune sortie écrite | plan de KW 52, matériel du jour 3 (jeudi) : une seule ligne, Handlampe 4, bloc Probeheim, « nicht im Bestand » ; 0 mouvement « ausgabe » daté du 24.12. | JUSTE |
| Was ist überfällig zurück? | material | 1 : Warnleuchte, Beispielhausen Bf | 3 sorties ; une seule a plus de 7 jours (Warnleuchte, 4 pièces, Beispielhausen, sortie le 12.12.), dont 2 pièces en contrôle de retour ; les 2 autres datent du 22. et du 23.12. | JUSTE |
| Was wurde „nicht erhalten“ gemeldet? | material | aucune | `state:material` n'a pas de champ `nichtErhalten` (clés : inventar, bewegungen, rueckgaben, bestellungen, vorschlagEntscheidungen) | VIDE VRAI |
| Wer braucht nächste Woche ein Bett? | unterkunft | KW 53 : personne « braucht noch », 13 personnes à clarifier (PLZ/Ort de la Baustelle manque) | 15 personnes au plan en KW 53 ; 2 ont un lit toute la semaine (Alba Testmann, Cleo Musterfeld, sans date de fin) ; 13 sans lit ; `baustellenAdr` sans code postal ni ville | JUSTE |
| Welche Entscheidungen hat die Prüfung vorbereitet? | unterkunft | aucune | la clé `state:unterkunft_entscheidungen` n'existe pas ; `state:unterkunft_probleme` vide | VIDE VRAI |
| Was war beim letzten Aufenthalt zu beachten? | unterkunft | aucun séjour passé écrit | pas de clé de décisions ; les 7 Belegungen courent encore (début 15.12. ou 20.12.), aucune finie ; `notiz` vide | VIDE VRAI |
| Welche Fahrt ist nach der Planänderung zu prüfen? | fahrgemeinschaft | aucune dès aujourd'hui | 7 Fahrten dès le 24.12. : même Baustelle, même heure et mêmes personnes que le plan. À voir : Dario Beispiel (malade jusqu'au 27.12.) reste dans les Fahrten du 24. et du 25.12. | VIDE VRAI |
| Welche Kosten sind auffällig? | chefin | novembre : on ne peut pas le dire, trop peu de mois (il en faut 5) | les seuls coûts datés sont de décembre 2026 (Material 240 € le 24.12., 3 pleins) ; la plus ancienne date de coût possible est le 25.09.2026 (début des contrats d'Unterkunft) : moins de 5 mois. À voir : la réponse ajoute « der Server antwortet gerade nicht », alors que rien n'est tombé | JUSTE |
| Was hat Josan diese Woche verhindert? | chefin | pas encore de Momentaufnahme | la clé `state:smart-bilanz` n'existe pas | VIDE VRAI |
| Zeig mir alles zu Musterstadt | chefin | 30 Schichten sur 10 jours, 3 personnes ; Kunde Eins, A-9001 ; prochain jour 24.12., 07:00–15:00 | du 24.12. au 06.01. : 10 jours × 3 lignes = 30 ; Enno Sandmark, Alba Testmann, Bruno Probst-Probe ; Kunde Eins, A-9001 | JUSTE |
| Wer ist nächsten Monat nicht planbar? | chefin | « Zeit : Januar 2027 », 1 personne : Falk Demowski (SiPo expiré le 19.12.) | en janvier 2027, 2 personnes sans SiPo-Schein valable : Falk Demowski (19.12.2026) et Bruno Probst-Probe (expire le 02.01.2027, au plan comme 100 SI jusqu'au 08.01.) | FAUX |
| Können wir A-9001 annehmen? | projektmanager | 12 jours contrôlés ; 150 SA : 1, couvert ; 100 SI : 2, à confirmer ; « Unterkunft: keine gebucht » | 12 jours de Musterstadt dès le 24.12. (juste) ; 1 × 150 SA et 2 × 100 SI par jour (juste) ; mais `state:unterkunft` a « Haus Übungsblick » pour Musterstadt Gbf : 4 lits, 2 pris, contrat jusqu'au 12.07.2027 | FAUX (une valeur sur quatre) |
| Was würde ein Prüfer morgen in Musterstadt finden? | qm | 4 manques : 3 de 357 sans Durchführung ; 2 de 3 personnes sans Befähigung ; 119 de 119 jours sans Kontrolle ; 1 de 119 jours sans LN accepté (24.12.) | 357 lignes, 119 jours jusqu'au 24.12. ; 3 lignes sans Durchführung (le 24.12.) ; `state:elkontrolle` n'existe pas (119 de 119) ; 1 jour sans LN « geprueft » (24.12.) : ces 3 valeurs sont justes. Befähigung : `state:qualis` a une pièce valable pour Enno et pour Bruno, rien pour Alba ; la règle qui donne « 2 de 3 » (registre des obligations par fonction) n'a pas été refaite | PAS DÉCIDÉ |
| Wie steht die DB-Erklärung? | qm | 17 points : 3 présents, 11 en partie, 3 absents | pas une donnée brute : c'est un calcul du catalogue `db-anforderungen` (R1…R17) ; la somme tombe juste (3 + 11 + 3 = 17), le reste n'a pas été refait | PAS DÉCIDÉ |
| Was wiederholt sich? | qm | 90 jours : 5 points ; Kontrolle manque sur 6 Baustellen, Befähigung sur 6, LN sur 6, Durchführung sur 5 (5e point coupé) | Kontrolle : 6 de 6 (clé absente) ; LN non accepté : 6 de 6 ; Durchführung : 5 de 6 (pas Übungstal) : ces 3 valeurs sont justes. Befähigung « 6 » : même règle non refaite ; le 5e point est coupé dans le JSON | PAS DÉCIDÉ |
| Wer hat zu viele Aufgaben? | teamleiter | Einsatzleitung 3 ouvertes ; LN-Management 2 (2 en retard) ; Fuhrpark 2 (1 en retard) ; Verwaltung 2 ; Material 1 ; QM 1 ; Unterkunft 1 | `state:koordination` : 12 tâches non finies : einsatzleiter 3, lnb 2 (échéances 22.12. et 23.12.), fuhrpark 2 (une au 24.12. midi), verwaltung 2, material 1, qm 1, unterkunft 1 | JUSTE |
| Was wartet auf mich? | teamleiter | 86 choses, 1 de toi, 85 chez d'autres, 49 urgentes ; 3 tâches en retard, 2 Nachweise, 1 personne sans Nachweis | les 3 tâches en retard et la personne sans Nachweis (Falk Demowski) sont dans la base ; les totaux 86 / 85 / 49 sont un calcul de la Lage sur toutes les sources, pas refait | PAS DÉCIDÉ |
| Wie geht es dem System? | master | bien ; serveur, 7 derniers jours : aucune erreur signalée | `client_fehler_zaehler` = 0 ligne (juste). L'état de l'appareil n'est pas dans la base. À voir : `kv_spiegel_fehler` a 4 lignes du 24.12. (écriture de `state:verf` refusée) et `divergenz_marken` a 1 marque ouverte, que cette réponse ne lit pas | JUSTE (partie serveur) |
| Was hat sich seit gestern geändert? | master | « Mittwoch, 23.12.2026 » : aucun changement dans le Verlauf | `event_log` : 0 ligne le 23.12. ; 10 175 lignes le 24.12., toutes techniques (`domaene` vide, pose du banc à 17:48). À voir : « seit gestern » est devenu le seul jour du 23.12. | VIDE VRAI |
| Welche Rechte hat die Verwaltung? | master | voit 27 Bereiche, écrit dans 16 | `role_permissions`, rôle verwaltung : 27 droits `ansicht.…`, 16 droits `schreiben.…` | JUSTE |
| Wer war heute angemeldet? | master | « Anmeldungen: nicht gelesen », le serveur ne répond pas | la base du banc n'a pas la date de connexion : `auth.users` n'a que id, email, created_at ; `profiles.zuletzt_gesehen_am` vide (16 comptes) ; `presence` = 0 ligne. Seule trace voisine : `state:dispopraesenz`, 3 personnes présentes le 24.12. | PAS DÉCIDÉ |
| Welche Daten sind doppelt oder widersprüchlich? | master | 1 : deux mémoires de l'app ne concordent pas depuis le 24.12. ; comptes non lus | `divergenz_marken` : 1 marque ouverte du 24.12. ; 24 Mitarbeiter, 0 nom ou identifiant en double ; 0 personne deux fois le même jour dans le plan | JUSTE |
| Was fehlt mir noch für morgen? | ma | 25.12., 07:00–15:00, Musterstadt Gbf : rien ne manque ; tu conduis, XX-UE 100 ; pas de matériel écrit | ligne d'Enno le 25.12. : 07:00–15:00, 150 SA ; Fahrt pa-fg-A4 : Enno au volant, voiture pa-fz-1 = XX-UE 100 ; pas de matériel le vendredi à Musterstadt ; ses 2 pièces sont valables | JUSTE |
| Was muss ich unterschreiben? | ma | rien | `ausgangsdokumente` et `akten` = 0 ligne ; les 2 seuls LN « digital » sont à Beispielhausen (Linus Tannreich), aucun à Musterstadt | VIDE VRAI |

## Détail des FAUX et du À CÔTÉ

Aucun NICHT GELESEN.

### FAUX — « Welche Frage ist seit zwei Stunden unbeantwortet? » (einsatzleiter)
```sql
select e->>'name' wer, e->>'text' txt, e->>'ts' ts, e->>'from' von, e->>'rd' rd
from app_state, jsonb_array_elements(value::jsonb) e where key='state:msgs' order by 3;
-- Gesa Platzhalter « Wo ist der Treffpunkt? » 2026-12-24T04:48Z, Alba Testmann 09:48Z, Enno Sandmark 14:48Z ; tous « from: ma », « rd: false »
select count(*) from app_state where key='state:chatindex' or key like 'chat:%';   -- 0
```
- Wily dit : aucun message n'attend depuis plus d'une heure. La base dit : 3 messages sans réponse, le plus ancien depuis 12 h.
- En cause : `src/modules/assistent/wissen/fragen-quellen/kommunikation.js`, source `chatFaeden` : elle ne lit que les Postfächer des Abteilungen (`state:chatindex`, absent du banc), pas `state:msgs`.
- Second défaut dans la même réponse : « zwei Stunden » devient « einer Stunde ». `src/lib/assistent/wissen/fragen/leser/kommunikation.js:14` (`stundenIn`) ne lit que des chiffres, pas « zwei ».
- Réserve : si `state:msgs` n'est plus une source vivante de l'app, ce cas devient un VIDE VRAI plus un défaut du banc.

### FAUX — « Was blockiert Enno Sandmark? » (lohn)
```sql
select d->>'typId' typ, d->>'ablaufAm' ablauf, d->'pruefung'->>'status' pruefung
from app_state, jsonb_array_elements(value::jsonb->'maDokumente') d
where key='state:verwaltung' and d->>'mitarbeiterId'='enno-sandmark';
-- dt-si 2027-10-20 geprueft ; dt-sa 2027-08-31 geprueft
select value::jsonb->'maFunktionen'->'enno-sandmark' from app_state where key='state:verwaltung';   -- ["150 SA","100 SI"]
select value::jsonb->'loehne'->'enno-sandmark' from app_state where key='app:stammdaten';           -- std 18
```
- Wily dit : « Es fehlt: Pflichtnachweis (wird geprüft) ». La base dit : rien ne manque.
- En cause : `src/modules/lohn/lohnSperrenBaustelle.js:42-43`, appelé par `src/lib/assistent/wissen/fragen/leser/lohn.js:99-103`. Tant que le serveur n'a pas rendu le oui / non de la pièce médicale, `maPlanbarFuerEinsaetze` rend « wird geprüft » avec `planbar: false`, et le lecteur l'écrit comme un manque (« Es fehlt: »). Aucun type de pièce médicale n'existe dans la base (4 types : 3 « schein », 1 « pruefung »).

### FAUX — « Wer ist nächsten Monat nicht planbar? » (chefin)
```sql
select d->>'mitarbeiterId' ma, d->>'typId' typ, d->>'ablaufAm' ablauf
from app_state, jsonb_array_elements(value::jsonb->'maDokumente') d
where key='state:verwaltung' and d->>'ablaufAm' < '2027-02-01' order by 3;
-- pa-ma-03 dt-eh 2026-12-04 (exigé pour aucune fonction) ; pa-ma-06 dt-si 2026-12-19 ; pa-ma-02 dt-si 2027-01-02
```
- Wily dit : 1 personne (Falk Demowski), sous le titre « Januar 2027 ». La base dit : 2 en janvier (Falk Demowski et Bruno Probst-Probe, dont le SiPo-Schein finit le 02.01.2027).
- En cause : `src/lib/assistent/wissen/fragen/leser/personen.js:74-79` (`pers-f2`) : le mois compris n'est pas appliqué, la réponse donne l'état d'aujourd'hui.
- Aussi dans la base pour janvier, hors de ce lecteur : congé demandé d'Oda Skizze du 31.12. au 04.01. ; permis de Joris Fernbach valable jusqu'au 05.01.2027.

### FAUX (une valeur sur quatre) — « Können wir A-9001 annehmen? » (projektmanager)
```sql
select u->>'name' haus, u->>'baustelle' baustelle, u->>'plaetze' plaetze, u->>'vertragsEnde' ende,
       jsonb_array_length(u->'belegungen') belegt
from app_state, jsonb_array_elements(value::jsonb->'unterkuenfte') u where key='state:unterkunft';
-- Haus Übungsblick | Musterstadt Gbf | 4 | 2027-07-12 | 2
```
- Wily dit : « Musterstadt Gbf: Unterkunft: keine gebucht ». La base dit : une maison louée pour ce chantier, 2 lits libres sur 4.
- En cause : `src/lib/zwilling/machbarkeit.js:622-653` (`unterkunftZeile`) : « gebucht » ne se lit que dans les décisions d'Unterkunft (`state:unterkunft_entscheidungen`, absente du banc), pas dans la liste des maisons (`state:unterkunft`). Le texte vient de `src/lib/assistent/wissen/fragen/leser/projekte.js:75`.
- Les trois autres valeurs (12 jours, 1 × 150 SA, 2 × 100 SI) sont justes.

### À CÔTÉ — « Was wäre, wenn Enno Sandmark nächste Woche krank ist? » (einsatzleiter)
```sql
select s.datum, s.uhrzeit_text, z.funktion from schichten s join schicht_zeilen z on z.schicht_id=s.id
where z.gemeldet_name='Enno Sandmark' and s.datum between '2026-12-28' and '2027-01-03' order by 1;
-- 5 lignes : 28.12., 29.12., 30.12., 31.12., 01.01., 07:00-15:00, 150 SA
```
- Wily répond pour « von heute bis Sonntag, 27.12. » (1 Schicht, 7,5 Std.). La question porte sur la semaine prochaine : 5 Schichten, 37,5 Std.
- En cause : `src/lib/assistent/wissen/szenario.js:309-314` : la période est toujours « von heute bis Sonntag », le « nächste Woche » de la phrase n'est pas lu.

## Requêtes des autres comptes (pour refaire)
```sql
select count(*) filter (where permission like 'ansicht.%') sieht, count(*) filter (where permission like 'schreiben.%') schreibt
from role_permissions where rolle='verwaltung';                                     -- 27, 16
select (am at time zone 'Europe/Berlin')::date tag, count(*), count(domaene) from event_log group by 1;   -- 24.12. : 10175, 0
select count(*) from client_fehler_zaehler;  select * from kv_spiegel_fehler;  select * from divergenz_marken;   -- 0 ; 4 ; 1
select key from app_state where key not like 'geo:%' order by 1;                    -- 72 clés, aucune chat:, chatindex, dokumentationen, smart-bilanz, unterkunft_entscheidungen, elkontrolle
```
Les comptes du plan (Schichten, Ruhe, Material, LN, Ist, Bestätigungen, Fahrten) sont faits sur les clés `plan:week:…`, `state:ln`, `state:ist`, `state:conf2`, `state:durchfuehrung`, `state:fahrgemeinschaft(en)` avec les petits scripts `a1.mjs` à `a7.mjs` du dossier `/tmp/claude-0/s/542888767230/scratchpad/v5/`.

## Totaux par verdict (41 phrases)
| Verdict | Nombre |
|---|---|
| JUSTE | 17 |
| VIDE VRAI | 14 |
| FAUX | 4 |
| À CÔTÉ | 1 |
| NICHT GELESEN | 0 |
| PAS DÉCIDÉ | 5 |
