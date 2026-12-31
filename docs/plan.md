# Plan: BYTE SLICE as a working data pipeline

Agreed 2026-12-31. The truck is the main project. A visitor orders a pizza, a pipeline processes the order, and the scene shows it happening. Other projects (Steam, Weather) live on the billboard.

## What the visitor sees

1. **Opening screen:** Leo, BI Engineer, an "Order a pizza" button and a "Plain CV" link.
2. **Click a station:** the camera moves in and a side panel opens on the same page: what happens here, how I built it, what I learned, link to the code.
3. **Next button:** walks through every station in order, as a guided tour.
4. **Billboard:** opens a project page for Steam and for Weather.

## Station to pipeline

| Station | Real part |
|---|---|
| Supplier van and drone | Mock supplier data, daily batch |
| Order window | Small Cloud Run service that accepts orders |
| Ticket rail | Pub/Sub |
| Fridge | Raw orders in BigQuery |
| Prep table | Dataform: clean and remove duplicates |
| Topping station | Dataform: join orders to menu and prices |
| Oven | Dataform: build the final tables |
| Pickup and courier | Results published back to the website |
| Clipboard screen | Run status, failures (burnt pizzas) and cost limits |

## Stages

**Stage 1: clickable portfolio (M7, tag v0.3).** Opening screen, clickable stations, panels, tour, plain CV page, and a replayed recorded order. No backend, so nothing can cost money.

**Stage 2: the real pipeline.** Built one station at a time. Each panel changes from "Planned" to "Live" when its step works.

**Stage 3: connect the button.** Real orders, with the replay as the fallback.

## Rules

- Say what is real. Replays are labelled as replays, and unbuilt steps say "Planned".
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
