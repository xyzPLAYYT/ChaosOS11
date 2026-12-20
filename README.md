# ChaosOS 11

A complete, interactive Windows 11-inspired desktop operating system simulator running in your browser — complete with a working virtual file system, 15 functional apps, window management with Snap Layouts, and a 3-level Chaos Engine.

## Quickstart

```bash
pip install -r requirements.txt
python app.py
```

Then open [http://127.0.0.1:5000](http://127.0.0.1:5000) in your browser.

No API keys, external databases, or internet access are required. All icons, sounds, and wallpapers are generated locally in-browser.

## What's Inside

- **Desktop & Taskbar**: Multi-select lasso, drag-and-drop icons, rename/create/delete, right-click context menu, centered (or left-aligned) taskbar, Start menu with live search, Quick Settings, Notification & Calendar center, simulated Sleep/Restart/Shut down.
- **Window Manager**: Drag, resize from all edges/corners, minimize, maximize, restore, double-click titlebar, Windows 11 Snap Layouts (hover maximize button), focus/z-index stacking, keyboard shortcuts (`Alt+F4`, `Win/Meta` toggles Start).
- **15 Interactive Apps**: ChaosEdge Browser, File Explorer, Settings (11 sections with working Personalization), Terminal, Task Manager, Control Panel, Notepad, Calculator, Calendar, Clock, Recycle Bin, Paint, Media Player, Macrosoft Store, and Chaos Center.
- **Chaos Engine (3 Levels)**:
  - **Level 1 (Mild)**: Funny notifications, system mood changes, fake update reminders.
  - **Level 2 (Moderate)**: Window shaking, app freezes, random app launches, desktop icon scrambling, fake lag cursor, storage warnings.
  - **Level 3 (Maximum)**: Fake BSOD, fake Windows Update screen, desktop glitches, disappearing taskbar, window stampede, fake restart, notification storms, synthesized error sounds.
  - Everything is 100% simulated inside the browser and saved via `localStorage`.

## Project Structure

```
chaosos11/
├── app.py
├── requirements.txt
├── templates/
│   └── index.html
└── static/
    ├── css/
    │   ├── base.css
    │   ├── desktop.css
    │   ├── taskbar.css
    │   ├── windows.css
    │   ├── apps.css
    │   └── chaos.css
    └── js/
        ├── icons.js
        ├── sound.js
        ├── state.js
        ├── window-manager.js
        ├── taskbar.js
        ├── desktop.js
        ├── apps.js
        ├── chaos.js
        └── main.js
```
