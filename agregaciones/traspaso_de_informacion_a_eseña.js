[
  {
    $set: {
      user_id_arr: {
        $split: ["$user_id", ","]
      },
      user_name_arr: {
        $split: ["$user_name", ","]
      },
      review_title_arr: {
        $split: ["$review_title", ","]
      },
      review_content_arr: {
        $split: ["$review_content", ","]
      }
    }
  },
  {
    $project: {
      _id: 0,
      product_ref_id: "$product_id",
      all_reviews: {
        $zip: {
          inputs: [
            "$user_id_arr",
            "$user_name_arr",
            "$review_title_arr",
            "$review_content_arr"
          ]
          // Usa la longitud del array más corto (ej. 8), ignorando los extras del array más largo (ej. 10).
        }
      }
    }
  },
  {
    $unwind:
      /**
       * path: Path to the array field.
       * includeArrayIndex: Optional name for index.
       * preserveNullAndEmptyArrays: Optional
       *   toggle to unwind null and empty values.
       */
      {
        path: "$all_reviews"
      }
  },
  {
    $project: {
      product_ref_id: "$product_ref_id",
      user_id: {
        $arrayElemAt: ["$all_reviews", 0]
      },
      user_name: {
        $arrayElemAt: ["$all_reviews", 1]
      },
      review_title: {
        $arrayElemAt: ["$all_reviews", 2]
      },
      review_content: {
        $arrayElemAt: ["$all_reviews", 3]
      }
    }
  },
  {
    $out:
      /**
       * Provide the name of the output database and collection.
       */
      {
        db: "GlobalMarket",
        coll: "reseñas"
      }
  }
]