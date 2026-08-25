export interface Dish {
  nombre: string;
  descripcion?: string;
  imagen?: string;
  precio: string;
  destacado?: boolean;
  etiqueta?: string;
}

export interface Category {
  id: string;
  nombre: string;
  icono?: string;
  items: Dish[];
}

export const DEFAULT_MENU_DATA: Category[] = [
  {
    id: "ceviches-especialidades",
    nombre: "Ceviches & Especialidades",
    icono: "🐟",
    items: [
      {
        nombre: "Ceviche Si o No Marino",
        descripcion: "Nuestra especialidad marina: Pescado fresco marinado al momento con limón norteño, ají limo, cebolla roja, camote, choclo y porción de maruchas de cortesía.",
        precio: "S/. 25.00",
        imagen: "/dishes/ceviche_si_o_no.jpg",
        destacado: true,
        etiqueta: "Plato Estrella ⭐"
      },
      {
        nombre: "Cebiche Mixto",
        descripcion: "Exquisita combinación de pescado fresco y mixtura de mariscos seleccionados (langostinos, pota, calamar), bañados en jugo cítrico de ají limo y culantro.",
        precio: "S/. 30.00",
        imagen: "/dishes/ceviche_mixto.jpg",
        destacado: true,
        etiqueta: "Favorito"
      },
      {
        nombre: "Cebiche Clásico",
        descripcion: "Pescado fresco del día cortado en cubos, marinado al instante con limón y ají limo. Acompañado con crocante chicharrón de pota o tortilla de choclo a elección.",
        precio: "S/. 15.00",
        imagen: "/dishes/ceviche_clasico.jpg",
        etiqueta: "Económico & Delicioso"
      },
      {
        nombre: "Leche de Tigre",
        descripcion: "Concentrado y energizante jugo de ceviche con trozos de pescado, canchita serrana, choclo tierno y coronado con chicharrón crocante de marisco.",
        precio: "S/. 12.00",
        imagen: "/dishes/leche_tigre.jpg",
        etiqueta: "Levantamuertos"
      }
    ]
  },
  {
    id: "platos-calientes",
    nombre: "Platos Calientes & Criollos",
    icono: "🔥",
    items: [
      {
        nombre: "Arroz con Mariscos",
        descripcion: "Cremoso arroz criollo salteado al wok con mixtura de mariscos, pasta de ají amarillo, pimientos, culantro, vino blanco y un toque de queso parmesano.",
        precio: "S/. 25.00",
        imagen: "/dishes/arroz_mariscos.jpg",
        destacado: true,
        etiqueta: "Recomendado"
      },
      {
        nombre: "Sudado de Pescado",
        descripcion: "Tradicional sudado marino en salsa de tomate, cebolla, ají amarillo y chicha de jora, aromatizado con culantro y acompañado de yuca y arroz blanco.",
        precio: "S/. 25.00",
        imagen: "/dishes/sudado_pescado.jpg"
      },
      {
        nombre: "Pescado Frito",
        descripcion: "Filete o pescado entero frito a la perfección, piel crocante y carne suave, servido con yucas doradas, arroz blanco y refrescante sarsa criolla.",
        precio: "S/. 20.00",
        imagen: "/dishes/pescado_frito.jpg"
      }
    ]
  },
  {
    id: "chicharrones-piques",
    nombre: "Chicharrones & Piques",
    icono: "🍤",
    items: [
      {
        nombre: "Chicharrón de Pescado",
        descripcion: "Trozos seleccionados de pescado marinados y empanizados al estilo criollo, fritos hasta quedar ultra crujientes. Con yucas y crema tártara casera.",
        precio: "S/. 25.00",
        imagen: "/dishes/chicharron_pescado.jpg",
        destacado: true
      },
      {
        nombre: "Chicharrón de Pota",
        descripcion: "Crocantes aros y tiras de pota marinada y dorada al punto exacto, servidos con sarsa criolla de cebolla y ají, canchita y salsas norteñas.",
        precio: "S/. 20.00",
        imagen: "/dishes/chicharron_pota.jpg"
      },
      {
        nombre: "Maruchas al Estilo Marino",
        descripcion: "Porción de almejas y maruchas frescas de mar sazonadas con jugo de limón fresco, ají limo picado, cebollita brunoise y culantro.",
        precio: "S/. 15.00",
        imagen: "/dishes/maruchas.jpg"
      }
    ]
  },
  {
    id: "fuentes-marineras",
    nombre: "Fuentes Familiares",
    icono: "👑",
    items: [
      {
        nombre: "Fuentes Marineras Familiares (Dúos y Tríos)",
        descripcion: "Generosa fuente para compartir con la familia o amigos: Combina Ceviche de pescado + Arroz con Mariscos + Chicharrón crocante con todas sus guarniciones.",
        precio: "S/. 60.00",
        imagen: "/dishes/fuente_marina.jpg",
        destacado: true,
        etiqueta: "Para Compartir"
      }
    ]
  }
];
