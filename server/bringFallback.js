// Each row starts with the section name. German labels serve as stable IDs,
// matching the identifiers in the live Bring! catalogue.
const departments = [
  {
    de: ["Obst & Gemüse", "Äpfel", "Bananen", "Birnen", "Erdbeeren", "Weintrauben", "Zitronen", "Orangen", "Avocado", "Tomaten", "Gurken", "Paprika", "Kartoffeln", "Zwiebeln", "Knoblauch", "Karotten", "Brokkoli", "Blumenkohl", "Champignons", "Salat", "Spinat", "Lauch", "Schnittlauch"],
    en: ["Fruits & Vegetables", "Apples", "Bananas", "Pears", "Strawberries", "Grapes", "Lemons", "Oranges", "Avocado", "Tomatoes", "Cucumbers", "Peppers", "Potatoes", "Onions", "Garlic", "Carrots", "Broccoli", "Cauliflower", "Mushrooms", "Lettuce", "Spinach", "Leek", "Chives"],
    es: ["Frutas y verduras", "Manzanas", "Plátanos", "Peras", "Fresas", "Uvas", "Limones", "Naranjas", "Aguacate", "Tomates", "Pepinos", "Pimientos", "Patatas", "Cebollas", "Ajo", "Zanahorias", "Brócoli", "Coliflor", "Champiñones", "Lechuga", "Espinacas", "Puerro", "Cebollino"],
    fr: ["Fruits et légumes", "Pommes", "Bananes", "Poires", "Fraises", "Raisins", "Citrons", "Oranges", "Avocat", "Tomates", "Concombres", "Poivrons", "Pommes de terre", "Oignons", "Ail", "Carottes", "Brocoli", "Chou-fleur", "Champignons", "Laitue", "Épinards", "Poireau", "Ciboulette"],
    it: ["Frutta e verdura", "Mele", "Banane", "Pere", "Fragole", "Uva", "Limoni", "Arance", "Avocado", "Pomodori", "Cetrioli", "Peperoni", "Patate", "Cipolle", "Aglio", "Carote", "Broccoli", "Cavolfiore", "Funghi", "Lattuga", "Spinaci", "Porro", "Erba cipollina"],
    nl: ["Groente en fruit", "Appels", "Bananen", "Peren", "Aardbeien", "Druiven", "Citroenen", "Sinaasappels", "Avocado", "Tomaten", "Komkommers", "Paprika’s", "Aardappelen", "Uien", "Knoflook", "Wortels", "Broccoli", "Bloemkool", "Champignons", "Sla", "Spinazie", "Prei", "Bieslook"],
    pl: ["Owoce i warzywa", "Jabłka", "Banany", "Gruszki", "Truskawki", "Winogrona", "Cytryny", "Pomarańcze", "Awokado", "Pomidory", "Ogórki", "Papryka", "Ziemniaki", "Cebula", "Czosnek", "Marchew", "Brokuły", "Kalafior", "Pieczarki", "Sałata", "Szpinak", "Por", "Szczypiorek"],
    zh: ["水果和蔬菜", "苹果", "香蕉", "梨", "草莓", "葡萄", "柠檬", "橙子", "牛油果", "西红柿", "黄瓜", "甜椒", "土豆", "洋葱", "大蒜", "胡萝卜", "西兰花", "花椰菜", "蘑菇", "生菜", "菠菜", "大葱", "细香葱"]
  },
  {
    de: ["Brot & Gebäck", "Brot", "Brötchen", "Toastbrot", "Baguette", "Knäckebrot", "Croissants", "Wraps"],
    en: ["Bread & Pastries", "Bread", "Bread rolls", "Toast", "Baguette", "Crispbread", "Croissants", "Wraps"],
    es: ["Pan y bollería", "Pan", "Panecillos", "Pan de molde", "Baguette", "Pan crujiente", "Cruasanes", "Tortillas de trigo"],
    fr: ["Boulangerie", "Pain", "Petits pains", "Pain de mie", "Baguette", "Pain croustillant", "Croissants", "Galettes de blé"],
    it: ["Pane e prodotti da forno", "Pane", "Panini", "Pancarrè", "Baguette", "Pane croccante", "Cornetti", "Piadine"],
    nl: ["Brood en gebak", "Brood", "Broodjes", "Toastbrood", "Stokbrood", "Knäckebröd", "Croissants", "Wraps"],
    pl: ["Pieczywo i wypieki", "Chleb", "Bułki", "Chleb tostowy", "Bagietka", "Pieczywo chrupkie", "Rogaliki", "Tortille"],
    zh: ["面包和糕点", "面包", "小面包", "吐司", "法棍", "脆面包", "牛角包", "卷饼"]
  },
  {
    de: ["Milch & Käse", "Milch", "Hafermilch", "Butter", "Margarine", "Eier", "Joghurt", "Quark", "Sahne", "Crème fraîche", "Käse", "Frischkäse", "Mozzarella", "Feta"],
    en: ["Milk & Cheese", "Milk", "Oat milk", "Butter", "Margarine", "Eggs", "Yoghurt", "Quark", "Cream", "Crème fraîche", "Cheese", "Cream cheese", "Mozzarella", "Feta"],
    es: ["Lácteos y huevos", "Leche", "Bebida de avena", "Mantequilla", "Margarina", "Huevos", "Yogur", "Requesón", "Nata", "Crema fresca", "Queso", "Queso crema", "Mozzarella", "Queso feta"],
    fr: ["Produits laitiers et œufs", "Lait", "Boisson à l’avoine", "Beurre", "Margarine", "Œufs", "Yaourt", "Fromage blanc", "Crème liquide", "Crème fraîche", "Fromage", "Fromage à tartiner", "Mozzarella", "Feta"],
    it: ["Latticini e uova", "Latte", "Bevanda d’avena", "Burro", "Margarina", "Uova", "Yogurt", "Quark", "Panna", "Panna acida", "Formaggio", "Formaggio spalmabile", "Mozzarella", "Feta"],
    nl: ["Zuivel en eieren", "Melk", "Haverdrink", "Boter", "Margarine", "Eieren", "Yoghurt", "Kwark", "Room", "Crème fraîche", "Kaas", "Roomkaas", "Mozzarella", "Feta"],
    pl: ["Nabiał i jajka", "Mleko", "Napój owsiany", "Masło", "Margaryna", "Jajka", "Jogurt", "Twaróg", "Śmietanka", "Śmietana", "Ser", "Serek śmietankowy", "Mozzarella", "Feta"],
    zh: ["乳制品和鸡蛋", "牛奶", "燕麦奶", "黄油", "人造黄油", "鸡蛋", "酸奶", "凝乳", "奶油", "酸奶油", "奶酪", "奶油奶酪", "马苏里拉奶酪", "菲达奶酪"]
  },
  {
    de: ["Fleisch & Fisch", "Hackfleisch", "Hähnchen", "Würstchen", "Aufschnitt", "Schinken", "Lachs", "Thunfisch"],
    en: ["Meat & Fish", "Minced meat", "Chicken", "Sausages", "Cold cuts", "Ham", "Salmon", "Tuna"],
    es: ["Carne y pescado", "Carne picada", "Pollo", "Salchichas", "Fiambre", "Jamón", "Salmón", "Atún"],
    fr: ["Viandes et poissons", "Viande hachée", "Poulet", "Saucisses", "Charcuterie", "Jambon", "Saumon", "Thon"],
    it: ["Carne e pesce", "Carne macinata", "Pollo", "Salsicce", "Affettati", "Prosciutto", "Salmone", "Tonno"],
    nl: ["Vlees en vis", "Gehakt", "Kip", "Worstjes", "Vleeswaren", "Ham", "Zalm", "Tonijn"],
    pl: ["Mięso i ryby", "Mięso mielone", "Kurczak", "Kiełbaski", "Wędliny", "Szynka", "Łosoś", "Tuńczyk"],
    zh: ["肉类和鱼类", "肉末", "鸡肉", "香肠", "冷切肉", "火腿", "三文鱼", "金枪鱼"]
  },
  {
    de: ["Zutaten & Gewürze", "Mehl", "Zucker", "Salz", "Pfeffer", "Öl", "Essig", "Ketchup", "Mayonnaise", "Senf", "Tomatenmark", "Dosentomaten", "Brühe", "Backpulver"],
    en: ["Ingredients & Spices", "Flour", "Sugar", "Salt", "Pepper", "Oil", "Vinegar", "Ketchup", "Mayonnaise", "Mustard", "Tomato paste", "Tinned tomatoes", "Stock", "Baking powder"],
    es: ["Ingredientes y especias", "Harina", "Azúcar", "Sal", "Pimienta", "Aceite", "Vinagre", "Kétchup", "Mayonesa", "Mostaza", "Tomate concentrado", "Tomate en conserva", "Caldo", "Levadura química"],
    fr: ["Ingrédients et épices", "Farine", "Sucre", "Sel", "Poivre", "Huile", "Vinaigre", "Ketchup", "Mayonnaise", "Moutarde", "Concentré de tomates", "Tomates en conserve", "Bouillon", "Levure chimique"],
    it: ["Ingredienti e spezie", "Farina", "Zucchero", "Sale", "Pepe", "Olio", "Aceto", "Ketchup", "Maionese", "Senape", "Concentrato di pomodoro", "Pomodori pelati", "Brodo", "Lievito per dolci"],
    nl: ["Ingrediënten en kruiden", "Bloem", "Suiker", "Zout", "Peper", "Olie", "Azijn", "Ketchup", "Mayonaise", "Mosterd", "Tomatenpuree", "Tomaten in blik", "Bouillon", "Bakpoeder"],
    pl: ["Składniki i przyprawy", "Mąka", "Cukier", "Sól", "Pieprz", "Olej", "Ocet", "Keczup", "Majonez", "Musztarda", "Koncentrat pomidorowy", "Pomidory w puszce", "Bulion", "Proszek do pieczenia"],
    zh: ["配料和调味品", "面粉", "糖", "盐", "胡椒粉", "食用油", "醋", "番茄酱", "蛋黄酱", "芥末酱", "浓缩番茄膏", "番茄罐头", "高汤", "泡打粉"]
  },
  {
    de: ["Fertig- & Tiefkühlprodukte", "Tiefkühlpizza", "Pommes", "Tiefkühlgemüse", "Fischstäbchen", "Eis", "Fertiggericht"],
    en: ["Frozen & Convenience", "Frozen pizza", "Chips", "Frozen vegetables", "Fish fingers", "Ice cream", "Ready meal"],
    es: ["Congelados y preparados", "Pizza congelada", "Patatas fritas congeladas", "Verduras congeladas", "Varitas de pescado", "Helado", "Plato preparado"],
    fr: ["Surgelés et plats préparés", "Pizza surgelée", "Frites", "Légumes surgelés", "Poisson pané", "Glace", "Plat préparé"],
    it: ["Surgelati e piatti pronti", "Pizza surgelata", "Patatine fritte", "Verdure surgelate", "Bastoncini di pesce", "Gelato", "Piatto pronto"],
    nl: ["Diepvries en kant-en-klaar", "Diepvriespizza", "Friet", "Diepvriesgroenten", "Vissticks", "IJs", "Kant-en-klaarmaaltijd"],
    pl: ["Mrożonki i dania gotowe", "Pizza mrożona", "Frytki", "Warzywa mrożone", "Paluszki rybne", "Lody", "Danie gotowe"],
    zh: ["冷冻和方便食品", "冷冻披萨", "薯条", "冷冻蔬菜", "鱼条", "冰淇淋", "即食餐"]
  },
  {
    de: ["Getreideprodukte", "Nudeln", "Reis", "Haferflocken", "Müsli", "Cornflakes", "Couscous", "Linsen"],
    en: ["Grain Products", "Pasta", "Rice", "Oats", "Muesli", "Cornflakes", "Couscous", "Lentils"],
    es: ["Cereales y pasta", "Pasta", "Arroz", "Copos de avena", "Muesli", "Copos de maíz", "Cuscús", "Lentejas"],
    fr: ["Céréales et pâtes", "Pâtes", "Riz", "Flocons d’avoine", "Muesli", "Flocons de maïs", "Couscous", "Lentilles"],
    it: ["Cereali e pasta", "Pasta", "Riso", "Fiocchi d’avena", "Muesli", "Fiocchi di mais", "Cuscus", "Lenticchie"],
    nl: ["Granen en pasta", "Pasta", "Rijst", "Havermout", "Muesli", "Cornflakes", "Couscous", "Linzen"],
    pl: ["Produkty zbożowe", "Makaron", "Ryż", "Płatki owsiane", "Musli", "Płatki kukurydziane", "Kuskus", "Soczewica"],
    zh: ["谷物和面食", "意大利面", "大米", "燕麦片", "混合麦片", "玉米片", "古斯米", "扁豆"]
  },
  {
    de: ["Snacks & Süsswaren", "Nougatcreme", "Schokolade", "Kekse", "Chips", "Nüsse", "Gummibärchen", "Müsliriegel"],
    en: ["Snacks & Sweets", "Chocolate spread", "Chocolate", "Biscuits", "Crisps", "Nuts", "Gummy bears", "Cereal bars"],
    es: ["Aperitivos y dulces", "Crema de cacao", "Chocolate", "Galletas", "Patatas de bolsa", "Frutos secos", "Ositos de goma", "Barritas de cereales"],
    fr: ["Goûter et confiserie", "Pâte à tartiner", "Chocolat", "Biscuits", "Chips", "Noix", "Oursons gélifiés", "Barres de céréales"],
    it: ["Snack e dolci", "Crema spalmabile", "Cioccolato", "Biscotti", "Patatine in sacchetto", "Frutta secca", "Orsetti gommosi", "Barrette ai cereali"],
    nl: ["Snacks en snoep", "Chocoladepasta", "Chocolade", "Koekjes", "Chips", "Noten", "Gummibeertjes", "Mueslirepen"],
    pl: ["Przekąski i słodycze", "Krem czekoladowy", "Czekolada", "Ciastka", "Chipsy", "Orzechy", "Żelki", "Batony zbożowe"],
    zh: ["零食和糖果", "巧克力酱", "巧克力", "饼干", "薯片", "坚果", "小熊软糖", "谷物棒"]
  },
  {
    de: ["Getränke", "Mineralwasser", "Saft", "Kaffee", "Tee", "Kakao", "Limonade", "Bier", "Wein"],
    en: ["Beverages", "Sparkling water", "Juice", "Coffee", "Tea", "Cocoa", "Lemonade", "Beer", "Wine"],
    es: ["Bebidas", "Agua mineral", "Zumo", "Café", "Té", "Cacao", "Limonada", "Cerveza", "Vino"],
    fr: ["Boissons", "Eau minérale", "Jus", "Café", "Thé", "Cacao", "Limonade", "Bière", "Vin"],
    it: ["Bevande", "Acqua minerale", "Succo", "Caffè", "Tè", "Cacao", "Limonata", "Birra", "Vino"],
    nl: ["Dranken", "Mineraalwater", "Sap", "Koffie", "Thee", "Cacao", "Limonade", "Bier", "Wijn"],
    pl: ["Napoje", "Woda mineralna", "Sok", "Kawa", "Herbata", "Kakao", "Lemoniada", "Piwo", "Wino"],
    zh: ["饮料", "矿泉水", "果汁", "咖啡", "茶", "可可粉", "柠檬汽水", "啤酒", "葡萄酒"]
  },
  {
    de: ["Haushalt", "Spülmittel", "Spülmaschinentabs", "Waschmittel", "Küchenrolle", "Toilettenpapier", "Müllbeutel", "Alufolie", "Backpapier", "Allzweckreiniger", "Schwämme"],
    en: ["Household", "Washing-up liquid", "Dishwasher tabs", "Laundry detergent", "Kitchen roll", "Toilet paper", "Bin bags", "Aluminium foil", "Baking paper", "All-purpose cleaner", "Sponges"],
    es: ["Hogar", "Lavavajillas líquido", "Pastillas para lavavajillas", "Detergente", "Papel de cocina", "Papel higiénico", "Bolsas de basura", "Papel de aluminio", "Papel de horno", "Limpiador multiusos", "Esponjas"],
    fr: ["Maison", "Liquide vaisselle", "Tablettes lave-vaisselle", "Lessive", "Essuie-tout", "Papier toilette", "Sacs poubelle", "Papier aluminium", "Papier cuisson", "Nettoyant multi-usage", "Éponges"],
    it: ["Casa", "Detersivo per piatti", "Pastiglie per lavastoviglie", "Detersivo per bucato", "Carta da cucina", "Carta igienica", "Sacchi per rifiuti", "Carta stagnola", "Carta da forno", "Detergente multiuso", "Spugne"],
    nl: ["Huishouden", "Afwasmiddel", "Vaatwastabletten", "Wasmiddel", "Keukenrol", "Toiletpapier", "Vuilniszakken", "Aluminiumfolie", "Bakpapier", "Allesreiniger", "Sponzen"],
    pl: ["Dom", "Płyn do naczyń", "Tabletki do zmywarki", "Proszek do prania", "Ręczniki papierowe", "Papier toaletowy", "Worki na śmieci", "Folia aluminiowa", "Papier do pieczenia", "Płyn uniwersalny", "Gąbki"],
    zh: ["家居用品", "洗洁精", "洗碗机清洁块", "洗衣液", "厨房纸", "卫生纸", "垃圾袋", "铝箔纸", "烘焙纸", "多用途清洁剂", "海绵"]
  },
  {
    de: ["Pflege & Gesundheit", "Zahnpasta", "Zahnbürsten", "Duschgel", "Shampoo", "Seife", "Deo", "Taschentücher", "Pflaster"],
    en: ["Care & Health", "Toothpaste", "Toothbrushes", "Shower gel", "Shampoo", "Soap", "Deodorant", "Tissues", "Plasters"],
    es: ["Higiene y salud", "Pasta de dientes", "Cepillos de dientes", "Gel de ducha", "Champú", "Jabón", "Desodorante", "Pañuelos", "Tiritas"],
    fr: ["Hygiène et santé", "Dentifrice", "Brosses à dents", "Gel douche", "Shampoing", "Savon", "Déodorant", "Mouchoirs", "Pansements"],
    it: ["Igiene e salute", "Dentifricio", "Spazzolini", "Bagnoschiuma", "Shampoo", "Sapone", "Deodorante", "Fazzoletti", "Cerotti"],
    nl: ["Verzorging en gezondheid", "Tandpasta", "Tandenborstels", "Douchegel", "Shampoo", "Zeep", "Deodorant", "Zakdoekjes", "Pleisters"],
    pl: ["Higiena i zdrowie", "Pasta do zębów", "Szczoteczki do zębów", "Żel pod prysznic", "Szampon", "Mydło", "Dezodorant", "Chusteczki", "Plastry"],
    zh: ["个人护理和健康", "牙膏", "牙刷", "沐浴露", "洗发水", "肥皂", "除臭剂", "纸巾", "创可贴"]
  },
  {
    de: ["Tierbedarf", "Hundefutter", "Katzenfutter", "Katzenstreu", "Leckerlis"],
    en: ["Pet Supplies", "Dog food", "Cat food", "Cat litter", "Treats"],
    es: ["Mascotas", "Comida para perros", "Comida para gatos", "Arena para gatos", "Premios para mascotas"],
    fr: ["Animaux", "Nourriture pour chien", "Nourriture pour chat", "Litière", "Friandises pour animaux"],
    it: ["Animali", "Cibo per cani", "Cibo per gatti", "Lettiera per gatti", "Premietti per animali"],
    nl: ["Huisdieren", "Hondenvoer", "Kattenvoer", "Kattenbakvulling", "Dierensnacks"],
    pl: ["Zwierzęta", "Karma dla psa", "Karma dla kota", "Żwirek dla kota", "Przysmaki dla zwierząt"],
    zh: ["宠物用品", "狗粮", "猫粮", "猫砂", "宠物零食"]
  }
];

export function fallbackSections(language) {
  return departments.map(department => {
    const [name, ...items] = department[language];
    return {
      sectionId: department.de[0], name,
      items: items.map((name, i) => ({ itemId: department.de[i + 1], name }))
    };
  });
}
