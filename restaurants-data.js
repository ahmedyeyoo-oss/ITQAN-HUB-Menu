// ITQAN HUB Training F&B Menu - Restaurant & Meal Dataset

const RESTAURANTS_DATA = [
  {
    id: "awlad-tata",
    nameEn: "Awlad Tata",
    nameAr: "أولاد طاطا",
    categoryEn: "Seafood & Egyptian Specialties",
    categoryAr: "أسماك وجمبري ومأكولات بحرية",
    themeColor: "#107c41",
    bgColor: "#f0fdf4",
    borderColor: "#86efac",
    hotline: "28100501 / 2 / 3 / 4 / 5",
    phone: "01205000932",
    logoSvg: `<svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="70" cy="70" r="66" fill="#14532D" stroke="#EAB308" stroke-width="4"/>
      <path d="M70 20C40 20 25 45 25 70C25 95 45 118 70 118C95 118 115 95 115 70C115 45 100 20 70 20Z" fill="#15803D"/>
      <path d="M30 65 Q 70 40 110 65 Q 70 85 30 65 Z" fill="#FACC15" opacity="0.9"/>
      <text x="70" y="65" font-family="'Cairo', sans-serif" font-size="14" font-weight="bold" fill="#052E16" text-anchor="middle">أولاد</text>
      <text x="70" y="88" font-family="'Cairo', sans-serif" font-size="28" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="1">طاطا</text>
      <path d="M40 100 Q 70 112 100 100" stroke="#FDE047" stroke-width="3" stroke-linecap="round"/>
      <text x="70" y="112" font-family="'Cairo', sans-serif" font-size="9" font-weight="bold" fill="#FACC15" text-anchor="middle">أسماك - جمبري - كبدة - مخ</text>
    </svg>`,
    badgeText: "Seafood Special",
    badgeTextAr: "مأكولات بحرية",
    meals: [
      {
        id: "tata-1",
        nameEn: "Seafood Pasta (White Sauce)",
        nameAr: "مكرونة سي فود صوص أبيض",
        descEn: "Rich creamy white sauce pasta with fresh mixed seafood assortment",
        descAr: "مكرونة بالوايت صوص الغني مع تشكيلة فواكه البحر الطازجة",
        tag: "Pasta",
        tagAr: "مكرونة",
        price: 185,
        icon: "fa-bowl-food"
      },
      {
        id: "tata-2",
        nameEn: "Seafood Pasta (Red Sauce)",
        nameAr: "مكرونة سي فود صوص أحمر",
        descEn: "Savory spiced tomato red sauce pasta with mixed seafood",
        descAr: "مكرونة بالصلصة الحمراء المتبلة مع تشكيلة فواكه البحر",
        tag: "Pasta",
        tagAr: "مكرونة",
        price: 180,
        icon: "fa-bowl-food"
      },
      {
        id: "tata-3",
        nameEn: "Tajin Seafood (Red Sauce) + White Rice",
        nameAr: "طاجن سي فود صوص أحمر + أرز أبيض",
        descEn: "Oven baked seafood casserole in flavorful red sauce served with white rice",
        descAr: "طاجن فواكه البحر بالصلصة الحمراء في الفرن يقدم مع أرز أبيض",
        tag: "Tajin Meal",
        tagAr: "طواجن",
        price: 210,
        icon: "fa-fire-burner"
      },
      {
        id: "tata-4",
        nameEn: "Tajin Seafood (White Sauce) + White Rice",
        nameAr: "طاجن سي فود صوص أبيض + أرز أبيض",
        descEn: "Creamy baked seafood casserole in rich white cream sauce served with white rice",
        descAr: "طاجن فواكه البحر بالكريمة والصوص الأبيض في الفرن يقدم مع أرز أبيض",
        tag: "Tajin Meal",
        tagAr: "طواجن",
        price: 215,
        icon: "fa-fire-burner"
      }
    ]
  },
  {
    id: "hadramout-antar",
    nameEn: "Hadramout Antar",
    nameAr: "حضرموت عنتر",
    categoryEn: "Authentic Mandi & Charcoal Grills",
    categoryAr: "أصل المندي والمشويات الشرقية",
    themeColor: "#800020",
    bgColor: "#fdf2f4",
    borderColor: "#fecdd3",
    hotline: "15280",
    phone: "15280",
    logoSvg: `<svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="140" height="140" rx="16" fill="#580F1A"/>
      <rect x="10" y="10" width="120" height="120" rx="8" stroke="#D4AF37" stroke-width="2" stroke-dasharray="6 3"/>
      <circle cx="70" cy="70" r="48" fill="#751523" stroke="#F59E0B" stroke-width="2"/>
      <text x="70" y="55" font-family="'Cairo', serif" font-size="16" font-weight="bold" fill="#FDE047" text-anchor="middle">حضرموت</text>
      <text x="70" y="85" font-family="'Cairo', serif" font-size="28" font-weight="900" fill="#FFFFFF" text-anchor="middle">عنتر</text>
      <line x1="38" y1="94" x2="102" y2="94" stroke="#D4AF37" stroke-width="1.5"/>
      <text x="70" y="106" font-family="'Cairo', sans-serif" font-size="10" font-weight="bold" fill="#FCD34D" text-anchor="middle">أصل المندى</text>
      <text x="70" y="125" font-family="'Cairo', sans-serif" font-size="9" fill="#FFFFFF" text-anchor="middle">Hotline: 15280</text>
    </svg>`,
    badgeText: "Authentic Mandi",
    badgeTextAr: "أصل المندي",
    meals: [
      {
        id: "antar-1",
        nameEn: "1/2 Grilled Chicken + Rice",
        nameAr: "١/٢ فرخة مشوي + أرز",
        descEn: "Half tender charcoal grilled chicken served with seasoned basmati rice",
        descAr: "نصف دجاجة مشوية على الفحم متبلة بعناية تقدم مع أرز بسمتي فاخر",
        tag: "Grills",
        tagAr: "مشويات",
        price: 175,
        icon: "fa-drumstick-bite"
      },
      {
        id: "antar-2",
        nameEn: "1/2 Mandi Chicken + Rice",
        nameAr: "١/٢ فرخة مندى + أرز",
        descEn: "Half traditional Yemeni-style mandi chicken cooked to perfection with basmati rice",
        descAr: "نصف دجاجة مندي يمني بالطريقة الأصلية على الحفرة تقدم مع أرز مندي مميز",
        tag: "Mandi",
        tagAr: "مندي",
        price: 185,
        icon: "fa-fire"
      },
      {
        id: "antar-3",
        nameEn: "1/2 Shish Chicken + Rice",
        nameAr: "١/٢ فرخة شيش + أرز",
        descEn: "Half juicy shish marinated bone-in grilled chicken served with rice",
        descAr: "نصف دجاجة شيش متبلة بخلطة عنتر الخاصة تقدم مع أرز",
        tag: "Shish",
        tagAr: "شيش",
        price: 180,
        icon: "fa-utensils"
      },
      {
        id: "antar-4",
        nameEn: "1/4 Chicken (Grilled or Mandi) + 1/4 Kofta + Rice",
        nameAr: "١/٤ فرخة مشوي أو مندى + ١/٤ كفتة + أرز",
        descEn: "Quarter chicken (grilled or mandi) paired with 1/4 kg grilled beef kofta & rice",
        descAr: "ربع فرخة (مشوي أو مندي) مع ربع كفتة مشوية على الفحم مع الأرز",
        tag: "Mix Meal",
        tagAr: "وجبة ميكس",
        price: 220,
        icon: "fa-burger"
      },
      {
        id: "antar-5",
        nameEn: "1/4 Chicken (Grilled or Mandi) + 1/4 Tarb + Rice",
        nameAr: "١/٤ فرخة مشوي أو مندى + ١/٤ طرب + أرز",
        descEn: "Quarter chicken (grilled or mandi) paired with 1/4 kg rich grilled tarb & rice",
        descAr: "ربع فرخة (مشوي أو مندي) مع ربع طرب مشوي شهي مع الأرز",
        tag: "Mix Meal",
        tagAr: "وجبة ميكس",
        price: 235,
        icon: "fa-bacon"
      }
    ]
  },
  {
    id: "ibn-al-sham",
    nameEn: "Ibn Al Sham",
    nameAr: "ابن الشام",
    categoryEn: "Authentic Syrian Cuisine & Shawarma",
    categoryAr: "المأكولات الشامية والبروستد المشوي",
    themeColor: "#1c1917",
    bgColor: "#fafaf9",
    borderColor: "#e7e5e4",
    hotline: "Direct Order",
    phone: "ابن الشام",
    logoSvg: `<svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="140" height="140" rx="16" fill="#18181B"/>
      <rect x="8" y="8" width="124" height="124" rx="10" stroke="#EAB308" stroke-width="2"/>
      <circle cx="70" cy="70" r="50" fill="#27272A" stroke="#CA8A04" stroke-width="1.5"/>
      <path d="M50 42C50 42 70 34 90 42C90 42 82 62 70 62C58 62 50 42 50 42Z" fill="#EAB308" opacity="0.3"/>
      <text x="70" y="66" font-family="'Cairo', serif" font-size="22" font-weight="bold" fill="#FACC15" text-anchor="middle">ابن الشام</text>
      <text x="70" y="86" font-family="'Cairo', sans-serif" font-size="12" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="2">IBN ALSHAM</text>
      <circle cx="70" cy="100" r="4" fill="#EAB308"/>
      <path d="M35 100H60 M80 100H105" stroke="#EAB308" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,
    badgeText: "Syrian Cuisine",
    badgeTextAr: "مأكولات شامية",
    meals: [
      {
        id: "sham-1",
        nameEn: "Half Charcoal Grilled Chicken Meal",
        nameAr: "وجبة نص فرخة مشوي على الفحم",
        descEn: "Served with fragrant yellow rice, crispy fries, garlic sauce (toum) and Syrian bread",
        descAr: "مع أرز وبطاطس محمرة وثومية شامية شهية وخبز",
        tag: "Chicken Meal",
        tagAr: "وجبة دجاج",
        price: 170,
        icon: "fa-drumstick-bite"
      },
      {
        id: "sham-2",
        nameEn: "Shish Tawook Breast Meal",
        nameAr: "وجبة شيش طاووق (صدور)",
        descEn: "Marinated chicken breast skewers served with rice, fries, garlic sauce & bread",
        descAr: "صدور دجاج متبلة مشوية مع أرز وبطاطس وثومية وخبز",
        tag: "Shish Tawook",
        tagAr: "شيش طاووق",
        price: 175,
        icon: "fa-utensils"
      },
      {
        id: "sham-3",
        nameEn: "Kebab Meal",
        nameAr: "وجبة كباب",
        descEn: "Syrian seasoned beef kebab skewers served with rice, fresh salad, hummus & bread",
        descAr: "كباب متبل على الطريقة الشامية مع أرز وسلطة وحمص وخبز",
        tag: "Grills",
        tagAr: "مشويات",
        price: 210,
        icon: "fa-fire"
      },
      {
        id: "sham-4",
        nameEn: "Kofta Meal",
        nameAr: "وجبة كفتة",
        descEn: "Juicy charbroiled kofta served with rice, fresh salad, creamy hummus & bread",
        descAr: "كفتة مشوية مميزة مع أرز وسلطة خضراء وحمص ناعم وخبز",
        tag: "Grills",
        tagAr: "مشويات",
        price: 195,
        icon: "fa-burger"
      },
      {
        id: "sham-5",
        nameEn: "Broasted Chicken Meal (4 Pieces)",
        nameAr: "وجبة فراخ بروستد (٤ قطع)",
        descEn: "4 pieces of ultra-crispy golden fried chicken with fries, garlic sauce, pickles & bread",
        descAr: "٤ قطع دجاج مقرمش ذهبي مع بطاطس وثومية ومخلل وخبز",
        tag: "Crispy Broasted",
        tagAr: "بروستد مقرمش",
        price: 165,
        icon: "fa-drumstick-bite"
      },
      {
        id: "sham-6",
        nameEn: "Spicy Broasted Chicken Meal (4 Pieces)",
        nameAr: "وجبة فراخ بروستد سبايسي (٤ قطع)",
        descEn: "4 pieces of extra spicy crispy broasted chicken with fries, garlic sauce, pickles & bread",
        descAr: "٤ قطع دجاج بروستد حار مقرمش مع بطاطس وثومية حارة ومخلل وخبز",
        tag: "Spicy Broasted",
        tagAr: "بروستد حار",
        price: 170,
        icon: "fa-pepper-hot"
      }
    ]
  },
  {
    id: "primos-pizza",
    nameEn: "Primo's Pizza",
    nameAr: "بريموس بيتزا",
    categoryEn: "Authentic American Pan & Crispy Pizza",
    categoryAr: "بيتزا أمريكية فاخرة بأشهى النكهات",
    themeColor: "#b91c1c",
    bgColor: "#fef2f2",
    borderColor: "#fecaca",
    hotline: "19414",
    phone: "19414",
    logoSvg: `<svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="140" height="140" rx="16" fill="#111827"/>
      <circle cx="70" cy="70" r="54" fill="#1F2937" stroke="#EF4444" stroke-width="3"/>
      <path d="M70 24L105 85H35L70 24Z" fill="#DC2626" opacity="0.25"/>
      <text x="70" y="65" font-family="'Impact', 'Arial Black', sans-serif" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="2">PRIMO'S</text>
      <rect x="35" y="73" width="70" height="4" fill="#EF4444"/>
      <text x="70" y="90" font-family="'Cairo', sans-serif" font-size="9" font-weight="bold" fill="#F87171" text-anchor="middle" letter-spacing="3">AMERICAN PIZZA</text>
      <text x="70" y="112" font-family="'Cairo', sans-serif" font-size="11" font-weight="900" fill="#FBBF24" text-anchor="middle">Hotline: 19414</text>
    </svg>`,
    badgeText: "American Pizza (M)",
    badgeTextAr: "بيتزا أمريكية (وسط)",
    meals: [
      {
        id: "primo-1",
        nameEn: "Chicken BBQ Pizza (M)",
        nameAr: "بيتزا تشيكن باربيكيو (وسط)",
        descEn: "Medium pizza loaded with tender grilled chicken, mozzarella, onions & smoky BBQ sauce",
        descAr: "بيتزا وسط بقطع الدجاج المشوي مع جبنة الموتزاريلا والبصل وصوص الباربكيو المدخن",
        tag: "Medium Pizza",
        tagAr: "بيتزا وسط",
        price: 160,
        icon: "fa-pizza-slice"
      },
      {
        id: "primo-2",
        nameEn: "Chicken Ranch Pizza (M)",
        nameAr: "بيتزا تشيكن رانش (وسط)",
        descEn: "Medium pizza topped with grilled chicken, mozzarella, mushrooms & signature rich ranch sauce",
        descAr: "بيتزا وسط بقطع الدجاج والمشروم والجبنة الموتزاريلا مع صوص الرانش الغني",
        tag: "Medium Pizza",
        tagAr: "بيتزا وسط",
        price: 165,
        icon: "fa-pizza-slice"
      },
      {
        id: "primo-3",
        nameEn: "Sea Ranch Pizza (M)",
        nameAr: "بيتزا سي رانش (وسط)",
        descEn: "Medium pizza with sea ranch shrimp, seafood assortment, mozzarella & creamy ranch drizzle",
        descAr: "بيتزا وسط بالجمبري والمأكولات البحرية الشهية مع الموتزاريلا وصوص السي رانش المميز",
        tag: "Medium Pizza",
        tagAr: "بيتزا وسط",
        price: 195,
        icon: "fa-pizza-slice"
      },
      {
        id: "primo-4",
        nameEn: "Cheese Lovers Pizza (M)",
        nameAr: "بيتزا تشيز لافرز (وسط)",
        descEn: "Medium pizza featuring an indulgent blend of mozzarella, cheddar, gouda & roquefort cheese",
        descAr: "بيتزا وسط لعشاق الجبنة بتوليفة غنية من الموتزاريلا، الشيدر، الجودا والريكفورد",
        tag: "Medium Pizza",
        tagAr: "بيتزا وسط",
        price: 155,
        icon: "fa-pizza-slice"
      },
      {
        id: "primo-5",
        nameEn: "Tuna Pizza (M)",
        nameAr: "بيتزا تونة (وسط)",
        descEn: "Medium pizza with premium flaked tuna, mozzarella, bell peppers, olives & onions",
        descAr: "بيتزا وسط بقطع التونة الفاخرة مع الفلفل الألوان، الزيتون، البصل وجبنة الموتزاريلا",
        tag: "Medium Pizza",
        tagAr: "بيتزا وسط",
        price: 160,
        icon: "fa-pizza-slice"
      }
    ]
  }
];
