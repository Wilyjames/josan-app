# Der Name, wie er auf dem Bildschirm steht (Auftrag vom 23.12.2026, 17:42). EIN Ort für alles, was man liest: Titel, Kopf, Hilfe, Legende, Tour, Menüs, Hinweise, aria-label, Druck, alle neun Motoren.
#   Ändern: WORT und WESFALL hier eintragen, neu bauen (bau.sh), fertig. „Leitwerk“ ist sächlich wie das alte Wort, darum bleiben Artikel und Sätze stehen.
#   Hat ein neues Wort ein anderes Geschlecht, kommen seine Artikel in FORMEN, die längeren zuerst: ('im Planspiel', 'in der …'), ('des Planspiels', 'der …'), ('zum Planspiel', 'zur …'), ('das Planspiel', 'die …').
#   In den Quellen steht weiter „Planspiel“: Dateinamen, Pfade, Schlüssel (planspiel:…) und die Nachrichten zwischen Seite und App heißen so und bleiben klein geschrieben. Gebaut wird überall der neue Name.
#   abnahme/test-52-name.mjs öffnet alle Ansichten und Fenster und ist rot, sobald das alte Wort noch zu lesen ist.
import re
WORT, WESFALL = 'Leitwerk', 'Leitwerks'
FORMEN = [('Planspiels', WESFALL), ('Planspiel', WORT)]
_MUSTER = [(re.compile(r'(?<![A-Za-z0-9_$./:-])' + re.escape(a) + (r'(?![A-Za-z])' if a.endswith('s') else r'(?![A-Z])')), n) for a, n in FORMEN]
def setzen(t):
    for m, n in _MUSTER: t = m.sub(n, t)
    return t
# Texte, die die App schickt (ein alter Eintrag im Verlauf, eine Meldung), tragen beim Auspacken denselben Namen ; steht das Wort nicht darin, kostet es nichts
LESEN = "const wortS=(a=>t=>t.includes(a)?" + ''.join(f".replace(/\\b{a[:4]}(?:){a[4:]}{'(?![a-z])' if a.endswith('s') else ''}/g,'{n}')" for a, n in FORMEN).replace('.replace', 't.replace', 1) + ":t)('Plan'+'spiel');"
if __name__ == '__main__': print(WORT, WESFALL, setzen('Das Planspiel, des Planspiels, im Planspiel, Planspiel-Stand, planspiel:x, /planspiel-fassung/, PlanspielTor'), LESEN, sep='\n')
