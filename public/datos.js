// DATOS DE PRUEBA. Más adelante este archivo se reemplaza por Supabase.
// LOS PRECIOS SON INVENTADOS: cargar los reales antes de publicar.
// precio: un número (por ejemplo 8000) o null si todavía no está definido.
// disponible: false oculta el producto de la carta y del pedido.
// extras: precio 0 significa sin cargo.
const EXTRAS = [
  { id: 'tomate', nombre: 'Tomate', precio: 0 },
  { id: 'cebolla', nombre: 'Cebolla', precio: 0 },
  { id: 'panceta', nombre: 'Panceta', precio: 1500 },
  { id: 'lechuga', nombre: 'Lechuga', precio: 0 }
];
const TODOS_LOS_EXTRAS = EXTRAS.map((e) => e.id);

const CATEGORIAS = [
  { id: 'hamburguesas', nombre: 'Hamburguesas', foto: 'public/images/imgsCategoria/hamburguesa.PNG', extras: TODOS_LOS_EXTRAS },
  { id: 'lomitos', nombre: 'Lomitos', foto: 'public/images/imgsCategoria/Lomito.png', extras: TODOS_LOS_EXTRAS },
  { id: 'panchos', nombre: 'Panchos', foto: 'public/images/Logo.png', extras: [] },
  { id: 'pizzas', nombre: 'Pizzas', foto: 'public/images/Logo.png', extras: [] },
  { id: 'sanguches', nombre: 'Sánguches', foto: 'public/images/Logo.png', extras: TODOS_LOS_EXTRAS },
  { id: 'empanadas', nombre: 'Empanadas', foto: 'public/images/imgsCategoria/Empanadas.png', extras: [] },
  { id: 'bebidas', nombre: 'Bebidas', foto: 'public/images/imgsCategoria/CocaCola.png', extras: [] }
];

const PRODUCTOS = [
  { id: 'hamburguesa', categoria: 'hamburguesas', nombre: 'Hamburguesa', descripcion: 'Descripción a completar', precio: 9000, foto: 'public/images/imgsCategoria/hamburguesa.PNG', disponible: true },
  { id: 'lomito', categoria: 'lomitos', nombre: 'Lomito', descripcion: 'Descripción a completar', precio: 12000, foto: 'public/images/imgsCategoria/Lomito.png', disponible: true },
  { id: 'pancho', categoria: 'panchos', nombre: 'Pancho', descripcion: 'Descripción a completar', precio: 3500, foto: '', disponible: true },
  { id: 'pizza', categoria: 'pizzas', nombre: 'Pizza', descripcion: 'Descripción a completar', precio: 11000, foto: '', disponible: true },
  { id: 'milanesa', categoria: 'sanguches', nombre: 'Sánguche de milanesa', descripcion: 'Descripción a completar', precio: 10000, foto: '', disponible: true },
  { id: 'empanada', categoria: 'empanadas', nombre: 'Empanada', descripcion: 'Descripción a completar', precio: 1500, foto: 'public/images/imgsCategoria/Empanadas.png', disponible: true },
  { id: 'gaseosa', categoria: 'bebidas', nombre: 'Gaseosa', descripcion: 'Descripción a completar', precio: 3000, foto: 'public/images/imgsCategoria/CocaCola.png', disponible: true }
];
