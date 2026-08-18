# Prototipo Zip Car

Prototipo web de la plataforma Zip Car, hecho para la **actividad 5 del Taller #001** de
Diseño de Software I (NRC 2429) — Universidad del Norte.

**Autores**: Samuel Vásquez · María Alejandra Lobo

---

## Qué es y qué no es

**Es** un prototipo navegable: recorre de principio a fin el flujo que describe el
enunciado y calcula de verdad tarifas, descuentos y cargos por retraso.

**No es** la aplicación. No tiene servidor, ni base de datos, ni autenticación real, ni
cobros reales. Los datos son de ejemplo y **no se guardan**: al recargar la página, el
recorrido empieza de cero. Es lo que en el curso se entiende por prototipo — *un sistema
que funciona parcialmente y que se puede desechar*.

## Cómo abrirlo

**Doble clic en `index.html`.** No hay que instalar nada, ni compilar, ni levantar un
servidor, ni tener conexión a internet.

### Atajos útiles

| URL | Qué hace |
|---|---|
| `index.html` | Recorrido normal, desde cero |
| `index.html?demo=1` | Precarga una cuenta verificada, la ZipCard activa y una renta en curso |
| `index.html#explorar` | Abre directamente esa pantalla |
| `index.html?demo=1&idioma=en&moneda=EUR` | Arranca en inglés y con precios en euros |

## Qué requisito cubre cada pantalla

| Pantalla | Requisito del enunciado |
|---|---|
| Inicio | — (entrada al recorrido) |
| Crear cuenta | **RF1** Gestionar las cuentas de usuario |
| ↳ verificación de licencia dentro de esa pantalla | **RF4** Verificación en línea de la licencia de tránsito |
| ↳ emisión de la ZipCard al aprobarse la cuenta | **RF5** Entregar una ZipCar (IoT) |
| Planes | **RF2** Ver los planes de renta de autos |
| Explorar | **RF3** Explorar autos y precios de renta |
| Detalle y reserva | Descripción del caso: *consultar, rentar* |
| Pago | Descripción del caso: *pagar* · requisito de plataforma de pagos de un tercero |
| Mis rentas → devolución | **RF8** Retornar el carro a tiempo, con el cargo de 10 USD por hora o fracción |
| Mi ZipCard | **RF5** Estado y activación de la tarjeta |
| Reportar | **RF6** Novedades del automóvil · **RF7** Incidentes al *help desk* |

**Requisitos de usabilidad**, que se prueban con los selectores de la barra superior:
**multilenguaje** (español / inglés) y **multimoneda** (USD / COP / EUR, con conversión
real de todos los importes).

## Correspondencia con el modelo de requerimientos

Cada pantalla es un caso de uso de la actividad 4. Los casos derivados no tienen pantalla
propia: viven dentro de la de su caso base, igual que en el modelo.

- `Verificar licencia de tránsito` y `Entregar ZipCard` ocurren dentro de **Crear cuenta**.
- `Explorar autos y precios` se alcanza desde **Planes**.
- `Pagar renta` es un paso dentro de **Rentar vehículo**.
- `Calcular cargo por retraso` aparece dentro de **Devolver vehículo**, solo si hay retraso.
- `Reportar incidente al help desk` es una opción dentro de **Reportar**.

## Estructura

```
index.html     una sola página; cada pantalla es una <section> que se muestra u oculta
estilos.css    toda la presentación
datos.js       datos de ejemplo y textos en los dos idiomas
app.js         estado, navegación y cálculos
```

`datos.js` se carga **antes** que `app.js`; al revés, el prototipo no arranca.

## Reglas de negocio implementadas

- **Tarifa** = tarifa diaria del auto × días de renta.
- **Descuento** según el plan de membresía: Básico 0 %, Plus 10 %, Premium 20 %.
- **Cargo por retraso** = 10 USD × horas de retraso, **redondeando la fracción hacia
  arriba**, tal como dice el enunciado. Se calcula contra la fecha de fin de la renta.
- **Conversión de moneda**: los precios se guardan en USD y se convierten al mostrarlos.

## Hecho con

HTML, CSS y JavaScript, sin *frameworks* ni dependencias. El código se generó con
**Claude**, una de las herramientas que el enunciado admite para esta actividad.
