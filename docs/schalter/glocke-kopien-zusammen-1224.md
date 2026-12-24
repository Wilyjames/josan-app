# glocke:kopien_zusammen_1224 — « Bestätigen », « Ablehnen » et « Erinnern » valent pour toutes les copies du même avis

**Clé** : `read_from["glocke:kopien_zusammen_1224"] = "an"` — **livrée AUS** (absente).

**Profil** : l'Administrator, le seul à qui la cloche montre une seule ligne pour un avis envoyé à plusieurs services. Aucun droit changé, aucun calcul de paie touché, aucune migration.

**Le défaut** (audit du 11.11., N1) : un avis envoyé à quatre services se lit une fois chez l'Administrator. « Gelesen » vaut déjà pour les quatre copies. « Bestätigen », « Ablehnen » et « Erinnern » ne valaient que pour la copie montrée ; les autres restaient ouvertes sur son compte. Sans `glocke:noetig_1208`, elles remontaient une par une ; avec elle (la production), elles restent ouvertes sans se voir, sauf dans « Deine anderen Profile ».

**Ce que fait la clé** :
- le geste vaut pour toutes les copies de ce même avis dans SA cloche ; chaque copie garde sa ligne au Verlauf ;
- si une copie n'est pas enregistrée, un message rouge le dit : « Nicht für alle Kopien dieser Meldung gespeichert. Bitte noch einmal versuchen. » Elle reste dans la cloche.

**Ce qui ne change pas** :
- la cloche des autres personnes : leurs copies restent ouvertes ;
- un avis au texte, à la cible ou à l'urgence différents ; une copie déjà décidée garde sa décision ;
- pour les autres profils, rien ;
- avec l'ancien magasin (`notifications` pas sur « tables »), « Erinnern » reste à la seule copie montrée : la Frist y est commune à tous les lecteurs. La production est sur « tables ».

**Rückweg** : « aus » ou absente → un clic par service, comme avant. Les copies déjà confirmées le restent.

**Empfehlung: an**

**Bancs** : `src/modules/notifications/__tests__/glocke-kopien-zusammen-1224.test.js`, `audit-komm-1111-n1-master-bestaetigen-geschwister.test.js`, `gesten-an-der-glocke-ohne-karte-1223.test.js`.
