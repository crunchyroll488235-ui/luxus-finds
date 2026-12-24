# How the films and pictures were made

These are working scripts, kept so the films can be changed. They are not part of the website, and nothing here runs when the site is built. Replace `/path/to/workspace` and `/path/to/luxus-finds` with your own folders first.

## The films on the site: `render/`

Both commercials are 3D renderings made in [Blender](https://www.blender.org) (Cycles). No filmed footage and no AI video model was used. The products were modelled from the original photos and videos, and the site says so under each film.

1. `prod.py` builds the roller, detailer, glove and box. `shots.py` holds the twelve scenes: cameras, light and movement.
2. `render.py` renders each frame, once for wide screens and once for phones.
3. `score.py` writes the music and sound effects.
4. `edit.py` cuts the scenes together with captions and petal transitions.
5. `mk.sh` and `finish.sh` export the files in `public/film`. `ad-*` are the silent homepage versions, `film-*` have captions and sound.
6. `stills.py` makes the share pictures in `public/og` and the guide pictures.

Files are 1920 × 1080 and 900 × 1600, as MP4 and as smaller WebM.

## The first version: `footage/`

The earlier films, cut from the original roller video. They are no longer used on the site. `imgs.py`, `cut.py` and `esr.py` in the same folder made the product cut-outs, which are still in use.

The original videos and photos were not changed.
