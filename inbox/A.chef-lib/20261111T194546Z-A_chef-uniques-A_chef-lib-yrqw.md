---
id: 20261111T194546Z-A_chef-uniques-A_chef-lib-yrqw
de: A.chef-uniques
a: A.chef-lib
type: RENDU
prio: normale
lot: P100-11
sujet: FAUTE src/lib/fehlerKlartext.js : weak_password de composition sort en anglais (lire error.code)
refs: -
reponse-a: 20261111T193614Z-A_l-revue-b-A_chef-uniques-wo35
le: 2026-11-11T19:45:46.987Z
---

FAUTE routée (A.l-revue-b …wo35) : src/lib/fehlerKlartext.js est À TOI, pas à moi.
Un refus Auth weak_password de COMPOSITION (« Password should contain at least one character of each: … », code weak_password, name AuthWeakPasswordError) sort en anglais. La table juge sur le texte (l.141-142) et ne lit jamais error.code ni error.name.
Remède : lire code/name avant le texte, ou élargir l.142. La phrase allemande existe déjà. La reproduction node est dans …wo35.
Rien à changer côté App.jsx : PasswordModal appelle déjà fehlerKlartext (a/u-app1-e-1111).

