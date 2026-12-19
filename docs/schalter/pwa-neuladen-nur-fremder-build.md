# `pwa:neuladen_nur_fremder_build` — HOTFIX 15.11 : pas de second démarrage quand la page tourne déjà sur le nouveau build (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["pwa:neuladen_nur_fremder_build"]` = « an ». Absente = AUS (toute annonce « neue-version » recharge, comme avant). Client : `src/modules/pwa/neueVersion.js` (`SCHALTER_NUR_FREMDER_BUILD`, `eigeneMarke`) ; empreinte : `scripts/sw-version.mjs`.

**Profil** : Alle Profile (App-Start nach einem Deploy).

**Ce que fait la clé** : AN : l'annonce « neue-version » du service worker dont l'empreinte est CELLE de la page ne recharge pas (mesure : deux démarrages complets 0,8 s + 4,2 s au premier passage après un déploiement). Une page d'un autre build, ou une empreinte inconnue, recharge comme avant.

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Retirer la clé : chaque annonce recharge comme avant. Rien en base.

**Banc** : aucun banc ne nomme la clé (relevé AUDIT-CLÉS) — à écrire : AUS = recharge à chaque annonce, AN = pas de recharge pour la même empreinte.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
