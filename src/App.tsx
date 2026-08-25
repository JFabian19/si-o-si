import React, { useState, useMemo, useEffect } from 'react';
import { ShoppingBag, Plus, Minus, ChevronRight, X, Trash2, Utensils, MapPin, Loader2, Gift, Star, Phone, Sparkles, ZoomIn } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchSheetData, submitSheetData, SheetDish, SheetCategory, SHEET_ID } from './services/googleSheets';
import { DEFAULT_MENU_DATA } from './data/menuData';

// ==========================================
// 📋 CONFIGURACIÓN DE SI O NO MARINO CEVICHERÍA
// ==========================================
const RESTAURANTE_NAME = "SI O NO Marino";
const RESTAURANTE_SLOGAN = "CEVICHERIA";
const RESTAURANTE_FRASE = "“Porque estar sin ti, es comer ceviche sin ají”";
const RESTAURANTE_DIRECCION = "Jr. Casuarinas 127, Cajamarca";
const WHATSAPP_NUMBER = "51900000000"; // Reemplazar con el WhatsApp oficial
const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=Jr.+Casuarinas+127,+Cajamarca";
const LOGO_PATH = "/logo.png";
const BANNER_PATH = "/banner.jpg";
const MARQUEE_TEXT = "🐟 ¡BIENVENIDOS A SI O NO MARINO! • EL MEJOR SABOR DEL MAR EN CAJAMARCA • PESCADO FRESCO DEL DÍA • HAZ TU PEDIDO POR WHATSAPP • ";
// ==========================================

// Mapa de imágenes locales para platos
const LOCAL_IMAGES: Record<string, string> = {
  "Ceviche Si o No Marino": "/dishes/ceviche_si_o_no.jpg",
  "CEVICHE SI O NO MARINO": "/dishes/ceviche_si_o_no.jpg",
  "Cebiche Mixto": "/dishes/ceviche_mixto.jpg",
  "CEBICHE MIXTO": "/dishes/ceviche_mixto.jpg",
  "Cebiche Clásico": "/dishes/ceviche_clasico.jpg",
  "CEBICHE CLÁSICO": "/dishes/ceviche_clasico.jpg",
  "Sudado": "/dishes/sudado_pescado.jpg",
  "Sudado de Pescado": "/dishes/sudado_pescado.jpg",
  "SUDADO": "/dishes/sudado_pescado.jpg",
  "Arroz con Mariscos": "/dishes/arroz_mariscos.jpg",
  "ARROZ CON MARISCOS": "/dishes/arroz_mariscos.jpg",
  "Leche de Tigre": "/dishes/leche_tigre.jpg",
  "LECHE DE TIGRE": "/dishes/leche_tigre.jpg",
  "Pescado Frito": "/dishes/pescado_frito.jpg",
  "PESCADO FRITO": "/dishes/pescado_frito.jpg",
  "Maruchas": "/dishes/maruchas.jpg",
  "MARUCHAS": "/dishes/maruchas.jpg",
  "Maruchas al Estilo Marino": "/dishes/maruchas.jpg",
  "Chicharrón de Pota": "/dishes/chicharron_pota.jpg",
  "CHICHARRÓN DE POTA": "/dishes/chicharron_pota.jpg",
  "Chicharrón de Pescado": "/dishes/chicharron_pescado.jpg",
  "CHICHARRÓN DE PESCADO": "/dishes/chicharron_pescado.jpg",
  "Fuentes desde": "/dishes/fuente_marina.jpg",
  "FUENTES DESDE": "/dishes/fuente_marina.jpg",
  "Fuentes Marineras Familiares (Dúos y Tríos)": "/dishes/fuente_marina.jpg"
};

interface Dish {
  nombre: string;
  descripcion?: string;
  imagen?: string;
  precio: string;
  destacado?: boolean;
  etiqueta?: string;
}

interface Category {
  id: string;
  nombre: string;
  icono?: string;
  items: Dish[];
}

interface CartItem {
  nombre: string;
  precio: string;
  cantidad: number;
}

