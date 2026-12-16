// Mejoras propuestas en la entrega anterior, ahora implementadas.
// Ejecutar DESPUÉS de veterinaria.mongodb.js (en VS Code, MongoDB Playground).
use('clinica_veterinaria');

// 1. Índices
//    - codigo_cita único: MongoDB rechaza dos fichas con el mismo código (error E11000)
//    - mascota.especie y fecha_hora: aceleran los filtros más usados en la app
db.atenciones.createIndex({ codigo_cita: 1 }, { unique: true, name: 'ux_codigo_cita' });
db.atenciones.createIndex({ 'mascota.especie': 1 }, { name: 'ix_especie' });
db.atenciones.createIndex({ fecha_hora: -1 }, { name: 'ix_fecha' });
db.atenciones.createIndex({ 'mascota.alergias': 1 }, { name: 'ix_alergias' }); // índice multiclave (arreglo)

// 2. Validación de esquema ($jsonSchema): evita guardar fichas incompletas o con montos inválidos
db.runCommand({
  collMod: 'atenciones',
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['codigo_cita', 'fecha_hora', 'estado', 'mascota'],
      properties: {
        codigo_cita: { bsonType: 'string', pattern: '^VET-[0-9]{3,}$', description: 'Formato VET-001' },
        fecha_hora:  { bsonType: 'date' },
        estado:      { enum: ['agendada', 'completada', 'cancelada', 'prueba'] },
        mascota: {
          bsonType: 'object',
          required: ['nombre'],
          properties: {
            nombre:     { bsonType: 'string' },
            edad_anios: { bsonType: ['int', 'long', 'double', 'decimal'], minimum: 0 },
            peso_kg:    { bsonType: ['int', 'long', 'double', 'decimal'], minimum: 0 },
            alergias:   { bsonType: 'array', items: { bsonType: 'string' } },
          },
        },
        servicios:    { bsonType: 'array' },
        medicamentos: { bsonType: 'array' },
        etiquetas:    { bsonType: 'array', items: { bsonType: 'string' } },
        pago: {
          bsonType: 'object',
          properties: {
            total:   { bsonType: ['int', 'long', 'double', 'decimal'], minimum: 0 },
            abonado: { bsonType: ['int', 'long', 'double', 'decimal'], minimum: 0 },
          },
        },
      },
    },
  },
  validationLevel: 'moderate',
  validationAction: 'error',
});

// 3. Pruebas
db.atenciones.getIndexes();
// Debe FALLAR (estado no permitido y total negativo):
try {
  db.atenciones.insertOne({ codigo_cita: 'VET-999', fecha_hora: new Date(), estado: 'perdida',
                            mascota: { nombre: 'X' }, pago: { total: -1, abonado: 0 } });
} catch (e) { print('Rechazado por validación: ' + e.message); }
// Debe FALLAR (código duplicado):
try {
  db.atenciones.insertOne({ codigo_cita: 'VET-001', fecha_hora: new Date(), estado: 'agendada', mascota: { nombre: 'X' } });
} catch (e) { print('Rechazado por índice único: ' + e.message); }
