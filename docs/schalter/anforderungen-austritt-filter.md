# Interrupteur `read_from["anforderungen.austritt_filter"]` — FAUTE-A2-partiels-30 (M2.a2-durch, 13.11.2026)

Code : `src/modules/anforderungen/dispoAnsicht.js` (`empfaengerWahl`, option `austrittPruefen` ; `AUSTRITT_FILTER_SCHALTER` en fin de fichier) ; `DispoAnforderungen.jsx` (lit l'interrupteur et le jour).
Banc : `src/__tests__/m2-a2-durch-1113/mineure-30-austritt-filter.test.js`.
Aucune migration. Côté client seulement.

## Ce que c'est
La liste des destinataires d'une Anforderung filtrait `!m.ausgetreten`, un champ qu'aucune fiche ne porte. Une sortie s'écrit `austritt: "AAAA-MM-JJ"` (règle `ficheAktiv`, décision n°25). Un salarié sorti qui a encore un compte recevait l'Anforderung.

## AUS (défaut)
La liste d'avant, mot pour mot.

## EIN
Une fiche dont la date de sortie est passée (`ficheAktiv` faux) n'est plus proposée. Une sortie à venir reste proposée.

## Qui perd quoi
La Disposition ne voit plus les salariés déjà sortis dans la liste « An ». Aucun salarié actif ne disparaît.

## Basculer
`… value || '{"anforderungen.austritt_filter":"an"}'::jsonb …` ; retour : `value - 'anforderungen.austritt_filter'`.
Aucun texte neuf.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „showroom“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6136` (`view==="showroom"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
