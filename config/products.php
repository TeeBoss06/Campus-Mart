<?php

/*
|--------------------------------------------------------------------------
| CAMPUS MART — SERVER-SIDE PRODUCT CATALOGUE
|--------------------------------------------------------------------------
| Prices are demonstration prices.
| PHP uses this catalogue to validate products and calculate order totals.
*/

$products = [

    "Notebooks and Jotters" => [
        "brands" => [
            "Longman" => 100,
            "Mintra" => 0,
            "Generic" => -50
        ],
        "variants" => [
            "20 leaves" => 300,
            "40 leaves" => 500,
            "60 leaves" => 700,
            "80 leaves" => 1000
        ]
    ],

    "Pens and Pencils" => [
        "brands" => [
            "BIC" => 200,
            "Deli" => 100,
            "Generic" => 0
        ],
        "variants" => [
            "Standard pack" => 500,
            "Premium pack" => 900
        ]
    ],

    "Highlighters and Markers" => [
        "brands" => [
            "Stabilo" => 500,
            "Deli" => 200,
            "Generic" => 0
        ],
        "variants" => [
            "Single marker" => 1000,
            "Pack of 4" => 2500,
            "Pack of 6" => 3500
        ]
    ],

    "Files and Folders" => [
        "brands" => [
            "Deli" => 300,
            "Generic" => 0
        ],
        "variants" => [
            "Plastic file" => 700,
            "Expanding folder" => 1500,
            "Document wallet" => 1000
        ]
    ],

    "Calculators" => [
        "brands" => [
            "Casio" => 1500,
            "Citizen" => 500,
            "Generic" => 0
        ],
        "variants" => [
            "Basic calculator" => 2500,
            "Scientific calculator" => 8000
        ]
    ],

    "Earphones and Headphones" => [
        "brands" => [
            "Oraimo" => 1500,
            "JBL" => 4500,
            "Generic" => 0
        ],
        "variants" => [
            "Wired" => 2500,
            "Wireless" => 7000
        ]
    ],

    "Power Banks" => [
        "brands" => [
            "Oraimo" => 2000,
            "Anker" => 7000,
            "Generic" => 0
        ],
        "variants" => [
            "10,000mAh" => 12000,
            "20,000mAh" => 20000
        ]
    ],

    "Phone Chargers" => [
        "brands" => [
            "Oraimo" => 1000,
            "Samsung" => 1500,
            "Tecno" => 500,
            "Generic" => 0
        ],
        "variants" => [
            "Standard charger" => 2500,
            "Fast charger" => 4500
        ]
    ],

    "USB Flash Drives" => [
        "brands" => [
            "SanDisk" => 1000,
            "Kingston" => 700,
            "HP" => 500
        ],
        "variants" => [
            "16GB" => 4000,
            "32GB" => 5500,
            "64GB" => 8000
        ]
    ],

    "Extension Boxes" => [
        "brands" => [
            "Binatone" => 1500,
            "Lontor" => 1000,
            "Generic" => 0
        ],
        "variants" => [
            "3-way" => 3000,
            "4-way" => 4000,
            "6-way" => 5500
        ]
    ],

    "Toothpaste and Toothbrushes" => [
        "brands" => [
            "Colgate" => 300,
            "Closeup" => 200,
            "Oral-B" => 700
        ],
        "variants" => [
            "Toothpaste" => 1500,
            "Toothbrush" => 1000,
            "Toothpaste + toothbrush set" => 2500
        ]
    ],

    "Bathing Soaps and Body Wash" => [
        "brands" => [
            "Dove" => 500,
            "Lux" => 100,
            "Dettol" => 300
        ],
        "variants" => [
            "Bathing soap" => 1200,
            "Body wash" => 2500,
            "Pack of 3 soaps" => 3000
        ]
    ],

    "Body Lotions" => [
        "brands" => [
            "Nivea" => 1000,
            "Vaseline" => 500,
            "Dove" => 800
        ],
        "variants" => [
            "Small bottle" => 2000,
            "Medium bottle" => 3500,
            "Large bottle" => 5000
        ]
    ],

    "Deodorants" => [
        "brands" => [
            "Nivea" => 700,
            "Rexona" => 500,
            "Dove" => 800
        ],
        "variants" => [
            "Roll-on" => 2500,
            "Spray" => 3500
        ]
    ],

    "Sanitary Products" => [
        "brands" => [
            "Always" => 500,
            "Kotex" => 700,
            "LadyCare" => 0
        ],
        "variants" => [
            "Regular pack" => 2000,
            "Long/overnight pack" => 2800
        ]
    ],

    "Bedsheets and Pillowcases" => [
        "brands" => [
            "Premium Cotton" => 2500,
            "Microfiber" => 1000,
            "Everyday Essentials" => 0
        ],
        "variants" => [
            "Single" => 7000,
            "Double" => 10000,
            "King" => 13000
        ]
    ],

    "Pillows" => [
        "brands" => [
            "Hollow Fibre" => 0,
            "Memory Foam" => 5000,
            "Microfibre" => 1500
        ],
        "variants" => [
            "Standard size" => 5000,
            "Large size" => 7000
        ]
    ],

    "Hangers" => [
        "brands" => [
            "Plastic" => 0,
            "Wooden" => 1500,
            "Metal" => 1000
        ],
        "variants" => [
            "Pack of 5" => 1000,
            "Pack of 10" => 1800
        ]
    ],

    "Laundry Baskets" => [
        "brands" => [
            "Plastic" => 0,
            "Foldable Fabric" => 1500,
            "Ventilated" => 1000
        ],
        "variants" => [
            "Small" => 3500,
            "Medium" => 5000,
            "Large" => 7000
        ]
    ],

    "Buckets and Bowls" => [
        "brands" => [
            "Generic" => 0,
            "Heavy-duty" => 1000,
            "Lightweight" => -200
        ],
        "variants" => [
            "Small" => 2000,
            "Medium" => 2800,
            "Large" => 3500
        ]
    ],

    "Backpacks and School Bags" => [
        "brands" => [
            "Nike" => 5000,
            "Adidas" => 4500,
            "Generic" => 0
        ],
        "variants" => [
            "Small" => 5000,
            "Medium" => 8000,
            "Large" => 12000
        ]
    ],

    "Wristwatches" => [
        "brands" => [
            "Casio" => 5000,
            "SKMEI" => 2500,
            "Generic" => 0
        ],
        "variants" => [
            "Digital" => 5000,
            "Analogue" => 6500
        ]
    ],

    "Caps" => [
        "brands" => [
            "Nike" => 2500,
            "Adidas" => 2200,
            "Generic" => 0
        ],
        "variants" => [
            "Plain" => 2000,
            "Adjustable" => 2800
        ]
    ],

    "Socks" => [
        "brands" => [
            "Adidas" => 1500,
            "Puma" => 1200,
            "Generic" => 0
        ],
        "variants" => [
            "Single pair" => 1000,
            "Pack of 3" => 2500
        ]
    ],

    "Slippers" => [
        "brands" => [
            "Adidas" => 2500,
            "Nike" => 3000,
            "Generic" => 0
        ],
        "variants" => [
            "Sizes 38–40" => 3000,
            "Sizes 41–43" => 3500,
            "Sizes 44–45" => 4000
        ]
    ]

];

/*
|--------------------------------------------------------------------------
| GENERATE APPROVED PRODUCT COMBINATIONS
|--------------------------------------------------------------------------
*/

$approvedProducts = [];

foreach ($products as $productName => $details) {

    foreach ($details["brands"] as $brand => $extra) {

        foreach ($details["variants"] as $variant => $basePrice) {

            $fullName = $productName . " - " . $brand . " - " . $variant;

            $approvedProducts[$fullName] = max(100, $basePrice + $extra);

        }
    }
}

?>