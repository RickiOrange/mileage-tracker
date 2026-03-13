import uuid
from pathlib import Path
from datetime import datetime


class ReceiptStorage:
    """Store receipt images to local filesystem."""

    def __init__(self, base_dir: str):
        self.base_dir = Path(base_dir)
        self.base_dir.mkdir(parents=True, exist_ok=True)

    async def save_receipt(self, image_bytes: bytes, original_filename: str) -> str:
        """Save receipt image and return the relative path."""
        ext = Path(original_filename).suffix or ".jpg"
        date_prefix = datetime.now().strftime("%Y%m%d")
        filename = f"{date_prefix}_{uuid.uuid4().hex[:8]}{ext}"
        filepath = self.base_dir / filename
        filepath.write_bytes(image_bytes)
        return str(filepath)
