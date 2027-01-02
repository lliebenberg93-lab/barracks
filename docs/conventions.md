# Conventions

Rules that keep Blender and the code in sync. Change a rule here first, then in the project.

## Naming (Blender objects)

- Interactive objects: `obj_<name>`, e.g. `obj_controller`, `obj_window`.
- Non-interactive furniture and set dressing: `furn_<name>`, e.g. `furn_bed`.
- Room shell (walls, floor): `shell_<name>`.
- Lowercase, `snake_case`, no spaces, no `.001` suffixes. Fix duplicates in Blender before export.
- Parts of an object group under one parent empty with the object's name. Only the parent carries the `obj_` name.
- The code looks objects up by exact name. Renaming in Blender means updating `docs/objects.md` and the registry in the same PR.

## Scale and orientation

- 1 Blender unit = 1 metre. Room is built at real-world size.
- Origin of each object sits at its base (bottom centre) so it can be moved and rotated predictably.
- Apply scale and rotation (Ctrl+A) before export, so every object has scale 1 and rotation 0.
- Z is up in Blender; the glTF export converts to +Y up for Three.js.

## Tools and versions

- Blender 5.2 LTS. Do not upgrade the project mid-build without a ticket.
- Node LTS, Vite, TypeScript, Three.js (versions are pinned by `package-lock.json`).

## Files

- Editable sources in `blender/`, exports in `public/models/`. Commit the `.blend` and its `.glb` together, always.
- Export settings: recorded here when the first export is done (LEO-80).
- Size budget: whole scene under ~10 MB; any single GLB under 3 MB for now.

## Git workflow

- One branch per ticket, named with Linear's branch name (it contains the ticket ID).
- Commit style: `feat:`, `fix:`, `docs:`, `chore:`, then the message, then the ticket ID in brackets, e.g. `feat: add orbit controls (LEO-83)`.
- Small PRs; the PR title contains the ticket ID.
- Never edit the same `.blend` on two branches at once; binaries can't be merged.
- Tag a release at each milestone: v0.1 = box room live, v0.2 = bedroom live.

## Privacy

- The repo is public. No credentials, API keys, exact coordinates or private personal details, ever.
- Weather uses city-level location only.

## Truck scene (replaces the box room and bedroom plan)

- Scene: a pizza food truck cutaway on a ground plane. Each station stands for a data engineering concept (see `docs/stations.md`).
- Scale: 1 Blender unit = 1 m, unchanged.
- Truck body `shell_truck`: 5.5 m long (X), 2.3 m wide (Y), 2.8 m high (Z). The long front side (-Y) is open. The truck's floor sits at Z = 0.5. Origin at the world origin.
- Ground `shell_ground`: a 12 x 8 m plane at Z = 0.
- The open side is the service side: the courier collects in front of it, and the camera looks in through it.
- The menu board is an A-frame board on the ground. The specials board is a neon billboard beside the cab.
- Station objects are named `obj_<station>`, exactly as in `docs/stations.md`:
  - `obj_supplier_van`
  - `obj_fridge`
  - `obj_prep_table`
  - `obj_order_window`
  - `obj_ticket_rail`
  - `obj_topping_station`
  - `obj_oven`
  - `obj_pass_window`
  - `obj_courier`
  - `obj_menu_board`
  - `obj_specials_board`
  - `obj_clipboard`
  - `obj_reserved_1`, `obj_reserved_2` (free slots, not modelled yet)
- Non-interactive extras (wheels, decoration) use `furn_<name>`.
- The road material `mat_road` has two small textures (tar grain and wetness), packed inside the .blend. Export with Images set to JPEG, quality 85.
- Pieces that the code moves along the line use `anim_<name>`: `anim_crate` (carried by its child `anim_drone`), `anim_dough`, `anim_pizza_raw`, `anim_pizza_baked`, `anim_box`. In Blender, each one rests at its own stop, with its origin at its base.

## Moving parts (`anim_`)

Parts the code moves. The origin is the point the part turns around or rests on. Movement is in `src/parts.ts`, timing in `src/steps.ts`.

| Name | What it is | Movement |
|---|---|---|
| `anim_crate`, `anim_drone` | Delivery drone with its crate | Flies to the fridge and back |
| `anim_ticket` | The one order ticket | Hidden until an order is placed |
| `anim_fridge_door` | Glass door, hinge on the left | Turns about the vertical axis |
| `anim_belt_arrows` | Arrows on `furn_conveyor` | Slides 0.24 m, then repeats |
| `anim_dough`, `anim_rolling_pin` | Prep step | Pin rolls, dough flattens |
| `anim_arm_base`, `anim_arm_lower`, `anim_arm_upper`, `anim_arm_hand` | Robot arm, each part a child of the one before | Base turns, the rest bend |
| `anim_pizza_raw`, `anim_pizza_baked` | Pizza before and after the oven | Swapped inside the oven |
| `anim_top_margherita`, `anim_top_bacon`, `anim_top_hawaiian` | Toppings, one set per pizza | Follow the pizza |
| `anim_box`, `anim_box_lid` | Pizza box, hinge at the back | Lid closes, box goes to the courier |

- The crate, ticket, pin and box return to where they rest in Blender. The code sets the positions of the dough, pizzas and toppings.
- To add a pizza: model its toppings as `anim_top_<name>`, export, then add an entry to `src/pizzas.ts`.
