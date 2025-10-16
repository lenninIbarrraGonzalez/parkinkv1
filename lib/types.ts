// Tipos y interfaces para la aplicación de parqueadero

export type CategoriaVehiculo = 'carro' | 'moto' | 'bicicleta' | 'otro';

export type RolUsuario = 'admin' | 'portero';

export interface Vehiculo {
  id: string;
  placa: string;
  categoria: CategoriaVehiculo;
  fechaEntrada: string; // ISO string
  horaEntrada: string; // HH:mm
  fechaSalida?: string; // ISO string
  horaSalida?: string; // HH:mm
  empleado: string; // Nombre del portero
  esMensualidad: boolean;
  mensualidadId?: string; // Si es mensualidad, ID de la mensualidad
  monto?: number; // Monto cobrado al salir
  pagado: boolean;
  tiempoTotal?: number; // Minutos totales de estancia
}

export interface Tarifa {
  id: string;
  categoria: CategoriaVehiculo;
  valorFraccion: number; // Pesos colombianos
  tiempoFraccion: number; // Minutos
  activa: boolean;
}

export interface Mensualidad {
  id: string;
  placa: string;
  categoria: CategoriaVehiculo;
  fechaInicio: string; // ISO string
  fechaFin: string; // ISO string
  monto: number;
  activa: boolean;
  empleadoRegistro: string;
  fechaRegistro: string;
}

export interface CierreTurno {
  id: string;
  empleado: string;
  fecha: string; // ISO string
  horaInicio: string; // HH:mm
  horaFin: string; // HH:mm
  totalIngresos: number;
  vehiculosAtendidos: number;
  vehiculosPorCategoria: Record<CategoriaVehiculo, number>;
  detalleVehiculos: string[]; // IDs de vehículos
  abierto: boolean; // Si el turno está abierto o cerrado
}

export interface Configuracion {
  tarifas: Tarifa[];
  empleados: string[]; // Lista de nombres de empleados/porteros
  ultimaActualizacion: string;
}

// Interfaces para reportes
export interface ReporteIngresos {
  fecha: string;
  totalIngresos: number;
  vehiculosPorCategoria: Record<CategoriaVehiculo, number>;
  ingresosPorCategoria: Record<CategoriaVehiculo, number>;
  mensualidades: number;
}

export interface FiltrosReporte {
  fechaInicio?: string;
  fechaFin?: string;
  categoria?: CategoriaVehiculo | 'todas';
  empleado?: string;
}
