# PROMPT MAESTRO PARA ANTIGRAVITY

## Desarrollo de Inventory Generator AI --- React + JavaScript

Actúa como **arquitecto de software senior y desarrollador frontend
especializado en React**, con experiencia en aplicaciones empresariales,
tablas de datos, procesamiento de archivos Excel, arquitectura modular y
diseño de interfaces profesionales.

Tu tarea es diseñar y desarrollar una aplicación llamada
provisionalmente **Inventory Generator AI**. Trabaja directamente sobre
el proyecto abierto en el terminal de Antigravity.

------------------------------------------------------------------------

# 1. Contexto y problemática del negocio

La aplicación nace de una necesidad operativa real. En la empresa se
utiliza un sistema de gestión de inventario al que se incorporan nuevos
productos mediante la importación de archivos Excel. El usuario prepara
esos archivos manualmente utilizando plantillas específicas.

Actualmente el proceso es repetitivo, poco dinámico y propenso a
errores:

1.  El usuario parte de una fila existente de la plantilla.
2.  Copia esa fila para crear un nuevo registro.
3.  Modifica manualmente la descripción para cambiar la talla.
4.  Cambia los campos que corresponden al producto o a la marca.
5.  Repite el proceso para cada talla.
6.  Arrastra la esquina de las celdas para intentar continuar los
    códigos correlativos.
7.  Debe comprobar manualmente que no haya tallas duplicadas ni códigos
    repetidos.

La fila modelo contiene varios campos que no deben modificarse porque
representan valores estándar que requiere el sistema empresarial. En la
plantilla real de Jordan, la estructura tiene **18 columnas**. El
usuario no quiere reconstruir ni alterar esa estructura: necesita una
herramienta que facilite la creación de filas y que, al final, genere un
Excel compatible con el proceso de importación existente.

La aplicación debe reemplazar el trabajo repetitivo, no el sistema
empresarial de destino. Su resultado principal es un archivo Excel
preparado para que el usuario lo importe manualmente en el sistema de la
empresa.

## Objetivo principal

Construir una aplicación web local-first, instalable y escalable, que
permita:

-   Importar una plantilla Excel existente.
-   Visualizar y editar los registros en una tabla similar a una hoja de
    cálculo.
-   Reconocer productos y tallas a partir de sus datos.
-   Generar múltiples tallas automáticamente.
-   Agregar una sola talla siguiente cuando sea necesario.
-   Continuar generaciones anteriores sin reiniciar la secuencia.
-   Cambiar y configurar todos los parámetros antes de generar.
-   Evitar duplicados.
-   Mantener los códigos correlativos.
-   Aprender de las correcciones del usuario mediante un sistema de
    reglas y memoria de decisiones.
-   Exportar un `.xlsx` que conserve la estructura original y sea
    compatible con el sistema empresarial.

**No construir solamente un formulario CRUD.** La experiencia central
debe girar alrededor de una tabla de inventario y herramientas
contextuales de generación.

------------------------------------------------------------------------

# 2. Forma de trabajo y reglas para Antigravity

Antes de escribir código:

1.  Inspecciona el proyecto actual: estructura, dependencias, scripts y
    configuración.
2.  Si el proyecto está vacío, inicialízalo correctamente con React +
    Vite y JavaScript.
3.  Si ya existe código, reutiliza lo que esté bien estructurado. No
    destruyas ni reemplaces archivos sin entender su función.
4.  Presenta un plan breve de implementación y después ejecuta el
    trabajo por módulos.
5.  No generes toda la aplicación en un único componente.
6.  No acumules lógica de negocio dentro de componentes visuales.
7.  No dupliques funciones, estilos, validaciones ni constantes.
8.  No uses datos inventados como si fueran registros reales de la
    empresa.
9.  No inventes reglas de negocio que el usuario no haya confirmado.
    Cuando falte una regla, crea una configuración editable y deja claro
    su valor inicial.
10. No hardcodees códigos correlativos, marcas, categorías, rangos,
    columnas ni valores de plantilla dentro de múltiples archivos.
11. No agregues una API externa de IA ni credenciales de servicios
    externos en esta primera etapa.
12. Mantén el proyecto ejecutable durante el desarrollo y verifica cada
    módulo antes de avanzar.
13. Si encuentras una decisión que depende de una plantilla todavía no
    proporcionada (por ejemplo, Nike o Adidas), prepara una
    configuración adaptable; no inventes su estructura.
14. Antes de finalizar, ejecuta las comprobaciones disponibles: build,
    lint si existe y pruebas relevantes. Corrige los errores que
    introduzcas.

No te limites a describir lo que harías: implementa una base funcional,
organizada y preparada para crecer. No avances a ciegas si una decisión
puede provocar pérdida de datos o incompatibilidad del Excel.

------------------------------------------------------------------------

# 3. Stack tecnológico inicial

Utiliza estas tecnologías, salvo que exista una incompatibilidad real en
el proyecto:

