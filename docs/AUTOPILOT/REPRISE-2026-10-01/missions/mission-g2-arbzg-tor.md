# Mission G2 — L'ArbZG devient une porte (concept DB, réforme R2, phase G ; déclaration du 13.10, point V2)

## Ce qui fait foi
`docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md`, réforme R2 et point V2, à lire en entier. Puis `docs/DB-VERPFLICHTUNGSERKLAERUNG-2026-10-13-ENTWURF.md`, section 3, point V2 : la déclaration dit que les limites de l'ArbZG agissent aujourd'hui comme un avertissement et non comme une porte, et elle promet la porte à une date. Cette mission est cette promesse. C'est aussi l'engagement P7 d'août 2026 (« arbeitszeitrechtliche Prüfung vor Disposition ») rendu mécanique, et tant qu'elle n'est pas livrée, la déclaration de la Josan GmbH porte une promesse datée que rien ne tient.

## Le contexte de l'app (mesuré le 01.10.2026)
Ce qui existe : `arbzgMap(week)` dans `src/lib/planungsAssistent.js` calcule déjà les avertissements d'une semaine et les range sous `arbzgSchluessel(nom, tag)`, lus par `arbzgHinweise` (`src/lib/format.js`). Le dépassement de dix heures par jour y est posé sous le code `>10h`, et la règle des onze heures de repos y est également calculée. Le classement des candidats pénalise déjà un avertissement par `GEWICHT.arbzgWarnung` (moins vingt points).

Ce qui n'existe pas : rien ne refuse. `arbzgMap` rend des textes, et aucune porte ne lui demande la permission. La règle des quarante-huit heures en moyenne sur la période légale de compensation n'est pas calculée du tout, ni les règles du travail de nuit.

Où vit l'écriture : le plan de la semaine n'est pas un magasin `state:*` ; il appartient aux données de planification de l'application, et l'écriture passe par l'hôte. Tu la MESURES avant d'écrire une ligne, et tu dis dans ton rapport par quel chemin elle passe.

## Ce que tu livres
1. `src/lib/arbzg.js` (pur, aucune entrée-sortie) : la règle complète en une fonction qui JUGE au lieu d'avertir. `arbzgPruefung({ person, tag, woche, vorwoche, einstellungen })` rend, pour une affectation projetée, soit l'autorisation, soit un refus qui NOMME la règle et le chiffre mesuré : plus de dix heures sur le jour, moins de onze heures de repos entre deux services, plus de quarante-huit heures en moyenne sur la période de compensation, et les règles du travail de nuit. Chaque refus porte le paragraphe de la loi, la valeur mesurée et la valeur permise. Une source absente rend « nicht bewertet » et JAMAIS une autorisation : c'est le point le plus important de la mission, et le banc le mesure en premier.
2. L'exception, et elle est humaine : `arbzgAusnahme({ refus, von, grund, rechtsgrundlage })` n'accepte qu'un motif écrit non vide et une base légale nommée (§ 14 ArbZG), n'est ouverte qu'à la Geschäftsführung par la matrice des droits, et produit l'entrée de Verlauf qui la porte. Sans motif ou sans base légale, l'exception est refusée et le refus dit lequel des deux manque.
3. La porte, posée là où l'écriture se fait, par la matrice et non par une liste de profils recopiée. Tu n'ajoutes PAS un domaine neuf si `plan` suffit ; si tu en ajoutes un, tu l'écris dans `SCHREIB_BEREICHE` avec son libellé dans les six langues et tu dis dans ton rapport pourquoi `plan` ne suffisait pas.
4. Le constat qui dépasse la règle crée une non-conformité (R13). Le registre est la mission S5 : si elle est fusionnée, tu l'appelles ; si elle ne l'est pas, tu rends le brouillon de la non-conformité et tu le dis dans ton rapport, sans écrire un second registre.
5. Les six langues pour chaque texte de refus, par `src/i18n.auto.js`, sans doublon. Un refus qui sort en allemand dans les cinq autres langues est un refus que son lecteur ne comprend pas.
6. Bancs à deux étages, chacun avec son témoin positif : la règle (chaque limite refuse à son seuil et laisse passer un cran en dessous) ; la source absente (« nicht bewertet », jamais une autorisation) ; l'exception (refusée sans motif, refusée sans base légale, acceptée avec les deux, et tracée) ; la porte (un profil hors du domaine est refusé avant l'écriture et le refus dit pourquoi) ; la semaine à cheval (le repos entre dimanche et lundi se mesure sur deux semaines, et c'est le piège classique de cette règle). Données inventées seulement : « Muster », chantier « Musterstadt », A-Nummer « A-MUSTER-… ».
7. La vérification au navigateur, à 375 et 1280 px : une affectation qui dépasse est refusée avec sa phrase, et l'exception de la Geschäftsführung passe avec son motif. Un banc n'est pas un navigateur.

## Ce que tu ne fais pas
Tu ne touches pas `src/legacy/App.jsx` : la ligne de l'hôte va dans ton rapport, mesurée, avant et après. Tu ne changes rien aux avertissements existants de la planification tant que la porte n'est pas prouvée : un avertissement qui disparaît avant que la porte ne marche laisserait l'app plus muette qu'avant. Tu n'appliques aucune migration. Tu ne décides pas la période de compensation si elle n'est pas écrite dans les réglages : tu la demandes dans ton rapport.

## Règles
Arbre séparé, jamais `git push`, jamais `git add -A`, commits fréquents en français nommant leurs fichiers, WIP nommé. Aucune donnée personnelle. Gardes jamais affaiblies, `x || {}` interdit, `null` différent de `[]`, S38, Gate Sweep zéro rouge, i18n verts, bancs ciblés seulement.

## Rapport (structuré, en français)
branche, sha, fichiers, bancs, api, offen (la période de compensation à retenir, et qui porte l'exception si la Geschäftsführung n'est pas joignable), resume, plus la ligne de l'hôte et le chemin d'écriture mesuré.
