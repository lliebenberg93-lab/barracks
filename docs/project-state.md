# Project state: v0.1 (2026-12-28)

## Live
- https://lliebenberg93-lab.github.io/barracks/ (box room, orbit controls)
- Repo: https://github.com/lliebenberg93-lab/barracks (public). Tag: v0.1

## Stack
Vite 8 + TypeScript + Three.js. Blender 5.2 LTS -> GLB. GitHub Actions builds on every push; deploys to Pages only from main. Linear team LEO tracks tickets.

## Structure
- src/main.ts, src/style.css: viewer (scene, camera, lights, GLTFLoader, OrbitControls)
- public/models/room.glb: exported scene (loaded via import.meta.env.BASE_URL)
- blender/room.blend, blender/practice.blend: sources (LFS)
- docs/: conventions.md, decisions.md, project-state.md
- vite.config.ts: base '/barracks/'
- .github/workflows/build.yml: build + deploy

## Conventions (see docs/conventions.md)
- Names: obj_<name> interactive, furn_<name> furniture, shell_<name> room shell, mat_<name> materials.
- 1 Blender unit = 1 m. Scale 1 and rotation 0 applied on every object. Origin at the base.
- Export: glTF Binary, +Y up, modifiers applied, no cameras/lights, Draco off.
- Branch per ticket (name contains the ticket ID). Commits: feat:/fix:/docs:/chore:/ci: plus (LEO-n).

## Scene
- Box room 4 x 3 x 2.5 m, floor at Z=0, open wall faces +Z in Three.js.
- Placeholders: obj_controller (-1, 0, 0), obj_window (0, 1.49, 1) on back wall.
- Camera starts (0, 1.6, 5), target (0, 1, 0). Zoom 2.5-6, azimuth +/-60 degrees, no pan.

## Object registry
None yet (arrives with the interaction milestone).

## Decisions
- Public repo (required for free Pages). LFS for .blend/.glb/textures; watch the 1 GB/month bandwidth.
- Pages base path /barracks/; model path uses BASE_URL.
- CI deploys only from main.

## Lessons
- After each merge: git switch main && git pull && git log --oneline -3 to confirm the code landed before closing a ticket.
- In Blender, check the mode in the header before every key press.

## Next
Decide scene: bedroom vs parcel hub vs restaurant kitchen (LEO-98), then rewrite M4.