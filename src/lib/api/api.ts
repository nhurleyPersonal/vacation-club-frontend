import type { Stay } from '$lib/types/stay';

export const StaysAPI = {
  streamAllStays: async (onChunk: (stays: Stay[]) => void) => {
    const response = await fetch('/stays');

    if (!response.body) return;

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');

      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.trim()) {
          try {
            const chunk = JSON.parse(line);
            onChunk(chunk);
          } catch (e) {
            console.error('Error parsing JSON chunk', e);
          }
        }
      }
    }
  }
};
