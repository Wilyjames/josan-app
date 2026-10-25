---
name: styles-js-est-un-gabarit
description: "src/styles.js n'est pas un fichier CSS : c'est un gabarit JavaScript (template literal). Un accent grave dans un commentaire CSS referme le gabarit et casse TOUTE l'app ; un ${ y serait interpolé. 12.09.2026 : 23 bancs rouges d'un coup pour deux accents graves"
metadata:
  node_type: memory
  type: feedback
  originSessionId: ac1b5fb5-4b85-4cfd-b983-3a701b91bea9
  modified: 2026-09-12T03:05:07.611Z
---

`src/styles.js` exporte `export const css = \`…\`` : tout son contenu vit dans un gabarit JavaScript. Deux caractères y sont piégés, même à l'intérieur d'un commentaire CSS `/* … */` :

- l'accent grave, qui FERME le gabarit — le reste du fichier devient du code, et le transformeur rend « Expected a semicolon … » sur une ligne de prose ;
- la séquence `${`, qui serait interpolée comme une expression.

Le 12.09.2026, un commentaire expliquant un correctif citait deux noms entre accents graves, comme on le fait partout ailleurs dans le dépôt. Résultat : `styles.js` ne se chargeait plus, et 23 bancs sont tombés d'un coup, tous en « se peint sans poison » plus la porte du boot. Aucun de ces rouges ne parlait de style ; ils accusaient les écrans, et le changement métier joué en même temps (la démo) paraissait coupable.

**Why:** l'erreur ne se lit pas là où elle est faite, et elle salit une mesure en cours — on croit d'abord au changement de la veille.
**How to apply:** dans `styles.js`, citer les noms entre guillemets français ou sans rien, jamais entre accents graves. Après toute écriture dans ce fichier, `node -e "import('./src/styles.js').then(m=>console.log(m.css.length))"` : deux secondes qui valent une suite complète. Un `node --check` ne suffit PAS, il passe sur un gabarit refermé trop tôt. Voir [[bash-heredoc-barres]] (même famille : un texte qui traverse une couche qui l'interprète), [[banc-cascade-css-hors-ligne]].

**13.09.2026 — le piège n'est pas propre à `styles.js`.** Il a repris dans `src/AuthGate.jsx`, dont le CSS vit lui aussi dans un gabarit (`const CSS = \`…\``). Quatre accents graves posés dans un commentaire CSS ont refermé la chaîne : le build est mort sur « Try inserting a semicolon here », une erreur de syntaxe qui ne parlait pas de style. La règle vaut pour TOUT fichier dont le CSS est une chaîne JS : jamais d'accent grave dans un commentaire, et un `npm run build` (ou un import) après chaque écriture.
