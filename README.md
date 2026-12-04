# Helper

Wholesome how-to videos with **real neural human voice** (male / female / random), language options, photoreal demonstrators, and a theater fullscreen player.

## Dev server (required bind)

Vite must listen on **`0.0.0.0:5173`** so remote / Try Live browsers can reach this VM. Simple Browser on a laptop **cannot** hit the VM’s loopback.

```bash
cd /agent/helper-ai
npm install
npm run dev:ensure   # starts or restarts Vite if down
# or: npm run dev
```

Open via the cloud agent’s **[Try Live](bc-66b90899-fb7f-410d-965d-fea599c4383a#desktop)** desktop for coordinator `bc-66b90899-fb7f-410d-965d-fea599c4383a`, or the run’s published preview — not `http://127.0.0.1:5173` from your own machine.

## Features

- Age gate (9+)
- NSFW / harmful topic block
- Craft / cooking / first-aid / internet / tech types (type-locked scripts)
- Voice: language + Male / Female / Random (Edge neural)
- Captions **off by default**
- Prominent Fullscreen control + **F** key
- Photoreal human instructors for demos (CPR-style); hands for crafts
