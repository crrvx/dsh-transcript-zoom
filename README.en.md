<p align="center"><a href="README.md">中文</a> | <b>English</b></p>

# dsh-zoom-main-text

A DeepSeek Harness plugin that zooms only the conversation transcript (正文).

DSH's font-size setting scales conversation text and the composer draft together. This plugin
scales just the message column, from the composer tool row: `A−` / `percentage` / `A+`,
80%–200% in 10% steps, remembered per browser and shared by every conversation in it.

## Where it appears

Left side of the composer tool row, under the message box, beside the access-mode and plan
chips. The percentage is a reset button: clicking it returns the transcript to 100%.

## What it does not change

The input box, header, sidebar, app chrome, and the font-size setting keep their own size.
Images, tables and code inside the transcript scale with its text. The zoom is stored in this
browser only, sends nothing to the model, and does not touch session data.

## Notes

- The transcript keeps the width set by the chat-width control; the zoom divides that width
  by the same factor, so lines reflow instead of the column growing wider than the composer.
- Only the default chat transcript (`[data-chat-flow]`) is scaled. Other conversation views
  keep their own typography, because they do not share that column.
- Disable or remove the plugin to restore the default size; the chosen percentage stays in this
  browser's localStorage and comes back if the plugin is enabled again.
- Settings → Font size still scales the transcript and the composer draft together; the two are
  independent, so a 130% font size plus a 130% transcript zoom gives 169% text in the transcript.
