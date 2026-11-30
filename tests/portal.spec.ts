import { expect, test } from '@playwright/test';

test('autoriza, registra una recomendación y bloquea el acceso al revocar', async ({page}) => {
  await page.goto('/');
  await page.getByRole('button', {name: 'Soy paciente'}).click();
  await page.getByRole('navigation', {name: 'Navegación principal'}).getByRole('button', {name: 'Mi identidad médica'}).click();
  await page.getByLabel('Alcance').selectOption('Historial completo');
  await page.getByRole('button', {name: 'Compartir historial'}).click();
  await expect(page.getByRole('img', {name: /Código QR/})).toBeVisible();
  const code = await page.locator('.code').innerText();
  await page.getByRole('button', {name: 'Cambiar de perfil'}).click();
  await page.getByRole('button', {name: 'Soy profesional de salud'}).click();
  await page.getByLabel('Código del paciente').fill(code);
  await page.getByRole('button', {name: 'Validar código'}).click();
  await expect(page.getByRole('heading', {name: 'Historial autorizado'})).toBeVisible();
  await page.getByRole('button', {name: 'Visualizar'}).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('textbox', {name: 'Recomendación'}).fill('Llevar el informe ficticio a la siguiente consulta.');
  await page.getByRole('button', {name: 'Registrar recomendación'}).click();
  await page.getByRole('button', {name: 'Cambiar de perfil'}).click();
  await page.getByRole('button', {name: 'Soy paciente'}).click();
  await page.getByRole('navigation', {name: 'Navegación principal'}).getByRole('button', {name: 'Historial médico'}).click();
  await expect(page.getByRole('heading', {name: 'Recomendación de seguimiento'})).toBeVisible();
  await page.getByRole('button', {name: 'Privacidad y seguridad'}).click();
  await expect(page.getByText('Documento consultado', {exact: true})).toBeVisible();
  await page.getByRole('button', {name: 'Revocar permiso'}).click();
  await page.getByRole('button', {name: 'Cambiar de perfil'}).click();
  await page.getByRole('button', {name: 'Soy profesional de salud'}).click();
  await expect(page.getByText('El acceso terminó.', {exact: false})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Visualizar'})).toHaveCount(0);
  await page.getByLabel('Código del paciente').fill(code);
  await page.getByRole('button', {name: 'Validar código'}).click();
  await expect(page.getByRole('alert').filter({hasText: 'dejó de estar activo'})).toBeVisible();
});

test('móvil: agenda y cancela desde Instant AI y comprueba el ancho', async ({page}) => {
  await page.setViewportSize({width: 360, height: 800});
  await page.goto('/');
  await page.getByRole('button', {name: 'Soy paciente'}).click();
  const nav = page.getByRole('navigation', {name: 'Navegación móvil'});
  await nav.getByRole('button', {name: 'Instant AI'}).click();
  await page.getByRole('button', {name: 'Quiero solicitar una consulta'}).click();
  await page.getByRole('button', {name: 'Solicitar cita'}).click();
  const tomorrow = new Date(Date.now() + 2 * 86400000);
  await page.getByLabel('Fecha', {exact:true}).fill(new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Lima'}).format(tomorrow));
  await page.getByRole('button', {name: '09:00'}).click();
  await page.getByLabel('Motivo de consulta').fill('Revisión ficticia');
  await page.getByRole('button', {name: 'Confirmar solicitud'}).click();
  await expect(page.getByRole('status')).toContainText('Solicitud de cita registrada');
  await page.getByRole('button', {name: 'Cancelar cita'}).first().click();
  await page.getByRole('button', {name: 'Confirmar cancelación'}).click();
  await expect(page.getByText('Cancelada', {exact: true})).toBeVisible();
  await nav.getByRole('button', {name: 'Más'}).click();
  await page.getByRole('dialog').getByRole('button', {name: 'Mis recordatorios'}).click();
  await expect(page.getByRole('heading', {name: 'Nuevo recordatorio'})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  expect(await page.locator('body').evaluate(element => getComputedStyle(element).fontFamily)).toContain('Plus Jakarta Sans');
});

test('filtra y descarga resultados y mantiene el diseño en distintos anchos', async ({page}) => {
  await page.goto('/');
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({width, height: 900});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', {name: 'Soy paciente'})).toBeFocused();
  await page.keyboard.press('Enter');
  await page.getByRole('navigation', {name: 'Navegación principal'}).getByRole('button', {name: 'Mis resultados'}).click();
  await expect(page.getByRole('main')).toBeFocused();
  await page.getByLabel('Tipo de documento').selectOption('Imagen');
  await expect(page.getByRole('heading', {name: 'Ecografía abdominal'})).toBeVisible();
  await expect(page.getByRole('heading', {name: 'Hemograma completo'})).toHaveCount(0);
  const download = page.waitForEvent('download');
  await page.getByRole('button', {name: 'Descargar'}).click();
  expect((await download).suggestedFilename()).toBe('IMG-0162-demo.txt');
  await page.getByRole('button', {name: 'Consultar con Instant AI'}).click();
  await expect(page.getByRole('textbox', {name: 'Mensaje para Instant AI'})).toHaveValue(/Ecografía abdominal/);
});
