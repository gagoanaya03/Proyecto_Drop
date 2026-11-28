# Documento complementario: especificación avanzada del generador de inventario Excel

> **Este documento complementa el archivo `PROMPT_INVENTORY_GENERATOR_AI.md`.** No lo reemplaza. Antigravity debe leer ambos documentos antes de diseñar o modificar el proyecto. Si existe una contradicción, debe respetar primero las restricciones explícitas del usuario y la estructura real de `PLANTILLA JORDAN.xlsx`; no debe inventar columnas ni formatos.

## 1. Regla principal: el Excel descargable debe ser el Excel de la empresa

La aplicación no debe producir un Excel genérico, una tabla nueva con encabezados parecidos ni un archivo CSV renombrado. El resultado descargable debe ser un `.xlsx` compatible con el sistema de la empresa y construido a partir de la plantilla original que el usuario cargó.

**La plantilla es el contrato de intercambio con el sistema empresarial.** La aplicación puede ofrecer una interfaz moderna y cómoda, pero al exportar debe volver a la estructura que espera el sistema.

Requisitos obligatorios:

1. Importar el archivo Excel original del usuario.
2. Identificar y conservar la hoja `Plantilla Producto`.
3. Mantener exactamente los 18 encabezados, su texto y su orden.
4. Mantener el orden de las columnas, sin agregar columnas auxiliares.
5. Conservar los registros originales que el usuario no haya decidido modificar.
6. Conservar los valores fijos, los valores vacíos y los tipos de datos tal como corresponda.
7. Conservar, en la medida técnicamente posible, los estilos, formatos, anchos de columna, alturas de fila, bordes, alineaciones, fuentes, rellenos y demás características del libro original.
8. Incorporar las nuevas filas dentro de esa misma hoja y con el mismo esquema.
9. Descargar el resultado como archivo `.xlsx` real.
10. Antes de habilitar la descarga, validar que el archivo final siga teniendo los encabezados esperados y que cada fila tenga exactamente 18 campos.

No se debe reconstruir el archivo desde cero usando solo los valores visibles. Se debe modificar una copia del libro importado y exportar esa copia. Si una biblioteca no conserva alguna característica avanzada del libro, se debe detectar y comunicar; no se debe afirmar que el formato quedó idéntico si no se ha comprobado.

## 2. Inspección concreta de `PLANTILLA JORDAN.xlsx`

La plantilla proporcionada fue inspeccionada directamente. Estos son sus datos estructurales:

| Propiedad | Valor observado |
|---|---|
| Nombre del archivo de referencia | `PLANTILLA JORDAN.xlsx` |
| Hoja | `Plantilla Producto` |
| Encabezados | Fila 1 |
| Columnas | 18 |
| Última fila con datos | Fila 185 |
| Último código de producto observado | `P00298` |
| Último `AlmacenCodigo` observado | `0222` |
| Filas posteriores | Hay filas vacías hasta la dimensión detectada del archivo |
| Fórmulas en las filas de datos revisadas | No se detectaron en la muestra inspeccionada |
| Tablas estructuradas de Excel | No se detectaron |
| Validaciones de datos | No se detectaron |
| Filtros automáticos | No se detectaron |
| Panel inmovilizado | `A162` |

**Importante:** `P00298` y `0222` son los últimos valores observados en esta versión concreta de la plantilla JORDAN, no constantes universales. La aplicación debe volver a calcular los últimos correlativos cada vez que se importe un archivo. Una plantilla futura puede tener otros valores.

### 2.1 Encabezados exactos y posiciones

La hoja contiene exactamente estos encabezados. No cambiar mayúsculas, ortografía, espacios ni nombres:

| Columna Excel | Campo exacto | Posición |
|---|---|---:|
| A | `Codigo` | 1 |
| B | `Descripcion` | 2 |
| C | `CodigoFabrica` | 3 |
| D | `MarcaDescripcion` | 4 |
| E | `ClasificacionProductoServicioDescripcion` | 5 |
| F | `Activo` | 6 |
| G | `CategoriaProductoDescripcion` | 7 |
| H | `ArticuloCompra` | 8 |
| I | `ArticuloVenta` | 9 |
| J | `ArticuloIventario` | 10 |
| K | `DescripcionAlternativa` | 11 |
| L | `UnidadDescripcion` | 12 |
| M | `UnidadCompra` | 13 |
| N | `UnidadAlmacenamiento` | 14 |
| O | `PersonaCodigo` | 15 |
| P | `ImpuestoAbreviacion` | 16 |
| Q | `AlmacenCodigo` | 17 |
| R | `CategoriaContableDescripcion` | 18 |

