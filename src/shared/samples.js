// Fill the existing note-indexed bank in the background. Start near middle C
// and limit concurrent network requests and decoding on low-memory devices.
async function loadSamples(urls, bank, decoder, middleC) {
  const queue = urls.map((url, index) => ({ url, index }));
  queue.sort((a, b) => Math.abs(a.index - middleC) - Math.abs(b.index - middleC));
  async function worker() {
    while (queue.length) {
      const { url, index } = queue.shift();
      try {
        const response = await fetch(url, { priority: 'low' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        bank[index] = await decoder.decodeAudioData(await response.arrayBuffer());
      } catch (error) {
        console.warn('Failed to load sample', url, error);
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  return urls.every((_, index) => bank[index]);
}
