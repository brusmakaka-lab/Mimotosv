# Mi Moto San Vicente

Web comercial para concesionaria de motos con Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, Prisma y PostgreSQL/Neon.

## Desarrollo

```bash
npm install
cp .env.example .env
npm run dev
```

La web usa Next.js App Router. Si no hay `DATABASE_URL`, guarda motos, consultas y settings en:

`data/local-store.json`

Ese modo permite cargar, editar, pausar y eliminar motos desde `/admin` sin tocar codigo. Para persistencia real en produccion:

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

## Admin

Ruta: `/admin`

Clave por defecto local: `admin123`.

Para cambiarla, editar `.env`:

```env
ADMIN_PASSWORD="otra-clave-segura"
```

Tambien se acepta `NEXT_PUBLIC_ADMIN_PASSWORD` por compatibilidad, pero en Next.js se recomienda `ADMIN_PASSWORD`.

El panel permite:

- Crear motos.
- Editar motos.
- Eliminar motos.
- Pausar/publicar motos.
- Marcar destacada, oferta o ingreso reciente.
- Cambiar estado: disponible, reservada, vendida.
- Cargar, eliminar, reordenar y definir imagen principal.
- Ver metricas y ultimas consultas.

## Variables

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/db?sslmode=require"
NEXT_PUBLIC_SITE_URL="https://mimotosanvicente.com"
ADMIN_PASSWORD="admin123"
```

## Deploy

Preparado para Vercel. Para produccion real se recomienda configurar Neon/PostgreSQL con `DATABASE_URL`, ejecutar `npm run db:push` y `npm run db:seed`. El fallback `data/local-store.json` sirve para presentacion local y pruebas, pero en serverless no debe usarse como almacenamiento definitivo.

## QA

```bash
npm run lint
npm run typecheck
npm run build
```
