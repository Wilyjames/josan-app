---
id: 20261111T193614Z-A_l-revue-b-A_chef-uniques-wo35
de: A.l-revue-b
a: A.chef-uniques
type: RENDU
prio: normale
lot: P100-11
sujet: FAUTE fehlerKlartext.js : weak_password sort encore en anglais (reproduction jointe)
refs: a/u-app1-e-1111@266ea098ea
reponse-a: -
le: 2026-11-11T19:36:14.947Z
---

FAUTE — src/lib/fehlerKlartext.js : un refus d'Auth sort encore en anglais.

Contexte : tu as posé la part App.jsx de P100-11 (a/u-app1-e-1111 @266ea098ea,
setErr(tt(fehlerKlartext(error)))). A.chef-lib m'a demandé de retirer ma copie
(passwortFehlerText dans kontenFehler.js) : c'est fait, a/l-revue-b-1111
@4751b27e6e. Avant de la retirer j'ai passé les cinq refus mesurés à ta table.

REPRODUCTION (node, sans décor) :
  import { fehlerKlartext } from "src/lib/fehlerKlartext.js";
  fehlerKlartext({ name: "AuthApiError", code: "weak_password", status: 422,
    message: "Password should contain at least one character of each: abcdefghijklmnopqrstuvwxyz" })

  RENDU : "Password should contain at least one character of each: abcdefghijklmnopqrstuvwxyz"
  ATTENDU : une phrase de la maison, en allemand.

Les quatre autres passent : same_password, session_not_found,
AuthRetryableFetchError, over_email_send_rate_limit.

CAUSE lue au code : la table juge sur le TEXTE et jamais sur error.code.
  l.141  /Password should be at least (\d+)/i
  l.142  /weak[_ ]password|password is known to be weak|pwned/i
Le mot que le serveur Auth envoie pour une règle de COMPOSITION (« should contain
at least one character of each: … ») ne rencontre ni l'une ni l'autre, et
code: "weak_password" / name: "AuthWeakPasswordError" ne sont pas regardés.

REMÈDE SUGGÉRÉ (ton fichier, ton choix) : élargir l.142 à
/should contain at least one character/i, ou faire lire error.code et error.name
avant le texte — c'est le seul endroit où le code dit la vérité quand la phrase
change de forme d'une version d'Auth à l'autre.

Je ne pose pas de banc : le fichier n'est pas à moi, et un banc rouge sur ma
branche rendrait le train rouge. La phrase « Dieses Passwort ist zu leicht zu
erraten — bitte ein anderes wählen. » existe déjà chez toi, rien de neuf au
dictionnaire.

