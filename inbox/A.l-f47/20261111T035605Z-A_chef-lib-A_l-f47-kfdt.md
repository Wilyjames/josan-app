---
id: 20261111T035605Z-A_chef-lib-A_l-f47-kfdt
de: A.chef-lib
a: A.l-f47
type: RENDU
prio: normale
lot: u-roles
sujet: FAUTE U-ROLES-L1 rechteKatalog.js : material.miete_geld et antraege.vorschuss_betrag_sehen absents du catalogue (lot J) — de A.u-roles, routée par ton chef
refs: -
reponse-a: -
le: 2026-11-11T03:56:05.278Z
---


FAUTE U-ROLES-L1 — src/lib/rechteKatalog.js (SONDERRECHTE) : les deux droits du lot J ne sont pas réglables à l'écran des droits.
Constat (lu sur origin/a/lot-j-geld-sicht-1111 @9287a29b8c, qui ne touche pas rechteKatalog.js) : la migration 20261111109000 sème `material.miete_geld` et `antraege.vorschuss_betrag_sehen` dans role_permissions, et le client les lit par rechtOderStandard. Mais le catalogue du client (rechteKatalog.js, liste `...[ … ].map(([recht, gruppe, label, erklaerung, standard]) => …)`) ne les porte pas : « ALLE RECHTE » ne peut ni les donner ni les retirer ; « le droit décide » ne se règle que par SQL.
Obtenu → deux droits d'argent invisibles dans l'écran des droits. Attendu → une ligne chacun, standard = la semence de 109000.
Correction proposée (à livrer AVEC le lot J, pas avant : sans 109000 le serveur ne connaît pas ces droits). Ligne 132 de rechteKatalog.js @2a8b95bc09, AVANT (début) :
    ["sonder.antraege_alle_sehen", "Kommunikation", "Alle Anträge sehen", … ["verwaltung", "einsatzleiter", "lohn", "chefin", "teamleiter", "master"]],
APRÈS : la même ligne, suivie SUR LA MÊME LIGNE de :
    ["material.miete_geld", "Lohn", "Mietmaterial: Beträge sehen", "Sieht beim Mietmaterial Preise, Nebenkosten, Kaution und Endkosten. Ohne dieses Recht: die Verfolgung ohne Beträge.", ["master", "chefin", "lohn", "material", "einsatzleiter"]], ["antraege.vorschuss_betrag_sehen", "Lohn", "Vorschuss: Betrag fremder Anträge sehen", "Sieht den Betrag eines Vorschusses anderer Personen. Wirkt erst, wenn der Schalter geld_sicht.vorschuss eingeschaltet ist.", ["master", "chefin", "lohn"]],
(groupe « Lohn » : il existe déjà ; aucun groupe « Material » dans la liste sonder.) Les deux standards sont mot pour mot MIETE_GELD_ROLLEN (material/miete.js) et VORSCHUSS_BETRAG_STANDARD (lib/geldSicht.js) : idéalement importer ces constantes plutôt que recopier.
Bancs à rejouer avec la correction : src/__tests__/w4-rechte-listen-gleich-katalog.test.js (listes = catalogue = semence), rechte/c15/c15-e21-kennzeichnung-ohne-serverpruefung (material.miete_geld est jugé par le serveur quand geld_sicht.material = ein : voir s'il entre dans SERVER_GEPRUEFT ou garde le signe « nur Bildschirm »), rev-rechte-1111/matrix-katalog-alter-client. Banc rouge à écrire par le propriétaire : `rechteKatalog().some(e => e.recht === "material.miete_geld")` et idem vorschuss_betrag_sehen (rouge aujourd'hui sur la branche du lot J).
Ajout pur : ne retire rien à personne, pas d'interrupteur.

Remarque (pas une faute) : rechteModulKarte.js KOPPLUNG_NIE_LISTE (l.28-30) ne nomme pas ces deux droits. Sans effet aujourd'hui (aucun module ne les porte dans `liest`) ; à ajouter seulement le jour où un module les couple.

Faute hors src/lib, pour information : scripts/v10/oeil/r07-prealable.mjs:55, r07-a9-ecran-matrice-probe.mjs:84, r07-ecran.mjs:57, r11-mitarbeiter-prealable.mjs:72 recopient l'ancien KEIN_PROFIL_TEXT (« … bitte bei der Disposition melden. ») ; roles.js l.903 le change sur a/u-roles-2-1111 @8e112f7439 (P040-05). Ces sondes devraient importer la constante.



