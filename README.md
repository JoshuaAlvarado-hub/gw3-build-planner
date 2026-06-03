# Tyria Build Forge — GW3 Build Planner

An unofficial fan-made build planner for Guild Wars 3.  
**Live:** `https://gw3builds.joshalvarado.com`

---

## Stack

- Pure HTML / CSS / JavaScript — no framework, no build step
- Data lives in `data/skills.json` — update it when GW3 info drops
- Hosted on GitHub Pages with a subdomain CNAME

---

## Setup Instructions

### 1. Create the GitHub repo

1. Go to [github.com/new](https://github.com/new)
2. Name it `gw3-build-planner`
3. Set it to **Public**
4. Do **not** initialize with a README (you'll push your files)
5. Click **Create repository**

---

### 2. Push this project

```bash
# From inside this project folder:
git init
git add .
git commit -m "Initial commit — GW3 Build Planner scaffold"
git branch -M main
git remote add origin https://github.com/JoshuaAlvarado-hub/gw3-build-planner.git
git push -u origin main
```

---

### 3. Enable GitHub Pages

1. Go to your repo → **Settings** → **Pages**
2. Under **Source**, select **Deploy from a branch**
3. Choose `main` branch, `/ (root)` folder
4. Click **Save**

GitHub will give you a URL like `https://joshuaalvarado-hub.github.io/gw3-build-planner`

---

### 4. Point your subdomain

In your domain registrar (wherever `joshalvarado.com` is managed — Namecheap, GoDaddy, Cloudflare, etc.):

1. Add a **CNAME record**:
   - **Host / Name:** `gw3builds`
   - **Value / Points to:** `joshuaalvarado-hub.github.io`
   - **TTL:** Auto or 3600

2. Back in your GitHub repo → **Settings** → **Pages** → **Custom domain**
   - Enter: `gw3builds.joshalvarado.com`
   - Check **Enforce HTTPS** (available after DNS propagates, ~10 min)

3. Add a `CNAME` file to your repo root containing just:
   ```
   gw3builds.joshalvarado.com
   ```

DNS can take anywhere from 5 minutes to a few hours to propagate.

---

### 5. Add it to your portfolio

In your main `joshalvarado.com` repo, add it as a featured project in `projects.html`:

```html
<a href="https://gw3builds.joshalvarado.com" target="_blank">
  Tyria Build Forge — GW3 Build Planner
</a>
```

---

## Updating data after the GW3 announcement (June 5, 2026)

All skill, profession, and traitline data lives in one file:

```
data/skills.json
```

### Structure

```json
{
  "professions": [
    {
      "id": "warrior",
      "name": "Warrior",
      "icon": "⚔️",
      "color": "#c8a84b",
      "stats": { "power": 120, "toughness": 80, "vitality": 100 }
    }
  ],
  "skills": {
    "warrior": [
      {
        "id": "w1",
        "slot": 1,
        "name": "Slash",
        "type": "auto",
        "desc": "A swift melee slash.",
        "cost": 0,
        "cooldown": 0
      }
    ]
  },
  "traitlines": {
    "warrior": [
      { "id": "wt1", "name": "Strength", "desc": "Increases power." }
    ]
  }
}
```

### Skill types
| type | meaning |
|------|---------|
| `auto` | Auto-attack |
| `active` | Weapon skill |
| `utility` | Utility skill |
| `elite` | Elite skill |

---

## Shareable URLs

Builds are encoded into the URL hash automatically. When a user clicks **Copy**, they get a link like:

```
https://gw3builds.joshalvarado.com#p=warrior&s=w1,w2,w3,null,w5&t=wt1,wt3&n=My%20Build
```

Share on Reddit, Discord, wherever — the build loads from the URL with no server required.

---

## Roadmap ideas (post-launch)

- [ ] Import from GW3 API (if ArenaNet publishes one)
- [ ] Equipment / rune slots
- [ ] Role tags (DPS / Support / Tank)
- [ ] Build ratings / comments (needs a backend)
- [ ] Mobile touch drag-and-drop for skill slots
- [ ] Dark/light theme toggle

---

## License

MIT — do whatever you want, credit appreciated.
