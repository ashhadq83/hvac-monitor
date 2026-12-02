"""app.py - dashboard server and alert logic for the HVAC Health Monitor.
Backend of the HVAC Health Monitor (API on port 5000 + small web dashboard).
  On the Pi:         python3 app.py
  Without hardware:  HVAC_SIMULATE=1 python3 app.py
"""
import threading
import time

from flask import Flask, jsonify, abort

import advisor
import leds
import pressure
import sim
import temperature
import vibration

advisor.load_env()
app = Flask(__name__)

# ---- Thresholds (tune these during testing) ----
TEMP_WARN_LOW, TEMP_CRIT_LOW = 16.0, 8.0       # deg C
TEMP_WARN_HIGH, TEMP_CRIT_HIGH = 28.0, 40.0    # deg C
PRESS_WARN, PRESS_CRIT = 250.0, 750.0          # Pa change (absolute value)
VIB_WARN, VIB_CRIT = 3, 10                     # pulses in the last 3 seconds

RANK = {"NORMAL": 0, "WARNING": 1, "CRITICAL": 2}

state = {
    "temp_c": None, "pressure_pa": None, "vib_events": 0,
    "temp_status": "NORMAL", "pressure_status": "NORMAL", "vib_status": "NORMAL",
    "overall": "NORMAL", "alerts": [], "advice": advisor.advice,
}


def classify_temp(t):
    if t is None:
        return "WARNING", "Temperature sensor not responding"
    if t >= TEMP_CRIT_HIGH or t <= TEMP_CRIT_LOW:
        return "CRITICAL", "Temperature critical: %.1f C - check system efficiency" % t
    if t >= TEMP_WARN_HIGH or t <= TEMP_WARN_LOW:
        return "WARNING", "Temperature out of range: %.1f C" % t
    return "NORMAL", ""


def classify_pressure(p):
    if p is None:
        return "WARNING", "Pressure sensor not responding"
    if abs(p) >= PRESS_CRIT:
        return "CRITICAL", "Severe pressure change (%+.0f Pa) - filter may be clogged" % p
    if abs(p) >= PRESS_WARN:
        return "WARNING", "Airflow restriction (%+.0f Pa) - inspect filter" % p
    return "NORMAL", ""


def classify_vibration(n):
    if n >= VIB_CRIT:
        return "CRITICAL", "Excess vibration - schedule maintenance"
    if n >= VIB_WARN:
        return "WARNING", "Vibration detected - check mechanical wear"
    return "NORMAL", ""


def sensor_loop():
    try:
        pressure.calibrate_pressure_zero()
    except Exception:
        pass
    while True:
        t = temperature.read_temperature_c()
        try:
            p = pressure.read_pressure_pa()
        except Exception:
            p = None
        v = vibration.vibration_events()
        ts, tmsg = classify_temp(t)
        ps, pmsg = classify_pressure(p)
        vs, vmsg = classify_vibration(v)
        overall = max((ts, ps, vs), key=lambda s: RANK[s])
        problems = [{"sensor": n, "status": s, "message": m, "value": val}
                    for n, s, m, val in (("pressure", ps, pmsg, p), ("temperature", ts, tmsg, t),
                                         ("vibration", vs, vmsg, v)) if s != "NORMAL"]
        try:
            leds.set_status(overall)
        except Exception:
            pass
        advisor.update(problems)
        state.update(
            temp_c=t, pressure_pa=p, vib_events=v,
            temp_status=ts, pressure_status=ps, vib_status=vs, overall=overall,
            alerts=[x["message"] for x in problems], advice=advisor.advice,
        )
        time.sleep(1)


