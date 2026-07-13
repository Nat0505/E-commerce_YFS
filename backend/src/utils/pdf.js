import PDFDocument from 'pdfkit';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function generarBoletaPdf(pedido) {
  return new Promise((resolve, reject) => {
    // Aumentamos ligeramente los márgenes para un aire más editorial y limpio
    const doc = new PDFDocument({ size: 'A4', margin: 45 });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // === ESTILOS ACTUALIZADOS ===
    const colorPrincipal = '#746964';    // Marrón personalizado solicitado
    const colorSecundario = '#8D775F';   // Café tierra suave
    const colorDetalles = '#A89276';     // Arena / Detalles neutros
    const colorFondoFila = '#FAF3E0';    // Crema sutil para alternar filas
    const colorTexto = '#2C1E12';        // Texto base espresso profundo

    // === LOGO (YANET FASHION) ===
    const logoPath = path.join(__dirname, '../assets/');
    try {
      doc.image(logoPath, 45, 25, { width: 95 });
    } catch {
      // Diseño tipográfico premium para la marca alternativa
      doc
        .font('Helvetica-Bold')
        .fontSize(18)
        .fillColor(colorPrincipal)
        .text('YANET FASHION', 45, 30, { characterSpacing: 1.5 });
      doc
        .font('Helvetica')
        .fontSize(7)
        .fillColor(colorSecundario)
        .text('ROPA ESTETICA A TU MODA', 47, 49, { characterSpacing: 2 });
    }

    // === CABECERA DERECHA ===
    doc
      .font('Helvetica-Bold')
      .fontSize(11)
      .fillColor(colorPrincipal)
      .text('COMPROBANTE DE COMPRA', 0, 30, { align: 'right', characterSpacing: 1.5 });

    doc
      .font('Helvetica-Bold')
      .fontSize(10)
      .fillColor(colorSecundario)
      .text(`Nº ${String(pedido.id).padStart(6, '0')}`, { align: 'right', characterSpacing: 0.5 });

    doc.moveDown(4);
    
    // Guardar posición para las dos columnas (Info emisión vs Info Cliente)
    const topInfoY = doc.y;

    // === COLUMNA IZQUIERDA: DATOS DEL CLIENTE ===
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor(colorPrincipal).text('DETALLES DE RECEPCIÓN', 45, topInfoY, { characterSpacing: 0.5 });
    doc.moveDown(5);
    
    const clientY = doc.y;
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor(colorTexto).text('Cliente: ', 45, clientY);
    doc.font('Helvetica').text(`${pedido.nombre || ''} ${pedido.apellido || ''}`, 90, clientY);
    
    doc.font('Helvetica-Bold').text('Envío: ', 45, clientY + 13);
    doc.font('Helvetica').text(`${pedido.direccion || 'N/A'}${pedido.distrito ? ', ' + pedido.distrito : ''}`, 90, clientY + 13, { width: 220 });

    // === COLUMNA DERECHA: FECHA / EMISIÓN ===
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor(colorPrincipal).text('DETALLES DE EMISIÓN', 380, topInfoY, { characterSpacing: 0.5 });
    
    const fechaFormateada = new Date(pedido.fecha).toLocaleDateString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor(colorTexto).text('Fecha: ', 380, clientY);
    doc.font('Helvetica').text(fechaFormateada, 425, clientY);
    doc.font('Helvetica-Bold').text('Moneda: ', 380, clientY + 13);
    doc.font('Helvetica').text('Soles (S/)', 425, clientY + 13);

    doc.moveDown(4);

    // === DETALLE DE PRODUCTOS ===
    doc.font('Helvetica-Bold').fontSize(9).fillColor(colorPrincipal).text('PRENDAS ADQUIRIDAS', 45, doc.y, { characterSpacing: 0.5 });
    doc.moveDown(6);

    // === ENCABEZADO DE TABLA (Estilo minimalista de pasarela) ===
    const tableTop = doc.y;
    doc.rect(45, tableTop, 505, 18).fill(colorPrincipal);

    doc
      .font('Helvetica-Bold')
      .fontSize(7.5)
      .fillColor('#FFFFFF')
      .text('CONCEPTO / PRENDA', 55, tableTop + 5, { characterSpacing: 0.5 })
      .text('CANT.', 300, tableTop + 5, { width: 40, align: 'center' })
      .text('PRECIO UNIT.', 360, tableTop + 5, { width: 70, align: 'left' })
      .text('TOTAL', 455, tableTop + 5, { width: 85, align: 'right' });

    let y = tableTop + 18;

    // === ITEMS ===
    pedido.productos.forEach((p, idx) => {
      // Fondo sutil alternado continuo de lado a lado del contenedor
      if (idx % 2 === 0) {
        doc.rect(45, y, 505, 24).fill(colorFondoFila);
      } else {
        doc.rect(45, y, 505, 24).fill('#FDFBF7');
      }

      const nombre = `${p.nombreProducto}${p.tamano ? ' — Talla ' + p.tamano : ''}`;
      const cantidad = p.cantidad;
      const precioOriginal = Number(p.precioUnitario);
      const precioFinal =
        p.precioPromocion !== null && p.precioPromocion !== undefined
          ? Number(p.precioPromocion)
          : precioOriginal;

      const subtotal = (precioFinal * cantidad).toFixed(2);
      const tieneDescuento = precioFinal < precioOriginal;

      // Nombre Producto
      doc.font('Helvetica-Bold').fillColor(colorTexto).fontSize(8);
      doc.text(nombre, 55, y + 8, { width: 235 });

      // Cantidad
      doc.font('Helvetica').fillColor(colorTexto).fontSize(8);
      doc.text(String(cantidad), 300, y + 8, { width: 40, align: 'center' });

      // Precio Unitario Estilizado
      if (tieneDescuento) {
        doc.font('Helvetica').fontSize(7).fillColor(colorDetalles);
        doc.text(`S/ ${precioOriginal.toFixed(2)}`, 360, y + 4);
        doc
          .moveTo(360, y + 8)
          .lineTo(395, y + 8)
          .strokeColor(colorDetalles)
          .lineWidth(0.5)
          .stroke();

        doc.font('Helvetica-Bold').fontSize(8).fillColor(colorSecundario);
        doc.text(`S/ ${precioFinal.toFixed(2)}`, 360, y + 12);
      } else {
        doc.font('Helvetica').fontSize(8).fillColor(colorTexto);
        doc.text(`S/ ${precioOriginal.toFixed(2)}`, 360, y + 8);
      }

      // Subtotal Item
      doc.font('Helvetica-Bold').fontSize(8).fillColor(colorTexto);
      doc.text(`S/ ${subtotal}`, 455, y + 8, { width: 85, align: 'right' });

      y += 24;

      // Salto de página seguro
      if (y > 680) {
        doc.addPage();
        y = 45;
      }
    });

    // === LÍNEA DE CIERRE DE TABLA ===
    doc
      .moveTo(45, y)
      .lineTo(550, y)
      .strokeColor(colorDetalles)
      .lineWidth(0.5)
      .stroke();

    const totalsY = y + 15;

    // === TOTALES CON IGV ===
    const baseIGV = Number(pedido.subtotal) - Number(pedido.descuentos || 0);
    const sinIgv  = baseIGV / 1.18;
    const igv     = baseIGV - sinIgv;

    doc.font('Helvetica').fontSize(8).fillColor(colorTexto);

    // Subtotal sin IGV
    doc.text('Subtotal Neto:', 350, totalsY, { width: 100 });
    doc.font('Helvetica').text(`S/ ${sinIgv.toFixed(2)}`, 455, totalsY, { width: 95, align: 'right' });

    // IGV (18%)
    doc.font('Helvetica').text('IGV (18%):', 350, totalsY + 14, { width: 100 });
    doc.text(`S/ ${igv.toFixed(2)}`, 455, totalsY + 14, { width: 95, align: 'right' });

    // Descuentos
    let offsetDescuento = 0;
    if (Number(pedido.descuentos) > 0) {
      offsetDescuento = 14;
      doc.font('Helvetica-Bold').fillColor(colorSecundario);
      doc.text('Descuento Especial:', 350, totalsY + 28, { width: 100 });
      doc.text(`- S/ ${Number(pedido.descuentos).toFixed(2)}`, 455, totalsY + 28, { width: 95, align: 'right' });
    }

    // Costo de envío
    const envioY = totalsY + 28 + offsetDescuento;
    doc.font('Helvetica').fillColor(colorTexto);
    doc.text('Costo de Envío:', 350, envioY, { width: 100 });
    doc.text(`S/ ${Number(pedido.costoEnvio).toFixed(2)}`, 455, envioY, { width: 95, align: 'right' });

    // === TOTAL FINAL (Contenedor minimalista elegante) ===
    const totalBoxY = envioY + 18;
    
    doc.rect(340, totalBoxY, 210, 24).fill(colorPrincipal);
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#FDFBF7');
    doc.text('TOTAL A PAGAR:', 355, totalBoxY + 8, { characterSpacing: 0.5 });
    doc.text(`S/ ${Number(pedido.total).toFixed(2)}`, 455, totalBoxY + 8, { width: 85, align: 'right' });

    // === PIE DE PÁGINA ===
    const footerY = 755;
    
    doc
      .moveTo(45, footerY - 5)
      .lineTo(550, footerY - 5)
      .strokeColor(colorFondoFila)
      .lineWidth(0.5)
      .stroke();

    doc.font('Helvetica').fontSize(7.5).fillColor(colorDetalles);
    doc.text(
      'Av. Aviación 5095, Tienda 78-79, Surco — Lima, Perú',
      45,
      footerY,
      { width: 505, align: 'center', characterSpacing: 0.3 }
    );
    
    doc.font('Helvetica-Oblique').fontSize(8).fillColor(colorSecundario);
    doc.text('Gracias por elegir la exclusividad y delicadeza de nuestra sastrería.', 45, footerY + 12, {
      width: 505,
      align: 'center',
    });

    doc.end();
  });
}