# fix:fuhrpark_gleichzeitig_1218

**Clé** : `read_from["fix:fuhrpark_gleichzeitig_1218"]` = "an" (AUS par défaut), lue dans l'app par `schalterAn`
(`src/modules/fuhrpark/gleichzeitig.js`). Aucune migration.
Rückweg : clé AUS → le formulaire n'envoie pas la valeur ouverte des Einstellungen, le repository ne compare rien,
la question n'est jamais montée : l'app fait ce qu'elle faisait avant, à l'octet près pour le magasin (banc « AUS »).

**Profil** : Fuhrpark (Fahrzeug, Einstellungen Verbrauch) und Unterkunft (Häuser „Ändern“): wer gleichzeitig in zwei Tabs speichert, sieht „Gleichzeitig geändert“. Rechte unverändert.

**Le défaut** (vu à sec par RACCORD, recette r7, 18.12.2026) : deux onglets ouvrent le même réglage du Fuhrpark, par
exemple « Auto l/100 km » ou un champ d'un Fahrzeug. A enregistre, puis B enregistre : la valeur de B écrase celle de A,
sans aucun message. La reprise CAS de `storage.js` relisait bien l'état frais, mais la mutation rejouée recopiait la
saisie de B telle quelle.

**Ce que fait la clé** : la saisie porte la fiche telle qu'ouverte (`vorher`). Pour chaque champ :
- je ne l'ai pas touché → la valeur enregistrée reste (fusion par champ ; pour les Einstellungen, c'est nouveau :
  avant, B remettait aussi le Bus de A) ;
- seul moi l'ai changé → ma valeur s'écrit ;
- nous l'avons changé tous les deux vers deux valeurs différentes → **rien ne s'écrit**. L'écran montre « Gleichzeitig
  geändert » avec les deux valeurs et « Meine behalten / Die andere behalten », comme au Wochenplan. La dernière
  réponse renvoie l'écriture.
Un nombre se compare en valeur : 9,4 et 9.4 sont la même valeur, ce n'est pas un conflit.

**Portée** :
- Fahrzeug : formulaire « Fahrzeug speichern ». ADAC et TÜV passent déjà `vorher` ; pour eux, le message arrive en
  toast.
- Einstellungen Verbrauch Auto/Bus.
- Unterkunft › Häuser « Ändern » (même clé) : `unterkunftRepository.aendern(id, patch, akteur, { basis, behalten })`.
  `basis` est la photo d'ouverture, que l'écran ne passe que sous AN ; `behalten` liste les champs pour lesquels on
  a répondu « Meine behalten ».
- Material « même Artikel » : déjà non muet (« Der Artikel wurde inzwischen geändert — bitte neu öffnen »). Rien n'y
  change.

**Banc** : `src/modules/fuhrpark/__tests__/gleichzeitig-1218.test.jsx` (AUS = comme avant ; AN = question, choix,
fusion, 9,4 / 9.4).

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — corrige une perte silencieuse (deux onglets : la dernière saisie écrasait l'autre sans un mot). La question montre les deux valeurs réellement saisies, rien d'inventé ; aucune migration, aucun droit changé, hors R3.
**À allumer avec** : rien.
**Rückweg** : `update public.app_config set value = value - 'fix:fuhrpark_gleichzeitig_1218' where key = 'read_from';` (le formulaire n'envoie plus `vorher`, l'app d'hier).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Fuhrpark et Unterkunft seulement ; ni paie ni projet.
