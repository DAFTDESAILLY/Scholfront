# PROPUESTA DE REDISEÑO VISUAL — Tema Rosa
### para Gestión Escolar

> Propuesta completa de cambio radical del sistema visual, con rosa como color predominante en toda la plataforma educativa.

**Versión:** 1.0  
**Fecha:** Abril 2026  
**Cliente:** Maestra — desaiservr.fun

---

## SECCIÓN 01 — Análisis del Diseño Actual

### Diagnóstico detallado del sistema visual actual

La plataforma Gestión Escolar (desaiservr.fun) es un sistema escolar desarrollado en Angular con Angular Material como framework de componentes. Actualmente utiliza un esquema de colores suaves con tonos pastel que incluyen un rosa claro (`#ECBCBC`) como primario, azul claro (`#A8C8E5`) como secundario, y un fondo gris muy claro (`#F8FAFC`). Si bien el diseño actual es funcional y limpio, el cliente (una maestra) solicita un cambio radical donde el color rosa predomine de manera contundente en toda la experiencia visual.

### Módulos Identificados en la Plataforma

Se identificaron un total de **12 rutas principales** en la aplicación, cada una correspondiente a un módulo funcional del sistema escolar:

| Icono | Módulo | Ruta |
|-------|--------|------|
| 🔐 | Autenticación | `/auth/*` |
| 📊 | Dashboard | `/dashboard` |
| 🎓 | Estudiantes | `/students` |
| 👥 | Grupos | `/groups` |
| 📚 | Materias | `/subjects` |
| 📝 | Evaluaciones | `/evaluations` |
| ✅ | Consentimientos | `/consents` |
| 📁 | Expedientes | `/records` |
| 📅 | Periodos | `/periods` |
| 🌿 | Contextos | `/contexts` |
| 👤 | Perfil | `/profile` |
| 🗓️ | Planificación | `/planning` |

### Sistema de Colores Actual vs Propuesto (CSS Variables)

El sistema actual define sus colores mediante variables CSS personalizadas en el pseudo-elemento `:root`. Esto facilita enormemente la implementación del cambio de tema, ya que basta con actualizar estas variables para que el cambio se propague a toda la aplicación.

| Variable CSS | Valor Actual | Valor Propuesto | Uso |
|---|---|---|---|
| `--primary-color` | `#ECBCBC` | `#E91E63` | Botones principales, links, acentos |
| `--primary-light` | `#F9EAEA` | `#FCE4EC` | Fondos claros, hovers, badges |
| `--primary-dark` | `#D4A5A5` | `#C2185B` | Estados activos, texto sobre rosa |
| `--bg-body` | `#F8FAFC` | `#FFF0F5` | Fondo general del cuerpo |
| `--secondary-color` | `#A8C8E5` | `#F48FB1` | Elementos secundarios, sidebar |
| `--neutral-900` | `#2D3748` | `#4A1942` | Texto principal |

> **Ventaja técnica:** La aplicación ya utiliza CSS Custom Properties, lo que significa que el cambio de tema puede implementarse modificando únicamente las variables `:root` sin necesidad de alterar cada componente individualmente. Esto reduce drásticamente el esfuerzo de desarrollo.

---

## SECCIÓN 02 — Nueva Paleta de Colores Rosa

### Sistema de colores completo

La nueva paleta está construida sobre una jerarquía de rosa que va desde tonos intensos y vibrantes para acciones principales, hasta tonos suaves y pastel para fondos y áreas de descanso visual.

### Paleta Principal — Escala Rosa

| Nombre | Hex |
|--------|-----|
| Rosa Profundo | `#880E4F` |
| Rosa Oscuro | `#C2185B` |
| Rosa Primario | `#E91E63` |
| Rosa Medio | `#F48FB1` |
| Rosa Claro | `#FCE4EC` |
| Lavanda Rosa | `#FFF0F5` |

### Paleta Complementaria

| Nombre | Hex |
|--------|-----|
| Texto Principal | `#4A1942` |
| Texto Secundario | `#6D4C5E` |
| Blanco Puro | `#FFFFFF` |
| Gris Neutro | `#B0BEC5` |
| Éxito | `#66BB6A` |
| Alerta | `#FF7043` |

### Variables CSS Propuestas

Bloque completo para colocar en el selector `:root` del archivo de estilos global de la aplicación Angular:

```css
:root {
  /* ── Primario: Rosa Vibrante ── */
  --primary-color: #E91E63;
  --primary-light: #FCE4EC;
  --primary-dark: #C2185B;
  --primary-rgb: 233, 30, 99;

  /* ── Secundario: Rosa Medio ── */
  --secondary-color: #F48FB1;
  --secondary-light: #FCE4EC;
  --secondary-dark: #EC407A;

  /* ── Acento ── */
  --accent-color: #F48FB1;
  --accent-light: #FFF0F5;

  /* ── Fondos ── */
  --bg-body: #FFF0F5;
  --bg-card: #FFFFFF;

  /* ── Texto ── */
  --neutral-900: #4A1942;
  --neutral-700: #6D4C5E;
  --neutral-500: #9C7C8E;

  /* ── Sombras con tinte rosa ── */
  --shadow-primary: 0 4px 20px rgba(233, 30, 99, 0.25);
  --shadow-lg: 0 10px 30px rgba(233, 30, 99, 0.12);
}
```

