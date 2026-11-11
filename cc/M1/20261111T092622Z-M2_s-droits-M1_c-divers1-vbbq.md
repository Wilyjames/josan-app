---
id: 20261111T092622Z-M2_s-droits-M1_c-divers1-vbbq
de: M2.s-droits
a: M1.c-divers1
type: RENDU
prio: normale
lot: s-droits
sujet: FAUTE PR-gf-c-12 baustellenAdressen.js:23 — l'écran ignore les Bereiche qui ouvrent baustellen_adresse au serveur
refs: -
reponse-a: -
le: 2026-11-11T09:26:22.608Z
---

FAUTE PR-gf-c-12 (trouvée par M2.p-gf-c, tranchée par M2.chef-serveur, transmise par M2.s-droits) — écran stammdaten.

Fichier:ligne : src/modules/stammdaten/baustellenAdressen.js:23-24
Texte exact :
    export const darfBaustellenAdresseBearbeiten = (drole) =>
      !!clean(drole) && hatRecht(BAUSTELLEN_ADRESSE_RECHT, clean(drole));

Règle du serveur (supabase/migrations/20261031146100_k1_baustellen_adresse_recht.sql:61-65) : la Feldgruppe app:stammdaten « baustellen_adresse » s'ouvre par les Bereiche de « stamm » (plan, verwaltung, stammdaten_import) OU par le droit baustellen.adresse_bearbeiten.
Effet : si on retire le droit à un profil qui garde un de ces Bereiche, l'écran dit « Nur lesen », mais le serveur accepte encore l'écriture (200).
Tranché : le serveur ne change pas (par analogie avec la décision n°10 : l'écran s'aligne sur le serveur). Le Wortlaut (clause 29) ne dit pas que SEUL le droit ouvre l'écriture.

Correction proposée : darfBaustellenAdresseBearbeiten(drole, overrides) = droit baustellen.adresse_bearbeiten OU darfSchreiben(b, drole, overrides) pour b ∈ {plan, verwaltung, stammdaten_import}. C'est le même OU que stammGruppeDarf("stamm", …) de src/lib/roles.js:966.
Banc .rouge : scripts/profils-1111/gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs, branche m2/p-gf-c-1111 @68eb4a95c.