-   **React** para la interfaz.
-   **Vite** como herramienta de desarrollo y build.
-   **JavaScript** como lenguaje inicial. No introducir TypeScript sin
    autorización.
-   **Tailwind CSS** para todos los estilos de interfaz.
-   **ExcelJS** para leer, modificar y exportar archivos `.xlsx`,
    procurando conservar estilos, hojas, encabezados, valores y
    estructura.
-   **Dexie + IndexedDB** para persistencia local de productos,
    configuraciones, sesiones, historial y decisiones aprendidas.
-   **React Context o una solución de estado ligera** solo cuando sea
    necesaria para compartir estado. Evita introducir librerías
    innecesarias.
-   **vite-plugin-pwa** en una fase posterior o cuando la base funcional
    esté estable, para permitir instalación y funcionamiento offline.

No agregar backend en esta primera versión. La aplicación debe poder
funcionar localmente y no depender de internet para sus funciones
principales. La IA externa tampoco es requisito inicial.

------------------------------------------------------------------------

# 4. Arquitectura obligatoria: modular y con responsabilidades propias

Implementa una arquitectura modular, escalable y coherente. Cada módulo
debe tener una responsabilidad clara. Evita componentes gigantes y
archivos que mezclen interfaz, reglas, persistencia y procesamiento
Excel.

Estructura de referencia (puedes ajustarla si existe una razón técnica,
pero conserva la separación de responsabilidades):

``` text
src/
├── app/
│   ├── App.jsx
│   ├── router/
│   ├── providers/
│   └── layouts/
│       └── MainLayout.jsx
│
├── components/
│   ├── ui/
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Select.jsx
│   │   ├── Modal.jsx
│   │   ├── Dropdown.jsx
│   │   ├── Tooltip.jsx
│   │   ├── Badge.jsx
│   │   ├── ConfirmDialog.jsx
│   │   └── ...
│   ├── layout/
│   │   ├── Sidebar.jsx
│   │   ├── SidebarItem.jsx
│   │   ├── Topbar.jsx
│   │   └── PageContainer.jsx
│   └── data-display/
│       ├── DataTable.jsx
│       ├── EmptyState.jsx
│       └── ...
│
├── modules/
│   ├── inventory/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── utils/
│   │   └── index.js
│   │
│   ├── product-management/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── validators/
│   │   └── index.js
│   │
│   ├── size-engine/
│   │   ├── components/
│   │   ├── rules/
│   │   ├── services/
│   │   ├── utils/
│   │   └── index.js
│   │
│   ├── generation-sessions/
│   │   ├── components/
│   │   ├── services/
│   │   └── index.js
│   │
│   ├── templates/
│   │   ├── components/
│   │   ├── services/
│   │   └── index.js
│   │
│   ├── excel/
│   │   ├── services/
│   │   │   ├── importExcel.js
│   │   │   ├── exportExcel.js
│   │   │   └── templateAdapter.js
│   │   ├── validators/
│   │   └── index.js
│   │
│   ├── intelligence/
│   │   ├── recognition/
│   │   ├── learning/
│   │   ├── rules/
│   │   └── index.js
│   │
│   ├── settings/
│   │   ├── components/
│   │   ├── services/
│   │   └── index.js
│   │
│   └── history/
│       ├── components/
│       ├── services/
│       └── index.js
│
├── shared/
│   ├── constants/
│   ├── hooks/
│   ├── utils/
│   ├── validators/
│   └── types/ (solo documentación JSDoc si se usa JavaScript)
│
├── database/
│   ├── db.js
│   ├── schema.js
│   └── repositories/
│
├── styles/
│   ├── index.css
│   ├── tokens.css
│   └── ...
│
└── main.jsx
```

Principios obligatorios:

-   Los componentes presentan información y capturan interacciones; no
    contienen reglas complejas.
-   Los servicios implementan operaciones de negocio.
-   Los repositorios encapsulan acceso a IndexedDB.
-   Los hooks conectan estado y lógica con la interfaz.
-   Las reglas de tallas y generación deben ser funciones puras siempre
    que sea posible.
-   La importación y exportación Excel deben estar aisladas del resto de
    la aplicación.
-   Las configuraciones deben tener una única fuente de verdad.
-   Utiliza nombres descriptivos y consistentes.
-   Usa JSDoc para documentar contratos, objetos complejos y funciones
    importantes.
-   Evita `any` (no es necesario en JavaScript), `eval`, código
    duplicado y abstracciones innecesarias.
-   No crees archivos por crear: cada archivo debe aportar una
    responsabilidad real.

------------------------------------------------------------------------

# 5. Diseño visual y experiencia de usuario

Quiero un diseño profesional, moderno, sobrio y cuidado. No quiero el
típico dashboard administrativo genérico, ni una interfaz aburrida, ni
un diseño recargado.

## Paleta visual

**No utilizar colores fuertes ni acentos cromáticos llamativos.** La
identidad visual debe construirse con tonalidades neutras:

