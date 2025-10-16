import { CategoriaVehiculo, Tarifa } from './types';

// Constantes de la aplicación

export const CATEGORIAS_VEHICULO: { value: CategoriaVehiculo; label: string }[] = [
  { value: 'carro', label: 'Carro' },
  { value: 'moto', label: 'Moto' },
  { value: 'bicicleta', label: 'Bicicleta' },
  { value: 'otro', label: 'Otro' },
];

// Tarifas por defecto (pueden ser modificadas por el admin)
export const TARIFAS_DEFAULT: Omit<Tarifa, 'id'>[] = [
  {
    categoria: 'carro',
    valorFraccion: 3000,
    tiempoFraccion: 60, // 1 hora
    activa: true,
  },
  {
    categoria: 'moto',
    valorFraccion: 2000,
    tiempoFraccion: 60,
    activa: true,
  },
  {
    categoria: 'bicicleta',
    valorFraccion: 1000,
    tiempoFraccion: 60,
    activa: true,
  },
  {
    categoria: 'otro',
    valorFraccion: 2500,
    tiempoFraccion: 60,
    activa: true,
  },
];

// Empleados por defecto
export const EMPLEADOS_DEFAULT = ['Juan Pérez', 'María González', 'Carlos Rodríguez'];

// Keys para localStorage
export const STORAGE_KEYS = {
  VEHICULOS: 'parking_vehiculos',
  TARIFAS: 'parking_tarifas',
  MENSUALIDADES: 'parking_mensualidades',
  CIERRES: 'parking_cierres',
  CONFIGURACION: 'parking_configuracion',
  TURNO_ACTUAL: 'parking_turno_actual',
};

// Colores para categorías
export const CATEGORIA_COLORS: Record<CategoriaVehiculo, string> = {
  carro: 'bg-blue-100 text-blue-800',
  moto: 'bg-green-100 text-green-800',
  bicicleta: 'bg-yellow-100 text-yellow-800',
  otro: 'bg-gray-100 text-gray-800',
};