export default function App() {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_MENU_DATA);
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showSummary, setShowSummary] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>(DEFAULT_MENU_DATA[0]?.id || "");
  const [selectedImage, setSelectedImage] = useState<{ src: string; title: string } | null>(null);

  // States for Birthday Form
  const [showBirthdayForm, setShowBirthdayForm] = useState(false);
  const [isSubmittingBirthday, setIsSubmittingBirthday] = useState(false);
  const [birthdaySuccess, setBirthdaySuccess] = useState(false);
  const [birthdayData, setBirthdayData] = useState({
    nombre: '',
    telefono: '',
    fechaNacimiento: '',
    distrito: '',
    correo: ''
  });

  // States for Review Form
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewData, setReviewData] = useState({
    estrellasMozo: 0,
    estrellasComida: 0,
    comentario: ''
  });

  useEffect(() => {
    const loadData = async () => {
      if (!SHEET_ID) {
        setCategories(DEFAULT_MENU_DATA);
        if (DEFAULT_MENU_DATA.length > 0) {
          setActiveCategory(DEFAULT_MENU_DATA[0].id);
        }
        return;
      }

      setLoading(true);
      try {
        const [cats, dishes] = await Promise.all([
          fetchSheetData<SheetCategory>('Categorías'),
          fetchSheetData<SheetDish>('Platos')
        ]);

        if (cats.length === 0 && dishes.length === 0) {
          setCategories(DEFAULT_MENU_DATA);
          if (DEFAULT_MENU_DATA.length > 0) {
            setActiveCategory(DEFAULT_MENU_DATA[0].id);
          }
          return;
        }

        const formattedCategories: Category[] = cats.map(c => ({
          id: c.nombre.toLowerCase().replace(/\s+/g, '-'),
          nombre: c.nombre,
          items: dishes
            .filter(d => d.categoría === c.nombre)
            .map(d => ({
              nombre: d['nombre del plato'],
              descripcion: d.descripción,
              precio: d.precio.startsWith('S/') ? d.precio : `S/. ${d.precio}`,
              imagen: LOCAL_IMAGES[d['nombre del plato']] || d['URL de imagen'] || undefined
            }))
        }));

        setCategories(formattedCategories);
        if (formattedCategories.length > 0) {
          setActiveCategory(formattedCategories[0].id);
        }
      } catch (error) {
        console.error("Error loading sheet data:", error);
        setCategories(DEFAULT_MENU_DATA);
        if (DEFAULT_MENU_DATA.length > 0) {
          setActiveCategory(DEFAULT_MENU_DATA[0].id);
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.cantidad, 0), [cart]);

  const addToCart = (dish: Dish) => {
    setCart(prev => {
      const existing = prev.find(i => i.nombre === dish.nombre && i.precio === dish.precio);
      if (existing) {
        return prev.map(i =>
          (i.nombre === dish.nombre && i.precio === dish.precio)
            ? { ...i, cantidad: i.cantidad + 1 }
            : i
        );
      }
      return [...prev, { nombre: dish.nombre, precio: dish.precio, cantidad: 1 }];
    });
  };

  const updateQuantity = (nombre: string, precio: string, delta: number) => {
    setCart(prev =>
      prev
        .map(i => {
          if (i.nombre === nombre && i.precio === precio) {
            const newQty = i.cantidad + delta;
            return newQty > 0 ? { ...i, cantidad: newQty } : null;
          }
          return i;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const calculateTotal = () => {
    return cart.reduce((acc, item) => {
      const cleanPrice = item.precio.replace(/^[^\d.]*/g, '').replace(/,/g, '');
      const num = parseFloat(cleanPrice) || 0;
      return acc + num * item.cantidad;
    }, 0);
  };

  const sendToWhatsApp = () => {
    const total = calculateTotal();
    let message = `🌊 *¡HOLA SI O NO MARINO! Deseo realizar un pedido:*\n\n`;
    cart.forEach(item => {
      message += `• *${item.cantidad}x* ${item.nombre} - ${item.precio}\n`;
    });
    message += `\n💰 *TOTAL A PAGAR: S/. ${total.toFixed(2)}*\n`;
    message += `📍 *Dirección de entrega / Para mesa:*\n`;
    message += `✍️ *(Indique si es para llevar, delivery o en salón)*`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const scrollToCategory = (catId: string) => {
    setActiveCategory(catId);
    const el = document.getElementById(`cat-${catId}`);
    if (el) {
      const yOffset = -120;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleBirthdaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingBirthday(true);
    const success = await submitSheetData('Cumpleaños', {
      timestamp: new Date().toLocaleString('es-PE'),
      nombre: birthdayData.nombre,
      telefono: birthdayData.telefono,
      fechaNacimiento: birthdayData.fechaNacimiento,
      distrito: birthdayData.distrito,
      correo: birthdayData.correo || 'No indicado'
    });
    
    setIsSubmittingBirthday(false);
    if (success) {
      setBirthdaySuccess(true);
      setTimeout(() => {
        setShowBirthdayForm(false);
        setBirthdaySuccess(false);
        setBirthdayData({ nombre: '', telefono: '', fechaNacimiento: '', distrito: '', correo: '' });
      }, 3000);
    } else {
      alert("Hubo un error al guardar tus datos. Por favor intenta nuevamente.");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewData.estrellasMozo === 0 || reviewData.estrellasComida === 0) {
      alert("Por favor califica ambas opciones con estrellas.");
      return;
    }

    setIsSubmittingReview(true);
    const success = await submitSheetData('Reseñas', {
      timestamp: new Date().toLocaleString('es-PE'),
      estrellasMozo: reviewData.estrellasMozo,
      estrellasComida: reviewData.estrellasComida,
      comentario: reviewData.comentario || 'Sin comentarios'
    });
    
    setIsSubmittingReview(false);
    if (success) {
      setReviewSuccess(true);
      setTimeout(() => {
        setShowReviewForm(false);
        setReviewSuccess(false);
        setReviewData({ estrellasMozo: 0, estrellasComida: 0, comentario: '' });
      }, 3000);
    } else {
      alert("Hubo un error al enviar tu reseña. Por favor intenta nuevamente.");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#F4F8FC]">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-[#00A3FF]/20 border-t-[#0A3B82] animate-spin"></div>
        </div>
        <p className="font-title text-[#0A3B82] font-bold tracking-wider uppercase text-sm mt-4">Cargando delicias marinas...</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative shadow-2xl overflow-hidden flex flex-col font-sans">
      
      {/* 🌊 HEADER CON LOGOTIPO OFICIAL */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md z-40 px-4 py-3 flex justify-between items-center border-b border-sky-100 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-white border border-sky-100 p-1 flex items-center justify-center shadow-xs overflow-hidden">
            <img 
              src={LOGO_PATH} 
              alt={RESTAURANTE_NAME} 
              className="h-full w-full object-contain hover:scale-105 transition-transform"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-title font-extrabold text-[19px] text-[#0A3B82] tracking-tight leading-none">
                {RESTAURANTE_NAME}
              </h1>
            </div>
            <span className="inline-block text-[10px] font-extrabold tracking-widest text-[#00A3FF] uppercase font-slogan">
              {RESTAURANTE_SLOGAN}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {MAPS_URL && (
            <motion.a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              whileTap={{ scale: 0.92 }}
              aria-label="Ubicación"
              className="w-10 h-10 bg-sky-50 rounded-xl flex items-center justify-center text-[#0A3B82] border border-sky-100 hover:bg-[#0A3B82] hover:text-white transition-colors cursor-pointer"
            >
              <MapPin size={19} />
            </motion.a>
          )}
          {WHATSAPP_NUMBER && (
            <motion.a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              whileTap={{ scale: 0.92 }}
              aria-label="WhatsApp"
              className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 border border-emerald-100 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
            >
              <Phone size={18} />
            </motion.a>
          )}
          <motion.div
            onClick={() => cartCount > 0 && setShowSummary(true)}
            whileTap={{ scale: 0.92 }}
            className={`w-10 h-10 rounded-xl flex items-center justify-center relative cursor-pointer transition-colors ${
              cartCount > 0 
                ? 'bg-[#0A3B82] text-white shadow-md shadow-blue-900/20' 
                : 'bg-sky-50 text-[#0A3B82] border border-sky-100'
            }`}
          >
            <ShoppingBag size={19} />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 bg-[#00A3FF] text-white rounded-full text-[11px] font-black flex items-center justify-center px-1 border-2 border-white shadow-sm">
                {cartCount}
              </span>
            )}
          </motion.div>
        </div>
      </header>

      {/* 🌊 MARQUEE DINÁMICO */}
      <div className="w-full bg-gradient-to-r from-[#0A3B82] via-[#00A3FF] to-[#0A3B82] py-2 overflow-hidden flex items-center shadow-inner">
        <div className="animate-marquee flex gap-6 text-white font-title font-bold text-[11px] tracking-wider uppercase whitespace-nowrap">
          {[...Array(10)].map((_, i) => (
            <span key={i} className="flex items-center gap-2">
              <span>{MARQUEE_TEXT}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 🌊 BANNER HERO PRINCIPAL */}
      <div className="px-4 pt-3.5 pb-2">
        <div className="relative w-full rounded-3xl overflow-hidden shadow-lg aspect-[16/9] bg-gradient-to-br from-[#0A3B82] to-[#0084D6] p-5 flex flex-col justify-between text-white border border-sky-200/30">
          <img 
            src={BANNER_PATH} 
            alt="Banner Cevicheria" 
            className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-35"
          />
          <div className="relative z-10 flex items-center justify-between">
            <span className="bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1.5">
              <Sparkles size={12} className="text-amber-300" /> Cajamarca • Perú
            </span>
            <div className="h-9 w-9 bg-white rounded-xl p-1 shadow-sm flex items-center justify-center">
              <img src={LOGO_PATH} alt="Logo" className="h-full w-full object-contain" />
            </div>
          </div>

          <div className="relative z-10 mt-auto">
            <p className="font-title italic text-[14px] sm:text-[15px] font-semibold text-sky-100 leading-snug drop-shadow-sm">
              {RESTAURANTE_FRASE}
            </p>
            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-white/20 text-[11px] text-sky-100 font-medium">
              <MapPin size={13} className="text-[#00A3FF] shrink-0" />
              <span className="truncate">{RESTAURANTE_DIRECCION}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 🎁 BANNER DE CUMPLEAÑOS / PROMOCIÓN */}
      <div className="px-4 pt-2 pb-1">
        <motion.button 
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          animate={{ 
            boxShadow: [
              "0px 0px 0px 0px rgba(0,163,255,0.4)", 
              "0px 0px 16px 4px rgba(0,163,255,0.2)", 
              "0px 0px 0px 0px rgba(0,163,255,0)"
            ] 
          }}
          transition={{ repeat: Infinity, duration: 2 }}
          onClick={() => setShowBirthdayForm(true)}
          className="w-full bg-gradient-to-r from-[#0A3B82] via-[#0084D6] to-[#00A3FF] text-white py-3 px-4 rounded-2xl flex items-center justify-between gap-3 text-left border border-sky-300 shadow-md relative overflow-hidden group"
        >
          <div className="absolute inset-0 shimmer opacity-25"></div>
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
              <Gift size={20} className="text-amber-300 animate-bounce" />
            </div>
            <div>
              <p className="font-title font-bold text-xs uppercase tracking-wide text-white leading-tight">
                ¿Estás de cumpleaños? 🎂
              </p>
              <p className="text-[11px] text-sky-100 font-medium">
                Regístrate y recibe una cortesía marina especial en tu día.
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="text-white/80 group-hover:translate-x-1 transition-transform shrink-0" />
        </motion.button>
      </div>

      {/* 🏷️ TABS DE CATEGORÍAS (STICKY CON SCROLL HORIZONTAL) */}
      <div className="sticky top-[69px] z-30 bg-white/95 backdrop-blur-md px-4 py-2.5 border-b border-sky-100/80 shadow-xs">
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-0.5">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => scrollToCategory(cat.id)}
              className={`px-4 py-2 rounded-2xl text-[12px] font-bold font-title whitespace-nowrap transition-all duration-200 flex items-center gap-1.5 border
                ${activeCategory === cat.id
                  ? 'bg-[#0A3B82] text-white border-[#0A3B82] shadow-md shadow-blue-900/25 scale-[1.02]'
                  : 'bg-sky-50/70 text-[#0A3B82] border-sky-100 hover:bg-sky-100/70'
                }`}
            >
              {cat.icono && <span>{cat.icono}</span>}
              <span>{cat.nombre}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 🍽️ LISTADO DE PLATOS POR CATEGORÍA */}
      <main className="flex-1 overflow-y-auto pb-28 px-4 pt-4">
        {categories.map(cat => (
          <section key={cat.id} id={`cat-${cat.id}`} className="mb-8 scroll-mt-36">
            <div className="mb-4">
              <div className="flex items-center gap-2">
                <Utensils className="text-[#00A3FF]" size={20} />
                <h3 className="font-title font-black text-[#0A3B82] text-[22px] tracking-tight leading-none category-underline">
                  {cat.nombre}
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              {cat.items.map((dish, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ y: -3 }}
                  className="bg-white rounded-3xl overflow-hidden flex flex-col shadow-sm border border-sky-100 hover:border-[#00A3FF]/40 hover:shadow-md transition-all duration-200 group"
                >
                  {/* Foto del Plato */}
                  <div 
                    onClick={() => dish.imagen && setSelectedImage({ src: dish.imagen, title: dish.nombre })}
                    className="relative aspect-[4/3] bg-sky-50 overflow-hidden cursor-pointer"
                  >
                    {dish.imagen ? (
                      <>
                        <img 
                          src={dish.imagen} 
                          alt={dish.nombre}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-2">
                          <span className="w-7 h-7 rounded-full bg-white/90 text-[#0A3B82] flex items-center justify-center shadow">
                            <ZoomIn size={14} />
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-sky-300">
                        <Utensils size={32} />
                      </div>
                    )}
                    {dish.etiqueta && (
                      <span className="absolute top-2 left-2 bg-[#0A3B82]/90 backdrop-blur-md text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full tracking-wide shadow-xs border border-white/20">
                        {dish.etiqueta}
                      </span>
                    )}
                  </div>
                  
                  {/* Detalles del Plato */}
                  <div className="p-3 flex flex-col flex-1">
                    <h4 className="font-title font-bold text-[#0B192C] text-[13px] leading-tight mb-1">
                      {dish.nombre}
                    </h4>
                    {dish.descripcion && (
                      <p className="text-[10px] text-gray-500 leading-snug line-clamp-3 mb-2">
                        {dish.descripcion}
                      </p>
                    )}
                    <div className="flex-1"></div>
                    
                    {/* Precio y Botón Agregar */}
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-sky-50">
                      <span className="font-title font-black text-[#0A3B82] text-[15px] whitespace-nowrap">
                        {dish.precio}
                      </span>
                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        onClick={() => addToCart(dish)}
                        aria-label={`Agregar ${dish.nombre}`}
                        className="w-8 h-8 bg-gradient-to-tr from-[#0A3B82] to-[#00A3FF] text-white rounded-xl flex items-center justify-center shadow-sm shadow-blue-900/20 hover:brightness-110 active:scale-95 transition-all shrink-0"
                      >
                        <Plus size={16} strokeWidth={3} />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        ))}

        {/* 🌟 SECCIÓN DE RESEÑAS / CALIFICACIÓN */}
        <section className="mt-4 mb-6 border border-sky-100 bg-gradient-to-b from-sky-50/60 to-white rounded-3xl p-5 text-center shadow-xs">
          <div className="w-12 h-12 bg-sky-100 rounded-2xl flex items-center justify-center mx-auto mb-2.5 text-[#0A3B82]">
            <Star size={24} className="fill-[#0A3B82]" />
          </div>
          <h3 className="font-title font-black text-[#0A3B82] text-[19px] leading-tight mb-1">¿Cómo estuvo tu experiencia?</h3>
          <p className="text-[11px] text-gray-500 mb-4 px-3">Tu opinión nos ayuda a ofrecerte siempre el mejor ceviche y la mejor atención.</p>
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowReviewForm(true)}
            className="bg-[#0A3B82] hover:bg-[#0084D6] text-white px-6 py-3 rounded-2xl font-title font-bold text-xs tracking-wider uppercase shadow-md shadow-blue-900/20 flex items-center justify-center gap-2 mx-auto w-full transition-colors"
          >
            <Star size={16} className="fill-white" />
            Calificar Atención y Comida
          </motion.button>
        </section>

        {/* 📍 FOOTER CON IDENTIDAD OFICIAL */}
        <footer className="mt-8 pt-8 pb-10 border-t border-sky-100 flex flex-col items-center justify-center text-center">
          <div className="h-20 w-20 mb-3 rounded-2xl bg-white p-2 border border-sky-100 shadow-sm flex items-center justify-center">
            <img src={LOGO_PATH} alt={RESTAURANTE_NAME} className="h-full w-full object-contain" />
          </div>
          <p className="font-title font-black text-xl text-[#0A3B82] tracking-tight">{RESTAURANTE_NAME}</p>
          <p className="text-[11px] font-bold text-[#00A3FF] uppercase tracking-widest font-slogan mb-2">{RESTAURANTE_SLOGAN}</p>
          
          <p className="font-title italic text-xs text-gray-500 max-w-[260px] mb-3">
            {RESTAURANTE_FRASE}
          </p>

          <div className="flex items-center gap-1.5 text-xs text-gray-600 font-medium mb-4 bg-sky-50 px-3.5 py-1.5 rounded-full border border-sky-100">
            <MapPin size={13} className="text-[#00A3FF]" />
            <span>{RESTAURANTE_DIRECCION}</span>
          </div>

          <p className="text-[11px] text-gray-400 font-medium">© 2026 Todos los derechos reservados.</p>
        </footer>

        {/* 🚀 CRÉDITOS TYMA SOLUTIONS */}
        <div className="bg-[#0A192F] py-5 rounded-2xl -mx-1 mb-2 flex flex-col items-center justify-center">
          <p className="text-[9px] font-bold tracking-[0.25em] uppercase mb-1 text-white/50">Digital Menu Experience</p>
          <motion.a 
            href="https://tymasolutions.lat/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 font-bold text-xs tracking-tight group cursor-pointer"
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-white group-hover:text-[#00A3FF] transition-colors duration-200">Hecho por Tyma</span>
            <span className="text-[#00A3FF] group-hover:text-white transition-colors duration-200">Solutions</span>
          </motion.a>
        </div>
      </main>

      {/* 🛒 BOTÓN FLOTANTE BARRA DE PEDIDO */}
      <AnimatePresence>
        {cartCount > 0 && !showSummary && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-4 z-40"
          >
            <div className="bg-[#0A3B82]/95 backdrop-blur-md rounded-3xl p-3.5 flex items-center justify-between border border-white/20 shadow-2xl text-white">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-white/15 rounded-2xl flex items-center justify-center relative overflow-hidden shrink-0 border border-white/20">
                  <div className="shimmer absolute inset-0 opacity-20"></div>
                  <ShoppingBag size={20} className="text-white" />
                </div>
                <div>
                  <p className="text-[10px] font-extrabold text-sky-200 uppercase tracking-widest leading-none mb-0.5">Tu Pedido</p>
                  <p className="font-title font-black text-white text-base leading-none">
                    {cartCount} {cartCount === 1 ? 'Plato' : 'Platos'} • S/. {calculateTotal().toFixed(2)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSummary(true)}
                className="bg-[#00A3FF] hover:bg-[#0084D6] text-white px-5 py-2.5 rounded-2xl flex items-center gap-1.5 shadow-lg font-title font-bold text-xs tracking-wider uppercase active:scale-95 transition-all"
              >
                Ver Pedido
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 📦 MODAL / DRAWER DEL PEDIDO COMPLETO */}
      <AnimatePresence>
        {showSummary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center"
            onClick={() => setShowSummary(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="bg-white w-full max-w-md rounded-t-[2.5rem] p-6 max-h-[85vh] overflow-y-auto flex flex-col shadow-2xl"
            >
              <div className="flex justify-between items-center mb-5 pb-3 border-b border-sky-100">
                <div className="flex items-center gap-2">
                  <ShoppingBag size={22} className="text-[#0A3B82]" />
                  <h2 className="font-title font-black text-2xl text-[#0A3B82]">Resumen del Pedido</h2>
                </div>
                <button
                  onClick={() => setShowSummary(false)}
                  className="w-9 h-9 bg-sky-50 rounded-full flex items-center justify-center hover:bg-sky-100 transition-colors"
                >
                  <X size={18} className="text-gray-500" />
                </button>
              </div>

              <div className="space-y-3 mb-6 flex-1 overflow-y-auto pr-1">
                {cart.map(item => (
                  <div
                    key={`${item.nombre}-${item.precio}`}
                    className="flex items-center gap-3 bg-sky-50/60 p-3.5 rounded-2xl border border-sky-100"
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="font-title font-bold text-gray-900 text-xs truncate">{item.nombre}</h4>
                      <p className="font-title font-extrabold text-xs text-[#0A3B82]">{item.precio}</p>
                    </div>
                    <div className="flex items-center gap-2 bg-white px-2.5 py-1 rounded-xl border border-sky-100 shadow-2xs">
                      <button 
                        onClick={() => updateQuantity(item.nombre, item.precio, -1)} 
                        className="text-gray-500 hover:text-red-500 p-0.5"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="font-title font-black text-xs w-4 text-center text-[#0A3B82]">{item.cantidad}</span>
                      <button 
                        onClick={() => updateQuantity(item.nombre, item.precio, 1)} 
                        className="text-[#00A3FF] hover:text-[#0A3B82] p-0.5"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <button
                      onClick={() => updateQuantity(item.nombre, item.precio, -item.cantidad)}
                      className="text-red-400 hover:text-red-600 p-1"
                      aria-label="Eliminar"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-sky-200 pt-4 mb-5">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-title font-bold text-gray-600 text-sm">Subtotal</span>
                  <span className="font-title font-bold text-gray-900 text-sm">S/. {calculateTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <h3 className="font-title font-black text-lg text-[#0A3B82]">Total a Pagar</h3>
                  <h3 className="font-title font-black text-2xl text-[#0A3B82]">S/. {calculateTotal().toFixed(2)}</h3>
                </div>
              </div>

              <button
                onClick={sendToWhatsApp}
                className="w-full bg-[#25D366] hover:bg-[#1EBE5D] text-white py-3.5 rounded-2xl flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-600/20 active:scale-[0.98] transition-all font-title font-black text-sm uppercase tracking-wide"
              >
                <Phone size={18} />
                Enviar Pedido a WhatsApp
                <ChevronRight size={18} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🖼️ MODAL PARA VER FOTO DE PLATO EN ALTA RESOLUCIÓN */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <button
              className="absolute top-5 right-5 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              onClick={() => setSelectedImage(null)}
            >
              <X size={24} />
            </button>
            <div className="flex flex-col items-center max-w-sm" onClick={e => e.stopPropagation()}>
              <motion.img
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.85, opacity: 0 }}
                src={selectedImage.src}
                alt={selectedImage.title}
                className="max-w-full max-h-[70vh] object-cover rounded-3xl shadow-2xl border border-white/20"
              />
              <p className="font-title font-bold text-white text-base mt-3 text-center">
                {selectedImage.title}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🎂 MODAL DE REGISTRO DE CUMPLEAÑOS */}
      <AnimatePresence>
        {showBirthdayForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowBirthdayForm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto border border-sky-100"
            >
              <button
                onClick={() => setShowBirthdayForm(false)}
                className="absolute top-4 right-4 w-8 h-8 bg-sky-50 rounded-full flex items-center justify-center hover:bg-sky-100"
              >
                <X size={16} className="text-gray-500" />
              </button>

              <div className="flex flex-col items-center text-center mb-5 mt-1">
                <div className="w-12 h-12 bg-sky-100 rounded-2xl flex items-center justify-center mb-2 text-[#0A3B82]">
                  <Gift size={24} className="text-[#00A3FF]" />
                </div>
                <h2 className="font-title font-black text-2xl text-[#0A3B82] leading-none mb-1.5">¡Celebra con Nosotros!</h2>
                <p className="text-xs text-gray-500">Regístrate y recibe una cortesía marina especial en tu mes de cumpleaños.</p>
              </div>

              {birthdaySuccess ? (
                <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl text-center text-xs font-bold border border-emerald-100">
                  🎉 ¡Muchas gracias! Tus datos han sido registrados con éxito.
                </div>
              ) : (
                <form onSubmit={handleBirthdaySubmit} className="space-y-3">
                  <div>
                    <label className="text-[10px] font-extrabold text-gray-400 uppercase ml-1">Nombre Completo</label>
                    <input 
                      required 
                      type="text" 
                      value={birthdayData.nombre} 
                      onChange={e => setBirthdayData({...birthdayData, nombre: e.target.value})} 
                      className="w-full bg-sky-50/50 border border-sky-100 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#00A3FF] transition-colors" 
                      placeholder="Ej. Juan Pérez" 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-gray-400 uppercase ml-1">Teléfono / WhatsApp</label>
                    <input 
                      required 
                      type="tel" 
                      minLength={9} 
                      maxLength={11} 
                      pattern="[0-9]*" 
                      value={birthdayData.telefono} 
                      onChange={e => {
                        const val = e.target.value.replace(/\D/g, '');
                        setBirthdayData({...birthdayData, telefono: val});
                      }} 
                      className="w-full bg-sky-50/50 border border-sky-100 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#00A3FF] transition-colors" 
                      placeholder="Ej. 987654321" 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-gray-400 uppercase ml-1">Fecha de Nacimiento</label>
                    <input 
                      required 
                      type="date" 
                      value={birthdayData.fechaNacimiento} 
                      onChange={e => setBirthdayData({...birthdayData, fechaNacimiento: e.target.value})} 
                      className="w-full bg-sky-50/50 border border-sky-100 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#00A3FF] transition-colors text-gray-700" 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-gray-400 uppercase ml-1">Distrito / Zona</label>
                    <input 
                      required 
                      type="text" 
                      value={birthdayData.distrito} 
                      onChange={e => setBirthdayData({...birthdayData, distrito: e.target.value})} 
                      className="w-full bg-sky-50/50 border border-sky-100 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#00A3FF] transition-colors" 
                      placeholder="Ej. Cajamarca Centro" 
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-gray-400 uppercase ml-1">Correo Electrónico (Opcional)</label>
                    <input 
                      type="email" 
                      value={birthdayData.correo} 
                      onChange={e => setBirthdayData({...birthdayData, correo: e.target.value})} 
                      className="w-full bg-sky-50/50 border border-sky-100 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#00A3FF] transition-colors" 
                      placeholder="correo@ejemplo.com" 
                    />
                  </div>
                  
                  <button 
                    disabled={isSubmittingBirthday} 
                    type="submit" 
                    className="w-full bg-[#0A3B82] hover:bg-[#0084D6] text-white py-3 rounded-xl font-title font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-900/20 mt-2 disabled:opacity-70 flex justify-center items-center transition-colors"
                  >
                    {isSubmittingBirthday ? <Loader2 size={18} className="animate-spin" /> : "Guardar mis Datos"}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ⭐ MODAL DE RESEÑA / CALIFICACIÓN */}
      <AnimatePresence>
        {showReviewForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowReviewForm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto border border-sky-100"
            >
              <button
                onClick={() => setShowReviewForm(false)}
                className="absolute top-4 right-4 w-8 h-8 bg-sky-50 rounded-full flex items-center justify-center hover:bg-sky-100"
              >
                <X size={16} className="text-gray-500" />
              </button>

              <div className="flex flex-col items-center text-center mb-5 mt-1">
                <div className="w-12 h-12 bg-sky-100 rounded-2xl flex items-center justify-center mb-2 text-[#0A3B82]">
                  <Star size={24} className="fill-[#0A3B82]" />
                </div>
                <h2 className="font-title font-black text-2xl text-[#0A3B82] leading-none mb-1.5">¡Tu Opinión Importa!</h2>
                <p className="text-xs text-gray-500">Ayúdanos a seguir mejorando tu experiencia en SI O NO Marino.</p>
              </div>

              {reviewSuccess ? (
                <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl text-center text-xs font-bold border border-emerald-100">
                  ⭐ ¡Muchas gracias por tu reseña!
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="bg-sky-50/60 p-3.5 rounded-2xl border border-sky-100 flex flex-col items-center">
                    <p className="text-xs font-bold text-gray-700 mb-2">Atención y Servicio</p>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button 
                          key={star} 
                          type="button" 
                          onClick={() => setReviewData({...reviewData, estrellasMozo: star})}
                          className="p-1 transition-transform hover:scale-110 active:scale-95"
                        >
                          <Star 
                            size={26} 
                            className={reviewData.estrellasMozo >= star ? "text-amber-400 fill-amber-400" : "text-gray-300"} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-sky-50/60 p-3.5 rounded-2xl border border-sky-100 flex flex-col items-center">
                    <p className="text-xs font-bold text-gray-700 mb-2">Sabor y Calidad de la Comida</p>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button 
                          key={star} 
                          type="button" 
                          onClick={() => setReviewData({...reviewData, estrellasComida: star})}
                          className="p-1 transition-transform hover:scale-110 active:scale-95"
                        >
                          <Star 
                            size={26} 
                            className={reviewData.estrellasComida >= star ? "text-amber-400 fill-amber-400" : "text-gray-300"} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold text-gray-400 uppercase ml-1">Comentario Adicional (Opcional)</label>
                    <textarea 
                      rows={3} 
                      value={reviewData.comentario} 
                      onChange={e => setReviewData({...reviewData, comentario: e.target.value})} 
                      className="w-full bg-sky-50/50 border border-sky-100 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#00A3FF] transition-colors resize-none mt-1" 
                      placeholder="¿Qué fue lo que más te gustó o qué podemos mejorar?" 
                    />
                  </div>
                  
                  <button 
                    disabled={isSubmittingReview} 
                    type="submit" 
                    className="w-full bg-[#0A3B82] hover:bg-[#0084D6] text-white py-3 rounded-xl font-title font-bold text-xs uppercase tracking-wider shadow-md shadow-blue-900/20 mt-1 disabled:opacity-70 flex justify-center items-center transition-colors"
                  >
                    {isSubmittingReview ? <Loader2 size={18} className="animate-spin" /> : "Enviar Reseña"}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
