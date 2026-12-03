# media/ — raw intake folder

Drop raw photos and video clips here (from the PC, or uploaded via the GitHub app/website on a
`content/...` branch). Claude moves optimized copies into `src/assets/media/<album>/` (photos) or
`public/media/videos/` (muted loops < 10 MB) and deletes the raw files.

CI fails while anything other than this README and `.gitkeep` is left here, so raw files never
reach `main`.
