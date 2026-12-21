# AUDIT-SELBST — la Selbstständigkeit, de l'écran au serveur

Plan 1217 · 19.12.2026 · fenêtre V2-SELBST · commande COORD 05:18Z · base : essai `reprise/pose-1218-n-essai` @ f6dfbfac68.

**Question posée** — pour chaque domaine de l'écran Selbst (Stopp, Rückgängig, Fälle, Ziele) :
1. l'action réelle côté serveur respecte-t-elle le droit (role_permissions / `zwilling_buero_profile`) ?
2. l'écran montre-t-il jamais un chiffre inventé (au lieu de « nicht gelesen » / « nicht gemessen ») ?
3. tout est-il réglé « automatique » sauf la paie et Projekte ?

**Méthode** — lecture des migrations qui définissent chaque porte (dernière définition), puis **rejeu dans PGlite** de
toutes les migrations de l'essai, avec les comptes de la matrice des droits (15 profils Dispo, Mitarbeiter, compte
inactif, compte sans profil). Banc : `src/__tests__/audit-selbst-1219/audit-selbst-pglite.test.js` — **10/10 en UTC et en
Europe/Berlin**. Chaque défaut y est rejoué tel qu'il est aujourd'hui (le test se retourne avec la correction).
Limite : PGlite = l'état posé par les migrations. Je n'ai pas lu la prod (règle : rien en prod). La requête en fin de
document permet à la coordination de vérifier les niveaux réellement réglés en prod.

## Synthèse

| Domaine | Droit serveur | Chiffres | Réglage | Verdict |
|---|---|---|---|---|
| Stopp | GF seule, jugée sur le nom de profil `chefin` ; Administrator refusé (D1) | — | Stopp efficace pour les 8 domaines de fenêtre ; **pas absolu** (D2) | DÉFAUTS D1, D2 |
| Rückgängig | même porte que Stopp + version (40001) ; client sans appel hors droit (A44) | — | rend la valeur d'avant (null = « wie überall ») | conforme (D1 s'applique) |
| Fälle | `tagesbericht_ablauf_konto() = 'leitung'` → GF **et** Administrator (D1) | serveur : null sans trace, jamais 0 inventé ; Lohn et Geld jamais lus | — | conforme (D1 : règle différente) |
| Ziele (Soll) | `zwilling_regler_leitung` non null → GF **et** Administrator | Ist : « Keine Schritte … » si non mesuré ; **Soll 90 écrit par le client** (D5) | — | DÉFAUT D5 |
| Niveaux | — | aperçu compté par le serveur (A23) | global 4, chaque Bereich 4, Projekte 2, paie 1 ; **Geld à 4 mais dit exclu** (D3) ; lignes « eigene » à 2 (D4) | D3 défaut, D4 à trancher |

## Constats conformes (prouvés par le banc)

- **Lecture de la page** (`zwilling_selbststaendigkeit_lesen`, 20261214120200) : tout le bureau
  (`zwilling_regler_garde` = `zwilling_konto_profile` non vide, donc `zwilling_buero_profile`) ; MA, compte inactif, compte
  sans profil → 42501. Le `darf` rendu = Geschäftsführung seule ; les deux écrans (SelbstWahl, SelbstFaelle) ne montrent
  aucun geste sans ce `darf` (`SelbstWahl.jsx:98`, `SelbstFaelle.jsx` boutons sous `m.darf`, A44 pour Rückgängig).
- **Niveaux** : global 4 ; Planung, Mitarbeiter & Baustelle, Leistungsnachweise, Ressourcen, Verwaltung & Nachweise,
  Kommunikation, Abläufe & Netz, Zentrale héritent 4 ; Projekte 2 (graine « Projekte laufen nicht automatisch ») ;
  Lohn 1, interdit à l'écriture (22023 « Lohn bleibt immer Stufe 1 ») ; plafond paie (`zwilling_autonomie_grenze`) 1 ou 2.
  `autopilot_stufe` = 4 pour les huit domaines des fenêtres.
