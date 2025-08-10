---
id: "id-relacion-mapfre"
title: "PARA RELACIÓN MAPFRE (FUNCIONA CON CHATGPT)"
tags: ["ETL", "Excel", "JSON", "Limpieza"]
ramo: ["Datos"]
fase: ["Preparación"]
aseguradora: ["Mapfre"]
keywords: ["columnas", "fechas ISO", "duplicados", "homologación"]
---

PROMPT: PARA RELACIÓN MAPFRE (FUNCIONA CON CHATGPT)

Te compartiré un archivo Excel con una relación de siniestros de una aseguradora.

Quiero que realices lo siguiente:

1. Limpieza del archivo:
   - Elimina columnas vacías.
   - Elimina filas completamente vacías.
   - Asegúrate de que los nombres de columnas estén sin espacios ni caracteres especiales.
   - Convierte fechas a formato ISO (YYYY-MM-DD).
   - Convierte montos a números (por ejemplo, “Total Reserva”).

2. Estandarización y homologación:
   - Corrige inconsistencias en campos clave como:
     - Ajustador
     - Analista
     - Estado
     - Ramo
     - Conclusión
   - Unifica variantes de nombres (mayúsculas/minúsculas, tildes, espacios, abreviaciones, etc.).
   - Aplica diccionarios de homologación cuando detectes nombres similares.

3. Detección y eliminación de duplicados:
   - Identifica duplicados por referencia del siniestro, nombre del asegurado, póliza y fecha de asignación.
   - Conserva solo un registro por caso.

4. Exportación:
   - Devuélveme el archivo limpio y homologado en formato JSON.
   - El JSON debe ser una lista de objetos JavaScript, lista para usarse en dashboards o visualizaciones.

Si detectas valores dudosos, errores tipográficos o agrupaciones incorrectas, avísame o propón correcciones.
