'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import {
  getVehiculoByPlaca,
  saveVehiculo,
  getTarifaPorCategoria,
  getTurnoActual,
  saveTurnoActual,
} from '@/lib/storage';
import {
  normalizarPlaca,
  getCurrentDate,
  getCurrentTime,
  calcularMinutosEstancia,
  calcularMonto,
  formatCurrency,
  formatMinutos,
  formatDateShort,
  formatTime,
} from '@/lib/utils';
import { Vehiculo } from '@/lib/types';
import { CATEGORIA_COLORS, CATEGORIAS_VEHICULO } from '@/lib/constants';

export default function SalidaPage() {
  const [placa, setPlaca] = useState('');
  const [vehiculoEncontrado, setVehiculoEncontrado] = useState<Vehiculo | null>(null);
  const [montoCalculado, setMontoCalculado] = useState(0);
  const [tiempoEstancia, setTiempoEstancia] = useState(0);
  const [empleadoActual, setEmpleadoActual] = useState('');
  const [alerta, setAlerta] = useState<{ type: 'success' | 'error' | 'warning'; message: string } | null>(null);
  const [procesando, setProcesando] = useState(false);
  const ticketRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const empleado = localStorage.getItem('empleado_actual') || '';
    setEmpleadoActual(empleado);
  }, []);

  useEffect(() => {
    if (placa.length >= 3) {
      buscarVehiculo();
    } else {
      setVehiculoEncontrado(null);
      setMontoCalculado(0);
      setTiempoEstancia(0);
    }
  }, [placa]);

  const buscarVehiculo = () => {
    const placaNormalizada = normalizarPlaca(placa);
    const vehiculo = getVehiculoByPlaca(placaNormalizada);

    if (!vehiculo) {
      setVehiculoEncontrado(null);
      setAlerta({ type: 'error', message: 'Vehículo no encontrado en el parqueo' });
      return;
    }

    setVehiculoEncontrado(vehiculo);
    setAlerta(null);

    // Calcular tiempo y monto si no es mensualidad
    if (!vehiculo.esMensualidad) {
      const minutos = calcularMinutosEstancia(vehiculo.fechaEntrada, vehiculo.horaEntrada);
      setTiempoEstancia(minutos);

      const tarifa = getTarifaPorCategoria(vehiculo.categoria);
      if (tarifa) {
        const monto = calcularMonto(minutos, tarifa);
        setMontoCalculado(monto);
      }
    } else {
      setTiempoEstancia(0);
      setMontoCalculado(0);
    }
  };

  const handleRegistrarSalida = async () => {
    if (!vehiculoEncontrado || !empleadoActual) return;

    setProcesando(true);

    const vehiculoActualizado: Vehiculo = {
      ...vehiculoEncontrado,
      fechaSalida: getCurrentDate(),
      horaSalida: getCurrentTime(),
      monto: montoCalculado,
      tiempoTotal: tiempoEstancia,
      pagado: true,
    };

    // Guardar vehículo actualizado
    saveVehiculo(vehiculoActualizado);

    // Actualizar turno actual
    if (!vehiculoEncontrado.esMensualidad) {
      const turno = getTurnoActual(empleadoActual);
      if (turno && turno.abierto) {
        turno.totalIngresos += montoCalculado;
        turno.vehiculosAtendidos += 1;
        turno.vehiculosPorCategoria[vehiculoEncontrado.categoria] += 1;
        turno.detalleVehiculos.push(vehiculoActualizado.id);
        saveTurnoActual(empleadoActual, turno);
      }
    }

    setAlerta({
      type: 'success',
      message: `Salida registrada exitosamente. ${vehiculoEncontrado.esMensualidad ? 'Mensualidad' : `Monto a cobrar: ${formatCurrency(montoCalculado)}`}`
    });

    // Mostrar ticket (simular impresión)
    setTimeout(() => {
      if (ticketRef.current) {
        ticketRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);

    setProcesando(false);
  };

  const handleNuevaSalida = () => {
    setPlaca('');
    setVehiculoEncontrado(null);
    setMontoCalculado(0);
    setTiempoEstancia(0);
    setAlerta(null);
  };

  const imprimirTicket = () => {
    if (ticketRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write('<html><head><title>Ticket de Parqueo</title>');
        printWindow.document.write('<style>body { font-family: monospace; padding: 20px; }</style>');
        printWindow.document.write('</head><body>');
        printWindow.document.write(ticketRef.current.innerHTML);
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Registrar Salida de Vehículo</h1>
        <p className="text-gray-600 mt-1">Ingresa la placa del vehículo que está saliendo</p>
      </div>

      {/* Alert */}
      {alerta && (
        <Alert type={alerta.type} message={alerta.message} onClose={() => setAlerta(null)} />
      )}

      {/* Formulario de Búsqueda */}
      <Card>
        <div className="space-y-4">
          <Input
            label="Placa del Vehículo"
            value={placa}
            onChange={(e) => setPlaca(e.target.value.toUpperCase())}
            placeholder="ABC123"
            autoFocus
            className="text-2xl font-bold text-center"
            disabled={!!vehiculoEncontrado}
          />

          {!vehiculoEncontrado && (
            <div className="text-center text-sm text-gray-600">
              Ingresa la placa para buscar el vehículo
            </div>
          )}
        </div>
      </Card>

      {/* Información del Vehículo */}
      {vehiculoEncontrado && (
        <>
          <Card title="Información del Vehículo">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">Placa</p>
                <p className="text-2xl font-bold">{vehiculoEncontrado.placa}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Categoría</p>
                <Badge className={`${CATEGORIA_COLORS[vehiculoEncontrado.categoria]} text-lg px-4 py-2`}>
                  {CATEGORIAS_VEHICULO.find((c) => c.value === vehiculoEncontrado.categoria)?.label}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Fecha y Hora de Entrada</p>
                <p className="text-lg font-semibold">
                  {formatDateShort(vehiculoEncontrado.fechaEntrada)} -{' '}
                  {formatTime(vehiculoEncontrado.horaEntrada)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Empleado que Registró</p>
                <p className="text-lg font-semibold">{vehiculoEncontrado.empleado}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Tiempo de Estancia</p>
                <p className="text-2xl font-bold text-blue-600">{formatMinutos(tiempoEstancia)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Tipo</p>
                <Badge variant={vehiculoEncontrado.esMensualidad ? 'success' : 'warning'}>
                  {vehiculoEncontrado.esMensualidad ? 'Mensualidad' : 'Por cobrar'}
                </Badge>
              </div>
            </div>
          </Card>

          {/* Monto a Cobrar */}
          <Card title="Resumen de Cobro">
            <div className="text-center py-8">
              {vehiculoEncontrado.esMensualidad ? (
                <div>
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
                    <svg
                      className="w-10 h-10 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-green-600 mb-2">Mensualidad Activa</h3>
                  <p className="text-gray-600">No se cobra monto adicional</p>
                </div>
              ) : (
                <div>
                  <p className="text-lg text-gray-600 mb-2">Monto Total a Cobrar</p>
                  <p className="text-5xl font-bold text-green-600 mb-4">
                    {formatCurrency(montoCalculado)}
                  </p>
                  <p className="text-sm text-gray-500">
                    Basado en {formatMinutos(tiempoEstancia)} de estancia
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Botones de Acción */}
          {!vehiculoEncontrado.pagado && (
            <div className="flex gap-3">
              <Button
                variant="success"
                size="lg"
                className="flex-1"
                onClick={handleRegistrarSalida}
                disabled={procesando}
              >
                {procesando ? 'Procesando...' : 'Confirmar Salida y Cobro'}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={handleNuevaSalida}
                disabled={procesando}
              >
                Cancelar
              </Button>
            </div>
          )}

          {/* Ticket (mostrado después de registrar) */}
          {vehiculoEncontrado.pagado && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800">Ticket de Salida</h2>
              <div ref={ticketRef} className="bg-gray-50 p-6 rounded-lg font-mono text-sm">
                <div className="text-center mb-4 border-b-2 border-dashed pb-4">
                  <h3 className="text-xl font-bold">PARKINGPRO</h3>
                  <p>Sistema de Parqueadero</p>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Placa:</span>
                    <span className="font-bold">{vehiculoEncontrado.placa}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Categoría:</span>
                    <span>{CATEGORIAS_VEHICULO.find((c) => c.value === vehiculoEncontrado.categoria)?.label}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Entrada:</span>
                    <span>{formatDateShort(vehiculoEncontrado.fechaEntrada)} {formatTime(vehiculoEncontrado.horaEntrada)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Salida:</span>
                    <span>{formatDateShort(vehiculoEncontrado.fechaSalida!)} {formatTime(vehiculoEncontrado.horaSalida!)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tiempo Total:</span>
                    <span>{formatMinutos(tiempoEstancia)}</span>
                  </div>
                  <div className="border-t-2 border-dashed pt-2 mt-2">
                    <div className="flex justify-between text-lg font-bold">
                      <span>TOTAL:</span>
                      <span>{vehiculoEncontrado.esMensualidad ? 'MENSUALIDAD' : formatCurrency(montoCalculado)}</span>
                    </div>
                  </div>
                  <div className="text-center mt-4 pt-4 border-t">
                    <p className="text-xs">Atendido por: {empleadoActual}</p>
                    <p className="text-xs">Gracias por su visita</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <Button variant="primary" className="flex-1" onClick={imprimirTicket}>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                    />
                  </svg>
                  Imprimir Ticket
                </Button>
                <Button variant="success" className="flex-1" onClick={handleNuevaSalida}>
                  Nueva Salida
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
