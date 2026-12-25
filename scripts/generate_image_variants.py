#!/usr/bin/env python3
"""Generate WebP previews and intrinsic dimensions for post cover/thumbnail images.

Usage: python3 scripts/generate_image_variants.py [--force]

Requires Pillow (python3 -m pip install pillow). The script keeps original image
URLs untouched, writes a bounded .webp preview next to each local image, and
refreshes _data/image_metadata.yml for _layouts/home.html.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.parse
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:  # pragma: no cover - authoring helper
    sys.exit("Pillow is required: python3 -m pip install pillow")


ROOT = Path(__file__).resolve().parent.parent
IMAGE_KEYS = ("thumbnail-img", "cover-img")
MAX_PREVIEW_DIMENSION = 800
QUOTED_RE = re.compile(r'"([^"\n]*)"|\'([^\'\n]*)\'')
BARE_ASSET_RE = re.compile(r"(?<![\w/])(/assets/[^\s,\]\}'\"]+)")


def extract_asset_paths_from_value(value: str) -> list[str]:
    assets: list[str] = []

    def add(asset: str) -> None:
        asset = asset.strip().rstrip(":,")
        if asset.startswith("/assets/") and not re.search(r"\s", asset) and asset not in assets:
            assets.append(asset)

    for double, single in QUOTED_RE.findall(value):
        add(double or single)
    remainder = QUOTED_RE.sub("", value)
    for match in BARE_ASSET_RE.finditer(remainder):
        add(match.group(1))
    return assets


def extract_asset_paths(front_matter: str) -> list[str]:
    """Return local image paths from scalar, inline-list, caption, or block-list fields."""
    lines = front_matter.splitlines()
    assets: list[str] = []
    for index, line in enumerate(lines):
        match = re.match(r"^([A-Za-z0-9_-]+)\s*:\s*(.*)$", line)
        if not match or match.group(1) not in IMAGE_KEYS:
            continue
        value = match.group(2).strip()
        if value:
            chunk = value
        else:
            block_lines: list[str] = []
            cursor = index + 1
            while cursor < len(lines):
                next_line = lines[cursor]
                if next_line.strip() and not next_line[:1].isspace():
                    break
                block_lines.append(next_line)
                cursor += 1
            chunk = "\n".join(block_lines)
        for asset in extract_asset_paths_from_value(chunk):
            if asset not in assets:
                assets.append(asset)
    return assets


def image_fields() -> set[str]:
    urls: set[str] = set()
    for path in sorted((ROOT / "_posts").glob("*.md")):
        text = path.read_text(encoding="utf-8", errors="replace")
        if not text.startswith("---"):
            continue
        parts = text.split("---", 2)
        if len(parts) < 3:
            continue
        urls.update(extract_asset_paths(parts[1]))
    return urls


def preview_is_current(webp_path: Path, source: Path) -> bool:
    if not webp_path.exists():
        return False
    if webp_path.stat().st_mtime < source.stat().st_mtime:
        return False
    try:
        with Image.open(webp_path) as preview:
            if max(preview.size) > MAX_PREVIEW_DIMENSION:
                return False
    except OSError:
        return False
    return True


def to_opaque_rgb(image: Image.Image) -> Image.Image:
    has_alpha = image.mode in ("RGBA", "LA") or (
        image.mode == "P" and image.info.get("transparency") is not None
    )
    if has_alpha:
        rgba = image.convert("RGBA")
        background = Image.new("RGB", rgba.size, (255, 255, 255))
        background.paste(rgba, mask=rgba.getchannel("A"))
        return background
    return image.convert("RGB")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--force", action="store_true", help="Rebuild every WebP preview.")
    args = parser.parse_args()

    urls = image_fields()
    metadata: dict[str, dict[str, object]] = {}
    generated = 0
    missing = 0
    resampling = getattr(Image, "Resampling", Image)
    lanczos = getattr(resampling, "LANCZOS", Image.LANCZOS)

    for url in sorted(urls):
        source = ROOT / urllib.parse.unquote(url).lstrip("/")
        if not source.exists():
            print(f"MISSING source image: {url} ({source.relative_to(ROOT)})")
            missing += 1
            continue
        with Image.open(source) as raw:
            image = ImageOps.exif_transpose(raw)
            width, height = image.size
            stem, _suffix = os.path.splitext(url)
            webp_url = stem + ".webp"
            webp_path = ROOT / urllib.parse.unquote(webp_url).lstrip("/")
            if args.force or not preview_is_current(webp_path, source):
                rgb = to_opaque_rgb(image)
                rgb.thumbnail((MAX_PREVIEW_DIMENSION, MAX_PREVIEW_DIMENSION), lanczos)
                rgb.save(webp_path, "WEBP", quality=80, method=4)
                generated += 1
        metadata[url] = {"width": width, "height": height, "webp": webp_url}

    data_dir = ROOT / "_data"
    data_dir.mkdir(exist_ok=True)
    lines = [
        "# Generated from post cover/thumbnail images: intrinsic dimensions and WebP variants.",
        "# Original image URLs remain unchanged and act as the fallback.",
    ]
    for url in sorted(metadata):
        item = metadata[url]
        lines.append(f"{json.dumps(url)}:")
        lines.append(f"  width: {item['width']}")
        lines.append(f"  height: {item['height']}")
        lines.append(f"  webp: {json.dumps(item['webp'])}")
    (data_dir / "image_metadata.yml").write_text("\n".join(lines) + "\n", encoding="utf-8")

    print(
        f"Images: {len(urls)} referenced, {generated} WebP written, "
        f"{len(metadata)} metadata entries (max preview {MAX_PREVIEW_DIMENSION}px)."
    )
    if missing:
        print(f"Missing source images: {missing}. Fix the front matter or add the files.")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
