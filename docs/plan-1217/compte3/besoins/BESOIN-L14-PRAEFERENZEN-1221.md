# BESOIN L14 §7.3 — trois fonctions SQL des préférences (pour COORD2)

Décision du Chef, 21.12, donnée dans la fenêtre K-PS-HOTES : « seul le concept est plus grand… si ça entre dans le concept il
n'y a pas d'interdit ». L14 §7.3 est débloqué. Le client (praeferenzen1221.js, praeferenzenTor1220.js) appelle ces trois
fonctions ; aucune n'existe dans supabase/migrations. Tant qu'elles n'existent pas, l'écran affiche « nicht gelesen ».
Aucune donnée de paie, aucun nom enregistré : ressource_id est l'identifiant du solveur.

À vérifier d'abord par COORD2 : la table des préférences du lot 22 existe-t-elle en prod ? Si non, elle fait partie du besoin.

## 1) v2_praeferenzen_lesen()
- Renvoie setof (id uuid, art text, ressource_id text, engagement_id text null, baustelle text null).
- stable, security definer, search_path ''.
- Droit : la vue plan ; sinon 42501. Clé serveur concept:v2_praeferenzen_1220 éteinte : 55000.
- N'écrit rien.

## 2) v2_praeferenz_setzen(p_art text, p_ressource_id text, p_engagement_id text, p_baustelle text)
- Renvoie la ligne ou son id.
- p_art dans fahrzeug | material | buero ; projekt refusé depuis le Planspiel ; valeur invalide : 22023.
- Droit schreiben.plan ; sinon 42501. Clé éteinte : 55000.
- Insère une préférence ; même art + ressource + baustelle : idempotent.

## 3) v2_praeferenz_loeschen(p_id uuid)
- Mêmes droits et même contrôle de clé. Supprime cette préférence seulement.

## Pour les trois
- revoke all from public, anon ; grant execute to authenticated.
- Le client traduit déjà 55000, 42501, 22023, PGRST202 et 42883 en messages allemands.
- Côté client, la garde H4 ③ (garde-serveur) a reçu un nachtrag pour ces trois noms, sur autorisation du Chef (lot L14 de K-PS-HOTES).
