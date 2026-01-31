# Geolocation Feature Guide

## How to Enable Location Access

When you click the "📍 Use My Location" button, your browser will ask for permission to access your location. If you accidentally denied it or want to enable it, follow these steps:

### Google Chrome
1. Click the **lock icon** (🔒) or **info icon** (ℹ️) in the address bar (left side)
2. Click **"Site settings"**
3. Find **"Location"** in the permissions list
4. Change it to **"Allow"**
5. Refresh the page and try again

### Mozilla Firefox
1. Click the **shield icon** or **lock icon** in the address bar
2. Click the arrow next to **"Permissions"**
3. Find **"Access Your Location"**
4. Click the **X** to remove the block
5. Refresh the page and try again

### Microsoft Edge
1. Click the **lock icon** in the address bar
2. Click **"Permissions for this site"**
3. Find **"Location"**
4. Change it to **"Allow"**
5. Refresh the page and try again

### Safari (Mac)
1. Go to **Safari** menu → **Settings** (or Preferences)
2. Click **"Websites"** tab
3. Select **"Location"** from the left sidebar
4. Find your site and change to **"Allow"**
5. Refresh the page and try again

## Alternative: Manual Entry

If you prefer not to use geolocation or if it's not working:
- Simply type your location manually in the format: **"City, State"**
- Example: "New York, NY" or "Los Angeles, California"

## Privacy Note

- Your location is only used to fill the location field
- We don't store your GPS coordinates
- Location data is only sent when you submit the form
- You can always edit the location manually after detection

## Troubleshooting

**"Location access denied"**
- Follow the steps above to enable location in your browser
- Make sure location services are enabled on your device

**"Location information is unavailable"**
- Check if location services are enabled on your device
- Try using a different browser
- Enter location manually

**"Location request timed out"**
- Your device might be having trouble getting GPS signal
- Try again or enter location manually

## Technical Details

- Uses browser's native Geolocation API
- Reverse geocoding via OpenStreetMap (free, no API key)
- Converts GPS coordinates to readable "City, State" format
- Works on all modern browsers (Chrome, Firefox, Edge, Safari)
