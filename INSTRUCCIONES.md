# ParkingPro - Sistema de Gestión de Parqueaderos

## 🚀 Aplicación Completa y Lista para Producción

Sistema profesional y moderno para la administración de parqueaderos con NextJS 15, TypeScript y Tailwind CSS.

---

## 📋 Características Implementadas

### ✅ Panel de Administrador
- **Dashboard en Tiempo Real**: Visualización de ingresos, vehículos en parqueo y estadísticas
- **Gestión de Vehículos**: Vista completa de vehículos en parqueo y histórico
- **Gestión de Mensualidades**: Crear, activar/desactivar y administrar mensualidades
- **Cierres de Turno**: Revisar cierres de turno por empleado con totales
- **Configuración de Tarifas**: Tarifas configurables por categoría y tiempo
- **Reportes y Exportación**: Filtros por fecha/categoría y exportación a CSV

### ✅ Panel de Portero
- **Dashboard Operativo**: Vista de vehículos en parqueo y estado del turno
- **Registro de Entrada**: Registro rápido con solo la placa del vehículo
- **Registro de Salida**: Cálculo automático de tarifas y generación de tickets
- **Gestión de Mensualidades**: Consulta rápida de vehículos con mensualidad
- **Cierre de Turno**: Cierre de turno con resumen de ingresos y vehículos atendidos
- **Impresión de Tickets**: Tickets imprimibles para cada salida

### ✅ Funcionalidades Generales
- **Persistencia de Datos**: localStorage para almacenamiento local
- **Cálculo Automático**: Tarifas calculadas automáticamente según tiempo de estancia
- **Categorías de Vehículos**: Carros, motos, bicicletas y otros
- **Diseño Responsivo**: Funciona en ordenadores y dispositivos móviles
- **Formato de Moneda**: Pesos colombianos (COP)
- **Actualización en Tiempo Real**: Los datos se actualizan automáticamente

---

## 🛠️ Instalación y Ejecución

### Prerequisitos
- Node.js 20.x o superior
- npm o yarn

### Pasos para Ejecutar

1. **Instalar dependencias** (si aún no lo has hecho):
   ```bash
   npm install
   ```

2. **Ejecutar en modo desarrollo**:
   ```bash
   npm run dev
   ```

3. **Abrir en el navegador**:
   ```
   http://localhost:3000
   ```

4. **Compilar para producción**:
   ```bash
   npm run build
   npm start
   ```

---

## 📖 Guía de Uso

### Inicio de la Aplicación

Al abrir la aplicación verás una pantalla de selección de rol:
- **Administrador**: Acceso completo a reportes y configuración
- **Portero**: Operaciones diarias del parqueadero

### Flujo de Trabajo del Portero

1. **Seleccionar tu nombre de empleado** en el selector (arriba del menú lateral)

2. **Registrar Entrada de Vehículo**:
   - Ir a "Registrar Entrada"
   - Ingresar la placa del vehículo (ej: ABC123)
   - Seleccionar la categoría (carro, moto, bicicleta, otro)
   - El sistema verificará automáticamente si tiene mensualidad
   - Hacer clic en "Registrar Entrada"

3. **Registrar Salida de Vehículo**:
   - Ir a "Registrar Salida"
   - Ingresar la placa del vehículo
   - El sistema calculará automáticamente el tiempo y monto a cobrar
   - Confirmar la salida y cobro
   - Imprimir el ticket si es necesario

4. **Cerrar Turno**:
   - Ir a "Cierre de Turno"
   - Revisar el resumen de ingresos y vehículos atendidos
   - Hacer clic en "Cerrar Turno"
   - Imprimir el reporte de cierre

### Flujo de Trabajo del Administrador

1. **Dashboard**:
   - Ver ingresos totales del día
   - Monitorear vehículos en parqueo en tiempo real
   - Revisar estadísticas por categoría

2. **Gestión de Vehículos**:
   - Ver todos los vehículos en parqueo
   - Revisar histórico completo
   - Filtrar por placa o categoría

