# ha-smart-appliance-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-smart-appliance-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-smart-appliance-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-smart-appliance-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-smart-appliance-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-smart-appliance-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-smart-appliance-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-smart-appliance-card)](https://github.com/juju35/ha-smart-appliance-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-smart-appliance-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/images/icon.svg" alt="Smart Appliance Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-smart-appliance-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/bosch.svg" alt="Bosch" height="20">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/siemens.svg" alt="Siemens" height="15">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/neff.svg" alt="Neff" height="22">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/gaggenau.svg" alt="Gaggenau" height="14">
  <br><br>
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/miele.svg" alt="Miele" height="20">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/samsung.svg" alt="Samsung" height="15">&nbsp;&nbsp;
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/images/localthings-dark.png"><img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/images/localthings.png" alt="LocalThings" height="20"></picture>&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/lg.svg" alt="LG" height="26">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/whirlpool.svg" alt="Whirlpool" height="20">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/kitchenaid.svg" alt="KitchenAid" height="13">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/hoover.svg" alt="Hoover" height="22">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/candy.svg" alt="Candy" height="18">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/haier.svg" alt="Haier" height="18">
  <br><br>
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/electrolux.svg" alt="Electrolux" height="16">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/aeg.svg" alt="AEG" height="20">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/zanussi.svg" alt="Zanussi" height="16">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/frigidaire.svg" alt="Frigidaire" height="14">
</p>

Animated Lovelace cards for home appliances in Home Assistant: washing machines, tumble dryers, washer-dryers, dishwashers, ovens, microwaves, hobs, coffee machines, cooker hoods, fridges, freezers, wine cabinets and the LG Styler. They work with [Home Connect](https://www.home-assistant.io/integrations/home_connect/), [Miele](https://www.home-assistant.io/integrations/miele/), [Miele@LAN](https://github.com/tiehfood/ha-miele-at-lan), [Liebherr](https://www.home-assistant.io/integrations/liebherr/), [SmartThings](https://www.home-assistant.io/integrations/smartthings/), [LocalThings](https://github.com/mbillow/localthings), [LG ThinQ](https://www.home-assistant.io/integrations/lg_thinq/), [Whirlpool](https://www.home-assistant.io/integrations/whirlpool/), [Electrolux](https://www.home-assistant.io/integrations/electrolux/), [hOn](https://github.com/gvigroux/hon), [Matter](https://www.home-assistant.io/integrations/matter/) and [WashData](https://github.com/3dg1luk43/ha_washdata) (any washer, dryer or dishwasher watched through a smart plug).

Pick the appliance: the card works out its type and its brand, and finds all its entities by itself.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-smart-appliance-card&category=plugin)

| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/bosch.svg" alt="" height="14"> Dishwasher | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/siemens.svg" alt="" height="11"> Washing machine | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/miele.svg" alt="" height="14"> Tumble dryer |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher.png" alt="Dishwasher card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer.png" alt="Washing machine card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dryer.png" alt="Tumble dryer card" width="400"> |

> Formerly **ha-home-connect-card**. The `home-connect-dishwasher-card`, `home-connect-washer-card` and their mini card types still work in existing dashboards.

## Features

