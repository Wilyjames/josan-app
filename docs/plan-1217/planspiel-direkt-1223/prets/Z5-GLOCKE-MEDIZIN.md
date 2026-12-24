# La cloche d'un document médical : qui lit quoi (Z5, 24.12.) — attend le mot du Chef

**Le défaut**, en production : quand la Verwaltung est absente, la personne qui la remplace (le QM aujourd'hui) reçoit « Dokument läuft ab · {personne} · {examen} ». Elle n'a pas le droit d'ouvrir ce document.

**Ce que ferait la migration** 20261224003200 (c4/h104-gesundheit-vertretung-1224 @ e2158bba1a0befd643ff3c2baa3aaf4e19d92bfb) : sans le droit, la cloche dit seulement « Ein Nachweis läuft ab ».

| Qui reçoit la cloche | Aujourd'hui, document médical | Après |
|---|---|---|
| Administrator, Geschäftsführung, Verwaltung | la personne et l'examen | pareil |
| Teamleiter, Einsatzleitung, s'ils remplacent la Verwaltung | la personne et l'examen | « Ein Nachweis läuft ab » |
| QM et tous les autres profils du bureau, s'ils remplacent la Verwaltung | la personne et l'examen | « Ein Nachweis läuft ab » |
| Le Mitarbeiter, pour son propre document | son examen | pareil |
| Tout le monde, document pas médical (SiPo-Schein, Führerschein) | la personne et le document | pareil |

- Seulement les cloches à venir. Aucune ancienne n'est changée : celles déjà reçues par un remplaçant gardent le nom.
- Aucun droit changé. Teamleiter et Einsatzleitung ont personal.gesundheit_lesen, mais pas dokumente.medizinisch.select ; la règle demande les deux.
- Un document inconnu, ou un nom médical rangé ailleurs (« G25 » dans Prüfung), compte comme médical.
- Inverse : tout revient comme avant ; les cloches d'avant n'ont jamais été touchées. Une cloche arrivée courte entre les deux reste courte.

**À décider par le Chef** : la poser ainsi ? Et raccourcir aussi, plus tard, les cloches déjà arrivées ? (Cela ne se défait pas ; ce n'est plus dans la migration.)

**Essais** (données inventées) : banc 7 verts. Treize fichiers voisins : exactement les mêmes rouges avec et sans la migration (cinq ne démarrent pas à cause de 20261223638000, un par l'adresse de build absente). Pas joué : l'app montée, la vraie base.
