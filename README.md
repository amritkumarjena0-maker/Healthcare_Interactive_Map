# MediMap - Healthcare Interactive Map

## Project Description
MediMap is a healthcare location finder. Users explore hospitals, clinics, pharmacies, diagnostic laboratories and emergency units on an interactive OpenStreetMap, search and filter them, see details, measure distance from their own position and view statistics charts.

> All facilities in `data/hospitals.json` are **demo data**. Names, addresses and phone numbers are fictional. Map is centred on Baleshwar.

## Features
- Interactive Leaflet map with colour-coded category markers
- Search by name, address, category or service (with empty-result state and reset)
- Category filters, "Open 24/7 only" toggle, sort by name or distance
- Details panel: address, phone, type, services, distance, directions link
- Browser geolocation with clear permission, timeout and unsupported-browser messages
- Emergency section with safety tips and urgent-care facilities
- Statistics dashboard (KPIs and three Chart.js charts)
- Light and dark mode (saved in localStorage)
- Responsive layout with a slide-in sidebar on mobile

## Technologies
HTML5, CSS3, Vanilla JavaScript, Leaflet.js 1.9.4, OpenStreetMap tiles, Chart.js 4.4.1, Font Awesome 6.5.1 (all loaded from CDN).

## Requirements
- A modern browser (Chrome, Edge, Firefox, Safari)
- Internet connection (map tiles and CDN libraries)
- VS Code with the **Live Server** extension, or Python 3 / Node.js for a local server

## How to Run
1. Open the `Healthcare_Interactive_Map` folder in Visual Studio Code.
2. Right-click `index.html` and choose **Open with Live Server**.
3. Alternative: run `python -m http.server 8000` in the folder, then open `http://localhost:8000`.

A local server is required because the browser blocks `fetch()` of `data/hospitals.json` on `file://` pages. Geolocation also works only on `localhost` or HTTPS.

## Algorithm
1. Load `data/hospitals.json` with `fetch` and store the facilities.
2. Render category chips, the facility list and map markers.
3. On any change (search text, category, 24/7 toggle, sort):
   1. Filter by search query (name, address, type, services).
   2. Filter by category and 24/7 flag.
   3. Sort by name, or by distance when the user position is known.
   4. Re-render list, markers and count; show the empty state if nothing matches.
4. On "My location": request geolocation, then compute each distance with the **Haversine formula**:
   `d = 2R * asin( sqrt( sin²(Δlat/2) + cos(lat1) * cos(lat2) * sin²(Δlng/2) ) )`, with R = 6371 km.
5. On selecting a facility: fly the map to it, draw a line from the user, and open the details panel.
6. Statistics are computed by counting facilities per category, service and availability.

## Flowchart
```mermaid
flowchart TD
  A[Open page] --> B[Load hospitals.json]
  B -->|fails| E[Show error and local server hint]
  B -->|ok| C[Render map, chips and list]
  C --> D{User action}
  D -->|Search or filter or sort| F[Filter and sort facilities]
  F --> G{Any results?}
  G -->|yes| H[Update list and markers]
  G -->|no| I[Show empty state with reset]
  D -->|My location| J{Permission granted?}
  J -->|yes| K[Compute Haversine distances]
  J -->|no| L[Show error message]
  K --> H
  D -->|Select facility| M[Fly to marker and show details]
  D -->|Statistics| N[Draw Chart.js charts]
  D -->|Theme toggle| O[Switch theme and save]
```

## Note
This project is for learning and demonstration. Distances are straight-line estimates, not driving routes. Do not use it for real medical decisions. In an emergency, call your local emergency number.
