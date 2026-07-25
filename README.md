# FrameIt - Profile Frame Generator

A mobile-first, privacy-respecting, client-side profile picture frame generator. FrameIt is designed to be a Twibbonize alternative where all image processing happens directly in your browser without ever uploading your personal photos to a server.

## 🚀 Key Features

*   **100% Private:** Zero server-side image processing. Photos are cropped, rotated, scaled, and composited locally on your device using `ImageBitmap` and `OffscreenCanvas`.
*   **Live Frame Switcher:** Upload your photo once, set your zoom and rotation, and instantly preview how it looks across hundreds of different frames without losing your settings.
*   **Mobile-First Touch Controls:** Use pinch-to-zoom, two-finger rotate, and drag-to-pan on mobile, matching the native experience.
*   **Offline Support (PWA):** Once loaded, the generator continues to work even if you lose your internet connection.
*   **Bilingual (EN/BN):** Fully localized in English and Bengali using `next-intl`.
*   **High-Quality Export:** Export your final photo at various resolutions (up to 4K) in PNG, JPG, or WebP.

## 🛠️ Technology Stack

*   **Framework:** Next.js 15 (App Router)
*   **Styling:** Tailwind CSS v4, Shadcn UI, Framer Motion
*   **Canvas Engine:** Konva.js (`react-konva`) + `@use-gesture/react`
*   **State Management:** Zustand
*   **Database:** Prisma (SQLite for simple deployments)
*   **Localization:** `next-intl`

## ⚙️ Local Development Setup

1. **Clone and Install:**
   ```bash
   git clone <repo-url>
   cd frame-v2
   npm install
   ```

2. **Environment Variables:**
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="file:./dev.db"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```

3. **Database Migration:**
   Initialize your SQLite database using Prisma:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Run the Development Server:**
   ```bash
   npm run dev
   ```
   Access the app at `http://localhost:3000`.

## 📦 Architecture Overview

The app is broken down into three main domains:
1. **Editor Engine (`src/lib/editor/`)**: The core state machine handling the user photo, transformations, history (undo/redo), and the `OffscreenCanvas` based `ExportEngine`.
2. **React View (`src/components/canvas/`)**: The `KonvaEditor` connects the state from the `EditorEngine` to the DOM and handles gesture inputs mapping them to canvas transforms.
3. **Frames UI (`src/components/frames/`)**: The gallery, search, and live switcher interface that seamlessly interacts with the `EditorEngine` to swap frames instantly.

For more details, see the architecture documentation.

## 🐳 Docker Deployment (Optional)

You can easily deploy FrameIt using Docker.

```dockerfile
# Example Dockerfile included in the repo
docker build -t frameit .
docker run -p 3000:3000 frameit
```

## 🔒 Privacy Guarantee
This application does **not** upload the user's photo to any cloud service, storage bucket, or database. Base64 strings are completely avoided for performance and security. All processing is strictly confined to the user's browser memory context.
