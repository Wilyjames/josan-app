# concept:v2_heute_buero_1219 — V2 · « Heute » proactif côté bureau : Josan dit d'abord les comptes du jour (décision D9, K-HEUTE-BUERO)

**Clé** : `read_from["concept:v2_heute_buero_1219"] = "an"` — livrée **AUS** (absente, « aus », vide = AUS).
Lue par `src/modules/v2/ansicht/heuteBuero/schalter.js` (`heuteBueroAn`).

**Abhängigkeit** : agit SEULEMENT avec `concept:v2_echte_daten_1217` AN. Clé AN mais `concept:v2_echte_daten_1217` AUS → la clé
ne fait RIEN (aucun concept:v2_* AN sans la lecture réelle) : `heuteBueroAn()` vaut faux, l'accueil est identique à l'octet.

**Profil** : Geschäftsführung, Administrator und Einsatzleitung (Disposition) — `chefin`, `master`, `einsatzleiter`. Alle anderen
Büro-Profile und der Mitarbeiter sehen nichts Neues (der Mitarbeiter hat dieses Startbild nicht ; sein Heute bleibt `josan.ma_heute`).
Note : la décision D9 dit « dispo » ; l'app n'a pas de profil `dispo` (lib/roles.js DROLE_LABEL) — la Disposition est l'Einsatzleitung
(`v2/pilot/plan.js` UMFANG : disposition → einsatzleiter).

**Rückweg** : `concept:v2_heute_buero_1219` absente ou ≠ "an" (ou `concept:v2_echte_daten_1217` ≠ "an") → `heuteBueroDazu` rend
l'élément de l'hôte TEL QUEL (même objet) : aucun hook, aucun calcul, accueil identique à l'octet.

**Empfehlung: an** — en même temps que `concept:v2_echte_daten_1217` (sans elle, la clé ne fait rien).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien de la paie n'est lu ni importé ; aucun projet.

**Standardwerte** : clé absente = AUS. Profils : `chefin`, `master`, `einsatzleiter` (liste fermée `HEUTE_BUERO_PROFILE`).

## Ce que fait la clé (AN + echte_daten AN)
Sur l'accueil « Lage » du bureau (`src/modules/smart/components/Lage.jsx`, ligne existante complétée + import en bas), sous la
salutation, Josan parle le premier :

> **Josan**: **3** Schichten heute offen · **2** Anträge warten

- **Schichten heute offen** : la Lage réelle filtrée par les droits (`anschluss/lageTor.js` `v2LageFuerLeser`, lecteur existant de la V2
  echte Daten) ; les Schichten dont le segment commence aujourd'hui (jour de Berlin) et dont le PLAN laisse au moins un poste ouvert
  (`lage/planPosten1219.js` `planPosten`). « Offene Schichten heute nicht gelesen » si : rien relayé, pas de droit plan, Wochenplan
  non lu, semaine lue sans aujourd'hui, ou un plan d'équipe illisible.
- **Anträge warten** : l'état relayé (`anschluss/appStand.js`, champ `antraege`), statut « eingereicht » (= App.jsx, Diagnose).
  « Wartende Anträge nicht gelesen » sans droit `antraege` (sicht.js) ou sans source relayée.
- Jamais 0 à la place d'un « nicht gelesen ». Aucun montant, aucun motif (d'absence ou autre), aucun id technique, aucune ville :
  seulement deux nombres.
- Aucune nouvelle requête Supabase, aucune migration, rien d'écrit ni d'envoyé.

## Woher die Zahlen kommen (Relecture K-REVUE-5, D1)
Die Zahlen kommen aus dem **gelesenen Wochenplan**: der Relais `appStand` wird nur von `PlanZwilling` (`v2/ansicht/planHost.jsx`)
gefüllt, und der hängt nur am Bildschirm « Wochenplan » (App.jsx, `view === "plan"`). Vor der ersten Öffnung des Wochenplans in der
Sitzung sagt das Startbild deshalb ehrlich « Offene Schichten heute nicht gelesen · Wartende Anträge nicht gelesen » — nie eine
erfundene Zahl, nie 0. Ein Relais schon beim Start wäre ein anderer Lot (App.jsx ist gesperrt) ; COORD2 entscheidet.

## Modèle
`josan.ma_heute` (`src/modules/assistent/maHeute.js`) : côté Mitarbeiter, Josan pose « Was fehlt für meine Schicht? ». Son chemin passe par
`AssistentFrage.jsx` (épinglé) : le bureau passe par un point d'entrée voisin non épinglé (l'accueil Lage). Le comportement MA est inchangé.

## Preuves
Banc `src/modules/v2/ansicht/heuteBuero/__tests__/heute-buero-1219.test.jsx` (UTC et Europe/Berlin, sous la wache stricte) :
AUS octet identique à l'« avant » calculé, comptes exacts sur données de banc, « nicht gelesen », profils, contre-épreuves.
