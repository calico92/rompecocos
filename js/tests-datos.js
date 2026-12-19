/* Rompecocos — Tests de humor.
   Cada respuesta suma de 0 a 3 puntos; el total da un porcentaje («Eres un 73 % cuñado»).
   Resultados por tramos: 0–25, 26–50, 51–75 y 76–100. */
window.TESTS_HUMOR = [
  {
    id: 'cunado', emoji: '🍷', titulo: '¿Cuánto de cuñado eres?', medida: 'cuñado',
    intro: 'Comida familiar, sobremesa larga y alguien que lo sabe todo. ¿Eres tú?',
    preguntas: [
      ['Alguien comenta que se ha comprado un coche. Tú…', [['Le das la enhorabuena', 0], ['Preguntas el modelo, por curiosidad', 1], ['Le dices que a ti te lo habrían dejado más barato', 3], ['Le cuentas que tú conoces a uno que vende mejores', 2]]],
      ['Sale el tema de la paella. Tú dices…', [['Que te gustan todas', 0], ['Que como la de tu madre, ninguna', 1], ['Que la de verdad solo se hace a leña y con tu receta', 3], ['Que con chorizo está muy rica', 2]]],
      ['En la tele hablan de economía. Tú…', [['Sigues comiendo', 0], ['Escuchas con atención', 1], ['Explicas cómo arreglarías el país en dos tardes', 3], ['Sueltas un «esto ya lo dije yo hace años»', 2]]],
      ['Alguien se ha hecho un análisis de sangre. Tú…', [['Le deseas que esté todo bien', 0], ['Le preguntas cómo ha salido', 1], ['Le recomiendas un remedio que viste en internet', 2], ['Le interpretas los resultados mejor que el médico', 3]]],
      ['Hay que trinchar el pollo. Tú…', [['Dejas que lo haga quien sabe', 0], ['Ayudas si te lo piden', 1], ['Coges el cuchillo y dices «trae, que tú no sabes»', 3], ['Opinas sobre cómo lo están cortando', 2]]],
      ['Te preguntan por tu trabajo. Respondes…', [['Bien, gracias', 0], ['Con un par de detalles', 1], ['Con una charla de 20 minutos sobre lo bien que lo haces', 3], ['Que en tu empresa no sabrían vivir sin ti', 2]]],
      ['Alguien dice que se va de viaje a Roma. Tú…', [['Le deseas buen viaje', 0], ['Le recomiendas un sitio para comer', 1], ['Le dices que Roma está sobrevalorada y que vaya a otro sitio', 2], ['Le haces un plan día por día que no ha pedido', 3]]],
      ['Llega el momento de pagar la cuenta. Tú…', [['Pagas tu parte sin rechistar', 0], ['Propones pagar a medias', 1], ['Discutes con el camarero por un céntimo', 2], ['Explicas cómo se debería dividir con una fórmula tuya', 3]]],
      ['¿Cuántas veces dices «yo es que soy muy sincero»?', [['Nunca', 0], ['Alguna vez', 1], ['En cada comida', 2], ['Antes de cada frase', 3]]],
      ['Tu postura favorita en la sobremesa es…', [['Escuchar', 0], ['Contar alguna anécdota', 1], ['Tener la razón', 3], ['Ponerte el palillo en la boca y opinar', 2]]]
    ],
    resultados: [
      ['Cuñado en prácticas', 'Escuchas, das las gracias y dejas trinchar el pollo. Así no vas a llegar a nada en la sobremesa.'],
      ['Cuñado ocasional', 'Tienes tus momentos, sobre todo después del segundo café. Pero aún se te puede llevar a una boda.'],
      ['Cuñado con experiencia', 'Sabes de coches, de paella y de economía. La familia ya te tiene asignado el sitio en la mesa.'],
      ['Cuñado Certificado', 'Lo sabes todo y lo dices todo. Eres el que arregla el país entre el flan y el chupito. Un clásico.']
    ]
  },
  {
    id: 'vecinos', emoji: '🏢', titulo: '¿Sobrevivirías a una reunión de vecinos?', medida: 'superviviente vecinal',
    intro: 'Orden del día: derrama, ascensor y el perro del 3ºB. ¿Sales vivo?',
    preguntas: [
      ['Te llega la convocatoria de la reunión. Tú…', [['La tiras sin leer', 0], ['La lees y te escaqueas', 1], ['Vas, pero llegas tarde', 2], ['Vas el primero y con libreta', 3]]],
      ['Se propone pintar el portal. Tú opinas…', [['Lo que digan los demás', 1], ['Nada, estás mirando el móvil', 0], ['Que el color tiene que ser el que tú digas', 2], ['Traes tres muestras de pintura de casa', 3]]],
      ['Sale el tema del perro del 3ºB. Tú…', [['Defiendes al perro', 1], ['No sabías que había un perro', 0], ['Tienes una lista de fechas de ladridos', 3], ['Propones una norma nueva', 2]]],
      ['La reunión va por la segunda hora. Tú…', [['Ya te has ido', 0], ['Bostezas', 1], ['Sigues debatiendo con energía', 2], ['Pides un turno de palabra más', 3]]],
      ['Hay que elegir presidente. Tú…', [['Te escondes detrás de la columna', 0], ['Rezas para que no te toque', 1], ['Te ofreces si nadie quiere', 2], ['Ya tenías el discurso preparado', 3]]],
      ['Alguien propone una derrama. Tú…', [['Pagas y te callas', 1], ['Pones cara de susto', 0], ['Pides presupuestos', 2], ['Exiges ver tres presupuestos y las facturas de 2009', 3]]],
      ['El administrador lee el acta anterior. Tú…', [['Ni la escuchas', 0], ['La escuchas', 1], ['Corriges una coma', 2], ['Pides que se vote otra vez entera', 3]]],
      ['¿Qué llevas a la reunión?', [['Nada', 0], ['Las llaves', 1], ['Una botella de agua y paciencia', 2], ['Un archivador con pestañas de colores', 3]]],
      ['Sale el tema de la piscina comunitaria. Tú…', [['No usas la piscina', 0], ['Pides que abra antes', 1], ['Propones un horario para cada edad', 2], ['Traes un reglamento de 14 puntos', 3]]],
      ['Al acabar la reunión…', [['Ya estabas en casa', 0], ['Te vas rápido', 1], ['Comentas en el portal lo que ha pasado', 2], ['Sigues la reunión en el rellano una hora más', 3]]]
    ],
    resultados: [
      ['Vecino Fantasma', 'Nadie sabe en qué piso vives. Pagas la comunidad por domiciliación y eres feliz.'],
      ['Vecino Discreto', 'Vas si no hay más remedio y te sientas al fondo. Sobrevives, que no es poco.'],
      ['Vecino Implicado', 'Opinas, votas y pides presupuestos. Sin ti, el ascensor seguiría roto.'],
      ['Presidente Vitalicio', 'La reunión eres tú. Tienes las actas, las llaves del cuarto de contadores y la última palabra.']
    ]
  },
  {
    id: 'vacaciones', emoji: '🏖️', titulo: '¿Qué tipo de español eres en vacaciones?', medida: 'veraneante profesional',
    intro: 'Sombrilla, nevera y la toalla a primera hora. A ver qué tipo de veraneante eres.',
    preguntas: [
      ['¿A qué hora llegas a la playa?', [['Por la tarde, cuando baja el sol', 0], ['A media mañana', 1], ['A las 9, para pillar sitio', 2], ['A las 7 a dejar la toalla y luego vuelves', 3]]],
      ['¿Qué llevas a la playa?', [['La toalla', 0], ['Toalla y sombrilla', 1], ['Sombrilla, sillas y nevera', 2], ['Sombrilla, mesa, sillas, nevera y una tortilla de patatas', 3]]],
      ['Tu comida en la playa es…', [['Vuelvo a casa a comer', 0], ['Algo en el chiringuito', 1], ['Bocadillos de casa', 2], ['Filetes empanados de la abuela en táper', 3]]],
      ['¿Cómo eliges el destino?', [['Me da igual, me dejo llevar', 0], ['Busco ofertas', 1], ['El mismo sitio que el año pasado', 2], ['El mismo apartamento desde 1995', 3]]],
      ['El protector solar…', [['Me lo pongo cada dos horas', 0], ['Me lo pongo al llegar', 1], ['Me lo pongo cuando ya me he quemado', 3], ['Para eso está la sombrilla', 2]]],
      ['En el hotel con bufé libre tú…', [['Cojo lo justo', 0], ['Repito un poco', 1], ['Hago tres viajes', 2], ['Salgo con un bollo en cada bolsillo para luego', 3]]],
      ['¿Cuántas fotos haces al día?', [['Ninguna', 0], ['Unas pocas', 1], ['Unas 50', 2], ['La misma puesta de sol 40 veces', 3]]],
      ['¿Qué haces en la siesta?', [['No duermo siesta', 0], ['Leo un poco', 1], ['Siesta corta', 2], ['Siesta de pijama y persiana bajada', 3]]],
      ['Por la noche…', [['Me acuesto pronto', 0], ['Paseo por el puerto', 1], ['Helado en el paseo marítimo', 2], ['Verbena del pueblo hasta las 4', 3]]],
      ['Al volver de vacaciones…', [['Vuelvo descansado', 0], ['Echo de menos el mar', 1], ['Necesito vacaciones de las vacaciones', 2], ['Ya he reservado para el año que viene', 3]]]
    ],
    resultados: [
      ['Turista Zen', 'Te dejas llevar, no madrugas y no cargas con nada. ¿Seguro que eres de aquí?'],
      ['Veraneante Tranquilo', 'Sombrilla, toalla y chiringuito. Lo justo para disfrutar sin agobios.'],
      ['Veraneante de Toda la Vida', 'Mismo sitio, mismos amigos y la nevera bien llena. La tradición es la tradición.'],
      ['Veraneante Profesional', 'Toalla a las 7, tortilla a las 14 y verbena a las 2. Lo tuyo es un deporte olímpico.']
    ]
  },
  {
    id: 'whatsapp', emoji: '📱', titulo: '¿Qué personaje del grupo de WhatsApp eres?', medida: 'pesado del grupo',
    intro: 'El grupo de la familia, el del cole, el de los amigos del pueblo… ¿Qué papel te toca?',
    preguntas: [
      ['¿Cuántos grupos tienes silenciados?', [['Todos', 0], ['Casi todos', 1], ['Algunos', 2], ['Ninguno: yo los creo', 3]]],
      ['Por las mañanas mandas…', [['Nada', 0], ['Algún «buenos días» si me toca', 1], ['Un meme del día', 2], ['Una imagen de flores con purpurina y «Feliz jueves»', 3]]],
      ['Los audios que mandas duran…', [['No mando audios', 0], ['Menos de un minuto', 1], ['Unos 3 minutos', 2], ['Tienen capítulos', 3]]],
      ['Alguien pregunta algo en el grupo. Tú…', [['Lo leo días después', 0], ['Contesto si sé', 1], ['Contesto rápido y con emojis', 2], ['Contesto, cito el mensaje y hago una encuesta', 3]]],
      ['¿Reenvías cadenas y noticias?', [['Nunca', 0], ['Solo si son graciosas', 1], ['Bastantes', 2], ['Todas las que me llegan, sin comprobar', 3]]],
      ['Te escriben 200 mensajes mientras duermes. Tú…', [['Marco como leído sin mirar', 0], ['Leo por encima', 1], ['Los leo todos', 2], ['Los leo todos y respondo uno a uno', 3]]],
      ['Para felicitar un cumpleaños…', [['No me entero de los cumpleaños', 0], ['Felicito por privado', 1], ['Felicito en el grupo', 2], ['Pongo un montaje con fotos de cuando era pequeño', 3]]],
      ['Los stickers (pegatinas)…', [['No sé ni dónde están', 0], ['Uso alguna', 1], ['Tengo una buena colección', 2], ['Tengo una de cada persona del grupo', 3]]],
      ['¿Escribes «jajaja» cuando no te ríes?', [['Nunca', 0], ['A veces', 1], ['Casi siempre', 2], ['Escribo «JAJAJAJAJ» con mayúsculas', 3]]],
      ['¿Cambias la foto del grupo?', [['No', 0], ['Una vez al año', 1], ['Cuando hay una buena', 2], ['Cada semana, y aviso', 3]]]
    ],
    resultados: [
      ['El Fantasma del Grupo', 'Silencias, lees tarde y no contestas. Algunos creen que te fuiste del grupo en 2019.'],
      ['El que Lee y Calla', 'Lees, te ríes por dentro y contestas lo justo. Discreción absoluta.'],
      ['El Animador', 'Memes, felicitaciones y respuestas rápidas. El grupo sin ti sería más aburrido.'],
      ['El Rey del Buenos Días', 'Flores, audios con capítulos y cadenas. Eres el alma (y la batería gastada) del grupo.']
    ]
  },
  {
    id: 'abuela', emoji: '👵', titulo: '¿Cuánto te pareces a tu abuela?', medida: 'abuela',
    intro: 'Rebeca, táper y «come, que estás en los huesos». Vamos a medir tu nivel de abuela.',
    preguntas: [
      ['Viene alguien a casa. Tú…', [['Le ofreces agua', 0], ['Le ofreces café', 1], ['Sacas galletas y algo de picar', 2], ['Pones la mesa como para una boda', 3]]],
      ['Cuando alguien se va de tu casa…', [['Le dices adiós', 0], ['Le acompañas a la puerta', 1], ['Le das algo de comer para el camino', 2], ['Le das tres tápers y le dices que te los devuelva', 3]]],
      ['Hace un poco de fresco. Tú…', [['Ni lo notas', 0], ['Te pones algo', 1], ['Le dices a todos que se abriguen', 2], ['Sacas la rebeca y la mantita del sofá', 3]]],
      ['Las bolsas de plástico…', [['Las tiro', 0], ['Las reciclo', 1], ['Las guardo', 2], ['Tengo una bolsa llena de bolsas', 3]]],
      ['El papel de regalo…', [['Lo rompo', 0], ['Lo tiro con cuidado', 1], ['Lo doblo por si acaso', 2], ['Lo plancho y lo guardo para el año que viene', 3]]],
      ['¿A qué hora cenas?', [['A las 22:30', 0], ['A las 21:30', 1], ['A las 20:30', 2], ['A las 19:30 y a las 22 ya duermo', 3]]],
      ['Tu frase favorita es…', [['«Vale»', 0], ['«Ten cuidado»', 1], ['«Abrígate, que refresca»', 2], ['«Come, que estás en los huesos»', 3]]],
      ['La caja de galletas de lata…', [['Tiene galletas', 0], ['Está vacía', 1], ['Tiene botones', 3], ['Tiene hilos y agujas', 2]]],
      ['Para ver la tele…', [['Veo series en plataformas', 0], ['Veo un poco de todo', 1], ['Veo concursos de la tarde', 2], ['Me duermo con el volumen a tope', 3]]],
      ['Cuando cuentas una anécdota…', [['Voy al grano', 0], ['Doy algún detalle', 1], ['Empiezo por cómo se llamaba la vecina', 2], ['Empiezo en 1974', 3]]]
    ],
    resultados: [
      ['Nada de Abuela', 'Cenas tarde, rompes el papel de regalo y no tienes ni un táper. Tu abuela está preocupada.'],
      ['Nieto Atento', 'Algo se te ha pegado: acompañas a la puerta y ofreces café. Vas bien.'],
      ['Abuela en Prácticas', 'Rebeca a mano y bolsas guardadas. En unos años, estarás repartiendo tápers.'],
      ['Abuela Certificada', 'Tienes la caja de galletas con botones, la mantita y la frase lista. Eres patrimonio nacional.']
    ]
  },
  {
    id: 'bar', emoji: '🍺', titulo: '¿Qué tipo de cliente de bar eres?', medida: 'parroquiano',
    intro: 'Caña, tapa y servilletas por el suelo. ¿Eres de paso o tienes taburete propio?',
    preguntas: [
      ['Entras en el bar. El camarero…', [['No te conoce', 0], ['Te suena tu cara', 1], ['Te saluda por tu nombre', 2], ['Ya te está poniendo «lo de siempre»', 3]]],
      ['¿Dónde te colocas?', [['En una mesa', 0], ['Donde haya hueco', 1], ['En la barra', 2], ['En mi taburete, el de la esquina', 3]]],
      ['La tapa…', [['Si viene, bien', 0], ['La espero con ilusión', 1], ['Pregunto qué hay hoy', 2], ['Opino si está mejor o peor que la de ayer', 3]]],
      ['¿Cómo pides?', [['Por favor y gracias', 0], ['Con un gesto', 1], ['«Ponme otra»', 2], ['Con solo una mirada', 3]]],
      ['En la tele del bar dan fútbol. Tú…', [['Ni miro', 0], ['Miro de reojo', 1], ['Comento las jugadas', 2], ['Hago de entrenador, árbitro y comentarista', 3]]],
      ['Para pagar…', [['Pago al momento', 0], ['Pago al final', 1], ['Me pelea alguien por invitar', 2], ['Tengo cuenta abierta desde el mes pasado', 3]]],
      ['¿Juegas a algo en el bar?', [['No', 0], ['Al futbolín, alguna vez', 1], ['Al mus o al dominó', 2], ['Al dominó, y gritando «¡cierro!»', 3]]],
      ['¿Cuánto tiempo te quedas?', [['Un café rápido', 0], ['Media hora', 1], ['Un par de horas', 2], ['Hasta que suben la persiana', 3]]],
      ['Si cambian de camarero…', [['Ni me entero', 0], ['Me doy cuenta', 1], ['Le explico cómo me gusta el café', 2], ['Le hago una entrevista de trabajo', 3]]],
      ['Las servilletas…', [['Las tiro a la papelera', 0], ['Las dejo en la mesa', 1], ['Al suelo, como manda la tradición', 2], ['Al suelo: es la señal de que el bar es bueno', 3]]]
    ],
    resultados: [
      ['Cliente de Paso', 'Entras, pagas y te vas. El bar ni sabe que has estado. Muy educado, eso sí.'],
      ['Cliente Ocasional', 'Te dejas caer de vez en cuando y el camarero ya te suena.'],
      ['Cliente Habitual', 'Barra, mus y la tapa del día. Eres parte del paisaje y te encanta.'],
      ['Parroquiano de Honor', 'Tienes taburete, cuenta abierta y «lo de siempre». Si cierras tú, cierra el bar.']
    ]
  },
  {
    id: 'madre', emoji: '🗣️', titulo: '¿Hablas ya como tu madre?', medida: 'tu madre',
    intro: 'Llega un día en que abres la boca y sale tu madre. ¿Te ha pasado ya?',
    preguntas: [
      ['Alguien deja la puerta abierta. Tú dices…', [['Nada', 0], ['«¿Cierras, porfa?»', 1], ['«¿Tú naciste en un establo?»', 3], ['«¡Que se va el calor!»', 2]]],
      ['Alguien busca algo y no lo encuentra. Tú…', [['Le ayudas a buscar', 0], ['Le dices dónde puede estar', 1], ['«Como vaya yo y lo encuentre…»', 3], ['«Si lo dejaras en su sitio…»', 2]]],
      ['Alguien dice que se aburre. Tú…', [['Le propones un plan', 0], ['Le dejas en paz', 1], ['«Pues ponte a recoger tu cuarto»', 3], ['«Los aburridos son los que no saben divertirse»', 2]]],
      ['Hace frío y alguien sale sin chaqueta. Tú…', [['Ya es mayorcito', 0], ['Le avisas', 1], ['«Luego no digas que no te lo dije»', 2], ['«¡Que vas a coger una pulmonía!»', 3]]],
      ['Alguien pide algo que no hay. Tú…', [['Le dices que no hay', 0], ['Le ofreces otra cosa', 1], ['«Hay lo que hay»', 2], ['«Esto no es un restaurante»', 3]]],
      ['Alguien dice «es que todos mis amigos van». Tú…', [['Te parece bien', 0], ['Preguntas quién va', 1], ['«Tú no eres todo el mundo»', 2], ['«Y si tus amigos se tiran por un puente, ¿tú también?»', 3]]],
      ['¿Cómo llamas a la luz que alguien deja encendida?', [['Luz', 0], ['La luz', 1], ['«¿Pagas tú la factura?»', 2], ['«¡Que esto parece la feria!»', 3]]],
      ['Alguien llega tarde a casa. Tú…', [['Ni me entero', 0], ['Pregunto qué tal', 1], ['«¿Tú sabes la hora que es?»', 2], ['«¡Estas no son horas!» con la luz del pasillo encendida', 3]]],
      ['Para contestar una pregunta difícil dices…', [['La respuesta', 0], ['«Ya veremos»', 1], ['«Porque lo digo yo»', 3], ['«Cuando seas mayor lo entenderás»', 2]]],
      ['Ves a alguien con el móvil en la mesa. Tú…', [['Uso el mío también', 0], ['Le miro de reojo', 1], ['«¡Ese aparato!»', 2], ['«Ese móvil te va a dejar tonto»', 3]]]
    ],
    resultados: [
      ['Espíritu Libre', 'Ni una frase de madre. Puertas abiertas, luces encendidas y cero sermones. De momento.'],
      ['Primeros Síntomas', 'Se te escapa algún «ya veremos». Es el principio, y no tiene marcha atrás.'],
      ['Madre en Proceso', 'El «tú no eres todo el mundo» ya es tuyo. Tu madre estaría orgullosa.'],
      ['Eres Tu Madre', 'Pulmonías, puentes y la feria. Lo has conseguido: eres tu madre al cien por cien.']
    ]
  },
  {
    id: 'oficina', emoji: '💼', titulo: '¿Qué tipo de compañero de trabajo eres?', medida: 'compañero intenso',
    intro: 'Café de máquina, reuniones que podían ser un correo y el táper en el microondas.',
    preguntas: [
      ['Llegas al trabajo. Lo primero que haces…', [['Ponerme a trabajar', 0], ['Saludar', 1], ['Ir a por café y comentar el fin de semana', 2], ['Pasar mesa por mesa dando los buenos días', 3]]],
      ['En las reuniones tú…', [['Escuchas', 0], ['Hablas si te preguntan', 1], ['Dices «una cosita rápida» y hablas 10 minutos', 3], ['Propones otra reunión', 2]]],
      ['Tu táper en el microondas…', [['No uso el microondas', 0], ['Lo caliento rápido', 1], ['Pescado del día anterior', 3], ['Ocupa 5 minutos con cola detrás', 2]]],
      ['¿Cómo respondes a un correo?', [['Con lo necesario', 0], ['Rápido y amable', 1], ['«Respondiendo a todos»', 2], ['Pongo a toda la empresa en copia', 3]]],
      ['Alguien cumple años. Tú…', [['Le felicito', 0], ['Pongo dinero para el regalo', 1], ['Organizo la colecta', 2], ['Organizo la colecta, la tarta y la canción en la sala', 3]]],
      ['La temperatura de la oficina…', [['Me da igual', 0], ['Me pongo una chaqueta', 1], ['Comento que hace frío', 2], ['Controlo el termostato como si fuera mío', 3]]],
      ['¿Usas la palabra «sinergia»?', [['Nunca', 0], ['Solo en broma', 1], ['Alguna vez', 2], ['Todos los días, y también «feedback» y «asap»', 3]]],
      ['Cuando el jefe pasa cerca…', [['Sigo igual', 0], ['Me pongo un poco más recto', 1], ['Cambio de pestaña rápido', 2], ['Le saludo con entusiasmo y le cuento lo que hago', 3]]],
      ['Los viernes por la tarde…', [['Trabajo normal', 0], ['Voy terminando cosas', 1], ['Propongo unas cañas', 2], ['Mando el correo de «¿cañas?» a las 12', 3]]],
      ['Tu mesa está…', [['Ordenada', 0], ['Con un par de cosas', 1], ['Llena de papeles «que tienen su orden»', 2], ['Con plantas, fotos, una taza con frase y un muñeco', 3]]]
    ],
    resultados: [
      ['Compañero Ninja', 'Llegas, trabajas y desapareces. Nadie sabe cómo te llamas, pero todo sale a tiempo.'],
      ['Compañero Majo', 'Saludas, pones dinero para el regalo y no calientas pescado. El compañero ideal.'],
      ['Compañero Social', 'Café, cañas y «una cosita rápida». La oficina sin ti sería un poco más triste.'],
      ['Compañero Intenso', 'Colectas, termostato y toda la empresa en copia. Eres una fuerza de la naturaleza.']
    ]
  }
];

/* Tests de saber: las preguntas vienen del servidor (así no se ven las respuestas). */
window.TESTS_SABER = [
  { id: 'refranes', emoji: '🥘', titulo: 'Refranes a Medias', intro: 'Te damos el principio, tú lo terminas. Como tu abuela, pero en 10 preguntas.' },
  { id: 'geografia', emoji: '🗺️', titulo: 'España de Bolsillo', intro: 'Capitales, ríos e islas. ¿Sabes dónde está cada cosa sin mirar el móvil?' },
  { id: 'cocina', emoji: '🍳', titulo: 'Test de la Abuela Cocinera', intro: 'Fabada, salmorejo y la eterna guerra de la cebolla. ¿Cuánto sabes de cocina española?' },
  { id: 'expresiones', emoji: '👴', titulo: '¿Hablas en Abuelo?', intro: '«Estar en Babia», «pelar la pava»… ¿Entiendes a tus abuelos?' }
];
