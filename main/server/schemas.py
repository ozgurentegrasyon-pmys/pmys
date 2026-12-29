from pydantic import BaseModel, ConfigDict, Field, StrictInt

from . import settings
from .settings_store import option


class Credentials(BaseModel):
    username: str = Field(min_length=3, max_length=64, pattern=r"^[a-zA-Z0-9_.-]+$")
    password: str = Field(min_length=10, max_length=256)
    setup_token: str = ""


class SettingsChange(BaseModel):
    model_config = ConfigDict(extra="forbid")
    revision: StrictInt = Field(ge=0)
    changes: dict[str, object] = Field(max_length=200)


class CatalogChange(BaseModel):
    model_config = ConfigDict(extra="forbid")
    revision: StrictInt = Field(ge=0)
    upsert: dict[str, object] | None = None
    remove: str | None = Field(default=None, max_length=80)
    assignments: dict[str, str] = Field(default_factory=dict, max_length=3)


class DeviceModules(BaseModel):
    modules: list[str]
    expected_modules: list[str] | None = None


class Heartbeat(BaseModel):
    inventory: dict = Field(default_factory=dict)
    telemetry: dict = Field(default_factory=dict)


class InstallRequest(BaseModel):
    modules: list[str]
    pull: bool = Field(default_factory=lambda: option("PMYS_PULL_IMAGES", settings.PULL_IMAGES))


class TaskRequest(BaseModel):
    device_id: str
    module: str
    action: str
    payload: dict = Field(default_factory=dict)


class Enrollment(BaseModel):
    enrollment_key: str
    machine_id: str = Field(min_length=8, max_length=128)
    inventory: dict
    request_id: str = Field(default="", max_length=128)
