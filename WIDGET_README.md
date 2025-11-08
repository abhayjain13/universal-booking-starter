# Embeddable Booking Widget

The booking widget can be embedded on any website using a simple script tag.

## Usage

Add the following HTML to your page:

```html
<div id="ghl-booking" data-config="/configs/salon.json"></div>
<script src="https://your-domain.com/widget.js" async></script>
```

## Configuration

The `data-config` attribute specifies which configuration file to use. Supported formats:

- `/configs/salon.json` - Path to a config JSON file
- `salon` - Just the vertical name (uses API endpoint)

Available configs:
- `/configs/salon.json` - Salon booking
- `/configs/class.json` - Class booking
- `/configs/rental.json` - Rental booking

## Example

See `public/widget-example.html` for a complete example.

## How it Works

1. The `widget.js` script finds all elements with `id="ghl-booking"`
2. It creates an iframe that loads the widget page
3. The widget page fetches the config and renders the booking flow
4. The iframe automatically resizes to fit the content

## Development

To test the widget locally:

1. Start the Next.js development server: `npm run dev`
2. Open `http://localhost:3000/widget-example.html` or embed it in any HTML page
3. The widget will load from `http://localhost:3000/widget?config=/configs/salon.json`

## Production

In production, make sure:

1. The `widget.js` file is accessible at `/widget.js`
2. Config files are available in `/public/configs/` or via the `/api/config` endpoint
3. The widget page is accessible at `/widget`
4. CORS is properly configured if embedding on external domains

## Customization

The widget automatically applies theme colors from the config file's `branding.theme` section. No additional CSS is required.

