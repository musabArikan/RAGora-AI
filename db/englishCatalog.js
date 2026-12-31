'use strict';

/**
 * RAGora AI — Gourmet English Catalog Mapping & Bilingual Helpers
 *
 * Provides deterministic, natural gourmet English translations for:
 *  - All 10+ origin countries (canonical TR <-> natural EN)
 *  - All 16 product subcategories
 *  - All 24 base showcase products (matched by barcode)
 *  - All 16 x 15 = 240 catalog variants, modifiers, and all 241 unique ingredients
 *  - Controlled fallback translation for newly added custom products
 */

const ORIGIN_EN_MAP = {
  'Türkiye': 'Turkey',
  'İtalya': 'Italy',
  'Yunanistan': 'Greece',
  'Almanya': 'Germany',
  'Belçika': 'Belgium',
  'İspanya': 'Spain',
  'Japonya': 'Japan',
  'Fransa': 'France',
  'Hollanda': 'Netherlands',
  'İngiltere': 'United Kingdom',
  'İsviçre': 'Switzerland',
  'ABD': 'United States',
};

const ORIGIN_ADJ_EN_MAP = {
  Turkey: 'Turkish',
  Italy: 'Italian',
  Greece: 'Greek',
  Germany: 'German',
  Belgium: 'Belgian',
  Spain: 'Spanish',
  Japan: 'Japanese',
  France: 'French',
  Netherlands: 'Dutch',
  'United Kingdom': 'British',
  Switzerland: 'Swiss',
  'United States': 'American',
};

const CATEGORY_EN_MAP = {
  'olive-oil': 'Olive Oil',
  'nut-butter': 'Nut Butters & Tahini',
  'hazelnut-cream': 'Cocoa Hazelnut Spreads',
  chocolate: 'Dark & Milk Chocolate',
  'wafer-biscuit': 'Wafers & Biscuits',
  'glutenfree-cracker': 'Gluten-Free Crackers & Snacks',
  'energy-bar': 'Energy Bars & Dried Fruit',
  'muesli-granola': 'Muesli & Granola',
  pasta: 'Artisan Pasta & Noodles',
  coffee: 'Specialty Coffee & Espresso',
  'tea-matcha': 'Artisan Tea & Matcha',
  'jam-honey': 'Raw Honey & Fruit Jams',
  'olives-tapenade': 'Olives, Cheese & Tapenade',
  'plant-milk': 'Plant-Based Milks & Drinks',
  'sauce-vinegar': 'Gourmet Sauces & Vinegars',
  'organic-flour-legumes': 'Organic Flours & Legumes',
};

const CATEGORY_TR_MAP = {
  'olive-oil': 'Zeytinyağı',
  'nut-butter': 'Fıstık & Kuruyemiş Ezmeleri',
  'hazelnut-cream': 'Kakaolu Fındık Kremaları',
  chocolate: 'Bitter & Sütlü Çikolata',
  'wafer-biscuit': 'Gofret & Bisküvi',
  'glutenfree-cracker': 'Glutensiz Kraker & Atıştırmalık',
  'energy-bar': 'Enerji Barı & Kuru Meyve',
  'muesli-granola': 'Müsli & Granola',
  pasta: 'Makarna & Erişte',
  coffee: 'Kahve & Espresso',
  'tea-matcha': 'Çay & Matcha',
  'jam-honey': 'Reçel & Bal',
  'olives-tapenade': 'Zeytin, Peynir & Meze',
  'plant-milk': 'Bitkisel Süt & İçecek',
  'sauce-vinegar': 'Sos & Sirke',
  'organic-flour-legumes': 'Organik Un & Bakliyat',
};

const MODIFIER_EN_MAP = {
  'Cam Şişe': 'Glass Bottle',
  'Özel Seri': 'Reserve Edition',
  'Teneke Ambalaj': 'Tin Can',
  'Coğrafi İşaretli': 'PGI Certified',
  'İlk Hasat': 'First Harvest',
  'Gurme Seçki': 'Gourmet Selection',
  'Şekersiz': 'Sugar-Free',
  'Sporcu Serisi': 'Athlete Series',
  'Taş Değirmen': 'Stone-Ground',
  'Vegan': 'Vegan',
  'Katkısız': 'Additive-Free',
  'Doğal': 'Natural',
  'Cam Kavanoz': 'Glass Jar',
  'Aile Boyu': 'Family Size',
  'Kahvaltılık': 'Breakfast',
  'Gurme': 'Gourmet',
  'Özel Tarif': 'Signature Recipe',
  'Kremamsı': 'Creamy',
  'El Yapımı': 'Handmade',
  'Saf Kakao Yağlı': 'Pure Cocoa Butter',
  'Kuvertür': 'Couverture',
  'Gurme Tablet': 'Gourmet Bar',
  'Artisan': 'Artisan',
  '4lü Paket': '4-Pack',
  'Çay Saati': 'Tea Time',
  'Aile Paketi': 'Family Pack',
  'Fırın Taze': 'Oven-Fresh',
  'Klasik': 'Classic',
  'Glutensiz': 'Gluten-Free',
  'Fırınlanmış': 'Oven-Baked',
  'Yüksek Lifli': 'High Fiber',
  'Çıtır': 'Crispy',
  'Sporcu Dostu': 'Athlete-Friendly',
  '3lü Paket': '3-Pack',
  'Ham Gıda': 'Raw Food',
  'Ara Öğün': 'On-the-Go Snack',
  'Organik': 'Organic',
  'Palm Yağsız': 'Palm Oil Free',
  'Bronz Kalıp': 'Bronze-Die',
  'Yavaş Kurutulmuş': 'Slow-Dried',
  'Taze Kavrum': 'Fresh Roast',
  '%100 Arabica': '100% Arabica',
  'Çekirdek': 'Whole Bean',
  'Öğütülmüş': 'Ground',
  'Özel Harman': 'Signature Blend',
  'Mikro Lot': 'Micro-Lot',
  'Dökme Yaprak': 'Loose Leaf',
  'Metal Kutu': 'Metal Tin',
  'Antioksidan': 'Antioxidant',
  'Gurme Harman': 'Gourmet Blend',
  'Ham': 'Raw',
  'Şeker İlavesiz': 'No Added Sugar',
  'Ev Yapımı': 'Homemade',
  'Yüksek Rakım': 'High-Altitude',
  'Doğal Fermente': 'Naturally Fermented',
  'Zeytinyağlı': 'In Olive Oil',
  'Gurme Meze': 'Gourmet Mezze',
  'Az Tuzlu': 'Low Sodium',
  'Laktozsuz': 'Lactose-Free',
  'Barista': 'Barista',
  '1 Litre': '1 Liter',
  'IGP': 'IGP Certified',
  'Ev Tipi': 'Homestyle',
  'Yerli Tohum': 'Heirloom Seed',
  'Yüksek Protein': 'High Protein',
  'Yeni Hasat': 'New Harvest',
};

