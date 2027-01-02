# Plan: BYTE SLICE as a working data pipeline

Agreed 2026-12-31, order story added 2027-01-02. The truck is the main project. A visitor orders a pizza, a pipeline processes the order, and the scene shows it happening. Other projects (Steam, Weather) live on the billboard.

## What the visitor sees

1. **Opening screen:** name, BI Engineer, a "Place an order" bubble at the order window and a "Plain CV" link.
2. **Menu:** three pizzas, no prices: Margherita, Bacon avo and feta, Hawaiian.
3. **The order story:** under 40 seconds. The camera follows the pizza. At each step a short bubble shows how the data changes. It plays by itself, with Pause and Skip.
4. **"See how this pipeline worked":** a button at the end that opens the guided tour, with a side panel per station and a Next button.
5. **Billboard:** opens a project page for Steam and for Weather.

## The order story

| Scene | Data | Bubble |
|---|---|---|
| Pizza picked, courier rides in | Order event created | The order as a small message |
| Ticket drops onto the empty rail | Message waits in the queue | "1 order waiting" |
| Drone delivers, fridge door opens and closes | Raw order stored, untouched | New row in the raw table |
| Dough rides the conveyor, rolling pin flattens it | Name cleaned, duplicate removed, `item_id` added | Raw and clean, side by side |
| Robot arm adds the toppings | Joined to the recipe on `item_id` | The order gains its toppings |
| Oven bakes | Final table built | "Made today" goes up by one |
| Pizza goes into its box | Result ready to use | Status: ready |
| Courier rides off | Data reaches the user | Status: delivered |

`item_id` identifies the kind of pizza, not the order: PIZ-001 Margherita, PIZ-002 Bacon avo and feta, PIZ-003 Hawaiian.

## Station to pipeline

| Station | Real part |
|---|---|
| Supplier van and drone | Mock supplier data, daily batch |
| Order window | Small Cloud Run service that accepts orders |
| Ticket rail | Pub/Sub |
| Fridge | Raw orders in BigQuery |
| Prep table | Dataform: clean, remove duplicates, add `item_id` |
| Topping station | Dataform: join orders to recipes on `item_id` |
| Conveyor belt | The pipeline itself, moving data between steps |
| Oven | Dataform: build the final tables |
| Pickup and courier | Results published back to the website |
| Kitchen screen | Run status, failures (burnt pizzas) and cost limits |

## Stages

**Stage 1: clickable portfolio (M7, tag v0.3).** Opening screen, clickable stations, panels, tour, plain CV page, and the order story with simulated data. No backend, so nothing can cost money.

**Stage 2: the real pipeline.** Built one station at a time. Each panel changes from "Planned" to "Live" when its step works.

**Stage 3: connect the button.** Real orders, with the replay as the fallback.

## Rules

- Say what is real. Simulated data is labelled "simulated", and unbuilt steps say "Planned".
- The website never holds a key or password.
- Orders come from a fixed menu. No names, emails or free text.
- The site must still work when the backend is down.

## Cost and abuse limits (before stage 3 goes live)

- [ ] Separate Google Cloud project for the pizza pipeline
- [ ] Invisible bot check on the button
- [ ] Limit per visitor and a daily total; over the limit, switch to the replay
- [ ] Cloud Run maximum instances set to 1
- [ ] Order service can only publish an order, nothing else
- [ ] Dataform runs on a schedule, never once per order
- [ ] Limit on how much data each BigQuery query can read
- [ ] Spend cap on Cloud Run (it reacts with a delay, and does not cover Pub/Sub or BigQuery)
- [ ] Budget alert that switches off billing for the project as a last resort