No corregir `ArticuloIventario` a otra ortografía: debe permanecer exactamente como aparece en el Excel de la empresa.

### 2.2 Ejemplo de registro real observado

Una de las últimas filas con información contiene:

| Campo | Valor |
|---|---|
| `Codigo` | `P00298` |
| `Descripcion` | `DQ8425 601 - AIR JORDAN MID KID 27` |
| `CodigoFabrica` | `DQ8425 601` |
| `MarcaDescripcion` | `JORDAN` |
| `ClasificacionProductoServicioDescripcion` | `ZAPATILLAS` |
| `Activo` | `True` |
| `CategoriaProductoDescripcion` | `UNISEX` |
| `ArticuloCompra` | `True` |
| `ArticuloVenta` | `True` |
| `ArticuloIventario` | `True` |
| `DescripcionAlternativa` | Vacío |
| `UnidadDescripcion` | `UNIDAD` |
| `UnidadCompra` | `True` |
| `UnidadAlmacenamiento` | `True` |
| `PersonaCodigo` | Vacío |
| `ImpuestoAbreviacion` | `IGV` |
| `AlmacenCodigo` | `0222` |
| `CategoriaContableDescripcion` | `MERCADERIA NACIONALES` |

Este ejemplo es una referencia para comprender el formato, no un registro que deba duplicarse siempre. Los datos nuevos deben heredar los valores del registro modelo que el usuario haya seleccionado o configurado.

## 3. Qué campos se pueden editar y cuáles deben heredarse

El flujo acordado distingue seis campos que normalmente cambian entre productos o tallas:

- `Codigo`
- `Descripcion`
- `CodigoFabrica`
- `MarcaDescripcion`
- `CategoriaProductoDescripcion`
- `AlmacenCodigo`

Los otros doce campos deben permanecer iguales al registro modelo de origen, salvo que el usuario cambie expresamente una configuración autorizada para ellos:

- `ClasificacionProductoServicioDescripcion`
- `Activo`
- `ArticuloCompra`
- `ArticuloVenta`
- `ArticuloIventario`
- `DescripcionAlternativa`
- `UnidadDescripcion`
- `UnidadCompra`
- `UnidadAlmacenamiento`
- `PersonaCodigo`
- `ImpuestoAbreviacion`
- `CategoriaContableDescripcion`

No reemplazar los valores vacíos por `0`, `false`, `N/A`, guiones o texto automático. Un campo vacío en el modelo debe seguir vacío en la fila generada, excepto cuando el usuario indique lo contrario.

La fila modelo no se debe borrar como parte de la generación. Debe seguir disponible como referencia para producir nuevas filas. La generación agrega registros; no destruye el registro de referencia.

## 4. Generación de filas: ejemplo de transformación esperada

El producto se registra en una fila por talla. Por tanto, si un modelo tiene varias tallas, el archivo final debe contener varias filas, cada una con su propio `Codigo` y su propia `Descripcion`.

Ejemplo ilustrativo:

- Código de fábrica: `DQ8425 601`
- Descripción base: `AIR JORDAN MID KID`
- Marca: `JORDAN`
- Tallas existentes: `27`, `28`, `29`
- Tallas nuevas solicitadas: `29.5`, `30`, `30.5`

El resultado debe conservar una fila por talla, con una descripción que mantenga el patrón de la plantilla, por ejemplo:

`DQ8425 601 - AIR JORDAN MID KID 29.5`

No se debe concatenar la talla dos veces, ni alterar el código de fábrica, ni convertir `29.5` en `295`.

La aplicación debe separar internamente:

- Código de fábrica.
- Descripción base del modelo.
- Talla detectada.
- Marca.
- Categoría comercial.
- Perfil de tallas seleccionado.

La talla debe quedar al final de `Descripcion`, siguiendo el patrón del archivo de referencia. Si el texto original no permite separar claramente el código de fábrica, el modelo y la talla, pedir confirmación en lugar de adivinar.

## 5. Identificación de producto y prevención de duplicados

