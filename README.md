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

The smoking action lasts until the smoke he breathes out is gone. The clip in the model is 4 seconds; the page adds the rest (`linger` in `src/shared/1-items.js`) from the smoke's own settings, so changing the smoke changes the length too.

## Save a video

**Save video** turns the whole timeline into an MP4 at 24 frames a second, in 1080p, 1440p (the default) or 2160p, landscape, vertical or square, with the voices and, if wanted, the speech bubbles. It is made in the browser and nothing is uploaded. It needs an up-to-date browser; one that can't add sound says so.

After changing a recording, model or room, run `python3 build.py --assets`. It packs them into the `-inline.js` files, which are used when the page is opened by double click.

## Add outfits and actions

1. Put the GLB in `assets/`.
2. Add a line to `FILES` in `outfits.js`.

Clothes must use the Bagel Boy skeleton and a mesh name such as `bagelboy_jacket`. A new name makes its own slot. Every animation in the file joins the action list. To try a file without adding it, drop it onto the page.

## Posters

`posters.html` makes Instagram posts (4:5, 1080 by 1350) with the same Bagel Boys. Click something to change it, double-click words to type, drag to move, corners to resize. A boy can be one ink or full colour. The poster being made is remembered in the browser; **Save** keeps a named one, and **Export** makes a PNG or JPG. Templates are in `TEMPLATES` and fonts in `FONTS`, both in `src/posters/3-editor.js`. After changing a template, run `checks/template-thumbs.mjs` to redraw the small pictures in `assets/templates/`.

**Picture** adds a photo and **Add font**, in the Text panel, adds a TTF, OTF or WOFF font. Both can also be dropped onto the page. They stay in the visitor's browser. A poster's exported file carries its pictures but not its fonts.

**Sizes.** Post (1080 x 1350), Square (1080 x 1080) and Story (1080 x 1920). Each size keeps its own layout; words, colours and poses are shared. A size nobody has changed follows the post. Template layouts for Square and Story are the `at2(square, story)` values in `src/posters/3-editor.js`.

**Slides.** Up to 20, all in the same size. Export makes any mix of sizes and slides; more than one picture comes as a ZIP file.

**Moving posters.** Play shows the loop; Export, then Moving video, saves an MP4 without sound. The first frame is the poster as it stands. Everyone shares one loop as long as the longest action, at least 3 seconds. The code is in `src/posters/5-video.js`; the MP4 encoder in `src/shared/8-video.js` is used by both pages.

**Dishes.** “Choose a dish from the menu” fills in the name, outlet, price and photo, and refits the name in all three sizes. The menu is in `src/posters/1-menu.js`, copied from the November 2026 boards. Photos are in `assets/dishes/`, named after the dish's id; run `python3 build.py --dishes` after changing one. A dish without a photo lists its filling. Prices and photos changed in the page stay in that browser.

**Photos.** **Photo** adds a picture in a frame: one of the crew, shop and food photos, or your own. Double-click it, then drag, to move it inside the frame; pull a side handle to crop. It can be black and white or two inks, fade to black behind words, and be cut to a circle, letters, torn paper or slices. **Cut-out** adds a picture with a clear background instead. The photos are in `assets/photos/` and listed in `src/posters/2-photos.js`; run `python3 build.py --photos` after changing one. The Photography templates are in `src/posters/5-photography.js`.

It uses [Fabric.js](https://fabricjs.com) (MIT).

## Lines for Talk

`lines.js` lists what they can say and which mouth shape he makes when. The recordings are in `assets/voice/`.

## Change the code

Edit the files in `src/`, then run `python3 build.py`. Never edit the script inside `index.html`: the build replaces it.

- `src/shared/`: the characters, used by every page. Outfits, colours, poses, smoke, keys, talking and loading.
- `src/video/`: the video studio only.
- `src/posters/`: the poster maker only.

The build puts the code inside each page, because browsers block separate code files when a page is opened by double click. It also gives `studio.css`, `posters.css`, `outfits.js` and `lines.js` a new code in their links when they change, so visitors never get old copies. Run it after changing those too.

`checks/` holds browser checks. `checks/shared.html` shows both boys and every outfit using the shared code alone. To run one with the folder served on port 8798: `S=/tmp node checks/drive.mjs http://127.0.0.1:8798/ 9333 out 1440 900 0 "$PWD/checks/camera.mjs"`.
