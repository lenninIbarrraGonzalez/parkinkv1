'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { getVehiculosEnParqueo, getTurnoActual } from '@/lib/storage';
import { formatTime, formatMinutos, calcularMinutosEstancia, formatCurrency } from '@/lib/utils';
import { Vehiculo, CategoriaVehiculo } from '@/lib/types';
import { CATEGORIAS_VEHICULO, CATEGORIA_COLORS } from '@/lib/constants';
import Link from 'next/link';

export default function PorteroDashboard() {
  const [vehiculosEnParqueo, setVehiculosEnParqueo] = useState<Vehiculo[]>([]);
  const [empleadoActual, setEmpleadoActual] = useState('');
  const [turnoActual, setTurnoActual] = useState<any>(null);

  useEffect(() => {
    const empleado = localStorage.getItem('empleado_actual') || '';
    setEmpleadoActual(empleado);
    cargarDatos(empleado);

    const interval = setInterval(() => cargarDatos(empleado), 3000);
    return () => clearInterval(interval);
  }, []);

  const cargarDatos = (empleado: string) => {
    setVehiculosEnParqueo(getVehiculosEnParqueo());
    setTurnoActual(getTurnoActual(empleado));
  };

  const vehiculosMismos = vehiculosEnParqueo.filter((v) => v.empleado === empleadoActual);

  const columns = [
    { key: 'placa', header: 'Placa' },
    {
      key: 'categoria',
      header: 'Categoría',
      render: (value: CategoriaVehiculo) => (
        <Badge className={CATEGORIA_COLORS[value]}>
          {CATEGORIAS_VEHICULO.find((c) => c.value === value)?.label}
        </Badge>
      ),
    },
    {
      key: 'horaEntrada',
      header: 'Hora Entrada',
      render: (value: string) => formatTime(value),
    },
    {
      key: 'tiempoActual',
      header: 'Tiempo en Parqueo',
      render: (_: any, row: Vehiculo) => {
        const minutos = calcularMinutosEstancia(row.fechaEntrada, row.horaEntrada);
        return <span className="font-medium">{formatMinutos(minutos)}</span>;
      },
    },
    {
      key: 'esMensualidad',
      header: 'Tipo',
      render: (value: boolean) => (
        <Badge variant={value ? 'success' : 'warning'}>
          {value ? 'Mensualidad' : 'Por cobrar'}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Portero</h1>
          <p className="text-gray-600 mt-1">Bienvenido, {empleadoActual}</p>
        </div>
        <div className="flex gap-3">
          <Link href="/portero/entrada">
            <Button variant="success">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Registrar Entrada
            </Button>
          </Link>
          <Link href="/portero/salida">
            <Button>Registrar Salida</Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Vehículos en Parqueo"
          value={vehiculosEnParqueo.length}
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
          }
          color="blue"
        />

        <StatCard
          title="Mis Vehículos"
          value={vehiculosMismos.length}
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          }
          color="green"
        />

        <StatCard
          title="Turno Activo"
          value={turnoActual ? 'Abierto' : 'Cerrado'}
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
          color={turnoActual ? 'green' : 'yellow'}
        />

        <StatCard
          title="Ingresos del Turno"
          value={turnoActual ? formatCurrency(turnoActual.totalIngresos) : '$0'}
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
          color="purple"
        />
      </div>

      {/* Info Turno */}
      {turnoActual && (
        <Card title="Información del Turno Actual">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600 mb-1">Hora de Inicio</p>
              <p className="text-lg font-semibold">{formatTime(turnoActual.horaInicio)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Vehículos Atendidos</p>
              <p className="text-lg font-semibold">{turnoActual.vehiculosAtendidos}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Ingresos</p>
              <p className="text-lg font-semibold text-green-600">
                {formatCurrency(turnoActual.totalIngresos)}
              </p>
            </div>
            <div>
              <Link href="/portero/cierre">
                <Button variant="danger" className="w-full">
                  Cerrar Turno
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      )}

      {/* Vehículos en Parqueo */}
      <Card title="Vehículos Actualmente en el Parqueo">
        <Table
          columns={columns}
          data={vehiculosEnParqueo}
          emptyMessage="No hay vehículos en el parqueo"
        />
      </Card>

      {/* Acciones Rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="Acciones Rápidas">
          <div className="space-y-3">
            <Link href="/portero/entrada">
              <Button variant="success" className="w-full justify-start" size="lg">
                <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                  />
                </svg>
                Registrar Entrada de Vehículo
              </Button>
            </Link>
            <Link href="/portero/salida">
              <Button className="w-full justify-start" size="lg">
                <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
                Registrar Salida y Cobro
              </Button>
            </Link>
            <Link href="/portero/mensualidades">
              <Button variant="secondary" className="w-full justify-start" size="lg">
                <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                Gestionar Mensualidades
              </Button>
            </Link>
          </div>
        </Card>

        <Card title="Información">
          <div className="space-y-3 text-sm text-gray-700">
            <div className="flex items-start gap-2">
              <svg
                className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p>Registra las entradas ingresando únicamente la placa del vehículo.</p>
            </div>
            <div className="flex items-start gap-2">
              <svg
                className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p>El sistema calculará automáticamente el monto a cobrar basado en el tiempo.</p>
            </div>
            <div className="flex items-start gap-2">
              <svg
                className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p>Recuerda cerrar tu turno al finalizar el día de trabajo.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
