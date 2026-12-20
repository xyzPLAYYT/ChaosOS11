"""ChaosOS 11 — Flask Backend Server.

Serves the Windows 11-inspired browser desktop OS simulator and provides
lightweight JSON endpoints for chaos events, parody news, and system quotes.
Runs locally at http://127.0.0.1:5000 with zero external API keys required.
"""

from __future__ import annotations

import random
from datetime import datetime, timezone
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

CHAOS_EVENTS = {
    1: [
        {
            "id": "notification_mood",
            "title": "System Mood Check",
            "message": "ChaosOS is currently feeling 'passive-aggressive' today. Please click gently.",
            "severity": "info",
        },
        {
            "id": "notification_update",
            "title": "Windows Update Reminder",
            "message": "We've scheduled a mandatory restart for the exact second you start winning.",
            "severity": "warning",
        },
        {
            "id": "notification_coffee",
            "title": "Hardware Alert",
            "message": "CPU fan detected sighing heavily. Consider closing 47 browser tabs.",
            "severity": "info",
        },
        {
            "id": "notification_clippy",
            "title": "Virtual Assistant",
            "message": "It looks like you're trying to be productive. Would you like me to distract you?",
            "severity": "info",
        },
        {
            "id": "notification_ram",
            "title": "Memory Advice",
            "message": "RAM is 94% full of vibes and one forgotten spreadsheet from 2019.",
            "severity": "warning",
        },
        {
            "id": "notification_security",
            "title": "Chaos Defender",
            "message": "Scanned 0 threats and 12 questionable memes. You're probably fine.",
            "severity": "success",
        },
    ],
    2: [
        {
            "id": "window_shake",
            "title": "Earthquake Mode",
            "message": "The active window just had a mild panic attack.",
            "severity": "warning",
        },
        {
            "id": "app_freeze",
            "title": "App Not Responding",
            "message": "This application is currently reconsidering its life choices.",
            "severity": "error",
        },
        {
            "id": "icon_rearrange",
            "title": "Desktop Feng Shui",
            "message": "We rearranged your desktop icons for better energy flow. You're welcome.",
            "severity": "info",
        },
        {
            "id": "fake_lag",
            "title": "Retro Cursor Mode",
            "message": "Simulating 2004 library PC responsiveness for nostalgia.",
            "severity": "warning",
        },
        {
            "id": "storage_warning",
            "title": "Critical Storage Warning",
            "message": "Drive C: has 0.4 MB remaining. Mostly occupied by temporary chaos.",
            "severity": "error",
        },
        {
            "id": "random_open",
            "title": "Helpful Launch",
            "message": "We opened an app you definitely didn't ask for. Just vibing.",
            "severity": "info",
        },
    ],
    3: [
        {
            "id": "bsod",
            "title": "Blue Screen of Death",
            "message": "Your PC ran into a hilarious problem and needs a dramatic pause.",
            "severity": "critical",
        },
        {
            "id": "fake_update",
            "title": "Working on Updates",
            "message": "Getting things ready... This will take approximately 3 business days.",
            "severity": "warning",
        },
        {
            "id": "desktop_glitch",
            "title": "Reality Buffer Glitch",
            "message": "Display driver briefly forgot what straight lines look like.",
            "severity": "critical",
        },
        {
            "id": "taskbar_vanish",
            "title": "Minimalist Mode",
            "message": "Taskbar went on a short coffee break. It'll be right back.",
            "severity": "warning",
        },
        {
            "id": "window_scatter",
            "title": "Window Stampede",
            "message": "Open windows decided to explore new desktop neighborhoods.",
            "severity": "warning",
        },
        {
            "id": "drama_alert",
            "title": "Dramatic Error",
            "message": "Task failed successfully. Everyone in the kernel is applauding.",
            "severity": "error",
        },
        {
            "id": "fake_restart",
            "title": "Simulated Restart",
            "message": "Restarting ChaosOS for absolutely no defensible reason.",
            "severity": "critical",
        },
        {
            "id": "notification_storm",
            "title": "Notification Storm",
            "message": "Incoming flood of mildly urgent announcements!",
            "severity": "error",
        },
    ],
}

PARODY_HEADLINES = [
    "Local Computer Claims It Is 'Just Resting Its Eyes' During Freeze",
    "Scientists Discover 83% of Desktop Shortcuts Are Named 'New Folder (7)'",
    "Task Manager Refuses to End Task, Asks User to Try Being Nicer",
    "Breaking: Refreshing Desktop 14 Times Increases Confidence by 0.02%",
    "Update Promises 'Performance Improvements' While Adding 3 Glowing Widgets",
]


@app.route("/")
def index():
    """Render the main ChaosOS 11 desktop shell."""
    return render_template("index.html")


@app.route("/api/health")
def health():
    """Health check endpoint."""
    return jsonify(
        {
            "status": "mostly_sane",
            "os": "ChaosOS 11",
            "build": "26100.4040",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
    )


@app.route("/api/chaos/event")
def random_chaos_event():
    """Return a random chaos event up to the requested intensity level (1-3)."""
    try:
        level = int(request.args.get("level", 1))
    except (TypeError, ValueError):
        level = 1
    level = max(1, min(3, level))

    pool = []
    for lvl in range(1, level + 1):
        pool.extend([{**item, "level": lvl} for item in CHAOS_EVENTS[lvl]])

    event = random.choice(pool)
    return jsonify(
        {
            **event,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
    )


@app.route("/api/chaos/catalog")
def chaos_catalog():
    """Return the full catalog of chaos events grouped by level."""
    return jsonify(CHAOS_EVENTS)


@app.route("/api/news")
def parody_news():
    """Return parody headlines for the built-in ChaosEdge browser."""
    return jsonify({"headlines": PARODY_HEADLINES})


if __name__ == "__main__":
    print("\n  ChaosOS 11 is booting at http://127.0.0.1:5000\n")
    app.run(host="127.0.0.1", port=5000, debug=True)