3. **Gestión de Mensualidades**:
   - Crear nuevas mensualidades
   - Activar/desactivar mensualidades existentes
   - Ver mensualidades activas y vencidas

4. **Cierres de Turno**:
   - Revisar todos los cierres por empleado
   - Filtrar por fecha y empleado
   - Ver totales de ingresos

5. **Configuración**:
   - Modificar tarifas por categoría
   - Agregar o eliminar empleados
   - Cambiar tiempo de fracción para cobro

6. **Exportar Datos**:
   - Aplicar filtros por fecha y categoría
   - Hacer clic en "Exportar CSV"
   - El archivo se descargará automáticamente

---

## 💰 Configuración de Tarifas

### Tarifas por Defecto

- **Carro**: $3,000 por hora
- **Moto**: $2,000 por hora
- **Bicicleta**: $1,000 por hora
- **Otro**: $2,500 por hora

### Modificar Tarifas

1. Ir a **Admin → Configuración**
2. Hacer clic en "Editar" en la tarifa que deseas modificar
3. Cambiar el valor de fracción (precio) y/o tiempo de fracción (minutos)
4. Marcar/desmarcar "Tarifa activa" según necesites
5. Guardar cambios

**Ejemplo**: Si configuras una tarifa de $2,000 cada 30 minutos, un vehículo que esté 75 minutos pagará $6,000 (3 fracciones).

---

## 👥 Gestión de Empleados

### Empleados por Defecto
- Juan Pérez
- María González
- Carlos Rodríguez

### Agregar Empleados

1. Ir a **Admin → Configuración**
2. En la sección "Gestión de Empleados"
3. Ingresar el nombre del nuevo empleado
4. Hacer clic en "Agregar"

### Seleccionar Empleado como Portero

En el panel de portero, usar el selector desplegable en la parte superior del menú lateral para elegir tu nombre. Esto se guardará automáticamente.

---

## 📅 Gestión de Mensualidades

### Crear Mensualidad

1. Ir a **Admin → Mensualidades**
2. Hacer clic en "Nueva Mensualidad"
3. Completar el formulario:
   - Placa del vehículo
   - Categoría
   - Fecha de inicio
   - Fecha de fin
   - Monto mensual
   - Empleado que registra
4. Hacer clic en "Registrar Mensualidad"

### Características de Mensualidades

- Los vehículos con mensualidad activa **no pagan** al salir
- Se verifica automáticamente al registrar entrada/salida
- Pueden activarse/desactivarse manualmente
- Se marcan automáticamente como vencidas al pasar la fecha de fin

---

## 📊 Reportes y Exportación

### Generar Reportes

1. Ir a **Admin → Dashboard**
2. Aplicar filtros:
   - Fecha de inicio
   - Fecha de fin
   - Categoría (opcional)
3. Los totales se actualizan automáticamente

### Exportar a CSV

1. Aplicar los filtros deseados
2. Hacer clic en "Exportar CSV"
3. El archivo se descargará con formato:
   - Placa, Categoría, Fecha/Hora Entrada, Fecha/Hora Salida
   - Empleado, Mensualidad, Monto, Tiempo Total

---

## 🎯 Casos de Uso Comunes

### Caso 1: Vehículo Regular (sin mensualidad)

1. **Entrada**: Portero registra placa ABC123, categoría Carro
2. **Sistema**: Guarda hora de entrada automáticamente
3. **Salida**: Portero ingresa placa ABC123
4. **Sistema**: Calcula que estuvo 2 horas 15 minutos = 3 fracciones = $9,000
5. **Portero**: Confirma y cobra $9,000, imprime ticket

### Caso 2: Vehículo con Mensualidad

1. **Admin**: Crea mensualidad para placa XYZ789, válida hasta fin de mes
2. **Entrada**: Portero registra XYZ789
3. **Sistema**: Detecta mensualidad activa, marca como "no requiere pago"
4. **Salida**: Portero ingresa XYZ789
5. **Sistema**: Muestra "MENSUALIDAD ACTIVA - No se cobra"
6. **Portero**: Confirma salida, no hay cobro

