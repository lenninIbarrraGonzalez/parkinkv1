'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import {
  saveVehiculo,
  getVehiculoByPlaca,
  getMensualidadByPlaca,
  getTurnoActual,
  saveTurnoActual,
} from '@/lib/storage';
import {
  validarPlaca,
  normalizarPlaca,
  generarId,
  getCurrentDate,
  getCurrentTime,
} from '@/lib/utils';
import { Vehiculo, CategoriaVehiculo, CierreTurno } from '@/lib/types';
import { CATEGORIAS_VEHICULO } from '@/lib/constants';

export default function EntradaPage() {
  const [placa, setPlaca] = useState('');
  const [categoria, setCategoria] = useState<CategoriaVehiculo>('carro');
  const [empleadoActual, setEmpleadoActual] = useState('');
  const [alerta, setAlerta] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [vehiculoEncontrado, setVehiculoEncontrado] = useState<any>(null);
  const [mensualidadActiva, setMensualidadActiva] = useState<any>(null);

  useEffect(() => {
    const empleado = localStorage.getItem('empleado_actual') || '';
    setEmpleadoActual(empleado);

    // Verificar o crear turno
    let turno = getTurnoActual(empleado);
    if (!turno && empleado) {
      turno = {
        id: generarId('turno-'),
        empleado,
        fecha: getCurrentDate(),
        horaInicio: getCurrentTime(),
        horaFin: '',
        totalIngresos: 0,
        vehiculosAtendidos: 0,
        vehiculosPorCategoria: { carro: 0, moto: 0, bicicleta: 0, otro: 0 },
        detalleVehiculos: [],
        abierto: true,
      };
      saveTurnoActual(empleado, turno);
    }
  }, []);

  useEffect(() => {
    if (placa.length >= 3) {
      verificarPlaca();
    } else {
      setVehiculoEncontrado(null);
      setMensualidadActiva(null);
    }
  }, [placa]);

  const verificarPlaca = () => {
    const placaNormalizada = normalizarPlaca(placa);

    // Verificar si el vehículo ya está en el parqueo
    const vehiculoExistente = getVehiculoByPlaca(placaNormalizada);
    if (vehiculoExistente) {
      setVehiculoEncontrado(vehiculoExistente);
      return;
    }

    // Verificar si tiene mensualidad activa
    const mensualidad = getMensualidadByPlaca(placaNormalizada);
    if (mensualidad) {
      setMensualidadActiva(mensualidad);
      setCategoria(mensualidad.categoria);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!empleadoActual) {
      setAlerta({ type: 'error', message: 'Por favor selecciona un empleado' });
      return;
    }

    const placaNormalizada = normalizarPlaca(placa);

    if (!validarPlaca(placaNormalizada)) {
      setAlerta({ type: 'error', message: 'Formato de placa inválido' });
      return;
    }

    if (vehiculoEncontrado) {
      setAlerta({ type: 'error', message: 'Este vehículo ya está en el parqueo' });
      return;
    }

    // Crear nuevo registro de entrada
    const nuevoVehiculo: Vehiculo = {
      id: generarId('veh-'),
      placa: placaNormalizada,
      categoria,
      fechaEntrada: getCurrentDate(),
      horaEntrada: getCurrentTime(),
      empleado: empleadoActual,
      esMensualidad: !!mensualidadActiva,
      mensualidadId: mensualidadActiva?.id,
      pagado: !!mensualidadActiva, // Si tiene mensualidad, ya está pagado
    };

    saveVehiculo(nuevoVehiculo);
    setAlerta({
      type: 'success',
      message: `Vehículo ${placaNormalizada} registrado exitosamente${mensualidadActiva ? ' (Mensualidad activa)' : ''}`
    });

    // Limpiar formulario
    resetForm();
  };

  const resetForm = () => {
    setPlaca('');
    setCategoria('carro');
    setVehiculoEncontrado(null);
    setMensualidadActiva(null);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Registrar Entrada de Vehículo</h1>
        <p className="text-gray-600 mt-1">Ingresa la placa del vehículo que está entrando</p>
      </div>

      {/* Alert */}
      {alerta && (
        <Alert type={alerta.type} message={alerta.message} onClose={() => setAlerta(null)} />
      )}

      {/* Warning si vehículo ya está */}
      {vehiculoEncontrado && (
        <Alert
          type="error"
          message={`El vehículo ${vehiculoEncontrado.placa} ya está en el parqueo desde las ${vehiculoEncontrado.horaEntrada}`}
        />
      )}

      {/* Info si tiene mensualidad */}
      {mensualidadActiva && !vehiculoEncontrado && (
        <Alert
          type="info"
          message={`Este vehículo tiene mensualidad activa hasta el ${new Date(mensualidadActiva.fechaFin).toLocaleDateString()}`}
        />
      )}

      {/* Form */}
      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <Input
              label="Placa del Vehículo"
              value={placa}
              onChange={(e) => setPlaca(e.target.value.toUpperCase())}
              placeholder="ABC123"
              required
              autoFocus
              className="text-2xl font-bold text-center"
            />

            <Select
              label="Categoría del Vehículo"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value as CategoriaVehiculo)}
              options={CATEGORIAS_VEHICULO}
              disabled={!!mensualidadActiva}
            />

            {mensualidadActiva && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <svg
                    className="w-5 h-5 text-green-600"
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
                  <span className="font-semibold text-green-800">Mensualidad Activa</span>
                </div>
                <p className="text-sm text-green-700">
                  Este vehículo no requiere pago adicional
                </p>
              </div>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-2">Información:</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• La fecha y hora se registrarán automáticamente</li>
                <li>• El empleado registrado: <strong>{empleadoActual}</strong></li>
                <li>• Verifica que la categoría sea correcta antes de registrar</li>
              </ul>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              type="submit"
              variant="success"
              size="lg"
              className="flex-1"
              disabled={!placa || !!vehiculoEncontrado}
            >
              <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Registrar Entrada
            </Button>
            <Button type="button" variant="secondary" size="lg" onClick={resetForm}>
              Limpiar
            </Button>
          </div>
        </form>
      </Card>

      {/* Instrucciones */}
      <Card title="Instrucciones">
        <div className="space-y-2 text-sm text-gray-700">
          <p><strong>1.</strong> Ingresa la placa del vehículo en el campo de texto</p>
          <p><strong>2.</strong> Selecciona la categoría correcta del vehículo</p>
          <p><strong>3.</strong> El sistema verificará automáticamente si tiene mensualidad activa</p>
          <p><strong>4.</strong> Haz clic en "Registrar Entrada" para completar el registro</p>
          <p className="text-xs text-gray-500 mt-3">
            <strong>Nota:</strong> Si el vehículo ya está en el parqueo, no podrás registrarlo nuevamente hasta que se registre su salida.
          </p>
        </div>
      </Card>
    </div>
  );
}