const VARIANT_EN_MAP = {
  // olive-oil
  'Erken Hasat Soğuk Sıkım Natürel Sızma Zeytinyağı': 'Early Harvest Cold-Pressed Extra Virgin Olive Oil',
  'Taş Baskı Filtresiz Natürel Sızma Zeytinyağı': 'Stone-Pressed Unfiltered Extra Virgin Olive Oil',
  'Organik Ayvalık Tipi Natürel Sızma Zeytinyağı': 'Organic Ayvalik Extra Virgin Olive Oil',
  'Memecik Cinsi Yüksek Polifenollü Zeytinyağı': 'Memecik High-Polyphenol Extra Virgin Olive Oil',
  'Koroneiki Cinsi Düşük Asitli Sızma Zeytinyağı': 'Koroneiki Low-Acidity Extra Virgin Olive Oil',
  'Picual Cinsi Meyvemsi Natürel Sızma Zeytinyağı': 'Picual Fruity Extra Virgin Olive Oil',
  'Limon Aromalı Soğuk Sıkım Zeytinyağı': 'Lemon-Infused Cold-Pressed Olive Oil',
  'Biberiye ve Kekikli Gurme Zeytinyağı': 'Rosemary & Wild Thyme Gourmet Olive Oil',
  'Sarımsak ve Acı Biberli Çeşnili Zeytinyağı': 'Garlic & Chili Infused Olive Oil',
  'Trüf Mantarı Aromalı Sızma Zeytinyağı': 'Black Truffle Infused Extra Virgin Olive Oil',
  'Bebek ve Çocuklara Özel Düşük Asitli Zeytinyağı': 'Mild Low-Acidity Extra Virgin Olive Oil for Kids',
  'Olgun Hasat Yumuşak İçimli Sızma Zeytinyağı': 'Ripe Harvest Smooth Extra Virgin Olive Oil',
  'Tek Bahçe Hasadı Koyu Cam Şişe Zeytinyağı': 'Single-Estate Dark Glass Extra Virgin Olive Oil',
  'Kuzey Ege Taş Değirmen Sızma Zeytinyağı': 'North Aegean Stone-Milled Extra Virgin Olive Oil',
  'Girit Usulü Soğuk Sıkım Natürel Zeytinyağı': 'Cretan Cold-Pressed Extra Virgin Olive Oil',

  // nut-butter
  'Şekersiz Parçacıklı Yer Fıstığı Ezmesi': 'Sugar-Free Crunchy Peanut Butter',
  'Kremamsı %100 Saf Yer Fıstığı Ezmesi': '100% Pure Creamy Peanut Butter',
  'Kavrulmuş Kabuklu Badem Ezmesi': 'Roasted Whole-Skin Almond Butter',
  'Şekersiz %100 Giresun Fındık Ezmesi': '100% Sugar-Free Giresun Hazelnut Butter',
  'Ballı Antep Fıstığı Ezmesi': 'Honeyed Gaziantep Pistachio Butter',
  'Şekersiz Kaju Fıstığı Ezmesi': 'Sugar-Free Roasted Cashew Butter',
  'Kakaolu ve Hurmalı Yer Fıstığı Ezmesi': 'Cocoa & Date Peanut Butter',
  'Tarçınlı Kavrulmuş Badem Ezmesi': 'Ceylon Cinnamon Roasted Almond Butter',
  'Chia Tohumlu Yüksek Proteinli Fıstık Ezmesi': 'High-Protein Chia Seed Peanut Butter',
  'Çifte Kavrulmuş Susam Tahini': 'Double-Roasted Sesame Tahini',
  'Organik Kabuklu Tam Susam Tahini': 'Organic Whole-Seed Sesame Tahini',
  'Deniz Tuzlu Kıtır Yer Fıstığı Ezmesi': 'Sea Salt Crunchy Peanut Butter',
  'Hindistan Cevizli Badem Ezmesi': 'Toasted Coconut Almond Butter',
  'Ham Çiğ Kabak Çekirdeği Ezmesi': 'Raw Pumpkin Seed Butter',
  'Üzüm Pekmezli Doğal Fındık Ezmesi': 'Grape Molasses Natural Hazelnut Butter',

  // hazelnut-cream
  '%40 Fındıklı Palm Yağsız Kakaolu Krema': '40% Hazelnut Palm Oil Free Cocoa Spread',
  'Sütlü Fındık Kreması': 'Milky Hazelnut Cream Spread',
  'Bitter Kakaolu Yoğun Fındık Kreması': 'Rich Dark Cocoa Hazelnut Spread',
  'Hurma Özlü Şekersiz Kakaolu Fındık Kreması': 'Date-Sweetened Sugar-Free Cocoa Hazelnut Spread',
  'Vegan Yulaflı Kakaolu Fındık Kreması': 'Vegan Oat & Cocoa Hazelnut Spread',
  'Piemonte Usulü Gianduja Fındık Kreması': 'Piedmont-Style Gianduja Hazelnut Spread',
  'Klasik Sürülebilir Kakaolu Fındık Kreması': 'Classic Smooth Cocoa Hazelnut Spread',
  'Çift Renkli Sütlü ve Kakaolu Fındık Kreması': 'Duo Swirl Milk & Cocoa Hazelnut Spread',
  'Kavrulmuş Fındık Parçacıklı Kakaolu Krema': 'Crunchy Roasted Hazelnut Cocoa Spread',
  'Keçiboynuzlu Doğal Fındık Kreması': 'Natural Carob & Hazelnut Spread',
  'Organik Pancar Şekerli Kakaolu Fındık Kreması': 'Organic Beet-Sugar Cocoa Hazelnut Spread',
  'Portakal Kabuklu Bitter Fındık Kreması': 'Orange Zest Dark Hazelnut Spread',
  'Ekonomik Boy Kakaolu Fındık Kreması': 'Value Size Cocoa Hazelnut Spread',
  'Belçika Kakaolu İpeksi Fındık Kreması': 'Silky Belgian Cocoa Hazelnut Spread',
  'Ballı ve Fındıklı Kahvaltılık Krema': 'Honey & Hazelnut Breakfast Spread',

  // chocolate
  '%70 Kakao Tek Kökenli Bitter Çikolata': '70% Single-Origin Dark Chocolate Bar',
  '%85 Yoğun Kakao Bitter Tablet Çikolata': '85% Intense Dark Chocolate Bar',
  'Bütün Fındıklı Sütlü Çikolata': 'Whole Hazelnut Milk Chocolate Bar',
  'Antep Fıstıklı Sütlü Tablet Çikolata': 'Pistachio Milk Chocolate Bar',
  'Deniz Tuzlu ve Karamelli Bitter Çikolata': 'Sea Salt & Caramel Dark Chocolate Bar',
  'Portakal Kabuklu %72 Bitter Çikolata': '72% Candied Orange Peel Dark Chocolate',
  'Şekersiz Stevialı Sütlü Çikolata': 'Sugar-Free Stevia Milk Chocolate',
  'Vegan Yulaf Sütlü Çikolata': 'Vegan Oat Milk Chocolate Bar',
  'Bademli ve Turna Yemişli Bitter Çikolata': 'Roasted Almond & Cranberry Dark Chocolate',
  'Kahve Çekirdekli Çıtır Bitter Çikolata': 'Crunchy Espresso Bean Dark Chocolate',
  'Fıstık Ezmeli Dolgulu Sütlü Çikolata': 'Peanut Butter Filled Milk Chocolate',
  'Ahududu Parçacıklı Beyaz Çikolata': 'Freeze-Dried Raspberry White Chocolate',
  'Naneli Ferahlatıcı Bitter Çikolata': 'Refreshing Peppermint Dark Chocolate',
  'Karamelize Bisküvili Sütlü Çikolata': 'Caramelized Biscuit Milk Chocolate',
  'Hurma ile Tatlandırılmış Ham Kakao Çikolata': 'Date-Sweetened Raw Cacao Chocolate',

  // wafer-biscuit
  'Fındık Kremalı Çıtır Gofret': 'Hazelnut Cream Crispy Wafer',
  'Bitter Çikolata Kaplı Kakaolu Gofret': 'Dark Chocolate Coated Cocoa Wafer',
  'Sütlü Çikolatalı Tereyağlı Bisküvi': 'Milk Chocolate Butter Biscuit',
  'Yulaflı ve Tarçınlı Tam Buğday Bisküvisi': 'Whole-Wheat Oat & Cinnamon Biscuit',
  'Antep Fıstıklı Kremalı Gofret': 'Pistachio Cream Crispy Wafer',
  'Vanilya Kremalı Sandviç Bisküvi': 'Vanilla Cream Sandwich Biscuit',
  'Tereyağlı Fransız Galette Kurabiyesi': 'French All-Butter Galette Cookie',
  'Karamelize Tarçınlı Speculoos Bisküvi': 'Caramelized Cinnamon Speculoos Biscuit',
  'Bademli İtalyan Cantuccini Kurabiyesi': 'Italian Almond Cantuccini Biscotti',
  'Zencefilli Çıtır İngiliz Bisküvisi': 'Crispy British Ginger Snap Biscuit',
  'Hindistan Cevizli Kremalı Gofret': 'Coconut Cream Crispy Wafer',
  'Keçiboynuzlu Şekersiz Yulaf Bisküvisi': 'Sugar-Free Carob & Oat Biscuit',
  'Kakaolu Parçacıklı Tam Tahıllı Kurabiye': 'Wholegrain Cocoa Chip Cookie',
  'Limon Kremalı İnce Gofret': 'Lemon Cream Thin Wafer',
  'Fıstık Ezmeli Dolgulu Yulaflı Bisküvi': 'Peanut Butter Filled Oat Biscuit',

  // glutenfree-cracker
  'Zeytinyağlı Karabuğday Krakeri': 'Olive Oil Buckwheat Cracker',
  'Keten Tohumlu ve Susamlı Glutensiz Kraker': 'Flaxseed & Sesame Gluten-Free Cracker',
  'Biberiyeli Nohut Unlu Fırın Kraker': 'Rosemary Baked Chickpea Flour Cracker',
  'Kinoalı ve Chia Tohumlu Çıtır Kraker': 'Quinoa & Chia Seed Crispy Cracker',
  'Zerdeçallı ve Karabiberli Glutensiz Kraker': 'Turmeric & Black Pepper Gluten-Free Cracker',
  'Deniz Tuzlu Esmer Pirinç Patlağı': 'Sea Salt Brown Rice Cakes',
  'Kırmızı Mercimekli Yüksek Proteinli Cips': 'High-Protein Red Lentil Crisps',
  'Domates ve Kekikli Glutensiz Grissini': 'Tomato & Oregano Gluten-Free Grissini',
  'Kabak Çekirdekli Tam Mısır Krakeri': 'Pumpkin Seed Whole-Corn Cracker',
  'Siyah Zeytinli Glutensiz Fırın Kraker': 'Black Olive Baked Gluten-Free Cracker',
  'Sarımsak ve Maydanozlu Karabuğday Cipsi': 'Garlic & Parsley Buckwheat Chips',
  'Çörek Otlu Glutensiz Tahıllı Kraker': 'Nigella Seed Gluten-Free Grain Cracker',
  'Pancarlı ve Susamlı Glutensiz Atıştırmalık': 'Beetroot & Sesame Gluten-Free Bites',
  'Badem Unlu Düşük Karbonhidratlı Kraker': 'Low-Carb Almond Flour Cracker',
  'Füme Biberli Fırınlanmış Nohut Krakeri': 'Smoked Paprika Baked Chickpea Cracker',

  // energy-bar
  'Hurmalı ve Ham Kakaolu Enerji Barı': 'Date & Raw Cacao Energy Bar',
  'Yer Fıstıklı Yüksek Proteinli Sporcu Barı': 'High-Protein Peanut Athlete Bar',
  'Kuru İncirli ve Cevizli Meyve Barı': 'Dried Fig & Walnut Fruit Bar',
  'Kuru Kayısılı ve Bademli Doğal Bar': 'Dried Apricot & Almond Natural Bar',
  'Yaban Mersinli ve Yulaflı Enerji Barı': 'Blueberry & Oat Energy Bar',
  'Antep Fıstıklı ve Hurmalı Ham Bar': 'Pistachio & Date Raw Fruit Bar',
  'Hindistan Cevizli ve Bitter Çikolatalı Bar': 'Coconut & Dark Chocolate Bar',
  'Vişneli ve Kakao Parçacıklı Meyve Barı': 'Sour Cherry & Cacao Nib Fruit Bar',
  'Espresso Kahveli Bademli Enerji Barı': 'Espresso & Roasted Almond Energy Bar',
  'Kabak Çekirdekli ve Turna Yemişli Bar': 'Pumpkin Seed & Cranberry Snack Bar',
  'Güneşte Kurutulmuş Gün Kurusu Malatya Kayısısı': 'Sun-Dried Malatya Apricots',
  'Organik Aydın Kuru İncir Paketi': 'Organic Aydin Dried Figs Pack',
  'Medjool Doğal Hurma ve Ceviz Atıştırmalık': 'Natural Medjool Dates & Walnut Bites',
  'Tuzlu Karamelli Bezelye Protein Barı': 'Salted Caramel Pea Protein Bar',
  'Elmalı ve Tarçınlı Yulaf Barı': 'Apple & Cinnamon Oat Bar',

  // muesli-granola
  'Kakaolu ve Fındıklı Fırınlanmış Granola': 'Baked Cocoa & Hazelnut Granola',
  'Kırmızı Meyveli Çıtır Yulaf Granolası': 'Red Berry Crunchy Oat Granola',
  'Ballı ve Kavrulmuş Bademli Granola': 'Honey & Roasted Almond Granola',
  'Şekersiz Hurmalı ve Tarçınlı Granola': 'Sugar-Free Date & Cinnamon Granola',
  'Glutensiz Karabuğdaylı ve Chia Tohumlu Granola': 'Gluten-Free Buckwheat & Chia Granola',
  'Yüksek Proteinli Yer Fıstıklı Granola': 'High-Protein Peanut Butter Granola',
  'Tropikal Meyveli ve Hindistan Cevizli Müsli': 'Tropical Fruit & Coconut Muesli',
  'İsviçre Usulü Kuru Meyveli Klasik Müsli': 'Swiss-Style Classic Dried Fruit Muesli',
  'Elmalı ve Cevizli Organik Yulaf Müslisi': 'Organic Apple & Walnut Oat Muesli',
  'Bitter Çikolata Parçacıklı Granola': 'Dark Chocolate Chunk Granola',
  'Antep Fıstıklı ve İncirli Gurme Granola': 'Gourmet Pistachio & Fig Granola',
  'Keten Tohumlu ve Kabak Çekirdekli Müsli': 'Flaxseed & Pumpkin Seed Muesli',
  'Sade Kavrulmuş Tam Yulaf Ezmesi': 'Toasted Whole Rolled Oats',
  'Kahveli ve Bademli Çıtır Granola': 'Espresso & Almond Crunchy Granola',
  'Dut Kurulu ve Keçiboynuzlu Doğal Müsli': 'Dried Mulberry & Carob Natural Muesli',

  // pasta
  'Bronz Kalıp Tam Buğday Spagetti Makarna': 'Bronze-Die Whole-Wheat Spaghetti',
  'Organik Durum Buğdayı Fusilli Burgu Makarna': 'Organic Durum Wheat Fusilli Pasta',
  'Glutensiz Kırmızı Mercimek Penne Makarna': 'Gluten-Free Red Lentil Penne Pasta',
  'Glutensiz Nohut Unlu Yüksek Proteinli Makarna': 'Gluten-Free High-Protein Chickpea Pasta',
  'Siyez Buğdaylı Geleneksel Ev Eriştesi': 'Traditional Einkorn Wheat Homestyle Noodles',
  'Ispanaklı ve Yumurtalı Tagliatelle Makarna': 'Spinach & Free-Range Egg Tagliatelle',
  'Mürekkep Balıklı Siyah Linguine Makarna': 'Squid Ink Black Linguine Pasta',
  'Karabuğdaylı Glutensiz Rigatoni Makarna': 'Gluten-Free Buckwheat Rigatoni Pasta',
  'Organik Yulaf ve Kepekli Farfalle Makarna': 'Organic Oat & Bran Farfalle Pasta',
  'Domatesli ve Fesleğenli Köy Eriştesi': 'Tomato & Basil Village Noodles',
  'Yavaş Kurutulmuş İtalyan Paccheri Makarna': 'Slow-Dried Italian Paccheri Pasta',
  'Tam Çavdar Unlu Organik Fettuccine': 'Organic Whole-Rye Fettuccine',
  'Mısır ve Pirinç Unlu Glutensiz Spagetti': 'Gluten-Free Corn & Rice Spaghetti',
  'Bebeklere Özel Sebzeli İrmik Makarnası': 'Vegetable Semolina Pasta for Toddlers',
  'Trüf Mantarlı Gurme Tagliolini Makarna': 'Gourmet Summer Truffle Tagliolini Pasta',

  // coffee
  'Etiyopya Yirgacheffe Tek Kökenli Filtre Kahve': 'Ethiopia Yirgacheffe Single-Origin Filter Coffee',
  'Kolombiya Supremo Orta Kavrulmuş Çekirdek Kahve': 'Colombia Supremo Medium-Roast Whole Bean Coffee',
  'İtalyan Koyu Kavrum Kremalı Espresso Çekirdeği': 'Italian Dark Roast Crema Espresso Beans',
  'Geleneksel Taş Değirmen Türk Kahvesi': 'Traditional Stone-Ground Turkish Coffee',
  'Damla Sakızlı Orta Kavrulmuş Türk Kahvesi': 'Chios Mastic Medium-Roast Turkish Coffee',
  'Brezilya Santos Fındıksı Notalı Filtre Kahve': 'Brazil Santos Nutty-Note Filter Coffee',
  'Kafeinsiz İsviçre Su Yöntemi Decaf Kahve': 'Swiss Water Process Decaf Coffee',
  'Guatemala Antigua Çikolata Notalı Çekirdek Kahve': 'Guatemala Antigua Chocolate-Note Whole Bean Coffee',
  'Kenya AA Meyvemsi Asiditeli Pour-Over Kahve': 'Kenya AA Bright Fruity Pour-Over Coffee',
  'Cold Brew İçin İri Öğütülmüş Yazlık Kahve': 'Coarse-Ground Summer Cold Brew Coffee',
  'Kakuleli Geleneksel Dibek Kahvesi': 'Traditional Cardamom Dibek Coffee',
  'Menengiçli Kafeinsiz Anadolu Kahvesi': 'Caffeine-Free Anatolian Terebinth Coffee',
  'Organik Peru Arabica Espresso Harman': 'Organic Peru Arabica Espresso Blend',
  'Kosta Rika Tarrazu Dengeli Filtre Kahve': 'Costa Rica Tarrazu Balanced Filter Coffee',
  'Napoli Usulü Yoğun Gövdeli Espresso Harman': 'Neapolitan Full-Bodied Espresso Blend',

  // tea-matcha
  'Uji Organik Seremoniyal Matcha Yeşil Çay': 'Uji Organic Ceremonial Matcha Green Tea',
  'Shizuoka İlk Hasat Sencha Yaprak Yeşil Çay': 'Shizuoka First-Harvest Sencha Green Tea',
  'Kavrulmuş Hojicha Düşük Kafeinli Japon Çayı': 'Roasted Hojicha Low-Caffeine Japanese Tea',
  'Genmaicha Patlamış Pirinçli Yeşil Çay': 'Genmaicha Toasted Brown Rice Green Tea',
  'Bergamotlu Klasik İngiliz Earl Grey Siyah Çay': 'Classic British Bergamot Earl Grey Black Tea',
  'Rize Mayıs Sürgünü Organik Siyah Yaprak Çay': 'Rize First-Flush Organic Loose-Leaf Black Tea',
  'Yasemin Çiçekli Aromatik Yeşil Çay': 'Jasmine Blossom Aromatic Green Tea',
  'Organik Papatya ve Melisa Rahatlatıcı Bitki Çayı': 'Organic Chamomile & Lemon Balm Calming Herbal Tea',
  'Zencefil, Zerdeçal ve Limonlu Detoks Çayı': 'Ginger, Turmeric & Lemon Detox Herbal Tea',
  'Beyaz Çay ve Şeftali Çiçekli Özel Harman': 'White Tea & Peach Blossom Signature Blend',
  'Kuşburnu ve Hibiskuslu C Vitamini Çayı': 'Rosehip & Hibiscus Vitamin-Rich Herbal Tea',
  'Nane ve Rezene Sindirim Dostu Bitki Çayı': 'Peppermint & Fennel Digestive Herbal Tea',
  'Rooibos ve Vanilyalı Kafeinsiz Kızıl Çay': 'Caffeine-Free Vanilla Rooibos Red Tea',
  'Oolong Yarım Fermente Gurme Yaprak Çay': 'Semi-Fermented Gourmet Loose-Leaf Oolong Tea',
  'Tarçınlı ve Karanfilli Masala Chai Harman': 'Spiced Cinnamon & Clove Masala Chai Blend',

  // jam-honey
  'Yayla Ham Süzme Çiçek Balı': 'Highland Raw Wildflower Honey',
  'Karadeniz Kestane Ham Balı': 'Black Sea Raw Chestnut Honey',
  'Muğla Doğal Çam Balı': 'Mugla Natural Pine Honey',
  'Girit Yabani Kekik Dağ Balı': 'Cretan Wild Thyme Mountain Honey',
  'Şekersiz Elma Suyuyla Tatlandırılmış Çilek Reçeli': 'Sugar-Free Apple-Sweetened Strawberry Jam',
  'Bütün Vişne Taneli Geleneksel Reçel': 'Traditional Whole Sour Cherry Preserves',
  'Bergamotlu Turunç Kabuğu Reçeli': 'Bergamot & Bitter Orange Peel Preserves',
  'Organik Karadut Özü ve Reçeli': 'Organic Black Mulberry Extract & Jam',
  'Fransız Usulü Kayısı ve Lavanta Reçeli': 'French-Style Apricot & Lavender Jam',
  'İngiliz Acı Portakal Marmelatı': 'British Seville Bitter Orange Marmalade',
  'Aydın Cevizli Kuru İncir Reçeli': 'Aydin Dried Fig & Walnut Preserves',
  'Şekersiz Ahududu ve Chia Tohumlu Reçel': 'Sugar-Free Raspberry & Chia Seed Jam',
  'Gül Yapraklı Isparta Gül Reçeli': 'Isparta Rose Petal Preserves',
  'Yaban Mersinli Şekersiz Meyve Ezmesi': 'Sugar-Free Wild Blueberry Fruit Spread',
  'Propolis ve Arı Sütlü Ham Bal Karışımı': 'Raw Honey with Propolis & Royal Jelly',

  // olives-tapenade
  'Gemlik Doğal Salamura Siyah Zeytin': 'Gemlik Naturally Cured Black Olives',
  'Kalamata Çizik İri Siyah Zeytin': 'Jumbo Split Kalamata Black Olives',
  'Badem Dolgulu Yeşil Zeytin': 'Almond-Stuffed Green Olives',
  'Kekikli ve Limonlu Kırma Yeşil Zeytin': 'Cracked Green Olives with Thyme & Lemon',
  'Kurutulmuş Domatesli Zeytinyağlı Meze': 'Sun-Dried Tomato Mezze in Olive Oil',
  'Köz Patlıcan ve Tahinli Akdeniz Ezmesi': 'Roasted Eggplant & Tahini Mediterranean Spread',
  'Siyah Zeytin ve Biberiyeli Tapenade': 'Black Olive & Rosemary Tapenade',
  'Yeşil Zeytin ve Kaparili Provence Ezmesi': 'Green Olive & Caper Provencal Tapenade',
  'Acı Biberli ve Sarımsaklı Izgara Yeşil Zeytin': 'Grilled Green Olives with Chili & Garlic',
  'Enginar Kalpli Zeytinyağlı Gurme Ezme': 'Gourmet Artichoke Heart Spread in Olive Oil',
  'Tuzsuz Diyet Doğal Sele Siyah Zeytin': 'Unsalted Dry-Cured Black Olives',
  'Kırmızı Kapya Biberli Muhammara Meze': 'Roasted Red Pepper & Walnut Muhammara Mezze',
  'Koyun Sütlü Keçi Peynirli Marine Zeytin': 'Marinated Olives with Sheep & Goat Cheese',
  'Füme Biberli İspanyol Manzanilla Zeytin': 'Spanish Manzanilla Olives with Smoked Paprika',
  'Edremit Çizik Erken Hasat Yeşil Zeytin': 'Edremit Early-Harvest Split Green Olives',

  // plant-milk
  'Şekersiz Organik Yulaf Sütü': 'Unsweetened Organic Oat Milk',
  'Kavrulmuş Bademli Şekersiz Bitkisel İçecek': 'Unsweetened Roasted Almond Milk',
  'Barista Köpüren Yulaf İçeceği': 'Barista Edition Frothing Oat Drink',
  'Organik Hindistan Cevizi ve Pirinç Sütü': 'Organic Coconut & Rice Milk',
  'Kalsiyumlu Şekersiz Soya İçeceği': 'Calcium-Enriched Unsweetened Soy Milk',
  'Kavrulmuş Fındıklı Bitkisel Süt': 'Roasted Hazelnut Plant-Based Milk',
  'Kakaolu Çocuklara Özel Yulaf İçeceği': 'Cocoa Oat Drink for Kids',
  'Vanilyalı Şekersiz Badem Sütü': 'Unsweetened Vanilla Almond Milk',
  'Yüksek Proteinli Bezelye Bazlı Barista Süt': 'High-Protein Pea Barista Milk',
  'Glutensiz Esmer Pirinç İçeceği': 'Gluten-Free Organic Brown Rice Milk',
  'Kaju ve Yulaf Karışımlı Kremsi İçecek': 'Creamy Cashew & Oat Blend Drink',
  'Matcha Latte İçin Özel Barista Badem Sütü': 'Barista Almond Milk for Matcha Latte',
  'Antep Fıstıklı Gurme Bitkisel İçecek': 'Gourmet Pistachio Plant-Based Milk',
  'Organik Kenevir Tohumlu Bitkisel Süt': 'Organic Hemp Seed Plant Milk',
  'Kafeinsiz Altın Süt Zerdeçallı Yulaf İçeceği': 'Caffeine-Free Golden Turmeric Oat Milk',

  // sauce-vinegar
  'Modena IGP Dinlendirilmiş Balzamik Sirke': 'Aged Balsamic Vinegar of Modena IGP',
  'Doğal Fermantasyon Organik Elma Sirkesi': 'Naturally Fermented Organic Apple Cider Vinegar',
  'Hicaz Narı %100 Saf Nar Ekşisi': '100% Pure Hicaz Pomegranate Molasses',
  'Fesleğenli ve Çam Fıstıklı Pesto Genovese': 'Basil & Pine Nut Pesto Genovese',
  'Kurutulmuş Domatesli Kırmızı Pesto Rosso': 'Sun-Dried Tomato Pesto Rosso',
  'Fesleğenli İtalyan Arrabbiata Makarna Sosu': 'Italian Basil Arrabbiata Pasta Sauce',
  'Glutensiz Doğal Fermente Tamari Soya Sosu': 'Gluten-Free Naturally Brewed Tamari Soy Sauce',
  'Organik Üzüm Sirkesi (Meşe Fıçı)': 'Oak-Aged Organic Grape Vinegar',
  'Trüf Mantarlı Kremalı Makarna Sosu': 'Creamy Truffle Mushroom Pasta Sauce',
  'Acı Biberli ve Sarımsaklı Sriracha Sos': 'Chili & Garlic Sriracha Hot Sauce',
  'Alıç Meyveli Doğal Fermente Sirke': 'Naturally Fermented Hawthorn Berry Vinegar',
  'Enginar ve Limonlu Beyaz Makarna Sosu': 'Artichoke & Lemon White Pasta Sauce',
  'Dijon Usulü Taneli Hardal Sosu': 'Wholegrain Dijon-Style Mustard',
  'Zeytinyağlı Fesleğenli Domates Passata': 'Tomato & Basil Passata with Olive Oil',
  'Yuzu Meyveli Japon Ponzu Sosu': 'Japanese Yuzu Citrus Ponzu Sauce',

  // organic-flour-legumes
  'Kastamonu Taş Değirmen Organik Siyez Unu': 'Kastamonu Stone-Ground Organic Einkorn Flour',
  'Glutensiz Organik Karabuğday Unu': 'Gluten-Free Organic Buckwheat Flour',
  'Kavrulmuş Yüksek Proteinli Nohut Unu': 'Roasted High-Protein Chickpea Flour',
  'İnce Öğütülmüş Doğal Badem Unu': 'Finely Milled Natural Almond Flour',
  'Organik Kırmızı Mercimek': 'Organic Red Split Lentils',
  'Yerli Koçbaşı Organik Nohut': 'Heirloom Organic Chickpeas',
  'Siyah Beluga Mercimeği': 'Organic Black Beluga Lentils',
  'Beyaz ve Kırmızı Üç Renkli Organik Kinoa': 'Organic Tri-Color Quinoa',
  'Organik Kavuzlu Tam Çavdar Unu': 'Organic Wholegrain Rye Flour',
  'Glutensiz Organik Yulaf Unu': 'Gluten-Free Organic Oat Flour',
  'Hindistan Cevizi Unu (Düşük Karbonhidrat)': 'Low-Carb Organic Coconut Flour',
  'Siyah Chia Tohumu Paketi': 'Organic Black Chia Seeds',
  'Altın Keten Tohumu (Öğütülmemiş)': 'Whole Golden Flaxseeds',
  'Organik Yeşil Maş Fasulyesi': 'Organic Green Mung Beans',
  'Karakılçık Tam Buğday Taş Değirmen Unu': 'Stone-Ground Heirloom Karakilcik Whole-Wheat Flour',
};

