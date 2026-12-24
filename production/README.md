# How the films and pictures were made

These are the working scripts, kept so the films can be re-cut. They are not part of the website and nothing here runs when the site is built. Paths inside them point at the workspace they were written in, so expect to adjust those before running.

1. `shots.txt` lists the moments taken from the roller video.
2. `matte.py` separates hands and roller from the desk. `skin.py` and `roto.py` clean the edges and remove the supplier's carton.
3. `comp.py` grades the footage and places it on brand colours. `film.py` holds the edit, captions and petal transitions.
4. `audio.py` writes the original music and lays in the real clicks from the roller video.
5. `cut.py`, `fix.py`, `esr.py` and `imgs.py` make the product cut-outs, the wordmark vector and the web images.

Nothing in the footage was generated. Backgrounds were replaced, colour was corrected, and playback runs at 80% speed. The original videos and photos were not changed.
