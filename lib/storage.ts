'use client';

import {
  Vehiculo,
  Tarifa,
  Mensualidad,
  CierreTurno,
  Configuracion,
} from './types';
import { STORAGE_KEYS, TARIFAS_DEFAULT, EMPLEADOS_DEFAULT } from './constants';

// Funciones helper para localStorage
const getFromStorage = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;

  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage (${key}):`, error);
    return defaultValue;
  }
};

const saveToStorage = <T>(key: string, value: T): void => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving to localStorage (${key}):`, error);
  }
};

// Inicializar configuración por defecto
export const initializeStorage = (): void => {
  const config = getFromStorage<Configuracion | null>(STORAGE_KEYS.CONFIGURACION, null);

  if (!config) {
    const tarifasConId: Tarifa[] = TARIFAS_DEFAULT.map((t, idx) => ({
      ...t,
      id: `tarifa-${idx}`,
    }));

    const initialConfig: Configuracion = {
      tarifas: tarifasConId,
      empleados: EMPLEADOS_DEFAULT,
      ultimaActualizacion: new Date().toISOString(),
    };

    saveToStorage(STORAGE_KEYS.CONFIGURACION, initialConfig);
  }
};

// CRUD para Vehículos
export const getVehiculos = (): Vehiculo[] => {
  return getFromStorage<Vehiculo[]>(STORAGE_KEYS.VEHICULOS, []);
};

export const saveVehiculo = (vehiculo: Vehiculo): void => {
  const vehiculos = getVehiculos();
  const index = vehiculos.findIndex((v) => v.id === vehiculo.id);

  if (index >= 0) {
    vehiculos[index] = vehiculo;
  } else {
    vehiculos.push(vehiculo);
  }

  saveToStorage(STORAGE_KEYS.VEHICULOS, vehiculos);
};

export const getVehiculoById = (id: string): Vehiculo | null => {
  const vehiculos = getVehiculos();
  return vehiculos.find((v) => v.id === id) || null;
};

export const getVehiculoByPlaca = (placa: string): Vehiculo | null => {
  const vehiculos = getVehiculos();
  return vehiculos.find((v) => v.placa.toUpperCase() === placa.toUpperCase() && !v.fechaSalida) || null;
};

export const getVehiculosEnParqueo = (): Vehiculo[] => {
  const vehiculos = getVehiculos();
  return vehiculos.filter((v) => !v.fechaSalida);
};

export const deleteVehiculo = (id: string): void => {
  const vehiculos = getVehiculos();
  const filtered = vehiculos.filter((v) => v.id !== id);
  saveToStorage(STORAGE_KEYS.VEHICULOS, filtered);
};

// CRUD para Tarifas
export const getTarifas = (): Tarifa[] => {
  const config = getFromStorage<Configuracion | null>(STORAGE_KEYS.CONFIGURACION, null);
  return config?.tarifas || [];
};

export const saveTarifa = (tarifa: Tarifa): void => {
  const config = getFromStorage<Configuracion>(STORAGE_KEYS.CONFIGURACION, {
    tarifas: [],
    empleados: EMPLEADOS_DEFAULT,
    ultimaActualizacion: new Date().toISOString(),
  });

  const index = config.tarifas.findIndex((t) => t.id === tarifa.id);

  if (index >= 0) {
    config.tarifas[index] = tarifa;
  } else {
    config.tarifas.push(tarifa);
  }

  config.ultimaActualizacion = new Date().toISOString();
  saveToStorage(STORAGE_KEYS.CONFIGURACION, config);
};

export const getTarifaPorCategoria = (categoria: string): Tarifa | null => {
  const tarifas = getTarifas();
  return tarifas.find((t) => t.categoria === categoria && t.activa) || null;
};

// CRUD para Mensualidades
export const getMensualidades = (): Mensualidad[] => {
  return getFromStorage<Mensualidad[]>(STORAGE_KEYS.MENSUALIDADES, []);
};

export const saveMensualidad = (mensualidad: Mensualidad): void => {
  const mensualidades = getMensualidades();
  const index = mensualidades.findIndex((m) => m.id === mensualidad.id);

  if (index >= 0) {
    mensualidades[index] = mensualidad;
  } else {
    mensualidades.push(mensualidad);
  }

  saveToStorage(STORAGE_KEYS.MENSUALIDADES, mensualidades);
};

export const getMensualidadByPlaca = (placa: string): Mensualidad | null => {
  const mensualidades = getMensualidades();
  const now = new Date();

  return mensualidades.find((m) => {
    const esPlacaCorrecta = m.placa.toUpperCase() === placa.toUpperCase();
    const estaActiva = m.activa && new Date(m.fechaFin) >= now;
    return esPlacaCorrecta && estaActiva;
  }) || null;
};

export const getMensualidadesActivas = (): Mensualidad[] => {
  const mensualidades = getMensualidades();
  const now = new Date();
  return mensualidades.filter((m) => m.activa && new Date(m.fechaFin) >= now);
};

export const deleteMensualidad = (id: string): void => {
  const mensualidades = getMensualidades();
  const filtered = mensualidades.filter((m) => m.id !== id);
  saveToStorage(STORAGE_KEYS.MENSUALIDADES, filtered);
};

// CRUD para Cierres de Turno
export const getCierres = (): CierreTurno[] => {
  return getFromStorage<CierreTurno[]>(STORAGE_KEYS.CIERRES, []);
};

export const saveCierre = (cierre: CierreTurno): void => {
  const cierres = getCierres();
  const index = cierres.findIndex((c) => c.id === cierre.id);

  if (index >= 0) {
    cierres[index] = cierre;
  } else {
    cierres.push(cierre);
  }

  saveToStorage(STORAGE_KEYS.CIERRES, cierres);
};

export const getTurnoActual = (empleado: string): CierreTurno | null => {
  const turnoKey = `${STORAGE_KEYS.TURNO_ACTUAL}_${empleado}`;
  return getFromStorage<CierreTurno | null>(turnoKey, null);
};

export const saveTurnoActual = (empleado: string, turno: CierreTurno | null): void => {
  const turnoKey = `${STORAGE_KEYS.TURNO_ACTUAL}_${empleado}`;
  saveToStorage(turnoKey, turno);
};

// Configuración
export const getConfiguracion = (): Configuracion => {
  return getFromStorage<Configuracion>(STORAGE_KEYS.CONFIGURACION, {
    tarifas: [],
    empleados: EMPLEADOS_DEFAULT,
    ultimaActualizacion: new Date().toISOString(),
  });
};

export const saveConfiguracion = (config: Configuracion): void => {
  config.ultimaActualizacion = new Date().toISOString();
  saveToStorage(STORAGE_KEYS.CONFIGURACION, config);
};

export const getEmpleados = (): string[] => {
  const config = getConfiguracion();
  return config.empleados;
};

export const addEmpleado = (nombre: string): void => {
  const config = getConfiguracion();
  if (!config.empleados.includes(nombre)) {
    config.empleados.push(nombre);
    saveConfiguracion(config);
  }
};
