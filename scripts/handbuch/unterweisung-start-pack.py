"""Package the verified lessons, PDFs, daily cards and original screenshots."""
from pathlib import Path, PurePosixPath
from zipfile import ZipFile, ZIP_DEFLATED
import json,re,posixpath

root=Path('output/unterweisung-start').resolve()
out=Path('output/unterweisung-start-paket-de-tr.zip').resolve()
data=json.loads((root/'inhalt.json').read_text(encoding='utf8'))
intro='''JOSAN COCKPIT - FORMATION MITARBEITER
Allemand / Turc - lancement lundi 12 octobre 2026

1. Extraire tout le ZIP en gardant les dossiers.
2. Ouvrir unterweisung-start/index.html dans un navigateur.
3. Choisir Deutsch ou Türkçe, puis suivre les modules 1 à 4, un par jour.

Jour 1 : site web, connexion, installation, profil et navigation.
Jour 2 : plan, confirmation, préparation et problèmes de Schicht.
Jour 3 : arrivée, heures, justificatifs, documents et transmission.
Jour 4 : demandes, chat, matériel et routine quotidienne.

Chaque module existe en PDF et en HTML adapté au téléphone.
Chaque fiche quotidienne HTML s'imprime sur une page A4.
Chaque module contient un exercice, trois questions et une checklist.
Les images et le QR sont intégrés aux pages HTML : la lecture fonctionne
hors connexion. L'application elle-même reste accessible à son adresse :
https://josan-cockpit.de/

Les cases cochées des supports HTML restent uniquement dans le navigateur.
Pour conserver une participation nominative, imprimer la fiche renseignée
ou utiliser les feuilles de participation à la fin des PDF.

Les captures utilisent des comptes et données de démonstration.
Elles sont conservées dans unterweisung-start/bilder pour les adaptations.
Le contenu et les captures correspondent à l'application locale actuelle.

Point à contrôler avant lancement : dans la démonstration, le profil affiche
une erreur d'accès pour « Meine Unterweisungen & Schulungen ». Le module 4
explique comment signaler un accès indisponible. Vérifier ce parcours avec
un compte Mitarbeiter avant la diffusion générale.
'''
(root/'LIRE-DABORD.txt').write_text(intro,encoding='utf8')
payload={}
for folder in ('documents','tageskarten'):
    for p in (root/folder).glob('*.html'):
        payload[f'unterweisung-start/{folder}/{p.name}']=p.read_bytes()
index=(root/'index.html').read_text(encoding='utf8')
index=re.sub(r'<a class="btn" href="\.\./unterweisung-start-paket-de-tr.zip">.*?</a>','',index)
payload['unterweisung-start/index.html']=index.encode('utf8')
payload['LIRE-DABORD.txt']=intro.encode('utf8')
payload['unterweisung-start/qr-app.svg']=(root/'qr-app.svg').read_bytes()
for m in data['modules']:
    for lang in ('de','tr'):
        f=f'{lang}-tag-{m["day"]:02}.pdf'
        payload['pdf/unterweisung-start/'+f]=(Path('output/pdf/unterweisung-start')/f).read_bytes()
        for pic in m['pictures'][lang]:
            p=Path(pic['path']);payload['unterweisung-start/bilder/'+p.name]=p.read_bytes()
# Every local hyperlink remains usable after extraction.
for name,content in payload.items():
    if not name.endswith('.html'):continue
    for target in re.findall(r'href="([^"]+)"',content.decode('utf8')):
        if target.startswith(('https:','http:','#','data:')):continue
        rel=posixpath.normpath(str(PurePosixPath(name).parent/target.split('#')[0]))
        assert rel in payload,(name,target,rel)
with ZipFile(out,'w',compression=ZIP_DEFLATED,compresslevel=6) as z:
    for name,content in sorted(payload.items()):z.writestr(name,content)
with ZipFile(out) as z:assert z.testzip() is None
print(json.dumps({'zip':str(out),'files':len(payload),'sizeMiB':round(out.stat().st_size/1024/1024,2),'internalLinks':'all valid'},indent=2))
