db.getCollection('pedidos').aggregate(
  [
    { $unwind: { path: '$items' } },
    {
      $group: {
        _id: '$items.producto_id',
        cantidadTotalVendida: {
          $sum: '$items.cantidad'
        }
      }
    },
    { $sort: { cantidadTotalVendida: -1 } },
    {
      $setWindowFields: {
        sortBy: { cantidadTotalVendida: -1 },
        output: { Top: { $denseRank: {} } }
      }
    },
    { $limit: 10 },
    {
      $project: {
        _id: 0,
        Top: 1,
        ID_Producto: '$_id',
        Cantidad_Total_Vendida:
          '$cantidadTotalVendida'
      }
    }
  ],
  { maxTimeMS: 60000, allowDiskUse: true }
);