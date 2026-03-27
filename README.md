# PagePulse Auto-Directory + Social

## Deployment su Railway (Consigliato)

### Step 1: Crea progetto
```bash
# Installa Railway CLI
npm install -g @railway/cli

# Login
railway login

# Crea progetto
cd pagepulse-auto-directory
railway init
```

### Step 2: Configura variabili
```bash
railway variables set BLUESKY_HANDLE="tuohandle.bsky.social"
railway variables set BLUESKY_APP_PASSWORD="xxxx-xxxx-xxxx-xxxx"
railway variables set MASTODON_INSTANCE="https://mastodon.social"
railway variables set MASTODON_ACCESS_TOKEN="your_token_here"
```

### Step 3: Deploy
```bash
railway up
```

### Step 4: Cron job (opzionale)
Per post automatici ogni giorno:
```bash
railway add --cron "0 9,15,21 * * *" --command "npm run social"
```

## Deployment su Render

1. Crea nuovo Web Service
2. Connetti repo GitHub
3. Build Command: `npm install && npx playwright install chromium`
4. Start Command: `npm start`
5. Aggiungi Environment Variables

## Funzionamento

- **Directory**: Lo script tenta submit automatico ogni 24h
- **Social**: Posta su Bluesky + Mastodon agli orari configurati (09:00, 15:00, 21:00)
- **CAPTCHA**: Se rilevato, salta e riprova dopo

## Log
```bash
railway logs  # Vedi log in tempo reale
```
