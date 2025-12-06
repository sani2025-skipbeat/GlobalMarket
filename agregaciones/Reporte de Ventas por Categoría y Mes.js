db.getCollection('pedidos').aggregate(
  [
    { $unwind: { path: '$items' } },
    {
      $group: {
        _id: {
          mes: { $month: '$fecha_pedido' },
          categoria: '$items.categoria'
        },
        ventasTotales: {
          $sum: {
            $multiply: [
              '$items.cantidad',
              '$items.precio_unitario'
            ]
          }
        },
        cantidadVendida: {
          $sum: '$items.cantidad'
        },
        precioPromedio: {
          $avg: '$items.precio_unitario'
        }
      }
    },
    {
      $sort: { '_id.mes': 1, '_id.categoria': 1 }
    },
    {
      $project: {
        _id: 0,
        mes: '$_id.mes',
        categoria: '$_id.categoria',
        cantidad_vendida: '$cantidadVendida',
        monto_total: '$ventasTotales',
        precio_promedio: '$precioPromedio'
      }
    }
  ],
  { maxTimeMS: 60000, allowDiskUse: true }
);