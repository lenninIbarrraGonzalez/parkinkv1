'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { getMensualidades, getMensualidadByPlaca } from '@/lib/storage';
import { formatCurrency, formatDateShort } from '@/lib/utils';
import { Mensualidad, CategoriaVehiculo } from '@/lib/types';
import { CATEGORIAS_VEHICULO, CATEGORIA_COLORS } from '@/lib/constants';
import Link from 'next/link';

export default function MensualidadesPorteroPage() {
  const [mensualidades, setMensualidades] = useState<Mensualidad[]>([]);
  const [busquedaPlaca, setBusquedaPlaca] = useState('');
  const [mensualidadBuscada, setMensualidadBuscada] = useState<Mensualidad | null>(null);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = () => {
    setMensualidades(getMensualidades());
  };

  const buscarPorPlaca = () => {
    if (!busquedaPlaca) return;
    const mensualidad = getMensualidadByPlaca(busquedaPlaca);
    setMensualidadBuscada(mensualidad);
  };

  const mensualidadesActivas = mensualidades.filter((m) => {
    const ahora = new Date();
    const fechaFin = new Date(m.fechaFin);
    return m.activa && fechaFin >= ahora;
  });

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
      key: 'fechaInicio',
      header: 'Fecha Inicio',
      render: (value: string) => formatDateShort(value),
    },
    {
      key: 'fechaFin',
      header: 'Fecha Fin',
      render: (value: string) => formatDateShort(value),
    },
    {
      key: 'monto',
      header: 'Monto',
      render: (value: number) => (
        <span className="font-semibold text-green-600">{formatCurrency(value)}</span>
      ),
    },
    {
      key: 'activa',
      header: 'Estado',
      render: (value: boolean) => (
        <Badge variant={value ? 'success' : 'warning'}>
          {value ? 'Activa' : 'Inactiva'}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Consultar Mensualidades</h1>
          <p className="text-gray-600 mt-1">{mensualidadesActivas.length} mensualidades activas</p>
        </div>
        <div className="text-sm text-gray-600">
          <p>Para registrar nuevas mensualidades,</p>
          <p>contacta al administrador</p>
        </div>
      </div>

      {/* Búsqueda Rápida */}
      <Card title="Búsqueda Rápida por Placa">
        <div className="flex gap-3">
          <Input
            placeholder="Ingresa la placa (ABC123)"
            value={busquedaPlaca}
            onChange={(e) => {
              setBusquedaPlaca(e.target.value.toUpperCase());
              if (!e.target.value) setMensualidadBuscada(null);
            }}
            onKeyPress={(e) => e.key === 'Enter' && buscarPorPlaca()}
          />
          <Button onClick={buscarPorPlaca}>Buscar</Button>
        </div>

        {mensualidadBuscada && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <svg
                className="w-6 h-6 text-green-600"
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
              <h4 className="font-bold text-green-900">Mensualidad Encontrada</h4>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-gray-600">Placa:</p>
                <p className="font-semibold text-lg">{mensualidadBuscada.placa}</p>
              </div>
              <div>
                <p className="text-gray-600">Categoría:</p>
                <Badge className={CATEGORIA_COLORS[mensualidadBuscada.categoria]}>
                  {CATEGORIAS_VEHICULO.find((c) => c.value === mensualidadBuscada.categoria)?.label}
                </Badge>
              </div>
              <div>
                <p className="text-gray-600">Válida hasta:</p>
                <p className="font-semibold">{formatDateShort(mensualidadBuscada.fechaFin)}</p>
              </div>
              <div>
                <p className="text-gray-600">Estado:</p>
                <Badge variant="success">ACTIVA</Badge>
              </div>
            </div>
            <p className="text-xs text-green-700 mt-3">
              Este vehículo puede entrar y salir sin pago adicional
            </p>
          </div>
        )}

        {busquedaPlaca && !mensualidadBuscada && busquedaPlaca.length >= 3 && (
          <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-800">
              No se encontró mensualidad activa para la placa <strong>{busquedaPlaca}</strong>
            </p>
          </div>
        )}
      </Card>

      {/* Lista de Mensualidades Activas */}
      <Card title="Todas las Mensualidades Activas">
        <Table
          columns={columns}
          data={mensualidadesActivas}
          emptyMessage="No hay mensualidades activas"
        />
      </Card>

      {/* Información */}
      <Card title="Información">
        <div className="space-y-2 text-sm text-gray-700">
          <p><strong>Vehículos con mensualidad:</strong> No requieren pago al salir del parqueadero</p>
          <p><strong>Verificación:</strong> El sistema verifica automáticamente las mensualidades al registrar entrada/salida</p>
          <p><strong>Registro de mensualidades:</strong> Solo el administrador puede crear o modificar mensualidades</p>
        </div>
      </Card>
    </div>
  );
}
