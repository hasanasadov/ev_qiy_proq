"""Fetch the three data files from the cited mirror and verify the published project checksums."""
from hashlib import sha256
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parent
BASE = "https://raw.githubusercontent.com/zeyongj/House-Prices-Advanced-Regression-Techniques/main/"


def download():
    (ROOT / "data").mkdir(exist_ok=True)
    for line in (ROOT / "checksums.sha256").read_text().splitlines():
        expected, relative = line.split()
        path = ROOT / relative
        if path.exists():
            content = path.read_bytes()
        else:
            content = subprocess.check_output(["curl", "-fsSL", "--retry", "3", "--max-time", "60", BASE + path.name])
        if sha256(content).hexdigest() != expected:
            raise ValueError(f"Faylın SHA-256 izi uyğun gəlmir. {path.name}")
        if not path.exists():
            path.write_bytes(content)
        print("OK", path.name)


if __name__ == "__main__":
    download()
