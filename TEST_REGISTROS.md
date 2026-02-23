# 🧪 Guía de Pruebas - Módulo de Registros

## Instrucciones para Probar las Nuevas Funcionalidades

---

## 🚀 Iniciar la Aplicación

```powershell
cd school-frontend
npm start
```

La aplicación se ejecutará en: `http://localhost:4200`

---

## 📋 Test 1: Expediente de Estudiantes

### Acceder al Módulo
1. Navegar a la lista de estudiantes
2. Seleccionar un estudiante
3. Ir a la sección de "Registros" o acceder directamente:
   ```
   http://localhost:4200/records/student/1
   ```

### Probar Funcionalidades

#### ✅ Crear Registro
1. Hacer clic en **"Nuevo Registro"**
2. Verificar que el formulario se expande con animación
3. Seleccionar un tipo de registro del dropdown
4. Seleccionar una fecha (debería abrir un datepicker)
5. Escribir una descripción (mínimo 10 caracteres)
6. Verificar el contador de caracteres
7. Hacer clic en **"Guardar Registro"**
8. Confirmar notificación de éxito
9. Verificar que el registro aparece en la lista

#### ✅ Filtrar Registros
1. Observar los chips de filtro en la parte superior
2. Hacer clic en cada tipo de registro
3. Verificar que solo se muestran registros de ese tipo
4. Verificar el contador de registros
5. Hacer clic en **"Todos"** para ver todos los registros

#### ✅ Eliminar Registro
1. Hacer clic en el botón de menú (⋮) de un registro
2. Seleccionar **"Eliminar"**
3. Confirmar la eliminación en el diálogo
4. Verificar que el registro desaparece
5. Confirmar notificación de éxito

#### ✅ Validaciones del Formulario
1. Intentar guardar sin seleccionar tipo → Debe mostrar error
2. Intentar guardar con menos de 10 caracteres → Debe mostrar error
3. Dejar el campo de fecha vacío → Debe mostrar error
4. Verificar que el botón "Guardar" esté deshabilitado cuando el formulario es inválido

#### ✅ Navegación
1. Hacer clic en el botón de flecha atrás (←)
2. Verificar que navega a la lista de estudiantes

#### ✅ Estados Vacíos
1. Si no hay registros, verificar mensaje:
   - Icono de carpeta
   - Texto: "No hay registros"
   - Botón: "Crear Primer Registro"

---

## 📁 Test 2: Gestión de Archivos

### Acceder al Módulo
```
http://localhost:4200/records/files
```

### Probar Funcionalidades

#### ✅ Subir Archivo
1. Hacer clic en **"Subir Archivo"**
2. Seleccionar un archivo de tu computadora
3. Verificar la barra de progreso durante la carga
4. Confirmar notificación de éxito
5. Verificar que el archivo aparece en la tabla

#### ✅ Buscar Archivos
1. Escribir en el campo de búsqueda
2. Verificar que la tabla se filtra en tiempo real
3. Probar búsqueda por nombre de archivo
4. Probar búsqueda por tipo de archivo
5. Borrar la búsqueda y verificar que se muestran todos los archivos

#### ✅ Visualizar Tabla
1. Verificar columnas: Icono, Nombre, Tipo, Tamaño, Fecha, Usuario, Acciones
2. Observar iconos diferentes según tipo de archivo:
   - PDF → 📕 Rojo
   - Word → 📘 Azul
   - Excel → 📗 Verde
   - Imagen → 🖼️ Naranja
   - ZIP → 📦 Morado
3. Verificar formato de tamaño (KB, MB, etc.)
4. Verificar formato de fecha

#### ✅ Descargar Archivo
1. Hacer clic en el botón de descarga (⬇)
2. Verificar que se abre/descarga el archivo
3. Confirmar notificación de descarga

#### ✅ Eliminar Archivo
1. Hacer clic en el botón de menú (⋮)
2. Seleccionar **"Eliminar"**
3. Confirmar la eliminación
4. Verificar que el archivo desaparece de la tabla
5. Confirmar notificación de éxito

#### ✅ Validaciones de Upload
1. Intentar subir un archivo > 10MB
2. Verificar mensaje de error
3. Confirmar que el archivo no se sube

#### ✅ Estados Vacíos
1. Si no hay archivos, verificar mensaje:
   - Icono de nube
   - Texto: "No hay archivos"
   - Botón: "Subir Primer Archivo"

---

## 📱 Test 3: Responsive Design

### Mobile (< 768px)

#### Expediente de Estudiantes
1. Abrir en modo móvil (DevTools → Toggle device toolbar)
2. Verificar que el header se apila verticalmente
3. Verificar que los botones ocupan ancho completo
4. Verificar que el formulario es de una sola columna
5. Verificar que los chips de filtro se apilan correctamente
6. Verificar que las tarjetas de registro se ven bien

