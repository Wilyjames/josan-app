# Interrupteur `read_from["ketten:ersatz_abgelehnt_1130"]` — L1 vague 2 (30.11.2026, C03-ERSATZ)

Code : `src/lib/ketten/ersatzAbgelehnt.js` (`ersatzAbgelehntLage`, `ersatzAbgelehntWeiter`) ; bandeau
`src/modules/ketten/components/ErsatzAbgelehnt.jsx`, peint par `ErsatzKetteHost.jsx` (deux lignes remplacées, nombre de lignes inchangé).
Bancs : `src/__tests__/l1-plan-1130/v2-ersatz-abgelehnt.test.js`, `src/__tests__/l1-plan-1130/v2-ersatz-abgelehnt-bandeau.test.jsx`.
Aucune migration. Côté client seulement : la clé n'entre pas dans `ETAT-CIBLE.json`.

## Ce que c'est
Quand le remplaçant posé par la chaîne d'absence REFUSE sa Schicht (conf2 `st = "abgelehnt"`), le dossier
montrait « im Plan, abgelehnt » et s'arrêtait : le remplaçant ne se change plus une fois l'étape 1 partie
(`ersatz_gesperrt`), et personne ne proposait le suivant.

## AUS (défaut)
Rien ne change : ni état, ni bandeau, ni geste (le geste appelé refuse `ersatz_abgelehnt_schalter_aus`).

## AN
- État `ersatz_abgelehnt` : le bandeau nomme le refus et propose le premier candidat du Planungsassistent qui n'est
  ni l'absent, ni le refuseur, ni un remplaçant déjà refusé dans ce dossier, ni « nicht verfügbar ».
- « Nächsten Ersatz einplanen » : l'étape 2 se retire (la cloche du refuseur), puis l'étape 1 (la cellule revient
  à l'absent, `ersatzZurueck`), puis `vorbereiten` inscrit le suivant (`kontext.abgelehnteErsatz` garde la trace).
  Les deux étapes redemandent un oui neuf ; rien ne repart seul. Chaque morceau passe par sa porte et son Verlauf.
- Une étape au-delà de la 2 déjà partie (message envoyé, irréversible) : refus `ersatz_abgelehnt_andere_schritte`,
  rien n'est touché ; le dossier se termine par « Kette abbrechen ».
- Le plan n'est pas envoyé ; Plansperre et la logique d'envoi ne sont pas touchées. Aucune donnée de paie.

## Qui perd quoi
Personne. Un trou qui restait sans issue reçoit un chemin, derrière deux ouis.

## Basculer
`update public.app_config set value = value || '{"ketten:ersatz_abgelehnt_1130":"an"}'::jsonb where key = 'read_from';`
retour : `value - 'ketten:ersatz_abgelehnt_1130'`.
