---
name: bash-heredoc-barres
description: L'outil Bash (Git Bash sous Windows) ramène « deux barres obliques inverses » à une seule, même dans un heredoc quoté ('EOF') ; un fichier de code écrit par heredoc puis relu par un template literal JS perd ses \s, \d, \( ; écrire le texte final tel quel, ou passer par l'outil Write
metadata:
  type: feedback
---

Constat du 10.09.2026 (quatre allers-retours perdus sur une sonde) : dans un heredoc quoté passé à l'outil Bash, une paire de barres obliques inverses arrive comme UNE barre dans le fichier ; une barre seule survit ; quatre deviennent deux. Un script node écrit ainsi, qui construit du code JS dans un template literal avec des regex (`\s`, `\d`, `\(`), produit un fichier où la barre a disparu : `/Beleg:\s*/` devient `/Beleg:s*/` et `.replace(/\./g, "")` devient `.replace(/./g, "")`, qui efface tout, sans erreur de syntaxe.

**Why:** le défaut est silencieux (la syntaxe reste valide, la sonde répond « 0 lu ») et se cherche du mauvais côté (encodage, DOM, norm()).
**How to apply:** pour du code contenant des barres obliques inverses, écrire le texte FINAL directement dans le fichier (heredoc sans template literal intermédiaire, une barre seule survit) ou utiliser l'outil Write ou Edit ; préférer des regex sans barre (`[0-9]`, une espace littérale après norm()) ; après tout remplacement, relire la ligne avec ses codes de caractères, pas à l'œil. Chemins Windows dans un script écrit par heredoc : les écrire avec des barres obliques (C:/Users/...), que Node, Puppeteer et Chrome acceptent ; une paire réduite à une barre devant v ou t devient un caractère de contrôle, node --check ne dit rien et schirm refuse le chemin comme « non absolu » (11.09, bissection caméra : quatre laufs perdus en 4 s). Voir [[sonde-ecran-montants-casse]].

## 12.09.2026 : la taille aussi
Un heredoc de plus de ~8 Ko (un document, un script python long) fait échouer
bash -c avec « unexpected EOF while looking for matching `'' » AVANT toute
exécution, même avec le délimiteur entre guillemets simples. Rien n'est écrit,
rien n'est exécuté. Pour un gros fichier : l'outil Write ; pour une retouche
ciblée : Edit ou un petit script python par heredoc court.
