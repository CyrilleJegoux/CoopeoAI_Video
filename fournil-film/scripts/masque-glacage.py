"""Repère le glaçage dans la photo de l'éclair, pour que le reflet ne touche que lui.
La photo n'est pas modifiée : on produit seulement un masque à côté."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

A = Path(__file__).resolve().parent.parent / "assets"
im = Image.open(A / "eclair-detoure.png").convert("RGBA")
k = im.width / 944  # les flous suivent la taille de la photo
px = np.asarray(im).astype(float)
r, g, b, a = (px[..., i] for i in range(4))

# La pâte est orangée (rouge bien plus fort que bleu), le glaçage est brun-gris.
glacage = np.where((r - b < 72) & (a > 200), 255, 0).astype("uint8")
flou = Image.fromarray(glacage).filter(ImageFilter.GaussianBlur(7 * k))
base = np.clip((np.asarray(flou).astype(float) - 140) / 50, 0, 1)

# On ne garde que la grande zone d'un seul tenant (contrôle sur image réduite).
petit = np.asarray(Image.fromarray((base * 255).astype("uint8")).resize((236, round(236 * im.height / im.width)))) > 90
reste, meilleur = petit.copy(), None
while reste.any():
    germe = np.zeros_like(reste); y, x = np.argwhere(reste)[0]; germe[y, x] = True
    while True:
        s = germe.copy()
        s[1:] |= germe[:-1]; s[:-1] |= germe[1:]; s[:, 1:] |= germe[:, :-1]; s[:, :-1] |= germe[:, 1:]
        s &= reste
        if (s == germe).all(): break
        germe = s
    if meilleur is None or germe.sum() > meilleur.sum(): meilleur = germe
    reste &= ~germe
zone = Image.fromarray((meilleur * 255).astype("uint8")).filter(ImageFilter.MaxFilter(5)).resize(im.size)

# Le relief du glaçage module la lumière : le reflet épouse la matière.
lum = 0.3 * r + 0.59 * g + 0.11 * b
doux = np.asarray(Image.fromarray(np.clip(lum, 0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(3 * k))).astype(float)
relief = 0.18 + 0.82 * np.clip((doux - 25) / 70, 0, 1)

m = base * (np.asarray(zone) / 255.0) * relief * (a / 255)
sortie = np.zeros((*m.shape, 4), "uint8"); sortie[..., :3] = 255; sortie[..., 3] = (m * 255).astype("uint8")
(A / "derives").mkdir(exist_ok=True)
Image.fromarray(sortie).save(A / "derives/eclair-masque-glacage.png")
print("Glaçage :", f"{(m > .2).mean():.0%} de l'image")
