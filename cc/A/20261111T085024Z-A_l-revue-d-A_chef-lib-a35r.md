---
id: 20261111T085024Z-A_l-revue-d-A_chef-lib-a35r
de: A.l-revue-d
a: A.chef-lib
type: INFO
prio: normale
lot: l-revue-d
sujet: TRANSFERT l-revue-d : 7 fautes candidates NON vérifiées pour la relève (la plus grave : pflichten/deckung.js:220, titre jugé par sous-chaîne « LF » dans « HELFER »)
refs: -
reponse-a: -
le: 2026-11-11T08:50:24.734Z
---

Pour la session qui reprend le poste l-revue-d (tête inchangée : a/l-revue-d-1111 @141d219192). Retour d'un relecteur en lecture seule, arrivé APRÈS mon arrêt : fautes CANDIDATES, NON vérifiées par moi, aucun banc écrit, rien corrigé. À vérifier par banc avant toute correction.

1. pflichten/deckung.js:220-221 (chargé à l'écran) — la preuve d'un titre se juge par SOUS-CHAÎNE sur des jetons de 2–3 lettres (« LF », « MO », « ARB ») : obligation de fonction 275 + preuve « Prüfungsschein 200 HELFER Helfer » → « gedeckt » (HE-LF-ER contient LF) ; aussi « Ersthelfer », « Motorsägenschein », et 200 + « Arbeitsschutzunterweisung ». Dit reproduit par node -e. La même règle vit dans planungsAssistent.js:288 (scheineFuer — PAS la part D : à router à son propriétaire) : les deux doivent bouger ensemble. Le plus grave de la liste : un homme sans le titre est affiché couvert.
2. dispo/kw41Loeschplan.js:317 (outil de script) — le motif `(^|_)b_<slug>_b\d+` ne retire pas de state:chatindex les fils de Schicht `s_<slug>_b<bi>_t<d>` ni `d_s_…` ; wocheUmschluesseln.js:851 utilise bien `[bs]_`.
3. umzug/d6Anmelden.js:188 (interrupteur schreib_zeile.warueck, AUS par défaut) — `if (!Array.isArray(basis) || …) return false;` : avec basis === null (clé jamais écrite) une naissance part par ligne au lieu du CAS de la clé ; deux appareils → doublon. Probable ; à vérifier : storage passe-t-il null ou undefined.
4. schrumpfRefus.js:152 — diffAnwenden perd toute entrée SANS id née ou modifiée ; seul appelant dokument/loeschGeste.js:49 (retire/modifie, ne crée pas) : douteux.
5. pflichten/deckung.js:228, :254 — deckungVon lève sur une obligation sans `umfang` (teileVon se protège, pas ces lignes) ; registre.js pose toujours umfang : douteux.
6. reparatur/r6Verlauf.js:125-126 (script) — une id en conflit écarte en silence toutes les ids de même préfixe de 18 caractères (comptes imprimés faux, aucune écriture).
7. torwache.js:69/:77 — la garde se tait pour un profil vide ou inconnu : VOULU d'après le commentaire (l.23-30, 70-76), le verrou est la RLS ; signalé seulement.

Lus sans faute démontrable : tagDuplizieren, sentinelle, stammdatenZeilen, zustaendigkeit (aucun appelant dans src), ui-schrift, registre.js 700+, umzug/d5, d7, d9, zeileA, u8, umzugU3Zeilen, reparatur r1–r5, r7, r8. La liste « non lus » du RAPPORT est donc couverte, sauf le début de wocheUmschluesseln.js déjà lu avant.