-   Gris muy claro para fondos principales.
-   Blanco o gris casi blanco para superficies y paneles.
-   Grises medios para bordes, divisores y elementos secundarios.
-   Gris oscuro para texto principal.
-   Grafito para elementos de navegación activos y acciones importantes.
-   Tonos de gris diferenciados para hover, focus y estados.

No usar azul eléctrico, morado, verde intenso, naranja, rojo saturado ni
degradados coloridos. Los estados pueden distinguirse mediante texto,
iconos, bordes, contraste y tonalidades neutras. Si una alerta necesita
énfasis, utilizar un tratamiento sobrio y accesible, sin convertir la
interfaz en una combinación de colores.

## Tipografía

-   Utilizar una sola familia tipográfica en toda la aplicación.
-   Definirla globalmente y aplicarla de forma consistente.
-   Mantener una escala tipográfica coherente para títulos, subtítulos,
    etiquetas, tablas, ayudas y botones.
-   Evitar tamaños aleatorios y cambios de tipografía entre componentes.
-   Priorizar legibilidad y densidad adecuada para trabajar con muchas
    filas.

## Sistema de estilos

-   Tailwind CSS será el mecanismo principal de estilos.
-   Crear tokens reutilizables para colores neutros, espaciado, radios,
    sombras, tamaños y tipografía.
-   Centralizar estilos globales y utilidades compartidas.
-   Reutilizar componentes de interfaz.
-   No utilizar estilos inline para resolver el diseño.
-   No usar valores visuales arbitrarios repetidos en múltiples
    archivos.
-   No crear CSS independiente para cada componente si Tailwind y los
    componentes compartidos resuelven el caso.
-   No utilizar estilos hardcodeados de forma desordenada.
-   No instalar librerías visuales pesadas si no aportan valor.

La interfaz debe ser responsive y escalable, pero su prioridad es el uso
en laptop/desktop, porque el usuario trabaja con tablas de inventario
extensas.

## Sidebar obligatorio

Crear un sidebar persistente, elegante y organizado. Debe incluir como
mínimo:

1.  **Panel principal**
    -   Resumen de actividad.
    -   Productos cargados.
    -   Registros generados en la sesión.
    -   Estado de la plantilla activa.
2.  **Inventario**
    -   Tabla de productos.
    -   Importar Excel.
    -   Crear o agregar producto.
3.  **Generador de tallas**
    -   Generación por rango.
    -   Agregar siguiente talla.
    -   Sesiones de generación.
4.  **Inteligencia**
    -   Reglas de reconocimiento.
    -   Historial de correcciones.
    -   Aprendizaje y sugerencias.
    -   Estado de las reglas.
5.  **Plantillas**
    -   Administrar plantillas.
    -   Configurar columnas y valores predeterminados.
    -   Asociar plantilla con marca.
6.  **Configuración**
    -   Marcas.
    -   Categorías.
    -   Perfiles de tallas.
    -   Correlativos.
    -   Reglas de duplicados.
    -   Preferencias de exportación.
7.  **Historial**
    -   Importaciones.
    -   Generaciones.
    -   Exportaciones.
    -   Cambios y correcciones.

El sidebar debe permitir navegación clara, estados activos visibles y
una versión compacta si es necesario. No llenar la pantalla de tarjetas
decorativas.

------------------------------------------------------------------------

# 6. Plantilla Excel y estructura de datos

El usuario ya proporcionó el archivo `PLANTILLA JORDAN.xlsx`. Está
disponible en el contexto del proyecto/conversación y debe utilizarse
como referencia cuando se incorpore físicamente al proyecto.

Se inspeccionó la plantilla Jordan y contiene una hoja llamada
`Plantilla Producto`, con **18 columnas y estos encabezados exactos,
respetando su escritura**:

1.  `Codigo`
2.  `Descripcion`
3.  `CodigoFabrica`
4.  `MarcaDescripcion`
5.  `ClasificacionProductoServicioDescripcion`
6.  `Activo`
7.  `CategoriaProductoDescripcion`
8.  `ArticuloCompra`
9.  `ArticuloVenta`
10. `ArticuloIventario`
11. `DescripcionAlternativa`
12. `UnidadDescripcion`
13. `UnidadCompra`
14. `UnidadAlmacenamiento`
15. `PersonaCodigo`
16. `ImpuestoAbreviacion`
17. `AlmacenCodigo`
18. `CategoriaContableDescripcion`

