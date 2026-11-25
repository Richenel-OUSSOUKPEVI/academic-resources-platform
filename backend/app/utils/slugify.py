"""
Génération de slugs uniques pour les ressources.
"""
import re
import unicodedata


def slugify(text: str) -> str:
    """
    Transforme un texte arbitraire en slug URL-safe.
    Ex : "Épreuve Analyse L1 2023" → "epreuve-analyse-l1-2023"
    """
    # Normalisation Unicode (supprime les accents)
    text = unicodedata.normalize("NFKD", text)
    text = text.encode("ascii", "ignore").decode("ascii")
    # Minuscules et remplacement des espaces/caractères spéciaux
    text = text.lower()
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"[\s_-]+", "-", text)
    text = text.strip("-")
    return text


def make_unique_slug(base: str, existing_slugs: set[str]) -> str:
    """
    Crée un slug unique en ajoutant un suffixe numérique si nécessaire.
    """
    slug = slugify(base)
    if slug not in existing_slugs:
        return slug
    counter = 1
    while f"{slug}-{counter}" in existing_slugs:
        counter += 1
    return f"{slug}-{counter}"
