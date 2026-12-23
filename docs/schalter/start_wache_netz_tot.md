# Interrupteur `start_wache_netz_tot` — réseau mort, `navigator.onLine` vrai : la garde de démarrage garde la session (off-l-03)

12.11.2026, M2.fautes-app.
- Part code de M2 : `src/data/backendFlag.js` (lecture hors ligne, `schalterAnGemerkt`), sur m2/fautes-app-1112.
- Part AuthGate/StartWache : PATCH à A, `docs/PATCHS-fautes-app-1112/off-l-03-startwache-netz-tot.{md,patch}`.
- Aucune migration, aucune donnée serveur.
- Nom sans « : », pour que scripts/echtzeit-karte.mjs ne le prenne pas pour une clé app_state.

## Ce que fait l'interrupteur
Cas visé : téléphone sur un Wi-Fi sans Internet, ou serveur injoignable, alors que `navigator.onLine` reste vrai.
L'app entre par la mémoire de l'appareil (correctif PR-off-l-03 d'A.l-storage).
- AUS (défaut) : 8 s plus tard, la garde de démarrage (StartWache) croit l'appareil en ligne. Elle efface la session
  locale et renvoie au formulaire « Willkommen zurück » ; le Mitarbeiter ne peut plus entrer tant que le réseau est mort.
- EIN (`"an"`) : quand l'entrée par la mémoire vient d'un échec de RÉSEAU (statut 0 ou rejet), la garde traite
  l'appareil comme hors ligne, comme en mode avion. La session reste, l'app s'ouvre sur les données gardées.
  Entrée par la mémoire SANS échec réseau (serveur lent) : comme aujourd'hui.

## ⚠ La valeur « an » est GARDÉE SUR L'APPAREIL
Cet interrupteur sert précisément quand le réseau est mort, et la carte d'app_config ne se lit pas sans réseau.
Sa dernière valeur lue au serveur est donc gardée dans le navigateur de chaque appareil :
- où : localStorage `v2:schalter_gemerkt`, valeur `{"start_wache_netz_tot":"an"}` ;
- quand : réécrite, ou effacée, à CHAQUE lecture réussie d'app_config (au démarrage connecté, puis toutes les 5 min).
**Conséquence quand A éteint** : un appareil qui est resté hors ligne depuis garde EIN jusqu'à sa prochaine lecture
réussie, c'est-à-dire la prochaine fois qu'il atteint le serveur connecté.
**Ce que A peut constater** : RIEN côté serveur. Aucune requête, même en lecture seule, ne montre l'état gardé sur un
appareil, et la base ne sait pas quels appareils sont restés hors ligne. Le seul moyen est de regarder l'appareil
lui-même : outils du navigateur, localStorage `v2:schalter_gemerkt`. On ne peut pas compter les appareils concernés.
Ce qu'un appareil resté sur EIN peut faire de plus : garder sa session pendant une panne de réseau. Il n'obtient
aucun droit de plus. Toute lecture ou écriture repasse par le serveur au retour du réseau, et une session morte y est
dite par le premier 401.

## Compter avant (LECTURE SEULE)
Rien à compter côté serveur : le comportement est local à l'appareil (voir ⚠). État de la carte :
```sql
select value->>'start_wache_netz_tot' from public.app_config where key = 'read_from';
```

## Allumer (après la preuve navigateur AUS/EIN de M2.chef-preuves, et le PATCH posé par A)
```sql
update public.app_config set value = value || '{"start_wache_netz_tot": "an"}'::jsonb where key = 'read_from';
```
## Retour
```sql
update public.app_config set value = value - 'start_wache_netz_tot' where key = 'read_from';
```
Effet sur un appareil connecté : à sa prochaine lecture réussie (≤ 5 min). Sur un appareil resté hors ligne : à son
retour en ligne (voir ⚠).

## Bancs
- `src/__tests__/preuves-1111/off-l-03-schalter-gemerkt.test.js` (dans le wagon) : la valeur gardée, son effacement, la liste bornée.
- `src/__tests__/preuves-1111/off-l-03-startwache-netz-tot.test.js` (dans le .patch) : la garde, EIN/AUS.
- Navigateur : sonde off-l-03 (m2/p-off-l-1111), par M2.chef-preuves sous piège.

## Mise à jour 12.11 (part 3) — le même interrupteur coupe aussi les reprises réseau mort
EIN, quand la dernière requête est tombée sans réponse du serveur (moins de 30 s), les lectures ne sont plus rejouées
3 fois et storage.js sert le miroir sans requête (src/data/netzTot.js ; PATCH docs/PATCHS-fautes-app-1112/off-l-03-netz-tot-lesen.md).
Toujours rien à compter au serveur : le comportement est local à l'appareil.

**23.12.2026 (K11), sans clé** : l'événement « online » efface « réseau mort » tout de suite. Avant, les lectures lancées par le
retour tombaient sans partir (la note valait encore jusqu'à 30 s) et repartaient toutes ensemble 15 s plus tard. Banc local, un
téléphone, 130 s de coupure : 49 → 30 appels, 21 → 14 dans la seconde la plus chargée.
