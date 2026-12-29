# Earth Online

Earth Online is a responsive social virtual-earth web application, starting with Hsinchu City, Taiwan.

## Current prototype

- Interactive 3D globe with city markers
- 2D OpenStreetMap view
- City selection and live local time
- Current weather and five-day forecast via Open-Meteo
- Time-zone-aware New Year countdown
- Optional spoken welcome greeting
- Live-stream discovery panel (awaiting approved stream URLs)

## Development

```bash
npm install
npm run dev
npm run build
```

## Deployment

Cloudflare Pages project: `earth-online`  
Build command: `npm run build`  
Output directory: `dist`

Weather: Open-Meteo. Map tiles: OpenStreetMap.

## Planned next

Authentication, player profiles, friends, chat/presence, privacy controls, authorized live video feeds, cross-year event rooms, and Cloudflare D1 / Durable Objects backend.
