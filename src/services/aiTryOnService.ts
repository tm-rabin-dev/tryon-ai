export type TryOnResult = {
  imageUri: string;
  isMock: boolean;
};

const MOCK_RESULT_IMAGE =
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80';

export async function generateTryOnImage(
  bodyImageUri: string,
  clothingImageUri: string
): Promise<TryOnResult> {
  if (!bodyImageUri || !clothingImageUri) {
    throw new Error('Both body and clothing images are required.');
  }

  // TODO: Replace this mock delay and placeholder image with a real virtual try-on API call.
  // Integration options:
  // - Replicate: send bodyImageUri and clothingImageUri to a virtual try-on model endpoint.
  // - Hugging Face: upload both images to an inference endpoint and return the generated image URL.
  // - Custom API: post both images to your backend, then poll or await the generated result.
  await new Promise((resolve) => setTimeout(resolve, 1800));

  return {
    imageUri: MOCK_RESULT_IMAGE,
    isMock: true,
  };
}
