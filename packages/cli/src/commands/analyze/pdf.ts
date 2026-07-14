import fs from 'fs';
import PDFDocument from 'pdfkit';
import { DashboardData } from './parser.js';

export function generatePDFReport(data: DashboardData, outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
        bufferPages: true
      });

      const writeStream = fs.createWriteStream(outputPath);
      doc.pipe(writeStream);

      // Color Palette (Hex Strings)
      const primaryColor = '#09090b'; // Slate 950
      const accentColor = '#10b981'; // Emerald 500
      const textColor = '#27272a'; // Slate 800
      const lightGrey = '#f4f4f5'; // Slate 100
      const borderGrey = '#e4e4e7'; // Slate 200
      const redColor = '#ef4444'; // Rose 500
      const mutedColor = '#71717a'; // Slate 500

      // ==========================================
      // COVER PAGE
      // ==========================================
      // Decorative top border
      doc.rect(0, 0, 595.28, 15).fillColor(accentColor).fill();

      doc.moveDown(5);
      doc.fillColor(primaryColor)
         .fontSize(14)
         .font('Helvetica-Bold')
         .text('CUSTOMERMIND INTELLIGENCE REPORT');

      doc.moveDown(1.5);
      doc.fontSize(32)
         .font('Helvetica-Bold')
         .text(data.topic, { lineGap: 10 });

      doc.fontSize(16)
         .font('Helvetica')
         .fillColor(mutedColor)
         .text('Automated Customer Psychology & Pain Point Analysis', { lineGap: 5 });

      // Add a line divider
      doc.moveDown(2);
      doc.moveTo(50, doc.y)
         .lineTo(545, doc.y)
         .strokeColor(borderGrey)
         .lineWidth(1.5)
         .stroke();

      // Metadata info block
      doc.moveDown(3);
      doc.fillColor(primaryColor)
         .fontSize(10)
         .font('Helvetica-Bold')
         .text('GENERATED ON: ', { continued: true })
         .font('Helvetica')
         .text(new Date().toLocaleDateString())
         .moveDown(0.5);

      doc.font('Helvetica-Bold')
         .text('ANALYSIS METRICS: ', { continued: true })
         .font('Helvetica')
         .text(`Intelligence Score: ${data.scores.intelligence}%  |  Market Opportunity: ${data.scores.marketOpportunity}%`)
         .moveDown(0.5);

      doc.font('Helvetica-Bold')
         .text('DATA SOURCES: ', { continued: true })
         .font('Helvetica')
         .text(`Reddit community feeds (r/${data.sentiment.map(s => s.name).join(', r/') || 'general'})`)
         .moveDown(5);

      doc.fontSize(9)
         .fillColor('#a1a1aa')
         .text('© CustomerMind. All rights reserved. Confidential deliverables for internal business review.', { align: 'center' });

      // ==========================================
      // PAGE 2: EXECUTIVE SUMMARY & SENTIMENT
      // ==========================================
      doc.addPage();
      
      // Header helper
      const drawHeader = (title: string) => {
        doc.fillColor(primaryColor)
           .fontSize(14)
           .font('Helvetica-Bold')
           .text(title.toUpperCase())
           .moveDown(0.5);
        doc.moveTo(50, doc.y)
           .lineTo(545, doc.y)
           .strokeColor(borderGrey)
           .lineWidth(1)
           .stroke()
           .moveDown(1);
      };

      drawHeader('Executive Summary');

      // Summary callout box
      const startY = doc.y;
      doc.rect(50, startY, 495, 110)
         .fillColor(lightGrey)
         .fill();
      
      doc.fillColor(primaryColor)
         .fontSize(10)
         .font('Helvetica-Bold')
         .text('Key Realities & Market Findings:', 65, startY + 12);
      
      doc.font('Helvetica')
         .fillColor(textColor);
      
      let summaryY = startY + 32;
      for (const bullet of data.executiveSummary) {
        doc.text(`• ${bullet}`, 70, summaryY, { width: 455, lineGap: 4 });
        summaryY += 24;
      }

      // Sentiment baseline
      doc.y = startY + 130;
      doc.moveDown(1);
      drawHeader('Sentiment Baseline');

      // Table Header
      let tableY = doc.y;
      doc.rect(50, tableY, 495, 20).fillColor(primaryColor).fill();
      doc.fillColor('#ffffff')
         .font('Helvetica-Bold')
         .fontSize(9)
         .text('Sentiment Category', 60, tableY + 6)
         .text('Estimated Proportion', 180, tableY + 6)
         .text('Dominant Theme', 310, tableY + 6);

      tableY += 20;
      doc.font('Helvetica').fontSize(9).fillColor(textColor);

      for (const s of data.sentiment) {
        doc.rect(50, tableY, 495, 24).fillColor(tableY % 48 === 0 ? lightGrey : '#ffffff').fill();
        
        doc.fillColor(primaryColor).font('Helvetica-Bold')
           .text(s.name, 60, tableY + 8)
           .font('Helvetica').fillColor(textColor)
           .text(`${s.value}%`, 180, tableY + 8)
           .text(s.theme, 310, tableY + 8, { width: 220, height: 16 });

        tableY += 24;
      }

      // ==========================================
      // PAGE 3: PAIN INTELLIGENCE
      // ==========================================
      doc.addPage();
      drawHeader('Pain Intelligence');

      doc.y = 80;
      for (const pain of data.pains) {
        const blockHeight = 120 + (pain.evidence.length * 20);
        // Page break safety check
        if (doc.y + blockHeight > 780) {
          doc.addPage();
          drawHeader('Pain Intelligence (Continued)');
          doc.y = 80;
        }

        const currentY = doc.y;
        
        // Draw card outline
        doc.rect(50, currentY, 495, blockHeight - 15)
           .strokeColor(borderGrey)
           .lineWidth(1)
           .stroke();

        // Title and Severity Badge
        doc.fillColor(primaryColor)
           .font('Helvetica-Bold')
           .fontSize(11)
           .text(`Pain #${pain.id}: ${pain.name}`, 65, currentY + 12);

        const badgeColor = pain.severity === 'Critical' ? redColor : accentColor;
        doc.rect(450, currentY + 10, 80, 16).fillColor(badgeColor).fill();
        doc.fillColor('#ffffff')
           .font('Helvetica-Bold')
           .fontSize(8)
           .text(`${pain.severity.toUpperCase()}`, 450, currentY + 14, { width: 80, align: 'center' });

        // Body content
        doc.fillColor(textColor)
           .font('Helvetica')
           .fontSize(9);

        doc.font('Helvetica-Bold').text('Root Cause: ', 65, currentY + 36, { continued: true })
           .font('Helvetica').text(pain.rootCause)
           .font('Helvetica-Bold').text('Hidden Cost: ', 65, currentY + 52, { continued: true })
           .font('Helvetica').text(pain.hiddenCost)
           .font('Helvetica-Bold').text('Workaround: ', 65, currentY + 68, { continued: true })
           .font('Helvetica').text(pain.workaround);

        // Quotes
        doc.font('Helvetica-Bold').text('Verbatim Evidence: ', 65, currentY + 86);
        let quoteY = currentY + 100;
        for (const quote of pain.evidence) {
          doc.font('Helvetica-Oblique')
             .fillColor('#71717a')
             .text(`"${quote}"`, 75, quoteY, { width: 450, lineGap: 2 });
          quoteY += 24;
        }

        doc.y = currentY + blockHeight;
      }

      // ==========================================
      // PAGE 4: OPPORTUNITIES & ACTIONS
      // ==========================================
      doc.addPage();
      drawHeader('Business Opportunities');

      doc.y = 80;
      for (const opp of data.opportunities) {
        if (doc.y + 110 > 780) {
          doc.addPage();
          drawHeader('Business Opportunities (Continued)');
          doc.y = 80;
        }

        const currentY = doc.y;
        
        doc.rect(50, currentY, 495, 95)
           .strokeColor(borderGrey)
           .lineWidth(1)
           .stroke();

        doc.fillColor(primaryColor)
           .font('Helvetica-Bold')
           .fontSize(11)
           .text(`Opportunity #${opp.id}: ${opp.name}`, 65, currentY + 12);

        doc.rect(450, currentY + 10, 80, 16).fillColor(primaryColor).fill();
        doc.fillColor('#ffffff')
           .font('Helvetica-Bold')
           .fontSize(8)
           .text(`SCORE: ${opp.score}/45`, 450, currentY + 14, { width: 80, align: 'center' });

        doc.fillColor(textColor)
           .font('Helvetica')
           .fontSize(9);

        doc.font('Helvetica-Bold').text('Market Gap: ', 65, currentY + 36, { continued: true })
           .font('Helvetica').text(opp.gap)
           .font('Helvetica-Bold').text('Strategic Action: ', 65, currentY + 52, { continued: true })
           .font('Helvetica').text(opp.recommendation)
           .font('Helvetica-Bold').text('Linked Pain Point: ', 65, currentY + 68, { continued: true })
           .font('Helvetica').text(opp.connectedPain);

        doc.y = currentY + 110;
      }

      // Action Items
      doc.y = doc.y + 10;
      drawHeader('Action Items');

      let actY = doc.y;
      for (const item of data.actionItems) {
        doc.rect(50, actY, 12, 12)
           .strokeColor(primaryColor)
           .lineWidth(1)
           .stroke();

        doc.fillColor(primaryColor)
           .font('Helvetica-Bold')
           .fontSize(9)
           .text(item.task, 70, actY + 2)
           .font('Helvetica')
           .fillColor('#71717a')
           .text(`[${item.owner}] — Priority: ${item.priority}`, 380, actY + 2, { align: 'right', width: 150 });

        actY += 24;
      }

      // ==========================================
      // PAGE NUMBERING (POST-PASS)
      // ==========================================
      const range = doc.bufferedPageRange();
      for (let i = 0; i < range.count; i++) {
        doc.switchToPage(i);
        
        // Skip header/footer on cover page
        if (i === 0) continue;

        // Footer layout
        doc.fontSize(8)
           .fillColor('#a1a1aa')
           .text('CustomerMind Intelligence Framework', 50, 800, { align: 'left' })
           .text(`Page ${i + 1} of ${range.count}`, 50, 800, { align: 'right' });
      }

      doc.end();

      writeStream.on('finish', () => {
        resolve();
      });

      writeStream.on('error', (err) => {
        reject(err);
      });

    } catch (err) {
      reject(err);
    }
  });
}
