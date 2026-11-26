"""Adapter for the Digitraffic road weather camera API."""

import math
from datetime import datetime
from typing import Any

import httpx

from app import config
from app.models import CameraPreset, CameraStation

# Digitraffic asks every client to identify itself, otherwise requests may be throttled.
_HEADERS = {"Digitraffic-User": config.DIGITRAFFIC_USER, "Accept": "application/json"}

_EARTH_RADIUS_KM = 6371.0


class DigitrafficClient:
    """Adapter: turns Digitraffic's weather camera JSON into our domain models.

    A station is a camera mast; each station has one or more presets (camera directions), and each
    preset has its own image.
    """

    def __init__(self, http: httpx.AsyncClient, base_url: str = config.DIGITRAFFIC_BASE_URL) -> None:
        self._http = http
        self._base_url = base_url

    async def fetch_stations(self) -> list[CameraStation]:
        """All stations that are collecting images, with their public presets (no image times yet)."""
        data = await self._get_json("/stations")
        return parse_stations(data)

    async def fetch_latest_presets(self, station: CameraStation) -> list[CameraPreset]:
        """The station's presets with the time each current image was taken."""
        data = await self._get_json(f"/stations/{station.id}/data")
        measured = {preset.id: preset.measured_time for preset in parse_station_data(data)}
        return [preset.model_copy(update={"measured_time": measured.get(preset.id)}) for preset in station.presets]

    async def _get_json(self, path: str) -> Any:
        response = await self._http.get(f"{self._base_url}{path}", headers=_HEADERS)
        response.raise_for_status()
        return response.json()


def parse_stations(data: dict[str, Any]) -> list[CameraStation]:
    """Skip stations without coordinates, without public presets, or that are not collecting images."""
    stations = []
    for feature in data.get("features", []):
        properties = feature.get("properties") or {}
        coordinates = (feature.get("geometry") or {}).get("coordinates") or []
        if len(coordinates) < 2 or properties.get("collectionStatus", "GATHERING") != "GATHERING":
            continue
        presets = [parse_preset(raw) for raw in properties.get("presets") or [] if raw.get("inCollection", True)]
        if not presets:
            continue
        station_id = properties.get("id") or feature["id"]
        stations.append(
            CameraStation(
                id=station_id,
                name=properties.get("name") or station_id,
                # GeoJSON order is [longitude, latitude, (altitude)]
                longitude=coordinates[0],
                latitude=coordinates[1],
                presets=presets,
            )
        )
    return stations


def parse_station_data(data: dict[str, Any]) -> list[CameraPreset]:
    return [parse_preset(raw) for raw in data.get("presets") or []]


def parse_preset(raw: dict[str, Any]) -> CameraPreset:
    """/stations presets have only id and inCollection, /stations/{id}/data presets only id and measuredTime.

    The API gives no image URL; the image of a preset is always {DIGITRAFFIC_IMAGE_URL}/{id}.jpg.
    """
    preset_id = raw["id"]
    return CameraPreset(
        id=preset_id,
        image_url=f"{config.DIGITRAFFIC_IMAGE_URL}/{preset_id}.jpg",
        measured_time=_parse_time(raw.get("measuredTime")),
    )


def find_nearest_station(
    stations: list[CameraStation],
    latitude: float,
    longitude: float,
    max_distance_km: float = config.CAMERA_MAX_DISTANCE_KM,
) -> tuple[CameraStation, float] | None:
    """The closest station and its distance in km, or None if nothing is within max_distance_km."""
    candidates = [
        (distance_km(latitude, longitude, station.latitude, station.longitude), station)
        for station in stations
        if station.presets
    ]
    if not candidates:
        return None
    distance, station = min(candidates, key=lambda candidate: candidate[0])
    return (station, distance) if distance <= max_distance_km else None


def distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Great-circle (haversine) distance between two points."""
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    d_phi, d_lambda = phi2 - phi1, math.radians(lon2 - lon1)
    a = math.sin(d_phi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2) ** 2
    return 2 * _EARTH_RADIUS_KM * math.asin(math.sqrt(a))


def _parse_time(text: str | None) -> datetime | None:
    if not text:
        return None
    try:
        return datetime.fromisoformat(text)
    except ValueError:
        return None
