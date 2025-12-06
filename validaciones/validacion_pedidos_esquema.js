{
  $jsonSchema: {
    bsonType: 'object',
    title: 'Validación de Pedidos Agregados GlobalMarket',
    required: [
      'mes',
      'categoria',
      'cantidad_vendida',
      'monto_total',
      'precio_promedio'
    ],
    properties: {
      mes: {
        bsonType: 'int',
        minimum: 1,
        maximum: 12,
        description: 'El mes del reporte (entero entre 1 y 12).'
      },
      categoria: {
        bsonType: 'string',
        description: 'La categoría del producto (string).'
      },
      cantidad_vendida: {
        bsonType: 'int',
        minimum: 1,
        description: 'Cantidad de artículos vendidos (entero positivo).'
      },
      monto_total: {
        bsonType: [
          'int',
          'double'
        ],
        minimum: 0.01,
        description: 'Monto total vendido en la categoría y mes (número positivo).'
      },
      precio_promedio: {
        bsonType: [
          'int',
          'double'
        ],
        minimum: 0.01,
        description: 'Precio promedio de los artículos (número positivo).'
      }
    }
  }
}