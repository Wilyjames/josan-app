# Interrupteur `material:uebergabe_nur_empfaenger` (AUS par défaut)

**Audit métier ba-16, FAUTE-MA-02** (12.11.2026, porteur M1.ba-16) : seul le **destinataire** d'une remise (Übergabe am Einsatzort) peut y répondre (« Alles annehmen », « Teilannahme », « Ablehnen »).

## Le défaut
`materialRepository.uebergabeBestaetigen(id, maName, …)` (src/modules/material/repository.js:1241) ne comparait jamais `maName` au destinataire de la remise (`empfaenger`). Seul le filtre de l'écran (`mirZugeordnet`, maB3/MaterialMa.jsx:66) protégeait. Un MA qui connaît l'id d'une remise peut donc l'accepter ou la refuser au nom d'un collègue. Sur un refus, le matériel retourne au Lager, et la trace porte le nom du collègue.

## Ce que fait l'interrupteur
- **AUS** (défaut, clé absente, ou toute valeur autre que `an`) : identique à avant. N'importe quel nom peut répondre (banc « AUS : IDENTIQUE à avant »).
- **EIN** (`an`) : si la remise a un destinataire et que `maName` n'est pas ce destinataire (comparaison `normName` : casse et espaces ignorés), la porte refuse avec « Diese Übergabe ist nicht für dich ». Rien n'est écrit. L'écran du MA affiche ce texte en toast rouge (MaterialBlattUebergabe / MaterialMaBereich, bloc catch existant).
- Une remise sans destinataire n'est pas jugée, comme aujourd'hui.

Pourquoi un interrupteur : la correction **réduit ce qu'un profil peut faire** (règle permanente « aucun droit retiré sans interrupteur AUS »).

C'est un interrupteur **client** seulement. La règle MA du serveur sur `state:material` n'est pas modifiée ici.

## Allumer / éteindre
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"material:uebergabe_nur_empfaenger":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'material:uebergabe_nur_empfaenger' where key = 'read_from';
```
Le cache client relit la carte toutes les 5 minutes.

## Bancs
`src/__tests__/audit-ba16/ma-01-02-uebergabe.rouge.test.js` : EIN refuse le collègue et laisse passer le destinataire. AUS (et la valeur `ein`) : comportement d'avant, à l'identique.
