# Clé `vernetzung:admin_tuer_1217` — V9a : les Zugänge par la porte admin-accounts, hors de la fenêtre

**Profil** : Büro mit Zwilling-Regler — „Aufträge des Zwillings“ für Zugänge; die Porte admin-accounts prüft wie heute in der Kontoverwaltung (gleiche Gardes). Rechte unverändert.

read_from["vernetzung:admin_tuer_1217"] = "an" · par défaut AUS (clé absente) · client seulement · aucune migration.

**Ce que fait la clé** :
- Avec la clé du domaine plan (`vernetzung:wirkung_plan_1217`) AN, plan.js enregistre quatre gestes par-dessus les siens. Ils gardent le même id et passent par `src/lib/adminTuer.js`, qui est la copie fidèle de `callAdmin` et de `demoAdmin` de KontoView. App.jsx ne gagne aucune ligne.
- Zugang aktivieren / deaktivieren : plafond 4. Le Rückgängig pose l'état inverse.
- Rollen speichern : plafond 4. Le Rückgängig remet les rôles d'avant ; le serveur refuse une liste périmée (409 veraltet).
- Zugang einladen : plafond 3, car le courrier parti ne se rappelle pas.
- Zugang löschen : plafond 3, car la suppression est définitive.
- Passwort : reste à 1 ; le Zwilling ne connaît ni ne donne un mot de passe.

**Gardes reprises de KontoView** :
- on ne se désactive pas soi-même et on ne se supprime pas soi-même ;
- on ne se retire pas à la fois Administrator et Geschäftsführung ;
- si le compte connecté est inconnu, rien ne s'écrit ;
- la cloche « Zugang deaktiviert / gelöscht / Recht entzogen » part après l'écriture ;
- le serveur trace au Verlauf, comme avant.

**Vorführmodus** (`josan_demo`) : le même monde simulé et les mêmes refus (429, 409, 404). Choix noté : ce monde est propre au module ; la liste ouverte dans KontoView garde le sien.

**AUS** : rien n'est enregistré. Les gestes restent ceux de V6.reprise : plafond 1, raison KONTO_DEMO.

**Retour** : retirer la clé. Les gestes reviennent au prochain chargement. Aucune donnée n'est à reprendre.

**ETAT-CIBLE** : pas d'entrée, car aucune migration ne lit cette clé (T12 : ETAT-CIBLE couvre exactement les gardes des migrations).

**Banc** (UTC et Europe/Berlin) : `src/lib/vernetzung/__tests__/wirkung-v9a-admin-tuer.test.js`.
