'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { getConfiguracion, saveConfiguracion, saveTarifa } from '@/lib/storage';
import { formatCurrency } from '@/lib/utils';
import { Tarifa, CategoriaVehiculo, Configuracion } from '@/lib/types';
import { CATEGORIAS_VEHICULO } from '@/lib/constants';

export default function ConfiguracionPage() {
  const [config, setConfig] = useState<Configuracion | null>(null);
  const [tarifas, setTarifas] = useState<Tarifa[]>([]);
  const [alerta, setAlerta] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [nuevoEmpleado, setNuevoEmpleado] = useState('');

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = () => {
    const configuracion = getConfiguracion();
    setConfig(configuracion);
    setTarifas(configuracion.tarifas);
  };

  const handleUpdateTarifa = (tarifa: Tarifa) => {
    saveTarifa(tarifa);
    setAlerta({ type: 'success', message: 'Tarifa actualizada exitosamente' });
    cargarDatos();
  };

  const handleAgregarEmpleado = () => {
    if (!nuevoEmpleado.trim()) {
      setAlerta({ type: 'error', message: 'El nombre del empleado no puede estar vacío' });
      return;
    }

    if (config && config.empleados.includes(nuevoEmpleado.trim())) {
      setAlerta({ type: 'error', message: 'Este empleado ya existe' });
      return;
    }

    if (config) {
      const nuevaConfig = {
        ...config,
        empleados: [...config.empleados, nuevoEmpleado.trim()],
      };
      saveConfiguracion(nuevaConfig);
      setAlerta({ type: 'success', message: 'Empleado agregado exitosamente' });
      setNuevoEmpleado('');
      cargarDatos();
    }
  };

  const handleEliminarEmpleado = (empleado: string) => {
    if (!confirm(`¿Está seguro de eliminar a ${empleado}?`)) return;

    if (config) {
      const nuevaConfig = {
        ...config,
        empleados: config.empleados.filter((e) => e !== empleado),
      };
      saveConfiguracion(nuevaConfig);
      setAlerta({ type: 'success', message: 'Empleado eliminado' });
      cargarDatos();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Configuración del Sistema</h1>
        <p className="text-gray-600 mt-1">Gestiona las tarifas y empleados del parqueadero</p>
      </div>

      {/* Alert */}
      {alerta && (
        <Alert type={alerta.type} message={alerta.message} onClose={() => setAlerta(null)} />
      )}

      {/* Tarifas */}
      <Card title="Configuración de Tarifas">
        <p className="text-sm text-gray-600 mb-4">
          Define el costo por fracción de tiempo para cada categoría de vehículo.
        </p>
        <div className="space-y-4">
          {tarifas.map((tarifa) => (
            <TarifaEditor
              key={tarifa.id}
              tarifa={tarifa}
              onUpdate={handleUpdateTarifa}
            />
          ))}
        </div>
      </Card>

      {/* Empleados */}
      <Card title="Gestión de Empleados">
        <p className="text-sm text-gray-600 mb-4">
          Agrega o elimina empleados del sistema de parqueadero.
        </p>

        {/* Agregar Empleado */}
        <div className="flex gap-2 mb-6">
          <Input
            placeholder="Nombre del empleado"
            value={nuevoEmpleado}
            onChange={(e) => setNuevoEmpleado(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAgregarEmpleado()}
          />
          <Button onClick={handleAgregarEmpleado}>
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Agregar
          </Button>
        </div>

        {/* Lista de Empleados */}
        <div className="space-y-2">
          {config?.empleados.map((empleado) => (
            <div
              key={empleado}
              className="flex items-center justify-between bg-gray-50 rounded-lg p-3"
            >
              <span className="font-medium">{empleado}</span>
              <Button
                size="sm"
                variant="danger"
                onClick={() => handleEliminarEmpleado(empleado)}
              >
                Eliminar
              </Button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// Componente para editar tarifas
function TarifaEditor({
  tarifa,
  onUpdate,
}: {
  tarifa: Tarifa;
  onUpdate: (tarifa: Tarifa) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [tempTarifa, setTempTarifa] = useState(tarifa);

  const handleSave = () => {
    onUpdate(tempTarifa);
    setEditing(false);
  };

  const handleCancel = () => {
    setTempTarifa(tarifa);
    setEditing(false);
  };

  const categoriaLabel = CATEGORIAS_VEHICULO.find((c) => c.value === tarifa.categoria)?.label;

  return (
    <div className="border rounded-lg p-4 bg-gray-50">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <h4 className="font-semibold text-lg capitalize">{categoriaLabel}</h4>
          <Badge variant={tarifa.activa ? 'success' : 'warning'}>
            {tarifa.activa ? 'Activa' : 'Inactiva'}
          </Badge>
        </div>
        {!editing && (
          <Button size="sm" onClick={() => setEditing(true)}>
            Editar
          </Button>
        )}
      </div>

      {editing ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="number"
              label="Valor de Fracción (COP)"
              value={tempTarifa.valorFraccion}
              onChange={(e) =>
                setTempTarifa({ ...tempTarifa, valorFraccion: parseInt(e.target.value) || 0 })
              }
              min="0"
            />
            <Input
              type="number"
              label="Tiempo de Fracción (minutos)"
              value={tempTarifa.tiempoFraccion}
              onChange={(e) =>
                setTempTarifa({ ...tempTarifa, tiempoFraccion: parseInt(e.target.value) || 0 })
              }
              min="1"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id={`activa-${tarifa.id}`}
              checked={tempTarifa.activa}
              onChange={(e) => setTempTarifa({ ...tempTarifa, activa: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor={`activa-${tarifa.id}`} className="text-sm">
              Tarifa activa
            </label>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="success" onClick={handleSave}>
              Guardar
            </Button>
            <Button size="sm" variant="secondary" onClick={handleCancel}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <div className="text-sm text-gray-700 space-y-1">
          <p>
            <span className="font-medium">Valor:</span> {formatCurrency(tarifa.valorFraccion)}
          </p>
          <p>
            <span className="font-medium">Fracción:</span> {tarifa.tiempoFraccion} minutos
          </p>
          <p className="text-xs text-gray-500">
            Cada {tarifa.tiempoFraccion} minutos se cobra {formatCurrency(tarifa.valorFraccion)}
          </p>
        </div>
      )}
    </div>
  );
}
