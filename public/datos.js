// DATOS DE PRUEBA. Más adelante este archivo se reemplaza por Supabase.
// precio: un número (por ejemplo 8000) o null si todavía no está definido.
// disponible: false oculta el producto de la carta y del pedido.
const CATEGORIAS = [
  { id: 'hamburguesas', nombre: 'Hamburguesas', foto: 'public/images/imgsCategoria/hamburguesa.PNG' },
  { id: 'lomitos', nombre: 'Lomitos', foto: 'public/images/imgsCategoria/Lomito.png' },
  { id: 'panchos', nombre: 'Panchos', foto: 'public/images/Logo.png' },
  { id: 'pizzas', nombre: 'Pizzas', foto: 'public/images/Logo.png' },
  { id: 'sanguches', nombre: 'Sánguches', foto: 'public/images/Logo.png' },
  { id: 'empanadas', nombre: 'Empanadas', foto: 'public/images/imgsCategoria/Empanadas.png' },
  { id: 'bebidas', nombre: 'Bebidas', foto: 'public/images/imgsCategoria/CocaCola.png' }
];

const PRODUCTOS = [
  { id: 'hamburguesa', categoria: 'hamburguesas', nombre: 'Hamburguesa', descripcion: 'Descripción a completar', precio: null, foto: 'public/images/imgsCategoria/hamburguesa.PNG', disponible: true },
  { id: 'lomito', categoria: 'lomitos', nombre: 'Lomito', descripcion: 'Descripción a completar', precio: null, foto: 'public/images/imgsCategoria/Lomito.png', disponible: true },
  { id: 'pancho', categoria: 'panchos', nombre: 'Pancho', descripcion: 'Descripción a completar', precio: null, foto: '', disponible: true },
  { id: 'pizza', categoria: 'pizzas', nombre: 'Pizza', descripcion: 'Descripción a completar', precio: null, foto: '', disponible: true },
  { id: 'milanesa', categoria: 'sanguches', nombre: 'Sánguche de milanesa', descripcion: 'Descripción a completar', precio: null, foto: '', disponible: true },
  { id: 'empanada', categoria: 'empanadas', nombre: 'Empanada', descripcion: 'Descripción a completar', precio: null, foto: 'public/images/imgsCategoria/Empanadas.png', disponible: true },
  { id: 'gaseosa', categoria: 'bebidas', nombre: 'Gaseosa', descripcion: 'Descripción a completar', precio: null, foto: 'public/images/imgsCategoria/CocaCola.png', disponible: true }
];
