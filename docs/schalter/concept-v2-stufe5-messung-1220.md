# `concept:v2_stufe5_messung_1220` — niveau 5 : disponibilité, seuils et bornes, version antérieure, mesure avant / après (C3, 20.12.2026)

**Clé** : `read_from["concept:v2_stufe5_messung_1220"] = "an"` — AUS par défaut (absente). Lue par le client seulement
(`src/lib/vernetzung/stufe5.js#stufe5An`, « an » strict). Aucune lecture serveur, aucune migration.

**Profil** : kein Bildschirm — reiner Motor des Ausführers (Vernetzung, Abläufe). Wer heute Aufträge des Zwillings sieht
(Zwilling-Steuerung, Büro-Profile mit Regler-Recht), sieht dieselben Aufträge; ein Mitarbeiter sieht nichts Neues.

**Retour** : concept V2, partie B, §14.6, l. 1076 (RESTE-CONCEPT-1220, ref 14-48) : « 5 · J'adapte aussi mes seuils — Contrôler la
disponibilité du niveau, les seuils modifiables et leurs bornes. Garder la version antérieure et mesurer le résultat. Les
exclusions métier restent en vigueur. » Ordres n°70 point 2 et n°72 de COORD2.

**Pourquoi** : aujourd'hui `src/lib/vernetzung/ausfuehren.js#stufeHandeln` plafonne tout à 4 (`Math.min(r.wirksam, deckel, 4)`) :
un niveau 5 réglé agit comme un 4, sans contrôle propre ni mesure.

**Ce que fait la clé AN** (seulement quand le niveau réglé est 5 et que le niveau 4 s'applique, sinon rien ne change) :
- **disponibilité** (`stufe5Pruefen`, pur) : le geste peut agir seul (ausfuehren + rückgängig, aucun plafond propre) ; l'appelant
  ne plafonne pas sous 5 ; le Bereich de l'Ablauf est lu et dans la liste FERMÉE `STUFE5_BEREICHE` (plan, terrain, ln, res, komm,
  verw, netz, notation) — **Projekte jamais** (« Projekte: nie automatisch »), la paie, l'argent et la centrale jamais, un Bereich
  inconnu jamais (« Bereich nicht gelesen ») ; aucun niveau venu d'une Kette (héritage, déclencheur `ausgeloestVon`, ou ligne posée
  par une Kette) : « Kette: keine Stufe 5 ». Chaque raison est dite en allemand.
- **seuils modifiables et bornes** : le délai d'Einspruch du geste, en Std., borné 1–168 (`STUFE5_GRENZEN`) ; hors bornes → pas de
  niveau 5.
- **version antérieure** : niveau 4, délai d'Einspruch et source du niveau d'avant, gelés dans le résultat (`stufe5.vorVersion`).
- **mesure avant et après** l'ordre, en LECTURE seule (`zwilling_auftraege_lesen`, déjà existante) : nombre d'ordres de ce geste
  par état, sur les 200 derniers ordres (« letzte 200 Aufträge » ; liste pleine → « ältere nicht gelesen »). Illisible →
  « nicht gemessen », jamais 0 inventé.
- L'ordre envoyé au serveur reste **exactement** celui du niveau 4 (`p_stufe: 4`) : le serveur n'accepte que 2–4 (migration
  20261217120400). Aucune écriture nouvelle.

**Pas fait (BESOIN migration, signalé à COORD3)** : ADAPTER un seuil et le garder versionné exige une table (valeur, version,
mesure qui l'a motivé, auteur) ; elle n'existe pas. Le résultat dit donc « Schwelle unverändert: eine angepasste Schwelle wird
nicht gespeichert ». Le concept (15.1 point 4, 15.2) demande aussi qu'un ajustement soit d'abord rejoué sur l'historique.

**Empfehlung: an** — lecture seule en plus du niveau 4 d'aujourd'hui : rien n'est écrit, envoyé ni affecté de plus ; Projekte et
la paie restent exclus par une liste fermée.

**À allumer avec** : `concept:vernetzung_1217` et `vernetzung:ausfuehrer_1217` (l'exécuteur ; AN en prod). Sans eux, la clé n'a
aucun effet (`stufeHandeln` rend « aus » avant tout contrôle).

**Rückweg** : clé absente, illisible ou ≠ "an" → `stufe5An()` faux → `mitStufe5` rend l'objet de résultat LUI-MÊME, aucune lecture
de plus : app identique à l'octet (banc ①). En base : rien n'est écrit, rien à défaire.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun Bereich de paie ni de Projekte n'atteint le niveau 5 ; les gardes
fix:planspiel_ketten_einzeln_1220 et fix:regler_ketten_einzeln_1220 ne sont pas touchées.

**Fichiers** : `src/lib/vernetzung/stufe5.js` (neuf) ; `src/lib/vernetzung/ausfuehren.js` (un import, le contrôle après le calcul
du niveau, l'enveloppe `mitStufe5`) ; `src/modules/v2/pilot/plan.js` (1 ligne, phase erweiterung).

**Bancs** : `src/lib/vernetzung/__tests__/stufe5-messung-1220.test.js` — ① clé AUS = référence calculée dans le même processus
(clé absente), à l'octet (JSON), mêmes appels aux portes, niveaux 0–5 ; ② clé AN : disponible, version antérieure, mesure avant /
après, aucune écriture nouvelle (`p_stufe: 4`) ; ③ refus : Projekte, Bereich inconnu, liste fermée, Kette, geste ou appelant
plafonné, seuil hors bornes ; ④ « nicht gemessen ». UTC et Europe/Berlin, sous la wache stricte.

**Standardwerte** : Bereiche `plan, terrain, ln, res, komm, verw, netz, notation` ; délai d'Einspruch borné 1–168 Std. ; mesure sur
les 200 derniers ordres (limite du serveur).