const INGREDIENT_EN_MAP = {
  '%100 Arabica ince çekilmiş kahve çekirdeği': '100% finely ground Arabica coffee beans',
  '%100 Hicaz narı suyu (şeker ilavesiz)': '100% Hicaz pomegranate juice (no added sugar)',
  '%100 Koroneiki cinsi natürel sızma zeytinyağı': '100% Koroneiki extra virgin olive oil',
  '%100 altın keten tohumu': '100% golden flaxseeds',
  '%100 doğal bütün çay yaprakları': '100% natural whole tea leaves',
  '%100 doğal fermente alıç sirkesi': '100% naturally fermented hawthorn vinegar',
  '%100 glutensiz organik karabuğday unu': '100% gluten-free organic buckwheat flour',
  '%100 glutensiz yulaf unu': '100% gluten-free oat flour',
  '%100 gölgede yetişmiş organik Japon yeşil çay tozu': '100% shade-grown organic Japanese green tea powder',
  '%100 gölgede yetiştirilmiş organik yeşil çay yaprağı tozu': '100% shade-grown organic green tea leaf powder',
  '%100 ham doğal bal': '100% raw natural honey',
  '%100 ham yabani kekik çiçek balı': '100% raw wild thyme blossom honey',
  '%100 kabuksuz çiğ badem unu': '100% blanched raw almond flour',
  '%100 kavrulmuş Arabica kahve çekirdeği': '100% roasted Arabica coffee beans',
  '%100 kavrulmuş nohut unu': '100% roasted chickpea flour',
  '%100 kavrulmuş yabani menengiç meyvesi': '100% roasted wild terebinth berries',
  '%100 kırmızı mercimek unu': '100% red lentil flour',
  '%100 natürel sızma zeytinyağı': '100% extra virgin olive oil',
  '%100 nohut unu': '100% chickpea flour',
  '%100 organik elma sirkesi (pastörize edilmemiş)': '100% organic raw unfiltered apple cider vinegar',
  '%100 organik hindistan cevizi unu': '100% organic coconut flour',
  '%100 organik karakılçık tam buğday unu': '100% organic heirloom whole-wheat flour',
  '%100 organik kırmızı mercimek': '100% organic red lentils',
  '%100 organik siyah chia tohumu': '100% organic black chia seeds',
  '%100 organik tam siyez buğdayı unu': '100% organic whole einkorn wheat flour',
  '%100 organik tam çavdar unu': '100% organic whole rye flour',
  '%100 organik yerli nohut': '100% organic heirloom chickpeas',
  '%100 organik yeşil maş fasulyesi': '100% organic green mung beans',
  '%100 organik üzüm sirkesi': '100% organic grape vinegar',
  '%100 siyah Beluga mercimeği': '100% black Beluga lentils',
  'Antep fıstığı': 'Gaziantep pistachios',
  'Cenova fesleğeni': 'Genovese basil',
  'GDOsuz organik soya fasulyesi': 'non-GMO organic soybeans',
  'Güney Afrika rooibos yaprağı': 'South African rooibos leaves',
  'Isparta gül yaprakları': 'Isparta rose petals',
  'Kalamata siyah zeytin': 'Kalamata black olives',
  'Parmigiano Reggiano peyniri': 'Parmigiano Reggiano cheese',
  'Parmigiano peyniri': 'Parmigiano cheese',
  'Sakız Adası doğal damla sakızı yağı': 'natural Chios mastic oil',
  'Sevilla portakalı': 'Seville bitter oranges',
  'Seylan tarçını': 'Ceylon cinnamon',
  'ahududu': 'raspberries',
  'ahududu (%72)': 'raspberries (72%)',
  'arı sütü': 'royal jelly',
  'ay çekirdeği': 'sunflower seeds',
  'ayçiçek lesitini': 'sunflower lecithin',
  'badem': 'almonds',
  'badem unu': 'almond flour',
  'bergamot': 'bergamot',
  'beyaz kinoa': 'white quinoa',
  'beyaz şarap sirkesi': 'white wine vinegar',
  'bezelye proteini': 'pea protein',
  'biberiye': 'rosemary',
  'boz Antep fıstığı': 'early-harvest Gaziantep pistachios',
  'buğday unu': 'wheat flour',
  'bütün badem': 'whole almonds',
  'bütün kavrulmuş badem': 'whole roasted almonds',
  'bütün kavrulmuş fındık': 'whole roasted hazelnuts',
  'ceviz içi': 'walnut kernels',
  'chia tohumu': 'chia seeds',
  'dağ kekiği': 'wild mountain thyme',
  'deniz tuzu': 'sea salt',
  'dondurularak kurutulmuş ahududu': 'freeze-dried raspberries',
  'doğal Sakız Adası damla sakızı': 'natural Chios mastic resin',
  'doğal bergamot yağı': 'natural bergamot oil',
  'doğal burbon vanilya': 'natural Bourbon vanilla',
  'doğal fermente siyah zeytin': 'naturally fermented black olives',
  'doğal limon kabuğu özütü': 'natural lemon zest extract',
  'doğal limon yağı': 'natural lemon oil',
  'doğal nane yağı': 'natural peppermint oil',
  'doğal portakal yağı': 'natural orange oil',
  'doğal sarımsak aroması': 'natural garlic extract',
  'doğal vanilya çubuğu': 'natural vanilla bean',
  'doğal vanilya özütü': 'natural vanilla extract',
  'doğal üzüm sirkesi': 'natural grape vinegar',
  'elma suyu konsantresi': 'apple juice concentrate',
  'enginar kalbi': 'artichoke hearts',
  'eritritol': 'erythritol',
  'esmer pirinç': 'brown rice',
  'esmer pirinç unu': 'brown rice flour',
  'fermente soya fasulyesi': 'fermented soybeans',
  'fesleğen': 'basil',
  'fındık': 'hazelnuts',
  'fındık püresi': 'hazelnut paste',
  'gezen tavuk yumurtası': 'free-range eggs',
  'glikoz': 'glucose',
  'glikoz şurubu': 'glucose syrup',
  'glutensiz yulaf ezmesi': 'gluten-free rolled oats',
  'güneşte kurutulmuş domates': 'sun-dried tomatoes',
  'ham kakao tozu': 'raw cacao powder',
  'ham kamış şekeri': 'raw cane sugar',
  'ham propolis': 'raw propolis',
  'hardal tohumu': 'mustard seeds',
  'hibiskus çiçeği': 'hibiscus flowers',
  'hindistan cevizi': 'coconut',
  'hindistan cevizi cipsi': 'coconut chips',
  'hindistan cevizi rendesi': 'shredded coconut',
  'hindistan cevizi sütü': 'coconut milk',
  'hindistan cevizi yağı': 'coconut oil',
  'hurma': 'dates',
  'hurma pekmezi': 'date syrup',
  'hurma tozu': 'date sugar',
  'hurma özü': 'date extract',
  'incir': 'figs',
  'kabak çekirdeği': 'pumpkin seeds',
  'kabartıcı': 'raising agent',
  'kaju': 'cashews',
  'kaju fıstığı': 'cashew nuts',
  'kakao': 'cocoa',
  'kakao kitlesi': 'cocoa mass',
  'kakao tozu': 'cocoa powder',
  'kakao yağı': 'cocoa butter',
  'kakule': 'cardamom',
  'kapari': 'capers',
  'karabiber': 'black pepper',
  'karabuğday patlağı': 'puffed buckwheat',
  'karabuğday unu': 'buckwheat flour',
  'karadut (%75)': 'black mulberries (75%)',
  'karamel parçacıkları': 'caramel pieces',
  'karanfil': 'cloves',
  'kavrulmuş Arabica kahve parçacıkları': 'roasted Arabica coffee nibs',
  'kavrulmuş Giresun fındığı': 'roasted Giresun hazelnuts',
  'kavrulmuş Osmaniye yer fıstığı': 'roasted Osmaniye peanuts',
  'kavrulmuş badem': 'roasted almonds',
  'kavrulmuş esmer pirinç': 'toasted brown rice',
  'kavrulmuş fındık': 'roasted hazelnuts',
  'kavrulmuş kaju fıstığı': 'roasted cashews',
  'kavrulmuş yer fıstığı': 'roasted peanuts',
  'kaynak suyu': 'spring water',
  'kayısı (%70)': 'apricots (70%)',
  'kekik': 'oregano',
  'keten tohumu': 'flaxseeds',
  'keçi sütü': 'goat milk',
  'keçiboynuzu unu': 'carob flour',
  'kinoa': 'quinoa',
  'kuru kayısı': 'dried apricots',
  'kuru üzüm': 'raisins',
  'kurutulmuş biberiye': 'dried rosemary',
  'kurutulmuş domates': 'dried tomatoes',
  'kurutulmuş elma': 'dried apples',
  'kurutulmuş mango': 'dried mango',
  'kurutulmuş nane yaprağı': 'dried peppermint leaves',
  'kurutulmuş portakal kabuğu': 'dried orange peel',
  'kurutulmuş turna yemişi': 'dried cranberries',
  'kurutulmuş vişne': 'dried sour cherries',
  'kurutulmuş zencefil': 'dried ginger',
  'kurutulmuş çilek': 'dried strawberries',
  'kurutulmuş ıspanak tozu': 'dried spinach powder',
  'kuşburnu': 'rosehip',
  'köz kırmızı biber': 'roasted red bell peppers',
  'közlenmiş patlıcan': 'roasted eggplant',
  'kırmızı kinoa': 'red quinoa',
  'kırmızı mercimek unu': 'red lentil flour',
  'kırmızı pul biber': 'crushed red pepper flakes',
  'lavanta çiçeği': 'lavender blossoms',
  'limon dilimi': 'lemon slice',
  'limon kabuğu': 'lemon peel',
  'limon otu': 'lemongrass',
  'limon suyu': 'lemon juice',
  'melisa yaprağı': 'lemon balm leaves',
  'meşe odununda tütsülenmiş kırmızı biber': 'oak-smoked sweet red paprika',
  'mısır unu': 'corn flour',
  'nar ekşisi': 'pomegranate molasses',
  'natürel sızma zeytinyağı': 'extra virgin olive oil',
  'nem verici gliserol': 'humectant (glycerol)',
  'nohut unu': 'chickpea flour',
  'olgun domates': 'vine-ripened tomatoes',
  'organik Aydın kuru inciri': 'organic Aydin dried figs',
  'organik durum buğdayı irmiği': 'organic durum wheat semolina',
  'organik esmer pirinç': 'organic brown rice',
  'organik kenevir tohumu': 'organic hemp seeds',
  'organik kuru incir': 'organic dried figs',
  'organik papatya çiçeği': 'organic chamomile blossoms',
  'organik siyez buğday unu': 'organic einkorn wheat flour',
  'organik tam durum buğdayı irmiği': 'organic whole durum wheat semolina',
  'organik yulaf': 'organic oats',
  'palm yağı': 'palm oil',
  'pancar şekeri': 'beet sugar',
  'pastörize koyun sütü': 'pasteurized sheep milk',
  'peynir altı suyu tozu': 'whey powder',
  'peynir mayası': 'rennet',
  'pirinç': 'rice',
  'pirinç sirkesi': 'rice vinegar',
  'pirinç unu': 'rice flour',
  'pişmiş üzüm şırası': 'cooked grape must',
  'polen': 'bee pollen',
  'rezene tohumu': 'fennel seeds',
  'sarımsak': 'garlic',
  'siyah kinoa': 'black quinoa',
  'siyah trüf mantarı özütü': 'black truffle extract',
  'siyah zeytin': 'black olives',
  'siyah çay': 'black tea',
  'siyah çay yaprakları': 'black tea leaves',
  'soya lesitini': 'soy lecithin',
  'soya sosu': 'soy sauce',
  'soğuk sıkım ayçiçek yağı': 'cold-pressed sunflower oil',
  'soğuk sıkım hindistan cevizi yağı': 'cold-pressed coconut oil',
  'soğuk sıkım kolza yağı': 'cold-pressed rapeseed oil',
  'stevia özütü': 'stevia leaf extract',
  'su': 'water',
  'susam': 'sesame seeds',
  'süt tozu': 'milk powder',
  'tahin': 'tahini',
  'tam yağlı süt tozu': 'whole milk powder',
  'tam yulaf ezmesi': 'whole rolled oats',
  'tam yulaf unu': 'whole oat flour',
  'tarçın': 'cinnamon',
  'taze fesleğen': 'fresh basil',
  'tereyağı': 'butter',
  'toz zencefil': 'ground ginger',
  'turunç kabuğu': 'bitter orange peel',
  'vanilin': 'vanillin',
  'vişne (%68)': 'sour cherries (68%)',
  'yaban mersini (%75)': 'wild blueberries (75%)',
  'yasemin çiçeği': 'jasmine blossoms',
  'yaz trüf mantarı': 'summer black truffle',
  'yağsız süt tozu': 'skimmed milk powder',
  'yağı azaltılmış kakao': 'fat-reduced cocoa',
  'yerli susam': 'heirloom sesame seeds',
  'yeşil zeytin': 'green olives',
  'yeşil çay yaprakları': 'green tea leaves',
  'yulaf': 'oats',
  'yulaf ezmesi': 'rolled oats',
  'yulaf tozu': 'oat powder',
  'yumurta': 'eggs',
  'yuzu narenciye suyu': 'yuzu citrus juice',
  'zencefil': 'ginger',
  'zerdeçal': 'turmeric',
  'zerdeçal kökü': 'turmeric root',
  'çam fıstığı': 'pine nuts',
  'çavdar gevreği': 'rye flakes',
  'çilek (%70)': 'strawberries (70%)',
  'çiçek balı': 'wildflower honey',
  'çiğ kabak çekirdeği': 'raw pumpkin seeds',
  'çörek otu': 'nigella seeds',
  'çöven kökü özütü': 'soapwort root extract',
  'öğütülmüş yeşil kakule': 'ground green cardamom',
  'üzüm pekmezi': 'grape molasses',
  'üzüm sirkesi': 'grape vinegar',
  'ıhlamur': 'linden blossoms',
  'şeker': 'sugar',
};

