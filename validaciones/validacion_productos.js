{
  $jsonSchema: {
    bsonType: 'object',
    title: 'Validación de Producto GlobalMarket',
    required: [
      'product_id',
      'product_name',
      'category',
      'actual_price',
      'rating',
      'rating_count'
    ],
    properties: {
      product_id: {
        bsonType: 'string',
        description: 'ID del producto (string obligatorio).'
      },
      product_name: {
        bsonType: 'string'
      },
      category: {
        bsonType: 'string'
      },
      actual_price: {
        bsonType: [
          'int',
          'double'
        ],
        minimum: 0.01,
        description: 'Precio sin descuento, debe ser un número positivo.'
      },
      discounted_price: {
        bsonType: [
          'int',
          'double'
        ],
        minimum: 0,
        description: 'Precio con descuento, debe ser un número no negativo.'
      },
      discount_percentage: {
        bsonType: 'string',
        pattern: '^[0-9]{1,3}%$',
        description: 'Porcentaje de descuento como string.'
      },
      rating: {
        bsonType: 'double',
        minimum: 0,
        maximum: 5,
        description: 'Calificación del producto (decimal entre 0.0 y 5.0).'
      },
      rating_count: {
        bsonType: 'int',
        minimum: 0,
        description: 'Número de calificaciones (entero no negativo).'
      },
      about_product: {
        bsonType: 'string'
      },
      img_link: {
        bsonType: 'string'
      },
      product_link: {
        bsonType: 'string'
      }
    }
  }
}