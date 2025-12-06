db.getCollection('pedidos').aggregate(
  [
    {
      $match: {
        price: { $type: 'number', $gte: 1 }
      }
    },
    {
      $bucket: {
        groupBy: '$price',
        boundaries: [0, 3, 5, 10],
        default: 'FUERA DE RANGO',
        output: {
          cantidad_productos: { $sum: 1 },
          precio_minimo: { $min: '$price' },
          precio_maximo: { $max: '$price' },
          nombres_ejemplo: {
            $push: {
              $concat: [
                '$product_name',
                ' ($',
                { $toString: '$price' },
                ')'
              ]
            }
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        RANGO_PRECIO: {
          $switch: {
            branches: [
              {
                case: { $lt: ['$_id', 3] },
                then: 'PRECIO MUY BAJO (Hasta $2.99)'
              },
              {
                case: { $lt: ['$_id', 5] },
                then: 'PRECIO BAJO ($3.00 - $4.99)'
              },
              {
                case: { $lt: ['$_id', 10] },
                then: 'PRECIO ESTÁNDAR ($5.00 - $9.99)'
              }
            ],
            default: 'FUERA DE RANGO'
          }
        },
        cantidad_productos: 1,
        precio_minimo: 1,
        precio_maximo: 1,
        nombres_ejemplo: 1
      }
    },
    { $sort: { precio_minimo: 1 } }
  ],
  { maxTimeMS: 60000, allowDiskUse: true }
);