- **Stopp** : niveau du Bereich → 1 par la porte existante, versionné, journalisé (`zwilling_regler_verlauf`).
  Effet vérifié : `autopilot_an('plan')` passe de vrai à faux ; `vernetzung_stufe(…, 'plan')` passe à 1 (source « domaene »).
- **Rückgängig** (`zwilling_selbststaendigkeit_zuruecknehmen`, 20261218580000) : version attendue sinon 40001 (rien
  d'écrit) ; puis la même porte que le Stopp ; retour vérifié (`autopilot_an` vrai, niveau 4).
- **Fälle** (`v2_selbst_faelle`, 150000/160000) : lecture seule ; un domaine sans trace (Projekte, Zentrale, Leistung)
  n'est pas rendu → l'écran écrit « nicht gemessen », jamais 0 ; chaque compte rendu est un entier ≥ 0 ; ni Lohn ni Geld.
  Côté client (`faelle.js`) : compte incohérent (beantwortet/geschlossen > losgeschickt, versuche < losgeschickt) →
  « nicht gemessen » ; « von N » seulement sur les domaines mesurés ; « Stufe nicht gelesen » si le niveau manque.
- **Aperçu** (`zwilling_selbst_vorschau`) : allein + bleiben = aktionen, tout compté au serveur ; le libellé §10.2 lit ce
  compte et dit « Einstellung nicht gelesen » s'il est incohérent (`selbstKatalogLibell`). Aucun 661/104/765 écrit (A23).
- **Lexoffice** : jamais automatique, quel que soit le niveau (20261214160200) — la phrase de l'écran est vraie.

## Défauts et écarts (avec propriétaire proposé)

### D1 · Le droit d'écrire est jugé sur un nom de profil, et trois règles coexistent — DÉFAUT (moyen)
- Stopp et Rückgängig : `zwilling_regler_leitung(ich) is distinct from 'chefin'` → 42501
  (`20261214120200_autopilot_autonomie.sql`, `20261218580000_selbst_rueckgaengig_version.sql`). Aucun droit
  `role_permissions` n'existe pour la Selbstständigkeit ; la décision passe par le **nom** `chefin`.
- Conséquence mesurée : l'Administrator (`master`) lit la page mais ne peut ni stopper ni revenir (42501), alors que la
  règle du 27.10 dit « master/administrator hat immer alles » ; et il **peut** lire les Fälle et régler les Ziele (Soll).
  Sur la même page : Stopp = chefin ; Fälle = chefin + master (`tagesbericht_ablauf_konto() = 'leitung'`) ;
  Ziele = chefin + master (`zwilling_regler_leitung` non null).
- **Proposition** : un droit nommé (ex. `sonder.zwilling_selbst_einstellen`, porteurs semés 1:1 = chefin + master,
  `unentziehbar` master), lu par les trois portes d'écriture/lecture GF, comme la série `fix:rollen_recht_1219`.
  Migration neuve + inverse + banc ; client inchangé (il lit `darf`). **Décision propriétaire** : master inclus ou non.
- **Propriétaire proposé** : V2-SELBST (migration) ; RECETTE consultée (série rollen-recht).

### D2 · « Ein Stopp hält neue Starts an » n'est pas vrai partout — DÉFAUT (moyen)
- `zwilling_selbst_stufe_mit` lit d'abord la **ligne** (`zwilling_autonomie`), puis le Bereich. Une ligne réglée « pour
  Fachleute » à 4 **reste à 4** sous un Stopp de son Bereich (rejoué).
- `vernetzung_stufe` lit le pas, la ligne, l'**Ablauf** (`netz_motor_stufen`), la chaîne, puis seulement le domaine. Un
  niveau Netz posé sur un Ablauf **l'emporte** sur le Stopp (rejoué : niveau 4 malgré le Stopp).
- Aujourd'hui (migrations) : 0 ligne expert, 0 niveau Netz → sans effet. En prod : inconnu (requête plus bas).
- **Proposition** : faire du Stopp un **plafond** (Bereich à 1 ⇒ toute ligne et tout Ablauf de ce Bereich plafonnés à 1),
  dans `zwilling_selbst_stufe_mit` et `vernetzung_stufe` (migration neuve, clé AUS) ; à défaut, l'écran dit les
  exceptions comptées (« 3 Zeilen sind einzeln eingestellt und laufen weiter »).
- **Propriétaire proposé** : V2-SELBST, avec la fenêtre VERNETZUNG pour `vernetzung_stufe` ; **décision COORD** sur la voie.

### D3 · Geld : niveau 4 au serveur, mais l'écran V2 le dit « ausgeschlossen · nie automatisch », sans Stopp — DÉFAUT (moyen)
- Serveur : Geld hérite 4 ; des actions du catalogue Geld sont à 4 (« allein ») ; seul l'**envoi à Lexoffice** est
  jamais automatique. `autopilot_an('geld')` dépend de `autopilot:geld_1214` (AUS en prod d'après MESURE-VITESSE3, 18.12,
  coupée par DOK le 14.12 après l'incident Lexoffice).
- Écran V2 (`v2/ansicht/selbst.js` `AUSGESCHLOSSEN`) : la ligne Geld entière est « ausgeschlossen · nie automatisch »,
  « kein Stopp nötig ». Si la clé Geld est rallumée, ses autres actions partent seules **sans Stopp sur cet écran**
  (le réglage par Bereich de SelbstWahl reste possible).
- **Proposition** : la ligne Geld devient une ligne ordinaire (niveau, Stopp) avec la phrase Lexoffice en sous-texte ;
  ou, si la propriétaire veut Geld hors automatique, une graine Geld = 2 (comme Projekte). Clé AUS.
- **Propriétaire proposé** : V2-SELBST (écran) ; **décision propriétaire** (Geld automatique ou non).

### D4 · Restent chez la GF, outre paie et Projekte : les lignes « eigene » — ÉCART (à trancher)
- Au niveau 4, le serveur garde à 2 les actions dont `herkunft = 'inhaberin'` (règles écrites par la propriétaire),
  compte `warum.eigene` (rejoué : > 0 ; lohn + projekte + eigene = bleiben). La cible « automatique sauf paie et
  Projekte » ne les cite pas ; l'écran SelbstWahl les nomme (« deine Zeilen »).
- **Décision propriétaire** : les garder à 2 (règle d'aujourd'hui) ou les faire suivre le Bereich. Aucun code avant.

### D5 · Ziele : la liste écrit un Soll de 90 % que le serveur n'a pas rendu — DÉFAUT (bas)
- `zwillingRegler/etape7/ReglerSeite.jsx:224` : `soll = z.soll != null ? Number(z.soll) : 90` puis « (abgeleitet) ».
  La liste serveur (`zwilling_regler_lesen`) ne rend `soll` que s'il est réglé. Le détail (`zwilling_regler_ziel`) rend,
  lui, le Soll atteignable du Verlauf (`herkunft 'verlauf'`) ou 90 `'ausgangswert'` : la liste peut dire « 90 % (abgeleitet) »
  quand le détail dit un autre chiffre. Le mot « abgeleitet » est faux pour la valeur de départ.
- **Proposition** : la liste lit le Soll du serveur (champ ajouté à `zwilling_regler_lesen`, ou « Soll nicht gelesen »).
- **Propriétaire** : la fenêtre du Regler (étape 7) — **à attribuer par COORD**.

### Notes (pas de défaut)
- L'ancien écran V2 (`V2Selbst.jsx`, clé `concept:v2_selbst_faelle_1217` AUS) écrit « Stufe {wirksam} » sans garde si le
  serveur omettait `global` (il le rend toujours) ; la version Fälle écrit « Stufe nicht gelesen ».
- Paie : aucune fonction de paie lue par cet audit ; les plafonds paie sont lus par leurs noms d'ancres seulement.

## Pour la coordination : vérifier la prod (lecture seule)
```sql
select bereich, stufe, version, am from public.zwilling_selbststaendigkeit order by bereich, version;          -- niveaux réglés
select count(*) from public.zwilling_autonomie;                                                                  -- D2 : lignes expert
select art, element, aktion, stufe from public.netz_motor_stufen;                                               -- D2 : niveaux Netz
select value ->> 'autopilot:geld_1214', value ->> 'zwilling:autopilot_1214' from public.app_config where key = 'read_from';  -- D3
```