No identificar un producto únicamente por la descripción. Tampoco asumir que el código de fábrica por sí solo siempre identifica una variante completa.

Construir una clave de comparación normalizada con varios atributos, por ejemplo:

- Marca.
- `CodigoFabrica`.
- Descripción base normalizada.
- Categoría (`DAMA`, `HOMBRE`, `UNISEX`).
- Talla.

La normalización puede ignorar diferencias de mayúsculas/minúsculas y espacios repetidos, pero no debe eliminar números o fragmentos que distingan modelos o colores.

Antes de insertar una fila:

1. Buscar coincidencias en el archivo importado completo.
2. Buscar coincidencias entre las filas preparadas en la sesión actual.
3. Comparar la clave del producto y la talla.
4. Omitir las tallas que ya existan.
5. Mostrar al usuario qué tallas se omitieron y por qué.
6. No reemplazar automáticamente una fila existente por otra que parezca similar.

Si existen dos filas que parecen el mismo producto pero tienen distinta categoría, código de fábrica o descripción base, mostrarlas como posible coincidencia y pedir decisión. No fusionar silenciosamente.

## 6. Continuidad de tallas y generación incremental

La aplicación debe recordar las tallas ya presentes en el Excel importado y en las filas creadas durante la sesión.

Debe haber dos acciones distintas:

### Generar tallas faltantes

- Lee el perfil de tallas configurado para ese producto.
- Obtiene el conjunto de tallas permitidas.
- Revisa cuáles ya existen para ese producto.
- Genera únicamente las faltantes.
- No vuelve a crear tallas repetidas.
- Muestra una vista previa antes de confirmar.

### Agregar siguiente talla

- Lee todas las tallas existentes para el producto.
- Determina la siguiente talla válida según la secuencia configurada.
- Agrega una sola fila.
- Si la siguiente talla ya existe, continúa buscando la siguiente válida o informa que no hay otra talla, según la configuración.
- Nunca reinicia la secuencia desde la talla inicial si el producto ya tiene registros.

Los rangos conocidos por el usuario son referencias iniciales, no reglas universales:

- HOMBRE: aproximadamente 39.5 a 46.
- MUJER: aproximadamente 35 a 41.
- NIÑO: aproximadamente 19 a 35.

También existen casos específicos en los que un producto que parte de talla 36 puede generar 35.5–39, o uno que parte de 40 puede generar 40–44. Por ello, la secuencia debe poder configurarse por marca, modelo, categoría y producto. Debe admitir saltos de 0.5, saltos de 1 y secuencias personalizadas.

No asumir que todas las marcas usan los mismos rangos. No asumir que `NIÑO` siempre se exporta como `UNISEX`; la correspondencia entre perfil interno y `CategoriaProductoDescripcion` debe poder configurarse y confirmarse.

## 7. Correlativos de producto y código de almacén

### `Codigo`

- Detectar el último código válido del archivo importado.
- Reconocer el prefijo y la parte numérica, por ejemplo `P00298`.
- Mantener ceros a la izquierda y el ancho numérico configurado.
- Generar el siguiente código sin repetir ninguno existente.
- No usar un valor fijo en el código.
- Si hay códigos desordenados, revisar el máximo numérico válido, no simplemente la última fila física.
- Si existen formatos mezclados o valores no interpretables, advertir antes de generar.

### `AlmacenCodigo`

- Tratarlo como texto para preservar ceros iniciales: `0222` no debe convertirse en `222`.
- No asumir que es el mismo correlativo que `Codigo`.
- El comportamiento debe configurarse por plantilla y reglas reales de la empresa.
- Si el valor se hereda del modelo, repetirlo exactamente.
- Si el usuario solicita generar un nuevo correlativo de almacén, hacerlo únicamente con una regla explícita y validada.

Los códigos reservados en una vista previa no deben consumirse definitivamente. Confirmar la generación debe ser el momento en que se incorporan a la sesión.

## 8. Importación, edición y exportación sin pérdida de información

Diseñar un flujo seguro:

