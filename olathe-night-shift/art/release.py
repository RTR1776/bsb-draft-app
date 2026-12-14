"""Bundle the game and editable scene for a private Site and offline play."""
from pathlib import Path
from shutil import copyfile
from zipfile import ZipFile, ZIP_DEFLATED
from pack import pack
from bundles import split

art = Path(__file__).resolve().parent
root = art.parent
out = root / 'dist'
out.mkdir(exist_ok=True)
page = root / 'index.html'
page.write_text(pack(page.read_text()))
copyfile(page, out / page.name)
for src, dst in [
    ('impact.webp', 'Impact.webp'),
    ('west-cover.webp', 'Pursuit.webp'),
    ('ave18.webp', 'Laundry.webp'),
    ('ave33.webp', 'Santa-Fe.webp'),
    ('West-Santa-Fe.blend', 'West-Santa-Fe.blend')
]:
    copyfile(art / src, out / dst)
bundle = out / 'Olathe-Play.zip'
with ZipFile(bundle, 'w', compression=ZIP_DEFLATED, compresslevel=6) as z:
    z.write(art / 'Mill-Creek.blend', 'Mill-Creek.blend')
    z.write(art / 'Downtown-Library.blend', 'Downtown-Library.blend')
    z.write(art / 'County-Courthouse.blend', 'County-Courthouse.blend')
    z.write(art / 'Ridgeview-Hy-Vee.blend', 'Ridgeview-Hy-Vee.blend')
    z.write(root / 'Start-here.txt', 'Start-here.txt')
    z.write(page, 'Olathe-Night-Shift.html')
    z.write(out / 'West-Santa-Fe.blend', 'West-Santa-Fe.blend')
with ZipFile(bundle) as z:
    assert z.testzip() is None
    assert z.read('Olathe-Night-Shift.html') == (out / 'index.html').read_bytes()
split()