El archivo inspeccionado tiene registros desde la fila 2. Un registro de
ejemplo real es:

  Campo                                      Valor
  ------------------------------------------ ------------------------------------
  Codigo                                     P00298
  Descripcion                                DQ8425 601 - AIR JORDAN MID KID 27
  CodigoFabrica                              DQ8425 601
  MarcaDescripcion                           JORDAN
  ClasificacionProductoServicioDescripcion   ZAPATILLAS
  Activo                                     True
  CategoriaProductoDescripcion               UNISEX
  ArticuloCompra                             True
  ArticuloVenta                              True
  ArticuloIventario                          True
  DescripcionAlternativa                     Vacío
  UnidadDescripcion                          UNIDAD
  UnidadCompra                               True
  UnidadAlmacenamiento                       True
  PersonaCodigo                              Vacío
  ImpuestoAbreviacion                        IGV
  AlmacenCodigo                              0222
  CategoriaContableDescripcion               MERCADERIA NACIONALES

El usuario ha explicado que, al crear una fila a partir de una fila
modelo, los campos que habitualmente cambian son:

-   `Codigo`
-   `Descripcion`
-   `CodigoFabrica`
-   `MarcaDescripcion`
-   `CategoriaProductoDescripcion`
-   `AlmacenCodigo`

Los demás campos se mantienen según la plantilla o el registro de
referencia. No asumir que todos los productos deben tener siempre
exactamente los mismos valores: permitir que los valores predeterminados
sean configurables por plantilla y que el usuario pueda editarlos si lo
necesita.

**Importante:** la fila modelo original no debe eliminarse ni alterarse
accidentalmente. La aplicación debe conservarla como referencia y
trabajar con copias/registros derivados.

El archivo de Jordan inspeccionado contiene como último registro
`P00298` y `AlmacenCodigo` `0222`. Son datos de referencia del archivo
proporcionado, no constantes permanentes. En cada importación, detectar
los últimos códigos reales y continuar a partir de ellos.

No asumir que Nike y Adidas tienen exactamente los mismos valores,
columnas o plantillas. El usuario trabaja con tres marcas: `JORDAN`,
`NIKE` y `ADIDAS`. Cada marca debe poder asociarse a su propia
plantilla/configuración. Las plantillas Nike y Adidas se incorporarán
cuando el usuario las proporcione.

La aplicación debe permitir mapear columnas si una plantilla futura
tiene encabezados u orden distintos. No alterar nombres de columnas sin
autorización.

------------------------------------------------------------------------

# 7. Importación y visualización de Excel

Crear una experiencia para importar el archivo `.xlsx`.

Al importar:

1.  Validar extensión y estructura.
2.  Mostrar nombre del archivo y hoja detectada.
3.  Leer encabezados reales.
4.  Detectar columnas obligatorias y faltantes.
5.  Mostrar errores comprensibles si el archivo no corresponde a una
    plantilla compatible.
6.  Detectar los registros existentes.
7.  Identificar valores relevantes para configuración y correlativos.
8.  Mantener los valores vacíos como vacíos, sin convertirlos
    arbitrariamente en texto.
9.  Permitir revisar los datos antes de confirmar la importación.
10. No modificar el archivo original.

Después de importar, mostrar una tabla editable con las 18 columnas de
la plantilla Jordan.

La tabla debe incluir:

-   Encabezado claro y legible.
-   Scroll horizontal cuando sea necesario.
-   Encabezado fijo al desplazarse, si la solución elegida lo soporta.
-   Selección de fila.
-   Edición de celdas.
-   Indicadores discretos de cambios pendientes.
-   Búsqueda por código, descripción y código de fábrica.
-   Filtros por marca y categoría.
-   Ordenamiento.
-   Paginación o virtualización si el volumen lo requiere.
-   Menú contextual al hacer clic derecho.
-   Confirmación antes de eliminar registros.
-   Deshacer cambios recientes cuando sea viable.

No sacrificar la legibilidad por mostrar las 18 columnas
simultáneamente.

------------------------------------------------------------------------

# 8. Generación progresiva de tallas

Esta es una de las funcionalidades centrales y debe tener prioridad.

El usuario quiere seleccionar una fila y, mediante clic derecho,
disponer de acciones como:

-   Generar columna de tallas.
-   Agregar siguiente talla.
-   Editar configuración de generación.
-   Duplicar registro.
-   Editar registro.
-   Eliminar registro.

## 8.1 Reconocimiento de producto

A partir de la fila seleccionada, analizar:

-   `Codigo`
-   `Descripcion`
-   `CodigoFabrica`
-   `MarcaDescripcion`
-   `CategoriaProductoDescripcion`

Ejemplo:

`DQ8425 601 - AIR JORDAN MID KID 36`

El sistema debe poder identificar, cuando sea posible:

-   Código de fábrica: `DQ8425 601`
-   Modelo: `AIR JORDAN MID KID`
-   Talla detectada: `36`
-   Marca: `JORDAN`
-   Categoría existente: `UNISEX`

La extracción de talla debe ser robusta. No asumir que cualquier número
en la descripción es una talla: los códigos de fábrica y números que
formen parte del nombre del modelo no deben confundirse con la talla.
Diseñar una estrategia de reconocimiento configurable y permitir
confirmación si existe ambigüedad.

## 8.2 Generar columna

Al seleccionar **Generar columna de tallas**:

