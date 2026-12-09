import * as maplibregl from "maplibre-gl";
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import "./styles/app.css";
import "./styles/alesha-chat.css";
import "./styles/alesha-kiosk.css";

maplibregl.setWorkerUrl(maplibreWorkerUrl);
window.maplibregl = maplibregl;

import "virtual:arsy-app";
