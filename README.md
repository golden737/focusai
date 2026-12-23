# Focus AI · Gestión del tiempo

## Versión 2.3 · Aplicación móvil instalable

La misma aplicación se instala desde la URL HTTPS de Focus AI. Utiliza el mismo servicio de Render, la misma cuenta y la misma base de Neon. No requiere una segunda base de datos ni publicar en una tienda.

1. Exporta una copia JSON desde Ajustes y actualiza los archivos del repositorio de Focus AI con el contenido de esta carpeta. Conserva `DATABASE_URL` y `NODE_ENV=production` en Render.
2. Cuando Render termine de desplegar, abre la URL HTTPS del servicio en el celular e inicia sesión con tu cuenta habitual.
3. En Android, usa **Instalar Focus AI** o el menú de Chrome → Instalar aplicación. En iPhone, abre el enlace en Safari → Compartir → Añadir a pantalla de inicio.
4. Entra también con esa cuenta en la web. Los cambios se guardan al servidor y se consultan al volver a la aplicación y periódicamente mientras está visible.

La primera apertura y el inicio de sesión requieren conexión. Después, la interfaz instalada puede abrirse sin conexión y conserva en el dispositivo una copia de los cambios pendientes. Al recuperar conexión intenta sincronizarlos. Si ambos dispositivos editaron el espacio sin conexión, Ajustes permite exportar las copias y elegir qué versión conservar. Conservar la versión local reemplaza la del servidor tras confirmación.

Los datos sin conexión se guardan en el almacenamiento del dispositivo. Usa bloqueo de pantalla en dispositivos compartidos. Al cerrar sesión se eliminan las copias locales de esa cuenta en ese navegador, después de confirmar si hay cambios pendientes. Las notificaciones con la aplicación cerrada siguen pendientes.

## Versión 2.2 · Espacio despejado

- **Hoy** mantiene la captura rápida y permite abrir la bandeja de tareas sin fecha. Desde Personalizar vista puedes ocultar la agenda, las prioridades o el pulso semanal.
- **Planificación → Herramientas** reúne notas vinculables, rutinas reutilizables y revisiones semanales.
- **Enfoque → Modo concentración** muestra la sesión a pantalla completa con un campo para apuntes. Al finalizar se guarda la nota en el historial.
- La búsqueda incluye notas y rutinas.

La aplicación sigue usando la misma conexión de Neon y las mismas tablas. Lee documentos de versiones 1, 2 y 3. Al guardar escribe la versión 3, que las versiones anteriores no pueden interpretar. Exporta una copia JSON antes de actualizar y cierra las pestañas antiguas.

La recuperación de contraseña, la verificación de correo y las notificaciones con la aplicación cerrada siguen pendientes. Los avisos existentes funcionan mientras la aplicación está abierta.

## Versión 2.1 · Área de trabajo

Se mantiene la identidad visual y la navegación superior. Esta versión amplía los flujos de productividad:

- **Hoy** incluye captura rápida a la bandeja sin fecha, siguiente tarea recomendada y cierre diario con energía, avances y prioridad de mañana.
- **Tareas** ofrece lista y tablero por estado, búsqueda, etiquetas, filtros, proyectos, metas, pasos y repetición. El tablero permite arrastrar tarjetas o usar el selector de estado.
- **Agenda** incluye calendario semanal con bloques editables, creación desde horarios libres, series diarias, laborables o semanales y vista diaria. Las flechas del teclado permiten moverse entre horarios.
- **Planificador** propone sesiones según prioridades, horario, pausas y duración máxima. Puede dividir tareas largas e informar minutos que no caben. Revisa la propuesta antes de añadirla.
- **Proyectos** tiene detalle y progreso por tareas. **Hábitos** permite registrar días anteriores, definir frecuencia y consultar rachas. **Metas** admite hitos con progreso calculado.
- **Enfoque** incorpora duración personalizada, inicio desde un bloque e historial editable con filtros y notas.
- **Análisis** ofrece períodos de 7, 30 y 90 días, comparación con el período anterior, metas de tiempo, hitos de constancia, revisiones y exportación CSV.
- **Asistente** ofrece consultas locales sobre prioridades, tiempo, hábitos y metas, junto con acceso al planificador y a la sesión siguiente.

### Actualizar desde la versión anterior de Focus AI Tiempo

Se conservan las tablas PostgreSQL y la variable `DATABASE_URL` del nuevo proyecto Neon. El servidor acepta espacios de versión 1, 2 y 3. Al guardar cambios, la aplicación escribe el documento en versión 3. No hace falta ejecutar SQL manual para actualizar el formato.

Antes de desplegar, exporta una copia JSON desde Ajustes. Las versiones anteriores de la aplicación no pueden abrir documentos de versión 3. Conserva el respaldo y el despliegue anterior si necesitas volver atrás. No conectes esta aplicación a la base de HR Tech si ya creaste una base independiente para Focus AI Tiempo.

Para GitHub, coloca el contenido de esta carpeta en la raíz del repositorio de Focus AI Tiempo. En Render se mantienen `npm install` y `npm start`. Conserva `DATABASE_URL` y `NODE_ENV=production` en las variables del servicio. Si utilizas IA conectada, conserva también `GROQ_API_KEY` y `GROQ_MODEL` cuando corresponda.

Aplicación personal independiente, basada en la identidad visual y los módulos de productividad de FocusAI. Conserva el logotipo original y la gama índigo. La navegación superior organiza el espacio en Hoy, Planificación, Enfoque y Análisis.

## Funciones

