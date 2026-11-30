import { DeliveryZone } from '../models/api.models';
import { detectDeliveryZone } from './district-detection';

const districts = [
  'Ancón',
  'Ate',
  'Barranco',
  'Breña',
  'Carabayllo',
  'Chaclacayo',
  'Chorrillos',
  'Cieneguilla',
  'Comas',
  'El Agustino',
  'Independencia',
  'Jesús María',
  'La Molina',
  'La Victoria',
  'Lima',
  'Lince',
  'Los Olivos',
  'Lurigancho-Chosica',
  'Lurín',
  'Magdalena del Mar',
  'Miraflores',
  'Pachacámac',
  'Pucusana',
  'Pueblo Libre',
  'Puente Piedra',
  'Punta Hermosa',
  'Punta Negra',
  'Rímac',
  'San Bartolo',
  'San Borja',
  'San Isidro',
  'San Juan de Lurigancho',
  'San Juan de Miraflores',
  'San Luis',
  'San Martín de Porres',
  'San Miguel',
  'Santa Anita',
  'Santa María del Mar',
  'Santa Rosa',
  'Santiago de Surco',
  'Surquillo',
  'Villa El Salvador',
  'Villa María del Triunfo',
].map((district): DeliveryZone => ({ district, deliveryFee: 5 }));

describe('detectDeliveryZone', () => {
  it('detects every configured district when included in an address', () => {
    for (const zone of districts) {
      expect(detectDeliveryZone(`Av. Principal 123, ${zone.district}`, districts)).toBe(zone);
    }
  });

  it('matches district names without accents and regardless of case', () => {
    expect(detectDeliveryZone('Jr. LOS PINOS 24, JESUS MARIA', districts)?.district).toBe('Jesús María');
    expect(detectDeliveryZone('Av. Lima 123, lurín', districts)?.district).toBe('Lurín');
    expect(detectDeliveryZone('Mz. A Lt. 2, SAN MARTIN DE PORRES', districts)?.district)
      .toBe('San Martín de Porres');
  });

  it('prefers the full district name over a shorter district prefix', () => {
    expect(detectDeliveryZone('Av. Principal, San Juan de Miraflores', districts)?.district)
      .toBe('San Juan de Miraflores');
    expect(detectDeliveryZone('Av. Principal, San Juan de Lurigancho', districts)?.district)
      .toBe('San Juan de Lurigancho');
  });

  it('does not match a district as part of a longer word', () => {
    expect(detectDeliveryZone('Calle Pueblolibre 123', districts)).toBeNull();
  });
});
