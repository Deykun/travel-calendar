import { describe, expect, it } from 'vitest';

import useStravaIntegrationsStore from '../stores/useStravaIntegrationStore';
import { readFileText } from './read-file-content';
import { readZipEntries } from './read-file-zip';

// Made with `zip -r -X`: activities.csv and activities/1.gpx deflated, media/photo.jpg stored
const ZIP_BASE64 =
  'UEsDBBQAAAAIAEtcnF02uuUpJgAAACgAAAAOAAAAYWN0aXZpdGllcy5jc3ZzTC7JLMssqVTwdNFxy8xJzUvMTeUy1EmECGemFusb6qUXVHABAFBLAwQKAAAAAABLXJxdAAAAAAAAAAAAAAAACwAAAGFjdGl2aXRpZXMvUEsDBBQAAAAIAEtcnF1sDaFkNgAAAIoAAAAQAAAAYWN0aXZpdGllcy8xLmdweLNJL6iwsykpygYTxanpYLqgRCEnscRWydRISSEnP89WydBMyc5GHyxDDQX6MLv0wTbrgxwBAFBLAwQKAAAAAABLXJxdAAAAAAAAAAAAAAAABgAAAG1lZGlhL1BLAwQKAAAAAABLXJxd6RroRgMAAAADAAAADwAAAG1lZGlhL3Bob3RvLmpwZ2pwZ1BLAQIeAxQAAAAIAEtcnF02uuUpJgAAACgAAAAOAAAAAAAAAAEAAACkgQAAAABhY3Rpdml0aWVzLmNzdlBLAQIeAwoAAAAAAEtcnF0AAAAAAAAAAAAAAAALAAAAAAAAAAAAEADtQVIAAABhY3Rpdml0aWVzL1BLAQIeAxQAAAAIAEtcnF1sDaFkNgAAAIoAAAAQAAAAAAAAAAEAAACkgXsAAABhY3Rpdml0aWVzLzEuZ3B4UEsBAh4DCgAAAAAAS1ycXQAAAAAAAAAAAAAAAAYAAAAAAAAAAAAQAO1B3wAAAG1lZGlhL1BLAQIeAwoAAAAAAEtcnF3pGuhGAwAAAAMAAAAPAAAAAAAAAAEAAACkgQMBAABtZWRpYS9waG90by5qcGdQSwUGAAAAAAUABQAkAQAAMwEAAAAA';

const getZip = () => new File([Uint8Array.from(atob(ZIP_BASE64), (char) => char.charCodeAt(0))], 'export.zip');

const getEntryText = async (name: string) => {
  const entry = (await readZipEntries(getZip())).find((entry) => entry.name === name);

  return entry ? readFileText(await entry.getFile()) : undefined;
};

describe('readZipEntries', () => {
  it('lists only csv files and files of activities/, with their paths', async () => {
    const entries = await readZipEntries(getZip());

    expect(entries.map(({ name }) => name)).toEqual(['activities.csv', 'activities/1.gpx']);
  });

  it('reports progress of read entries', async () => {
    await readZipEntries(getZip());

    expect(useStravaIntegrationsStore.getState().progress).toMatchObject({
      state: 'unzipping',
      name: 'activities/1.gpx',
      value: 3,
      total: 5,
    });
  });

  it('extracts entries', async () => {
    expect(await getEntryText('activities.csv')).toBe('Activity ID,Filename\n1,activities/1.gpx\n');
    expect(await getEntryText('activities/1.gpx')).toMatch(/^<gpx>.*<\/gpx>$/);
  });

  it('names the extracted file without its directory', async () => {
    const entries = await readZipEntries(getZip());
    const file = await entries.find(({ name }) => name === 'activities/1.gpx')?.getFile();

    expect(file?.name).toBe('1.gpx');
  });

  it('throws for a file that is not a zip', async () => {
    await expect(readZipEntries(new File(['not a zip'], 'export.zip'))).rejects.toThrow();
  });
});
