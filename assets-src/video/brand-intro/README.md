# Brand introduction film

Source for the 82-second brand introduction film (1920 x 1080, 30 frames a second). Nothing here is deployed with the site.

| File | What it is |
| --- | --- |
| `film.html` | The film itself: one page, ten scenes, every motion a function of one clock. All wording and timings live here. |
| `render.mjs` | Opens the page in Chromium and saves one picture per frame. |
| `music.py` | Generates the music bed from sine waves and noise. Original, so there is nothing to license. |
| `shot.mjs` | Saves still frames at chosen seconds, for checking a change before a full render. |

## Preview

Open `film.html?play=1` in a browser to watch it in real time (no sound), or `film.html?t=36.5` to look at one moment.

## Build

Needs Node with Playwright, Python 3 with numpy and scipy, and ffmpeg.

```sh
OUT=/path/outside/the/repo
node render.mjs "$OUT/frames" 30 4            # about 4 minutes, about 3 GB of pictures
python3 music.py "$OUT/music.wav"
ffmpeg -framerate 30 -i "$OUT/frames/f%05d.png" -i "$OUT/music.wav" \
  -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -af volume=-2dB -c:a aac -b:a 192k -movflags +faststart -shortest "$OUT/brand-intro.mp4"
```

Leave out the second `-i` and the audio options for a silent version.

## Rules for edits

- Every figure on screen is an example and carries the word "Illustrative". Keep it that way.
- No client names, no real company figures, no testimonials, no people's faces.
- The wording comes from the site's own copy (home page, headline check). Change the site first, then the film.
- Scene changes sit on a 2.4-second grid (100 beats a minute). If a scene moves, move the matching entry in `PLAN` in `music.py`.