1. **Cargar plantilla:** el usuario selecciona el `.xlsx`.
2. **Validar estructura:** comprobar nombre de hoja y los 18 encabezados en orden.
3. **Leer datos:** identificar filas con contenido y filas vacías.
4. **Mostrar diagnóstico:** cantidad de registros, último `Codigo`, último `AlmacenCodigo`, marcas, categorías y posibles anomalías.
5. **Seleccionar producto/modelo:** elegir la fila de referencia.
6. **Configurar:** editar los campos variables y las reglas de talla.
7. **Previsualizar:** ver exactamente qué filas se agregarán.
8. **Confirmar:** aplicar cambios a una copia de trabajo del libro.
9. **Validar resultado:** comprobar duplicados, correlativos, columnas y valores heredados.
10. **Descargar:** generar el `.xlsx` final derivado de la plantilla original.

No alterar el archivo original cargado. Mantener una copia de trabajo y permitir volver atrás antes de exportar.

### Validaciones obligatorias antes de exportar

- Existe la hoja `Plantilla Producto`.
- Los encabezados coinciden exactamente con los 18 esperados.
- No se agregaron ni eliminaron columnas.
- Cada fila generada tiene 18 campos.
- `Codigo` no está duplicado.
- No hay duplicados de producto+talla, salvo que el usuario haya autorizado expresamente una excepción.
- `CodigoFabrica` se conserva correctamente.
- `Descripcion` contiene una sola talla final y mantiene el formato esperado.
- Los campos heredados coinciden con el registro modelo.
- Los códigos con ceros iniciales permanecen como texto.
- Los campos vacíos continúan vacíos.
- El archivo se puede volver a abrir después de exportarlo.

Si alguna validación falla, bloquear la descarga o mostrar claramente el error y permitir corregirlo.

## 9. Compatibilidad técnica de ExcelJS

Si el proyecto utiliza ExcelJS en navegador:

- Cargar el archivo con `workbook.xlsx.load(arrayBuffer)`.
- Trabajar sobre el mismo `Workbook` cargado.
- Acceder a la hoja por su nombre exacto.
- No construir un workbook nuevo con `json_to_sheet` ni un mecanismo equivalente que pierda la estructura original.
- Al crear filas, asignar los valores en el orden exacto A:R.
- Copiar estilos desde una fila modelo apropiada cuando se creen filas nuevas, en caso de que las filas nuevas deban tener el mismo formato.
- Mantener los tipos y formatos de celdas.
- Exportar con `workbook.xlsx.writeBuffer()` y descargar el resultado con extensión `.xlsx`.

Advertencia: ExcelJS puede no preservar absolutamente todas las características especiales de cualquier archivo Excel. Debe probarse con la plantilla real. Si alguna característica no se conserva, documentar la limitación y evaluar una estrategia alternativa antes de prometer fidelidad total.

No modificar innecesariamente las filas vacías preexistentes ni cambiar el área usada de la hoja sin motivo. Insertar registros de manera consistente con la estructura de la plantilla. Verificar si el sistema empresarial requiere una cantidad específica de filas o si acepta las filas añadidas al final de los registros.

## 10. Plantillas por marca

La plantilla inspeccionada corresponde a JORDAN. El usuario también trabaja con NIKE y ADIDAS, pero no se deben inventar sus formatos.

Arquitectura recomendada:

- Un adaptador de plantilla para JORDAN.
- Un adaptador independiente para NIKE cuando se proporcione su archivo real.
- Un adaptador independiente para ADIDAS cuando se proporcione su archivo real.

Cada adaptador debe declarar sus encabezados, hoja, reglas de lectura, campos editables, valores heredados, formato de salida y validaciones. No reutilizar automáticamente los 18 encabezados de JORDAN para otras marcas sin comprobar sus archivos.

Si el usuario carga una plantilla no reconocida, mostrar un diagnóstico y solicitar configurar o mapear sus columnas. Nunca exportar silenciosamente con una estructura supuesta.

## 11. Interfaz: información que debe mostrar el sistema

La interfaz puede ser distinta del Excel, pero debe facilitar el trabajo real del usuario.

### Panel de plantilla

Mostrar:
- Nombre del archivo cargado.
- Nombre de la hoja detectada.
- Cantidad de columnas detectadas.
- Cantidad de registros con datos.
- Último código encontrado.
- Último código de almacén encontrado.
- Estado de validación de la plantilla.

### Panel de producto

Mostrar:
- Marca.
- Código de fábrica.
- Descripción base.
- Categoría.
- Talla inicial o talla detectada.
- Perfil de tallas.
- Tallas ya registradas.
- Próxima talla válida.

