// Datos inventados. Precios y reglas iguales a los del agente de la demo.
// Las fechas se calculan desde hoy y el reloj queda fijo a las 8 de la mañana.
export function ejemplo() {
  const hoy = new Date(); hoy.setHours(8, 0, 0, 0);
  const dia = n => { const d = new Date(hoy); d.setDate(d.getDate() + n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
  const hora = (n, h, m) => { const d = new Date(hoy); d.setDate(d.getDate() + n); d.setHours(h, m); return +d; };
  const corta = n => new Date(dia(n) + 'T12:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'long' });
  const rango = (x, y) => `del ${dia(x).slice(0, 7) === dia(y).slice(0, 7) ? +dia(x).slice(8) : corta(x)} al ${corta(y)}`;
  const h = t => ['h', t], a = t => ['a', t];
  const r = (id, tipo, nombre, x, y, extra) => ({ id, tipo, nombre, desde: dia(x), hasta: dia(y), estado: 'confirmada', ...extra });
  const simple = (id, cuando, nombre, resumen, ...charla) => ({ id, inicio: cuando, nombre, resumen, tipo: 'resuelta', charla });
  return {
    posada: 'Posada Quebrada', duena: 'Marta', cuartos: { matrimonial: 3, twin: 2, triple: 1, familiar: 1 }, ahora: +hoy, prendido: true,
    reservas: [
      r('r1', 'matrimonial', 'Carolina Méndez', 11, 13, { estado: 'pre', tel: '0', personas: 2, vence: hora(0, 11, 40), consulta: 'carolina', total: 240000, seña: 72000, sena: 'El asistente le mandó el link de Mercado Pago por la seña.' }),
      r('r2', 'triple', 'Diego Sosa', 9, 12, { estado: 'pre', tel: '0', personas: 3, vence: hora(0, 13, 15), consulta: 'diego', total: 450000, seña: 135000, sena: 'Prefiere transferir: le faltan los datos de tu cuenta.' }),
      r('r3', 'matrimonial', 'Familia Ortiz', 0, 3), r('r4', 'matrimonial', 'Laura Pinto', -2, 0), r('r5', 'twin', 'Tomás y Nacho', 1, 4),
      r('r6', 'familiar', 'Los Aguirre', 0, 5), r('r7', 'triple', 'Silvia Rey', 4, 7), r('r8', 'matrimonial', 'Emma Dubois', 2, 6), r('r9', 'twin', 'Hermanas Vega', 8, 11), r('r10', 'familiar', 'Gustavo Lima', 9, 13),
    ],
    consultas: [
      { id: 'julia', inicio: hora(0, 6, 50), nombre: 'Julia Ferrari', tel: '0', tipo: 'responder',
        resumen: `Son siete personas, ${rango(16, 18)}. Pregunta si les hacen precio.`,
        charla: [h(`Buen día! somos 7 amigas, ${rango(16, 18)}. Nos hacen precio?`), a('¡Buen día! Para 7 personas hacen falta varias habitaciones, y los descuentos los ve el equipo. ¿Me decís tu nombre?'), h('Julia Ferrari'), a('Gracias, Julia. Le paso tu consulta al equipo y una persona te responde por este mismo chat a partir de las 8.')] },
      { id: 'diego', inicio: hora(0, 1, 15), nombre: 'Diego Sosa', tel: '0', tipo: 'pre', resumen: `Pre-reservó la triple ${rango(9, 12)}.`,
        charla: [h(`Hola, una triple ${rango(9, 12)} puede ser?`), a('¡Hola! Sí, hay lugar. Son 3 noches, $150.000 por noche con desayuno incluido. ¿Querés que te la pre-reserve?'), h('Sí dale. Diego Sosa'), a('Listo, Diego. La habitación quedó pre-reservada por 12 horas. ¿La seña del 30% preferís pagarla con Mercado Pago o por transferencia?'), h('transferencia'), a('Perfecto, el equipo te pasa los datos a partir de las 8 de la mañana.')] },
      simple('pablo', hora(0, 0, 25), 'Pablo Ruiz', 'Preguntó el precio de la familiar. Dijo que lo habla con la familia.', h(`Buenas, precio para 4 ${rango(20, 23)}?`), a('¡Hola! Tenemos la habitación familiar. Son 3 noches, $180.000 por noche con desayuno incluido. ¿Querés que te la pre-reserve?'), h('lo hablo con mi familia y te digo'), a('Dale, cualquier cosa escribime por acá.')),
      { id: 'carolina', inicio: hora(-1, 23, 40), nombre: 'Carolina Méndez', tel: '0', tipo: 'pre', resumen: `Pre-reservó la doble matrimonial ${rango(11, 13)}.`,
        charla: [h(`Hola! tienen lugar ${rango(11, 13)}? somos 2`), a('¡Hola! Sí, tenemos doble matrimonial y doble twin. Son 2 noches, $120.000 por noche con desayuno incluido. ¿Cuál preferís?'), h('la matrimonial'), a('Perfecto. ¿Me pasás tu nombre y apellido?'), h('Carolina Méndez'), a('Gracias, Carolina. La habitación quedó pre-reservada por 12 horas. ¿La seña del 30% preferís pagarla con Mercado Pago o por transferencia?'), h('mercado pago'), a('2 noches × $120.000 = $240.000; la seña del 30% es $72.000. Te dejo el link de pago. La reserva queda confirmada cuando el equipo verifica el pago. [[PAGO:72000]]')] },
      simple('anna', hora(-1, 22, 10), 'Anna Keller', 'Preguntó en inglés por el desayuno y el estacionamiento.', h('Hi! What time is breakfast? And do you have parking?'), a('Hi! Breakfast is included and served from 7:30 to 10:30. We have free outdoor parking, 6 spots, first come first served.'), h('Perfect, thank you')),
      simple('r6c', hora(-2, 23, 5), 'Vanina Aguirre', 'Preguntó a qué hora puede llegar.', h('Hola, llegamos tipo 12, se puede dejar el auto?'), a('¡Hola! El ingreso es desde las 14, pero pueden dejar el equipaje antes. El estacionamiento no tiene cargo y es por orden de llegada.'), h('genial gracias')),
      simple('marc', hora(-2, 21, 30), 'Marcelo Funes', 'Preguntó si aceptan mascotas.', h('Aceptan perros?'), a('Hola, no se admiten mascotas en la posada.'), h('uh bueno gracias igual')),
      simple('emma', hora(-3, 2, 20), 'Emma Dubois', 'Preguntó cómo llegar desde San Salvador de Jujuy.', h('Hola! como llego desde Jujuy capital?'), a('¡Hola! Son unos 84 km por la Ruta 9, alrededor de 1 h 30 en auto. También hay colectivos frecuentes desde la terminal de San Salvador de Jujuy.')),
      simple('rod', hora(-4, 0, 50), 'Rodrigo Paz', 'Preguntó si hay pileta.', h('tienen pileta?'), a('Hola, no tenemos pileta. Sí hay un patio con vista a los cerros.')),
      simple('silvia', hora(-5, 23, 15), 'Silvia Rey', 'Preguntó si tienen calefacción.', h('hola las habitaciones tienen calefaccion?'), a('¡Hola! Sí, todas tienen calefacción, baño privado y agua caliente.'), h('buenisimo')),
    ],
    precios: [['Doble', 85000, 120000], ['Triple', 105000, 150000], ['Familiar', 125000, 180000]],
    sabe: [['Temporada alta', 'Del 15 de diciembre al 28 de febrero, Semana Santa, julio y fines de semana largos. Mínimo dos noches.'], ['Ingreso y salida', 'Entran desde las 14:00 y salen hasta las 10:30.'], ['Desayuno', 'Incluido, de 7:30 a 10:30.'], ['Seña', '30% por Mercado Pago o transferencia.'], ['Cancelación', 'Sin cargo hasta 7 días antes. Después, la seña no se devuelve.'], ['Estacionamiento', 'Sin cargo, 6 lugares por orden de llegada.'], ['Mascotas', 'No se admiten.']],
  };
}
