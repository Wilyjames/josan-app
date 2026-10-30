# K3-CHECKLISTE-MITTEL — Audit Bereich 14, mittel (Leitstand-3, 30.10.2026)

RENDU · 30.10.2026 · Zweig `fix/k3-checkliste-mittel` (Basis `ad11ace5f`), keine Migration.
- 14-M2 (Teil ohne Entscheid): `aktenRepository.punktGeprueft` legt das gespeicherte Register mit `setQueryData(["akten","raw"])` in den Cache, statt `["akten"]` zu invalidieren. Volle Lesungen je Haken: 2 (state:akten + state:dokumentationen) → 0. Ohne geöffneten Schirm wird kein Cache-Eintrag erfunden.
- 14-M2 Rest (volles Schreiben von state:akten je Haken; Schlüssel je Akte oder Tabelle) = E13, FRAGE an den Inhaber.
- 14-M4 gestrichen: Dublette von `fix/checkliste-texte` (K3-FIX-CHECKLISTE-TEXTE).
- Bank `src/modules/projekte/__tests__/k3-checkliste-mittel-14m2-ein-haken-liest-nicht-alles.test.js`: vorher 2 rot / 2 grün, nachher 4/4.
