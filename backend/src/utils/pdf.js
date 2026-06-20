import PDFDocument from 'pdfkit';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function generarBoletaPdf(pedido) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // === ESTILOS ACTUALIZADOS ===
    const colorPrincipal = '#746964';     // Marrón personalizado solicitado
    const colorSecundario = '#8D775F';    // Café tierra suave
    const colorDetalles = '#A89276';      // Arena / Detalles neutros
    const colorFondoFila = '#FAF3E0';     // Crema sutil para alternar filas
    const colorTexto = '#2C1E12';         // Texto base espresso profundo

    // === LOGO (CAMBIADO A AUREM) ===
    const logoPath = path.join(__dirname, '../assets/');
    try {
      doc.image(logoPath, 40, 15, { width: 95 });
    } catch {
      // Todo en fuentes SANS (Helvetica-Bold) con el nombre de la marca actualizado
      doc.font('Helvetica-Bold').fontSize(16).fillColor(colorPrincipal).text('AUREM', 40, 30, { characterSpacing: 2 });
    }

    // === CABECERA DERECHA ===
    doc
      .font('Helvetica-Bold')
      .fontSize(14)
      .fillColor(colorPrincipal)
      .text('COMPROBANTE DE COMPRA', 0, 30, { align: 'right', characterSpacing: 1 });

    doc
      .font('Helvetica')
      .fontSize(10)
      .fillColor(colorSecundario)
      .text(`Nº ${String(pedido.id).padStart(6, '0')}`, { align: 'right' });

    doc
      .font('Helvetica') // Cambiado a Sans normal para mantener consistencia SANS
      .fontSize(8)
      .fillColor(colorTexto)
      .text(
        `Fecha de emisión: ${new Date(pedido.fecha).toLocaleDateString('es-PE', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })}`,
        { align: 'right' }
      );

    doc.moveDown(1.5);

    // === SEPARADOR ===
    doc
      .moveTo(40, doc.y)
      .lineTo(555, doc.y)
      .strokeColor(colorDetalles)
      .lineWidth(0.8)
      .stroke();

    doc.moveDown();

    // === DATOS DEL CLIENTE ===
    doc.font('Helvetica-Bold').fontSize(10).fillColor(colorPrincipal).text('DETALLES DE RECEPCIÓN', 40);
    doc.moveDown(0.4);

    doc.font('Helvetica').fontSize(9).fillColor(colorTexto);
    doc.text(`Cliente: ${pedido.nombre || ''} ${pedido.apellido || ''}`, 40);
    doc.text(`Dirección de Entrega: ${pedido.direccion || 'N/A'}`, 40);
    if (pedido.distrito) doc.text(`Distrito: ${pedido.distrito}`, 40);

    doc.moveDown(1.2);

    // === DETALLE DE PRODUCTOS ===
    doc.font('Helvetica-Bold').fontSize(10).fillColor(colorPrincipal).text('PRENDAS ADQUIRIDAS', 40);
    doc.moveDown(0.4);

    // === ENCABEZADO DE TABLA ===
    const tableTop = doc.y;

    doc.rect(40, tableTop, 515, 22).fill(colorPrincipal);

    doc
      .font('Helvetica-Bold')
      .fontSize(8)
      .fillColor('#FFFFFF')
      .text('CONCEPTO / PRENDA', 50, tableTop + 7, { characterSpacing: 0.5 })
      .text('CANT.', 300, tableTop + 7, { width: 40, align: 'center' })
      .text('PRECIO UNIT.', 360, tableTop + 7, { width: 70, align: 'left' })
      .text('TOTAL', 455, tableTop + 7, { width: 90, align: 'right' });

    let y = tableTop + 24;

    // === ITEMS ===
    pedido.productos.forEach((p, idx) => {
      if (idx % 2 === 0) {
        doc.rect(40, y, 515, 22).fill(colorFondoFila);
      } else {
        doc.rect(40, y, 515, 22).fill('#FDFBF7');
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

      // Nombre
      doc.font('Helvetica').fillColor(colorTexto).fontSize(8.5);
      doc.text(nombre, 50, y + 6, { width: 235 });

      // Cantidad
      doc.text(String(cantidad), 300, y + 6, { width: 40, align: 'center' });

      // Precio Unitario (Mapeado todo con tipografías Sans)
      if (tieneDescuento) {
        doc.font('Helvetica').fontSize(7.5).fillColor(colorDetalles);
        doc.text(`S/ ${precioOriginal.toFixed(2)}`, 360, y + 3);
        doc
          .moveTo(360, y + 8)
          .lineTo(395, y + 8)
          .strokeColor(colorDetalles)
          .lineWidth(0.5)
          .stroke();

        doc.font('Helvetica-Bold').fontSize(8.5).fillColor(colorSecundario);
        doc.text(`S/ ${precioFinal.toFixed(2)}`, 360, y + 11);
      } else {
        doc.font('Helvetica').fontSize(8.5).fillColor(colorTexto);
        doc.text(`S/ ${precioOriginal.toFixed(2)}`, 360, y + 6);
      }

      // Subtotal
      doc.font('Helvetica').fontSize(8.5).fillColor(colorTexto);
      doc.text(`S/ ${subtotal}`, 455, y + 6, { width: 90, align: 'right' });

      y += 22;

      // Salto de página
      if (y > 700) {
        doc.addPage();
        y = 40;
      }
    });

    // === LÍNEA SEPARADORA ANTES DE TOTALES ===
    doc
      .moveTo(350, y + 5)
      .lineTo(555, y + 5)
      .strokeColor(colorDetalles)
      .lineWidth(0.6)
      .stroke();

    const totalsY = y + 15;

    // === TOTALES CON IGV ===
    const baseIGV = Number(pedido.subtotal) - Number(pedido.descuentos || 0);
    const sinIgv  = baseIGV / 1.18;
    const igv     = baseIGV - sinIgv;

    doc.font('Helvetica').fontSize(8.5).fillColor(colorTexto);

    // Subtotal sin IGV
    doc.text('Subtotal:', 360, totalsY, { width: 90 });
    doc.text(`S/ ${sinIgv.toFixed(2)}`, 455, totalsY, { width: 100, align: 'right' });

    // IGV (18%)
    doc.text('IGV (18%):', 360, totalsY + 14, { width: 90 });
    doc.text(`S/ ${igv.toFixed(2)}`, 455, totalsY + 14, { width: 100, align: 'right' });

    // Descuentos (si aplica)
    let offsetDescuento = 0;
    if (Number(pedido.descuentos) > 0) {
      offsetDescuento = 14;
      doc.font('Helvetica').fillColor(colorSecundario);
      doc.text('Beneficio / Descuento:', 360, totalsY + 28, { width: 90 });
      doc.text(`- S/ ${Number(pedido.descuentos).toFixed(2)}`, 455, totalsY + 28, { width: 100, align: 'right' });
      doc.font('Helvetica').fillColor(colorTexto);
    }

    // Costo de envío
    const envioY = totalsY + 28 + offsetDescuento;
    doc.text('Costo de Envío:', 360, envioY, { width: 90 });
    doc.text(`S/ ${Number(pedido.costoEnvio).toFixed(2)}`, 455, envioY, { width: 100, align: 'right' });

    // === TOTAL FINAL ===
    const totalBoxY = envioY + 17;
    doc.rect(350, totalBoxY, 205, 26).fill(colorPrincipal);
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#FDFBF7');
    doc.text('TOTAL:', 365, totalBoxY + 8, { characterSpacing: 0.5 });
    doc.text(`S/ ${Number(pedido.total).toFixed(2)}`, 455, totalBoxY + 8, { width: 90, align: 'right' });

    // === PIE DE PÁGINA ===
    doc.font('Helvetica').fontSize(7.5).fillColor(colorDetalles);
    doc.text(
      'Av. Aviación 5095, Tienda 78-79, Surco — Lima, Perú',
      40,
      765,
      { width: 515, align: 'center', characterSpacing: 0.2 }
    );
    doc.font('Helvetica').fontSize(8).fillColor(colorSecundario);
    doc.text('Agradecemos tu preferencia por la esencia de nuestra sastrería.', 40, 780, {
      width: 515,
      align: 'center',
    });

    doc.end();
  });
}