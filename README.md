# Logical_Reality_OS

Portfolio interactivo y terminal CLI de **Carlos** (`LogicalReality`), desarrollado con React 19, Vite 8 y Tailwind CSS v4.

## Características

- **Diseño oscuro minimalista dev/CLI**: Superficies neutras con bordes sutiles, tipografía `Inter` + `JetBrains Mono` y selector de paleta de acento (`Emerald`, `Cyan`, `Amber`, `Ice`) persistido en `localStorage`.
- **Soporte bilingüe (ES / EN)**: Cambio instantáneo de toda la interfaz, metadatos y respuestas de la terminal desde la barra superior o ejecutando `lang es` / `lang en`.
- **Terminal interactiva avanzada**:
  - Comandos: `help`, `about`, `whoami`, `neofetch`, `skills`, `projects [lang]`, `contact`, `theme [id]`, `lang [es|en]`, `github`, `clear`.
  - Autocompletado con `Tab` (incluyendo subargumentos de `theme` y `lang`), historial con `↑` / `↓`, limpieza con `Ctrl+L`, auto-scroll y botones rápidos.
- **Proyectos desde GitHub en vivo**:
  - Caché local con TTL y cancelación mediante `AbortController`.
  - Filtros por lenguaje, toggle de proyectos destacados, búsqueda por nombre/tema, enlace a demos en vivo y manejo de errores con reintento.
- **Actividad anual de GitHub**: Mapa de contribuciones de 52 semanas × 7 días con lectura interactiva por celda y fallback offline.

## Arquitectura

- **`src/config.js`**: Perfil, enlaces sociales, stack de habilidades, repositorios destacados/ocultos y paletas de temas.
- **`src/i18n/translations.js`**: Diccionario bilingüe ES / EN.
- **`src/utils/`**: Lógica pura desacoplada de React (`calculateAge.js`, `cache.js`, `github.js`, `projects.js`, `processCommand.js`) con suite unitaria en `src/utils/__tests__/`.
- **`src/hooks/`**: Estado y sincronización (`useLocale.js`, `useTheme.js`, `useAge.js`, `useGitHubRepos.js`, `useContributions.js`, `useTerminal.js`).
- **`src/components/`**: Componentes de interfaz (`Header`, `IdentityCard`, `TerminalWindow`, `SkillsSection`, `ProjectList`, `ProjectCard`, `ContributionGraph`, `ContactSection`, `Footer`, `BrandIcons`).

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

El repositorio incluye el workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que ejecuta `pnpm lint`, `pnpm test:run` y `pnpm build` automáticamente en cada `push` a `main` y publica `dist/` mediante GitHub Actions (`Settings → Pages → Source: GitHub Actions`).

---

Desarrollado por [LogicalReality](https://github.com/LogicalReality).