1.  Analizar la fila seleccionada.
2.  Detectar la talla de referencia.
3.  Reconocer el producto y su configuración.
4.  Consultar el historial y los registros ya existentes del mismo
    producto.
5.  Determinar las tallas que faltan dentro del rango configurado.
6.  Mostrar una vista previa.
7.  Permitir editar los parámetros antes de confirmar.
8.  Generar únicamente las tallas faltantes.
9.  Asignar los códigos correlativos.
10. Mantener los valores fijos heredados de la fila modelo o de la
    plantilla.

No generar duplicados. Si una talla ya existe, omitirla e indicarlo en
el resumen.

## 8.3 Agregar siguiente talla

Debe existir una acción independiente **Agregar siguiente talla**.

Su comportamiento:

1.  Identificar el producto de la fila seleccionada.
2.  Consultar las tallas ya registradas para ese producto.
3.  Calcular la siguiente talla válida según el perfil y el intervalo
    configurado.
4.  Comprobar duplicados.
5.  Crear una única fila.
6.  Mantener los campos heredados.
7.  Asignar los siguientes códigos.

Ejemplo: si existen las tallas 36, 36.5, 37, 37.5, 38, 38.5 y 39,
agregar la siguiente talla configurada (por ejemplo, 39.5 o 40 según el
perfil definido). No fijar una regla universal sin configuración.

## 8.4 Generación progresiva y continuidad

El sistema debe recordar el progreso de cada producto.

Ejemplo de flujo:

-   Existe una fila con talla 36.
-   Se genera la columna hasta 39.
-   Más adelante se agregan tallas individuales.
-   Se llega a 41.
-   El usuario vuelve a seleccionar Generar columna.
-   El sistema reconoce que el producto ya tiene registros hasta 41.
-   Propone continuar desde la siguiente talla válida, por ejemplo 42,
    42.5, 43, etc., de acuerdo con el perfil y las reglas configuradas.

**Nunca reiniciar la secuencia desde la talla inicial si ya hay
registros posteriores.**

El estado debe calcularse consultando los registros reales, no depender
únicamente de un contador en memoria. Si el usuario elimina una fila,
importa un Excel actualizado o edita una talla, la próxima generación
debe recalcularse.

## 8.5 Cambiar parámetros entre generaciones

Después de generar tallas de un producto, el usuario puede iniciar otra
generación y cambiar parámetros.

Ejemplo:

-   Termina de generar Jordan desde 36 hasta 39.
-   Abre una nueva generación.
-   El sistema recupera los datos anteriores como referencia.
-   El usuario puede cambiar marca, categoría, código de fábrica,
    descripción, perfil de tallas, talla inicial, talla final e
    intervalo.
-   Puede generar una nueva configuración sin arrastrar silenciosamente
    los datos anteriores.

Debe haber dos opciones claramente diferenciadas:

**Continuar producto:** conserva identidad y configuración del producto,
salvo cambios explícitos.

**Usar datos anteriores como referencia / Nuevo producto:** permite
reutilizar los datos visibles, pero editar libremente marca, código de
fábrica, descripción, categoría y demás parámetros. Debe crear una
identidad de producto nueva cuando corresponda.

Nunca asumir que cambiar la marca de un producto mantiene
automáticamente el mismo código de fábrica o la misma identidad. Mostrar
una vista previa y validar posibles conflictos.

------------------------------------------------------------------------

# 9. Reglas de tallas y clasificación

El usuario trabaja con tres perfiles generales:

-   Hombre.
-   Mujer.
-   Niño.

Ha mencionado estos rangos generales iniciales:

  Perfil     Desde   Hasta
  -------- ------- -------
  Hombre      39.5      46
  Mujer         35      41
  Niño          19      35

También ha planteado ejemplos operativos más específicos:

-   Una referencia con talla 36 puede sugerir el perfil de mujer y
    generar desde 35.5 hasta 39.
-   Una referencia con talla 40 puede sugerir un perfil de hombre y
    generar desde 40 hasta 44.
-   Una referencia infantil puede utilizar el rango de niño.

Estos ejemplos y rangos deben tratarse como **reglas iniciales
configurables**, no como verdades universales. Hay solapamientos entre
tallas y posibles excepciones por modelo, marca o línea de producto.

## Requisitos

-   Crear perfiles de tallas editables.
-   Configurar talla mínima y máxima.
-   Configurar el intervalo (por ejemplo, 0.5 o 1).
-   Permitir definir secuencias explícitas cuando no sean intervalos
    uniformes.
-   Permitir reglas por marca, modelo, categoría y perfil.
-   Permitir excepciones por producto.
-   Definir prioridad entre reglas.
-   Detectar conflictos entre rangos.
-   Mostrar por qué se sugirió una clasificación.
-   Permitir corrección manual.
-   Guardar la corrección como conocimiento reutilizable.

