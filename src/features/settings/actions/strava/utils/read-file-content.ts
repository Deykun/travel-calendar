const isGzFile = (file: File) => file.name.toLowerCase().endsWith('.gz');

export const isZipFile = (file: File) => file.name.toLowerCase().endsWith('.zip');

// Same id for a dropped file and its activities.csv row, packed or not: 'activities/4651448156.FIT.gz' -> '4651448156.fit'
export const getActivityId = (fileName: string) =>
  (fileName.split('/').at(-1) ?? '').toLowerCase().replace(/\.gz$/, '');

// 'ride.fit.gz' -> 'fit', 'walk.GPX' -> 'gpx'
export const getFileFormat = (fileName: string) => getActivityId(fileName).split('.').at(-1) ?? '';

// Decompresses *.gz (Strava exports .fit.gz / .gpx.gz) via browser-native DecompressionStream
export const extractGzFile = (file: File): Promise<ArrayBuffer> => {
  const stream = file.stream().pipeThrough(new DecompressionStream('gzip'));

  return new Response(stream).arrayBuffer();
};

export const readFileBuffer = (file: File): Promise<ArrayBuffer> =>
  isGzFile(file) ? extractGzFile(file) : file.arrayBuffer();

export const readFileText = async (file: File): Promise<string> => new TextDecoder().decode(await readFileBuffer(file));
