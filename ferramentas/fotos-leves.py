"""Gera fotos/leve/*.webp (versão para celular) a partir de fotos/*.jpg.
Uso, na raiz do projeto: python3 ferramentas/fotos-leves.py
Rode sempre que entrar foto nova. Sem a versão leve, o site usa a foto original."""
from pathlib import Path
from PIL import Image, ImageOps

destino = Path("fotos/leve")
destino.mkdir(exist_ok=True)
for f in sorted(Path("fotos").glob("*.jp*g")):
    saida = destino / (f.stem + ".webp")
    if saida.exists() and saida.stat().st_mtime >= f.stat().st_mtime:
        continue
    im = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    im.thumbnail((9999, 480), Image.LANCZOS)
    im.save(saida, "webp", quality=66, method=6)