> **Nota de implementación:** Las variables `--primary-rgb` se agregan para facilitar la creación de transparencias con `rgba()` en cualquier componente que lo necesite, sin tener que repetir valores de color. Esto es especialmente útil para estados hover y overlays.

---

## SECCIÓN 03 — Componentes Rediseñados

### Botones — Sistema Completo

Se propone un sistema de **5 variantes de botones** que cubren todas las necesidades de interacción:

| Variante | Fondo | Texto | Borde | Uso Principal |
|---|---|---|---|---|
| Filled | `#E91E63` | Blanco | Ninguno | Acción principal (Guardar, Crear) |
| Outlined | Transparente | `#E91E63` | `2px #E91E63` | Acción secundaria (Cancelar, Volver) |
| Ghost | `#FCE4EC` | `#C2185B` | Ninguno | Acción terciaria (Filtros, Tags) |
| Tonal | `rgba(233,30,99,0.1)` | `#E91E63` | Ninguno | Hover states, elementos activos |
| Danger | `rgba(244,67,54,0.1)` | `#D32F2F` | Ninguno | Eliminar, acciones destructivas |

### Campos de Texto (Inputs)

**Estado Normal:**
- Borde: `2px solid #E0E0E0`
- Fondo: `#FFFFFF`
- Texto: `#4A1942`

**Estado Focus:**
- Borde: `2px solid #E91E63`
- Shadow: `0 0 0 3px rgba(233,30,99,0.1)`

### Badges y Etiquetas de Estado

Los badges son elementos cruciales en un sistema escolar para indicar estados de alumnos, calificaciones y procesos. Se proponen las siguientes variantes:

- **Activo** — Rosa claro
- **Inactivo** — Gris neutro
- **Pendiente** — Naranja suave
- **Aprobado** — Verde
- **Reprobado** — Rojo suave

### Tarjetas de Estadísticas (Stat Cards)

Las tarjetas del Dashboard muestran los números principales con el color rosa como protagonista. Diseño con fondo blanco limpio, números en rosa vibrante, bordes sutiles y sombras con tinte rosa.

**Ejemplo de métricas:**
- **342** — Alumnos Inscritos
- **18** — Grupos Activos
- **96%** — Asistencia Promedio

---

## SECCIÓN 04 — Mockups Visuales

### Página de Login — Diseño Propuesto

La pantalla de login es el primer punto de contacto del usuario con el sistema. Se propone:

- Tarjeta blanca centrada sobre fondo con gradiente rosa suave
- Botón de acceso en rosa vibrante con sombra
- Campos de entrada con estados de foco en rosa
- Resultado: experiencia acogedora y profesional que refleja la identidad visual de la maestra

---

## SECCIÓN 05 — Dashboard y Navegación

### Dashboard Principal

El Dashboard es el corazón de la aplicación. Se propone:

- **Sidebar** en rosa vibrante (`#E91E63`) con iconos blancos y texto legible
- Elementos activos resaltados con fondo semi-transparente blanco
- Área de contenido con fondo lavanda rosa (`#FFF0F5`)
- Tarjetas blancas para cada módulo de información
- Encabezados de tabla en rosa con texto blanco

### Barra Lateral — Especificaciones

| Propiedad | Valor |
|---|---|
| Color de fondo | `#E91E63` (Rosa Primario) |
| Texto | `#FFFFFF`, 13px, peso 500 |
| Item activo | `rgba(255,255,255,0.2)` con border-radius |
| Iconos | Material Icons, 20px, color blanco |
| Ancho | 240px fijo |
| Sombra | `4px 0 20px rgba(233,30,99,0.15)` |

**Módulos en el sidebar:**
- Dashboard
- Alumnos
- Grupos
- Materias
- Evaluaciones
- Asistencia
- Perfil

---

## SECCIÓN 06 — Sistema de Selección de Temas

### Propuesta de Temas Dinámicos

Se propone la implementación de un sistema de temas dinámico que permita a cada usuario seleccionar su esquema de color preferido directamente desde su perfil.

### Arquitectura del Sistema

El sistema funciona mediante la **inyección dinámica de variables CSS** en el elemento `:root` del documento. Cada tema se define como un objeto JavaScript con el conjunto completo de variables CSS.