### Vista previa de generación

Mostrar una tabla con las filas que se añadirán y las 18 columnas en el orden de exportación. Permitir revisar especialmente:

- `Codigo`
- `Descripcion`
- `CodigoFabrica`
- `MarcaDescripcion`
- `CategoriaProductoDescripcion`
- `AlmacenCodigo`

La vista previa debe indicar claramente las filas nuevas, las tallas omitidas por duplicidad y las advertencias. No modificar el Excel hasta que el usuario confirme.

## 12. Inteligencia y aprendizaje: límites claros

El usuario quiere que el sistema mejore con el uso. Implementar inicialmente un sistema híbrido:

1. **Reglas deterministas:** validaciones, secuencias de tallas, generación de códigos y prevención de duplicados.
2. **Memoria de decisiones:** guardar correcciones confirmadas por el usuario, por ejemplo, cómo separar una descripción, qué perfil de tallas corresponde a un modelo o qué categoría de exportación utiliza una marca.
3. **Sugerencias:** reutilizar decisiones anteriores cuando la coincidencia sea suficientemente fuerte.
4. **Confirmación:** pedir aprobación cuando haya ambigüedad.
5. **Trazabilidad:** registrar qué regla o decisión produjo cada sugerencia.

No afirmar que existe un modelo de machine learning entrenado si solo se guardan reglas o correcciones. La memoria de decisiones puede almacenarse localmente en IndexedDB y exportarse/importarse como configuración de la aplicación, sin contaminar el Excel empresarial.

## 13. Historial y recuperación

Registrar en el historial:
- Archivo de plantilla utilizado.
- Fecha de importación.
- Marca y producto trabajado.
- Perfil y secuencia de tallas seleccionados.
- Filas generadas.
- Filas omitidas por duplicidad.
- Códigos asignados.
- Cambios manuales del usuario.
- Exportaciones realizadas y errores de validación.

Ofrecer deshacer la última generación antes de exportar. No borrar ni alterar registros originales por una acción de generación.

## 14. Pruebas de aceptación basadas en el archivo real

Antigravity debe crear pruebas con una copia de `PLANTILLA JORDAN.xlsx` y comprobar al menos estos escenarios:

1. Importar el archivo y detectar `Plantilla Producto`.
2. Leer los 18 encabezados en el orden exacto.
3. Detectar `P00298` como último `Codigo` en la versión de referencia.
4. Detectar `0222` como último `AlmacenCodigo` observado en la versión de referencia.
5. Seleccionar el registro `P00298` como modelo sin eliminarlo.
6. Generar tallas faltantes y comprobar que cada nueva fila conserva 18 columnas.
7. Confirmar que los doce campos heredados mantienen exactamente los valores del modelo.
8. Comprobar que `Descripcion` conserva el patrón `CODIGO FABRICA - MODELO TALLA`.
9. Volver a ejecutar la generación y comprobar que no duplica tallas.
10. Usar “Agregar siguiente talla” varias veces y comprobar que la secuencia continúa.
11. Cambiar de perfil o categoría y comprobar que se usa la configuración nueva, sin reutilizar reglas incorrectas.
12. Comprobar que los códigos correlativos no se repiten y conservan ceros iniciales.
13. Exportar y volver a abrir el `.xlsx`.
14. Comparar encabezados, nombre de hoja, columnas, estilos y datos originales entre el archivo inicial y el exportado.
15. Verificar que no se introdujeron columnas auxiliares, hojas adicionales o textos de interfaz dentro del Excel.

La prueba no se considera aprobada solo porque el archivo se descargue. Debe abrirse correctamente y respetar el formato empresarial.

## 15. Instrucción final para Antigravity

Antes de programar, inspecciona el archivo real `PLANTILLA JORDAN.xlsx` disponible en el proyecto. Compara lo observado con este documento y con el prompt principal. Diseña primero el flujo de importación, transformación y exportación fiel.

**Prioridad absoluta:** el usuario debe poder trabajar cómodamente en la aplicación y descargar un Excel que conserve el formato y la estructura que la empresa ya utiliza. La interfaz puede modernizarse; el formato de intercambio empresarial no debe cambiar.

No inventes columnas, categorías, valores, reglas de tallas ni plantillas de otras marcas. Cuando falte información, crea una configuración editable y solicita confirmación en vez de asumir.
