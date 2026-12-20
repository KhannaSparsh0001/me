"""Transform Quake weapon PNGs into uniform, bright, centered 128x128 HUD icons."""
import os
from PIL import Image, ImageEnhance, ImageFilter

WEAPON_DIR = os.path.join("quake-weapon", "no-bg")
TARGET_SIZE = 128
PADDING = 10

# Per-weapon transform config (axe orientation preserved as-is)
CONFIG = {
    "axe-onlu-bg.png": {"skip": True},
    "double-barrel-shotgun-bg.png": {"flip_x": False, "flip_y": True, "rotate": 0, "brightness": 1.05, "contrast": 1.05},
    "grenade-launcher-bg.png": {"flip_x": False, "flip_y": True, "rotate": 0, "brightness": 1.05, "contrast": 1.05},
    "nailgun-bg.png": {"flip_x": False, "flip_y": True, "rotate": 0, "brightness": 1.05, "contrast": 1.05},
    "rocket-launcher-bg.png": {"flip_x": False, "flip_y": True, "rotate": 0, "brightness": 1.05, "contrast": 1.05},
    "supernailgun-bg.png": {"flip_x": False, "flip_y": True, "rotate": 0, "brightness": 1.05, "contrast": 1.05},
    "thunderbolt-bg.png": {"flip_x": False, "flip_y": True, "rotate": 0, "brightness": 1.05, "contrast": 1.05},
}


def add_subtle_rim(img: Image.Image) -> Image.Image:
    """Add a soft light rim glow behind dark weapon silhouettes for HUD readability."""
    alpha = img.split()[3]
    glow_mask = alpha.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5))
    glow = Image.new("RGBA", img.size, (226, 232, 240, 0))
    glow_alpha = glow_mask.point(lambda p: int(p * 0.38))
    glow.putalpha(glow_alpha)
    return Image.alpha_composite(glow, img)


def transform_icon(path: str, cfg: dict) -> Image.Image:
    img = Image.open(path).convert("RGBA")
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)

    if cfg.get("flip_x"):
        img = img.transpose(Image.FLIP_LEFT_RIGHT)
    if cfg.get("flip_y"):
        img = img.transpose(Image.FLIP_TOP_BOTTOM)
    if cfg.get("rotate"):
        img = img.rotate(cfg["rotate"], resample=Image.Resampling.BICUBIC, expand=True)
        bbox = img.getbbox()
        if bbox:
            img = img.crop(bbox)

    # Boost brightness & contrast while preserving alpha
    r, g, b, a = img.split()
    rgb = Image.merge("RGB", (r, g, b))
    rgb = ImageEnhance.Brightness(rgb).enhance(cfg.get("brightness", 1.0))
    rgb = ImageEnhance.Contrast(rgb).enhance(cfg.get("contrast", 1.0))
    r2, g2, b2 = rgb.split()
    img = Image.merge("RGBA", (r2, g2, b2, a))

    # Fit into uniform TARGET_SIZE x TARGET_SIZE square with PADDING
    inner = TARGET_SIZE - (PADDING * 2)
    scale = min(inner / img.width, inner / img.height)
    new_w = max(1, int(round(img.width * scale)))
    new_h = max(1, int(round(img.height * scale)))
    img = img.resize((new_w, new_h), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (TARGET_SIZE, TARGET_SIZE), (0, 0, 0, 0))
    ox = (TARGET_SIZE - new_w) // 2
    oy = (TARGET_SIZE - new_h) // 2
    canvas.paste(img, (ox, oy), img)
    return add_subtle_rim(canvas)


def main() -> None:
    for fname, cfg in CONFIG.items():
        if cfg.get("skip"):
            print(f"SKIP {fname}")
            continue
        path = os.path.join(WEAPON_DIR, fname)
        if not os.path.exists(path):
            print(f"SKIP missing: {path}")
            continue
        out = transform_icon(path, cfg)
        out.save(path, format="PNG")
        print(f"OK {fname}: {out.size}")


if __name__ == "__main__":
    main()
