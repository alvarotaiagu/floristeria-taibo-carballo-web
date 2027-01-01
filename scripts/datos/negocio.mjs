// Datos reales de la floristería. Fuente: taibo.es, su ficha de Google y Páxinas Galegas (1-1-2027).
export const PUBLICADA = false;                 // true solo al pasarla a taibo.es: quita el noindex
// mientras es maqueta apunta a Pages: así el enlace sale con su foto por WhatsApp
export const WEB = PUBLICADA ? 'https://taibo.es/' : 'https://alvarotaiagu.github.io/floristeria-taibo-carballo-web/';
export const N = {
  nombre: 'Floristería Taibo', calle: 'Rúa Buenos Aires, 4', cp: '15100', ciudad: 'Carballo', provincia: 'A Coruña',
  tel: '981 75 69 49', telEnlace: '+34981756949', wa: '34615425617', waVer: '615 42 56 17',
  correo: 'admin@taibo.es', nif: '52434602F', instagram: 'https://www.instagram.com/floreria_taibo/',
  nota: '4,6', resenas: 127, lat: 43.2137013, lon: -8.6943594,
};
// minutos desde medianoche; 0 = domingo
export const HORARIO = { 0: [[600, 840]], 1: [[600, 840], [990, 1230]], 2: [[600, 840], [990, 1230]], 3: [[600, 840], [990, 1230]], 4: [[600, 840], [990, 1230]], 5: [[600, 840], [990, 1230]], 6: [[600, 840]] };
// todos hechos por ella y publicados en su Instagram en 2021
export const RAMOS = [
  { id: 'kraft', t: 'Rosas y paniculata en papel kraft', alt: 'Ramo de rosas claras, alstroemerias moradas y paniculata fucsia envuelto en papel kraft' },
  { id: 'tulipanes', t: 'Centro de tulipanes naranjas', alt: 'Centro de tulipanes naranjas y amarillos con lazo de yute, en una caja clara' },
  { id: 'rojas', t: 'Centro de rosas rojas', alt: 'Centro de rosas rojas con paniculata roja y verde, en una caja estampada' },
  { id: 'margaritas', t: 'Margaritas, iris y lirios', alt: 'Ramo de margaritas blancas, iris azules, lirios y flores naranjas', ancha: true },
  { id: 'amarillas', t: 'Rosas amarillas y eucalipto', alt: 'Ramo de rosas amarillas con eucalipto, helecho y florecitas amarillas' },
  { id: 'gerbera', t: 'Gerbera, rosas blancas y lila', alt: 'Centro con una gerbera naranja, rosas blancas y flores moradas' },
  { id: 'rosas', t: 'Rosas rosas con esparraguera', alt: 'Ramo de rosas rosas y alstroemerias con esparraguera y helecho, sobre fondo oscuro' },
  { id: 'verde', t: 'Crisantemos verdes y rosas', alt: 'Ramo redondo de crisantemos verdes, rosas y paniculata blanca' },
  { id: 'tulirosas', t: 'Rosas, tulipanes y tarjeta', alt: 'Centro de rosas rojas y tulipanes con una tarjeta entre las flores' },
];
export const PLANTAS = [
  { id: 'sansevieria', t: 'Lengua de suegra', alt: 'Dos sansevierias en maceta sobre una mesa', luz: 'Aguanta con poca', agua: 'Cada dos o tres semanas', casa: 'Mejor lejos de perros y gatos', va: 'sombra olvido' },
  { id: 'orquidea', t: 'Orquídea', alt: 'Flor de orquídea rosa de cerca', luz: 'Mucha, sin sol directo', agua: 'Una vez por semana, sin encharcar', casa: 'Compatible con perros y gatos', va: 'animales' },
  { id: 'anturio', t: 'Anturio rojo', alt: 'Anturio de flores rojas brillantes entre hojas verdes', luz: 'Buena, sin sol directo', agua: 'Una vez por semana', casa: 'Mejor lejos de perros y gatos', va: '' },
  { id: 'guzmania', t: 'Guzmania', alt: 'Guzmania con la flor naranja en el centro de las hojas', luz: 'Buena, sin sol directo', agua: 'Un poco en el centro de las hojas', casa: 'Compatible con perros y gatos', va: 'animales' },
  { id: 'cactus', t: 'Cactus', alt: 'Cactus redondo en una maceta de piedra', luz: 'Toda la que puedas', agua: 'Una vez al mes, menos en invierno', casa: 'Cuidado con las espinas', va: 'olvido' },
  { id: 'dieffenbachia', t: 'Dieffenbachia', alt: 'Dieffenbachia de hojas verdes y claras en maceta blanca', luz: 'Se conforma con poca', agua: 'Una vez por semana', casa: 'Mejor lejos de perros y gatos', va: 'sombra' },
];