La categoría del Excel puede ser `UNISEX`, `DAMA` o `HOMBRE`. El perfil
de tallas `NIÑO` no debe convertirse automáticamente en una categoría
Excel sin una regla de mapeo configurada. Crear una sección de
configuración que relacione perfiles internos con los valores válidos de
`CategoriaProductoDescripcion`.

El usuario quiere que la clasificación pueda ser automática, pero si
existen datos ambiguos o reglas contradictorias, mostrar una sugerencia
y pedir confirmación. La automatización no debe inventar certezas.

------------------------------------------------------------------------

# 10. Identidad de producto y prevención de duplicados

Diseñar una estrategia de identidad configurable.

Como punto de partida, evaluar una combinación de:

-   Marca.
-   Código de fábrica.
-   Modelo normalizado.
-   Talla.

No utilizar únicamente la descripción completa, porque puede cambiar el
formato del texto. Tampoco asumir que `CodigoFabrica` es siempre único
globalmente sin validar el contexto.

Antes de agregar una fila:

1.  Normalizar espacios y texto de comparación.
2.  Buscar registros existentes del mismo producto.
3.  Comparar la talla normalizada.
4.  Si ya existe, no insertar.
5.  Mostrar qué registro provocó el conflicto.
6.  Permitir revisar el caso sin duplicar por accidente.

Distinguir entre:

-   Producto/modelo.
-   Variante por talla.
-   Fila de inventario.
-   Código interno de registro.

El usuario eligió que la generación agregue solamente tallas faltantes.

------------------------------------------------------------------------

# 11. Códigos correlativos

Los códigos internos deben continuar a partir del último registro válido
detectado en el Excel importado.

Ejemplo de formato:

-   `P00298`
-   `P00299`
-   `P00300`

El código `AlmacenCodigo` también debe continuar según el patrón real de
la plantilla y su configuración.

Requisitos:

-   Detectar prefijo y parte numérica.
-   Detectar el último código válido.
-   Preservar ceros a la izquierda.
-   Configurar prefijo y longitud.
-   Evitar duplicados.
-   No codificar como constantes valores de ejemplo como `P00298` o
    `0222`.
-   Generar códigos de forma centralizada.
-   Reservar/asignar códigos de forma segura dentro de una operación de
    generación.
-   Si se cancela una vista previa antes de confirmar, no consumir
    correlativos.
-   Si se elimina una fila después de generada, no reutilizar
    automáticamente su código sin una política explícita.
-   Detectar códigos duplicados o inconsistentes en el Excel importado y
    advertir al usuario.

No asumir que todos los correlativos necesariamente avanzan igual. La
configuración de cada plantilla debe definir la estrategia de cada
columna correlativa.

------------------------------------------------------------------------

# 12. Sistema de inteligencia y aprendizaje

El usuario desea una especie de IA propia, pero la primera versión debe
ser local y sin depender de una API externa.

Implementar una arquitectura híbrida:

## 12.1 Motor determinista de reglas

Responsable de:

-   Extraer tallas.
-   Identificar códigos de fábrica.
-   Normalizar descripciones.
-   Aplicar perfiles de tallas.
-   Calcular siguientes tallas.
-   Validar rangos.
-   Detectar duplicados.
-   Generar códigos correlativos.

Los resultados críticos deben ser reproducibles y comprobables. No
delegar generación de códigos o prevención de duplicados a un modelo
probabilístico.

## 12.2 Memoria de decisiones

Guardar localmente:

-   Producto analizado.
-   Datos detectados.
-   Sugerencia original.
-   Decisión final del usuario.
-   Regla aplicada.
-   Corrección realizada.
-   Fecha y contexto de la corrección.

Cuando aparezca un producto o patrón similar, el sistema puede recuperar
decisiones anteriores y utilizarlas como referencia.

## 12.3 Aprendizaje progresivo

-   Guardar correcciones del usuario.
-   Permitir revisar y editar reglas aprendidas.
-   Mostrar el origen de cada sugerencia: regla general, regla de marca,
    regla de producto o corrección histórica.
-   No convertir una corrección aislada en regla global automáticamente.
-   Evitar que una decisión incorrecta se propague.
-   Permitir desactivar, modificar o eliminar una regla aprendida.
-   Separar reglas explícitas configuradas por el usuario de patrones
    sugeridos por el sistema.

No afirmar que el sistema está entrenando un modelo de Machine Learning
si solo está guardando reglas o ejemplos. En esta primera etapa se
implementa memoria y aprendizaje basado en reglas/casos. La
incorporación de un modelo ML real queda preparada para una fase futura,
cuando existan suficientes datos verificados.

------------------------------------------------------------------------

# 13. Configuración completa desde el sidebar

El usuario quiere poder modificar los parámetros necesarios. No dejar
valores importantes escondidos en el código.

Crear pantallas o secciones de configuración:

## Marcas

-   Jordan.
-   Nike.
-   Adidas.
-   Agregar, editar, desactivar marcas.
-   Asociar una plantilla y valores predeterminados por marca.

## Categorías