### Caso 3: Cierre de Turno

1. **Portero**: Atiende 15 vehículos durante el día
2. **Fin del turno**: Va a "Cierre de Turno"
3. **Sistema**: Muestra resumen: 15 vehículos, $45,000 total
4. **Portero**: Revisa y confirma cierre
5. **Sistema**: Cierra el turno, genera reporte imprimible
6. **Administrador**: Puede revisar el cierre en "Cierres de Turno"

---

## 🔧 Estructura Técnica

### Tecnologías Utilizadas

- **Framework**: Next.js 15.5.5 con App Router
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS v4
- **Build Tool**: Turbopack
- **Almacenamiento**: localStorage (client-side)

### Estructura de Carpetas

```
parking/
├── app/
│   ├── page.tsx                 # Página principal (selector de rol)
│   ├── admin/                   # Panel de administrador
│   │   ├── page.tsx            # Dashboard admin
│   │   ├── vehiculos/          # Gestión de vehículos
│   │   ├── mensualidades/      # Gestión de mensualidades
│   │   ├── cierres/            # Cierres de turno
│   │   └── configuracion/      # Configuración
│   └── portero/                # Panel de portero
│       ├── page.tsx            # Dashboard portero
│       ├── entrada/            # Registrar entrada
│       ├── salida/             # Registrar salida
│       ├── mensualidades/      # Consultar mensualidades
│       └── cierre/             # Cierre de turno
├── components/
│   └── ui/                     # Componentes reutilizables
├── lib/
│   ├── types.ts                # Definiciones TypeScript
│   ├── storage.ts              # Gestión de localStorage
│   ├── utils.ts                # Funciones utilitarias
│   └── constants.ts            # Constantes
└── public/                     # Archivos estáticos
```

---

## 🎨 Paleta de Colores

- **Administrador**: Azul (#2563EB)
- **Portero**: Verde (#059669)
- **Éxito**: Verde (#10B981)
- **Advertencia**: Amarillo (#F59E0B)
- **Error**: Rojo (#EF4444)

---

## 📱 Diseño Responsivo

La aplicación está optimizada para:
- **Desktop**: 1920x1080 y superior
- **Tablet**: 768px - 1024px
- **Móvil**: 320px - 767px

---

## 🔐 Datos de Prueba

Al iniciar la aplicación por primera vez, se crean automáticamente:
- 3 empleados predefinidos
- Tarifas por defecto para cada categoría
- Configuración inicial del sistema

---

## ⚡ Características de Rendimiento

- **Actualización en Tiempo Real**: Los dashboards se actualizan cada 3-5 segundos
- **Carga Rápida**: Optimización con Turbopack
- **Persistencia Local**: Datos guardados instantáneamente
- **Sin Backend**: Todo funciona client-side con localStorage

---

## 🐛 Solución de Problemas

### Los datos no se guardan
- Verificar que el navegador tenga localStorage habilitado
- Limpiar caché y recargar la aplicación

### El cálculo de tarifas no es correcto
- Verificar la configuración de tarifas en Admin → Configuración
- Asegurarse de que la tarifa esté marcada como "activa"

### No aparecen los empleados
- Ir a Admin → Configuración → Gestión de Empleados
- Agregar empleados manualmente si es necesario

---

## 🚀 Próximos Pasos (Mejoras Futuras)

- Integración con base de datos real (PostgreSQL/MongoDB)
- Autenticación y autorización de usuarios
- Reportes más avanzados con gráficos
- Notificaciones push
- API REST para integración con otros sistemas
- Respaldo automático de datos
- Múltiples parqueaderos

---

## 📞 Soporte

Para preguntas o problemas, contacta al equipo de desarrollo.

---

## 📄 Licencia

Este proyecto fue creado como demostración completa de un sistema de gestión de parqueaderos.

---

**¡ParkingPro está listo para usar! 🎉**

Disfruta de una gestión profesional y eficiente de tu parqueadero.
