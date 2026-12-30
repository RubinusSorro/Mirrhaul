<div align="center">

# MIRRHAUL

**Live Mirror Haul Planner**

Try a top and a bottom on yourself in a live camera mirror, before the store visit.

</div>

---

## Preview

### App Entry

| Splash Screen | Continue Screen |
| :---: | :---: |
| ![MIRRHAUL splash screen with the logo](src/ui/assets/mirrhaul-splashscreen.jpg) | ![Continue screen introducing MIRRHAUL with a Continue button](src/ui/assets/mirrhaul-continuescreen.jpg) |
| The logo draws itself on launch | A short introduction, no account needed |

### Main Interface

| Catalog |
| :---: |
| ![Catalog screen showing clothing items in a photo grid](src/ui/assets/mirrhaul-catalogscreen.jpg) |
| Browse, filter and pick clothing items |

### Clothing and Haul Management

| Add Item | To-Buy List |
| :---: | :---: |
| ![Screen for adding a clothing item from a photo](src/ui/assets/mirrhaul-additemscreen.jpg) | ![To-Buy screen for items to check in store](src/ui/assets/mirrhaul-toaddscreen.jpg) |
| Turn a product photo into a try-on item | Keep track of what to check in store |

## About

MIRRHAUL is a personal web app for planning a clothing haul. It is hard to picture store items on yourself from product photos alone, so MIRRHAUL lets you upload them, pick a combination and see it on your body in a live camera mirror.

It helps answer one question: **do these pieces go well together, and are they worth a store visit?** The clothes are flat 2D overlays that follow your movement, so they show color and style, not true fit or drape. The fitting room still makes the final call.

It is also my computer vision practice project. It is mobile-first, designed around an iPhone 13 running Brave.

## Development Status

### Completed

- [x] Animated splash screen and Continue screen
- [x] Catalog with type filters, edit and delete
- [x] Adding items from photos, with on-device background removal
- [x] Live front-camera mirror with pose tracking
- [x] 2D try-on for short-sleeve tops, long pants and jorts
- [x] Full outfit, Top only and Bottom only modes
- [x] Timed snapshots with share or download
- [x] To-Buy list with optional store links
- [x] On-device storage of items and the To-Buy list
- [x] Content security policy for production builds
- [x] Automated unit and integration tests

### Ongoing

- [ ] Long-sleeve try-on: implemented, with a fix still to be confirmed on a real device
- [ ] Automatic alignment points: implemented, still being checked against real product photos
- [ ] UI/UX refinements

### Planned

- [ ] Deployment to Vercel
- [ ] Lower camera resolution or detection rate when the frame rate drops
- [ ] Saved outfits with custom names, favorites and notes
- [ ] Backup export and import
- [ ] Owned and Considering labels for items
- [ ] Rear camera support
- [ ] Side-by-side snapshot comparison
- [ ] iOS app packaging (IPA)
- [ ] 3D clothing (long term)
- [ ] AI try-on (long term, optional)

## Features

### Clothing Catalog
- Upload tops, long pants and jorts, with sleeve length for tops and an optional name.
- Backgrounds are removed on the device.
- Alignment points are placed automatically from the garment outline, and can be dragged to correct them.

### Live Mirror
- The front camera shows you with the selected clothes, which follow your shoulders, arms, hips and legs.
- Try a full outfit, only a top or only a bottom.
- A garment hides when the body parts it needs are out of view.
- An optional stats view shows frames per second and tracking points.

### Snapshots
- 3, 5 or 10 second timer.
- Mirrored preview that matches the screen, then save through the share sheet, download or retake.

### Haul Planning
- Add catalog items to a To-Buy list.
- Save a store link for each one, then open, edit or remove it.

### Privacy
- No account and no backend.
- Camera video and photos are processed on your device.
- Items are stored in the browser, so clearing browser data erases them.

## Tech Stack

**Frontend**

![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![CSS Modules](https://img.shields.io/badge/CSS_Modules-000000?style=for-the-badge&logo=cssmodules&logoColor=white)

**Computer Vision and Graphics**

![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)
![MoveNet](https://img.shields.io/badge/MoveNet-Pose_Tracking-425066?style=for-the-badge)
![ONNX Runtime](https://img.shields.io/badge/ONNX_Runtime_Web-005CED?style=for-the-badge&logo=onnx&logoColor=white)
![U2NetP](https://img.shields.io/badge/U2NetP-Background_Removal-555555?style=for-the-badge)
![PixiJS](https://img.shields.io/badge/PixiJS-E72264?style=for-the-badge)

**Storage and Testing**

![IndexedDB](https://img.shields.io/badge/IndexedDB_+_Dexie-2D3748?style=for-the-badge)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![Testing Library](https://img.shields.io/badge/Testing_Library-E33332?style=for-the-badge&logo=testinglibrary&logoColor=white)

## Run Locally

Requires Node.js 22.12 or later.

```bash
npm install
npm run dev                      # development server
npm test                         # run the tests
npm run build && npm run preview # production build
```

The camera only works on `localhost` or over HTTPS.

The source is organized in layers under `src/`: `domain`, `data`, `services`, `state`, `ui` and `app`.

## Developer

<div align="center">

<a href="https://github.com/RubinusSorro">
  <img src="https://github.com/RubinusSorro.png" width="120" alt="GitHub profile picture of Rhangel Mansilla" />
</a>

### Rhangel Mansilla

3rd Year BSIT Student

[![GitHub](https://img.shields.io/badge/GitHub-RubinusSorro-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/RubinusSorro)

</div>
