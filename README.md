# Linda Autry · 1949–2026

## Open the memorial

1. Unzip the download. On a Mac, double-click the ZIP in Finder.
2. Open **Linda-Autry/index.html** in Safari, Chrome, Firefox or Edge. Keep the folder together. The site uses local files and needs no build step, account or internet connection.
3. Choose **Play Slideshow**. All 335 photos play in order, about 36 minutes for a full loop, then start again from the first photo. Playback starts on request, advances every 6.5 seconds and keeps looping until you press Pause or play the video. Use the expand icon for a larger view. For a service, also put the browser in full screen and turn off sleep on the display.
4. Choose **Watch Video** for the memorial video, about 15 minutes. It plays straight through three songs, and the buttons under it start at any one of them. Use the player’s own controls for full screen and captions.

Open **All photos** to see the whole gallery. Select any picture to show it in the slideshow.

Use the arrows, swipe, or drag the position slider. Moving manually doesn’t stop a running slideshow. It carries on from the photo you choose. With the viewer focused, Left and Right change slides and Space toggles playback. Tab reaches the controls, Enter activates buttons and Escape closes dialogs. On small screens, the four-square icon opens the album.

If a managed browser blocks local pages, serve this folder locally. With Python 3 installed, open Terminal in this folder and run `python3 -m http.server 4179 --bind 127.0.0.1`. Visit http://127.0.0.1:4179/ in a browser. Press Control-C in Terminal to stop.

## Family review

- **Tributes** stay in browser storage on the same device and page location. Clearing browser data, moving the page or using private browsing can lose them. If storage is unavailable, the page warns that messages are temporary. They are never uploaded or shared. A shared guestbook would require a separate service.
- **Her Story** in `index.html` uses the supplied dates, Linda’s love of green and butterflies, and scenes in the photographs.
- **Photos** are listed in display order in `album.js`. To change the site, edit `album.js` with a plain-text editor. Add or change `"caption"` for family wording and keep `"alt"` as the visual description. Without a caption, the description appears. For example, an entry can look like this.

      {"id":27,"alt":"Linda smiles in a white cardigan beside a wooden railing in the woods.","date":"2016-10-19","caption":"Linda on a woodland walk"},

  Use a four-digit year or YYYY-MM-DD. Move the entire entry to its chronological position if a date changes. To add a photo, save matching files such as `photos/336.jpg` and `thumbs/336.jpg` (lowercase `.jpg`) and add one entry with ID 336. Change `slideDuration` in `memorial.js` to adjust the interval in milliseconds.
- **Video** parts are in `video/`, one file per song, because GitHub does not accept files over 100 MB. They are web copies of the full-size memorial video.
- **Privacy** matters for this family album. Check the images of children, bedside visits and other personal scenes before sharing. Every photo in the album is shown. The family review files (REVIEW.md and inventory.csv) and the full-size video are left out of the GitHub copy. A noindex tag does not provide access control.

## Folder contents

    Linda-Autry/
      index.html                 Page, biography, controls and forms
      styles.css                 Layout, type and color
      memorial.js                Playback, album navigation and local tributes and video
      album.js                   Ordered photo list, descriptions and captions
      assets/
        butterfly.svg            Decorative butterfly mark
        meadow.jpg               Decorative meadow artwork
        cormorant.ttf            Cormorant Garamond Medium
        OFL.txt                  Font license
      photos/001.jpg … 335.jpg   Web copies of all photographs
      thumbs/001.jpg … 335.jpg   Smaller copies for the album grid
      video/                     Memorial video, captions and still image
      README.md                  This guide
