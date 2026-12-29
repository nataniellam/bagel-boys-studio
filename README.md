# Bagel Boys Studio

A character studio for the Bagel Boys: mix outfits, change colours and test actions frame by frame.

Live: https://nataniellam.github.io/bagel-boys-studio/

## Run it

Open `index.html`, or serve the folder with `python3 -m http.server`. It needs an internet connection for three.js and the font.

## The stage

Both boys show by default. Select one, by clicking him or his name, before choosing an outfit or action. **One** shows only the selected boy.

Drag the stage to move the camera, scroll to zoom. The two handles beside the selected boy's name move and turn him.

**Background** takes any colour or an uploaded picture. The picture is kept in the visitor's browser and is not sent anywhere.

## The timeline

Each boy has two rows: what he does, and what he says. Choosing an action adds it after everything (**Next**) or with the last thing added (**Together**). A line goes over his selected or last action. Drag a block to move it, to the other boy if you like; drag the end of a loop to repeat it. Undo is Cmd or Ctrl + Z.

The scene is remembered in the browser. Imported actions last until the page closes.

## Smoking

The smoking action lasts until the smoke he breathes out is gone. The clip in the model is 4 seconds; the page adds the rest (`linger` in `index.html`) from the smoke's own settings, so changing the smoke changes the length too.

## Save a video

**Save video** turns the whole timeline into an MP4 at 24 frames a second, in 1080p, 1440p (the default) or 2160p, landscape, vertical or square, with the voices and, if wanted, the speech bubbles. It is made in the browser and nothing is uploaded. It needs an up-to-date browser; one that can't add sound says so.

After changing a recording in `assets/voice/`, rebuild `assets/voice-inline.js` as well. It holds the same files for when the page is opened by double click.

## Add outfits and actions

1. Put the GLB in `assets/`.
2. Add a line to `FILES` in `outfits.js`.

Clothes must use the Bagel Boy skeleton and a mesh name such as `bagelboy_jacket`. A new name makes its own slot. Every animation in the file joins the action list. To try a file without adding it, drop it onto the page.

## Lines for Talk

`lines.js` lists what they can say and which mouth shape he makes when. The recordings are in `assets/voice/`.

## After changing studio.css, outfits.js or lines.js

Browsers keep these files for ten minutes, so `index.html` links them with a code, such as `studio.css?v=1a2b3c4d`. Change the code whenever the file changes, or visitors can get the new page with the old styles.
