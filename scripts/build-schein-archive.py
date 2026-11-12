from __future__ import annotations

import csv
import re
import shutil
import unicodedata
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "tmp" / "mapersonalakte" / "MA Personalakten"
OUTPUT_ROOT = ROOT / "output"
ARCHIVE_DIR = OUTPUT_ROOT / "Scheine_nach_Mitarbeiter_2026-09-09"
ZIP_PATH = OUTPUT_ROOT / "Scheine_nach_Mitarbeiter_2026-09-09.zip"


def key(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value).casefold()
    return "".join(char for char in normalized if char.isalnum())


ALIASES: dict[str, list[str]] = {
    "Abdel Rahman Karche": ["Abdel Rahman Karche"],
    "Ahmed Mohamoud Abdoullahi": ["Ahmed mohamoud abdoullahi"],
    "Alain Emmanuel Hendji Ngankam": ["Alain Emmanuel Hendji Ngankam"],
    "Alain Pierre Nguemnang": ["Alain Pierre Nguemnang"],
    "Alex Bolzano Nguefack": ["Alex Bolzano Nguefack"],
    "Annie Flore Begue Kouam": ["Annie Flore Begue Kouam"],
    "Antoine Kamdem": ["Antoine Kamdem"],
    "Artem Zuentin": ["Artem Zuentin", "Arten Zuentin"],
    "Aziz Daoudi": ["Aziz Daoudi"],
    "Bashar Alsaleh": ["Bashar Alsaleh"],
    "Bertil Bornemann": ["Bertil Bornemann"],
    "Brice Tchouami Yaho": ["Brice Tchouami Yaho", "Brice Tchouami"],
    "Callicles Merlo Nietcho": ["Callicles Merlo Nietcho"],
    "Cyrille Dubois Nono Nankap": ["Cyrille Dubois Nono Nankap"],
    "Dorian Derr": ["Dorian Derr"],
    "Deniz Kevin Bubrowski": ["Deniz Kevin Bubrowski"],
    "Dino Islamovic": ["Dino Islamovic"],
    "Edem Sleiman": ["Edem Sleiman"],
    "Emmanuel Brice Wafo Fotso": ["Emmanuel Brice Wafo Fotso", "Emmanuel Wafo"],
    "Ephraim Okbai": ["Ephraim Okbai"],
    "Fahad Ahmad": ["Fahad Ahmad"],
    "Flaubert Ngogang Patio": ["Flaubert Ngogang Patio", "Flaubert Ngogang"],
    "Fabian-Victor Nack Tatchou": ["Fabian-Victor Nack Tatchou"],
    "Gaspard Ngameleu": ["Gaspard Ngameleu", "Gaspard Ngemaleu", "Gaspard Mgameleu"],
    "Georgios Karavasileiadis": ["Georgios Karavasileiadis"],
    "Hiruy Mehari": ["Hiruy Mehari"],
    "Honore Kaptchumem Nzoupet": ["Honore Kaptchumem Nzoupet"],
    "Iljas Pirzada": ["Iljas Pirzada"],
    "Ishaq Gran": ["Ishaq Gran"],
    "Job Fabian Njanwouo Ndjampou": ["Job Fabian Njanwouo Ndjampou"],
    "Kamal Soulimani": ["Kamal Soulimani"],
    "Khodr Khodr": ["Khodr Khodr", "Khodr Hodr"],
    "Kolbasar Alparslan": ["Kolbasar Alparslan"],
    "Lili Nidelle Diffo Eyaane": ["Lili Nidelle Diffo Eyaane"],
    "Lulzim Krasnici": ["Lulzim Krasnici"],
    "Lutrin Keitchoum Nzouabet": ["Lutrin Keitchoum Nzouabet"],
    "Marc Aurel Tatchim Kamgne": ["Marc Aurel Tatchim Kamgne", "Marc-Aurel-Tatchim-Kamgne"],
    "Maslah Yusuf": ["Maslah Yusuf"],
    "Medard Keitchoum Nyanda": ["Medard Keitchoum Nyanda"],
    "Melih Mefettisoglu": ["Melih Mefettisoglu"],
    "Milan Alder": ["Milan Alder"],
    "Mike Wilhelm": ["Mike Wilhelm"],
    "Moffo Abel Zephyrin": ["Moffo Abel Zephyrin"],
    "Mohammad Aitmad Ahmad Khan": ["Mohammad Aitmad Ahmad Khan", "Mohammad-Aitmad-Ahmad-Khan"],
    "Mohammad Haqnwaz Khan": ["Mohammad Haqnwaz Khan", "Mohammad-Haqnwaz-Khan"],
    "Muhacir Engin": ["Muhacir Engin"],
    "Mustafa Ahmed Zaki Al-Baroodi": ["Mustafa Ahmed Zaki Al-Baroodi", "Mustafa Al-Barood"],
    "Nasri Mohamed Obsiye": ["Nasri Mohamed Obsiye", "Nasri Obsiye", "Nasri-Mohamed-Obsiye"],
    "Reza Ansari": ["Reza Ansari", "Reza-Ansari"],
    "Rodrigue Marc Wandji Nkami": ["Rodrigue Marc Wandji Nkami"],
    "Roman Sayeedi": ["Roman Sayeedi", "Roman Sayeed"],
    "Rudolf Danton Sihombing": ["Rudolf Danton Sihombing", "Rudolf-Danton-Sihombing", "Danto-Rudolph"],
    "Saad Mohammed": ["Saad Mohammed"],
    "Saron Afewerki": ["Saron Afewerki"],
    "Simon Ntoumba Ngossa": ["Simon Ntoumba Ngossa"],
    "Thierry Kaka Yaffo": ["Thierry Kaka Yaffo", "Thierry-Kaka-Yaffo"],
    "Tobie Fabian Manga Ndi": ["Tobie Fabian Manga Ndi"],
    "le propriétaire Romuald Nya": ["le propriétaire Romuald Nya", "Willfried Nya"],
    "Yannick Fongang Ngomo": ["Yannick Fongang Ngomo"],
    "Yasar Yaman": ["Yasar Yaman"],
    "Yasser Bervary": ["Yasser Bervary"],
    "Yusuf Mohamed": ["Yusuf Mohamed", "Yusuf-Mohamed"],
    "Yvan Timon Neuber Kamgne": ["Yvan Timon Neuber Kamgne"],
    "Yves Fabrice Ngassom Tchokouassi": ["Yves Fabrice Ngassom Tchokouassi"],
    "Yves Mendoza Nganwoua Nanwa": ["Yves Mendoza Nganwoua Nanwa", "Yves Mendoza Nganwoua"],
}


