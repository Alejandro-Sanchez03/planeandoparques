// ─────────────────────────────────────────────────────────────
//  CONFIGURACIÓN DE LA WEB: el único archivo que hay que tocar
//  para pasar de GitHub Pages al dominio propio.
// ─────────────────────────────────────────────────────────────
export const configuracion = {
  nombre: 'Planeando Parques',
  eslogan: 'Calcula cuánto cuesta tu día de parque',

  // Tu nombre de usuario de GitHub y el nombre del repositorio.
  usuarioGithub: 'Alejandro-Sanchez03',
  repositorio: 'planeandoparques',

  // Dominio propio. Vacío ('') para volver a la dirección de GitHub Pages.
  dominio: 'planeandoparques.es',

  // Google no muestra la web mientras diga false.
  // Cámbialo a true cuando los textos legales estén completos y revisados.
  visibleEnGoogle: false,

  // Tus datos para las páginas legales. Escríbelos aquí una sola vez.
  // Lo que siga diciendo [COMPLETAR] se verá resaltado en la web.
  titular: {
    nombre: '[COMPLETAR: tu nombre y apellidos o empresa]',
    nif: '[COMPLETAR: tu NIF]',
    direccion: '[COMPLETAR: tu dirección]',
    email: 'planeandoparques@gmail.com',
  },
};

// A partir de aquí todo se calcula solo. No hace falta tocarlo.
export const tieneDominio = configuracion.dominio !== '';
// En GitHub, el usuario se detecta solo.
const usuario = process.env.GITHUB_REPOSITORY_OWNER || configuracion.usuarioGithub;
export const origen = tieneDominio
  ? `https://${configuracion.dominio}`
  : `https://${usuario.toLowerCase()}.github.io`;
export const base = tieneDominio ? '/' : `/${configuracion.repositorio}/`;
