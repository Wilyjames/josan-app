# fix:planspiel_herkunft_1222

**Clé** : `read_from["fix:planspiel_herkunft_1222"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture, aucun droit élargi. Agit avec `planspiel:innen_modell_1222` (les bâtiments dessinés) et `fix:planspiel_plan_stand_1222` ; sans la seconde, seuls l'état des sources et les montants partiels des Finanzen se voient.
**Profil** : tout profil qui ouvre l'écran « plan » ; ce qui touche le Leistungsnachweis seulement avec l'écran « ln ».
**Rückweg** : clé absente, illisible ou ≠ "an" → rien n'est lu, les bâtiments sont ceux d'hier à l'octet. SQL : `update public.app_config set value = value - 'fix:planspiel_herkunft_1222' where key = 'read_from';`

**Pourquoi** (AUDIT-CHEF-1222 §5, §9, §10 : AU-5.3, AU-9.1, AU-10.C10) : dans la ville, un plan, une supposition, un constat et une preuve se ressemblaient ; un total connu en partie passait pour entier ; une correction tardive effaçait l'ancienne valeur ; une source tombée ne disait ni depuis quand, ni ce qui avait changé à son retour.

**Ce que la clé fait**, dans la fiche d'un objet de la ville :
- « Worauf beruht das? » : chaque donnée d'une Schicht (Plan, Zusagen, Stunden, Leistungsnachweis) porte un mot et un signe, toujours les mêmes : ▣ veröffentlichter Plan, ▢ Planentwurf, ≈ Annahme, ● festgestellt, ✓ belegt, ↻ nachträglich korrigiert, ? nicht gelesen, … wartet, ~ geschätzt, – trifft nicht zu, 0 gemessen: 0, ◐ nur teilweise bekannt, ! fehlt ;
- un total d'heures (Baustelle, anciens Nachweise) ou un coût (Finanzen) connu en partie : « nur teilweise bekannt », le minimum connu et ce qui manque ;
- « Was war wann bekannt? » (Schichten passées) : ce qu'on savait à la fin du jour de la Schicht, chaque changement avec sa date, l'ancienne et la nouvelle valeur, le nombre de jours après la Schicht, et ce qu'on sait aujourd'hui ;
- dans « Vier Daten je Fakt », la « Letzte Prüfung » de la Durchführung est l'heure de la Prüfung de l'Einsatzleitung ;
- au pied du bâtiment : « Unvollständig seit … » avec la date du dernier état complet ; au retour de la source, le nombre d'objets changés, et dans leur fiche « Zwei Stände » (avant la panne, recalculé).

**Limites dites à l'écran** : le Verlauf est lu sur 14 jours ; plus ancien, coupé, éteint, ou muet sur un fait que l'app connaît → « nicht vollständig gelesen » ou « nicht gelesen », jamais « keine Änderung ». L'état des sources vit dans la mémoire de l'onglet : il ne survit pas à un rechargement ; un autre compte ou profil l'efface.
**Sources** (lecture seule) : le Verlauf (`lib/verlauf.js#verlaufListe`, domaines durchfuehrung et ln, une lecture par minute au plus), `state:elkontrolle`. Aucun auteur, motif, commentaire ni fichier ne sort ; le nom d'une personne suit la règle des noms du bâtiment.
**Fichiers** : `host/herkunft1222.js`, `domaenen/_herkunft1222.js` (neufs) ; `host/planStand1222.js`, `host/innenW1Modell1222.js`, `host/innenModell1222.js`, `domaenen/_planStand1222.js`, `_w1.js`, `baustellen.js`, `berichte.js`, `bild/Fiche.jsx`. Générés : `fichenIndex.json`, `schalterManifest.json`.
**Banc** : `host/__tests__/herkunft-1222.test.jsx` (UTC et Europe/Berlin).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an**, avec `planspiel:innen_modell_1222` et `fix:planspiel_plan_stand_1222`.
