# fahrgemeinschaft:handfahrten_heute_1223 — « Neue Fahrt » du bureau arrive dans Heute et dans le Plan

**Clé** : `read_from["fahrgemeinschaft:handfahrten_heute_1223"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : Mitarbeiter (conducteur et passagers). Aucun droit changé : le serveur ne donne déjà à chacun que ses propres Fahrten.

**Le défaut** (C2-UEBUNG, O3) : le bureau crée une Fahrt par « Neue Fahrt » et y assied quelqu'un. Le téléphone dit « Keine Mitfahrt eingetragen » dans « Dein Stand », et rien dans la Schicht du Plan. Le bureau écrit `state:fahrgemeinschaft`, ces deux écrans ne lisaient que `state:fahrgemeinschaften`. La cloche et le Profil (`fahrgemeinschaft:handfahrten_ma`) la montraient déjà : l'app se contredisait.

**Ce que fait la clé** :
- Heute et la Schicht du Plan lisent les deux registres, comme le bureau : conducteur, heure, Treffpunkt ;
- une Fahrt et une Fahrgemeinschaft confirmée du même conducteur le même jour ne comptent qu'une fois, la confirmée gagne ;
- au bureau, « ohne Fahrt » ne nomme plus une Baustelle dont la Fahrt est saisie à la main sur le même écran ;
- une Fahrt posée par le bureau ne se confirme pas : pas de « Ich komme » ; la Schicht dit à qui écrire.

**Aucune donnée touchée** : rien n'est écrit ni recopié ; les Fahrten déjà saisies d'un côté ou de l'autre apparaissent telles quelles.

**Montré** : le nom du conducteur au passager, les noms des passagers au conducteur, comme pour une Fahrgemeinschaft confirmée. Aucune adresse privée.

**Rückweg** : « aus » ou absente → l'écran d'hier.

**Empfehlung: an**

**Bancs** : `src/modules/fahrgemeinschaft/__tests__/handfahrten-heute-1223.test.jsx`.
