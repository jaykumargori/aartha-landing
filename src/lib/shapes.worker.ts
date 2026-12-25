import { buildClouds } from './shapes';

/* Works out where every copy goes, away from the page itself. */
self.onmessage = (event: MessageEvent<number>) => {
  const clouds = buildClouds(event.data);
  const buffers = clouds.flatMap((cloud) => [cloud.positions.buffer, cloud.colors.buffer]) as ArrayBuffer[];
  (self as unknown as { postMessage(message: unknown, transfer: Transferable[]): void }).postMessage(clouds, buffers);
};