/**
 * Hand-crafted artisan English entries for all 24 showcase base products (keyed by barcode).
 */
const BASE_PRODUCTS_EN_BY_BARCODE = {
  '8690123456001': {
    name_en: 'Black Sea 45% Hazelnut Cocoa Spread (Palm Oil Free)',
    category_en: CATEGORY_EN_MAP['hazelnut-cream'],
    origin_country_en: 'Turkey',
    description_en: 'Crafted with 45% Giresun-grade roasted hazelnuts, this rich breakfast cocoa hazelnut spread is completely free of palm oil and preservatives.',
  },
  '8690123456002': {
    name_en: '100% Sugar-Free Crunchy Peanut Butter',
    category_en: CATEGORY_EN_MAP['nut-butter'],
    origin_country_en: 'Turkey',
    description_en: 'High-protein, athlete-friendly crunchy peanut butter made solely from roasted Osmaniye peanuts—no added sugar, palm oil, salt, or additives.',
  },
  '8690123456003': {
    name_en: 'Gaziantep Pistachio 70% Handmade Dark Chocolate',
    category_en: CATEGORY_EN_MAP.chocolate,
    origin_country_en: 'Turkey',
    description_en: 'Artisan 70% dark chocolate crafted exclusively with pure cocoa butter and early-harvest Gaziantep pistachios, free of palm oil and artificial flavors.',
  },
  '8690123456004': {
    name_en: 'Organic Dried Fig & Walnut Energy Bar (4-Pack)',
    category_en: CATEGORY_EN_MAP['energy-bar'],
    origin_country_en: 'Turkey',
    description_en: 'High-fiber, palm oil free, no-refined-sugar energy bars naturally sweetened with organic Aydin dried figs and crunchy walnuts.',
  },
  '8690123456005': {
    name_en: 'Double-Roasted Sesame & Tahini Brittle',
    category_en: CATEGORY_EN_MAP['energy-bar'],
    origin_country_en: 'Turkey',
    description_en: 'Crispy traditional snack baked with stone-ground tahini and grape molasses—completely free of palm oil and glucose syrup.',
  },
  '8690123456006': {
    name_en: 'Rosemary Gluten-Free Buckwheat Crackers',
    category_en: CATEGORY_EN_MAP['glutenfree-cracker'],
    origin_country_en: 'Turkey',
    description_en: 'Oven-baked, gluten-free crispy buckwheat crackers drizzled with extra virgin olive oil and rosemary, free of palm oil.',
  },
  '8690123456007': {
    name_en: 'Classic Hazelnut Cream Crispy Wafers (6-Pack)',
    category_en: CATEGORY_EN_MAP['wafer-biscuit'],
    origin_country_en: 'Turkey',
    description_en: 'Delicate crispy wafer layers filled with generous hazelnut cream—a timeless tea-time treat in a 6-pack.',
  },
  '8690123456008': {
    name_en: 'Milk Chocolate Coated Cocoa Cream Biscuits',
    category_en: CATEGORY_EN_MAP['wafer-biscuit'],
    origin_country_en: 'Turkey',
    description_en: 'Beloved sandwich biscuits coated in smooth milk chocolate with a rich cocoa cream center.',
  },
  '8690123456009': {
    name_en: 'Family Size Cocoa Hazelnut Spread',
    category_en: CATEGORY_EN_MAP['hazelnut-cream'],
    origin_country_en: 'Turkey',
    description_en: 'Smooth, easily spreadable classic cocoa hazelnut cream in a generous family-size jar.',
  },
  '8690123456010': {
    name_en: 'Chocolate Sauce Filled Cocoa Cakes (8-Pack)',
    category_en: CATEGORY_EN_MAP['wafer-biscuit'],
    origin_country_en: 'Turkey',
    description_en: 'Eight individually wrapped soft cocoa sponge cakes with a velvety liquid chocolate center.',
  },
  '5201020304001': {
    name_en: 'Kalamata PDO Early Harvest Extra Virgin Olive Oil',
    category_en: CATEGORY_EN_MAP['olive-oil'],
    origin_country_en: 'Greece',
    description_en: 'Cold-pressed, low-acidity (0.3%) fruity Greek extra virgin olive oil with protected designation of origin from Kalamata in the Peloponnese.',
  },
  '5201020304002': {
    name_en: 'Traditional Barrel-Aged Greek Feta Cheese (PDO)',
    category_en: CATEGORY_EN_MAP['olives-tapenade'],
    origin_country_en: 'Greece',
    description_en: 'Authentic PDO Greek Feta crafted from 70% sheep milk and 30% goat milk, matured in brine inside beechwood barrels.',
  },
  '5201020304003': {
    name_en: 'Chios Natural Mastic Spoon Sweet (Submarine)',
    category_en: CATEGORY_EN_MAP['jam-honey'],
    origin_country_en: 'Greece',
    description_en: 'Traditional Greek spoon sweet infused with authentic Chios Island mastic oil, classically served dipped in chilled water alongside coffee.',
  },
  '5201020304004': {
    name_en: 'Athens Roast Traditional Greek Coffee (Medium Roast)',
    category_en: CATEGORY_EN_MAP.coffee,
    origin_country_en: 'Greece',
    description_en: 'Smooth, nutty-noted traditional Greek coffee finely ground for rich foam when brewed in a copper briki.',
  },
  '5201020304005': {
    name_en: 'Mount Olympus Raw Wild Thyme Honey',
    category_en: CATEGORY_EN_MAP['jam-honey'],
    origin_country_en: 'Greece',
    description_en: 'Unpasteurized high-altitude Greek mountain honey with intense, aromatic wild thyme blossom notes.',
  },
  '5201020304006': {
    name_en: 'Kalamata Black Olive & Caper Tapenade',
    category_en: CATEGORY_EN_MAP['olives-tapenade'],
    origin_country_en: 'Greece',
    description_en: 'Mediterranean black olive spread enriched with capers, oregano, and extra virgin olive oil—ideal for crusty bread and mezze boards.',
  },
  '5201020304007': {
    name_en: 'Thessaloniki-Style Almond Tahini Halva',
    category_en: CATEGORY_EN_MAP['nut-butter'],
    origin_country_en: 'Greece',
    description_en: 'Hand-spun flaky Greek sesame tahini halva studded with whole roasted almonds.',
  },
  '8005544332001': {
    name_en: 'Bronze-Die Organic Whole-Wheat Penne Pasta',
    category_en: CATEGORY_EN_MAP.pasta,
    origin_country_en: 'Italy',
    description_en: 'Slow-dried at low temperature and extruded through bronze dies for a textured surface that clings effortlessly to sauces.',
  },
  '8005544332002': {
    name_en: 'Genoa-Style Fresh Basil Pesto Sauce',
    category_en: CATEGORY_EN_MAP['sauce-vinegar'],
    origin_country_en: 'Italy',
    description_en: 'Authentic Italian pesto crafted with DOP Genovese basil, pine nuts, Parmigiano Reggiano, and extra virgin olive oil.',
  },
  '4008877665001': {
    name_en: 'Barista Organic Unsweetened Oat Drink',
    category_en: CATEGORY_EN_MAP['plant-milk'],
    origin_country_en: 'Germany',
    description_en: 'Vegan, lactose-free, no-added-sugar German oat milk crafted to steam into silky microfoam for lattes and specialty coffee.',
  },
  '4008877665002': {
    name_en: 'Roasted Almond Organic Fruit Muesli',
    category_en: CATEGORY_EN_MAP['muesli-granola'],
    origin_country_en: 'Germany',
    description_en: 'High-fiber German breakfast muesli with toasted almonds and dried fruit—no added sugar and completely palm oil free.',
  },
  '5412345678001': {
    name_en: '85% Single-Origin Belgian Dark Couverture Chocolate',
    category_en: CATEGORY_EN_MAP.chocolate,
    origin_country_en: 'Belgium',
    description_en: 'Tempered exclusively with pure cocoa butter, this low-sugar authentic Belgian dark chocolate delivers deep roasted cacao intensity.',
  },
  '8410987654001': {
    name_en: 'Andalusian Oak-Smoked Sweet Paprika (Pimenton)',
    category_en: CATEGORY_EN_MAP['sauce-vinegar'],
    origin_country_en: 'Spain',
    description_en: 'Stone-ground Spanish paprika dried over oak wood smoke, imparting rich smoky warmth to stews, meats, and roasted vegetables.',
  },
  '4901234567001': {
    name_en: 'Uji Ceremonial Grade Organic Matcha Green Tea Powder',
    category_en: CATEGORY_EN_MAP['tea-matcha'],
    origin_country_en: 'Japan',
    description_en: 'First-harvest ceremonial matcha from Uji, Kyoto—vibrant emerald green, shade-grown, and rich in natural antioxidants.',
  },
};

