db.getCollection('productos').aggregate(
  [
    {
      $search: {
        index: 'idx_productos',
        text: {
          query: 'fone',
          path: ['product_name', 'about_product'],
          fuzzy: {}
        }
      }
    },
    {
      $project: {
        product_name: 1,
        about_product: 1,
        _id: 0
      }
    }
  ],
  { maxTimeMS: 60000, allowDiskUse: true }
);