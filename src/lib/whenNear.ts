/* Prepares something heavy only when its element is about to be seen.
   `load` returns a start function, which returns a clean-up function. */
export function whenNear(host: HTMLElement, load: (host: HTMLElement) => Promise<() => () => void>): () => void {
  let stop: (() => void) | undefined;
  let gone = false;
  const watch = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect();
      load(host).then((start) => {
        if (!gone) stop = start();
      });
    },
    { rootMargin: '60% 0px' },
  );
  watch.observe(host);
  return () => {
    gone = true;
    watch.disconnect();
    stop?.();
  };
}
