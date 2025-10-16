'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import {
  getTurnoActual,
  saveTurnoActual,
  saveCierre,
  getVehiculos,
} from '@/lib/storage';
import {
  formatCurrency,
  formatTime,
  getCurrentTime,
  getCurrentDate,
  calcularCierreTurno,
} from '@/lib/utils';
import { CierreTurno } from '@/lib/types';
import { CATEGORIAS_VEHICULO } from '@/lib/constants';

export default function CierreTurnoPage() {
  const [empleadoActual, setEmpleadoActual] = useState('');
  const [turnoActual, setTurnoActual] = useState<CierreTurno | null>(null);
  const [alerta, setAlerta] = useState<{ type: 'success' | 'error' | 'warning'; message: string } | null>(null);
  const [confirmando, setConfirmando] = useState(false);

  useEffect(() => {
    const empleado = localStorage.getItem('empleado_actual') || '';
    setEmpleadoActual(empleado);
    cargarTurno(empleado);
  }, []);

  const cargarTurno = (empleado: string) => {
    const turno = getTurnoActual(empleado);
    setTurnoActual(turno);
  };

  const handleCerrarTurno = () => {
    if (!turnoActual || !empleadoActual) return;

    // Recalcular totales actualizados
    const vehiculos = getVehiculos();
    const datosActualizados = calcularCierreTurno(vehiculos, empleadoActual, turnoActual.horaInicio);

    const cierreFinal: CierreTurno = {
      ...turnoActual,
      ...datosActualizados,
      horaFin: getCurrentTime(),
      abierto: false,
    };

    // Guardar cierre
    saveCierre(cierreFinal);

    // Cerrar turno actual
    saveTurnoActual(empleadoActual, null);

    setAlerta({
      type: 'success',
      message: 'Turno cerrado exitosamente. Puedes imprimir el reporte.'
    });

    setTurnoActual(cierreFinal);
    setConfirmando(false);
  };

  const handleImprimirReporte = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow && turnoActual) {
      printWindow.document.write('<html><head><title>Reporte de Cierre de Turno</title>');
      printWindow.document.write('<style>');
      printWindow.document.write('body { font-family: Arial, sans-serif; padding: 20px; }');
      printWindow.document.write('h1 { text-align: center; }');
      printWindow.document.write('table { width: 100%; border-collapse: collapse; margin-top: 20px; }');
      printWindow.document.write('th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }');
      printWindow.document.write('th { background-color: #f2f2f2; }');
      printWindow.document.write('.total { font-size: 20px; font-weight: bold; margin-top: 20px; }');
      printWindow.document.write('</style></head><body>');
      printWindow.document.write('<h1>REPORTE DE CIERRE DE TURNO</h1>');
      printWindow.document.write('<h2>ParkingPro</h2>');
      printWindow.document.write(`<p><strong>Empleado:</strong> ${turnoActual.empleado}</p>`);
      printWindow.document.write(`<p><strong>Fecha:</strong> ${getCurrentDate()}</p>`);
      printWindow.document.write(`<p><strong>Hora Inicio:</strong> ${formatTime(turnoActual.horaInicio)}</p>`);
      printWindow.document.write(`<p><strong>Hora Fin:</strong> ${formatTime(turnoActual.horaFin)}</p>`);
      printWindow.document.write('<table>');
      printWindow.document.write('<tr><th>Categoría</th><th>Cantidad</th></tr>');
      Object.entries(turnoActual.vehiculosPorCategoria).forEach(([cat, count]) => {
        const label = CATEGORIAS_VEHICULO.find((c) => c.value === cat)?.label;
        printWindow.document.write(`<tr><td>${label}</td><td>${count}</td></tr>`);
      });
      printWindow.document.write('</table>');
      printWindow.document.write(`<p class="total">TOTAL VEHÍCULOS: ${turnoActual.vehiculosAtendidos}</p>`);
      printWindow.document.write(`<p class="total">TOTAL INGRESOS: ${formatCurrency(turnoActual.totalIngresos)}</p>`);
      printWindow.document.write('<p style="margin-top: 40px; text-align: center;">Firma: _____________________</p>');
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.print();
    }
  };

  if (!turnoActual) {
    return (
      <div className="max-w-2xl mx-auto mt-12">
        <Card>
          <div className="text-center py-12">
            <svg
              className="w-16 h-16 text-gray-400 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No hay turno activo</h2>
            <p className="text-gray-600 mb-6">
              Registra una entrada de vehículo para iniciar un turno automáticamente
            </p>
            <Button variant="primary" onClick={() => window.location.href = '/portero/entrada'}>
              Ir a Registrar Entrada
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Cierre de Turno</h1>
        <p className="text-gray-600 mt-1">Revisa y cierra tu turno de trabajo</p>
      </div>

      {/* Alert */}
      {alerta && (
        <Alert type={alerta.type} message={alerta.message} onClose={() => setAlerta(null)} />
      )}

      {/* Información del Turno */}
      <Card title="Información del Turno">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-sm text-gray-600 mb-1">Empleado</p>
            <p className="text-lg font-semibold">{turnoActual.empleado}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Fecha</p>
            <p className="text-lg font-semibold">{getCurrentDate()}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Hora Inicio</p>
            <p className="text-lg font-semibold">{formatTime(turnoActual.horaInicio)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Hora Actual</p>
            <p className="text-lg font-semibold">{getCurrentTime()}</p>
          </div>
        </div>
      </Card>

      {/* Resumen de Vehículos */}
      <Card title="Resumen de Vehículos Atendidos">
        <div className="space-y-3">
          {Object.entries(turnoActual.vehiculosPorCategoria).map(([categoria, cantidad]) => {
            const categoriaLabel = CATEGORIAS_VEHICULO.find((c) => c.value === categoria)?.label;
            return (
              <div key={categoria} className="flex items-center justify-between bg-gray-50 rounded-lg p-4">
                <span className="font-medium capitalize">{categoriaLabel}</span>
                <Badge variant="info">{cantidad} vehículos</Badge>
              </div>
            );
          })}
        </div>
        <div className="mt-6 pt-6 border-t">
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold">Total Vehículos:</span>
            <span className="text-3xl font-bold text-blue-600">{turnoActual.vehiculosAtendidos}</span>
          </div>
        </div>
      </Card>

      {/* Total de Ingresos */}
      <Card title="Total de Ingresos">
        <div className="text-center py-8">
          <p className="text-gray-600 mb-2">Ingresos del Turno</p>
          <p className="text-5xl font-bold text-green-600">{formatCurrency(turnoActual.totalIngresos)}</p>
        </div>
      </Card>

      {/* Botones de Acción */}
      {turnoActual.abierto && !confirmando && (
        <div className="flex gap-3">
          <Button
            variant="danger"
            size="lg"
            className="flex-1"
            onClick={() => setConfirmando(true)}
          >
            Cerrar Turno
          </Button>
        </div>
      )}

      {confirmando && (
        <Card>
          <div className="text-center">
            <h3 className="text-xl font-bold text-red-600 mb-4">¿Confirmar Cierre de Turno?</h3>
            <p className="text-gray-700 mb-6">
              Esta acción cerrará tu turno actual y no podrás modificarlo después.
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="danger" onClick={handleCerrarTurno}>
                Sí, Cerrar Turno
              </Button>
              <Button variant="secondary" onClick={() => setConfirmando(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        </Card>
      )}

      {!turnoActual.abierto && (
        <div className="flex gap-3">
          <Button variant="primary" size="lg" className="flex-1" onClick={handleImprimirReporte}>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
              />
            </svg>
            Imprimir Reporte
          </Button>
          <Button variant="success" size="lg" onClick={() => window.location.href = '/portero'}>
            Ir al Dashboard
          </Button>
        </div>
      )}
    </div>
  );
}
