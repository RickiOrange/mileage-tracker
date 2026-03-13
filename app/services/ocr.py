import json
import base64
from io import BytesIO

import anthropic
from PIL import Image


class ReceiptOCRService:
    """Extract structured data from receipt images using Claude Vision API."""

    def __init__(self, api_key: str):
        self.client = anthropic.Anthropic(api_key=api_key)

    def extract_receipt_data(self, image_bytes: bytes, media_type: str) -> dict:
        """
        Send receipt image to Claude and extract structured data.

        Returns dict with keys:
            supplier, date, amount, description, invoice_number,
            line_items, confidence, currency
        """
        compressed = self._compress_image(image_bytes, media_type)
        image_data = base64.standard_b64encode(compressed).decode("utf-8")

        # Normalize media type after compression
        if media_type not in ("image/jpeg", "image/png", "image/webp", "image/gif"):
            media_type = "image/jpeg"

        message = self.client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1024,
            messages=[{
                "role": "user",
                "content": [
                    {
                        "type": "image",
                        "source": {
                            "type": "base64",
                            "media_type": media_type,
                            "data": image_data,
                        },
                    },
                    {
                        "type": "text",
                        "text": (
                            "Extract the following from this receipt image. "
                            "Return ONLY valid JSON with these keys:\n"
                            "{\n"
                            '  "supplier": "store/company name",\n'
                            '  "date": "YYYY-MM-DD",\n'
                            '  "amount": 123.45,\n'
                            '  "description": "brief description of purchase",\n'
                            '  "invoice_number": "receipt/invoice number or null",\n'
                            '  "currency": "ZAR or other",\n'
                            '  "line_items": [{"item": "name", "amount": 0.00}],\n'
                            '  "confidence": 0.95\n'
                            "}\n"
                            "If a field cannot be determined, use null. "
                            "The amount should be the total including VAT."
                        ),
                    },
                ],
            }],
        )

        response_text = message.content[0].text
        # Strip markdown code fences if present
        if response_text.startswith("```"):
            response_text = response_text.split("\n", 1)[1].rsplit("```", 1)[0]
        return json.loads(response_text)

    def _compress_image(
        self, image_bytes: bytes, media_type: str, max_size: int = 1024 * 1024
    ) -> bytes:
        """Resize/compress image to stay under max_size bytes."""
        if len(image_bytes) <= max_size:
            return image_bytes

        img = Image.open(BytesIO(image_bytes))
        img.thumbnail((1600, 1600), Image.LANCZOS)

        buffer = BytesIO()
        fmt = "JPEG" if "jpeg" in media_type or "jpg" in media_type else "PNG"
        if fmt == "JPEG":
            if img.mode in ("RGBA", "P"):
                img = img.convert("RGB")
            img.save(buffer, format=fmt, quality=80, optimize=True)
        else:
            img.save(buffer, format=fmt, optimize=True)
        return buffer.getvalue()
