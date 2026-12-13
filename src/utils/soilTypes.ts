export interface SoilTypeProfile {
  key: string;
  en: {
    label: string;
    shortDesc: string;
    characteristics: string;
    drainage: string;
    recommendedCrops: string;
    managementTip: string;
  };
  tl: {
    label: string;
    shortDesc: string;
    characteristics: string;
    drainage: string;
    recommendedCrops: string;
    managementTip: string;
  };
}

export const SOIL_TYPES: SoilTypeProfile[] = [
  {
    key: 'Loamy Soil',
    en: {
      label: 'Loamy Soil',
      shortDesc: 'Balanced mixture of sand, silt, and clay with high natural fertility and good aeration.',
      characteristics: 'Soft, crumbly structure rich in organic matter; easy to till and retains nutrients efficiently.',
      drainage: 'Moderate — holds adequate moisture while draining excess water cleanly.',
      recommendedCrops: 'Vegetables (Tomato, Eggplant, Squash), Corn, Fruit Trees, Legumes',
      managementTip: 'Maintain organic matter with seasonal compost or vermicast applications.',
    },
    tl: {
      label: 'Lupang Loam (Loamy Soil)',
      shortDesc: 'Balanseng halo ng buhangin, banlik, at luwad na may mataas na sustansya at magandang daloy ng hangin.',
      characteristics: 'Malambot at buhaghag ang tekstura, mayaman sa organikong bagay, at madaling bungkalin.',
      drainage: 'Katamtaman — nananatili ang sapat na halumigmig habang maayos na umaagos ang sobrang tubig.',
      recommendedCrops: 'Gulay (Kamatis, Talong, Kalabasa), Mais, Punong Namumunga, Sitaw',
      managementTip: 'Panatilihin ang sustansya sa pamamagitan ng pagdaragdag ng compost o vermicast bawat taniman.',
    },
  },
  {
    key: 'Clay Loam',
    en: {
      label: 'Clay Loam',
      shortDesc: 'Fine-textured, nutrient-dense soil with strong water-holding capacity suitable for flooded crops.',
      characteristics: 'Dense structure with high mineral retention; becomes sticky when wet and firm when dry.',
      drainage: 'Slow to Moderate — retains water well for paddy fields; needs raised beds for dryland crops.',
      recommendedCrops: 'Irrigated Rice (Palay), Taro (Gabi), Sugarcane, Forage Grasses',
      managementTip: 'Avoid tilling when overly wet to prevent compaction; mix rice hull or compost for aeration.',
    },
    tl: {
      label: 'Clay Loam (Lupang Luwad-Loam)',
      shortDesc: 'Pinong lupa na mayaman sa mineral at malakas humawak ng tubig, bagay sa palayan.',
      characteristics: 'Siksik at matagal mawala ang sustansya; malagkit kapag basa at matigas kapag tuyo.',
      drainage: 'Mabagal hanggang Katamtaman — mainam sa palayan; kailangan ng mataas na kama (raised bed) sa gulay.',
      recommendedCrops: 'Palay (Irrigated Rice), Gabi, Tubo, Damo para sa Alagang Hayop',
      managementTip: 'Iwasan ang pag-aararo kapag sobrang basa upang hindi tumigas ang lupa; maghalo ng ipa o compost.',
    },
  },
  {
    key: 'Sandy Loam',
    en: {
      label: 'Sandy Loam',
      shortDesc: 'Light, coarse-grained soil that warms quickly and drains fast, ideal for root crops.',
      characteristics: 'Gritty texture with wide pore spaces; easy root penetration and low risk of waterlogging.',
      drainage: 'Fast — drains quickly after rain and requires more frequent irrigation and mulching.',
      recommendedCrops: 'Sweet Potato (Kamote), Cassava, Peanut, Watermelon, Onion',
      managementTip: 'Apply organic mulch and split fertilizer doses into smaller applications to reduce leaching.',
    },
    tl: {
      label: 'Sandy Loam (Mabuhanging Loam)',
      shortDesc: 'Magaan at magaspang na lupa na mabilis uminit at magpatulo ng tubig, bagay sa mga lamang-ugat.',
      characteristics: 'May malalaking butil na madaling pasukin ng ugat at hindi madaling mababad sa tubig.',
      drainage: 'Mabilis — madaling matuyo kaya kailangan ng regular na pagdidilig at paglalagay ng mulch.',
      recommendedCrops: 'Kamote, Kamoteng Kahoy, Mani, Pakwan, Sibuyas',
      managementTip: 'Gumamit ng organikong mulch (dayami) at hatiin ang paglalagay ng pataba upang hindi agad maanod.',
    },
  },
  {
    key: 'Alluvial Silt',
    en: {
      label: 'Alluvial Silt',
      shortDesc: 'Fertile river-deposited silt rich in minerals from natural seasonal flooding.',
      characteristics: 'Smooth, silky feel with deep topsoil and high natural mineral fertility.',
      drainage: 'Moderate — holds moisture evenly; monitor low-lying areas during heavy monsoon rains.',
      recommendedCrops: 'Lowland Rice, Corn, Banana, Okra, Leafy Vegetables',
      managementTip: 'Construct perimeter drainage canals to protect roots during typhoon season.',
    },
    tl: {
      label: 'Alluvial Silt (Banlik ng Ilog)',
      shortDesc: 'Matabang banlik mula sa ilog na mayaman sa likas na mineral.',
      characteristics: 'Makinis at malalim ang pang-itaas na lupa (topsoil) na likas na mataba.',
      drainage: 'Katamtaman — pantay ang hawak ng halumigmig; bantayan lamang ang baha tuwing tag-ulan.',
      recommendedCrops: 'Palay, Mais, Saging, Okra, Madahong Gulay',
      managementTip: 'Maglagay ng kanal sa paligid ng bukid upang makalabas ang sobrang tubig sa panahon ng bagyo.',
    },
  },
  {
    key: 'Volcanic Andisol',
    en: {
      label: 'Volcanic Andisol',
      shortDesc: 'Dark, porous volcanic ash soil prized for upland high-value crops and orchards.',
      characteristics: 'Very light bulk density, rich in organic carbon and trace minerals, slightly acidic.',
      drainage: 'Well-Drained — absorbs rainfall smoothly without surface runoff or crusting.',
      recommendedCrops: 'Coffee, Cacao, Pineapple, Strawberry, Highland Vegetables (Cabbage, Carrot)',
      managementTip: 'Check soil pH periodically and apply agricultural lime if acidity drops below optimal range.',
    },
    tl: {
      label: 'Volcanic Andisol (Lupang Bulkaniko)',
      shortDesc: 'Maitim at buhaghag na lupa mula sa abong bulkaniko na mainam sa matataas na taniman.',
      characteristics: 'Magaan, mayaman sa organikong karbon at mineral, at bahagyang maasim (slightly acidic).',
      drainage: 'Maayos ang Daloy — mabilis sumipsip ng ulan nang hindi nagpuputik o bumabaha.',
      recommendedCrops: 'Kape, Kakaw, Pinya, Presas, Gulay sa Mataas na Lugar (Repolyo, Karot)',
      managementTip: 'Suriin ang pH ng lupa paminsan-minsan at magdagdag ng apog (agricultural lime) kung sobrang asim.',
    },
  },
];

export function getSoilProfile(soilType: string, lang: 'en' | 'tl'): SoilTypeProfile['en'] {
  const found = SOIL_TYPES.find((s) => s.key.toLowerCase() === (soilType || '').toLowerCase());
  const profile = found || SOIL_TYPES[0];
  return profile[lang];
}
