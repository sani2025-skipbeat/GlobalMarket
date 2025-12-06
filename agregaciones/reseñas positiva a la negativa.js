db.getCollection('reseñas').aggregate(
  [
    {
      $match: {
        $or: [
          {
            review_title: {
              $regex:
                'Satisfied|Great|Excellent|Good|Fast',
              $options: 'i'
            }
          },
          {
            review_content: {
              $regex:
                'Satisfied|Great|Excellent|Good|Fast',
              $options: 'i'
            }
          }
        ]
      }
    },
    { $limit: 6 },
    {
      $project: {
        _id: 0,
        sentimiento: 'Positivo',
        autor: '$user_name',
        titulo: '$review_title',
        contenido: '$review_content'
      }
    },
    {
      $unionWith: {
        coll: 'reseñas',
        pipeline: [
          {
            $match: {
              $or: [
                {
                  review_title: {
                    $regex:
                      'bad|broken|slow|dissapointed|poor',
                    $options: 'i'
                  }
                },
                {
                  review_content: {
                    $regex:
                      'bad|broken|slow|dissapointed|poor',
                    $options: 'i'
                  }
                }
              ]
            }
          },
          { $limit: 6 },
          {
            $project: {
              _id: 0,
              sentimiento: 'Negativo',
              autor: '$user_name',
              titulo: '$review_title',
              contenido: '$review_content'
            }
          }
        ]
      }
    }
  ],
  { maxTimeMS: 60000, allowDiskUse: true }
);