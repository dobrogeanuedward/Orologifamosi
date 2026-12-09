"""Genera WebP e, dove conviene, AVIF dalle foto originali del catalogo."""

from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import json
from pathlib import Path
import sys

from PIL import Image, ImageChops, ImageCms, ImageOps, ImageStat

source, delivery, metadata = map(Path, sys.argv[1:4])
delivery.mkdir(parents=True, exist_ok=True)


def quality_loss(original, encoded):
    with Image.open(encoded) as variant:
        delta = ImageChops.difference(original, variant.convert('RGB'))
        return sum(channel ** 2 for channel in ImageStat.Stat(delta).rms) / 3


def encode(original):
    with Image.open(original) as master:
        image = ImageOps.exif_transpose(master).convert('RGB')
        profile = master.info.get('icc_profile')
        if profile:
            image = ImageCms.profileToProfile(image, BytesIO(profile), ImageCms.createProfile('sRGB'))
        image.thumbnail((600, 650), Image.Resampling.LANCZOS)
    webp = delivery / f'{original.stem}.webp'
    avif = delivery / f'{original.stem}.avif'
    image.save(webp, quality=86, method=5)
    image.save(avif, quality=83, speed=7, max_threads=1)
    use_avif = avif.stat().st_size <= webp.stat().st_size * 0.85 and quality_loss(image, avif) <= quality_loss(image, webp) * 1.1 + 0.2
    if not use_avif:
        avif.unlink()
    return original.stem, {'width': image.width, 'height': image.height, 'avif': use_avif}


with ThreadPoolExecutor(max_workers=4) as workers:
    photos = dict(workers.map(encode, sorted(source.glob('*.img'))))
metadata.write_text(json.dumps(photos), encoding='utf-8')
