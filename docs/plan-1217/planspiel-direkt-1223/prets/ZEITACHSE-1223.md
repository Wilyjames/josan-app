# Die erste Öffnung, zerlegt (zeitachse.mjs von C2-PLAN-BILD, gemessen von COORD2 am 23.12.2026)

Nur Namen und Dauern. Maschine belastet (vier Kerne, andere Prüfungen liefen), also Größenordnung.

## Produktion, h97a (029389d24a4), Leitung (Testkonto, nur lesen), 1440, 16:52
```
App sichtbar 5.3 s
Lage mit Zahlen 8.8 s
  bis dahin: blockiert 1.7 s in 16 Stücken, längstes 223 ms
  Anfragen bis hier 108
mit aufgehobener Lesung
Stadt null ms · andere Uhrzeit nie ms · alles gelesen null ms · 264 Anfragen des Motors, 117 der App
Abschnitt                       ganz  Lesen nur Rechnen   (Lesen: mindestens eine Anfrage des Motors ist unterwegs, dabei wird auch gerechnet)
Klick bis zur ersten Frage     3245
bis die Stadt da ist         116755  59653  57102   264 Anfragen
bis der Motor fertig ist          0      0      0   0 Anfragen
Zeichnen der neuen Lesung     18703
Längste Anfragen:
     2361 ms  ab    3508  rpc/netz_zwilling_verlauf
     2114 ms  ab    3260  rpc/kv_tabellen_lesen ×11
     2105 ms  ab    3747  ln_mail_einstellungen
     2054 ms  ab    3736  rpc/zwilling_messung_lesen
     2028 ms  ab    3742  rpc/push_erreichbarkeit
     2005 ms  ab    8217  rpc/tagesbericht_vertretungsplan
     1989 ms  ab    3739  app_config
     1942 ms  ab    3254  app_state ×40
     1883 ms  ab    3738  notifications
     1793 ms  ab    5944  rpc/verlauf_seite_brut
     1782 ms  ab    4159  rpc/netz_schritt_ende_lesen
     1781 ms  ab    3680  rpc/zwilling_vorausblick_fakten
     1778 ms  ab    4145  rpc/app_state_eigen_lesen
     1752 ms  ab    3247  rpc/netz_eskalation_lesen
     1749 ms  ab    3650  rpc/zwilling_ersatz_offene
Längste Teile (Rechnen und eigenes Warten):
    21686 ms  ab   14884  psf:verlauf
    21085 ms  ab   67449  psf:verlauf
    10428 ms  ab   88535  psf:faktdaten
     9206 ms  ab   36569  psf:faktdaten
     9134 ms  ab   36570  psf:faelle_werkzeug
     8954 ms  ab   36569  psf:vergangen
     8912 ms  ab   88534  psf:faelle_werkzeug
     8450 ms  ab   88534  psf:vergangen
     7806 ms  ab   14373  psf:szenen
     6127 ms  ab   65484  psf:szenen
     5887 ms  ab   63815  psf:einzel
     5799 ms  ab    3706  psf:appstand
     4464 ms  ab    7930  psf:einzel
     4224 ms  ab    3705  psf:quellen
     3346 ms  ab   97446  psf:faelle_b
```

## Test-App, h97c (5509f6daf07, app_ruht und vorlesen an), Leitung, 1440, 16:54
```
chefin mit aufgehobener Lesung
Stadt null ms · andere Uhrzeit nie ms · alles gelesen null ms · 443 Anfragen des Motors, 129 der App
Abschnitt                       ganz  Lesen nur Rechnen   (Lesen: mindestens eine Anfrage des Motors ist unterwegs, dabei wird auch gerechnet)
Klick bis zur ersten Frage     5059
bis die Stadt da ist         114941  77182  37759   443 Anfragen
bis der Motor fertig ist          0      0      0   0 Anfragen
Zeichnen der neuen Lesung     22557
Längste Anfragen:
     4256 ms  ab    6208  admin-accounts
     3188 ms  ab    5127  rpc/netz_zwilling_verlauf
     3061 ms  ab   56666  admin-accounts
     2812 ms  ab    5897  rpc/app_state_eigen_lesen
     2588 ms  ab    5874  rpc/netz_dossier_profil_lesen
     2582 ms  ab    5145  app_config
     2571 ms  ab    5981  rpc/netz_schritt_ende_lesen
     2511 ms  ab    5068  rpc/netz_eskalation_lesen
     2467 ms  ab    6799  app_state ×25
     2445 ms  ab    6345  unterkunft_kandidaten
     2394 ms  ab    5072  app_state ×40
     2383 ms  ab    6254  unterkunft_entscheidungen
     2370 ms  ab    6554  rpc/tagesbericht_team
     2327 ms  ab    5068  rpc/zwilling_katalog_lesen
     2322 ms  ab    8228  rpc/verlauf_seite_brut
Längste Teile (Rechnen und eigenes Warten):
    19482 ms  ab   16479  psf:verlauf
    19109 ms  ab   99999  psf:verlauf
    19104 ms  ab   64499  psf:verlauf
    12844 ms  ab   83603  psf:faelle_werkzeug
    12580 ms  ab   83604  psf:faktdaten
    12479 ms  ab   35961  psf:faktdaten
    12417 ms  ab   35961  psf:faelle_werkzeug
    12315 ms  ab   35961  psf:vergangen
    12308 ms  ab   83603  psf:vergangen
     6132 ms  ab    5088  psf:quellen
     5074 ms  ab    5088  psf:appstand
     4079 ms  ab   55936  psf:quellen
     3646 ms  ab   11220  psf:einzel
     3646 ms  ab   97915  psf:einzel
     3258 ms  ab   11221  psf:bau
```

Zu sehen: « Stadt null » (die Erkennung passt nicht mehr zum Host von h97), « verlauf » 19 bis 22 s je Durchgang und drei Durchgänge in zwei Minuten, dann faktdaten / faelle_werkzeug / vergangen 9 bis 13 s, quellen und appstand 4 bis 6 s. Die Uhrzeit der Seite war in der Test-App nach 47,7 s (Leitung) und 26,0 s (Fuhrpark) die von jetzt.
