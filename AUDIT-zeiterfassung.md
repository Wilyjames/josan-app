# AUDIT Zeiterfassung / Zeitbefund / Abwesenheit — LAUF 4

- Cible : prod `a1f95e4a4` (train 22). Auditeur adverse, lecture seule, PGlite/données inventées.
- Bancs : `bancs/` — à copier dans `src/__tests__/auditzf/` d'un checkout, lancer avec
  `TZ=Europe/Berlin npx vitest run src/__tests__/auditzf/<banc>`.

## Tableau des constats

| # | Gravité | Fichier:ligne | Constat | Banc |
|---|---|---|---|---|
| ZF-01 | **Majeur (paie)** | `src/lib/lohn.js:826` (`istEinsatz`), `:664-700` (`zuschlaegeFuer`), `:1053` (`netMinutes`) | Une Ist-Zeit qui commence de l'autre côté de minuit par rapport au plan est datée du jour du PLAN : les minutes vécues glissent d'un jour, le Sonntags-/Feiertagszuschlag tombe (ou se pose sur le mauvais jour). | `bancs/zf01-ist-nach-mitternacht-verliert-sonntag.test.js` (2 rouges, 1 témoin vert) |

## ZF-01 — l'Ist après minuit perd le dimanche (Majeur, paie)

**Scénario.** Schicht du samedi 07.11.2026, plan 23:00–07:00. Le MA arrive à 00:15 ;
l'Einsatzleitung saisit l'Ist 00:15–07:00 et le passe `ok`. Le Lohn-Monat paie :
- Plan : NZ 6,5 h, **SZ 6,5 h**.
- Ist : NZ 5,25 h, **SZ 0 h** — les 6,75 h travaillées le dimanche sont lues comme le samedi
  00:15–07:00. Au taux 20 €/h, SZ 50 % : **−62,50 € pour une seule Schicht**.

Cas symétrique : Schicht du dimanche 08.11 planifiée 00:00–08:00, Ist 23:30–08:00 (arrivé la
veille au soir) → lu « dimanche 23:30 → lundi 08:00 » : SZ 0,5 h au lieu de ~8 h, et la
nuit du lundi majorée à tort côté jour.

**Cause.** `istEinsatz` remplace `von/bis` par ceux de l'Ist mais garde `date` = jour du plan ;
`netMinutes(von,bis,datum)` et `gelebteMinuten(base,a,b0)` posent `a` sur `datum` (et `b` sur
`datum+1` seulement si `b<=a`). Aucune règle ne rattache un début d'Ist au jour réellement vécu
quand il franchit minuit par rapport au plan. La durée nette reste juste ; ce sont les
majorations datées (SZ, FZ, et le changement d'heure) qui glissent.

**Banc rouge.** `zf01-…` : témoin plan vert ; « Ist 00:15–07:00 garde son SZ » rouge (0 au lieu
de >6) ; « Ist 23:30(sa)–08:00 » rouge (0,5 au lieu de >7).

## Reste à lire (état au premier push)
- file hors ligne des saisies MA (doublon/perte au rejeu de `state:ist`) ;
- absences qui chevauchent une Schicht (paie double Krank+heures connue, à re-mesurer) ;
- correction après validation / mois clos (`abschlussWache`) ;
- pause réelle (`ist.pause`) jamais saisie ni lue par la paie (clause 24) ;
- RPC/policies `ist_zeiten`, `zeitbefunde`, `urlaub_konto` ; écrans Zeiterfassung.jsx, PraesenzKontrolle.