#### Gestión de Archivos
1. Verificar que el header se apila verticalmente
2. Verificar que la barra de búsqueda ocupa todo el ancho
3. Verificar que la tabla tiene scroll horizontal
4. Verificar que los botones son accesibles

---

## 🎨 Test 4: Diseño Visual

### Verificar Estilos

#### Colores
- ✅ Header con gradiente morado (667eea → 764ba2)
- ✅ Badges de registro con colores apropiados
- ✅ Iconos con colores según tipo
- ✅ Hover effects en tarjetas y botones

#### Animaciones
- ✅ Formulario se expande/colapsa suavemente
- ✅ Icono de carga pulsa durante upload
- ✅ Tarjetas tienen efecto hover (elevación)
- ✅ Transiciones suaves en todos los elementos

#### Tipografía
- ✅ Títulos claros y legibles
- ✅ Texto secundario con color apropiado
- ✅ Iconos alineados con texto
- ✅ Espaciado consistente

---

## 🔍 Test 5: Manejo de Errores

### Escenarios de Error

#### Sin Conexión al Backend
1. Desconectar el backend
2. Intentar cargar registros
3. Verificar mensaje de error
4. Intentar crear un registro
5. Verificar mensaje de error

#### Errores de Validación
1. Todos cubiertos en tests anteriores

#### Errores del Servidor
1. Si el backend devuelve 500
2. Verificar que se muestra mensaje de error apropiado

---

## ⚡ Test 6: Performance

### Verificar Carga Rápida
1. Abrir DevTools → Network
2. Recargar la página
3. Verificar tiempos de carga
4. Verificar que no hay errores 404

### Verificar Filtrado Eficiente
1. Crear múltiples registros
2. Alternar entre filtros
3. Verificar que es instantáneo
4. No debería haber parpadeos

---

## 📊 Checklist de Pruebas

### Expediente de Estudiantes
- [ ] Crear registro
- [ ] Validar campos obligatorios
- [ ] Filtrar por tipo
- [ ] Eliminar registro
- [ ] Cancelar formulario
- [ ] Navegación atrás
- [ ] Estado vacío
- [ ] Responsive mobile
- [ ] Animaciones suaves
- [ ] Notificaciones de éxito/error

### Gestión de Archivos
- [ ] Subir archivo
- [ ] Validar tamaño máximo
- [ ] Buscar archivo
- [ ] Descargar archivo
- [ ] Eliminar archivo
- [ ] Verificar iconos por tipo
- [ ] Verificar formato de tamaño
- [ ] Estado vacío
- [ ] Responsive mobile
- [ ] Barra de progreso

### General
- [ ] Sin errores en consola
- [ ] Sin warnings de Angular
- [ ] Accesibilidad (tooltips, labels)
- [ ] Colores y contraste
- [ ] Carga rápida
- [ ] Memoria estable

---

## 🐛 Reporte de Bugs

Si encuentras algún problema, documenta:

1. **Descripción**: ¿Qué sucedió?
2. **Pasos para reproducir**: ¿Cómo recrear el error?
3. **Comportamiento esperado**: ¿Qué debería pasar?
4. **Screenshots**: Capturas de pantalla si es posible
5. **Consola**: Mensajes de error en DevTools
6. **Navegador**: Chrome, Firefox, Safari, etc.
7. **Dispositivo**: Desktop, Mobile, Tablet

---

## ✅ Criterios de Aceptación

### El módulo está listo cuando:
- ✅ Todas las funcionalidades básicas funcionan
- ✅ No hay errores críticos en consola
- ✅ El diseño se ve bien en desktop y mobile
- ✅ Las animaciones son suaves
- ✅ Las validaciones funcionan correctamente
- ✅ Los mensajes de error son claros
- ✅ La navegación es intuitiva
- ✅ Los estados de carga se muestran apropiadamente

---

## 🎯 Pruebas Avanzadas (Opcional)

### Accesibilidad
1. Usar lector de pantalla
2. Navegación solo con teclado (Tab)
3. Verificar contraste de colores
4. Verificar textos alternativos

### Pruebas de Estrés
1. Crear 100+ registros
2. Subir múltiples archivos grandes
3. Filtrar con muchos datos
4. Verificar que no hay lag

### Pruebas de Integración
1. Conectar con backend real
2. Verificar autenticación
3. Verificar permisos de usuario
4. Verificar almacenamiento de datos

---

**Última actualización**: Febrero 23, 2026

¡Buenas pruebas! 🚀
