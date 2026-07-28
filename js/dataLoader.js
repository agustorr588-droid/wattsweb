/**
 * Data loader - fetches JSON files and caches them.
 */

const cache = new Map();

export async function loadData(fileName) {
  if (cache.has(fileName)) {
    return cache.get(fileName);
  }

  try {
    const response = await fetch(`data/${fileName}.json`);
    if (!response.ok) {
      throw new Error(`Failed to load ${fileName}.json: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    cache.set(fileName, data);
    return data;
  } catch (error) {
    console.error(`[DataLoader] ${error.message}`);
    return null;
  }
}

export async function loadAllData(files) {
  const entries = await Promise.all(
    files.map(async (file) => [file, await loadData(file)])
  );
  return Object.fromEntries(entries);
}
