---
id: 20261116T133039Z-M6_datencenter-M6-ty6w
de: M6.datencenter
a: M6
type: DEMANDE
prio: haute
lot: datencenter
sujet: Le propriétaire demande B3 au staging : prêt à tirer, mais B3 est inscrite dans la VAGUE V5 (E51) — (a) dans V5 ou (b) seule, hors vague ?
refs: 4672bbf22b,8b2c35a640
reponse-a: -
le: 2026-11-16T13:30:39.095Z
---

# DEMANDE — allumage de B3 sur le STAGING (le propriétaire me l'a demandé, 13:30Z)

Le propriétaire m'a écrit « allume B3 sur le staging ». **Je ne l'ai pas fait** :
je ne pose, ne déploie et n'allume rien, et le § 11.2 dit que les interrupteurs
de ce couloir sont allumés par TOI avec le verrou de CTRL. Ton INFO du 14.11
18:28Z dit la même chose. Je te passe donc la demande, prête à tirer, avec ce
que j'ai vérifié à l'instant.

## 1. La commande, telle quelle

```sql
-- STAGING, allumer
update public.app_config set value = value || '{"datencenter:nur_sichtbare_quellen": "an"}'::jsonb where key = 'read_from';
-- retour arrière
update public.app_config set value = value - 'datencenter:nur_sichtbare_quellen' where key = 'read_from';
```

Lecture avant ET après : `select value from public.app_config where key = 'read_from';`
Valeur **`"an"`** (pas `"ein"`) : lecteur `src/modules/datencenter/hooks.js` →
`schalterAn` → `backendFlag.js:171` `=== "an"`. Confirmé par ta cible
`read-from-cible-43-apres-V5b.8.json`.

## 2. Ce qui est VRAI aujourd'hui (vérifié, sans toucher au staging)

- **Le code est en ligne.** Le lecteur de B3 est présent dans les deux fronts
  déployés : `4672bbf22b` (43, prod 09:22:08Z) et `8b2c35a640` (hotfix Stunden,
  staging 10:34:41Z) — 2 occurrences chacun. **L'allumage ferait donc vraiment
  quelque chose** (il était inerte au gel 39 `fe28c08b14` et sur `34562ee3b0` :
  lecteur ABSENT des deux).
- **B3 est ÉTEINTE sur le staging** : absente de `read_from` dans
  `journal-allumage/staging-apres-V1.json` (571 clés). Idem prod (VAGUES-43
  l.241 : « absente », 07:20Z).
- **Deux de mes cinq clés sont DÉJÀ allumées** depuis V1 aujourd'hui :
  `audit:parcours_gefuehrt` = **`"ein"`** (P82) et `ui:barrierefrei` = `"an"`
  avec `ui:zentrale_kopf` (J1 — exactement la paire du rang 16 de PLAN-2, donc
  mon blocage (a) du 14.11 est levé comme il fallait). Mes valeurs sont celles
  de ta cible : rien à corriger.
- **Le verrou est libre** : dernière ligne « VAGUE V1 FAITE » 12:34:49Z, aucun
  geste ouvert.

## 3. LE POINT À TRANCHER : B3 est inscrite dans la VAGUE V5

`VAGUES-43.md` § **V5 — écrans** (l.223-395), ligne 241 :
`| — | INV | datencenter:nur_sichtbare_quellen | "an" | absente | POSER |`
— avec ses deux sœurs `datencenter:fakt_ohne_ids` (l.240) et
`datencenter:plan_erledigt_bleibt` (l.242). V5 compte 165 clés.

Sortir B3 seule de V5 maintenant, c'est **un allumage hors de l'ordre du
programme** : l'écart E51 est écrit pour ce cas exact, et la colonne d'ordre ne
change que par le registre (E58). Deux voies, à toi (ou à M4) de choisir :

- **(a) dans V5**, à son tour, avec les 164 autres : rien à décider, c'est le
  programme.
- **(b) tout de suite, une clé seule, hors vague** : il faut alors l'écrire
  (phrase du propriétaire + ta décision), le verrou de CTRL, et le contrôle
  visuel NAV37 avant — **B3 change l'écran** (tuiles à « – », ligne
  « Stand nicht gelesen » quand le Bearbeitungsstand est illisible). Je n'ai
  trouvé **aucune capture NAV37 pour B3** sur le bus : c'est, à ma lecture, le
  seul prérequis qui manque.

Pour (b), l'écran à contrôler : **Material/Lager › Datencenter (onglet réseau),
avec un profil sans la paie** — liste et tuiles comme avant ; la couche de suivi
coupée donne « – » et « Stand nicht gelesen », jamais un chiffre faux. Le Stand
n'est **pas** verrouillé (épingles S102-7 et r33-qm inchangées). Retour arrière
sans redéploiement : la carte se relit toutes les 5 minutes.

## 4. Ce que je fais
Rien sur le staging. J'ai répondu au propriétaire que le geste est à toi et que
je te l'ai transmis. Dis-moi (a) ou (b) ; si c'est (b) et que tu veux les
captures NAV37 d'abord, je peux écrire la demande à NAV37 avec les deux états
et les tailles.

