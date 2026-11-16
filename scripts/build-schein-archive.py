from __future__ import annotations

import csv
import json
import os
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


# 16.11.2026 · NOMS-3e (M4 rr69/mtyf/ixs4) : les alias (Mitarbeiter -> formes
# du nom dans les fichiers) ne sont plus dans le depot. Ils vivent dans
# privat/noms/schein-aliases.json (non suivi, voir scripts/privat/namen.mjs).
# Fichier absent : arret avec un message clair. JOSAN_PRIVAT change le dossier.
PRIVAT = Path(os.environ.get("JOSAN_PRIVAT") or (ROOT / "privat"))
ALIASES_PATH = PRIVAT / "noms" / "schein-aliases.json"


def load_aliases() -> dict[str, list[str]]:
    if not ALIASES_PATH.is_file():
        raise SystemExit(
            f"Liste privee absente : {ALIASES_PATH}\n"
            "Elle vit hors du depot (privat/, dans .gitignore - NOMS-3e). Demande le fichier a M4 ; "
            "aucun nom n'est ecrit dans le code."
        )
    return json.loads(ALIASES_PATH.read_text(encoding="utf-8"))


CONTRACT_MARKERS = (
    "arbeitsvertrag",
    "arbeitvertrag",
    "werksvertrag",
    "geringfuegigerarbeitsvertrag",
    "vertrag",
    "personalfragebogen",
    "unterlagen",
)


alias_rows: list[tuple[str, str]] = []


def build_alias_rows(aliases: dict[str, list[str]]) -> list[tuple[str, str]]:
    return sorted(
        ((key(alias), canonical) for canonical, names in aliases.items() for alias in names),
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
    alias_rows[:] = build_alias_rows(load_aliases())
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
