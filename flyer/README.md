# Flyer popup

The image in this folder pops up on the Home page every time someone opens or
reloads it. It stays closed while they move between pages of the site, and they
can reopen it from the events section.

- **New flyer:** delete the old image and add the new one. Any file name works.
- **No popup:** delete the image and leave the folder without one.
- **Two or more images:** all of them show, one below the other.

To make a flyer disappear by itself after an event, add its file name and last
day under `flyers` in `src/site-config.ts`. This is optional.

Use a JPG, PNG or WebP image. PDF and iPhone HEIC files are not shown.

The website updates a few minutes after the change reaches the `main` branch.
Keep this file: it stops the empty folder from disappearing.
