# Der Name, wie er auf dem Bildschirm steht. EIN Ort für alles, was man liest: Titel, Kopf, Hilfe, Legende, Tour, Menüs, Hinweise, aria-label, Druck, alle neun Motoren.
#   Chef, 24.12.2026, 23:57: Die Stadt heißt „Digitaler Zwilling“. „Leitwerk“ heißt jetzt die Seite mit Übersicht, Kalender und Berichten (Bildschirm tagesberichte_team), nicht mehr die Stadt.
#   In den Quellen steht weiter „das Planspiel“ (sächlich): Dateinamen, Pfade, Schlüssel (planspiel:…) und die Nachrichten zwischen Seite und App heißen so und bleiben klein geschrieben.
#   Gebaut wird überall der neue Name mit dem richtigen Artikel: die Fälle stehen in FORMEN, die längeren zuerst (Wen-Fall nach „öffne, lade, schließe, für …“, Wem-Fall nach „im, dem, zum …“, sonst Wer-Fall).
#   abnahme/test-52-name.mjs öffnet alle Ansichten und Fenster und ist rot, sobald das alte Wort noch zu lesen ist.
import re
WORT, WESFALL, WEN = 'Digitaler Zwilling', 'Digitalen Zwillings', 'Digitalen Zwilling'
FORMEN = [('das ganze Planspiel', f'den ganzen {WEN}'),
    *((f'{v} das Planspiel', f'{v} den {WEN}') for v in ('öffne', 'Öffne', 'lade', 'Lade', 'Schließe dafür', 'Schließe', 'Schließt du', 'schließt du', 'für', 'durch', 'ohne')),
    *((f'{a} Planspiel', f'{a} {WEN}') for a in ('im', 'Im', 'dem', 'Dem', 'zum', 'Zum', 'vom', 'Vom', 'am', 'beim', 'Beim')),
    ('des Planspiels', f'des {WESFALL}'), ('Planspiels', WESFALL), ('Neues Planspiel', f'Neuer {WORT}'), ('Das Planspiel', 'Der Digitale Zwilling'), ('das Planspiel', 'der Digitale Zwilling'),
    ('Planspiel-Stand', 'Zwilling-Stand'), ('Planspiel', WORT)]
_MUSTER = [(re.compile(r'(?<![A-Za-z0-9_$./:-])' + re.escape(a) + (r'(?![A-Za-z])' if a.endswith('s') else r'(?![A-Z])')), n) for a, n in FORMEN]
def setzen(t):
    for m, n in _MUSTER: t = m.sub(n, t)
    return t
# Texte, die die App schickt (ein alter Eintrag im Verlauf, eine Meldung), tragen beim Auspacken denselben Namen ; steht das Wort nicht darin, kostet es nichts. Ohne Rückwärtsblick (ältere iPhones)
LESEN = "const wortS=(a=>t=>t.includes(a)?t" + ''.join(f".replace(/(^|[^\\w$./:-]){a.replace('Planspiel', 'Plan(?:)spiel')}{'(?![A-Za-z])' if a.endswith('s') else '(?![A-Z])'}/g,'$1{n}')" for a, n in FORMEN) + ":t)('Plan'+'spiel');"
if __name__ == '__main__': print(WORT, WESFALL, setzen('Das Planspiel, des Planspiels, im Planspiel, Planspiel-Stand, planspiel:x, /planspiel-fassung/, PlanspielTor. Bitte lade das Planspiel, das Planspiel speichert, JOSAN Planspiel, für das Planspiel, gehört zum Planspiel, Zeigt das Planspiel nicht'), LESEN, sep='\n')
