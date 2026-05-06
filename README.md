# TryOn AI

TryOn AI is a minimal Expo MVP for a virtual upper-body clothing preview.

It supports one flow only:

1. Upload one clear front-facing full-body photo.
2. Upload one clear front-facing top image.
3. Generate a mock visual try-on preview.

Visual preview only. Not exact fit or size.

## Scope

Supported clothing category:

- Top: t-shirt, shirt, polo, hoodie, jacket, sweater

Not supported:

- Pants
- Shoes
- Watches
- Rings
- Glasses
- Multiple clothing items
- Size measurement
- Body measurement
- Exact fit prediction

## Setup

Install dependencies:

```bash
npm install
```

Start the app:

```bash
npm start
```

Then open it with Expo Go, an iOS simulator, an Android emulator, or the Expo web option.

## Mock AI Service

The current MVP uses a mock AI service:

```ts
generateTryOnImage(bodyImageUri, clothingImageUri)
```

The service lives in:

```text
src/services/aiTryOnService.ts
```

For now, it validates that both image URIs exist, waits briefly, and returns a placeholder result image.

## Connecting a Real Try-On API Later

Replace the mock logic in `src/services/aiTryOnService.ts` with a real API call.

Possible providers:

- Replicate virtual try-on model
- Hugging Face inference endpoint
- Custom backend connected to a try-on model

Typical integration steps:

1. Upload or send the body image and clothing image to your backend or API provider.
2. Start the try-on generation job.
3. Poll for completion if the provider is asynchronous.
4. Return the final generated image URL from `generateTryOnImage`.

Keep API keys on a backend server. Do not place private API keys directly in the mobile app.