PAGE = """<!DOCTYPE html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>HVAC Health Monitor</title>
<style>
:root{
  --bg1:#F4F7FB; --bg2:#E6ECF5; --panel:#FFFFFF; --text:#12233D; --muted:#8A97AB;
  --accent:#1E90F0; --accent-dark:#1573D6; --accent-light:#4DB3FF; --tint:#E8F3FD;
  --ok:#12B76A; --ok-soft:#E3F6EC; --warn:#F5A623; --warn-soft:#FEF3DC;
  --crit:#E5484D; --crit-soft:#FCE6E7;
  --shadow:0 8px 20px rgba(91,123,166,.14); --glow:0 8px 16px rgba(30,144,240,.35);
}
*{box-sizing:border-box}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,Arial,sans-serif;
     background:linear-gradient(180deg,var(--bg1),var(--bg2));background-attachment:fixed;
     color:var(--text);margin:0;padding:28px 16px 48px;min-height:100vh}
.wrap{max-width:880px;margin:0 auto}
h1{margin:0;font-size:30px;font-weight:600}
.sub{color:var(--muted);font-size:14px;margin:4px 0 22px}

/* hero banner (blue when healthy, alert color otherwise) */
#banner{--c:var(--accent);display:flex;align-items:center;gap:14px;
        padding:16px 20px;border-radius:999px;color:#fff;font-size:16px;font-weight:500;
        background:linear-gradient(90deg,var(--accent-dark),var(--accent),var(--accent-light));
        box-shadow:var(--glow);margin-bottom:20px;text-align:left}
#banner::before{content:"";flex:0 0 40px;height:40px;border-radius:50%;
        background:radial-gradient(circle,var(--c) 0 7px,#fff 8px)}
#banner.WARNING{--c:var(--warn);background:var(--warn);box-shadow:0 8px 16px rgba(245,166,35,.35)}
#banner.CRITICAL{--c:var(--crit);background:var(--crit);box-shadow:0 8px 16px rgba(229,72,77,.35)}

/* status cards */
.cards{display:flex;flex-wrap:wrap;gap:16px}
.card{flex:1 1 200px;padding:20px 16px;border-radius:24px;background:var(--panel);
      box-shadow:var(--shadow);text-align:center}
.label{font-size:11px;color:var(--muted);letter-spacing:1px;font-weight:500}
.value{font-size:32px;font-weight:600;margin:14px 0}
.status{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;
        padding:4px 12px;border-radius:999px;color:var(--ok);background:var(--ok-soft)}
.status::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.card.WARNING .status{color:var(--warn);background:var(--warn-soft)}
.card.CRITICAL .status{color:var(--crit);background:var(--crit-soft)}

/* advice card */
#advice{display:none;margin-top:20px;padding:22px;text-align:left;border-radius:24px;
        background:var(--panel);box-shadow:var(--shadow)}
#advice h2{margin:0;font-size:20px;font-weight:600}
#advice .src{font-size:12px;color:var(--muted);margin:2px 0 12px}
#a-expl{line-height:1.5;margin-bottom:8px}
#advice ul{margin:8px 0 12px;padding:0 0 0 20px;line-height:1.5}
#advice li::marker{color:var(--accent)}
#a-urg{display:inline-block;background:var(--tint);color:var(--accent-dark);font-size:13px;
       font-weight:600;padding:8px 16px;border-radius:999px}
#a-urg:empty{display:none}
#contact{background:var(--tint);border-radius:20px;padding:16px;margin-top:20px}
#contact .label{margin-bottom:6px}
#contact .name{font-size:18px;font-weight:600}
#contact .phone{display:inline-block;font-size:20px;font-weight:600;color:#fff;
        background:var(--accent);border-radius:999px;padding:10px 22px;margin:10px 0;
        box-shadow:var(--glow)}
#contact .phone:empty{display:none}
#t-note{color:var(--muted);font-size:13px}
</style></head><body>
<div class="wrap">
<h1>HVAC Health Monitor</h1>
<div class="sub">Real-time smart system diagnostics</div>
<div id="banner">Connecting...</div>
<div class="cards">
  <div class="card" id="c-pressure"><div class="label">AIRFLOW (PRESSURE)</div>
    <div class="value" id="v-pressure">--</div>
    <div class="status" id="s-pressure">--</div></div>
  <div class="card" id="c-temp"><div class="label">TEMPERATURE</div>
    <div class="value" id="v-temp">--</div>
    <div class="status" id="s-temp">--</div></div>
  <div class="card" id="c-vib"><div class="label">VIBRATION</div>
    <div class="value" id="v-vib">--</div>
    <div class="status" id="s-vib">--</div></div>
</div>
<div id="advice">
  <h2 id="a-head"></h2>
  <div class="src" id="a-src"></div>
  <div id="a-expl"></div>
  <ul id="a-actions"></ul>
  <div id="a-urg"></div>
  <div id="contact">
    <div class="label">WHO TO CONTACT</div>
    <div class="name" id="t-name"></div>
    <div class="phone" id="t-phone"></div>
    <div id="t-note"></div>
  </div>
</div>
</div>
<script>
function setCard(name, text, status) {
  document.getElementById('c-' + name).className = 'card ' + status;
  document.getElementById('v-' + name).textContent = text;
  document.getElementById('s-' + name).textContent = status;
}
function showAdvice(d) {
  const box = document.getElementById('advice');
  if (d.overall === 'NORMAL' || !d.advice || !d.advice.headline) { box.style.display = 'none'; return; }
  const a = d.advice;
  box.style.display = 'block';
  document.getElementById('a-head').textContent = a.headline;
  document.getElementById('a-src').textContent = 'Advice source: ' + a.source;
  document.getElementById('a-expl').textContent = a.explanation;
  const ul = document.getElementById('a-actions');
  ul.innerHTML = '';
  (a.actions || []).forEach(x => { const li = document.createElement('li'); li.textContent = x; ul.appendChild(li); });
  document.getElementById('a-urg').textContent = a.urgency ? 'Urgency: ' + a.urgency : '';
  const t = a.technician;
  document.getElementById('contact').style.display = t ? 'block' : 'none';
  if (t) {
    document.getElementById('t-name').textContent = t.name;
    document.getElementById('t-phone').textContent = t.phone;
    document.getElementById('t-note').textContent = t.note || '';
  }
}
async function tick() {
  try {
    const d = await (await fetch('/api/status')).json();
    setCard('pressure', d.pressure_pa === null ? '--' : d.pressure_pa.toFixed(0) + ' Pa',
            d.pressure_status);
    setCard('temp', d.temp_c === null ? '--' : d.temp_c.toFixed(1) + ' °C', d.temp_status);
    setCard('vib', d.vib_events + ' pulses', d.vib_status);
    const b = document.getElementById('banner');
    b.className = d.overall;
    b.textContent = d.alerts.length ? d.alerts.join('  |  ') : 'System healthy. No alerts.';
    showAdvice(d);
  } catch (e) {
    document.getElementById('banner').textContent = 'Connection lost...';
  }
}
setInterval(tick, 1000);
tick();
</script></body></html>"""


@app.route("/")
def index():
    return PAGE


@app.route("/api/status")
def api_status():
    return jsonify(state)


@app.route("/api/technicians")
def api_technicians():
    return jsonify(advisor.load_technicians())


@app.route("/sim/<name>/<value>")
def sim_control(name, value):
    """Simulation mode only: /sim/temp/45   /sim/pressure/900   /sim/vib/12   /sim/temp/off"""
    if not sim.SIMULATE or name not in sim.SIM:
        abort(404)
    sim.SIM[name] = None if value == "off" else float(value)
    return "ok"


if __name__ == "__main__":
    threading.Thread(target=sensor_loop, daemon=True).start()
    app.run(host="0.0.0.0", port=5000)