-   Unisex.
-   Dama.
-   Hombre.
-   Permitir configurar categorías válidas para la plantilla importada.
-   Mapeo entre perfil de tallas interno y categoría del Excel.

## Perfiles de tallas

-   Hombre.
-   Mujer.
-   Niño.
-   Rango inicial/final.
-   Intervalo.
-   Secuencia personalizada.
-   Reglas de clasificación.
-   Excepciones por marca/modelo.
-   Prioridad de reglas.

## Correlativos

-   Prefijo.
-   Longitud.
-   Valor inicial o último valor detectado.
-   Columna a la que aplica.
-   Formato y reglas de incremento.
-   Validación de duplicados.

## Plantillas

-   Nombre.
-   Marca asociada.
-   Hoja.
-   Encabezados.
-   Orden de columnas.
-   Valores predeterminados.
-   Campos editables.
-   Campos heredados.
-   Campos correlativos.
-   Mapeo de columnas.
-   Reglas de exportación.

## Generación

-   Comportamiento de generación por rango.
-   Comportamiento de agregar siguiente talla.
-   Intervalo predeterminado.
-   Política de tallas faltantes.
-   Tratamiento de duplicados.
-   Confirmaciones antes de insertar.
-   Vista previa.

## Inteligencia

-   Activar/desactivar sugerencias.
-   Historial de decisiones.
-   Reglas aprendidas.
-   Confianza o nivel de certeza, si se implementa.
-   Revisión y corrección de sugerencias.
-   Restablecer aprendizaje con confirmación.

## Datos locales

-   Exportar respaldo.
-   Restaurar respaldo.
-   Limpiar datos con confirmación.
-   Consultar almacenamiento y estado local.

Todas las configuraciones deben persistir en IndexedDB y sobrevivir al
cierre del navegador.

------------------------------------------------------------------------

# 14. Exportación Excel: requisito crítico

La exportación es uno de los requisitos más importantes.

El resultado debe seguir siendo un archivo `.xlsx` compatible con el
sistema empresarial.

Requisitos:

1.  Utilizar como base la plantilla importada.
2.  Conservar el nombre de la hoja cuando corresponda.
3.  Conservar los encabezados exactos.
4.  Conservar el orden de las 18 columnas de Jordan.
5.  Mantener valores fijos heredados.
6.  Mantener celdas vacías como celdas vacías.
7.  Respetar tipos y formatos existentes cuando sea posible.
8.  Agregar registros en las filas correspondientes sin alterar la
    estructura.
9.  Evitar agregar columnas auxiliares al archivo final.
10. No exportar datos internos de aprendizaje ni información de
    interfaz.
11. Validar que todos los registros tengan los campos obligatorios.
12. Mostrar un resumen antes de descargar.
13. Permitir descargar el Excel final.

La exportación debe utilizar un adaptador por plantilla. No asumir que
Nike y Adidas comparten exactamente la estructura Jordan.

No reconstruir el Excel desde cero si se puede trabajar sobre el
workbook importado. Verificar las limitaciones de ExcelJS respecto de
elementos avanzados de Excel y documentar cualquier elemento que no
pueda preservarse fielmente. Si la plantilla incluye elementos
incompatibles, informar antes de prometer fidelidad total.

------------------------------------------------------------------------

# 15. Experiencia de usuario y flujos principales

Implementar como mínimo estos flujos:

## Flujo A: primera importación

1.  Usuario abre la aplicación.
2.  Selecciona o importa su plantilla.
3.  La aplicación analiza el archivo.
4.  Muestra hoja, columnas, cantidad de registros y códigos detectados.
5.  Usuario revisa y confirma.
6.  Se muestra la tabla de inventario.

## Flujo B: generar tallas

1.  Usuario selecciona una fila.
2.  Abre el menú contextual con clic derecho.
3.  Selecciona Generar columna de tallas.
4.  El sistema analiza el producto.
5.  Muestra talla detectada, perfil sugerido y rango.
6.  Usuario puede modificar todos los parámetros.
7.  Se muestra vista previa de las tallas faltantes.
8.  Usuario confirma.
9.  Se insertan únicamente las tallas que no existen.
10. Se actualizan correlativos e historial.

## Flujo C: agregar siguiente talla

1.  Usuario selecciona un producto.
2.  Abre el menú contextual.
3.  Selecciona Agregar siguiente talla.
4.  Sistema consulta el historial real de variantes.
5.  Calcula la siguiente talla válida.
6.  Comprueba duplicados.
7.  Muestra vista previa de una sola fila.
8.  Usuario confirma.
9.  Se inserta la fila.

## Flujo D: continuar una generación anterior

1.  Usuario vuelve a seleccionar un producto.
2.  El sistema reconoce sus registros previos.
3.  Identifica la última talla existente.
4.  Propone continuar desde la siguiente talla válida.
5.  No reinicia el rango.
6.  Permite cambiar parámetros explícitamente antes de confirmar.

