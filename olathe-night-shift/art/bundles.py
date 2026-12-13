"""Store large binary assets in independently transferable pieces. No external packages."""
from pathlib import Path
from hashlib import sha256
import sys, json

root = Path(__file__).resolve().parent.parent
folder = root / "bundles"
manifest = folder / "manifest.json"
assets = ["art/West-Santa-Fe.blend", "art/Kansas-Avenue.blend", "dist/Olathe-Play.zip"]

def split():
    folder.mkdir(exist_ok=True)
    entries = {}
    size = 8 * 1024 * 1024
    for path in assets:
        original = root / path
        data = original.read_bytes()
        parts = []
        for i, pos in enumerate(range(0, len(data), size), 1):
            name = f"{original.name}.part{i:02}"
            (folder / name).write_bytes(data[pos:pos+size])
            parts.append(name)
        entries[original.name] = dict(sha256=sha256(data).hexdigest(), parts=parts)
    manifest.write_text(json.dumps(entries, indent=2) + "\n")

def restore():
    entries = json.loads(manifest.read_text())
    for path in assets:
        original = root / path
        info = entries[original.name]
        data = b"".join((folder / name).read_bytes() for name in info["parts"])
        if sha256(data).hexdigest() != info["sha256"]:
            raise ValueError(f"Invalid bundle for {original.name}")
        if original.exists() and original.read_bytes() != data:
            raise FileExistsError(f"Save local edits to {original.name} before restoring")
        original.parent.mkdir(exist_ok=True)
        original.write_bytes(data)

if __name__ == "__main__":
    if sys.argv[1:] == ["--split"]:
        split()
    else:
        restore()
