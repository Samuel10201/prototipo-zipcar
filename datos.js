/* datos.js — Datos de ejemplo y textos del prototipo Zip Car.
   Nada de esto viene de una base de datos: es un prototipo. Los textos visibles
   viven aquí y no en la lógica porque el enunciado exige multilenguaje, y los
   importes se guardan en USD porque exige multimoneda. */

/* --- Planes de renta (RF2) ------------------------------------------------ */
const PLANES = [
  { id: 'basico',  cuotaMensual: 7,  descuento: 0.00 },
  { id: 'plus',    cuotaMensual: 15, descuento: 0.10 },
  { id: 'premium', cuotaMensual: 29, descuento: 0.20 }
];

/* --- Parqueaderos habilitados de la ciudad -------------------------------- */
const PARQUEADEROS = ['norte', 'centro', 'sur', 'aero'];

/* --- Flota (RF3) ---------------------------------------------------------- */
const AUTOS = [
  { id: 'A-104', modelo: 'Renault Logan',   tipo: 'sedan',     parqueadero: 'norte',  tarifaDia: 38, combustible: 82 },
  { id: 'A-118', modelo: 'Mazda 3',         tipo: 'sedan',     parqueadero: 'centro', tarifaDia: 52, combustible: 64 },
  { id: 'A-203', modelo: 'Chevrolet Onix',  tipo: 'hatchback', parqueadero: 'centro', tarifaDia: 34, combustible: 95 },
  { id: 'A-310', modelo: 'Toyota Corolla',  tipo: 'sedan',     parqueadero: 'sur',    tarifaDia: 58, combustible: 71 },
  { id: 'A-402', modelo: 'Kia Sportage',    tipo: 'suv',       parqueadero: 'aero',   tarifaDia: 74, combustible: 88 },
  { id: 'A-415', modelo: 'Renault Duster',  tipo: 'suv',       parqueadero: 'norte',  tarifaDia: 69, combustible: 45 }
];

/* --- Monedas (requisito de usabilidad: multimoneda) -----------------------
   Los precios se guardan en USD y se convierten al mostrarlos. */
const MONEDAS = {
  USD: { simbolo: 'US$', tasa: 1,    decimales: 2 },
  COP: { simbolo: '$',   tasa: 4100, decimales: 0 },
  EUR: { simbolo: 'EUR ', tasa: 0.92, decimales: 2 }
};

/* Regla literal del enunciado: por cada hora de retardo o fracción, 10 USD. */
const CARGO_HORA_RETRASO = 10;