function getOriginEn(origin) {
  const raw = String(origin || '').trim();
  if (!raw) return '';
  return ORIGIN_EN_MAP[raw] || raw;
}

function getCategoryEn(categoryKey) {
  return CATEGORY_EN_MAP[categoryKey] || 'Gourmet Pantry';
}

function translateIngredientToEn(ing) {
  const raw = String(ing || '').trim();
  if (!raw) return '';
  if (INGREDIENT_EN_MAP[raw]) return INGREDIENT_EN_MAP[raw];

  // Case-insensitive lookup
  const lower = raw.toLowerCase();
  for (const [tr, en] of Object.entries(INGREDIENT_EN_MAP)) {
    if (tr.toLowerCase() === lower) return en;
  }

  // Controlled phrase fallback for custom user-entered ingredients
  const replacements = [
    [/palm yağı/gi, 'palm oil'],
    [/palmiye yağı/gi, 'palm oil'],
    [/natürel sızma zeytinyağı/gi, 'extra virgin olive oil'],
    [/zeytinyağı/gi, 'olive oil'],
    [/ayçiçek yağı/gi, 'sunflower oil'],
    [/hindistan cevizi yağı/gi, 'coconut oil'],
    [/hindistan cevizi/gi, 'coconut'],
    [/pancar şekeri/gi, 'beet sugar'],
    [/şeker/gi, 'sugar'],
    [/deniz tuzu/gi, 'sea salt'],
    [/tuz/gi, 'salt'],
    [/kavrulmuş badem/gi, 'roasted almonds'],
    [/badem/gi, 'almonds'],
    [/kavrulmuş fındık/gi, 'roasted hazelnuts'],
    [/fındık/gi, 'hazelnuts'],
    [/yer fıstığı/gi, 'peanuts'],
    [/antep fıstığı/gi, 'pistachios'],
    [/ceviz/gi, 'walnuts'],
    [/kakao tozu/gi, 'cocoa powder'],
    [/kakao yağı/gi, 'cocoa butter'],
    [/kakao/gi, 'cocoa'],
    [/buğday unu/gi, 'wheat flour'],
    [/yulaf ezmesi/gi, 'rolled oats'],
    [/yulaf/gi, 'oats'],
    [/karabuğday/gi, 'buckwheat'],
    [/süt tozu/gi, 'milk powder'],
    [/süt/gi, 'milk'],
    [/bal/gi, 'honey'],
    [/hurma/gi, 'dates'],
    [/incir/gi, 'figs'],
    [/kayısı/gi, 'apricots'],
    [/tarçın/gi, 'cinnamon'],
    [/vanilya/gi, 'vanilla'],
    [/limon suyu/gi, 'lemon juice'],
    [/su/gi, 'water'],
  ];
  let out = raw;
  for (const [re, rep] of replacements) {
    out = out.replace(re, rep);
  }
  return out;
}

