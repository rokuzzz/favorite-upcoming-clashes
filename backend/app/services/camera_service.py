from app.clients.digitraffic_client import find_nearest_station
from app.models import UpcomingMatch, WeatherCamera
from app.repositories.digitraffic_repository import DigitrafficRepository

CAMERA_NOT_AVAILABLE = "No weather camera near the arena"


class CameraService:
    """Current images from the Digitraffic weather camera nearest to the arena. A MatchEnricher data source."""

    key = "camera"
    label = "Weather camera (Digitraffic)"

    def __init__(self, repository: DigitrafficRepository) -> None:
        self._repository = repository

    async def fetch(self, match: UpcomingMatch) -> WeatherCamera:
        venue = match.venue
        if venue.latitude is None or venue.longitude is None:
            return WeatherCamera.unavailable("Arena location unknown")
        return await self.get_camera(venue.latitude, venue.longitude)

    async def get_camera(self, latitude: float, longitude: float) -> WeatherCamera:
        stations = await self._repository.get_stations()
        nearest = find_nearest_station(stations, latitude, longitude)
        if nearest is None:
            # Cameras are along roads, so some arenas have none within CAMERA_MAX_DISTANCE_KM.
            return WeatherCamera.unavailable(CAMERA_NOT_AVAILABLE)
        station, distance_km = nearest
        presets = await self._repository.get_latest_presets(station)
        return WeatherCamera(
            available=True,
            station_name=station.name,
            distance_km=round(distance_km, 1),
            presets=presets,
        )
