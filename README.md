# Logical_Reality_OS

Portfolio interactivo y terminal CLI de **Carlos Chacón** (`@LogicalReality`), **Backend & Automation Engineer**, desarrollado con React 19, Vite 8 y Tailwind CSS v4.

## Características

- **Diseño oscuro minimalista dev/CLI**: Fondo con trama de puntos, 3 orbes ambientales animados solo en GPU (`translate3d`/`scale`) y tarjetas translúcidas (`backdrop-blur`), tipografía `Inter` + `JetBrains Mono`, marca `>_ logicalreality` que alterna con `Carlos Chacón` al hacer clic activando el efecto *scramble* (`ScrambleText`) en encabezados, navegación, descripciones y cambio de idioma, más selector de paleta de acento (`Emerald`, `Cyan`, `Indigo`) persistido en `localStorage`.
- **Soporte bilingüe (ES / EN)**: Cambio instantáneo de toda la interfaz, metadatos y respuestas de la terminal desde la barra superior o ejecutando `lang es` / `lang en`.
- **Terminal interactiva en modal**:
  - Desplegable desde el botón `>_ Terminal` (`Esc` o `X` para cerrar), adaptada a móvil (`100dvh`), cursor de bloque grueso visible solo al enfocar y enlaces clicables en la salida.
  - Comandos: `help`, `about`, `specialties`, `skills`, `projects [lang|repo]`, `neofetch`, `linkedin`, `contact`, `theme [id]`, `lang [es|en]`, `github`, `surprise` (*easter egg* aleatorio, alias `fortune` / `sudo`), `clear`.
  - Autocompletado con `Tab` (incluyendo subargumentos de `theme` y `lang`), historial con `↑` / `↓`, limpieza con `Ctrl+L`, auto-scroll y botones rápidos.
- **Especialidades y Proyectos desde GitHub en vivo**:
  - Sección de especialidades (`01 / ESPECIALIDADES`) y listado de proyectos (`02 / PROYECTOS`) consultando repositorios públicos ordenados por última actualización (`sort=pushed`, sin forks) con respaldo `FALLBACK_REPOS`, caché TTL de 5 minutos, actualización manual y cancelación mediante `AbortController`.
  - Destacados automáticos mediante `pinned.json` generado en CI (`usePinnedRepos` con respaldo en `FEATURED_REPOS`), selector de ordenamiento (`Fecha` / `Estrellas`), paginación, filtros por lenguaje, búsqueda por nombre/tema y enlaces a demos en vivo.
- **Actividad anual de GitHub y Contacto**: Mapa de contribuciones de 52 semanas × 7 días con lectura interactiva por celda, consulta a `jogruber.de/v4` / `deno.dev` y respaldo con snapshot estático (`contributions.json`); sección de contacto con GitHub, LinkedIn, Email (con botón integrado para copiar al portapapeles) y X.
- **SEO & OpenGraph**: Tarjeta OpenGraph personalizada (`public/og-image.png`, `1200×630`) y URL dinámica (`%OG_SITE_URL%` configurada en `vite.config.js`).

## Arquitectura

- **`src/config.js`**: Perfil, enlaces sociales (GitHub, LinkedIn, Email, X), especialidades, stack de habilidades, repositorios destacados/curados/ocultos y paletas de temas.
- **`src/i18n/translations.js`**: Diccionario bilingüe ES / EN.
- **`src/utils/`**: Lógica pura desacoplada de React (`calculateAge.js`, `cache.js`, `github.js`, `projects.js`, `processCommand.js`, `scramble.js`) con suite unitaria de 6 archivos / 44 tests en `src/utils/__tests__/`.
- **`src/hooks/`**: Estado y sincronización (`useLocale.js`, `useTheme.js`, `useAge.js`, `useGitHubRepos.js`, `usePinnedRepos.js`, `useContributions.js`, `useTerminal.js`).
- **`src/components/`**: Componentes de interfaz (`Header`, `IdentityCard`, `TerminalWindow`, `SpecialtiesSection`, `ProjectList`, `ProjectCard`, `ContributionGraph`, `ContactSection`, `Footer`, `BrandIcons`, `ScrambleText`).

## Scripts con `pnpm`

```bash
pnpm install        # Instalar dependencias
pnpm dev            # Servidor de desarrollo local
pnpm lint           # Verificar reglas de ESLint
pnpm test           # Vitest en modo watch
pnpm test:run       # Ejecutar suite de tests una sola vez
pnpm build          # Generar bundle de producción en dist/
```

## Despliegue en GitHub Pages

El repositorio incluye el workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que ejecuta `pnpm lint`, `pnpm test:run`, genera los snapshots estáticos `public/contributions.json` y `public/pinned.json` vía GraphQL, compila con `pnpm build` automáticamente en cada `push` a `main` y publica `dist/` mediante GitHub Actions (`Settings → Pages → Source: GitHub Actions`).

---

Desarrollado por [LogicalReality](https://github.com/LogicalReality).
