# How to run the stream

Everything runs on the streaming PC, except CRG (scoreboard PC).

## First time

- Install Node 22.12 or newer.
- Run `npm install`.

## 1. CRG and wsproxy

1. Start CRG on the scoreboard PC. Both PCs must be on the same network.
2. In `wsproxy/config.ini`, set `scoreboard_address` to `<scoreboard PC IP>:8000`.
3. Start wsproxy, and restart it after any config change:

   Linux / WSL:

   ```sh
   cd wsproxy
   ./wsproxy-linux-amd64
   ```

   Windows (PowerShell):

   ```powershell
   cd wsproxy
   .\wsproxy-windows-amd64.exe
   ```

   The Windows file is not in git: copy it by hand on a new PC.

## 2. Dev server

```sh
npm run dev
```

Start it before OBS.

## 3. OBS

Browser sources (1920 x 1080):

| Screen | URL |
|---|---|
| Waiting screen | `http://localhost:5173/` |
| Bottom banner | `http://localhost:5173/#overlay` |
| Live score (CRG) | `http://<scoreboard PC IP>:8000/views/overlay/?theme=/themes/custom/never-track-down/` |

The live score is CRG's own overlay, with [our theme](#crg-theme).

Admin dock: **Docks > Custom Browser Docks**, URL `http://localhost:5173/#admin`.

From a phone on the same network: `http://<streaming PC IP>:5173/#admin`. If it doesn't load, see [Phone access](#phone-access-windows--wsl).

## CRG theme

Gives CRG's overlay our colours and fonts. Made for CRG v2027.2.

1. On the scoreboard PC, copy the `crg-theme/never-track-down` folder into `html/themes/custom/` in the CRG folder. No restart needed.
2. In OBS, use the **Live score** URL above. The theme only works with the `?theme=…` part.
3. In CRG's Overlay Admin, choose what to show (score, clock, jammers…). Its preview doesn't show the theme.

Team colours set in Overlay Admin replace the black box next to each name.

After changing `theme.css`, copy the folder again, then refresh the source in OBS.

## Before the event

- `public/games.json`: teams and schedule. `team_a` and `team_b` are positions in the `teams` list, starting at 0. Set scores to `-1` and statuses to `pending`.
- `public/messages.json`: context sentences. `|` makes a line break.
- Admin: pick a sentence in the settings tab (cog).

## During a game

1. Set the game to **Démarré**.
2. Check the CRG teams, and swap them if needed.
3. Turn on sync (circular arrows).
4. At the end, set it to **Terminé**. Fix the scores by hand if needed.

Hold the red button to clear scores.

## If something is wrong

| Problem | Check |
|---|---|
| CRG scores show "–" | wsproxy is running, and its config has the right IP |
| Scores or clock are frozen | CRG and the network on the scoreboard PC |
| Sync turned off by itself | CRG loaded another game |
| Blank page or error in OBS | Dev server is running, then refresh the source or dock |
| Live score has CRG's default look | The URL has the `?theme=…` part, and the theme folder is on the scoreboard PC |
| Phone can't open the admin | [Phone access](#phone-access-windows--wsl) |

## Phone access (Windows + WSL)

Windows blocks connections to WSL by default. Once per PC:

1. In `C:\Users\<you>\.wslconfig`, set the lines below. If you changed the file, run `wsl --shutdown`, then restart wsproxy and the dev server.

   ```ini
   [wsl2]
   networkingMode=mirrored
   ```

2. In PowerShell **as administrator**:

   ```powershell
   New-NetFirewallHyperVRule -Name "RD72-5173" -DisplayName "RD72 stream admin" -Direction Inbound -VMCreatorId "{40E0AC32-46A5-438A-A0B2-2B479E8F2E90}" -Protocol TCP -LocalPorts 5173 -Action Allow
   ```

3. On the phone, type the full address, with `http://`. Run `ipconfig` on the PC to find its IP.

The admin has no password: use a private network. To undo: `Remove-NetFirewallHyperVRule -Name "RD72-5173"`.

## Code

- `npm run lint:fix`: reorders `.vue` files (template, script, style).
- `npm run build`: checks types and builds.

## After the event

Video thumbnails: open `http://localhost:5173/#video` in a browser. Click for the next game.
