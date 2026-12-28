// Prices, sizes and extras come from the restaurant's own online menu.
export type Priced = { label: string; price: number };
export type PaperColor = "red" | "butter" | "leaf" | "blush";
export type MenuItem = {
  id: string;
  name: string;
  desc: string;
  price: number;
  sizes?: Priced[];
  extras?: Priced[];
  choice?: { label: string; options: string[] };
  toppings?: { label: string; options: string[] };
};
export type MenuCategory = { id: string; name: string; color: PaperColor; items: MenuItem[] };

export const MENU: MenuCategory[] = [
  {
    "id": "appetizers",
    "name": "Appetizers",
    "color": "red",
    "items": [
      {
        "id": "french-fries",
        "name": "French Fries",
        "desc": "Golden fries, as a box or a full plate.",
        "sizes": [
          {
            "label": "Box",
            "price": 2.5
          },
          {
            "label": "Plate",
            "price": 4
          }
        ],
        "price": 2.5,
        "extras": [
          {
            "label": "Buffalo sauce",
            "price": 0
          },
          {
            "label": "BBQ sauce",
            "price": 0
          },
          {
            "label": "Ketchup",
            "price": 0
          }
        ]
      },
      {
        "id": "chicken-wings",
        "name": "Chicken Wings",
        "desc": "10 wings dipped in barbecue or buffalo sauce, with fries.",
        "price": 7,
        "extras": [
          {
            "label": "Extra sauce",
            "price": 0
          }
        ],
        "choice": {
          "label": "Sauce",
          "options": [
            "Barbecue",
            "Buffalo"
          ]
        }
      },
      {
        "id": "honey-mustard-wings",
        "name": "Honey Mustard Wings",
        "desc": "10 wings dipped in honey mustard, with fries.",
        "price": 7
      },
      {
        "id": "dynamite-wings",
        "name": "Dynamite Wings",
        "desc": "10 wings dipped in dynamite sauce, with fries.",
        "price": 7
      },
      {
        "id": "mozzarella-sticks",
        "name": "Mozzarella Sticks",
        "desc": "6 mozzarella sticks with a dip.",
        "price": 5
      },
      {
        "id": "garlic-bread",
        "name": "Garlic Bread",
        "desc": "Toasted garlic bread.",
        "price": 2.5
      },
      {
        "id": "garlic-bread-with-cheese",
        "name": "Garlic Bread with Cheese",
        "desc": "Garlic bread served with cheese.",
        "price": 3.5
      },
      {
        "id": "nachos",
        "name": "Nachos",
        "desc": "",
        "price": 5
      },
      {
        "id": "curly-fries",
        "name": "Curly Fries",
        "desc": "",
        "price": 6
      },
      {
        "id": "potato-wedges",
        "name": "Potato Wedges",
        "desc": "",
        "price": 4
      },
      {
        "id": "dips",
        "name": "Dips",
        "desc": "Honey mustard, BBQ, buffalo, dynamite, ranch or teriyaki.",
        "price": 0.8,
        "choice": {
          "label": "Dip",
          "options": [
            "Honey Mustard",
            "BBQ",
            "Buffalo",
            "Dynamite",
            "Ranch",
            "Teriyaki"
          ]
        }
      }
    ]
  },
  {
    "id": "giuseppe-pizza",
    "name": "Giuseppe Pizza",
    "color": "butter",
    "items": [
      {
        "id": "mexican-pizza",
        "name": "Mexican Pizza",
        "desc": "Spicy tomato sauce, mozzarella, nachos and cheddar.",
        "sizes": [
          {
            "label": "Small",
            "price": 8.5
          },
          {
            "label": "Medium",
            "price": 10
          },
          {
            "label": "Large",
            "price": 13
          },
          {
            "label": "X-Large",
            "price": 17
          }
        ],
        "price": 8.5,
        "extras": [
          {
            "label": "Cheese crust",
            "price": 3
          },
          {
            "label": "Extra cheese",
            "price": 2.5
          }
        ]
      },
      {
        "id": "chicken-chicago-pizza",
        "name": "Chicken Chicago Pizza",
        "desc": "Garlic and coriander sauce, chicken, onions, mozzarella, tomato and mushroom.",
        "sizes": [
          {
            "label": "Small",
            "price": 10
          },
          {
            "label": "Medium",
            "price": 12
          },
          {
            "label": "Large",
            "price": 14
          },
          {
            "label": "X-Large",
            "price": 19
          }
        ],
        "price": 10,
        "extras": [
          {
            "label": "Cheese crust",
            "price": 3
          },
          {
            "label": "Extra cheese",
            "price": 1
          }
        ]
      },
      {
        "id": "hawaiian-pizza",
        "name": "Hawaiian Pizza",
        "desc": "Pepperoni and pineapple, topped with mozzarella and parmesan.",
        "sizes": [
          {
            "label": "Small",
            "price": 9.5
          },
          {
            "label": "Medium",
            "price": 11.5
          },
          {
            "label": "Large",
            "price": 13.5
          },
          {
            "label": "X-Large",
            "price": 18
          }
        ],
        "price": 9.5,
        "extras": [
          {
            "label": "Cheese crust",
            "price": 3
          },
          {
            "label": "Extra cheese",
            "price": 1
          }
        ]
      },
      {
        "id": "meat-lovers-pizza",
        "name": "Meat Lovers Pizza",
        "desc": "Tomato sauce, homemade sausage, pepperoni, mortadella and hotdog.",
        "sizes": [
          {
            "label": "Small",
            "price": 10
          },
          {
            "label": "Medium",
            "price": 12
          },
          {
            "label": "Large",
            "price": 15
          },
          {
            "label": "X-Large",
            "price": 19
          }
        ],
        "price": 10,
        "extras": [
          {
            "label": "Cheese crust",
            "price": 3
          },
          {
            "label": "Extra cheese",
            "price": 1
          }
        ]
      },
      {
        "id": "spicy-chicken-pizza",
        "name": "Spicy Chicken Pizza",
        "desc": "Garlic sauce, grilled chicken, ricotta and mozzarella, with tomato, cilantro, green onions and mushroom.",
        "sizes": [
          {
            "label": "Small",
            "price": 10
          },
          {
            "label": "Medium",
            "price": 12
          },
          {
            "label": "Large",
            "price": 14
          },
          {
            "label": "X-Large",
            "price": 19
          }
        ],
        "price": 10,
        "extras": [
          {
            "label": "Cheese crust",
            "price": 3
          },
          {
            "label": "Extra cheese",
            "price": 1
          }
        ]
      },
      {
        "id": "bbq-chicken-pizza",
        "name": "BBQ Chicken Pizza",
        "desc": "Chicken, corn, mushroom, green pepper, onions, tomato and BBQ sauce, topped with cheese.",
        "sizes": [
          {
            "label": "Small",
            "price": 10
          },
          {
            "label": "Medium",
            "price": 12
          },
          {
            "label": "Large",
            "price": 14
          },
          {
            "label": "X-Large",
            "price": 19
          }
        ],
        "price": 10,
        "extras": [
          {
            "label": "Cheese crust",
            "price": 3
          },
          {
            "label": "Extra cheese",
            "price": 1
          }
        ]
      },
      {
        "id": "alfredo-chicken-pizza",
        "name": "Alfredo Chicken Pizza",
        "desc": "Alfredo sauce, mushroom, chicken, onion and coriander, topped with cheese.",
        "sizes": [
          {
            "label": "Small",
            "price": 10
          },
          {
            "label": "Medium",
            "price": 12
          },
          {
            "label": "Large",
            "price": 14
          },
          {
            "label": "X-Large",
            "price": 19
          }
        ],
        "price": 10,
        "extras": [
          {
            "label": "Cheese crust",
            "price": 3
          },
          {
            "label": "Extra cheese",
            "price": 1
          }
        ]
      },
      {
        "id": "buffalo-chicken-pizza",
        "name": "Buffalo Chicken Pizza",
        "desc": "Chicken, onions, mushroom, green onion, tomato and buffalo sauce.",
        "sizes": [
          {
            "label": "Small",
            "price": 10
          },
          {
            "label": "Medium",
            "price": 12
          },
          {
            "label": "Large",
            "price": 14
          },
          {
            "label": "X-Large",
            "price": 19
          }
        ],
        "price": 10,
        "extras": [
          {
            "label": "Cheese crust",
            "price": 3
          },
          {
            "label": "Extra cheese",
            "price": 1
          }
        ]
      },
      {
        "id": "dynamite-chicken-pizza",
        "name": "Dynamite Chicken Pizza",
        "desc": "Chicken, white sauce, mushrooms, tomatoes, coloured bell pepper and special Picasso's sauce.",
        "sizes": [
          {
            "label": "Small",
            "price": 10
          },
          {
            "label": "Medium",
            "price": 12
          },
          {
            "label": "Large",
            "price": 14
          },
          {
            "label": "X-Large",
            "price": 19
          }
        ],
        "price": 10,
        "extras": [
          {
            "label": "Extra cheese",
            "price": 1
          },
          {
            "label": "Cheese crust",
            "price": 3
          }
        ]
      },
      {
        "id": "chicken-ranch-pizza",
        "name": "Chicken Ranch Pizza",
        "desc": "Mozzarella, chicken, fresh mushroom, green bell pepper and onions, topped with ranch sauce.",
        "sizes": [
          {
            "label": "Small",
            "price": 10
          },
          {
            "label": "Medium",
            "price": 12
          },
          {
            "label": "Large",
            "price": 14
          },
          {
            "label": "X-Large",
            "price": 19
          }
        ],
        "price": 10,
        "extras": [
          {
            "label": "Extra cheese",
            "price": 1
          },
          {
            "label": "Cheese crust",
            "price": 3
          }
        ]
      },
      {
        "id": "honey-mustard-chicken-pizza",
        "name": "Honey Mustard Chicken Pizza",
        "desc": "Chicken, onion, tomato, fresh mushroom and honey mustard sauce.",
        "sizes": [
          {
            "label": "Small",
            "price": 10
          },
          {
            "label": "Medium",
            "price": 12
          },
          {
            "label": "Large",
            "price": 14
          },
          {
            "label": "X-Large",
            "price": 19
          }
        ],
        "price": 10,
        "extras": [
          {
            "label": "Extra cheese",
            "price": 1
          },
          {
            "label": "Cheese crust",
            "price": 3
          }
        ]
      },
      {
        "id": "teriyaki-chicken-pizza",
        "name": "Teriyaki Chicken Pizza",
        "desc": "Onions, green bell peppers, cherry tomatoes and fresh mushroom, topped with teriyaki sauce.",
        "sizes": [
          {
            "label": "Small",
            "price": 9.5
          },
          {
            "label": "Medium",
            "price": 11
          },
          {
            "label": "Large",
            "price": 13
          },
          {
            "label": "X-Large",
            "price": 18
          }
        ],
        "price": 9.5
      },
      {
        "id": "alfredo-shrimp-pizza",
        "name": "Alfredo Shrimp Pizza",
        "desc": "Alfredo sauce, mozzarella, shrimps with garlic and coriander, green onions and fresh mushroom.",
        "sizes": [
          {
            "label": "Small",
            "price": 11
          },
          {
            "label": "Medium",
            "price": 13
          },
          {
            "label": "Large",
            "price": 15
          },
          {
            "label": "X-Large",
            "price": 20
          }
        ],
        "price": 11
      },
      {
        "id": "dynamite-shrimp-pizza",
        "name": "Dynamite Shrimp Pizza",
        "desc": "Shrimps, fresh mushroom, tomatoes, dynamite sauce and coloured bell pepper.",
        "sizes": [
          {
            "label": "Small",
            "price": 11
          },
          {
            "label": "Medium",
            "price": 13
          },
          {
            "label": "Large",
            "price": 14.5
          },
          {
            "label": "X-Large",
            "price": 20
          }
        ],
        "price": 11
      },
      {
        "id": "shrimp-chicago-pizza",
        "name": "Shrimp Chicago Pizza",
        "desc": "Olive, garlic and coriander sauce, shrimp, onion, mozzarella, fresh mushroom and tomato.",
        "sizes": [
          {
            "label": "Small",
            "price": 11
          },
          {
            "label": "Medium",
            "price": 13
          },
          {
            "label": "Large",
            "price": 15
          },
          {
            "label": "X-Large",
            "price": 20
          }
        ],
        "price": 11
      },
      {
        "id": "spicy-shrimp-pizza",
        "name": "Spicy Shrimp Pizza",
        "desc": "Garlic sauce, shrimps, mozzarella, green onions, fresh mushroom and jalapeno.",
        "sizes": [
          {
            "label": "Small",
            "price": 11
          },
          {
            "label": "Medium",
            "price": 13
          },
          {
            "label": "Large",
            "price": 15
          },
          {
            "label": "X-Large",
            "price": 19
          }
        ],
        "price": 11
      },
      {
        "id": "shrimp-pizza",
        "name": "Shrimp Pizza",
        "desc": "Pizza sauce, shrimps, coriander, onion, fresh mushroom and tomato.",
        "sizes": [
          {
            "label": "Small",
            "price": 11
          },
          {
            "label": "Medium",
            "price": 13
          },
          {
            "label": "Large",
            "price": 15
          },
          {
            "label": "X-Large",
            "price": 20
          }
        ],
        "price": 11,
        "extras": [
          {
            "label": "Extra cheese",
            "price": 1
          },
          {
            "label": "Cheese crust",
            "price": 3
          }
        ]
      },
      {
        "id": "honey-mustard-shrimp-pizza",
        "name": "Honey Mustard Shrimp Pizza",
        "desc": "Shrimps, onions, tomatoes, fresh mushrooms and mozzarella, topped with honey mustard sauce.",
        "sizes": [
          {
            "label": "Small",
            "price": 11
          },
          {
            "label": "Medium",
            "price": 13
          },
          {
            "label": "Large",
            "price": 15
          },
          {
            "label": "X-Large",
            "price": 20
          }
        ],
        "price": 11
      }
    ]
  },
  {
    "id": "picassos-pizza",
    "name": "Picasso's Pizza",
    "color": "red",
    "items": [
      {
        "id": "pepperoni-pizza",
        "name": "Pepperoni Pizza",
        "desc": "Tomato sauce and pepperoni, topped with mozzarella.",
        "sizes": [
          {
            "label": "Small",
            "price": 8.5
          },
          {
            "label": "Medium",
            "price": 11
          },
          {
            "label": "Large",
            "price": 13
          },
          {
            "label": "X-Large",
            "price": 17
          }
        ],
        "price": 8.5,
        "extras": [
          {
            "label": "Extra cheese",
            "price": 2
          },
          {
            "label": "Cheese crust",
            "price": 3
          }
        ]
      },
      {
        "id": "margherita-pizza",
        "name": "Margherita Pizza",
        "desc": "Tomato sauce, topped with mozzarella.",
        "sizes": [
          {
            "label": "Small",
            "price": 7.5
          },
          {
            "label": "Medium",
            "price": 9
          },
          {
            "label": "Large",
            "price": 11
          },
          {
            "label": "X-Large",
            "price": 15
          }
        ],
        "price": 7.5,
        "extras": [
          {
            "label": "Extra cheese",
            "price": 0.75
          },
          {
            "label": "Cheese crust",
            "price": 1.83
          }
        ]
      },
      {
        "id": "spicy-pepperoni-pizza",
        "name": "Spicy Pepperoni Pizza",
        "desc": "Pepperoni, fresh mushroom, jalapenos and mozzarella.",
        "sizes": [
          {
            "label": "Small",
            "price": 9
          },
          {
            "label": "Medium",
            "price": 11.5
          },
          {
            "label": "Large",
            "price": 13.5
          },
          {
            "label": "X-Large",
            "price": 18
          }
        ],
        "price": 9
      },
      {
        "id": "vegetarian-pizza",
        "name": "Vegetarian Pizza",
        "desc": "Mushroom, green pepper, onions, corn, black olives and tomato sauce, topped with mozzarella.",
        "sizes": [
          {
            "label": "Small",
            "price": 7.5
          },
          {
            "label": "Medium",
            "price": 9
          },
          {
            "label": "Large",
            "price": 11
          },
          {
            "label": "X-Large",
            "price": 15
          }
        ],
        "price": 7.5,
        "extras": [
          {
            "label": "Extra cheese",
            "price": 1
          },
          {
            "label": "Cheese crust",
            "price": 3
          }
        ]
      },
      {
        "id": "make-your-own-pizza",
        "name": "Make Your Own Pizza",
        "desc": "Vegetables, pepperoni, mortadella, hotdog or sausage, with tomato sauce and mozzarella.",
        "sizes": [
          {
            "label": "Small",
            "price": 7.5
          },
          {
            "label": "Medium",
            "price": 9
          },
          {
            "label": "Large",
            "price": 10
          },
          {
            "label": "X-Large",
            "price": 14
          }
        ],
        "price": 7.5,
        "extras": [
          {
            "label": "Extra cheese",
            "price": 2
          },
          {
            "label": "Cheese crust",
            "price": 3
          }
        ],
        "toppings": {
          "label": "Toppings",
          "options": [
            "Vegetables",
            "Pepperoni",
            "Mortadella",
            "Hotdog",
            "Sausage"
          ]
        }
      }
    ]
  },
  {
    "id": "pasta",
    "name": "Pasta",
    "color": "leaf",
    "items": [
      {
        "id": "fettuccine-chicken-alfredo",
        "name": "Fettuccine Chicken Alfredo",
        "desc": "Fettuccine in alfredo sauce with chicken, fresh mushroom and parmesan.",
        "price": 11
      },
      {
        "id": "spaghetti-marinara",
        "name": "Spaghetti Marinara",
        "desc": "Spaghetti in marinara sauce with meatballs, parmesan and spring onions.",
        "price": 11,
        "extras": [
          {
            "label": "Extra cheese",
            "price": 1
          },
          {
            "label": "Extra sauce",
            "price": 0
          },
          {
            "label": "Extra meat",
            "price": 2
          }
        ]
      },
      {
        "id": "penne-rose-chicken",
        "name": "Penne Rose Chicken",
        "desc": "Penne with chicken, fresh mushrooms, mozzarella and parmesan.",
        "price": 11
      },
      {
        "id": "baked-chicken-parmesan",
        "name": "Baked Chicken Parmesan",
        "desc": "Penne in rose sauce, covered with escalope and mozzarella.",
        "price": 12
      },
      {
        "id": "fettuccine-shrimp-pasta",
        "name": "Fettuccine Shrimp Pasta",
        "desc": "Fettuccine in alfredo sauce with shrimp, fresh mushroom and parmesan.",
        "price": 12
      },
      {
        "id": "penne-rose-shrimps",
        "name": "Penne Rose Shrimps",
        "desc": "Penne with shrimp, fresh mushroom, mozzarella and parmesan.",
        "price": 12
      },
      {
        "id": "chicken-curry-pasta",
        "name": "Chicken Curry Pasta",
        "desc": "Curry sauce, chicken, mozzarella and fresh mushroom.",
        "price": 11
      }
    ]
  },
  {
    "id": "mexican",
    "name": "Mexican",
    "color": "blush",
    "items": [
      {
        "id": "chicken-tacos",
        "name": "Chicken Tacos",
        "desc": "3 hard shell tacos with chicken, special cream, tomato salsa, homemade red salsa, mozzarella, cheddar, guacamole and lettuce.",
        "price": 8
      },
      {
        "id": "beef-tacos",
        "name": "Beef Tacos",
        "desc": "3 hard shell tacos with beef, special cream, tomato salsa, homemade red salsa, mozzarella, cheddar, guacamole and lettuce.",
        "price": 8
      },
      {
        "id": "shrimp-tacos",
        "name": "Shrimp Tacos",
        "desc": "3 hard shell tacos with shrimps, special cream, tomato salsa, homemade red salsa, mozzarella, cheddar, guacamole and lettuce.",
        "price": 9
      },
      {
        "id": "chicken-burrito-sandwich",
        "name": "Chicken Burrito Sandwich",
        "desc": "Chicken, special cream, tomato salsa, homemade red salsa, mozzarella, cheddar, guacamole and lettuce.",
        "price": 8
      },
      {
        "id": "beef-burrito-sandwich",
        "name": "Beef Burrito Sandwich",
        "desc": "Beef, special cream, tomato salsa, homemade red salsa, mozzarella, cheddar, guacamole and lettuce.",
        "price": 8
      },
      {
        "id": "shrimp-burrito-sandwich",
        "name": "Shrimp Burrito Sandwich",
        "desc": "Shrimps, special cream, tomato salsa, homemade red salsa, mozzarella, cheddar, guacamole and lettuce.",
        "price": 9
      },
      {
        "id": "chicken-quesadilla",
        "name": "Chicken Quesadilla",
        "desc": "Special cream, mixed cheese and chicken: BBQ, buffalo or regular.",
        "price": 8,
        "choice": {
          "label": "Chicken",
          "options": [
            "Regular",
            "BBQ",
            "Buffalo"
          ]
        }
      }
    ]
  },
  {
    "id": "salads",
    "name": "Salads",
    "color": "blush",
    "items": [
      {
        "id": "chicken-caesar-salad",
        "name": "Chicken Caesar Salad",
        "desc": "Iceberg, cherry tomato, toast bread, parmesan and chicken.",
        "price": 8
      },
      {
        "id": "shrimp-caesar-salad",
        "name": "Shrimp Caesar Salad",
        "desc": "Iceberg, cherry tomatoes, toast bread, parmesan and shrimps.",
        "price": 9
      },
      {
        "id": "crab-salad",
        "name": "Crab Salad",
        "desc": "Iceberg, cherry tomatoes, bell pepper and crab.",
        "price": 8
      },
      {
        "id": "tuna-salad",
        "name": "Tuna Salad",
        "desc": "Iceberg, fresh mushroom, corn, olives, bell pepper, cherry tomatoes and tuna.",
        "price": 8
      }
    ]
  },
  {
    "id": "platters",
    "name": "Platters",
    "color": "leaf",
    "items": [
      {
        "id": "chicken-mushroom",
        "name": "Chicken Mushroom",
        "desc": "Two pieces of grilled chicken with alfredo sauce, fresh mushroom and fries.",
        "price": 13
      },
      {
        "id": "escalope-plate",
        "name": "Escalope Plate",
        "desc": "2 escalopes with fries, ketchup dip and coleslaw.",
        "price": 9
      }
    ]
  },
  {
    "id": "drinks",
    "name": "Drinks",
    "color": "red",
    "items": [
      {
        "id": "soft-drink",
        "name": "Soft Drink",
        "desc": "Pepsi, Diet Pepsi, 7UP, Diet 7UP or Mirinda.",
        "price": 1.5,
        "extras": [
          {
            "label": "1.25L bottle",
            "price": 1.5
          }
        ],
        "choice": {
          "label": "Drink",
          "options": [
            "Pepsi",
            "Diet Pepsi",
            "7UP",
            "Diet 7UP",
            "Mirinda"
          ]
        }
      },
      {
        "id": "water",
        "name": "Water",
        "desc": "",
        "price": 0.38
      }
    ]
  }
];

export const ALL_ITEMS: MenuItem[] = MENU.flatMap((c) => c.items);
export const findItem = (id: string) => ALL_ITEMS.find((i) => i.id === id);
export const colorOf = (id: string): PaperColor =>
  MENU.find((c) => c.items.some((i) => i.id === id))?.color ?? "red";
