from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    notion_api_key: str
    notion_database_id: str = "312eddaad74c80e784c7fb028dd19a5e"
    default_cost_per_km: float = 4.11
    default_from: str = "Vredehoek"
    default_vehicle: str = "Silver Subaru Forester"
    anthropic_api_key: str = ""
    notion_expenses_database_id: str = ""
    receipt_storage_dir: str = "receipts"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
