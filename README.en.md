<p align="center">
  <img src="icon.svg" width="96" alt="dsh-transcript-zoom icon: the letter A with up and down arrows for scaling the transcript">
</p>

<h1 align="center">dsh-transcript-zoom</h1>

<p align="center"><strong>Scales only the conversation transcript; the composer and app chrome keep their size</strong></p>

<p align="center">
  <a href="https://github.com/crrvx/dsh-transcript-zoom"><img src="https://img.shields.io/badge/version-v0.1.2-8AB4FF?labelColor=1B1C20" alt="version v0.1.2"></a>
  <img src="https://img.shields.io/badge/platform-DSH%20Web-2F2A22?labelColor=1B1C20" alt="platform DSH Web">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-F0F1F5?labelColor=1B1C20" alt="license AGPL-3.0"></a>
</p>

<p align="center">
  <img src="docs/preview.svg" width="640" alt="Two transcript messages enlarged to 1.7×, composer unchanged">
</p>

[中文](README.md) | English

A DeepSeek Harness plugin that zooms only the conversation transcript (正文).

DSH's font-size setting scales text across the whole interface, but it cannot target just the
plain text in the conversation transcript. This plugin adds exactly that, scaling only the text
in the message column, from a small chip in the composer tool row that shows the current
factor (`1`, `1.7`, `0.8`): mouse left click enlarges, right click shrinks, middle click
resets to `1`; on a touch screen swipe up enlarges, swipe down shrinks and long press resets
to `1`; 0.5–2.5 in 0.1 steps, remembered per browser and shared by every conversation in it.

## Where it appears

Left side of the composer tool row, under the message box, beside the access-mode and plan
chips. The chip shows the current factor: with a mouse, left click adds 0.1, right click
subtracts 0.1, middle click returns to `1`, and hovering shows these hints briefly; on a touch
screen, swipe up adds 0.1, swipe down subtracts 0.1, tap shows the hints, and long press returns
to `1`. From the keyboard, Arrow Up and Arrow Down step it, and Home or `0` resets.

## What it does not change

The input box, header, sidebar, app chrome, and the font-size setting keep their own size.
Inside the transcript only text scales: headings, lists, tables and quotes follow the factor,
while images keep their size and code blocks keep the separate code-font setting. The zoom is
stored in this browser only, sends nothing to the model, and does not touch session data.

## Notes

- Only type sizes change, not the layout: the column keeps the width set by the chat-width
  control, while images, borders and spacing keep their size and text reflows as usual.
- Only the default chat transcript (`[data-chat-flow]`) is scaled. Other conversation views
  keep their own typography, because they do not share that column.
- Disable or remove the plugin to restore the default size; the chosen factor stays in this
  browser's localStorage and comes back if the plugin is enabled again.
- Settings → Font size scales text across the whole interface (transcript, tool rows, composer,
  sidebar previews) and cannot target the transcript alone; this plugin's zoom applies only to
  the transcript column, and the two are independent and multiply — a 130% font size plus a
  130% zoom gives 169% text in the transcript.