/* --- Textos (requisito de usabilidad: multilenguaje) ---------------------- */
const TEXTOS = {
  es: {
    prototipo: 'Prototipo',
    navInicio: 'Inicio', navPlanes: 'Planes', navExplorar: 'Explorar',
    navRentas: 'Mis rentas', navZipcard: 'Mi ZipCard', navReportar: 'Reportar',
    heroTitulo: 'Renta un auto por días, sin papeleo',
    heroBajada: 'Autos repartidos por la ciudad. Los abres con tu ZipCard y los devuelves en el parqueadero que te quede mejor.',
    heroBoton: 'Crear cuenta', heroBoton2: 'Ver planes',
    pasosTitulo: 'Cómo funciona',
    paso1: 'Elige tu plan', paso1d: 'Desde US$7 al mes.',
    paso2: 'Verificamos tu licencia', paso2d: 'En línea, normalmente un día hábil.',
    paso3: 'Recibe tu ZipCard', paso3d: 'Con ella abres cualquier auto de la flota.',
    cuentaTitulo: 'Crear cuenta',
    cuentaBajada: 'Necesitas 21 años o más (18 si eres estudiante) y licencia de conducción vigente.',
    campoNombre: 'Nombre completo', campoCorreo: 'Correo', campoLicencia: 'Número de licencia',
    campoEstudiante: 'Soy estudiante', campoPlan: 'Plan de membresía',
    botonVerificar: 'Verificar licencia y crear cuenta',
    verificando: 'Verificando la licencia con el servicio de tránsito…',
    verificadaOk: 'Licencia verificada. Cuenta creada.',
    verificadaMal: 'La licencia no pudo verificarse. Debe tener al menos 6 caracteres.',
    zipcardEnCamino: 'Tu ZipCard fue solicitada y llega en 3 a 7 días.',
    planesTitulo: 'Planes de renta',
    planesBajada: 'La cuota mensual da acceso a la flota; el uso del auto se cobra aparte.',
    porMes: 'al mes', sinDescuento: 'Tarifa plena', conDescuento: 'de descuento por día',
    elegirPlan: 'Elegir este plan', planActual: 'Plan actual',
    explorarTitulo: 'Explorar autos y precios',
    filtroZona: 'Parqueadero', filtroTipo: 'Tipo', filtroTodos: 'Todos',
    porDia: 'por día', verDetalle: 'Ver y reservar', combustible: 'Combustible',
    detalleTitulo: 'Reservar', fechaInicio: 'Fecha de inicio', fechaFin: 'Fecha de fin',
    resumen: 'Resumen', dias: 'días', subtotal: 'Subtotal', descuentoPlan: 'Descuento del plan',
    total: 'Total', botonReservar: 'Continuar al pago',
    politicas: 'Políticas de uso y entrega',
    politica1: 'Devuelve el auto en cualquier parqueadero habilitado.',
    politica2: 'Cada hora o fracción de retraso cuesta US$10.',
    politica3: 'Reporta cualquier novedad antes de terminar la renta.',
    pagoTitulo: 'Pago',
    pagoBajada: 'El cobro lo procesa una pasarela externa. Zip Car no almacena tu tarjeta.',
    pagoTarjeta: 'Número de tarjeta', pagoVence: 'Vence', pagoCvv: 'CVV',
    pagoBoton: 'Pagar', pagoProcesando: 'Contactando la pasarela de pagos…',
    pagoOk: 'Pago aprobado. La renta está activa.',
    rentasTitulo: 'Mis rentas', sinRentas: 'Todavía no tienes rentas.',
    activa: 'Activa', cerrada: 'Cerrada', devolver: 'Devolver vehículo',
    devolverEn: 'Devolver en', horasRetraso: 'Horas de retraso',
    cargoRetraso: 'Cargo por retraso', totalFinal: 'Total final',
    confirmarDevolucion: 'Confirmar devolución', devuelto: 'Vehículo devuelto',
    zipcardTitulo: 'Mi ZipCard', zipcardBajada: 'La tarjeta con la que abres los autos.',
    zipcardEstado: 'Estado', zipcardSolicitada: 'Solicitada', zipcardActiva: 'Activa',
    zipcardActivar: 'Activar ZipCard', zipcardNumero: 'Número',
    reportarTitulo: 'Reportar', reportarBajada: 'Cuéntanos qué pasó con el vehículo.',
    tipoReporte: 'Tipo', tipoNovedad: 'Novedad (avería, combustible)',
    tipoIncidente: 'Incidente (choque)', reporteAuto: 'Vehículo',
    reporteDetalle: 'Descripción', reporteBoton: 'Enviar reporte',
    reporteOkNovedad: 'Novedad registrada. Gracias por avisar.',
    reporteOkIncidente: 'Incidente enviado al help desk. Te contactarán.',
    reportesPrevios: 'Reportes enviados',
    sinCuenta: 'Necesitas una cuenta para esto.', irACrear: 'Crear cuenta',
    aviso: 'Prototipo del Taller #001 — Diseño de Software I. Datos de ejemplo; nada se guarda.'
  },
  en: {
    prototipo: 'Prototype',
    navInicio: 'Home', navPlanes: 'Plans', navExplorar: 'Browse',
    navRentas: 'My rentals', navZipcard: 'My ZipCard', navReportar: 'Report',
    heroTitulo: 'Rent a car by the day, no paperwork',
    heroBajada: 'Cars parked across the city. Unlock them with your ZipCard and drop them at whichever lot suits you.',
    heroBoton: 'Create account', heroBoton2: 'See plans',
    pasosTitulo: 'How it works',
    paso1: 'Pick a plan', paso1d: 'From US$7 a month.',
    paso2: 'We verify your license', paso2d: 'Online, usually one business day.',
    paso3: 'Get your ZipCard', paso3d: 'It unlocks any car in the fleet.',
    cuentaTitulo: 'Create account',
    cuentaBajada: 'You must be 21 or older (18 if a student) and hold a valid driver license.',
    campoNombre: 'Full name', campoCorreo: 'Email', campoLicencia: 'License number',
    campoEstudiante: 'I am a student', campoPlan: 'Membership plan',
    botonVerificar: 'Verify license and create account',
    verificando: 'Verifying the license with the transit service…',
    verificadaOk: 'License verified. Account created.',
    verificadaMal: 'The license could not be verified. It needs at least 6 characters.',
    zipcardEnCamino: 'Your ZipCard was requested and arrives in 3 to 7 days.',
    planesTitulo: 'Rental plans',
    planesBajada: 'The monthly fee gives access to the fleet; car usage is charged separately.',
    porMes: 'per month', sinDescuento: 'Full rate', conDescuento: 'off per day',
    elegirPlan: 'Choose this plan', planActual: 'Current plan',
    explorarTitulo: 'Browse cars and prices',
    filtroZona: 'Parking lot', filtroTipo: 'Type', filtroTodos: 'All',
    porDia: 'per day', verDetalle: 'View and book', combustible: 'Fuel',
    detalleTitulo: 'Book', fechaInicio: 'Start date', fechaFin: 'End date',
    resumen: 'Summary', dias: 'days', subtotal: 'Subtotal', descuentoPlan: 'Plan discount',
    total: 'Total', botonReservar: 'Continue to payment',
    politicas: 'Use and return policies',
    politica1: 'Return the car to any enabled parking lot.',
    politica2: 'Every hour or part of an hour late costs US$10.',
    politica3: 'Report any issue before ending the rental.',
    pagoTitulo: 'Payment',
    pagoBajada: 'An external gateway processes the charge. Zip Car does not store your card.',
    pagoTarjeta: 'Card number', pagoVence: 'Expires', pagoCvv: 'CVV',
    pagoBoton: 'Pay', pagoProcesando: 'Contacting the payment gateway…',
    pagoOk: 'Payment approved. The rental is active.',
    rentasTitulo: 'My rentals', sinRentas: 'You have no rentals yet.',
    activa: 'Active', cerrada: 'Closed', devolver: 'Return vehicle',
    devolverEn: 'Return at', horasRetraso: 'Hours late',
    cargoRetraso: 'Late charge', totalFinal: 'Final total',
    confirmarDevolucion: 'Confirm return', devuelto: 'Vehicle returned',
    zipcardTitulo: 'My ZipCard', zipcardBajada: 'The card that unlocks the cars.',
    zipcardEstado: 'Status', zipcardSolicitada: 'Requested', zipcardActiva: 'Active',
    zipcardActivar: 'Activate ZipCard', zipcardNumero: 'Number',
    reportarTitulo: 'Report', reportarBajada: 'Tell us what happened with the vehicle.',
    tipoReporte: 'Type', tipoNovedad: 'Issue (breakdown, fuel)',
    tipoIncidente: 'Incident (crash)', reporteAuto: 'Vehicle',
    reporteDetalle: 'Description', reporteBoton: 'Send report',
    reporteOkNovedad: 'Issue registered. Thanks for letting us know.',
    reporteOkIncidente: 'Incident sent to the help desk. They will contact you.',
    reportesPrevios: 'Reports sent',
    sinCuenta: 'You need an account for this.', irACrear: 'Create account',
    aviso: 'Taller #001 prototype — Software Design I. Sample data; nothing is stored.'
  }
};

/* Nombres de planes, zonas y tipos de auto, por idioma */
const ETIQUETAS = {
  es: {
    basico: 'Básico', plus: 'Plus', premium: 'Premium',
    norte: 'Zona Norte', centro: 'Centro Histórico', sur: 'Zona Sur', aero: 'Aeropuerto',
    sedan: 'Sedán', hatchback: 'Hatchback', suv: 'SUV'
  },
  en: {
    basico: 'Basic', plus: 'Plus', premium: 'Premium',
    norte: 'North Side', centro: 'Historic Centre', sur: 'South Side', aero: 'Airport',
    sedan: 'Sedan', hatchback: 'Hatchback', suv: 'SUV'
  }
};
