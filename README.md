# 2024 Toyota Fortuner · Blood Studio

![Six views of the pearl white 2024 Toyota Fortuner in Blood Studio](six-views.png)

Open **index.html** in a browser with WebGL 2 and WebAssembly enabled. If you downloaded the ZIP, extract it first. The file contains the entire offline viewer, including the model, studio and Blood runtime. It opens with only the Fortuner on the original gray backdrop.

**Drag** to orbit, **scroll or pinch** to zoom, and **tap or click** a detail to focus on it. Shift-drag or drag with the right mouse button to pan.

Press **S** or hold one finger still on the screen to open the lens, camera, paint and lighting controls. Use **Camera → View** to select an angle. The reset button at the top restores the white paint, lights, lens and first view. Press **Esc** or tap the close button to return to the unobstructed view.

## Camera views

Use the number keys to jump to any of the eight views. Arrow keys turn the camera, and plus and minus change the zoom. The first six keys follow the order of the supplied vehicle photos.

| Key | View | 1600 × 1200 render |
| --- | --- | --- |
| 1 | Front right | [Open](preview.png) |
| 2 | Rear right | [Open](views/rear-right.png) |
| 3 | Rear | [Open](views/rear.png) |
| 4 | Front left | [Open](views/front-left.png) |
| 5 | Rear left | [Open](views/rear-left.png) |
| 6 | Front | [Open](views/front.png) |
| 7 | Right side | [Open](views/right-side.png) |
| 8 | Left side | [Open](views/left-side.png) |

[Compare the six reference angles](six-views.png)

## About the model

The custom 3D exterior uses the six vehicle photographs for proportions, trim and camera placement. The model uses a 2,745 mm wheelbase, 4,795 mm overall length, 1,855 mm body width and 1,835 mm height including the antenna, based on [Toyota’s 2024 Fortuner dimension drawing on page 16](https://www.toyota.com.my/content/dam/malaysia/model-brochures/brochures/fortuner/2024/december/Fortuner-E-brochure-2024-v2.pdf#page=16). The running boards, door handles and mirrors extend beyond the body width. Lens curvature, trim and surfaces hidden in the photographs are estimates. The windows are dark exterior surfaces. There is no modeled cabin interior, registration plate or conduction sticker. This folder contains no original vehicle photos.

The original studio provides the backdrop, camera controls, lens blur, light editor and material controls. Blood defines the body contours, wheel openings, glass, roof, hood and contact shadows. The build samples those functions from WebAssembly, constructs curved panels, and uses a C++ ray tracer to calculate ambient occlusion. The browser runs the Blood shadow function and shades the 3D geometry in WebGL 2. When a device slows down during motion the renderer can use a lighter triangle list. It restores the full mesh when movement stops.

## Rebuilding

The complete build source is under **source**. Run the following from the folder containing this README using Node.js 20 or later, a C++17 compiler, Blood and wasm-ld. Development used Blood 0.0.28. No npm packages or external assets are required.

```sh
sh source/build.sh
```

The script checks and tests the Blood package, compiles it, rebuilds the geometry and writes **index.html**. It keeps intermediate data under **source/out**. Use `sh source/build.sh 24` for a quicker preview with fewer lighting samples. The release uses 192 samples. With the Blood compiler unavailable, the build can reuse the supplied **source/model/fortuner.wasm** for unchanged Blood files.

- **source/model/main.blood** contains the vehicle profiles and tests.
- **source/src/geometry.mjs** and the panel modules define the mesh in millimetres.
- **source/src/poses.mjs** stores the camera views in radians and metres.
- **source/src/automotive.frag** contains the car materials and reflections.
- **source/src/lighting.json** stores the original light and backdrop settings.
- **source/src/studio.html** contains the studio adapted for the Fortuner. Open the built **index.html** to use the viewer.

The original studio template retains its credits, including the lens blur attribution to Bloodshot by Anomaly.
