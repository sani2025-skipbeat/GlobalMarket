db.getCollection('productos').aggregate(
  [
    {
      $set: {
        rating_count_num: {
          $convert: {
            input: {
              $replaceAll: {
                input: {
                  $toString: '$rating_count'
                },
                find: ',',
                replacement: ''
              }
            },
            to: 'int',
            onError: 0,
            onNull: 0
          }
        },
        rating_num: {
          $convert: {
            input: '$rating',
            to: 'double',
            onError: 0,
            onNull: 0
          }
        }
      }
    },
    { $match: { rating_count_num: { $gt: 50 } } },
    { $sort: { rating_num: -1 } },
    { $limit: 10 },
    {
      $project: {
        _id: 0,
        nombre_producto: '$product_name',
        calificacion_promedio: '$rating_num',
        conteo_resenas: '$rating_count_num',
        categoria: '$category',
        precio_real_string: '$actual_price'
      }
    }
  ],
  { maxTimeMS: 60000, allowDiskUse: true }
);