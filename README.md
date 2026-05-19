# Excel Processor API

API para procesar archivos Excel, transformar datos de sensores y consultar resultados.

## Requisitos

- Node.js 18+
- npm

## Instalación

```bash
npm install
npm run dev
```

## Endpoints

### POST /api/excel/process

Sube un Excel, lo transforma y descarga el resultado.

```bash
curl -X POST http://localhost:3000/api/excel/process \
  -F "file=@/ruta/del/archivo.xlsx" \
  -o transformado.xlsx
```

### GET /api/data

Consulta los datos procesados con filtros opcionales.

```bash
curl "http://localhost:3000/api/data?block_name=AG10&data_type=RHUM"
```

Filtros disponibles: `fecha_inicio`, `fecha_fin`, `block_name`, `data_type`.

## Estructura

```
src/
  app.ts                 # Punto de entrada
  routes/index.ts        # Definición de rutas
  controllers/           # Manejadores HTTP
  services/              # Lógica de negocio
  helpers/               # Transformación de datos
  interfaces/            # Tipos TypeScript
  middleware/             # Config multer
```
