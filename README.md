# GlobalMarket Analytics & Search Engine

Este proyecto consiste en la migración, optimización y análisis de datos para **GlobalMarket**, una startup de comercio electrónico. El sistema ha sido migrado de una arquitectura relacional (SQL) a una solución documental en **MongoDB Atlas**, implementando búsquedas difusas (Fuzzy Search), validación de esquemas y pipelines de agregación para análisis de ventas en tiempo real.

## Tabla de Contenidos
- [Requisitos Previos](#requisitos-previos)
- [Estructura de Datos](#estructura-de-datos)
- [Instalación y Carga de Datos](#instalación-y-carga-de-datos)
- [1. Validación de Esquema (Schema Validation)](#1-validación-de-esquema-schema-validation)
- [2. Creación de Índices (Optimización)](#2-creación-de-índices-optimización)
- [3. Configuración de Atlas Search](#3-configuración-de-atlas-search)
- [4. Pipelines de Agregación (Consultas)](#4-pipelines-de-agregación-consultas)
- [Autor](#autor)

---

## Requisitos Previos
* Cuenta en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (Free Tier M0).
* [MongoDB Compass](https://www.mongodb.com/products/compass) instalado.
* Archivos de datos (`json`) ubicados en la carpeta `/data` de este repositorio.

---

## Estructura de Datos
El proyecto utiliza dos colecciones principales dentro de la base de datos `GlobalMarket`:

1.  **`productos`**: Catálogo maestro.
2.  **`pedidos`**: Transaccional (contiene detalles de items embebidos).
2.  **`reseñas`**: Comentarios y/o puntuaciones de los clientes
### Ejemplo de Documento: Productos
```json
{
  "product_name": "USB C Cable 2M",
  "category": "Computers&Accessories",
  "price": 12.99,
  "rating": 4.5,
  "about_product": "Durable nylon braided cable..."
}
````

### Ejemplo de Documento: Pedidos

```json
{
  "fecha_pedido": "2025-10-05T10:00:00Z",
  "estado": "Completado",
  "total_pedido": 1275.50,
  "items": [
    {
      "producto_id": ObjectId("..."),
      "cantidad": 1,
      "precio_unitario": 1200
    }
  ]
}
```

-----

## Instalación y Carga de Datos

1.  Crea un clúster en MongoDB Atlas.
2.  Crea una base de datos llamada `GlobalMarket`.
3.  Crea las colecciones `productos` y `pedidos`.
4.  Usa **MongoDB Compass** o `mongoimport` para cargar los archivos JSON:
      * Importar `GlobalMarket.productos.json` en la colección `productos`.
      * Importar `GlobalMarket.pedidos.json` en la colección `pedidos`.

-----

## 1\. Validación de Esquema (Schema Validation)

Para asegurar la integridad de los datos, aplicamos reglas de validación. Ejecuta este script en *Mongosh* o en la pestaña *Validation* de Compass para la colección **`productos`**.

```javascript
db.runCommand({
  collMod: "productos",
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["product_name", "category", "price"],
      properties: {
        product_name: {
          bsonType: "string",
          description: "Debe ser un string y es obligatorio"
        },
        price: {
          bsonType: ["double", "int"],
          minimum: 0,
          description: "El precio debe ser un número positivo"
        },
        category: {
          bsonType: "string"
        }
      }
    }
  },
  validationLevel: "strict"
});
```

-----

## 2\. Creación de Índices (Optimización)

Para mejorar el rendimiento de las consultas frecuentes (exigencia del proyecto), se crearon los siguientes índices.

### Índice Compuesto para Pedidos

Optimiza la búsqueda de pedidos recientes por estado.

```javascript
// Ejecutar en Mongosh
db.pedidos.createIndex({ "fecha_pedido": -1, "estado": 1 });
```

### Índice Compuesto para Productos

Optimiza el filtrado por categoría ordenado por rating.

```javascript
db.productos.createIndex({ "category": 1, "rating": -1 });
```

-----

## 3\. Configuración de Atlas Search

Para la barra de búsqueda "Fuzzy" (tolerante a errores ortográficos), se configuró un índice de búsqueda en Atlas.

**Configuración JSON (Copiar en Atlas Search \> Create Index \> JSON Editor):**

```json
{
  "mappings": {
    "dynamic": false,
    "fields": {
      "product_name": {
        "type": "string"
      },
      "about_product": {
        "type": "string"
      }
    }
  }
}
```

**Query de Prueba (Aggregation):**

```javascript
// Busca "cabel" (error ortográfico) y encuentra "Cable"
{
  $search: {
    index: "default",
    text: {
      query: "cabel",
      path: ["product_name", "about_product"],
      fuzzy: {}
    }
  }
}
```

-----

## 4\. Pipelines de Agregación (Consultas)

A continuación, los scripts para generar los reportes de negocio solicitados. Copiar y pegar en la pestaña **Aggregations** de Compass.

### A. Reporte de Ventas por Categoría (Top Ventas)

Calcula cuánto se ha vendido por categoría. *Nota: Requiere hacer un $unwind si se ejecuta desde pedidos o agrupar directo si los datos están planos.*

```javascript
[
  {
    $unwind: "$items"
  },
  {
    $group: {
      _id: "$items.categoria",
      totalVentas: { $sum: { $multiply: ["$items.cantidad", "$items.precio_unitario"] } },
      cantidadVendida: { $sum: "$items.cantidad" }
    }
  },
  {
    $sort: { totalVentas: -1 }
  }
]
```

### B. Top Productos (Mejor Calificados)

Filtra productos con más de 50 reseñas y alto rating.

```javascript
[
  {
    $match: {
      rating: { $gte: 4.5 },
      rating_count: { $gte: 50 }
    }
  },
  {
    $project: {
      product_name: 1,
      rating: 1,
      rating_count: 1,
      category: 1
    }
  },
  {
    $sort: { rating: -1 }
  }
]
```

### C. Segmentación de Precios (Bucket Pattern)

Agrupa los productos en rangos de precios: Bajo, Medio y Alto.

```javascript
[
  {
    $bucket: {
      groupBy: "$price",
      boundaries: [0, 50, 200, 10000],
      default: "Otros",
      output: {
        count: { $sum: 1 },
        productos: { $push: "$product_name" }
      }
    }
  }
]
```

-----

## Autor

Proyecto desarrollado para la asignatura **Sistemas de Bases de Datos II** (UNEG).

  * **Fecha:** Diciembre 2025

<!-- end list -->

```
```