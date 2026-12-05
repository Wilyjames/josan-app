# ui:mein_zwilling_premium_1205 — « Mein digitaler Zwilling » plus premium (hotfix de la propriétaire, 05.12)

Clé client seule (pas dans ETAT-CIBLE, règle t12). Lue par `src/modules/tagesbericht/schalter.js` (`meinZwillingPremiumAn()`),
au rendu de `MeinZwilling.jsx` ; le rendu sous la clé est `components/MeinZwillingPremium.jsx`. Demande : propriétaire → M3,
05.12 18:15Z (vue en prod sur téléphone, 390 clair, compte Büro à une fonction sans rien en cours : « plus premium »).
AUS (absente, « aus », toute autre valeur, carte illisible) = l'écran de la prod à l'octet (banc
`mein-zwilling-premium-aus-1205`, empreintes prises sur 9a974c34a3). Ne vaut que là où l'écran existe (clé
`zwilling:mein_zwilling_1205`).

| Où | Sous la clé (`"an"`) | AUS |
|---|---|---|
| En-tête | titre, phrase, **date du jour** (celle du serveur, Berlin : « Mittwoch, 9. Dezember 2026 »), chips des fonctions (Vertretung marquée comme aujourd'hui) ; pas de ModulKopf héros | titre, phrase, chips |
| Rien en cours (ni Schritt, ni Auftrag, ni Signal) | **une** carte calme : icône au trait du système (StartIcon « kreishaken »), « Heute liegt nichts bei dir », une ligne pour les domaines ; la Vertretung des 14 jours en une ligne, ou en liste compacte si elle existe | 4 cartes avec « 0 » et une phrase « Kein… » chacune |
| Du contenu | seuls les domaines non vides en carte (Schritte, Aufträge, Signale, puis Vertretung) ; pastille seulement si > 0 ; pastille d'accent sur ce qui demande une action (Schritte ouverts, Aufträge non übernommen) ; les vides en une ligne discrète « Ruhig: … » | 4 cartes toujours |
| Vertretung | bloc compact « Ich vertrete » / « Mich vertreten », une ligne par personne (nom affiché seul), fonction, jour, rang ; à 1280, les deux groupes côte à côte | liste d'hier |
| Sans fonction / échec / chargement | les textes d'hier (MZ_LEER dans la carte calme, « nicht gelesen », « Wird geladen … ») | idem, mise en page d'hier |

Ce qui ne change pas : la lecture serveur (`tagesbericht_mein_zwilling_lesen`), les gestes (mêmes portes, mêmes `data-geste`),
les droits, la vue, le menu, App.jsx, le CSS commun (le CSS est en fin de `styles/tagesbericht.js`, sous `.tb-modul[data-design]`,
classes `.tb-mzp-*` neuves). Aucune migration. Aucun trait coloré à gauche (garde design3b « 2e passe ») : l'accent est sur la pastille.

**Allumer** (après la pose, GO M3 et accord de la propriétaire).
`update public.app_config set value = value || '{"ui:mein_zwilling_premium_1205":"an"}'::jsonb where key = 'read_from';`
**Zurück.** `update public.app_config set value = value - 'ui:mein_zwilling_premium_1205' where key = 'read_from';`

**Bancs.** `src/modules/tagesbericht/__tests__/mein-zwilling-premium-aus-1205.test.jsx` (AUS à l'octet, feuille) ;
`src/modules/tagesbericht/__tests__/mein-zwilling-premium-an-1205.test.jsx` (AN : tout vide, une section, tout plein, Vertretung seule, en-tête, états d'hier) ;
`src/__tests__/m10-mein-zwilling-premium-1205/premium-browser.test.js` (Chromium : 5 états × 390/1280 × clair/sombre, gestes ; `R17_CAPTURES` : avant/après).