- One card, `smart-appliance-card`, and its compact version `smart-appliance-mini-card` (a detail button unfolds the full card)
- 13 appliance types, each with its own illustration animated by what it is doing: drum turning, laundry tumbling, water spraying, oven glowing, coffee pouring, hood drawing air, frost on a fridge in super mode…
- Type detected from the appliance (its programs, its model or its entities), or set with `kind`
- The appliance's brand next to its title: its logo (Bosch, Siemens, Neff, Gaggenau, Miele, Samsung, LG, Whirlpool, KitchenAid), or a badge with its initial on the header icon for the others (Constructa, Maytag…); main buttons in the brand's colour
- Status with colour, progress bar, finish time and time left, the program step when the integration reports it (spinning, drying…)
- Program picker and **Start** (when remote start is enabled), **Pause / Resume**, **Stop** with a confirmation tap, whatever the integration offers
- Program options before starting, and the settings of appliances without programs (super modes, fan stage…)
- A **Settings** window (LocalThings washers and dryers) for the appliance's settings that aren't program options — detergent and softener quantities, auto dosing, sounds, lights… — opened from the *Options* title, so the card itself stays uncluttered
- A delayed start before starting (Home Connect Local; Home Connect dishwashers, ovens, washers and dryers): *Starts at* [−] **Now** [+], moved by half hours, the end in the tooltip on a washer or dryer; **Start** then waits for it. With Home Connect, remote start must be allowed on the appliance, the delay is rounded to the appliance's step and capped at its longest delay, and washers and dryers offer it only while ready with the program's length (after a program, a cancelled delay or a Stop: once switched off and on, or a program chosen). While a washer or dryer waits, the card shows when it ends
- Temperatures of fridges, freezers and wine cabinets (each compartment's temperature with its setpoint, *6 °C → 4 °C*), and of ovens while cooking
- − / + buttons to change a fridge or freezer setpoint from the card (a number, or a select of temperatures), one chip per open door on a fridge-freezer with several doors, and a *Too warm* alert when a compartment goes above a threshold (`temperature_alert`, `freezer_temperature_alert`)
- Door state, salt and rinse aid alerts, washer i-Dos fill level alerts, detergent and softener low alerts and the appliance's alarm codes (LocalThings), coffee machine bean container, water tank, drip tray, descaling and cleaning alerts, and alerts of your own (`alerts`)
- Entities of your own: chips for other sensors (`sensors`), a *Commands* section with drop-downs, switches, buttons and scripts (`commands`), and the power or energy of a smart plug in place of the appliance's (`entities.watts`, `entities.energy`)
- A reminder chip when a program has finished and the door hasn't been opened since ("Finished 25 minutes ago, door still closed")
- Energy per cycle: with an energy meter on the appliance (or a smart plug's, set as `entities.energy`), *This cycle: 0.6 kWh* while a program runs, then *Last cycle: 0.9 kWh*, with its cost when a price is set; and the water per cycle next to it, with a water meter on the appliance (*Last cycle: 52 L*)
- Coffee machine consumption: the cups, beans and water of the day, the bean hopper, water tank and grounds container as gauges, the descaling countdown in cups and in days at your own pace with the last descaling, the cups of the last seven days, and **Start descaling** / **Grounds emptied** buttons — each part only when the machine gives its entity (see [Coffee machine consumption](#coffee-machine-consumption))
- A click on a chip (door, temperature, alert…) opens the more-info dialog of its entity
- Visual editor in the dashboard UI (no YAML needed)
- English, French, German, Spanish, Serbian (Cyrillic and Latin), Italian, Dutch, European Portuguese, Polish, Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek, follows the Home Assistant language
- Light and dark theme compatible
- Single file, no dependencies, ready for the Marketplace

## Supported integrations

| Integration | Appliances | What the cards show |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/images/home_connect.png" alt="" width="16"> [Home Connect](https://www.home-assistant.io/integrations/home_connect/) (built in) — Bosch, Siemens, Neff, Gaggenau, Constructa | Dishwashers, washing machines, tumble dryers, washer-dryers, ovens, microwaves, hobs, coffee machines, cooker hoods, fridges, freezers, wine cabinets | Status, progress, finish time, program picker with its options, **Start** (remote start enabled), **Pause / Resume**, **Stop**, delayed start (*Starts at*, the end while it waits on a washer or dryer), door, salt and rinse aid alerts, i-Dos fill level alerts, coffee machine alerts (descaling and cleaning included) and consumption (cups from the coffee counter), oven temperature, fridge setpoints and super modes, hood fan stage and light |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/images/home_connect.png" alt="" width="16"> [Home Connect Local](https://github.com/chris-mc1/homeconnect_local_hass) (custom, local network, no cloud) — Bosch, Siemens, Neff, Gaggenau, Constructa | Same appliances as Home Connect, type read from the device model | Status with the program's phase, progress, time left, program picker with its options, **Start**, **Pause / Resume**, **Stop**, delayed start (start in / finish in), power, door (binary sensor), salt and rinse aid levels, coffee machine tanks, fridge super modes, lights |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/miele.svg" alt="" width="16"> [Miele](https://www.home-assistant.io/integrations/miele/) (built in) | Washing machines, tumble dryers, washer-dryers, dishwashers, ovens (steam and combi included), microwaves, hobs, coffee machines, cooker hoods, fridges, freezers, wine cabinets | Status and program phase, program, progress and finish time from the elapsed and remaining times, **Start**, **Pause**, **Stop**, power, door, zone temperatures, super cooling and super freezing |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/miele.svg" alt="" width="16"> [Miele@LAN](https://github.com/tiehfood/ha-miele-at-lan) (custom, local network, no cloud) | Same appliances as Miele, type read from the device model | Same card as with Miele: status and program phase, program, progress and finish time from the elapsed and remaining minutes, **Start** and **Stop** (remote), **Pause / Resume** on dishwashers, power where the appliance has it, door, hob zone powers, zone temperatures; the *Wake* button is left out |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/images/smartthings.png" alt="" width="16"> [SmartThings](https://www.home-assistant.io/integrations/smartthings/) (built in) — Samsung | Washing machines, tumble dryers, washer-dryers, dishwashers, ovens, cooker hoods, fridges, freezers | Machine and job state, progress, finish time, **Start / Pause / Resume / Stop** through the operating state, dishwasher course picker, door, temperatures, rapid cooling and freezing |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/images/localthings.png" alt="" width="16"> [LocalThings](https://github.com/mbillow/localthings) (custom, local network, no cloud) — Samsung | Washing machines, tumble dryers, dishwashers, ovens and ranges, fridges, type read from the device name or the entities | Machine state and step (oven cavity state, laundry progress), progress, finish time, cycle or oven mode picker, **Start / Pause / Resume / Stop** buttons, remote control, power, door, oven temperatures; fridge and freezer temperatures with their setpoints (− / + on a setpoint given as a number or as a list of values), one chip per open door, rapid fridge and rapid freezing as super modes; washers and dryers: temperature, spin speed, rinse cycles, soil and dry level as program options, dosing and other settings in a **Settings** window, water per cycle, detergent / softener low and alarm code chips |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/lg.svg" alt="" width="16"> [LG ThinQ](https://www.home-assistant.io/integrations/lg_thinq/) (built in) — LG | Washing machines, tumble dryers, WashTower and WashCombo, dishwashers, ovens, microwaves, hobs, cooker hoods, fridges, wine cabinets, Styler | Current state and step, progress and finish time, **Start** and **Stop** through the operation mode, power, remote start, door, temperatures, express modes |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/whirlpool.svg" alt="" width="16"> [Whirlpool](https://www.home-assistant.io/integrations/whirlpool/) (built in) — Whirlpool, Maytag, KitchenAid, Consul | Washing machines, tumble dryers, ovens, fridges | Washer and dryer state, finish time and door; oven state, temperature and **Stop** (set `brand` for a Maytag, KitchenAid or Consul: the integration doesn't say) |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/images/electrolux.png" alt="" width="16"> [Electrolux](https://www.home-assistant.io/integrations/electrolux/) (built in) — Electrolux, AEG, Zanussi, Frigidaire | Dishwashers, washing machines, tumble dryers, washer-dryers, type read from their programs and cycle phases | Appliance state and cycle phase, program picker with temperature and spin speed, finish time from *End at* or *Time left* (both disabled by default: enable one; any unit), *Starts at* of a delayed start (*Start at*, disabled by default), **Start** on a ready appliance, **Pause / Resume** (a delayed start too), **Stop** once paused, every command only while remote control is *enabled*, door, connection; no progress bar (the integration gives no duration to work it out from) |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/images/liebherr.png" alt="" width="16"> [Liebherr](https://www.home-assistant.io/integrations/liebherr/) (built in) — Liebherr | Fridges, freezers, fridge-freezers | Temperature and setpoint of each zone, − / + on the setpoint, *Too warm* alert, SuperCool / SuperFrost (super mode animation), party and night mode, BioFresh-Plus, HydroBreeze and ice maker as settings (set `kind: freezer` for a freezer without SuperFrost) |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/images/hon.png" alt="" width="16"> [hOn](https://github.com/gvigroux/hon) (custom, cloud) — Haier, Candy, Hoover | Washing machines, washer-dryers, tumble dryers, dishwashers, fridges, wine cabinets, type read from the entities | Machine mode and program phase, program, finish time, progress against the program duration, door, remote control, salt and rinse aid alerts, temperatures. No **Start / Stop** buttons: hOn has none (it starts programs with its `hon.start_program` action) |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/images/matter.png" alt="" width="16"> [Matter](https://www.home-assistant.io/integrations/matter/) (built in) | Dishwashers, washing machines, tumble dryers (Matter 1.2+) | Operational state and phase, finish time, **Start / Pause / Resume / Stop**, power, program options (set `kind` when the appliance type can't be told from its entities) |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/images/washdata.png" alt="" width="16"> [WashData](https://github.com/3dg1luk43/ha_washdata) (custom, smart plug) — any brand | Washing machines, tumble dryers, washer-dryers and dishwashers watched through their smart plug's power, type read from the state sensor's icon (set `kind: washer_dryer` for a washer-dryer whose name doesn't say so: `kind` has the last word here) | Cycle state (*Clean* shown as finished, with the *load still inside* reminder), phase, the program WashData recognised, progress, finish time from the time left, **Pause / Resume** (flags the cycle in WashData) and **Stop** (its *Force end cycle*), the last cycle's energy. No **Start**: a plug-monitored appliance can't be started remotely; set `brand` for the appliance's badge |

Coffee machine consumption also works with the custom integrations of De'Longhi, Melitta and Jura machines (and any other) whose entities are named after what they count — `…_total_coffees`, `…_beans_level`, `…_water_tank_level`, `…_grounds_level`, `…_cups_until_descaling`, `…_last_descaling` — or with the `entities` override below.

Air conditioners, purifiers and robot vacuums are left out: they have their own cards.

### Appliance types

Each type is detected by itself; `kind` is the value to set when it can't be (a Matter appliance whose entities don't give it away, for instance).

| Appliance | `kind` | Home Connect | Miele, Miele@LAN | SmartThings | LG ThinQ | Whirlpool | Electrolux | hOn | Matter | WashData |
|---|---|---|---|---|---|---|---|---|---|---|
| Dishwasher | `dishwasher` | ✅ | ✅ | ✅ | ✅ | — | ✅ | ✅ | ✅ | ✅ |
| Washing machine | `washer` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Tumble dryer | `dryer` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Washer-dryer | `washer_dryer` | ✅ | ✅ | ✅ | ✅ | — | ✅ | ✅ | — | ✅ |
| Oven | `oven` | ✅ | ✅ | ✅ | ✅ | ✅ | — | — | — | — |
| Microwave | `microwave` | ✅ | ✅ | — | ✅ | — | — | — | — | — |
| Hob | `hob` | ✅ | ✅ | — | ✅ | — | — | — | — | — |
| Coffee machine | `coffee_maker` | ✅ | ✅ | — | — | — | — | — | — | — |
| Cooker hood | `hood` | ✅ | ✅ | ✅ | ✅ | — | — | — | — | — |
| Fridge | `fridge` | ✅ | ✅ | ✅ | ✅ | ✅ | — | ✅ | — | — |
| Freezer | `freezer` | ✅ | ✅ | ✅ | — | — | — | — | — | — |
| Wine cabinet | `wine_cooler` | ✅ | ✅ | — | ✅ | — | — | ✅ | — | — |
| LG Styler | `styler` | — | — | — | ✅ | — | — | — | — | — |

## Prerequisites

- Home Assistant 2024.8 or later with one of the [supported integrations](#supported-integrations) set up
- To start a program from Home Assistant, **Remote start** (or the integration's equivalent) must be enabled on the appliance itself (the card shows a hint when it isn't)

## Installation

<!-- ha-marketplace:exclude-start -->
### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-smart-appliance-card&category=plugin)

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-smart-appliance-card` — Type: **Dashboard**
3. Open **Smart Appliance Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you.

### Manual

1. Download `smart-appliance-card.js` and the `smart-appliance-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-smart-appliance-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/smart-appliance-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

### Upgrading from ha-home-connect-card (1.x)

The repository was renamed from `ha-home-connect-card` to `ha-smart-appliance-card` (GitHub redirects the former address, the Marketplace keeps updating it) and the file from `home-connect-card.js` to `smart-appliance-card.js`. The Marketplace may keep installing into the former folder until the repository is added again under its new name, so after the update check that **Settings → Dashboards → ⋮ → Resources** has exactly one resource for the card, pointing to the file that is really installed:

- `/local/community/ha-home-connect-card/smart-appliance-card.js` for an existing install updated in place,
- `/local/community/ha-smart-appliance-card/smart-appliance-card.js` for a new install (or after uninstalling the card and adding `https://github.com/juju35/ha-smart-appliance-card` again from a link in the Marketplace),

and remove the former `home-connect-card.js` resource. A resource pointing to a file that isn't there shows `Custom element doesn't exist: smart-appliance-card`. For a manual install, replace the file and the resource URL as above; the releases still carry a small `home-connect-card.js` for the transition, which only loads `smart-appliance-card.js` from the same folder: install both. Dashboards using `custom:home-connect-*-card` keep working: the former types stay registered (see [Legacy card types](#legacy-card-types)).

## Configuration

### Visual editor

Add the card from the dashboard (**Add card** → **Smart Appliance Card**). The first supported appliance is picked automatically; change it with the **Appliance** field, then set the name, icon and the sections to show. **Appliance type** and **Brand** are only needed when the integration doesn't give them away. The **Entities (advanced)** panel lets you force any entity if auto-detection picks the wrong one. Options left at their default are not written to the YAML.

### Minimal

```yaml
type: custom:smart-appliance-card
device_id: bad11e7fd00845a2fb485b38c97cf675
```

```yaml
type: custom:smart-appliance-card
entity: sensor.washing_machine_operation_state
```

### Mini cards

```yaml
type: custom:smart-appliance-mini-card
device_id: bad11e7fd00845a2fb485b38c97cf675
```

The mini card shows the appliance, its state, the program, the progress and finish time, the alerts, and round Start / Pause / Resume and power buttons. The detail button (top right) unfolds the full card with every option; a click anywhere else on the page folds it back. It takes the same options as the full card, which apply once unfolded, plus `zoom`; they are all in its visual editor too, `energy_price` and `energy_price_entity` included (the compact view's energy chip shows the cost as well). At its default size in a Sections view (6 columns), the round buttons sit under the text and the status pill shows only its coloured dot, the state being written above the program.

Use either `device_id` (what the visual editor writes) or `entity` (any entity of the appliance, YAML only). With neither, the card uses the first supported appliance it finds (of the `kind` given, if any).

### Smart Appliance Overview

`custom:smart-appliance-overview-card` — The appliances of `entities` (any entity of each one), else of `area`, else of the whole home, one animated tile each.

- **On a tile**: an appliance at work takes the whole row, with its program, the time left and its progress; the others are small, with what they do, their temperatures or what they need (salt, a full tray, a door left open), in amber. Pause, resume, start (on a second tap) and power on where the appliance takes them; a tap on the rest unfolds the **full card** under its row, folded back by its cross, Escape, a second tap or a click elsewhere; a long press opens the device's dialog
- **Illustrated header**, like the other cards': the appliance that asks for something, else the one that runs, in its kitchen or its laundry room, how many run or are done; `illustration: false` for the plain header
- **Three counters** under it, each shown only when it counts something: the appliances with a **fault** (an error, an alarm code, a fridge too warm), those that ask for a **care** (salt, rinse aid, a full tray, descaling, your own `alerts`), and those **offline**
- **An appliance offline** keeps its *Last known alert* with its date, on its tile, its full card and its mini card: what it asked for when it was last heard. It counts neither as a fault nor as settled; once it is back, only what it sends tells. Read from Home Assistant's history, over ten days
- **Finished** appliances come first, with the time since then while nobody has opened the door
- **A single device** gets a header of its own, with its buttons, rather than a list of one
- **Its visual editor** lists the devices: drag them in the order you want (or move them with ↑ and ↓), tap a picture to choose another one, hide one with its eye

| Overview | Unfolded |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/overview-tiles.png" alt="The overview" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/overview-open.png" alt="A device unfolded" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/overview-tiles-dark.png" alt="The overview, dark theme" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/overview-open-dark.png" alt="A device unfolded, dark theme" width="400"> |

| `illustration: false` | A single device |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/overview-plain.png" alt="The overview without its picture" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/overview-single.png" alt="A single device" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/overview-plain-dark.png" alt="The overview without its picture, dark theme" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/overview-single-dark.png" alt="A single device, dark theme" width="400"> |

### Full options

```yaml
type: custom:smart-appliance-card
device_id: 5c3a4c7f80e0aa935477ebca6e7b915b
name: Washing machine
kind: washer
brand: maytag
show_program: true
show_options: true
show_controls: true
show_alerts: true
alerts:
  - entity: binary_sensor.washer_dispenser_cleaning_due
    name: Clean the detergent dispenser
show_power: true
show_energy: true
show_water: true
show_settings: true
language: en
entities:
  operation_state: sensor.washing_machine_operation_state
  selected_program: select.washing_machine_selected_program
  active_program: select.washing_machine_active_program
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `device_id` | both | Auto | Appliance device (or `entity`; the first supported appliance is used if both are missing) |
| `entity` | both | — | Any entity of the appliance, used to find the device (YAML only: the visual editor sets `device_id`) |
| `name` | both | Device name | Card title |
| `show_title` | both | `true` | Show the title in the header (e.g. `false` under a section heading of your own) |
| `show_subtitle` | both | `true` | Show the subtitle under the title |
| `kind` | both | Auto | Appliance type when it can't be detected: `dishwasher`, `washer`, `dryer`, `washer_dryer`, `oven`, `microwave`, `hob`, `coffee_maker`, `hood`, `fridge`, `freezer`, `wine_cooler`, `styler` |
| `picture` | string | – | The drawing of another type of appliance (the values of `kind`), whatever the appliance is |
| `brand` | both | Auto | Brand for the badge and button colour when the integration doesn't give it: `bosch`, `siemens`, `neff`, `gaggenau`, `constructa`, `miele`, `samsung`, `lg`, `whirlpool`, `maytag`, `kitchenaid`, `consul`, `liebherr` |
| `icon` | both | Appliance icon | The header's round icon; with `illustration: false`, it also replaces the appliance illustration |
| `illustration` | both | `true` | Illustrated header (both cards): the appliance in its room (laundry room or kitchen) on a tiled floor, its icon tinted by the state and the brand's logo on it. `false` keeps the classic header |
| `animations` | both | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | Illustrated header, both cards: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `room_type` | both | — | The room behind the appliance of the illustrated header. Not set: a laundry room for washers, dryers and the Styler, a kitchen for the others. `none`: a plain wall; or a room, with its walls, its floor and its furniture: `living`, `kitchen`, `dining`, `bedroom`, `kids`, `nursery`, `teen`, `guest`, `bathroom`, `toilets`, `hallway`, `entry`, `office`, `laundry`, `garage`, `workshop`, `cellar`, `attic`, `cinema`, `gym`, `games`, `loggia`, `veranda`, `terrace`, `garden`, `pool` |
| `show_program` | both | `true` | Show the program picker |
| `show_options` | both | `true` | Show program options (only before a program starts) |
| `show_controls` | both | `true` | Show Start / Pause / Resume / Stop buttons |
| `show_alerts` | both | `true` | Show salt, rinse aid, i-Dos and coffee machine alerts (descaling and cleaning included), the `alerts` below, and the reminder when a finished program's door hasn't been opened |
| `alerts` | both | — | YAML only. Alert chips from entities of your own (a template sensor, a helper, a leak sensor…), see [Alerts of your own](#alerts-of-your-own) |
| `sensors` | both | — | YAML only. Chips showing the state of entities of your own (a smart plug, a room sensor, a template sensor…), see [Sensors and commands of your own](#sensors-and-commands-of-your-own) |
| `commands` | full | — | YAML only. A *Commands* section with entities of your own: drop-downs (`select`, `input_select`), on / off pills (`switch`, `input_boolean`, `light`, `fan`, `automation`) and buttons (`button`, `input_button`, `script`, `scene`), see [Sensors and commands of your own](#sensors-and-commands-of-your-own) |
| `temperature_alert` | both | `8` (°C) / `46` (°F) | Fridges, freezers, wine cabinets: a fridge compartment above this temperature (in the appliance's unit) gets a *Too warm* alert; `false` turns it off. A wine cabinet alerts only when it is set |
| `freezer_temperature_alert` | both | `-12` (°C) / `10` (°F) | The same for freezer compartments (a freezer, or a compartment named so or set below zero) |
| `show_power` | both | `true` | Show the power button (turn off for appliances that can't be switched on / off remotely) |
| `show_energy` | both | `true` | Energy chip of the running or last cycle (24 h), when the appliance has an energy meter |
| `energy_price` | both | — | Price per kWh: the cycle's cost next to its energy (*This cycle: 0.58 kWh · ≈ €0.12*), in Home Assistant's currency |
| `energy_price_entity` | both | — | A sensor giving the price per kWh (current tariff, Tempo…), used instead of `energy_price` |
| `show_water` | both | `true` | Water chip of the running or last cycle (24 h), when the appliance has a water meter (*Last cycle: 52 L*) |
| `show_settings` | both | `true` | LocalThings washers and dryers: the **Settings** button on the *Options* title, opening a window with the appliance's settings (dosing, sounds, lights…) before a program starts |
| `bean_dose` | full | `7` (g) | Coffee machines: the beans of a cup, for the day's beans when the machine has no bean counter (*≈ 24 g*, marked *estimated*) and the cups left in the hopper |
| `water_dose` | full | `0.15` (L) | Coffee machines: the water of a cup, for the day's water when the machine has no water counter |
| `hopper_capacity` | full | `250` (g) | Coffee machines: the bean hopper's capacity in grams, for the cups left under its gauge (*≈ 12 cups*) |
| `tank_capacity` | full | `1.8` (L) | Coffee machines: the water tank's capacity in litres, for the water left under its gauge (*1.1 L*) |
| `descale_every` | full | `200` | Coffee machines: the cups between two descalings (*every 200 cups*), for the bar of the descaling countdown and the *Descale soon* pill |
| `zoom` | mini | `true` | Detail button at the top right that unfolds the full card (a click elsewhere folds it back) |
| `language` | both | Auto | Force language: `fr`, `en`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from HA settings) |
| `entities` | both | Auto | Override detected entities (see below) |

### Alerts of your own

`alerts` adds alert chips, in the same style as the built-in ones, for reminders that don't come from the appliance (cleaning the detergent dispenser, descaling kept in a helper, a leak sensor under the appliance…). Each chip shows while its entity is on (`on`, `present`, `confirmed`, `problem`, `low`, `open`, `detected`, `wet`, `empty`…), or in one of the states listed under `state`. A click on it opens the entity.

```yaml
alerts:
  - entity: binary_sensor.washer_dispenser_cleaning_due
    name: Clean the detergent dispenser
  - entity: input_select.coffee_brewing_unit
    name: Clean the brewing unit
    icon: mdi:coffee-maker-outline
    state: [due, overdue]
  - binary_sensor.leak_under_dishwasher   # a bare entity: its name, the default icon and states
```

| Key | Default | Description |
|---|---|---|
| `entity` | — | Entity whose state calls for the alert |
| `name` | Entity name | Text of the chip |
| `icon` | `mdi:alert-circle-outline` | Icon of the chip |
| `state` | on-like states | A state or a list of states that show the chip |

### Sensors and commands of your own

`sensors` and `commands` bring entities that are not the appliance's own into the card — a smart plug the appliance is plugged into, a helper an automation reads, a script that sends a program to the appliance. Each item is an entity id, or `entity` with an optional `name` and `icon`.

```yaml
entities:
  watts: sensor.fridge_plug_power        # the power chip from a smart plug (see Entity overrides)
  energy: sensor.fridge_plug_energy      # the energy per cycle from the same plug
sensors:
  - sensor.kitchen_humidity
  - entity: sensor.fridge_plug_voltage
    name: Plug
    icon: mdi:power-plug
commands:
  - input_select.fridge_program          # a drop-down: picking an option selects it
  - input_boolean.fridge_night_eco       # a pill: turns it on or off
  - entity: script.fridge_send_program   # a button: runs it (button and input_button are pressed)
    name: Send program
```

They can also be entities of the appliance the card leaves out — a fridge's water filter status, its filter reset button or its pitcher autofill switch:

```yaml
sensors:
  - sensor.kitchen_fridge_filter_status
commands:
  - switch.kitchen_fridge_autofill_pitcher
  - button.kitchen_fridge_reset_water_filter
```

A sensor chip shows the entity's state with its unit (its `name` first when one is given) and opens the entity on a click; it shows on the mini card too. The *Commands* section sits under the program options, on the full card, whatever the appliance is doing.

### Entity overrides

Keys accepted under `entities`:

| Key | Domain | Used for |
|---|---|---|
| `operation_state` | `sensor` | Status (ready, running, finished…) |
| `door` | `sensor` or `binary_sensor` | Door chip |
| `progress` | `sensor` | Progress bar |
| `finish_time` | `sensor` | Finish time and time left |
| `selected_program` | `select` | Program picker |
| `active_program` | `select` | Running program, and Start |
| `phase` | `sensor` | Step of the running program (*Main wash*, *Drying*…), shown as the status while it runs and played by the illustration |
| `power` | `switch` | Power button |
| `stop` | `button` | Stop |
| `pause` / `resume` | `button` | Pause / Resume |
| `remote_start` | `binary_sensor` | Enables the Start button |
| `remote_control` | `binary_sensor` | Detects a program being set on the appliance itself |
| `connectivity` | `binary_sensor` | Online / offline state |
| `salt` / `rinse_aid` | `sensor` | Salt and rinse aid alerts (dishwashers) |
| `energy` | `sensor` | Energy meter (kWh / Wh) for the energy per cycle; a smart plug's works too |
| `water` | `sensor` | Water meter (L, m³…) for the water per cycle |
| `watts` | `sensor` | What the appliance draws now (W / kW), shown as a chip while above 0; a smart plug's works too |
| `cups` | `sensor` | Coffee machines: cup counter (a total that only goes up), for the cups of the day and of the week |
| `beans_used` / `water_used` | `sensor` | Coffee machines: bean (g / kg) and water (L) counters, for the day's beans and water |
| `beans_level` / `water_level` / `grounds_level` | `sensor` | Coffee machines: fill level (%) of the bean hopper, water tank and grounds container |
| `descale_left` / `descale_last` | `sensor` | Coffee machines: cups until descaling, and the date of the last descaling |
| `descale_button` / `grounds_button` | `button` | Coffee machines: **Start descaling** and **Grounds emptied** |

Every other `switch` and `select` of the device is shown as a program option (or as a setting, on appliances without programs). With LocalThings, the settings that aren't program options (`config` entities such as detergent quantity or sound mode) go to the **Settings** window of washers and dryers instead, and stay out of the card on other appliances.

### Coffee machine consumption

On a coffee machine, the header shows the state and the day's cups under the title (*Ready · 4 cups today*), and its pill turns into an amber *Descale soon* (two weeks or the last fifth of `descale_every` left at your pace; a red *Descale now* when due). The full card adds, under the header:
- **Cups today**, with the day's drinks when the machine counts each beverage (*2 espresso · 2 long*: Home Connect, Jura, Melitta…), **Beans** and **Water**: the day's rise of the machine's counters; without bean or water counter, the cups times `bean_dose` / `water_dose`, marked *estimated*
- the **Bean hopper**, **Water tank** and **Grounds** gauges, amber when low, the grounds red when nearly full
- **Descaling**: the cups left, the days they make at your pace (the mean of the last full days), the last descaling and, with `descale_every`, a bar
- **Cups · 7 days**: one bar a day from the recorder (today highlighted), with the week's cups and beans
- **Start descaling** and **Grounds emptied**, when the machine has these buttons

On Home Connect, the card adds the daily increases for plain coffee, coffee with milk, espresso or ristretto, ground coffee, hot milk and milk foam. Hot water is measured by volume and does not count as a cup. Only plain coffee, coffee with milk and espresso or ristretto contribute to estimated bean use. If a drink counter becomes unavailable, the card keeps its recorded readings and marks the daily and weekly totals with ≥ to show the minimum known count.

Each part shows only when its entity exists. Days are counted in Home Assistant's time zone.

No option is needed; the defaults (7 g a cup, a 250 g hopper, a 1.8 L tank, descaling every 200 cups) can be set to your machine's:

```yaml
type: custom:smart-appliance-card
device_id: <your coffee machine>
bean_dose: 9
hopper_capacity: 300
tank_capacity: 1.4
descale_every: 250
```

### Legacy card types

`home-connect-dishwasher-card`, `home-connect-washer-card`, `home-connect-dishwasher-mini-card` and `home-connect-washer-mini-card` are kept so that existing dashboards keep working. They are the same card with the appliance type fixed; new dashboards should use `smart-appliance-card`.

### Smart Appliance Overview options

```yaml
type: custom:smart-appliance-overview-card
area: kitchen

# The appliances of a list, in its order: any of their entities
type: custom:smart-appliance-overview-card
title: Appliances
entities:
  - sensor.dishwasher_operation_state
  - entity: sensor.oven_operation_state
    name: Oven
    picture: microwave
```

| Option | Type | Default | Description |
|---|---|---|---|
| `area` | string | the whole home | The room whose devices are shown |
| `entities` | list | the ones found | The devices shown, in this order. An item is an entity id, or an object with `entity` and its options, which its unfolded card then has too: `name`, `hidden: true` (kept in the list, not shown), `picture` (the drawing of another type of appliance), `kind`, `brand`, `entities` (its entity overrides), `show_controls`… |
| `exclude` | list | | Devices left out of the ones found (YAML only) |
| `title` | string | the room's name | Card title |
| `sort` | string | `state`, or `config` with `entities` | `state` (what asks for something, is done or runs first), `config` (the order of the list) or `name`. The tiles keep their places for a minute after they moved or the card was touched (ten seconds for a new alert), and while one is unfolded: never under a finger about to tap again. |
| `columns` | number | `2` | Tiles in a row, 1 to 4; one on a very narrow card |
| `fold` | boolean / `auto` | — | Folds the card on its header, with the button of the mini cards: `true` folded, `false` unfolded, `auto` unfolded when an appliance is running, or something is wrong. A single device then has the header of a list. Not set, nothing folds. **YAML only** |
| `illustration` | boolean | `true` | The illustrated header (`false`: the plain header) |
| `animations` | boolean | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | string | `auto` | `auto` (night with a dark theme), `day` or `night` |
| `room_type` | string | `default` | The room of the header, as on the other cards |
| `language` | string | Home Assistant's | The card's language |

## Screenshots

### Animations

While an appliance is at work its illustration comes alive, and each one animates differently: the drum turns, the laundry tumbles, water sprays, the oven glows, coffee pours, the hood draws air, frost sparkles… (the card honours `prefers-reduced-motion` and falls back to a still image). Each brand below shows its appliances at work.

The other states animate the badge on the illustration, the same for every appliance. When a cycle finishes the motion stops, a tick is drawn into the badge and sparkles twinkle around the appliance; paused, the badge breathes in and out (Resume replaces Pause); waiting on a delayed start, the badge becomes a little clock whose hands turn:

| | Dishwasher | Washing machine |
|---|---|---|
| Finished | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-finished.gif" alt="dishwasher finished" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-finished.gif" alt="washer finished" width="400"> |
| Finished, dark | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-finished-dark.gif" alt="dishwasher finished dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-finished-dark.gif" alt="washer finished dark" width="400"> |
| Paused | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-paused.gif" alt="dishwasher paused" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-paused.gif" alt="washer paused" width="400"> |
| Paused, dark | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-paused-dark.gif" alt="dishwasher paused dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-paused-dark.gif" alt="washer paused dark" width="400"> |
| Delayed start | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-delayed.gif" alt="dishwasher delayed start" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-delayed.gif" alt="washer delayed start" width="400"> |
| Delayed start, dark | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-delayed-dark.gif" alt="dishwasher delayed start dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-delayed-dark.gif" alt="washer delayed start dark" width="400"> |

The illustration follows the **phase of the program** with every integration. Home Connect Local, Miele, Miele@LAN, SmartThings, LocalThings, LG ThinQ, Whirlpool, Electrolux, hOn, Matter and WashData report it (or a sensor set under `entities` › `phase`), and the status names it. Home Connect doesn't: the card works the step out from the program's progress, for the illustration of a dishwasher or a washing machine only, and the status stays *Running*. The same goes for any appliance with a progress and no phase sensor.

The steps: a dishwasher washes in spray and steam, rinses in a quick spray and dries in warm air; a washing machine rinses in calm water and spins fast; a washer-dryer dries in warm air.

| | Dishwasher | Washing machine |
|---|---|---|
| Rinsing | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-rinse.gif" alt="rinsing, dishwasher" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-rinse.gif" alt="rinsing, washing machine" width="400"> |
| Rinsing, dark | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-rinse-dark.gif" alt="rinsing, dark, dishwasher" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-rinse-dark.gif" alt="rinsing, dark, washing machine" width="400"> |
| Drying / spinning | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-drying.gif" alt="dishwasher drying" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-spin.gif" alt="washing machine spinning" width="400"> |
| Drying / spinning, dark | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-drying-dark.gif" alt="dishwasher drying, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-spin-dark.gif" alt="washing machine spinning, dark" width="400"> |

Door open, the dishwasher's door lowered on its racks, the washing machine's porthole swung aside; program options before starting; a delayed start with Home Connect Local's countdown (when it starts, when it ends), a washer's set by its end, and the delay chosen before a start; the mini card unfolded:

| | Light | Dark |
|---|---|---|
| Dishwasher, door open | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-open.png" alt="dishwasher door open" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-open-dark.png" alt="dishwasher door open dark" width="400"> |
| Washing machine, door open | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-open.png" alt="washer door open" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-open-dark.png" alt="washer door open dark" width="400"> |
| Dishwasher program options | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-options.png" alt="dishwasher with program options" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-options-dark.png" alt="dishwasher with program options dark" width="400"> |
| Dishwasher, delayed start (Home Connect Local) | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-delayed-start.png" alt="dishwasher delayed start with its start time" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-delayed-start-dark.png" alt="dishwasher delayed start with its start time dark" width="400"> |
| Mini card, delayed start | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-delayed-start-mini.png" alt="dishwasher mini card delayed start" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-delayed-start-mini-dark.png" alt="dishwasher mini card delayed start dark" width="400"> |
| Washer, delayed start set by its end (Home Connect Local) | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-delayed-finish.png" alt="washer delayed start set by its end" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-delayed-finish-dark.png" alt="washer delayed start set by its end dark" width="400"> |
| Choosing a delayed start (Home Connect Local) | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-delay.png" alt="dishwasher delayed start chosen before starting" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-delay-dark.png" alt="dishwasher delayed start chosen before starting dark" width="400"> |
| Mini card unfolded | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-mini-zoom.png" alt="washer mini card unfolded" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-mini-zoom-dark.png" alt="washer mini card unfolded dark" width="400"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/bosch.svg" alt="" height="22"> Bosch

Home Connect: a dishwasher mid-cycle, spraying water and glowing on the floor, and a fridge-freezer in super cooling with its two setpoints.

| | Light | Dark |
|---|---|---|
| Dishwasher | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher.png" alt="dishwasher" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-dark.png" alt="dishwasher dark" width="400"> |
| Dishwasher, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-running.gif" alt="dishwasher, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-running-dark.gif" alt="dishwasher, at work dark" width="400"> |
| Fridge-freezer | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/fridge.png" alt="fridge-freezer" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/fridge-dark.png" alt="fridge-freezer dark" width="400"> |
| Fridge-freezer, with entities of your own (`watts`, `sensors`, `commands`) | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/fridge-own-entities.png" alt="fridge-freezer with entities of your own" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/fridge-own-entities-dark.png" alt="fridge-freezer with entities of your own dark" width="400"> |
| Fridge-freezer, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/fridge-running.gif" alt="fridge-freezer, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/fridge-running-dark.gif" alt="fridge-freezer, at work dark" width="400"> |
| Dishwasher mini card | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-mini.png" alt="dishwasher mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dishwasher-mini-dark.png" alt="dishwasher mini card dark" width="400"> |
| Fridge-freezer mini card | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-bosch.png" alt="fridge-freezer mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-bosch-dark.png" alt="fridge-freezer mini card dark" width="400"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/siemens.svg" alt="" height="16"> Siemens

Home Connect: a washing machine ready with its program options, and a coffee machine pouring a cappuccino.

| | Light | Dark |
|---|---|---|
| Washing machine | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer.png" alt="washing machine" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-dark.png" alt="washing machine dark" width="400"> |
| Washing machine, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-running.gif" alt="washing machine, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-running-dark.gif" alt="washing machine, at work dark" width="400"> |
| Coffee machine | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/coffee-machine.png" alt="coffee machine" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/coffee-machine-dark.png" alt="coffee machine dark" width="400"> |
| Coffee machine, consumption | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/coffee-machine-consumption.png" alt="coffee machine consumption" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/coffee-machine-consumption-dark.png" alt="coffee machine consumption dark" width="400"> |
| Coffee machine, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/coffee-machine-running.gif" alt="coffee machine, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/coffee-machine-running-dark.gif" alt="coffee machine, at work dark" width="400"> |
| Washing machine mini card | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-mini.png" alt="washing machine mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-mini-dark.png" alt="washing machine mini card dark" width="400"> |
| In the garage (`room_type`) | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-mini-room.png" alt="a washing machine in the garage, room_type: garage" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-mini-room-dark.png" alt="a washing machine in the garage, room_type: garage, dark" width="400"> |
| Coffee machine mini card | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-siemens.png" alt="coffee machine mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-siemens-dark.png" alt="coffee machine mini card dark" width="400"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/neff.svg" alt="" height="18"> Neff

Home Connect: an oven on hot air, its cavity temperature as a chip.

| | Light | Dark |
|---|---|---|
| Oven | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/oven.png" alt="oven" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/oven-dark.png" alt="oven dark" width="400"> |
| Oven, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/oven-running.gif" alt="oven, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/oven-running-dark.gif" alt="oven, at work dark" width="400"> |
| Oven mini card | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-neff.png" alt="oven mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-neff-dark.png" alt="oven mini card dark" width="400"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/gaggenau.svg" alt="" height="14"> Gaggenau

Home Connect: a cooker hood venting at stage 2 with its lights on.

| | Light | Dark |
|---|---|---|
| Cooker hood | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/hood.png" alt="cooker hood" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/hood-dark.png" alt="cooker hood dark" width="400"> |
| Cooker hood, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/hood-running.gif" alt="cooker hood, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/hood-running-dark.gif" alt="cooker hood, at work dark" width="400"> |
| Cooker hood mini card | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-gaggenau.png" alt="cooker hood mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-gaggenau-dark.png" alt="cooker hood mini card dark" width="400"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/miele.svg" alt="" height="22"> Miele

Miele integration: a tumble dryer drying (progress from the elapsed and remaining times), a freezer in super freezing and a two-zone wine cabinet with its light on.

| | Light | Dark |
|---|---|---|
| Tumble dryer | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dryer.png" alt="tumble dryer" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dryer-dark.png" alt="tumble dryer dark" width="400"> |
| Tumble dryer, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dryer-running.gif" alt="tumble dryer, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/dryer-running-dark.gif" alt="tumble dryer, at work dark" width="400"> |
| Freezer | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/freezer.png" alt="freezer" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/freezer-dark.png" alt="freezer dark" width="400"> |
| Freezer, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/freezer-running.gif" alt="freezer, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/freezer-running-dark.gif" alt="freezer, at work dark" width="400"> |
| Wine cabinet | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/wine-cabinet.png" alt="wine cabinet" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/wine-cabinet-dark.png" alt="wine cabinet dark" width="400"> |
| Wine cabinet, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/wine-cabinet-running.gif" alt="wine cabinet, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/wine-cabinet-running-dark.gif" alt="wine cabinet, at work dark" width="400"> |
| Tumble dryer mini card | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-miele.png" alt="tumble dryer mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-miele-dark.png" alt="tumble dryer mini card dark" width="400"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/samsung.svg" alt="" height="16"> Samsung

SmartThings: a washing machine rinsing, Pause and Stop sent through its operating state. LocalThings: a washing machine ready, its program options on the card and its dosing settings in the Settings window.

| | Light | Dark |
|---|---|---|
| Washing machine | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/samsung-washer.png" alt="washing machine" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/samsung-washer-dark.png" alt="washing machine dark" width="400"> |
| Washing machine, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/samsung-washer-running.gif" alt="washing machine, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/samsung-washer-running-dark.gif" alt="washing machine, at work dark" width="400"> |
| Washing machine (LocalThings), program options and the detergent running low | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/samsung-washer-options.png" alt="washing machine, program options" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/samsung-washer-options-dark.png" alt="washing machine, program options dark" width="400"> |
| Washing machine (LocalThings), Settings window | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/samsung-washer-settings.png" alt="washing machine, settings window" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/samsung-washer-settings-dark.png" alt="washing machine, settings window dark" width="400"> |
| Washing machine mini card | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-samsung.png" alt="washing machine mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-samsung-dark.png" alt="washing machine mini card dark" width="400"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/lg.svg" alt="" height="28"> LG

LG ThinQ: a WashCombo drying (progress from the finish time and total duration), a microwave, a hob and a Styler.

| | Light | Dark |
|---|---|---|
| Washer-dryer | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-dryer.png" alt="washer-dryer" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-dryer-dark.png" alt="washer-dryer dark" width="400"> |
| Washer-dryer, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-dryer-running.gif" alt="washer-dryer, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/washer-dryer-running-dark.gif" alt="washer-dryer, at work dark" width="400"> |
| Microwave | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/microwave.png" alt="microwave" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/microwave-dark.png" alt="microwave dark" width="400"> |
| Microwave, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/microwave-running.gif" alt="microwave, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/microwave-running-dark.gif" alt="microwave, at work dark" width="400"> |
| Hob | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/hob.png" alt="hob" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/hob-dark.png" alt="hob dark" width="400"> |
| Hob, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/hob-running.gif" alt="hob, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/hob-running-dark.gif" alt="hob, at work dark" width="400"> |
| Styler | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/styler.png" alt="styler" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/styler-dark.png" alt="styler dark" width="400"> |
| Styler, at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/styler-running.gif" alt="styler, at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/styler-running-dark.gif" alt="styler, at work dark" width="400"> |
| Styler mini card | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-lg.png" alt="styler mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-lg-dark.png" alt="styler mini card dark" width="400"> |

### <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/whirlpool.svg" alt="" height="18"> Whirlpool, Maytag, <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/logos/kitchenaid.svg" alt="" height="14"> KitchenAid

Whirlpool integration, which doesn't say the brand: `brand: maytag` on a dryer, `brand: kitchenaid` on a wall oven baking, Stop through its button. No progress from this integration: the state stands alone with the finish time.

| | Light | Dark |
|---|---|---|
| Tumble dryer (Maytag) | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/maytag-dryer.png" alt="tumble dryer (maytag)" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/maytag-dryer-dark.png" alt="tumble dryer (maytag) dark" width="400"> |
| Tumble dryer (Maytag), at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/maytag-dryer-running.gif" alt="tumble dryer (maytag), at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/maytag-dryer-running-dark.gif" alt="tumble dryer (maytag), at work dark" width="400"> |
| Wall oven (KitchenAid) | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/kitchenaid-oven.png" alt="wall oven (kitchenaid)" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/kitchenaid-oven-dark.png" alt="wall oven (kitchenaid) dark" width="400"> |
| Wall oven (KitchenAid), at work | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/kitchenaid-oven-running.gif" alt="wall oven (kitchenaid), at work" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/kitchenaid-oven-running-dark.gif" alt="wall oven (kitchenaid), at work dark" width="400"> |
| Wall oven mini card | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-whirlpool.png" alt="wall oven mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-smart-appliance-card/main/screenshots/mini-whirlpool-dark.png" alt="wall oven mini card dark" width="400"> |

## How it works

The card reads the entity registry to list the entities of the chosen device and tells its integration from them. It then matches each role by its translation key, then by its entity ID (English and French slugs), then by its attributes (a door's device class, a timestamp…). Program and option labels use Home Assistant's own translations.

The appliance type comes from what the integration says about the device (Miele's and Miele@LAN's model, LG's device type, the icon of WashData's state sensor, Electrolux's programs and cycle phases), else from its Home Connect programs, else from the entities only one kind of appliance has (a fridge's setpoints, a hood's fan stage). Each integration's states are folded into one set (ready, delayed start, running, paused, action required, finished, error), and when the integration reports the current step (rinse, spin, drying…), the card shows it instead of "Running". Commands go through what each integration offers: buttons (Home Connect, Miele, Miele@LAN, Matter, Electrolux, SmartThings dishwashers) or an operation select (SmartThings, LG ThinQ). The progress is computed from the elapsed and remaining times, or from the finish time and total duration, when the integration has no percentage.

Home Connect only sends program options when the selected program changes, so after a Home Assistant restart they all stay unavailable. The card then shows them greyed out with a **Load options** button, which switches to another program and back to load them. While someone turns the dial on the appliance (*Remote control* off), Home Assistant can't read the options: the card says so and disables the button until remote control is back. It never reloads them by itself, since that changes the program on the appliance. If loading fails, the original program is restored.

With Home Connect, **Start** selects the chosen program on the *Active program* entity, which is how that integration starts a program. Appliances sometimes reject a start for a moment (`BadRequest`, `WrongOperationState`): the card then retries once after 3 seconds, and if it fails again shows a short message in the card instead of Home Assistant's raw error (the technical detail is in its tooltip). **Stop** asks for a second tap within 3 seconds.

Some appliances can't be turned off remotely: after a first refusal, the card says so and hides the power button while the appliance is on, in this browser, even after a reload; turning it on still works. The power button and the option pills send an explicit turn on or turn off from the state shown, and stay disabled until the appliance answers, so a quick second click can't undo the first.

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/smart-appliance-card.js and embeds logos/
npm run check        # builds and checks the card (run in CI)
npm run screenshots  # renders the cards (and the animation GIFs, needs ffmpeg) with mock devices into screenshots/
```

Brand logos live in `logos/`, one `<brand>.svg` or `.png` per key of the `brand` option; the build embeds them in the card, which stays a single file. A brand without a file gets the badge with its initial. The logos are the trademarks of their owners, shown only to identify the appliance's brand.

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built file to the release, which is where the Marketplace installs it from.

### Releasing

1. Bump `version` in `package.json`
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-smart-appliance-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog section as notes, and attaches `smart-appliance-card.js`

## Translations

The card auto-detects the language from your Home Assistant settings. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal), also used for `pt-BR` | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-smart-appliance-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
