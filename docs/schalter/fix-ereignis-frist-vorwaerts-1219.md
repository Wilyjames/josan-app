# fix:ereignis_frist_vorwaerts_1219 — Ereignis-Frist geht nicht zurück (zwei Geräte, F44, Patch des Kontos 2)

**Clé** : `read_from["fix:ereignis_frist_vorwaerts_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an** (correctif deux appareils).
Lue par la migration `20261218595600_zwilling_ereignis_frist_vorwaerts` (porte `public.zwilling_ereignis_melden`, en prod depuis
20261213730700). Inverse : `supabase/rollback/20261218595600_zwilling_ereignis_frist_vorwaerts_inverse.sql` (corps de 730700 à l'octet).
Patch préparé et prouvé par le compte 2 (C2-PATCHS-SQL 07, F44), mis sous clé par la fenêtre DOSSIER.

**Profil** : alle Büro-Profile, die Ereignisse melden oder sehen (Einsatzleiter, Chefin, …) — ein zweites Gerät setzt eine Frist nicht mehr zurück und öffnet keinen geschlossenen Fakt wieder.

**Écart corrigé** : un second appareil qui envoie une frist PLUS ANCIENNE (sans relire) la faisait reculer et rouvrait un fait fermé.

**AN** : `frist = greatest(ancienne, nouvelle)` (une frist ne s'efface pas non plus) ; le titre (qui porte la date) suit la frist
retenue ; un fait fermé ne se rouvre que si la frist AVANCE (ou passe de vide à une date). Corriger une frist vers une date plus
ancienne ne passe plus par cette porte : un humain ferme le fait.

**Valeurs par défaut posées** : aucune. Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" → clause ON CONFLICT de 20261213730700 à l'identique (frist reprise telle quelle, réouverture dès qu'elle change). En base : la migration ne crée aucune table (elle redéfinit la seule porte `zwilling_ereignis_melden`) ; les faits écrits pendant que la clé était « an » restent dans `zwilling_fakten` avec leur frist et leur état (rien n'est réécrit à l'arrêt). Retrait complet : l'inverse rend le corps de 730700.

**Banc** : `src/__tests__/c2-patchs-sql/f44-ereignis-frist-pglite.test.js` (AN + AUS + inverse), `src/modules/v2/kanal/__tests__/zwei-tabs-c2-server-1219-pglite.test.js`.
