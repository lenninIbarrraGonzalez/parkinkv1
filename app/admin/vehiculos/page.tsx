'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { getVehiculos, getVehiculosEnParqueo } from '@/lib/storage';
import { formatDateShort, formatTime, formatMinutos, calcularMinutosEstancia } from '@/lib/utils';
import { Vehiculo, CategoriaVehiculo } from '@/lib/types';
import { CATEGORIAS_VEHICULO, CATEGORIA_COLORS } from '@/lib/constants';

export default function VehiculosPage() {
  const [vehiculosEnParqueo, setVehiculosEnParqueo] = useState<Vehiculo[]>([]);
  const [todosVehiculos, setTodosVehiculos] = useState<Vehiculo[]>([]);
  const [filtroPlaca, setFiltroPlaca] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState<string>('todas');
  const [vistaActual, setVistaActual] = useState<'en-parqueo' | 'todos'>('en-parqueo');

  useEffect(() => {
    cargarDatos();
    const interval = setInterval(cargarDatos, 3000);
    return () => clearInterval(interval);
  }, []);

  const cargarDatos = () => {
    setVehiculosEnParqueo(getVehiculosEnParqueo());
    setTodosVehiculos(getVehiculos());
  };

  const vehiculosFiltrados = (vistaActual === 'en-parqueo' ? vehiculosEnParqueo : todosVehiculos)
    .filter((v) => {
      const cumplePlaca = v.placa.toLowerCase().includes(filtroPlaca.toLowerCase());
      const cumpleCategoria = filtroCategoria === 'todas' || v.categoria === filtroCategoria;
      return cumplePlaca && cumpleCategoria;
    })
    .sort((a, b) => new Date(b.fechaEntrada).getTime() - new Date(a.fechaEntrada).getTime());

  const columnsEnParqueo = [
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
      key: 'fechaEntrada',
      header: 'Fecha Entrada',
      render: (value: string) => formatDateShort(value),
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
    { key: 'empleado', header: 'Empleado' },
    {
      key: 'esMensualidad',
      header: 'Tipo',
      render: (value: boolean) => (
        <Badge variant={value ? 'success' : 'primary'}>
          {value ? 'Mensualidad' : 'Por cobrar'}
        </Badge>
      ),
    },
  ];

  const columnsTodos = [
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
      key: 'fechaEntrada',
      header: 'Entrada',
      render: (value: string, row: Vehiculo) => (
        <div>
          <div>{formatDateShort(value)}</div>
          <div className="text-xs text-gray-500">{formatTime(row.horaEntrada)}</div>
        </div>
      ),
    },
    {
      key: 'fechaSalida',
      header: 'Salida',
      render: (value: string | undefined, row: Vehiculo) =>
        value ? (
          <div>
            <div>{formatDateShort(value)}</div>
            <div className="text-xs text-gray-500">{formatTime(row.horaSalida || '')}</div>
          </div>
        ) : (
          <Badge variant="warning">En parqueo</Badge>
        ),
    },
    {
      key: 'tiempoTotal',
      header: 'Tiempo',
      render: (value: number | undefined, row: Vehiculo) => {
        const tiempo = value || calcularMinutosEstancia(row.fechaEntrada, row.horaEntrada);
        return formatMinutos(tiempo);
      },
    },
    { key: 'empleado', header: 'Empleado' },
    {
      key: 'pagado',
      header: 'Estado',
      render: (value: boolean, row: Vehiculo) => {
        if (row.esMensualidad) {
          return <Badge variant="success">Mensualidad</Badge>;
        }
        return value ? (
          <Badge variant="success">Pagado</Badge>
        ) : (
          <Badge variant="warning">Pendiente</Badge>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Vehículos</h1>
          <p className="text-gray-600 mt-1">
            {vistaActual === 'en-parqueo'
              ? `${vehiculosEnParqueo.length} vehículos en parqueo`
              : `${todosVehiculos.length} vehículos totales`}
          </p>
        </div>
        <Button onClick={cargarDatos}>
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Actualizar
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        <button
          onClick={() => setVistaActual('en-parqueo')}
          className={`px-6 py-3 font-medium transition-colors ${
            vistaActual === 'en-parqueo'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Vehículos en Parqueo
        </button>
        <button
          onClick={() => setVistaActual('todos')}
          className={`px-6 py-3 font-medium transition-colors ${
            vistaActual === 'todos'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Todos los Vehículos
        </button>
      </div>

      {/* Filtros */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Buscar por placa"
            placeholder="ABC123..."
            value={filtroPlaca}
            onChange={(e) => setFiltroPlaca(e.target.value)}
          />
          <Select
            label="Filtrar por categoría"
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
            options={[
              { value: 'todas', label: 'Todas las categorías' },
              ...CATEGORIAS_VEHICULO,
            ]}
          />
        </div>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={vistaActual === 'en-parqueo' ? columnsEnParqueo : columnsTodos}
          data={vehiculosFiltrados}
          emptyMessage={
            vistaActual === 'en-parqueo'
              ? 'No hay vehículos en el parqueo'
              : 'No hay vehículos registrados'
          }
        />
      </Card>
    </div>
  );
}
