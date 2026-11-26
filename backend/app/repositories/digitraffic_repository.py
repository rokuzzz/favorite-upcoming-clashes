from app import config
from app.clients.digitraffic_client import DigitrafficClient
from app.models import CameraPreset, CameraStation
from app.repositories.cache import TtlCache


class DigitrafficRepository:
    """Caching proxy in front of DigitrafficClient. Games at the same rink share one request."""

    def __init__(self, client: DigitrafficClient, cache: TtlCache) -> None:
        self._client = client
        self._cache = cache

    async def get_stations(self) -> list[CameraStation]:
        return await self._cache.get_or_load(
            ("digitraffic-stations",),
            config.STATIONS_TTL_S,
            lambda: self._client.fetch_stations(),
        )

    async def get_latest_presets(self, station: CameraStation) -> list[CameraPreset]:
        return await self._cache.get_or_load(
            ("digitraffic-presets", station.id),
            config.CAMERA_IMAGE_TTL_S,
            lambda: self._client.fetch_latest_presets(station),
        )
