import { Vehiculo, Tarifa, CierreTurno, FiltrosReporte } from './types';

// Formatear moneda en pesos colombianos
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Formatear fecha
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// Formatear fecha corta
export const formatDateShort = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

// Formatear hora
export const formatTime = (timeString: string): string => {
  return timeString;
};

// Obtener fecha actual en formato ISO
export const getCurrentDate = (): string => {
  return new Date().toISOString().split('T')[0];
};

// Obtener hora actual en formato HH:mm
export const getCurrentTime = (): string => {
  const now = new Date();
  return now.toTimeString().slice(0, 5);
};

// Calcular diferencia de tiempo en minutos
export const calcularMinutosEstancia = (
  fechaEntrada: string,
  horaEntrada: string,
  fechaSalida?: string,
  horaSalida?: string
): number => {
  const entrada = new Date(`${fechaEntrada}T${horaEntrada}`);
  const salida = fechaSalida && horaSalida
    ? new Date(`${fechaSalida}T${horaSalida}`)
    : new Date();

  const diffMs = salida.getTime() - entrada.getTime();
  const diffMinutos = Math.ceil(diffMs / (1000 * 60));

  return diffMinutos > 0 ? diffMinutos : 0;
};

// Calcular monto a cobrar basado en tarifa
export const calcularMonto = (
  minutosEstancia: number,
  tarifa: Tarifa
): number => {
  if (minutosEstancia <= 0) return 0;

  // Calcular número de fracciones (redondear hacia arriba)
  const fracciones = Math.ceil(minutosEstancia / tarifa.tiempoFraccion);

  return fracciones * tarifa.valorFraccion;
};

// Formatear minutos a formato legible (ej: "2h 30m")
export const formatMinutos = (minutos: number): string => {
  if (minutos < 60) {
    return `${minutos}m`;
  }

  const horas = Math.floor(minutos / 60);
  const mins = minutos % 60;

  if (mins === 0) {
    return `${horas}h`;
  }

  return `${horas}h ${mins}m`;
};

// Validar placa (formato colombiano básico)
export const validarPlaca = (placa: string): boolean => {
  if (!placa || placa.length < 5 || placa.length > 7) {
    return false;
  }

  // Formato básico: letras y números
  const regex = /^[A-Z0-9]+$/i;
  return regex.test(placa);
};

// Normalizar placa (mayúsculas, sin espacios)
export const normalizarPlaca = (placa: string): string => {
  return placa.toUpperCase().trim().replace(/\s+/g, '');
};

// Generar ID único
export const generarId = (prefix: string = ''): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 9);
  return `${prefix}${timestamp}-${random}`;
};

// Filtrar vehículos por fechas y categoría
export const filtrarVehiculos = (
  vehiculos: Vehiculo[],
  filtros: FiltrosReporte
): Vehiculo[] => {
  return vehiculos.filter((vehiculo) => {
    // Filtro por fecha de entrada
    if (filtros.fechaInicio) {
      const fechaEntrada = new Date(vehiculo.fechaEntrada);
      const fechaInicio = new Date(filtros.fechaInicio);
      if (fechaEntrada < fechaInicio) return false;
    }

    if (filtros.fechaFin) {
      const fechaEntrada = new Date(vehiculo.fechaEntrada);
      const fechaFin = new Date(filtros.fechaFin);
      fechaFin.setHours(23, 59, 59); // Incluir todo el día
      if (fechaEntrada > fechaFin) return false;
    }

    // Filtro por categoría
    if (filtros.categoria && filtros.categoria !== 'todas') {
      if (vehiculo.categoria !== filtros.categoria) return false;
    }

    // Filtro por empleado
    if (filtros.empleado && filtros.empleado !== 'todos') {
      if (vehiculo.empleado !== filtros.empleado) return false;
    }

    return true;
  });
};

// Calcular totales para reporte
export const calcularTotalesReporte = (vehiculos: Vehiculo[]) => {
  const totales = {
    totalIngresos: 0,
    vehiculosAtendidos: 0,
    vehiculosPorCategoria: {
      carro: 0,
      moto: 0,
      bicicleta: 0,
      otro: 0,
    },
    ingresosPorCategoria: {
      carro: 0,
      moto: 0,
      bicicleta: 0,
      otro: 0,
    },
    mensualidades: 0,
  };

  vehiculos.forEach((vehiculo) => {
    if (vehiculo.pagado && vehiculo.monto) {
      totales.totalIngresos += vehiculo.monto;
      totales.vehiculosAtendidos += 1;
      totales.vehiculosPorCategoria[vehiculo.categoria] += 1;
      totales.ingresosPorCategoria[vehiculo.categoria] += vehiculo.monto;

      if (vehiculo.esMensualidad) {
        totales.mensualidades += 1;
      }
    }
  });

  return totales;
};

// Calcular datos para cierre de turno
export const calcularCierreTurno = (
  vehiculos: Vehiculo[],
  empleado: string,
  horaInicio: string
): Omit<CierreTurno, 'id' | 'abierto'> => {
  const ahora = new Date();
  const fechaHoy = getCurrentDate();

  // Filtrar vehículos del turno actual
  const vehiculosTurno = vehiculos.filter((v) => {
    if (v.empleado !== empleado || !v.pagado) return false;

    // Verificar que el vehículo fue atendido en este turno
    const horaSalida = v.horaSalida || getCurrentTime();
    return v.fechaEntrada === fechaHoy && horaSalida >= horaInicio;
  });

  const totales = calcularTotalesReporte(vehiculosTurno);

  return {
    empleado,
    fecha: fechaHoy,
    horaInicio,
    horaFin: getCurrentTime(),
    totalIngresos: totales.totalIngresos,
    vehiculosAtendidos: totales.vehiculosAtendidos,
    vehiculosPorCategoria: totales.vehiculosPorCategoria,
    detalleVehiculos: vehiculosTurno.map((v) => v.id),
  };
};

// Exportar a CSV
export const exportarCSV = (data: any[], filename: string): void => {
  if (data.length === 0) {
    alert('No hay datos para exportar');
    return;
  }

  // Obtener las columnas del primer objeto
  const headers = Object.keys(data[0]);

  // Crear filas CSV
  const csvRows = [
    headers.join(','), // Header
    ...data.map((row) =>
      headers
        .map((header) => {
          const value = row[header];
          // Escapar valores que contienen comas
          return typeof value === 'string' && value.includes(',')
            ? `"${value}"`
            : value;
        })
        .join(',')
    ),
  ];

  // Crear blob y descargar
  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Validar rango de fechas
export const validarRangoFechas = (
  fechaInicio: string,
  fechaFin: string
): boolean => {
  if (!fechaInicio || !fechaFin) return true;

  const inicio = new Date(fechaInicio);
  const fin = new Date(fechaFin);

  return inicio <= fin;
};
