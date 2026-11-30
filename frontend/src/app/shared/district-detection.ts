import { DeliveryZone } from '../models/api.models';

function normalizeDistrictText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function detectDeliveryZone(
  address: string,
  zones: readonly DeliveryZone[]
): DeliveryZone | null {
  const normalizedAddress = ` ${normalizeDistrictText(address)} `;
  const candidates = zones
    .map((zone) => ({ zone, name: normalizeDistrictText(zone.district) }))
    .filter((candidate) => candidate.name.length > 0)
    .sort((a, b) => b.name.length - a.name.length);

  return candidates.find((candidate) =>
    normalizedAddress.includes(` ${candidate.name} `)
  )?.zone ?? null;
}
