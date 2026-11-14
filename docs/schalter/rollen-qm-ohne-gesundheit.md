# Schalter `read_from["rollen:qm_ohne_gesundheit"]` — QM ohne die Gesundheits-Ansicht als Standard

A12 (42) · M2.a2-droits, 14.11.2026. Entscheidung (CTRL 11:44Z, A12 (a)) : Gesundheits- oder Lohndaten zu geben ist nie ein « zu ergänzender » Standard.
Nur Client (`src/lib/roles.js`, `ansichtenLive`, Zeile l.570 — **nach P47** angewendet, siehe lignes/T42/A12.txt). Wert : `"ein"`.

| Zustand | QM, Matrix antwortet nicht (Code-Liste) | QM, Matrix antwortet (`ansicht.medizinisch`) | andere Profile |
|---|---|---|---|
| AUS (Standard) | « medizinisch » sichtbar (wie heute) | wie die Matrix | unverändert |
| EIN | **keine** « medizinisch » | wie die Matrix (das Entfernen der Standard-Zeile ist die Migration 433400, A.mig) | unverändert |

- `sonder.verdienst_je_person` : der Teamleiter steht schon heute NICHT im Code-Standard (`LOHN_JE_PERSON` = master, chefin, lohn) und nicht in der Saat 20261028030100. Client : nichts zu tun ; die Server-Seite prüft A.mig (433400).
- Ausschalten : Schlüssel entfernen → sofort das Menü von heute.

Bank : `src/__tests__/a12-1114/qm-ohne-gesundheit.test.js` (5 Fälle ; Mutant → ② rot).
