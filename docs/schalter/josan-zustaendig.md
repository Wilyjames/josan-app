# Interrupteur `josan.zustaendig` — la relance nomme le responsable de la matrice

État 12.11.2026 · M2.josan-f5 · PLAN-SMART-1112 §5 JA6. Aucune migration. **Défaut : AUS** (clé absente).

## Clé

`app_config.read_from["josan.zustaendig"]`, lue par `josanSchalterAn` (`src/modules/assistent/josanSchalter.js`).

- **AUS** : `mitZustaendig` rend le relais TEL QUEL (même référence) ; l'écran est au bit près celui d'avant.
- **EIN** (`'ein'`) : un relais (refus de droit → « Soll ich fragen? ») est rattaché au processus de la vue demandée
  (`ANSICHT_PROZESS`, `src/modules/assistent/zustaendig.js`) et la matrice (`zustaendigkeitLesen`) donne la personne :
  « führt aus » d'abord, sinon « entscheidet ». Sinon « Niemand zuständig (Prozess): … » est dit comme un manque.
  La ligne s'affiche sous la question ; la personne voyage dans le message (`meldung.zustaendig`).

Ce qui NE change PAS : la porte d'envoi (`sende`, après le oui) et le destinataire du message (`dispo:<profil>`).
La matrice nomme une PERSONNE, pas un compte ; l'app ne devine pas un compte à partir d'un nom.

## Ce qui change pour qui

Les quinze profils de bureau : sous un refus de droit, la ligne « Zuständig laut Matrix: … » ou « Niemand zuständig ».
Le Mitarbeiter n'a pas de relais (inchangé).

## Limite connue (à trancher)

La matrice n'a AUJOURD'HUI ni magasin ni écran d'écriture (aucun lecteur, aucun écrivain hors `lib/zustaendigkeit.js`).
L'hôte passe `zustaendigkeit` à `AssistentFrage` (prop, absente aujourd'hui) : avec EIN et sans matrice, chaque relance
dit donc « Niemand zuständig » — vrai, et visible. Le magasin de la matrice et l'envoi au compte de la personne
viennent avec CH4 (relais visible dans la Lage, fenêtre F2).

## Compter avant d'allumer (LECTURE SEULE)

```sql
begin read only;
select value ->> 'josan.zustaendig' as schalter from public.app_config where key = 'read_from';
rollback;
```

## Allumer / éteindre

```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"josan.zustaendig":"ein"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'josan.zustaendig' where key = 'read_from';
```

## Banc

`src/modules/assistent/__tests__/nachfassen-zustaendig.test.js` — 15 profils × 5 questions : 100 % des relances avec
une personne de la matrice ou « niemand zuständig » ; exécutant avant décideur ; matrice absente = manque ; porte
inchangée ; AUS = même référence. Rouge avant 8 (assertions), vert 10/10.
