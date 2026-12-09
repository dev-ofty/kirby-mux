# 📼 Kirby Mux

A [Kirby](https://getkirby.com) plugin to upload video and audio files to [Mux](https://mux.com).

> **Fork Notice**: This is a fork of [robinscholz/kirby-mux](https://github.com/robinscholz/kirby-mux) with additional features.

## Compatibility

| Plugin | Kirby | Panel | Built with |
| ------ | ----- | ----- | ---------- |
| v1.x   | 5 (`>=5.0 <6.0`) | Vue 2.7 | kirbyup 3 |
| v2.x (planned) | 6 | Vue 3 | kirbyup 4 |

v1.x targets Kirby 5. Its Panel block previews are built as a classic script for the Vue 2.7 Panel. Kirby 6 support will ship as a separate v2.x release built with the Vue 3 kirbyup. Don't install v1.x on Kirby 6, or a Vue 3 build on Kirby 5: Kirby 5 merges every plugin's `index.js` into one script, so one incompatible bundle stops the block previews of **all** plugins from loading.

> v1.4.0 shipped a Vue 3 build by mistake and breaks Kirby 5 Panels. Use v1.4.1 or later.

## Installation

### Download

Download and copy this repository to `/site/plugins/kirby-mux`.

### Git submodule

```
git submodule add https://github.com/dev-ofty/kirby-mux.git site/plugins/kirby-mux
```

### Composer (recommended)

Since this package is not on Packagist, register the fork as a VCS repository and then require it. From your project root:

```bash
composer config repositories.devofty-kirby-mux vcs https://github.com/dev-ofty/kirby-mux
composer require devofty/kirby-mux:dev-main
```

Version constraint options:

- `dev-main` — always track the latest commit on `main`
- `^1.3` — pin to the tagged `v1.3.x` line (recommended for production)

That's it — all PHP dependencies (Mux SDK, dotenv, getID3) are installed into the project's root `vendor/` directory automatically. **No extra `composer install` inside the plugin folder is needed.**

To pull later updates:

```bash
composer update devofty/kirby-mux
```

### Post-Installation (manual / submodule only)

If you installed via **download** or **git submodule** (i.e. without Composer at the project root), you need to install the plugin's PHP dependencies locally:

```bash
cd site/plugins/kirby-mux
composer install
```

This is **not** required for Composer-managed installs — skip this step if you used `composer require`.

#### Installation with Public Folder Structure

If you're using a public folder structure (where your web root is `/public` for security), the plugin will automatically detect and work with this setup. The autoloader will be found in the correct location.

Example structure:
```
/your-project/
├── public/              ← Web root
│   └── index.php
├── site/
│   ├── config/
│   └── plugins/
│       └── kirby-mux/
├── vendor/              ← Composer dependencies
└── .env                 ← Environment file
```

## Configuration

### Environment Variables

Add a `.env` file to your Kirby installation with the following properties:

| Key              | Type      | Description |
| ---------------- | --------- | ----------- |
| MUX_TOKEN_ID     | `String`  | Your Mux API Access Token ID |
| MUX_TOKEN_SECRET | `String`  | Your Mux API Access Token Secret |
| MUX_DEV          | `Boolean` | Enable development mode |
| MUX_WEBHOOK_SECRET | `String` | Optional webhook signing secret (see [Webhooks](#webhooks)) |

#### MUX_TOKEN_ID

In order for the plugin to work, you need to create an `API Access Token` on the MUX dashboard. Save the `Token ID` here.

#### MUX_TOKEN_SECRET

Save the associated `Token Secret` here.

#### MUX_DEV

Set this to `true` for local development. Instead of the actual video, the plugin will upload a test video to Mux. This is necessary, since videos need to be publicly hosted for Mux to be able to import them.

> **NOTE:** This plugin includes a .env.example file as well.

#### `.env` File Location

The plugin automatically searches for your `.env` file in the following locations:

1. **Plugin directory** - `site/plugins/kirby-mux/.env`
2. **Kirby root** - `/path/to/your-project/.env` (standard installation)
3. **Parent directories** - Automatically searches up the directory tree
4. **Public folder setups** - Works with installations using a separate `public/` directory

If you have a non-standard installation or need to specify a custom path, see the **envPath** option below.

### Plugin Options

Add the following options to your `site/config/config.php` file:

```php
return [
    'robinscholz.kirby-mux.envPath' => null, // optional
    'robinscholz.kirby-mux.videoQuality' => 'plus', // 'basic' | 'plus' | 'premium' | callable($file) => string
    'robinscholz.kirby-mux.maxResolutionTier' => '1080p', // '1080p' | '1440p' | '2160p'
    'robinscholz.kirby-mux.webhookSecret' => null, // optional, enables async processing
    'robinscholz.kirby-mux.timeout' => 10, // seconds
    'robinscholz.kirby-mux.connectTimeout' => 5, // seconds
];
```

#### videoQuality

**Type:** `String|callable`
**Default:** `'plus'`

Sets the Mux ingest-time video quality tier for newly uploaded assets. Use `'basic'` for lower-cost encoding, `'plus'` for the default balanced option, or `'premium'` for higher-cost premium encoding. You can also pass a callable receiving the Kirby file object to decide the value per file.

> Changing this after an asset has already been uploaded requires re-uploading the file because the setting is applied at ingest time.

#### maxResolutionTier

**Type:** `String`
**Default:** `'1080p'`

Sets the maximum resolution tier Mux will encode, store, and stream for newly uploaded assets. Supported values are `'1080p'`, `'1440p'`, and `'2160p'`.

#### webhookSecret

**Type:** `String|null`
**Default:** `null` (falls back to `MUX_WEBHOOK_SECRET` from `.env`)

The signing secret of a Mux webhook. When set, uploads no longer block while Mux processes the video. See [Webhooks](#webhooks).

#### timeout / connectTimeout

**Type:** `Number`
**Default:** `10` / `5`

Seconds before a Mux API call (or the thumbnail download) is abandoned, and seconds to wait for a connection. Keeps a slow Mux API from stalling Panel or page requests. Invalid or non-positive values fall back to the defaults.

#### envPath

**Type:** `String|null`
**Default:** `null`

Specify a custom path to your `.env` file or the directory containing it. This is useful for non-standard Kirby installations or when using a `public/` folder structure.

**Examples:**

```php
// Standard installation with public folder
return [
    'robinscholz.kirby-mux.envPath' => dirname(__DIR__, 2), // Points to project root
];
```

```php
// Custom .env location
return [
    'robinscholz.kirby-mux.envPath' => '/var/www/myproject/.env',
];
```

```php
// Directory containing .env
return [
    'robinscholz.kirby-mux.envPath' => '/var/www/myproject',
];
```

> **Note:** If not specified, the plugin automatically searches common Kirby installation locations.

## What's New in This Fork

This fork includes several enhancements over the original:

1. **Audio Support**: Upload and stream audio files (MP3, etc.) in addition to videos
2. **Video Dimension Analysis**: Automatically extracts and stores video dimensions and aspect ratios using getID3
3. **MP4 Support**: Enables standard MP4 downloads alongside HLS streaming
4. **Panel Block Previews**: `mux-video` and `mux-audio` blocks preview the Mux stream (HLS via hls.js) right in the Panel
5. **Improved Error Handling**: Better error handling and user feedback
6. **Flexible Installation**: Automatic detection of different Kirby installation structures (standard, public folder, composer-managed)
7. **Configurable `.env` Path**: Set a custom path for your environment file via plugin options

## Caveats

The plugin does not include any frontend facing code or snippets. In order to stream the videos from Mux you need to implement your own custom video player. [HLS.js](https://github.com/video-dev/hls.js/) is a good option for example.

## Plugin Development

[kirbyup](https://github.com/johannschopplich/kirbyup) 3.x is used for the development and build setup. It is the Kirby 4/5 line: it compiles the components for the Vue 2.7 Panel and bundles Vue out. Don't upgrade it to kirbyup 4, which targets Kirby 6 (Vue 3).

Install the dependencies first (Node.js 22+):

```
npm install
```

### Development

Start the dev process with:

```
npm run dev
```

This will automatically update the `index.js` and `index.css` of the plugin as soon as changes are made.
Reload the Panel to see the code changes reflected.

### Production

Build final files with:

```
npm run build
```

This will automatically create a minified and optimized version of the `index.js` and `index.css`, then run `npm run check:bundle`. The check fails if `index.js` contains a top-level `import`/`export` or imports from `vue`, both signs of a Vue 3 / ES module build that would break Kirby 5 Panels. `index.js` and `index.css` are committed, so commit them after building.

## License

MIT

## Credits

- Original plugin by [Robin Scholz](https://github.com/robinscholz)
- Fork with additional features by [Dev Ofty](https://github.com/dev-ofty)

## Webhooks

By default the upload hook waits (up to ~2 minutes) for Mux to finish processing before saving the asset data. On large files this can hit PHP or gateway timeouts. With webhooks, the upload returns immediately and Mux notifies Kirby when the asset is ready.

1. In the Mux dashboard go to **Settings → Webhooks**, choose the environment matching your API token, and add `https://your-site.com/mux/webhook` as the URL.
2. Copy the webhook's **Signing Secret** into `MUX_WEBHOOK_SECRET` in your `.env`, or into the `robinscholz.kirby-mux.webhookSecret` option.

How it works:

- New assets are created with the Kirby file's UUID (or id) as Mux `passthrough`, so incoming events map straight back to the file.
- Each request is verified against the `Mux-Signature` header (HMAC-SHA256, events older than 5 minutes are rejected).
- On relevant events (`video.asset.ready`, `video.asset.updated`, static rendition `ready`/`errored`, …) the asset is re-fetched from the Mux API and saved, together with `resAspect`, and the local `-thumbnail.jpg` poster is generated.
- Render-time polling in `muxUrlLow()` / `muxUrlHigh()` / `muxPlaybackId()` is skipped for webhook-synced assets.
- Assets uploaded before webhooks were enabled have no passthrough; they keep using the existing on-render self-heal.

> Mux needs to reach your site, so webhooks don't work on `localhost` without a tunnel (e.g. ngrok).

