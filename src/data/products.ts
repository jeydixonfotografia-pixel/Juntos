import type {
  CategorySlug,
  FaqItem,
  LimaDistrict,
  OccasionSlug,
  Product,
  ProductExtra,
  Review,
} from '../types/store';

export const PRODUCT_EXTRAS: ProductExtra[] = [
  {
    id: 'extra-peluche',
    name: 'Peluche mini',
    price: 25,
  },
  {
    id: 'extra-ferrero',
    name: 'Chocolates Ferrero x8',
    price: 22,
  },
  {
    id: 'extra-globo',
    name: 'Globo metálico "Te Amo"',
    price: 15,
  },
];

export const CATEGORIES: {
  slug: CategorySlug;
  label: string;
  shortLabel: string;
  image: string;
}[] = [
  {
    slug: 'boxes',
    label: 'Boxes Románticos',
    shortLabel: 'Boxes de Amor',
    image:
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80',
  },
  {
    slug: 'desayunos',
    label: 'Desayunos Sorpresa',
    shortLabel: 'Desayunos Sorpresa',
    image:
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=600&q=80',
  },
  {
    slug: 'flores',
    label: 'Flores & Rosas',
    shortLabel: 'Flores & Rosas',
    image:
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=600&q=80',
  },
  {
    slug: 'personalizados',
    label: 'Regalos Personalizados',
    shortLabel: 'Personalizados',
    image:
      'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=600&q=80',
  },
  {
    slug: 'joyas',
    label: 'Joyas & Accesorios',
    shortLabel: 'Joyas & Accesorios',
    image:
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80',
  },
];

