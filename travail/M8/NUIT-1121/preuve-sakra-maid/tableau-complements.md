# Compléments sakra_maid (prod 563ba21285) — fremd = 0 partout, pageerror = 0

## Deux clés (sakra_maid + homonym_rest_maid = an), homo-B ; témoin homo-A (mesures-2cles.jsonl, AN2-*)
| session | larg. | Heute « du bist Sakra » | « Präsenz deines Teams melden » | PSA « 8 Punkte · 150 SA » (case de A) | KW 48 · n Schichten | nav « Profil · Sakra » | MaGrosseWarnung | Plan : gestes Sakra |
|---|---|---|---|---|---|---|---|---|
| B | 390 | oui | 2 | oui | 2 | non affiché à 390 | 0 (non rendu) | aucun ; « macht der Sakra Testa Gleich » |
| B | 1280 | oui | 2 | oui | 2 | oui | 0 (non rendu) | aucun ; « macht der Sakra Testa Gleich » |
| A (témoin) | 1280 | oui | 2 | oui | 2 | oui | 1 | — |

## Témoin trois clés (+ maheute:homonym_maid_1121 = an) (mesures-3cles.jsonl, AN3-*)
| session | larg. | « du bist Sakra » | Präsenz | PSA 150 SA | PSA 100 SI | nav Profil · Sakra | MaGrosseWarnung |
|---|---|---|---|---|---|---|---|
| B | 390 | oui | 1 | non | oui | non affiché | 0 |
| B | 1280 | oui | 1 | non | oui | oui | 0 |
| A | 1280 | oui | 1 | oui | non | oui | 1 |

## umben-ohneMaId (case Sakra à l'ancien nom, SANS maId ; fiche renommée) (mesures-umben-ohne.jsonl)
| clé | larg. | Plan | gestes Sakra | « macht der Sakra » | MaGrosseWarnung | Heute « du bist Sakra » |
|---|---|---|---|---|---|---|
| AUS | 390 / 1280 | « KW 48 · keine Einsätze » | aucun | — | 0 | non |
| AN | 390 / 1280 | « KW 48 · keine Einsätze » | aucun | — | 0 | non |

## Rejeu (a)/(b) au niveau des fonctions réelles (rejeu-ab.json) — réponse serveur SIMULÉE
- namensPatch(sd,"gemeldet","Testa Altname") = { gemeldet:"Testa Altname", maId:"ma-r" }
- (a) darf=false : art "ohne_recht", toast « Der Wochenplan trägt noch den alten Namen… » (warn), 0 updateWeek, case = { gemeldet:"Testa Altname", maId:"ma-r" }
- (b) KW 47 seule chargée : art "nachgezogen" sur 16.11-22.11.26 ; KW 48 lue ensuite = { gemeldet:"Testa Altname", maId:"ma-r" }