CONTRACT_MARKERS = (
    "arbeitsvertrag",
    "arbeitvertrag",
    "werksvertrag",
    "geringfuegigerarbeitsvertrag",
    "vertrag",
    "personalfragebogen",
    "unterlagen",
)


alias_rows = sorted(
    ((key(alias), canonical) for canonical, aliases in ALIASES.items() for alias in aliases),
    key=lambda row: len(row[0]),
    reverse=True,
)


def is_contract(path: Path) -> bool:
    filename_key = key(path.stem)
    return any(marker in filename_key for marker in CONTRACT_MARKERS)


def employee_for(path: Path) -> str | None:
    filename_key = key(path.stem)
    for alias_key, canonical in alias_rows:
        if filename_key.startswith(alias_key):
            return canonical
    return None


def unique_destination(directory: Path, filename: str) -> Path:
    destination = directory / filename
    counter = 2
    while destination.exists():
        destination = directory / f"{Path(filename).stem} ({counter}){Path(filename).suffix}"
        counter += 1
    return destination


def main() -> None:
    if not SOURCE.is_dir():
        raise SystemExit(f"Source directory not found: {SOURCE}")
    OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
    if ARCHIVE_DIR.exists():
        shutil.rmtree(ARCHIVE_DIR)
    if ZIP_PATH.exists():
        ZIP_PATH.unlink()
    ARCHIVE_DIR.mkdir(parents=True)

    source_files = sorted((path for path in SOURCE.iterdir() if path.is_file()), key=lambda path: path.name.casefold())
    contract_files = [path for path in source_files if is_contract(path)]
    schein_files = [path for path in source_files if not is_contract(path)]
    manifest_rows: list[tuple[str, str, str]] = []
    unmatched: list[str] = []

    for source in schein_files:
        employee = employee_for(source)
        if employee is None:
            employee = "_Nicht_zugeordnet"
            unmatched.append(source.name)
        employee_dir = ARCHIVE_DIR / employee
        employee_dir.mkdir(parents=True, exist_ok=True)
        destination = unique_destination(employee_dir, source.name)
        shutil.copy2(source, destination)
        manifest_rows.append((employee, source.name, str(destination.relative_to(ARCHIVE_DIR))))

    manifest_path = ARCHIVE_DIR / "INHALT.csv"
    with manifest_path.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.writer(handle, delimiter=";")
        writer.writerow(["Mitarbeiter", "Originaldatei", "Pfad_im_Archiv"])
        writer.writerows(manifest_rows)

    readme = ARCHIVE_DIR / "HINWEIS.txt"
    readme.write_text(
        "Diese Ablage enthält ausschließlich Scheine/Qualifikationsnachweise aus Mapersonalakte.zip.\n"
        "Arbeitsverträge, Personalfragebögen und sonstige Vertragsunterlagen wurden bewusst ausgeschlossen.\n"
        "Die Dateien wurden nicht verändert; sie wurden nur nach Mitarbeiter sortiert.\n",
        encoding="utf-8",
    )

    with zipfile.ZipFile(ZIP_PATH, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
        for path in sorted(ARCHIVE_DIR.rglob("*"), key=lambda item: str(item).casefold()):
            if path.is_file():
                archive.write(path, Path(ARCHIVE_DIR.name) / path.relative_to(ARCHIVE_DIR))

    with zipfile.ZipFile(ZIP_PATH, "r") as archive:
        bad_file = archive.testzip()
        if bad_file:
            raise SystemExit(f"ZIP verification failed at {bad_file}")

    copied_files = [path for path in ARCHIVE_DIR.rglob("*") if path.is_file() and path.name not in {"INHALT.csv", "HINWEIS.txt"}]
    if len(copied_files) != len(schein_files):
        raise SystemExit(f"Copy count mismatch: source={len(schein_files)}, copied={len(copied_files)}")

    print(f"source_files={len(source_files)}")
    print(f"contracts_excluded={len(contract_files)}")
    print(f"scheine_copied={len(schein_files)}")
    print(f"employee_folders={len({row[0] for row in manifest_rows})}")
    print(f"unmatched={len(unmatched)}")
    for filename in unmatched:
        print(f"UNMATCHED {filename}")
    print(f"zip={ZIP_PATH}")


if __name__ == "__main__":
    main()
