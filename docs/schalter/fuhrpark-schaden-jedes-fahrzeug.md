# Interrupteur `fuhrpark:schaden_jedes_fahrzeug` (AUS par défaut)

**T02**, porteur M1.ba-05, 12.11.2026 : déclarer un dégât, un Unfall ou une Panne sur tout véhicule que le Mitarbeiter a utilisé (pool, Fahrgemeinschaft), avec photo et date.

## Ce qu'il fait
- **AUS** (défaut) : aucun bouton. Le profil MA est exactement celui d'aujourd'hui (« Panne melden » sur le seul véhicule attribué), et la porte serveur refuse (42501).
- **EIN** : un bouton « Schaden / Unfall melden » dans la carte MEIN FAHRZEUG du profil.
  - La liste des véhicules ne montre que ceux que le MA a utilisés : attribué, Zuordnung, PV non révoqué, ou Fahrgemeinschaft où il est conducteur ou passager.
  - On choisit Panne, Schaden ou Unfall, et le moment : dans le passé, jamais dans le futur, au plus 7 jours sans motif « Warum erst jetzt? ».
  - Lieu et photo sont facultatifs. La photo passe par `fotoAnhang.js` ; sans réseau, le texte le dit et la déclaration part sans photo.
  - L'écriture suit le même cycle que la panne d'aujourd'hui : `typ: "panne"`, `panneStatus: "gemeldet"`, la nature dans `schadenArt`. Le Fuhrpark la traite à l'écran d'aujourd'hui, rien ne change en aval.

## Prérequis
Migration `20261113432330_fuhrpark_schaden_jedes_fahrzeug.sql`, qui crée `public.fuhrpark_schaden_melden`. Numéro attribué par M1 (travail/NUMEROS.md) ; relecture A.mig. Sans la fonction (42883/PGRST202), le client écrit par la règle propre d'aujourd'hui (`ereignisse` `nur_neu`, `id:meldungMaId`).

## Ce qui reste (dit à A)
Un client qui écrit le blob directement par la règle propre n'est pas jugé sur le véhicule. Fermer ce chemin retirerait un droit : ce serait seulement derrière un interrupteur AUS séparé, sur décision.

## Allumer / éteindre
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"fuhrpark:schaden_jedes_fahrzeug":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'fuhrpark:schaden_jedes_fahrzeug' where key = 'read_from';
```

## Preuve avant d'allumer en prod
En staging, avec un profil MA :
1. un Unfall sur un véhicule du pool pris par PV, daté d'hier, avec photo ;
2. la panne visible au Fuhrpark, avec la photo ;
3. un véhicule jamais utilisé, absent de la liste et refusé par la porte ;
4. un moment de plus de 7 jours, refusé sans motif.

## Bancs
- `src/__tests__/t02-schaden/t02-schaden-jedes-fahrzeug.test.jsx` (règle, client, écran)
- `src/__tests__/t02-schaden/t02-schaden-pglite.test.js` (porte serveur)

**Profil** : Sichtbar für: nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20045` (`ProfilMaquette`).
