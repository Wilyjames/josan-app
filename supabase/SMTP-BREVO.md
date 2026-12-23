# SMTP Brevo → Supabase (envoi des e-mails d'invitation / auth)

> **Ce fichier est une solution de rechange, pas l'état d'aujourd'hui (relu le 23.12.2026).** Staging et production envoient
> par **Strato** (port 465). La marche à suivre est dans `docs/P6-MAILS-STRATO-1223.md`. Brevo ne sert que si Strato est abandonné.

Objectif : que les e-mails Supabase (Invitation, Confirm, Reset, Change Email, Magic Link,
Reauthentication) partent réellement vers les invités, avec une bonne délivrabilité.

> Sans **Custom SMTP** activé, le service e-mail interne de Supabase n'envoie qu'aux
> membres du projet Supabase → les invitations aux salariés « partent » (toast vert)
> mais n'arrivent jamais. D'où le passage à Brevo.

Brevo (ex-Sendinblue) : gratuit 300 e-mails/jour, largement suffisant pour des invitations.

---

## 1) Compte Brevo
- brevo.com → inscription gratuite → confirmer l'e-mail.

## 2) Authentifier le domaine `josan-cockpit.de`
Brevo → **Settings → Senders, Domains & Dedicated IPs → Domains** → *Add a domain* → `josan-cockpit.de`.
Brevo fournit des enregistrements DNS → à ajouter dans **Cloudflare** (DNS de josan-cockpit.de) :

| Type | Nom | Valeur |
|---|---|---|
| TXT (SPF)  | `@`                  | `v=spf1 include:spf.brevo.com ~all` |
| TXT (DKIM) | `brevo._domainkey`   | *(valeur exacte fournie par Brevo)* |
| TXT (vérif)| *(nom fourni)*       | *(valeur fournie)* |

Mettre EXACTEMENT les valeurs affichées par Brevo, puis **Verify/Authenticate** (propagation : quelques min → 1 h).

*Alternative rapide (test) :* Brevo → **Senders → Add a sender** avec une adresse qu'on contrôle → valider via le lien reçu.

## 3) Identifiants SMTP
Brevo → **Settings → SMTP & API → onglet SMTP** :
- Serveur : `smtp-relay.brevo.com`
- Port : `587`
- Login : celui affiché (ex. `xxxxxx@smtp-brevo.com`)
- Master Password / clé SMTP : **Generate** puis copier (⚠️ ne jamais committer ce secret).

## 4) Supabase → Custom SMTP
Project Settings → **Authentication → SMTP Settings** → **Enable Custom SMTP** :

| Champ | Valeur |
|---|---|
| Host | `smtp-relay.brevo.com` |
| Port | `587` |
| Username | Login SMTP Brevo |
| Password | Clé SMTP Brevo |
| Sender email | `noreply@josan-cockpit.de` (domaine authentifié) ou sender vérifié |
| Sender name | `Josan Cockpit` |

**Save.**

## 5) URL Configuration (pour que le lien d'invitation marche)
Authentication → **URL Configuration** :
- Site URL : `https://josan-cockpit.de`
- Redirect URLs : ajouter `https://josan-cockpit.de/**`

## 6) Templates
Coller les 6 templates de `supabase/email-templates/` (Invite, Confirm signup, Reset Password,
Change Email, Magic Link, Reauthentication) dans Authentication → Emails (onglet *Source*).

## 7) Tester & diagnostiquer
- Réinviter une adresse → l'e-mail doit arriver (vérifier les spams la 1ʳᵉ fois).
- **Supabase → Logs → Auth** : erreur SMTP exacte le cas échéant.
- **Brevo → Transactional → Logs/Statistics** : confirme la sortie de l'e-mail.
- Quotas : **Supabase → Authentication → Rate Limits** (souvent bridés par défaut).

---

Rappel sécurité : la **clé SMTP** et les mots de passe se saisissent uniquement dans les
dashboards (Brevo / Supabase). Ne jamais les mettre dans le repo.
