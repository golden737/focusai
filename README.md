# Focus AI · Gestión del tiempo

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
3. En **Ajustes**, crea una cuenta o inicia sesión. Al crear un espacio puedes copiar el espacio local o empezar vacío.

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
