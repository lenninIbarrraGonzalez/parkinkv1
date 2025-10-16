'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import {
  getMensualidades,
  saveMensualidad,
  deleteMensualidad,
} from '@/lib/storage';
import { formatCurrency, formatDateShort, generarId } from '@/lib/utils';
import { Mensualidad, CategoriaVehiculo } from '@/lib/types';
import { CATEGORIAS_VEHICULO, CATEGORIA_COLORS } from '@/lib/constants';

export default function MensualidadesPage() {
  const [mensualidades, setMensualidades] = useState<Mensualidad[]>([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [alerta, setAlerta] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [formData, setFormData] = useState({
    placa: '',
    categoria: 'carro' as CategoriaVehiculo,
    fechaInicio: '',
    fechaFin: '',
    monto: '',
    empleadoRegistro: '',
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = () => {
    setMensualidades(getMensualidades());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.placa || !formData.fechaInicio || !formData.fechaFin || !formData.monto || !formData.empleadoRegistro) {
      setAlerta({ type: 'error', message: 'Todos los campos son obligatorios' });
      return;
    }

    const nuevaMensualidad: Mensualidad = {
      id: generarId('men-'),
      placa: formData.placa.toUpperCase(),
      categoria: formData.categoria,
      fechaInicio: formData.fechaInicio,
      fechaFin: formData.fechaFin,
      monto: parseFloat(formData.monto),
      activa: true,
      empleadoRegistro: formData.empleadoRegistro,
      fechaRegistro: new Date().toISOString(),
    };

    saveMensualidad(nuevaMensualidad);
    setAlerta({ type: 'success', message: 'Mensualidad registrada exitosamente' });
    setModalAbierto(false);
    resetForm();
    cargarDatos();
  };

  const handleEliminar = (id: string) => {
    if (confirm('¿Está seguro de eliminar esta mensualidad?')) {
      deleteMensualidad(id);
      setAlerta({ type: 'success', message: 'Mensualidad eliminada' });
      cargarDatos();
    }
  };

  const toggleEstado = (mensualidad: Mensualidad) => {
    saveMensualidad({ ...mensualidad, activa: !mensualidad.activa });
    cargarDatos();
  };

  const resetForm = () => {
    setFormData({
      placa: '',
      categoria: 'carro',
      fechaInicio: '',
      fechaFin: '',
      monto: '',
      empleadoRegistro: '',
    });
  };

  const mensualidadesActivas = mensualidades.filter((m) => {
    const ahora = new Date();
    const fechaFin = new Date(m.fechaFin);
    return m.activa && fechaFin >= ahora;
  });

  const mensualidadesInactivas = mensualidades.filter((m) => {
    const ahora = new Date();
    const fechaFin = new Date(m.fechaFin);
    return !m.activa || fechaFin < ahora;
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
      render: (value: boolean, row: Mensualidad) => {
        const fechaFin = new Date(row.fechaFin);
        const vencida = fechaFin < new Date();
        if (vencida) {
          return <Badge variant="danger">Vencida</Badge>;
        }
        return value ? (
          <Badge variant="success">Activa</Badge>
        ) : (
          <Badge variant="warning">Inactiva</Badge>
        );
      },
    },
    { key: 'empleadoRegistro', header: 'Registrado por' },
    {
      key: 'acciones',
      header: 'Acciones',
      render: (_: any, row: Mensualidad) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={row.activa ? 'secondary' : 'primary'}
            onClick={() => toggleEstado(row)}
          >
            {row.activa ? 'Desactivar' : 'Activar'}
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleEliminar(row.id)}>
            Eliminar
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Mensualidades</h1>
          <p className="text-gray-600 mt-1">
            {mensualidadesActivas.length} mensualidades activas
          </p>
        </div>
        <Button onClick={() => setModalAbierto(true)}>
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          Nueva Mensualidad
        </Button>
      </div>

      {/* Alert */}
      {alerta && (
        <Alert type={alerta.type} message={alerta.message} onClose={() => setAlerta(null)} />
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-1">Mensualidades Activas</p>
            <p className="text-3xl font-bold text-green-600">{mensualidadesActivas.length}</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-1">Mensualidades Inactivas/Vencidas</p>
            <p className="text-3xl font-bold text-gray-600">{mensualidadesInactivas.length}</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-1">Total Mensualidades</p>
            <p className="text-3xl font-bold text-blue-600">{mensualidades.length}</p>
          </div>
        </Card>
      </div>

      {/* Mensualidades Activas */}
      <Card title="Mensualidades Activas">
        <Table
          columns={columns}
          data={mensualidadesActivas}
          emptyMessage="No hay mensualidades activas"
        />
      </Card>

      {/* Mensualidades Inactivas/Vencidas */}
      <Card title="Mensualidades Inactivas o Vencidas">
        <Table
          columns={columns}
          data={mensualidadesInactivas}
          emptyMessage="No hay mensualidades inactivas o vencidas"
        />
      </Card>

      {/* Modal Nueva Mensualidad */}
      <Modal
        isOpen={modalAbierto}
        onClose={() => {
          setModalAbierto(false);
          resetForm();
        }}
        title="Registrar Nueva Mensualidad"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalAbierto(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit}>Registrar Mensualidad</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Placa del Vehículo"
            value={formData.placa}
            onChange={(e) => setFormData({ ...formData, placa: e.target.value.toUpperCase() })}
            placeholder="ABC123"
            required
          />
          <Select
            label="Categoría"
            value={formData.categoria}
            onChange={(e) =>
              setFormData({ ...formData, categoria: e.target.value as CategoriaVehiculo })
            }
            options={CATEGORIAS_VEHICULO}
          />
          <Input
            type="date"
            label="Fecha de Inicio"
            value={formData.fechaInicio}
            onChange={(e) => setFormData({ ...formData, fechaInicio: e.target.value })}
            required
          />
          <Input
            type="date"
            label="Fecha de Fin"
            value={formData.fechaFin}
            onChange={(e) => setFormData({ ...formData, fechaFin: e.target.value })}
            required
          />
          <Input
            type="number"
            label="Monto (COP)"
            value={formData.monto}
            onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
            placeholder="50000"
            min="0"
            required
          />
          <Input
            label="Empleado que Registra"
            value={formData.empleadoRegistro}
            onChange={(e) => setFormData({ ...formData, empleadoRegistro: e.target.value })}
            placeholder="Nombre del empleado"
            required
          />
        </form>
      </Modal>
    </div>
  );
}