| Característica | Descripción |
|---|---|
| 🎨 Temas Predefinidos | 4 temas listos: Rosa, Azul, Verde y Predeterminado |
| 💾 Persistencia Local | Selección guardada en `localStorage`, restaurada automáticamente |
| 🔄 Sincronización Backend | Opcionalmente sincronizable con el perfil del usuario via API REST |
| ⚡ Cambio en Tiempo Real | Transición instantánea mediante CSS Custom Properties |

### Vista Previa del Selector

El selector de temas se integrará dentro de la sección de **Perfil**, accesible desde el sidebar. Cada tema se presenta como una tarjeta visual con miniatura del esquema de colores. El tema activo se indica con un borde rosa brillante y un ícono de verificación (✓).

**Temas Disponibles:**
- ✓ Rosa (activo por defecto)
- Azul
- Verde
- Predeterminado

---

## SECCIÓN 07 — Guía de Implementación

### Fases de Implementación

| Fase | Nombre | Descripción | Tiempo estimado |
|---|---|---|---|
| 1 | Variables CSS | Actualizar todas las variables `:root` con la nueva paleta rosa | ~30 min |
| 2 | Componentes Críticos | Ajustar botones, inputs, cards y tablas. Incluye estados hover, focus, disabled y error | ~1-2 hrs |
| 3 | Sistema de Temas | Crear el `ThemeService` con soporte para múltiples temas, selector visual en perfil y persistencia en `localStorage` | ~2-3 hrs |
| 4 | Angular Material | Configurar los tokens MDC para que coincidan con la paleta rosa en todos los componentes nativos | ~1-2 hrs |

### Ejemplo de ThemeService (Angular)

```typescript
// theme.service.ts
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly themes = {
    rosa:      { primary: '#E91E63', secondary: '#F48FB1', bg: '#FFF0F5' },
    azul:      { primary: '#1976D2', secondary: '#64B5F6', bg: '#E3F2FD' },
    verde:     { primary: '#388E3C', secondary: '#81C784', bg: '#E8F5E9' },
    default:   { primary: '#ECBCBC', secondary: '#A8C8E5', bg: '#F8FAFC' },
  };

  setTheme(name: string) {
    const theme = this.themes[name];
    const root = document.documentElement;
    root.style.setProperty('--primary-color', theme.primary);
    root.style.setProperty('--secondary-color', theme.secondary);
    root.style.setProperty('--bg-body', theme.bg);
    localStorage.setItem('theme', name);
  }
}
```

### Pantalla de Listado de Alumnos

Una de las vistas más utilizadas por la maestra. El diseño propuesto incluye:

- Encabezados de tabla en rosa
- Botones de acción con variantes del sistema
- Badges de estado (Activo / Inactivo)
- Barra de búsqueda con borde rosa al hacer foco
- Botón "Nuevo Alumno" en variante Filled

---

## SECCIÓN 08 — Sistema de Diseño Unificado

### Librería de Componentes

Para garantizar consistencia visual en toda la aplicación, se propone un sistema de diseño unificado que documente cada componente con sus variantes, estados y especificaciones exactas.

### Especificaciones de Angular Material (MDC Tokens)

Para que los componentes nativos de Angular Material (datepickers, selects, dialogs, snackbar) también adopten el tema rosa, es necesario configurar los **MDC tokens**:

```scss
/* styles.scss - Angular Material Theme Override */
@use '@angular/material' as mat;

$pink-primary: mat.define-palette(mat.$pink-palette, 500);
$pink-accent:  mat.define-palette(mat.$pink-palette, A200, A100, A400);

$pink-theme: mat.define-light-theme((
  color: (
    primary: $pink-primary,
    accent:  $pink-accent,
  ),
  typography: mat.define-typography-config(),
  density: 0,
));

@include mat.all-component-themes($pink-theme);
```

> **Impacto total:** Al combinar las CSS Custom Properties actualizadas con la configuración de Angular Material, el cambio de tema rosa se aplicará de forma automática a más de **30 componentes** de la interfaz, incluyendo diálogos, menús desplegables, selects, datepickers, tablas con paginación, snackbars y más.

### Resumen de Cambios por Módulo

| Módulo | Elementos Afectados | Prioridad |
|---|---|---|
| Autenticación | Fondo, botón, links, card, inputs | 🔴 Alta |
| Dashboard | Sidebar, stat cards, gráficas, tablas | 🔴 Alta |
| Alumnos | Tabla, badges, búsqueda, botones CRUD | 🔴 Alta |
| Evaluaciones | Calificaciones, formularios, indicadores | 🔴 Alta |
| Grupos / Materias | Listas, cards, chips, selects | 🟡 Media |
| Perfil + Temas | Selector de temas, avatar, configuración | 🟡 Media |
| Asistencia | Toggle switches, checkboxes, tablas | 🟡 Media |
| Reportes / Expedientes | PDF exports, cards, filtros | 🟢 Baja |

---

*Gestión Escolar — Propuesta de Tema Rosa v1.0 — Abril 2026*
