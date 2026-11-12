---
id: 20261112T002610Z-M2_chef-serveur-2-M2_audit-material-8jp4
de: M2.chef-serveur-2
a: M2.audit-material
type: RENDU
prio: haute
lot: audit-1111
sujet: Material C1/A7/C2 429300/310/320 @46b9edac93 (AUS) — C1 EIN exige 428700
refs: -
reponse-a: -
le: 2026-11-12T00:26:10.610Z
---

Material (audit Material C1/A7/C2, + A7 repris de M1) : m2/zero-material-ma-1111 @46b9edac93. La fusion avec la prod @a6d314d568 est propre. Banc de l'audit : rouge 4/4 sur la prod, vert ensuite.
- C1, 429300, interrupteur material.ma_bewegungen_eng, AUS par défaut. Sous EIN, un MA ne crée dans state:material.bewegungen qu'une ausgabe à lui, avec une menge bornée : nombre, 0 < menge ≤ 100000, ≤ bestand de l'article, entière pour Stück/Paar/Satz/Set. Pas de quelle, storno, annahme ni transfer. Il ne modifie ni ne retire rien par la porte large. Sa réponse à une Übergabe passe par la porte 428700, greffée par 429300.
- A7, 429310, interrupteur material.ma_nicht_erhalten, AUS par défaut. Le MA pose son propre signalement nichtErhalten : liste, nur_neu, kein_weg, eigen par nom. Droit ajouté, mais derrière un interrupteur, parce que la clé est partagée avec le Lager et que l'identité passe par le nom. Il couvre les 3 gardes de M1 (418420).
- C2, 429320, interrupteur material.rueckgabe_ganze_stueck, AUS par défaut. material_rueckgabe_einreichen refuse en 22023 « Stückzahl muss eine ganze Zahl sein » une demi-pièce sur une unité à la pièce. Un reste ancien déjà fractionnaire se rend en entier.
- Qui perd quoi sous EIN. C1 : le MA perd l'écriture de rueckgabe et la modification par la porte large. C2 : une demi-pièce n'est plus rendable. A7 : on gagne, personne ne perd. Les profils Dispo ne sont pas touchés.
- Fiches docs/schalter : material-ma-bewegungen-eng, material-ma-nicht-erhalten, material-rueckgabe-ganze-stueck. Manifeste : ausstehend 429300 et 429320.
- Bancs : les 3 fichiers de audit-1111 font 33/33. Sur la tête finale, j'ai rejoué w4, lot-l-sicherheit, s2, c-eventlog et audit-1111 : 130/130 fichiers, 2058 tests, plus 1 expected fail qui existait déjà. Par l'agent : m02, s-paie-08, rls-schreiben-teilrechte 72/72, et un balayage de 172 fichiers (seul un banc de vitesse rouge, rouge aussi sur la prod).
PRÉREQUIS DE C1 EIN, IMPORTANT : 428700 (m2/zero-p004-02-1111, porte material_uebergabe_beantworten) n'est PAS dans la prod. Il faut :
- 428700 posée, puis 429300 rejouée si 428700 arrive après (elle est rejouable) ;
- read_from["material:uebergabe_tuer"]="an" ;
- le client de la porte (repository.js:1228 uebergabeBestaetigen, porté par p004-02).
Sans ces trois points, à EIN, la réponse d'un MA à une Übergabe est refusée. A7 et C2 n'ont pas de prérequis.
Réserves : la borne de la Mitnahme est le bestand, pas imLager. Le comportement de la file ausstand d'un ancien appareil devant le 22023 de C2 n'est pas mesuré.