- Panel diario con distribución horaria, prioridades y actividad de los últimos siete días.
- Tareas con prioridades, pasos, duración estimada y repetición diaria, laborable o semanal.
- Agenda semanal con bloques vinculables a tareas y proyectos.
- Avisos opcionales al comenzar un bloque mientras la aplicación está abierta.
- Planificador que propone bloques libres según prioridades y duración. Permite revisar y seleccionar la propuesta antes de guardarla.
- Sesiones de 25 y 50 minutos, cronómetro, descansos y registros manuales.
- Proyectos, hábitos diarios, metas y análisis de tiempo por proyecto.
- Asistente local basado en reglas. Con configuración de servidor y cuenta, puede consultar un modelo de Groq con consentimiento en cada apertura del asistente.
- Tema claro y oscuro, búsqueda con Ctrl+K o Cmd+K, exportación e importación JSON.

No incluye directorios, equipos, empresas, encuestas, entrevistas, llamadas ni administración de RR. HH. La versión anterior se conserva por separado.

## Ejecutar en local

Requiere Node.js 20.12 o posterior. Desde esta carpeta:

```sh
npm install
npm start
```

Abre http://localhost:3000. Sin `DATABASE_URL`, los datos se guardan en el almacenamiento local del navegador. El espacio inicial contiene ejemplos identificados como tales. Usa **Empezar desde cero** para vaciarlo. Los datos locales pertenecen al navegador y al origen donde se abrió la aplicación. Exporta una copia antes de borrar sus datos.

El servidor también puede iniciar sin instalar dependencias si solo se utiliza el modo local, ya que PostgreSQL se carga únicamente al configurar la conexión.

La interfaz se puede instalar como aplicación web desde navegadores compatibles. Una vez cargada, su interfaz está disponible sin conexión. Las cuentas y la sincronización requieren conexión al servidor.

## Sincronización opcional con PostgreSQL

1. Copia `.env.example` a `.env` y establece `DATABASE_URL` con la cadena de conexión de PostgreSQL o Neon.
2. Instala dependencias con `npm install` e inicia el servidor con `npm start`.
3. Con la conexión configurada, la pantalla inicial ofrece **Iniciar sesión** y **Crear una cuenta**. También puedes continuar en local y conectar tu cuenta desde Ajustes. Al crear un espacio puedes copiar el espacio local o empezar vacío.

El acceso usa correo y contraseña de 10 a 128 caracteres. Esta versión todavía no incluye recuperación de contraseña ni verificación de correo. Sin `DATABASE_URL` se abre directamente el modo local y el registro no está disponible.

El servidor crea las tablas `focus_time_users`, `focus_time_sessions` y `focus_time_spaces` si no existen. La cuenta de base de datos necesita permisos para crearlas. Se utilizan nombres separados para evitar modificar las tablas de la versión anterior. Las contraseñas se almacenan con scrypt y sal, y las sesiones usan cookies HttpOnly. La sincronización detecta conflictos entre dispositivos. Ante un conflicto, exporta los cambios locales y recarga el espacio desde Ajustes.

## Asistente conectado opcional

Configura `GROQ_API_KEY` y, si corresponde, `GROQ_MODEL` en el servidor. Requiere PostgreSQL y una sesión iniciada. El usuario debe activar la opción de IA conectada en el asistente. Al consultar se envían a Groq el mensaje, títulos y datos de planificación de tareas pendientes y bloques del día. No se envían notas de tareas. Sin esa opción, las sugerencias se calculan localmente.

## Publicar en Render

1. Crea un servicio web nuevo desde este proyecto para conservar la aplicación anterior.
2. Usa `npm install` como comando de compilación y `npm start` como comando de inicio.
3. Configura `NODE_ENV=production`. Render proporciona `PORT`.
4. Si necesitas cuentas y sincronización, configura `DATABASE_URL`. Para el asistente conectado, configura también `GROQ_API_KEY` y opcionalmente `GROQ_MODEL`.
5. Usa la URL HTTPS del servicio. Sin base de datos, cada navegador conserva sus propios datos.

Nunca publiques `.env` ni claves. El servicio nuevo no se ha desplegado automáticamente.

## Migrar datos de FocusAI anterior

En Ajustes, **Importar JSON** acepta una exportación de este espacio o el formato `{ data: ... }` de FocusAI anterior. La importación reemplaza el espacio actual después de confirmar. Exporta primero si necesitas conservarlo.

Si la versión anterior está abierta y su sesión tiene acceso a los datos, su consola de desarrollo permite preparar una exportación limitada a los módulos personales compatibles. En las herramientas de desarrollo del navegador, ejecuta lo siguiente y guarda el JSON copiado en un archivo:

```js
const stores = ['tasks','events','projects','habits','habit_logs','goals','time_logs'];
const data = Object.fromEntries(await Promise.all(stores.map(async k => [k, await FlowStorage.getAll(k)])));
copy(JSON.stringify({data}, null, 2));
```

La importación adapta tareas, pasos, proyectos, hábitos, metas, registros de tiempo y bloques personales. Omite reuniones, entrevistas, datos de organizaciones, adjuntos y campos empresariales. Las reglas de repetición de tareas se adaptan cuando son diarias, laborables o semanales. Los calendarios recurrentes y otras opciones avanzadas de la versión anterior requieren revisión manual. Revisa los títulos del archivo antes de importarlo si contenían información empresarial.

## Verificación

```sh
npm test
```

Las pruebas cubren planificación, validación de horarios, contraseñas y rutas HTTP locales. Para verificar la sincronización y el modelo conectado hace falta configurar servicios reales.

## Estructura

- `public/index.html`, `style.css` y `app.js` contienen la interfaz.
- `public/planner.js` contiene el algoritmo de planificación.
- `server.js` sirve la aplicación y las API opcionales.
- `test/` contiene las pruebas automatizadas.
