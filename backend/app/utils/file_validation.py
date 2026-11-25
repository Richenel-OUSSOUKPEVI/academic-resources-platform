"""
Validation des fichiers uploadés.
Vérifie le type MIME réel (magic bytes), pas seulement l'extension déclarée.
"""
import io

# Signatures magic bytes des formats autorisés
_MAGIC_SIGNATURES = {
    b"%PDF": "application/pdf",
}


def detect_mime_type(file_data: bytes) -> str:
    """
    Détecte le type MIME à partir des premiers octets du fichier.
    Retourne le type MIME ou lève ValueError si non reconnu.
    """
    for signature, mime in _MAGIC_SIGNATURES.items():
        if file_data[: len(signature)] == signature:
            return mime
    raise ValueError(
        "Format de fichier non reconnu. Seuls les fichiers PDF sont acceptés."
    )


def validate_pdf_not_encrypted(file_data: bytes) -> None:
    """
    Vérifie qu'un PDF n'est pas chiffré (ce qui empêcherait la prévisualisation).
    Lève ValueError si le PDF est protégé par mot de passe.
    """
    # Recherche simple du marqueur /Encrypt dans les 4096 premiers octets
    header = file_data[:4096]
    if b"/Encrypt" in header:
        raise ValueError(
            "Les fichiers PDF chiffrés ou protégés par mot de passe ne sont pas acceptés."
        )
