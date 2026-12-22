import { expect, test } from '@playwright/test';
import { PDFDocument, PageSizes } from 'pdf-lib';
import { ResumePage } from './pages/resume';

test('the résumé fits on at most three A4 pages without background graphics', async ({ page }) => {
  const resume = new ResumePage(page);
  await resume.open('/resume/');
  await resume.verifyPrintLayout();

  const bytes = await page.pdf({ format: 'A4', preferCSSPageSize: true, printBackground: false });
  const document = await PDFDocument.load(bytes);
  expect(document.getPageCount()).toBeGreaterThanOrEqual(1);
  expect(document.getPageCount()).toBeLessThanOrEqual(3);
  const [width, height] = PageSizes.A4;
  for (const sheet of document.getPages()) {
    // The browser rounds CSS paper dimensions to whole pixels before writing PDF points.
    expect(Math.abs(sheet.getWidth() - width)).toBeLessThan(2);
    expect(Math.abs(sheet.getHeight() - height)).toBeLessThan(2);
  }
});
