'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Table } from '@/components/ui/Table';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  getVehiculos,
  getMensualidades,
  getCierres,
} from '@/lib/storage';
import {
  formatCurrency,
  formatDateShort,
  formatTime,
  formatMinutos,
  calcularTotalesReporte,
  filtrarVehiculos,
  exportarCSV,
  getCurrentDate,
} from '@/lib/utils';
import { CategoriaVehiculo, FiltrosReporte } from '@/lib/types';
import { CATEGORIAS_VEHICULO, CATEGORIA_COLORS } from '@/lib/constants';

export default function AdminDashboard() {
  const [vehiculos, setVehiculos] = useState<any[]>([]);
  const [filtros, setFiltros] = useState<FiltrosReporte>({
    fechaInicio: getCurrentDate(),
    fechaFin: getCurrentDate(),
    categoria: 'todas',
  });
  const [totales, setTotales] = useState<any>(null);
  const [ultimaActualizacion, setUltimaActualizacion] = useState(new Date());

  useEffect(() => {
    cargarDatos();
    // Actualizar cada 5 segundos
    const interval = setInterval(() => {
      cargarDatos();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    calcularTotales();
  }, [vehiculos, filtros]);

  const cargarDatos = () => {
    const todosVehiculos = getVehiculos();
    setVehiculos(todosVehiculos);
    setUltimaActualizacion(new Date());
  };

  const calcularTotales = () => {
    const vehiculosFiltrados = filtrarVehiculos(vehiculos, filtros);
    const totalesCalculados = calcularTotalesReporte(vehiculosFiltrados);
    setTotales(totalesCalculados);
  };

  const vehiculosEnParqueo = vehiculos.filter((v) => !v.fechaSalida).length;
  const mensualidadesActivas = getMensualidades().filter((m) => m.activa).length;

  const handleExportar = () => {
    const vehiculosFiltrados = filtrarVehiculos(vehiculos, filtros).map((v) => ({
      Placa: v.placa,
      Categoria: v.categoria,
      Fecha_Entrada: formatDateShort(v.fechaEntrada),
      Hora_Entrada: v.horaEntrada,
      Fecha_Salida: v.fechaSalida ? formatDateShort(v.fechaSalida) : 'En parqueo',
      Hora_Salida: v.horaSalida || '-',
      Empleado: v.empleado,
      Mensualidad: v.esMensualidad ? 'Sí' : 'No',
      Monto: v.monto ? formatCurrency(v.monto) : '-',
      Tiempo_Total: v.tiempoTotal ? formatMinutos(v.tiempoTotal) : '-',
    }));

    exportarCSV(vehiculosFiltrados, `reporte-${filtros.fechaInicio}-${filtros.fechaFin}`);
  };

  // Preparar datos de vehículos monetizados para la tabla
  const vehiculosMonetizados = vehiculos
    .filter((v) => v.pagado && v.monto)
    .sort((a, b) => new Date(b.fechaSalida || 0).getTime() - new Date(a.fechaSalida || 0).getTime())
    .slice(0, 10);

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
      key: 'fechaSalida',
      header: 'Fecha',
      render: (value: string) => formatDateShort(value),
    },
    {
      key: 'tiempoTotal',
      header: 'Tiempo',
      render: (value: number) => formatMinutos(value),
    },
    {
      key: 'monto',
      header: 'Monto',
      render: (value: number) => (
        <span className="font-semibold text-green-600">{formatCurrency(value)}</span>
      ),
    },
    { key: 'empleado', header: 'Empleado' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Administrador</h1>
          <p className="text-gray-600 mt-1">
            Última actualización: {ultimaActualizacion.toLocaleTimeString('es-CO')}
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Ingresos Totales"
          value={totales ? formatCurrency(totales.totalIngresos) : '$0'}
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
          color="green"
        />

        <StatCard
          title="Vehículos en Parqueo"
          value={vehiculosEnParqueo}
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
          title="Vehículos Atendidos"
          value={totales ? totales.vehiculosAtendidos : 0}
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          }
          color="purple"
        />

        <StatCard
          title="Mensualidades Activas"
          value={mensualidadesActivas}
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          }
          color="yellow"
        />
      </div>

      {/* Filtros */}
      <Card title="Filtros de Reportes">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Input
            type="date"
            label="Fecha Inicio"
            value={filtros.fechaInicio}
            onChange={(e) => setFiltros({ ...filtros, fechaInicio: e.target.value })}
          />
          <Input
            type="date"
            label="Fecha Fin"
            value={filtros.fechaFin}
            onChange={(e) => setFiltros({ ...filtros, fechaFin: e.target.value })}
          />
          <Select
            label="Categoría"
            value={filtros.categoria || 'todas'}
            onChange={(e) =>
              setFiltros({
                ...filtros,
                categoria: e.target.value as CategoriaVehiculo | 'todas',
              })
            }
            options={[
              { value: 'todas', label: 'Todas las categorías' },
              ...CATEGORIAS_VEHICULO,
            ]}
          />
          <div className="flex items-end">
            <Button onClick={handleExportar} variant="success" className="w-full">
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Exportar CSV
            </Button>
          </div>
        </div>
      </Card>

      {/* Ingresos por Categoría */}
      {totales && (
        <Card title="Ingresos por Categoría">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {CATEGORIAS_VEHICULO.map((cat) => (
              <div key={cat.value} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">{cat.label}</span>
                  <Badge className={CATEGORIA_COLORS[cat.value]}>
                    {totales.vehiculosPorCategoria[cat.value]}
                  </Badge>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(totales.ingresosPorCategoria[cat.value] || 0)}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Últimos Vehículos Monetizados */}
      <Card title="Últimos Vehículos Monetizados">
        <Table
          columns={columns}
          data={vehiculosMonetizados}
          emptyMessage="No hay vehículos monetizados en este período"
        />
      </Card>
    </div>
  );
}
