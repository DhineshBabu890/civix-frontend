# HTTPS Setup for Local Development

To enable HTTPS for geolocation and other secure features, follow these steps:

## Option 1: Using mkcert (Recommended - Easiest)

### Step 1: Install mkcert

**Windows (using Chocolatey):**
```bash
choco install mkcert
```

**Windows (using Scoop):**
```bash
scoop bucket add extras
scoop install mkcert
```

**Mac:**
```bash
brew install mkcert
```

**Linux:**
```bash
# Ubuntu/Debian
sudo apt install libnss3-tools
wget -O mkcert https://github.com/FiloSottile/mkcert/releases/download/v1.4.4/mkcert-v1.4.4-linux-amd64
chmod +x mkcert
sudo mv mkcert /usr/local/bin/
```

### Step 2: Install Local CA
```bash
mkcert -install
```

### Step 3: Generate Certificates
In your project root directory, run:
```bash
mkcert localhost 127.0.0.1 ::1
```

This will create two files:
- `localhost+2.pem` (certificate)
- `localhost+2-key.pem` (private key)

### Step 4: Rename the files
```bash
# Windows (PowerShell)
Rename-Item localhost+2.pem localhost.pem
Rename-Item localhost+2-key.pem localhost-key.pem

# Mac/Linux
mv localhost+2.pem localhost.pem
mv localhost+2-key.pem localhost-key.pem
```

### Step 5: Start the dev server
```bash
npm run dev
```

Your app will now run on `https://localhost:5173`

---

## Option 2: Using OpenSSL (Manual)

### Step 1: Generate SSL Certificate
```bash
# Windows (PowerShell) / Mac / Linux
openssl req -x509 -newkey rsa:2048 -keyout localhost-key.pem -out localhost.pem -days 365 -nodes -subj "/CN=localhost"
```

### Step 2: Trust the Certificate (Windows)

1. Double-click `localhost.pem`
2. Click "Install Certificate"
3. Select "Current User"
4. Choose "Place all certificates in the following store"
5. Click "Browse" and select "Trusted Root Certification Authorities"
6. Click "Next" and "Finish"

### Step 3: Start the dev server
```bash
npm run dev
```

---

## Option 3: Simplest - Use Vite's Basic HTTPS (Self-Signed)

If you don't want to install anything, update `vite.config.js`:

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler']],
      },
    }),
    basicSsl()
  ],
})
```

Then install the plugin:
```bash
npm install @vitejs/plugin-basic-ssl --save-dev
```

And run:
```bash
npm run dev
```

**Note**: You'll see a browser warning about the certificate. Click "Advanced" → "Proceed to localhost (unsafe)" - this is safe for local development.

---

## Troubleshooting

### Certificate Error in Browser
- Click "Advanced" or "Show Details"
- Click "Proceed to localhost" or "Accept the Risk"
- This is safe for local development

### Port Already in Use
- Change the port in `vite.config.js`:
```javascript
server: {
  https: true,
  port: 3000,
}
```

### Geolocation Still Not Working
1. Make sure you're accessing via `https://localhost` (not `http://`)
2. Clear browser cache and reload
3. Check browser console for errors
4. Enable location permission in browser settings

---

## After Setup

1. Access your app at: `https://localhost:5173`
2. Click "📍 Current Location" button
3. Browser will ask for location permission
4. Click "Allow"
5. Location should auto-fill!

---

## For Production Deployment

When deploying to production (Vercel, Netlify, etc.), HTTPS is automatically provided. You don't need these certificates for production.