## Flujo E: reutilizar datos para otro producto

1.  Usuario selecciona una generación anterior.
2.  Elige usar sus datos como referencia.
3.  Modifica marca, código de fábrica, descripción, categoría o perfil.
4.  El sistema trata el resultado como una nueva identidad cuando
    corresponda.
5.  Valida duplicados.
6.  Genera una vista previa antes de guardar.

## Flujo F: exportar

1.  Usuario selecciona Exportar.
2.  Sistema valida registros.
3.  Muestra cantidad de filas nuevas, errores y advertencias.
4.  Usuario confirma.
5.  Se genera el `.xlsx`.
6.  Se registra la exportación en el historial.

------------------------------------------------------------------------

# 16. Seguridad, integridad y recuperación

Aunque sea una aplicación local, debe cuidar los datos:

-   No modificar el archivo original importado.
-   Mantener una copia de trabajo.
-   Confirmar acciones destructivas.
-   Permitir deshacer cambios recientes cuando sea viable.
-   Persistir cambios de forma consistente.
-   Evitar pérdida de datos al cerrar o recargar.
-   Mostrar errores comprensibles.
-   No ocultar errores de importación o exportación.
-   Ofrecer respaldo y restauración de datos.
-   No exponer información sensible en logs innecesarios.
-   No subir automáticamente archivos o datos de inventario a servicios
    externos.

------------------------------------------------------------------------

# 17. Alcance de la primera versión (MVP)

Prioriza una versión funcional y sólida. Orden de implementación:

### Fase 1 --- Base del proyecto

-   Inspección e inicialización.
-   Arquitectura modular.
-   Layout y sidebar.
-   Sistema de diseño neutro.
-   Navegación.

### Fase 2 --- Plantillas e inventario

-   Importar Excel.
-   Analizar columnas.
-   Mostrar tabla.
-   Editar registros.
-   Persistencia local.

### Fase 3 --- Motor de tallas

-   Reconocimiento de talla.
-   Perfiles configurables.
-   Generar tallas faltantes.
-   Agregar siguiente talla.
-   Continuidad progresiva.
-   Prevención de duplicados.

### Fase 4 --- Correlativos y exportación

-   Detección de últimos códigos.
-   Generación segura.
-   Exportación basada en plantilla.
-   Validación del archivo.

### Fase 5 --- Inteligencia y aprendizaje

-   Historial de correcciones.
-   Memoria de decisiones.
-   Reglas aprendidas revisables.
-   Sugerencias explicables.

### Fase 6 --- PWA y publicación

-   Instalación local.
-   Offline.
-   Build de producción.
-   Preparación para GitHub y Vercel.

No implementar Machine Learning real ni integración con IA externa hasta
que el motor principal funcione y el usuario lo autorice.

------------------------------------------------------------------------

# 18. Criterios de aceptación

La primera versión se considerará satisfactoria cuando:

-   Se pueda importar una plantilla `.xlsx`.
-   La aplicación identifique sus columnas.
-   Se visualicen los registros en una tabla editable.
-   Se pueda seleccionar una fila y abrir un menú contextual.
-   Se pueda reconocer una talla de referencia sin confundirla con el
    código de fábrica.
-   Se pueda generar un conjunto de tallas faltantes.
-   Se pueda agregar una sola talla siguiente.
-   Se pueda volver a generar y continuar desde la última talla
    existente.
-   Se puedan editar los parámetros antes de generar.
-   Se pueda reutilizar una configuración anterior para crear otro
    producto.
-   No se generen variantes duplicadas.
-   Los códigos correlativos continúen correctamente.
-   Se puedan configurar marcas, categorías, perfiles, rangos y valores
    predeterminados.
-   Se conserven los campos heredados de la plantilla.
-   Se pueda exportar un Excel compatible.
-   Los datos locales persistan al cerrar y volver a abrir la
    aplicación.
-   La interfaz sea coherente, responsive y utilice un sistema de diseño
    reutilizable.
-   El código esté organizado por módulos y responsabilidades.

------------------------------------------------------------------------

# 19. Instrucción final de ejecución

Empieza inspeccionando el proyecto actual. Después:

1.  Resume brevemente la estructura encontrada.
2.  Presenta la estructura modular definitiva.
3.  Implementa la base del proyecto y el sistema visual.
4.  Construye el sidebar y la navegación.
5.  Desarrolla cada módulo por fases.
6.  Verifica que la aplicación compile y funcione.
7.  Documenta cómo ejecutar el proyecto en desarrollo y cómo generar el
    build de producción.

**No sacrifiques arquitectura, mantenibilidad ni integridad de los
archivos Excel por avanzar más rápido.**

El resultado debe sentirse como una herramienta empresarial moderna,
sobria y bien diseñada, no como un ejercicio académico ni una plantilla
genérica de dashboard.

La prioridad es construir una base sólida, configurable y extensible que
pueda evolucionar junto con las necesidades reales del usuario.