function translateIngredientsToEn(ingredients) {
  const arr = Array.isArray(ingredients)
    ? ingredients
    : String(ingredients || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
  return arr.map(translateIngredientToEn).filter(Boolean);
}

function buildEnglishDescriptionForCategory(catKey, variantEn, originEn, ingredients) {
  const hasPalm = Array.isArray(ingredients) && ingredients.some((i) => /palm/i.test(String(i)));
  const lower = String(variantEn || '').toLowerCase();
  const originAdj = ORIGIN_ADJ_EN_MAP[originEn] || originEn;

  switch (catKey) {
    case 'olive-oil':
      return `Cold-pressed from select ${originAdj} olives, this polyphenol-rich, additive-free and palm oil free ${lower} elevates salads, breakfast plates, and Mediterranean dishes.`;
    case 'nut-butter':
      return `Free from palm oil and preservatives, this high-protein, nutrient-dense ${lower} is ideal for breakfast bowls, toast, and smoothies.`;
    case 'hazelnut-cream':
      return `${hasPalm ? 'Smooth, classic-textured' : 'Clean-label, palm oil free'} gourmet breakfast ${lower} crafted for effortless spreading.`;
    case 'chocolate':
      return `Crafted with ${originAdj} chocolatier expertise, this ${hasPalm ? 'indulgent' : 'palm oil free pure cocoa butter'} ${lower} pairs beautifully with espresso and afternoon coffee.`;
    case 'wafer-biscuit':
      return `Crisp, bakery-style ${lower} crafted with a ${hasPalm ? 'classic recipe' : 'palm oil free recipe'} to accompany tea and coffee breaks.`;
    case 'glutenfree-cracker':
      return `Oven-baked, never fried, palm oil free and preservative-free ${lower} tailored for celiac-safe and gluten-free snacking.`;
    case 'energy-bar':
      return `Convenient pre-workout and between-meal energy delivered by this ${hasPalm ? 'high-protein' : 'no-refined-sugar, palm oil free'} ${lower}.`;
    case 'muesli-granola':
      return `Ready in seconds with milk or yogurt, this ${hasPalm ? 'crunchy oven-baked' : 'palm oil free, high-fiber wholesome'} breakfast ${lower} starts your day right.`;
    case 'pasta':
      return `Slow-dried at low temperature using traditional ${originAdj} craft, this additive-free ${lower} holds sauces effortlessly.`;
    case 'coffee':
      return `Small-batch freshly roasted ${lower} offering a clean, deeply aromatic cup without additives.`;
    case 'tea-matcha':
      return `Carefully harvested in the ${originAdj} tea tradition, this natural ${lower} contains zero artificial flavors or additives.`;
    case 'jam-honey':
      return `Prepared using traditional methods without glucose syrup or preservatives, bringing authentic flavor to breakfast tables: ${lower}.`;
    case 'olives-tapenade':
      return `Naturally fermented in the ${originAdj} Mediterranean culinary tradition, this preservative-free and palm oil free ${lower} enriches any table.`;
    case 'plant-milk':
      return `100% plant-based, vegan, and lactose-free ${lower} delivering smooth texture for coffee, granola, and everyday recipes.`;
    case 'sauce-vinegar':
      return `Bottled in glass using authentic ${originAdj} recipes with zero glucose syrup or artificial preservatives: aromatic ${lower}.`;
    case 'organic-flour-legumes':
    default:
      return `Non-GMO, additive-free, clean-agriculture certified ${lower} ideal for artisan baking and nourishing home cooking.`;
  }
}

function buildGeneratedProductEnglish({ brand, origin, variant, modifier, weightGrams, catKey, ingredients, name }) {
  const originEn = getOriginEn(origin);
  const variantEn = VARIANT_EN_MAP[variant] || translateFreeTextFallback(variant);
  const modifierEn = MODIFIER_EN_MAP[modifier] || modifier;
  const categoryEn = getCategoryEn(catKey);
  const ingredientsEn = translateIngredientsToEn(ingredients);

  // Mirror exact disambiguation shape used in seedData.js
  let nameEn;
  const weightModifierMarker = `(${weightGrams} g · ${modifier})`;
  if (name && name.includes(weightModifierMarker)) {
    nameEn = `${brand} ${variantEn} (${weightGrams} g · ${modifierEn})`;
  } else if (name && name.startsWith(`${origin} ${brand} `)) {
    nameEn = `${originEn} ${brand} ${variantEn} ${weightGrams} g`;
  } else {
    nameEn = `${brand} ${variantEn} (${modifierEn})`;
  }

  const descriptionEn = buildEnglishDescriptionForCategory(catKey, variantEn, originEn, ingredients);

  return {
    name_en: nameEn,
    category_en: categoryEn,
    origin_country_en: originEn,
    ingredients_en: ingredientsEn,
    description_en: descriptionEn,
  };
}

function translateFreeTextFallback(text) {
  let out = String(text || '').trim();
  if (!out) return '';
  if (VARIANT_EN_MAP[out]) return VARIANT_EN_MAP[out];

  // Replace known modifiers inside parentheses first
  for (const [trMod, enMod] of Object.entries(MODIFIER_EN_MAP)) {
    if (out.includes(`(${trMod})`)) {
      out = out.replace(`(${trMod})`, `(${enMod})`);
    }
  }

  const wordMap = [
    [/Organik/gi, 'Organic'],
    [/Doğal/gi, 'Natural'],
    [/Glutensiz/gi, 'Gluten-Free'],
    [/Şekersiz/gi, 'Sugar-Free'],
    [/Palm Yağsız/gi, 'Palm Oil Free'],
    [/Kavrulmuş/gi, 'Roasted'],
    [/Zeytinyağı/gi, 'Olive Oil'],
    [/Fındık Kreması/gi, 'Hazelnut Spread'],
    [/Fındık Ezmesi/gi, 'Hazelnut Butter'],
    [/Badem Ezmesi/gi, 'Almond Butter'],
    [/Yer Fıstığı Ezmesi/gi, 'Peanut Butter'],
    [/Bitter Çikolata/gi, 'Dark Chocolate'],
    [/Sütlü Çikolata/gi, 'Milk Chocolate'],
    [/Çikolata/gi, 'Chocolate'],
    [/Gofret/gi, 'Wafer'],
    [/Bisküvi/gi, 'Biscuit'],
    [/Kraker/gi, 'Cracker'],
    [/Enerji Barı/gi, 'Energy Bar'],
    [/Makarna/gi, 'Pasta'],
    [/Kahve/gi, 'Coffee'],
    [/Çay/gi, 'Tea'],
    [/Balı/gi, 'Honey'],
    [/Bal/gi, 'Honey'],
    [/Reçeli/gi, 'Jam'],
    [/Sirkesi/gi, 'Vinegar'],
    [/Sosu/gi, 'Sauce'],
    [/Sütü/gi, 'Milk'],
    [/Unu/gi, 'Flour'],
  ];
  for (const [re, rep] of wordMap) {
    out = out.replace(re, rep);
  }
  return out;
}

/**
 * Translates any product row (seed or user-added) into English metadata.
 */
function translateProductToEnglish(product = {}, inferredCatKey = '') {
  const barcode = String(product.barcode || '').trim();
  const baseOverride = BASE_PRODUCTS_EN_BY_BARCODE[barcode];
  const ingredientsEn = translateIngredientsToEn(product.ingredients);

  if (baseOverride) {
    return {
      name_en: baseOverride.name_en,
      category_en: baseOverride.category_en,
      origin_country_en: baseOverride.origin_country_en,
      ingredients_en: ingredientsEn,
      description_en: baseOverride.description_en,
    };
  }

  const originEn = getOriginEn(product.origin);
  const categoryEn = getCategoryEn(inferredCatKey);
  const nameEn = product.name_en && String(product.name_en).trim()
    ? String(product.name_en).trim()
    : translateFreeTextFallback(product.name);
  const descriptionEn = product.description_en && String(product.description_en).trim()
    ? String(product.description_en).trim()
    : buildEnglishDescriptionForCategory(inferredCatKey || 'organic-flour-legumes', nameEn, originEn, product.ingredients);

  return {
    name_en: nameEn,
    category_en: categoryEn,
    origin_country_en: originEn,
    ingredients_en: ingredientsEn,
    description_en: descriptionEn,
  };
}

module.exports = {
  ORIGIN_EN_MAP,
  CATEGORY_EN_MAP,
  CATEGORY_TR_MAP,
  MODIFIER_EN_MAP,
  VARIANT_EN_MAP,
  INGREDIENT_EN_MAP,
  BASE_PRODUCTS_EN_BY_BARCODE,
  getOriginEn,
  getCategoryEn,
  translateIngredientToEn,
  translateIngredientsToEn,
  buildGeneratedProductEnglish,
  translateProductToEnglish,
};
