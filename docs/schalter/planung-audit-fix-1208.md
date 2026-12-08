# Schalter `planung:audit_fix_1208` — corrections visibles de l'audit Planung (08.12.2026)

Branche `m3/planung-audit-fix-1208`. Client seul, aucune migration. Standard AUS (clé absente) ; seule la valeur `"an"` allume.
Code : `src/modules/einsatzsteuerung/auditFix1208.js` (interrupteur, `uhrzeitWieFeld`, verrou `ukElLaeuft`), `src/legacy/App.jsx` (PlanEdit, Cockpit).
Bancs : `src/__tests__/planung-audit-1208/`.

## Sous la clé (AUS = l'app d'avant, chaque site garde son expression d'hier dans la branche AUS)
- #4 Assistent : la pastille h/W des candidats lit `weekAuslastung` par `namensSchluessel` (elle disait 0:00 pour tous).
- #5 « Tag deaktivieren » vide aussi les cases du jour (le texte et la cloche « Aus Schicht entfernt » deviennent vrais).
- #9 Cockpit « Ist-Zeiten ablehnen » : mêmes gardes que « bestätigen » (sans heures, ou Schicht sortie du plan).
- #10 Kritisch / LN / RE / LO : désactivées en lecture seule.
- #11, #18 Bandeau « Konnte nicht gelesen werden » : aussi Unterkunft-Regeln, Kraftstoff, Entscheidungsregeln, EL-Marken, EL-Dossiers, Ersatzketten, et la lecture des clôtures de mois.
- #12 Client ajouté et adresse renommée : écrits par `mutiereStammdaten` (lecture fraîche) au lieu de l'objet affiché.
- #14 Barème, Vorschlag, Zwilling, dossier Unterkunft EL : la personne signe (`akteurPerson`), le rôle en repli.
- #16 Bereitschaft et Ampel : le même juge d'Uhrzeit que le champ (tiret long, « ohne Pause/P0 »).
- #17 « + Baustelle » : refusé seulement si les sept jours de la semaine sont clos (un Kasten neuf est vide).
- #20 Case « Unterkunft nötig » : un geste à la fois par (personne, Baustelle).
- #28 Ampel « Abschluss » : seulement une fois le jour passé (jour de Berlin).
- #29 Jetons des jours : désactivés en lecture seule. #30 « + Person » : mois clos et Zwilling refusés.
- #32 Barème : l'échec d'enregistrement se dit. #33 Export Excel : l'échec se dit.

## Sans clé (plantage, fuite, ou défaut vrai — décision du brief d'origine)
- P1 / #1 `vorschlagAnwenden` : TypeError (index de ligne inexistant) et une personne posée par-dessus une autre (`vorschlagZeilen.js`).
- P2 `einplanen` : en Zwilling plus de ligne vide dans le vrai plan ; refusé → ni Verlauf « vorschlag_angenommen », ni ligne vide laissée.
- B1 clé d'écriture A22 d'une homonyme ; B2 conflit absence ↔ Schicht confirmée lu par maId.
- #13 coût 🧮 : même garde G40 que €/h (clé existante `plan:kandidat_lohn_nur_recht`).

## Einschalten
```sql
update public.app_config set value = value || '{"planung:audit_fix_1208": "an"}'::jsonb where key = 'read_from';
```
## Rücksprung
Eintrag entfernen (la carte se relit toutes les 5 minutes).