export const OCCASION_LINKS: {
  slug: OccasionSlug;
  label: string;
  image: string;
}[] = [
  {
    slug: 'aniversario',
    label: 'Aniversarios',
    image:
      'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=600&q=80',
  },
  {
    slug: 'para-el',
    label: 'Para Él',
    image:
      'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=600&q=80',
  },
  {
    slug: 'para-ella',
    label: 'Para Ella',
    image:
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=600&q=80',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'jnt-01',
    slug: 'box-eternidad-rosas-preservadas',
    name: 'Box Eternidad — Rosas Preservadas & Trufas',
    subtitle: 'Rosas naturales preservadas que duran más de 1 año con trufas belgas',
    category: 'boxes',
    occasions: ['aniversario', 'pedidas', 'para-ella'],
    price: 149,
    originalPrice: 175,
    badge: 'Más vendido',
    rating: 4.9,
    reviewCount: 128,
    stock: 9,
    isBestseller: true,
    isCustomizable: true,
    images: [
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Nuestro box insignia diseñado para celebrar historias que perduran. Combina 6 rosas preservadas en tonos borgoña y rosa empolvado con bombones artesanales y una tarjeta sellada con lacre.',
    includes: [
      'Sombrerera rígida aterciopelada en tono marfil o borgoña',
      '6 rosas ecuatorianas preservadas (duración 1 a 3 años)',
      'Caja de 6 trufas artesanales de chocolate bitter 70%',
      '2 fotos estilo Polaroid impresas en papel algodón',
      'Tarjeta de dedicatoria personalizada con sobre sellado',
    ],
  },
  {
    id: 'jnt-02',
    slug: 'desayuno-amanecer-contigo',
    name: 'Desayuno Sorpresa "Amanecer Contigo"',
    subtitle: 'Bandeja artesanal con croissants recién horneados, frutas y mini ramo',
    category: 'desayunos',
    occasions: ['cumpleanos', 'aniversario', 'porque-si', 'para-ella', 'para-el'],
    price: 129,
    badge: 'Entrega AM',
    rating: 4.9,
    reviewCount: 94,
    stock: 6,
    isBestseller: true,
    isCustomizable: true,
    images: [
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Despierta a tu persona favorita con un desayuno de cafetería boutique en casa. Preparado al amanecer con insumos frescos y presentado en bandeja de madera reutilizable.',
    includes: [
      'Bandeja de madera de pino natural con servilleta de lino',
      '2 croissants artesanales de mantequilla (jamón serrano y queso / dulce)',
      'Bowl de frutos rojos frescos con yogurt griego y granola',
      'Jugo de naranja recién exprimido en botella de vidrio + café de especialidad',
      'Mini bouquet de rosas frescas + tarjeta personalizada gratis',
    ],
  },
  {
    id: 'jnt-03',
    slug: 'placa-spotify-recuerdo-polaroid',
    name: 'Box Recuerdo "Nuestra Canción" + Polaroids',
    subtitle: 'Placa acrílica con código de Spotify, marco de madera y chocolates',
    category: 'personalizados',
    occasions: ['aniversario', 'porque-si', 'para-el', 'para-ella'],
    price: 89,
    originalPrice: 105,
    badge: 'Personalizable',
    rating: 4.8,
    reviewCount: 142,
    stock: 14,
    isBestseller: true,
    isCustomizable: true,
    images: [
      'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Inmortaliza la canción que marcó su historia junto a su foto favorita. Escaneable directamente desde la app de Spotify, presentado en caja regalo con lazo de satén.',
    includes: [
      'Placa de acrílico cristal 15x20 cm con foto y código Spotify funcional',
      'Base de madera roble con luz cálida LED USB',
      'Set de 4 mini fotos Polaroid con ganchitos de madera',
      'Barra de chocolate peruano al 65% cacao',
      'Tarjeta dedicatoria personalizada impresa',
    ],
  },
  {
    id: 'jnt-04',
    slug: 'ramo-atelier-rosas-borgoña',
    name: 'Ramo Atelier — 18 Rosas Borgoña & Eucalipto',
    subtitle: 'Bouquet de diseño europeo envuelto en papel algodón y cinta de seda',
    category: 'flores',
    occasions: ['aniversario', 'pedidas', 'cumpleanos', 'para-ella'],
    price: 119,
    badge: '-15%',
    rating: 4.9,
    reviewCount: 76,
    stock: 11,
    isBestseller: true,
    isCustomizable: true,
    images: [
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Lejos del ramo tradicional recargado: nuestro Ramo Atelier selecciona rosas frescas de tallo largo en tonos rojo vino y blush, acompañadas de eucalipto aromático.',
    includes: [
      '18 rosas frescas de exportación (rojo vino y rosa pastel)',
      'Follaje de eucalipto baby blue y astromelias blancas',
      'Envoltura editorial doble en papel kraft y algodón marfil',
      'Sobre de nutriente floral + tarjeta dedicatoria sellada',
    ],
  },
  {
    id: 'jnt-05',
    slug: 'collar-lazos-oro-18k',
    name: 'Collar "Dos Aros" Bañado en Oro 18k',
    subtitle: 'Dije minimalista de dos aros entrelazados en caja de terciopelo',
    category: 'joyas',
    occasions: ['aniversario', 'pedidas', 'cumpleanos', 'para-ella'],
    price: 169,
    originalPrice: 195,
    badge: 'Edición Limitada',
    rating: 5.0,
    reviewCount: 53,
    stock: 5,
    isCustomizable: true,
    images: [
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Dos aros que simbolizan un vínculo inseparable. Elaborado en plata 925 con triple baño en oro amarillo de 18k, hipoalergénico y listo para sorprender.',
    includes: [
      'Cadena de 45 cm + dije de dos aros entrelazados en Plata 925 bañada en Oro 18k',
      'Estuche joyero de terciopelo rosa empolvado',
      'Paño limpiador de joyería y certificado de autenticidad',
      'Bolsa boutique Juntos + tarjeta dedicatoria personalizada',
    ],
  },
  {
    id: 'jnt-06',
    slug: 'box-noche-de-vino-y-velas',
    name: 'Box "Noche Juntos" — Vino Malbec & Vela de Soya',
    subtitle: 'Para brindar en casa con vino reserva, chocolates y aroma a vainilla',
    category: 'boxes',
    occasions: ['aniversario', 'porque-si', 'para-el', 'para-ella'],
    price: 159,
    badge: 'Para compartir',
    rating: 4.9,
    reviewCount: 61,
    stock: 8,
    isCustomizable: true,
    images: [
      'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'El plan perfecto sin salir de casa. Incluye un vino tinto reserva seleccionado, vela aromática artesanal de cera de soya y maridaje de chocolates oscuros.',
    includes: [
      'Botella de Vino Tinto Malbec Reserva 750 ml (etiqueta personalizable)',
      'Vela aromática de soya en envase ámbar (notas de higo y sándalo)',
      '2 copas de cristal sin tallo grabadas con iniciales o fecha',
      'Tableta de chocolate orgánico peruano con nibs de cacao',
      'Tarjeta dedicatoria impresa gratis',
    ],
  },
  {
    id: 'jnt-07',
    slug: 'taza-personalizada-cafe-y-galletas',
    name: 'Box "Buenos Días Amor" — Taza Grabada & Café',
    subtitle: 'Detalle acogedor ideal para sorprender en la oficina o en casa',
    category: 'personalizados',
    occasions: ['porque-si', 'cumpleanos', 'para-el', 'para-ella'],
    price: 75,
    badge: 'Ideal "Porque sí"',
    rating: 4.8,
    reviewCount: 83,
    stock: 15,
    isCustomizable: true,
    images: [
      'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Un gesto cálido para recordarle cuánto lo quieres en medio de su semana. Taza de cerámica mate personalizada con nombre y fecha especial.',
    includes: [
      'Taza de cerámica artesanal mate (350 ml) con nombre personalizado',
      'Bolsa de café molido de Chanchamayo (125 g)',
      'Frasco con 6 galletas artesanales de chocochips',
      'Caja eco-amigable con viruta de papel y tarjeta dedicatoria',
    ],
  },
  {
    id: 'jnt-08',
    slug: 'box-caballero-cuero-y-cafe',
    name: 'Box "Para Él" — Tarjetero de Cuero & Chocolate',
    subtitle: 'Elegancia sobria con tarjetero grabado con sus iniciales',
    category: 'personalizados',
    occasions: ['para-el', 'aniversario', 'cumpleanos'],
    price: 135,
    rating: 4.9,
    reviewCount: 47,
    stock: 10,
    isCustomizable: true,
    images: [
      'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Diseñado especialmente para él: sobrio, útil y con carga emocional. Incluye un tarjetero de cuero legítimo grabado con sus iniciales y detalles gourmet.',
    includes: [
      'Tarjetero slim de cuero legítimo color café o negro con iniciales grabadas',
      'Llavero minimalista de cuero a juego',
      'Bombones de chocolate oscuro con almendras tostadas',
      'Foto Polaroid de ambos + tarjeta dedicatoria en sobre negro mate',
    ],
  },
  {
    id: 'jnt-09',
    slug: 'desayuno-brunch-celebracion',
    name: 'Brunch para Dos — Celebración Especial',
    subtitle: 'Pensado para compartir juntos un cumpleaños o mesario en casa',
    category: 'desayunos',
    occasions: ['aniversario', 'cumpleanos', 'pedidas'],
    price: 185,
    originalPrice: 210,
    badge: 'Para 2 personas',
    rating: 5.0,
    reviewCount: 39,
    stock: 4,
    isCustomizable: true,
    images: [
      'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Una experiencia completa para disfrutar en pareja. Porciones generosas de panadería artesanal, espumante mini para el brindis y flores frescas.',
    includes: [
      '2 sandwiches gourmet en pan brioche (pavo ahumado / palta y huevo)',
      '2 parfaits de frutos del bosque con miel orgánica',
      '2 jugos naturales + 2 cold brew o infusiones artesanales',
      'Botella mini de espumante Brut 200 ml + 2 mini tortas red velvet',
      'Ramo pequeño de temporada + tarjeta personalizada',
    ],
  },
  {
    id: 'jnt-10',
    slug: 'pulsera-infinito-plata-925',
    name: 'Set de Pulseras "Juntos" en Plata 925 & Hilo',
    subtitle: 'Par de pulseras minimalistas para pareja con placa grabada',
    category: 'joyas',
    occasions: ['aniversario', 'porque-si', 'para-el', 'para-ella'],
    price: 95,
    rating: 4.8,
    reviewCount: 68,
    stock: 12,
    isCustomizable: true,
    images: [
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=80',
    ],
    description:
      'Un símbolo discreto y cotidiano de su conexión. Cada pulsera lleva una placa fina de Plata 925 grabada con la fecha especial o sus iniciales.',
    includes: [
      '2 pulseras ajustables de hilo encerado japonés (negro y borgoña/arena)',
      'Placas de Plata 925 grabadas a láser con iniciales o fecha',
      'Cajita doble de regalo con mensaje interior personalizado',
      'Tarjeta dedicatoria impresa gratis',
    ],
  },
];

export const LIMA_DISTRICTS: LimaDistrict[] = [
  { name: 'Miraflores', zone: 'Lima Moderna', fee: 12, sameDayCutoff: 'Hasta 2:00 pm' },
  { name: 'San Isidro', zone: 'Lima Moderna', fee: 12, sameDayCutoff: 'Hasta 2:00 pm' },
  { name: 'Barranco', zone: 'Lima Moderna', fee: 12, sameDayCutoff: 'Hasta 2:00 pm' },
  { name: 'Santiago de Surco', zone: 'Lima Moderna', fee: 15, sameDayCutoff: 'Hasta 1:30 pm' },
  { name: 'San Borja', zone: 'Lima Moderna', fee: 14, sameDayCutoff: 'Hasta 2:00 pm' },
  { name: 'Magdalena del Mar', zone: 'Lima Moderna', fee: 14, sameDayCutoff: 'Hasta 1:30 pm' },
  { name: 'Jesús María', zone: 'Lima Centro', fee: 14, sameDayCutoff: 'Hasta 2:00 pm' },
  { name: 'Lince', zone: 'Lima Centro', fee: 13, sameDayCutoff: 'Hasta 2:00 pm' },
  { name: 'Pueblo Libre', zone: 'Lima Centro', fee: 15, sameDayCutoff: 'Hasta 1:00 pm' },
  { name: 'San Miguel', zone: 'Lima Centro', fee: 16, sameDayCutoff: 'Hasta 1:00 pm' },
  { name: 'La Molina', zone: 'Lima Este', fee: 18, sameDayCutoff: 'Hasta 12:30 pm' },
  { name: 'Chorrillos', zone: 'Lima Sur', fee: 18, sameDayCutoff: 'Hasta 12:30 pm' },
  { name: 'Lima Cercado', zone: 'Lima Centro', fee: 15, sameDayCutoff: 'Hasta 1:00 pm' },
  { name: 'Los Olivos / Lima Norte', zone: 'Lima Norte', fee: 22, sameDayCutoff: 'Con 24h de anticipación' },
];

export const REVIEWS: Review[] = [
  {
    id: 'rev-1',
    buyerName: 'Mateo R.',
    district: 'Miraflores',
    productName: 'Box Eternidad — Rosas Preservadas',
    rating: 5,
    comment:
      'Llegó exactamente a las 8:30 am como coordinamos. La presentación de la caja, el lacre en la tarjeta y el olor de las trufas superaron todas mis expectativas. A mi novia le encantó.',
    image:
      'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=600&q=80',
    date: 'Hace 3 días',
  },
  {
    id: 'rev-2',
    buyerName: 'Valeria C.',
    district: 'Santiago de Surco',
    productName: 'Desayuno Sorpresa "Amanecer Contigo"',
    rating: 5,
    comment:
      'Compré desde el celular en 5 minutos y pagué con Yape. Todo llegó calientito, súper fresco y la dedicatoria impresa quedó preciosa. Definitivamente volveré a pedir para nuestro aniversario.',
    image:
      'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=600&q=80',
    date: 'Hace 1 semana',
  },
  {
    id: 'rev-3',
    buyerName: 'Sebastián & Lucía',
    district: 'San Isidro',
    productName: 'Box Recuerdo "Nuestra Canción"',
    rating: 5,
    comment:
      'Me ayudaron por WhatsApp a elegir las fotos para la placa de Spotify y el resultado fue hermoso. El reparto fue súper puntual y cuidadoso.',
    image:
      'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=600&q=80',
    date: 'Hace 2 semanas',
  },
];

export const FAQS: FaqItem[] = [
  {
    question: '¿Cuál es la cobertura de envío en Lima y cuánto cuesta?',
    answer:
      'Realizamos entregas programadas en toda Lima Metropolitana. Los distritos céntricos y de Lima Moderna (Miraflores, San Isidro, Barranco, San Borja, Surco, Lince, Jesús María) tienen tarifas desde S/ 12.00 a S/ 15.00. Puedes revisar la tarifa exacta de tu distrito en la sección de Cobertura o al finalizar tu compra.',
  },
  {
    question: '¿Con cuánta anticipación debo hacer un pedido personalizado?',
    answer:
      'Para entregas el mismo día en boxes seleccionados, aceptamos pedidos hasta las 2:00 pm (según distrito). Para desayunos sorpresa o regalos con grabado láser (joyas y tarjeteros), recomendamos pedir al menos con 12 a 24 horas de anticipación para asegurar tu turno de la mañana.',
  },
  {
    question: '¿Qué métodos de pago aceptan?',
    answer:
      'Aceptamos Yape, Plin, transferencia bancaria (BCP, Interbank, BBVA), tarjetas de crédito/débito (Visa, Mastercard, Amex) y coordinación directa asistida por WhatsApp.',
  },
  {
    question: '¿Cómo envío las fotos o la canción para personalizar mi regalo?',
    answer:
      'Es muy sencillo: primero completas tu pedido en la web escribiendo el nombre y tu dedicatoria. Luego, al confirmar tu compra (o haciendo clic en nuestro enlace de WhatsApp con tu número de orden), nos envías las fotos o el link de Spotify y te mandamos una vista previa antes de imprimir.',
  },
];
