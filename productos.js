// Para agregar un recomendado: copia un bloque { ... }, y cambia los datos.
// tienda: "guate", "farmasi", "temu" o "shein" (el tono sale solo cuando hay productos de esa tienda)
// foto:   "fotos/nombre.jpg" (si se deja vacía, sale el dibujo)
// dibujo: "tubo", "gotero", "paleta", "bolso", "collar", "delineador", "tarro", "set", "polvo", "barra", "estuche", "organizador", "brochas", "pantalon" o "guantes"
// link:   si se deja vacío, el botón dice "Link pendiente"
// Al publicar los reales, pon EJEMPLO en false para quitar el aviso.
const EJEMPLO = false;

const TIENDAS = {
  guate: "Skincare en Guate",
  farmasi: "Farmasi",
  temu: "Temu",
  shein: "Shein"
};

// Tienda que se muestra junto a cada producto, con su Instagram
const INSTAGRAM = {
  guate: { nombre: "Yumago Kmart", usuario: "yumagokmart" },
  farmasi: { nombre: "Mel Beauty", usuario: "melbeauty.gt" }
};

const PRODUCTOS = [
  { nombre: "Crema Relief 345 de Dr. Althea", nota: "Se ha vuelto de mis favoritos porque me deja la piel limpia de granos, hidratada y con efecto glass skin.", tienda: "guate", foto: "", dibujo: "tubo", link: "https://yumagokmart.com/tienda/crema-relief-345-de-dr-althea-50ml/" },
  { nombre: "Sérum de ácido azelaico de Nineless", nota: "Me ayudó a reducir el acné y controlar la grasa de la piel.", tienda: "guate", foto: "", dibujo: "gotero", link: "https://yumagokmart.com/tienda/disponible-15-de-diciembre-serum-acido-azeclaico-de-nineless/" },
  { nombre: "Fresh Green Rice Mochi Cleanser de Arencia", nota: "Mi limpiador favorito: desde que lo descubrí no dejo de usarlo. Limpia profundo y controla la grasa de la piel sin resecarla.", tienda: "guate", foto: "", dibujo: "tarro", link: "https://yumagokmart.com/tienda/arencia-fresh-green-rice-mochi-cleanser-120-g/" },
  { nombre: "Tea Tree System de Dr. C. Tuna", nota: "Probé el sistema completo y ayudó a descongestionar mi piel, secando cada granito y cuidando la barrera cutánea.", tienda: "farmasi", foto: "", dibujo: "set", link: "https://www.farmasius.com/melanieortegagt/product-detail/dr-c-tuna-tea-tree-system?pid=PK93367" },
  { nombre: "Beauty Booster Collagen sin sabor", nota: "Incluir colágeno en mi rutina me revitalizó la piel, el pelo y las uñas.", tienda: "farmasi", foto: "", dibujo: "polvo", link: "https://www.farmasius.com/melanieortegagt/product-detail/beauty-booster-collagen-unflavored-250gr?pid=1001139" },
  { nombre: "Creamy Stick Blush, tono Joy", nota: "Amo usar la barrita de blush todos los días, no importa si me maquillo o no. Me deja un efecto de piel hidratada.", tienda: "farmasi", foto: "", dibujo: "barra", link: "https://www.farmasius.com/melanieortegagt/product-detail/creamy-stick-blush-joy?pid=1001705" },
  { nombre: "Funda con ondas para iPhone", nota: "Mi case favorito. Es la borgoña, me gustó el color y la textura.", tienda: "temu", foto: "", dibujo: "estuche", link: "https://share.temu.com/tcwfPdTLedA" },
  { nombre: "Organizador giratorio de maquillaje", nota: "Mis brochas ahora están organizadas.", tienda: "temu", foto: "", dibujo: "organizador", link: "https://share.temu.com/yINO8lOxQRA" },
  { nombre: "Set de brochas de maquillaje", nota: "Amé la calidad.", tienda: "temu", foto: "", dibujo: "brochas", link: "https://share.temu.com/mrH5amTjBAA" },
  { nombre: "Pantalón holgado de rayas SHEIN BAE", nota: "Cómodos, lindos y re bien para tallas petite.", tienda: "shein", foto: "", dibujo: "pantalon", link: "https://onelink.shein.com/65/6couxqg3l20p?shc=2_RzrccWv8vNL" },
  { nombre: "Guantes de gym GOUNOD", nota: "Cuidar mis manos en el gym también era importante.", tienda: "shein", foto: "", dibujo: "guantes", link: "https://onelink.shein.com/65/6couzbo09e76?shc=2_RzrcFgtrce4" }
];
