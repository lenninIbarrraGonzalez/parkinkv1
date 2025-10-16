'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { getCierres, getEmpleados, getVehiculos } from '@/lib/storage';
import { formatCurrency, formatDateShort, formatTime } from '@/lib/utils';
import { CierreTurno } from '@/lib/types';

export default function CierresPage() {
  const [cierres, setCierres] = useState<CierreTurno[]>([]);
  const [empleados, setEmpleados] = useState<string[]>([]);
  const [filtroEmpleado, setFiltroEmpleado] = useState('todos');
  const [filtroFecha, setFiltroFecha] = useState('');

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = () => {
    setCierres(getCierres());
    setEmpleados(getEmpleados());
  };

  const cierresFiltrados = cierres
    .filter((c) => {
      const cumpleEmpleado = filtroEmpleado === 'todos' || c.empleado === filtroEmpleado;
      const cumpleFecha = !filtroFecha || c.fecha === filtroFecha;
      return cumpleEmpleado && cumpleFecha;
    })
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

  const columns = [
    {
      key: 'fecha',
      header: 'Fecha',
      render: (value: string) => formatDateShort(value),
    },
    { key: 'empleado', header: 'Empleado' },
    {
      key: 'horario',
      header: 'Horario',
      render: (_: any, row: CierreTurno) => (
        <div className="text-sm">
          {formatTime(row.horaInicio)} - {formatTime(row.horaFin)}
        </div>
      ),
    },
    {
      key: 'vehiculosAtendidos',
      header: 'Vehículos',
      render: (value: number) => <Badge variant="info">{value}</Badge>,
    },
    {
      key: 'totalIngresos',
      header: 'Total Ingresos',
      render: (value: number) => (
        <span className="font-semibold text-green-600">{formatCurrency(value)}</span>
      ),
    },
    {
      key: 'detalleCategories',
      header: 'Por Categoría',
      render: (_: any, row: CierreTurno) => (
        <div className="text-xs space-y-1">
          {Object.entries(row.vehiculosPorCategoria).map(([cat, count]) =>
            count > 0 ? (
              <div key={cat}>
                <span className="capitalize">{cat}</span>: {count}
              </div>
            ) : null
          )}
        </div>
      ),
    },
    {
      key: 'abierto',
      header: 'Estado',
      render: (value: boolean) =>
        value ? (
          <Badge variant="warning">Abierto</Badge>
        ) : (
          <Badge variant="success">Cerrado</Badge>
        ),
    },
  ];

  const totalIngresos = cierresFiltrados.reduce((sum, c) => sum + c.totalIngresos, 0);
  const totalVehiculos = cierresFiltrados.reduce((sum, c) => sum + c.vehiculosAtendidos, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Cierres de Turno</h1>
          <p className="text-gray-600 mt-1">{cierres.length} cierres registrados</p>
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

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-1">Total Cierres</p>
            <p className="text-3xl font-bold text-blue-600">{cierresFiltrados.length}</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-1">Total Vehículos</p>
            <p className="text-3xl font-bold text-purple-600">{totalVehiculos}</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-1">Total Ingresos</p>
            <p className="text-3xl font-bold text-green-600">{formatCurrency(totalIngresos)}</p>
          </div>
        </Card>
      </div>

      {/* Filtros */}
      <Card title="Filtros">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Filtrar por empleado"
            value={filtroEmpleado}
            onChange={(e) => setFiltroEmpleado(e.target.value)}
            options={[
              { value: 'todos', label: 'Todos los empleados' },
              ...empleados.map((e) => ({ value: e, label: e })),
            ]}
          />
          <Input
            type="date"
            label="Filtrar por fecha"
            value={filtroFecha}
            onChange={(e) => setFiltroFecha(e.target.value)}
          />
        </div>
      </Card>

      {/* Table */}
      <Card title="Historial de Cierres">
        <Table
          columns={columns}
          data={cierresFiltrados}
          emptyMessage="No hay cierres registrados"
        />
      </Card>
    </div>
  );
}
