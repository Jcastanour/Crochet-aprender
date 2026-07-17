/* ============================================================
   data.js — Currículo de crochet (niveles, lecciones, retos)
   Cada lección enlaza a un VIDEO de YouTube gratis, específico
   y verificado (existe y es incrustable). Todo el contenido es free.
   ============================================================ */

const V = (id) => `https://www.youtube.com/watch?v=${id}`;

const CURRICULUM = [
  {
    id: "n0",
    titulo: "Fundamentos",
    lema: "Antes del primer punto",
    color: "mango",
    sticker: "🧶",
    lecciones: [
      { id: "n0l1", titulo: "Materiales", desc: "Agujas, hilos y calibres. Qué comprar para empezar sin gastar de más.", video: V("9uOmOGLQZ9U") },
      { id: "n0l2", titulo: "Cómo sostener aguja e hilo", desc: "La postura y la tensión correcta del hilo. La base de todo.", video: V("4wZS3_f6stE") },
      { id: "n0l3", titulo: "Nudo corredizo", desc: "El primer nudo con el que arranca cualquier tejido.", video: V("6KDnhkpth58") },
    ],
    reto: { id: "n0r", titulo: "Reto: domina la tensión", desc: "Practica el nudo corredizo y 20 lazadas hasta que el hilo corra parejo entre tus dedos." },
  },
  {
    id: "n1",
    titulo: "Puntos básicos",
    lema: "Tus primeras cadenas",
    color: "lima",
    sticker: "⛓️",
    lecciones: [
      { id: "n1l1", titulo: "Cadeneta", desc: "La cadena base sobre la que se teje casi todo.", video: V("l9cFvtXH5Bo") },
      { id: "n1l2", titulo: "Punto deslizado", desc: "El punto más bajo, para unir y rematar.", video: V("Gsy3XPbb6zM") },
      { id: "n1l3", titulo: "Punto bajo", desc: "El punto más usado. Firme y parejo.", video: V("KHxUbnyuavg") },
    ],
    reto: { id: "n1r", titulo: "Reto: tu primer cuadrado", desc: "Teje un cuadrado de 15 x 15 puntos bajos. Fíjate que los bordes queden rectos." },
  },
  {
    id: "n2",
    titulo: "Más puntos",
    lema: "Altura y forma",
    color: "cielo",
    sticker: "🪢",
    lecciones: [
      { id: "n2l1", titulo: "Medio punto alto", desc: "Un poco más alto que el punto bajo.", video: V("nXtWMlcEhFY") },
      { id: "n2l2", titulo: "Punto alto (vareta)", desc: "El punto alto clásico, tejidos más aireados y rápidos.", video: V("fppVmG-oWoE") },
      { id: "n2l3", titulo: "Aumentos y disminuciones", desc: "Dar forma: crecer y decrecer el tejido.", video: V("J8L-5GVysWk") },
    ],
    reto: { id: "n2r", titulo: "Reto: dale forma", desc: "Teje un triángulo usando disminuciones en cada vuelta." },
  },
  {
    id: "n3",
    titulo: "Tejer en redondo",
    lema: "Tu primer producto vendible",
    color: "uva",
    sticker: "🍩",
    lecciones: [
      { id: "n3l1", titulo: "Anillo mágico", desc: "El inicio para tejer en círculo sin hueco en el centro.", video: V("QqKZLDk-4OY") },
      { id: "n3l2", titulo: "Tejer en espiral", desc: "Cómo seguir en redondo sin perder la cuenta.", video: V("t4I94WjF-bM") },
      { id: "n3l3", titulo: "Proyecto: scrunchie", desc: "Un accesorio rápido, barato y de alta ganancia.", video: V("4S1Sm7eyF5U") },
    ],
    reto: { id: "n3r", titulo: "Reto: primer scrunchie", desc: "Termina un scrunchie completo. ¡Este ya lo puedes vender o regalar!" },
  },
  {
    id: "n4",
    titulo: "Primer bolso",
    lema: "Ticket alto y tendencia",
    color: "rosa",
    sticker: "👜",
    lecciones: [
      { id: "n4l1", titulo: "Base del bolso", desc: "Tejer una base firme, ovalada o redonda.", video: V("T9GSFolHlYE") },
      { id: "n4l2", titulo: "Cuerpo y asas", desc: "Subir las paredes y rematar con asas resistentes.", video: V("gnKuhjA1uhE") },
    ],
    reto: { id: "n4r", titulo: "Reto: bolso pequeño", desc: "Teje un bolso pequeño terminado. Foto con buena luz para tu catálogo." },
  },
  {
    id: "n5",
    titulo: "Top de red",
    lema: "Prenda de moda 2026",
    color: "coral",
    sticker: "👚",
    lecciones: [
      { id: "n5l1", titulo: "Punto calado / red", desc: "El punto abierto tipo malla, tendencia fuerte este año.", video: V("sfuWWzWqYd4") },
      { id: "n5l2", titulo: "Ensamble de la prenda", desc: "Unir las piezas y ajustar el talle.", video: V("7XIdo3vXf4Q") },
    ],
    reto: { id: "n5r", titulo: "Reto: tu prenda", desc: "Teje un top o cárdigan de red. ¡Tu pieza estrella para vender!" },
  },
];

/* Cursos completos GRATIS (bonus) — playlists verificadas */
const CURSOS = [
  { nombre: "Curso GRATIS de crochet para principiantes", detalle: "Playlist completa desde cero, paso a paso.", url: "https://www.youtube.com/playlist?list=PLbTB4W7QBJzDl6Z3POMp6O2rsiYf572h6" },
  { nombre: "Curso Básico de Crochet (por clases)", detalle: "Serie ordenada: nudo, cadenas, puntos, aumentos y más.", url: "https://www.youtube.com/playlist?list=PL2te6ntc99jG02WFC-q0OEwY3YqHWkbTY" },
];

/* Recursos locales de Medellín (insumos + talleres) */
const RECURSOS = {
  insumos: [
    { nombre: "Central de Hilos", detalle: "8 puntos (Bello, Sabaneta). Buen precio.", url: "https://www.centraldehilos.com/lanas" },
    { nombre: "Mi Lanería", detalle: "Hilos para crochet, amigurumi, trapillo. Envíos.", url: "https://www.milaneria.com/" },
    { nombre: "Crochetteando", detalle: "Online: lanas, agujas, ojos de amigurumi.", url: "https://www.crochetteando.com/" },
  ],
  talleres: [
    { nombre: "Crochetos (Lupita)", detalle: "Clases centro de Medellín. Tienen clase de prueba.", url: "https://www.crochetos.com/" },
    { nombre: "Almadeja", detalle: "Grupos de máx. 5, ritmo propio, centro.", url: "https://www.google.com/search?q=Almadeja+taller+crochet+Medell%C3%ADn" },
    { nombre: "Comfenalco · Punto a Punto", detalle: "Taller de iniciación, Av. La Playa.", url: "https://www.google.com/search?q=Comfenalco+Antioquia+taller+crochet+Punto+a+Punto" },
  ],
};

/* Niveles de tejedora según XP */
const RANGOS = [
  { min: 0, nombre: "Novata del hilo" },
  { min: 60, nombre: "Aprendiz" },
  { min: 160, nombre: "Tejedora" },
  { min: 320, nombre: "Maestra del hilo" },
];

const XP_LECCION = 10;
const XP_RETO = 50;
