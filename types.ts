export type ImageSize = '1K' | '2K' | '4K';
export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

export interface FlyerConfig {
  promptText: string;
  imageSize: ImageSize;
  aspectRatio: AspectRatio;
  logo: File | null;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
}
