const { test, expect } = require('@playwright/test');
const perfiles = [
  { id: 'director', nombre: 'Director' },
  { id: 'investigador', nombre: 'Investigador' },
  { id: 'secyt', nombre: 'Personal SeCyT' }
];

for (const perfil of perfiles) {
  test('Acceso y navegación: ' + perfil.nombre, async ({ page }) => {
    const errores = [];
    page.on('pageerror', e => errores.push(e.message));
    await page.goto('/');
    await expect(page.locator('#login-form')).toBeVisible();
    await page.locator('[data-action="select-role"][data-role="' + perfil.id + '"]').click();
    await page.locator('[data-action="fill-login"]').click();
    await page.locator('#login-form button[type="submit"]').click();
    await expect(page.locator('#login-form')).toHaveCount(0);
    await expect(page.locator('#view')).toBeVisible();
    await page.locator('[data-nav="grupos"]').first().click();
    await expect(page.locator('#view')).toBeVisible();
    await page.locator('[data-nav="proyectos"]').first().click();
    await expect(page.locator('#view')).toBeVisible();
    expect(errores).toEqual([]);
  });
}
test('Contraseña incorrecta: no inicia sesión', async ({ page }) => {
  await page.goto('/');
  await page.locator('#login-password').fill('contraseña-incorrecta');
  await page.locator('#login-form button[type="submit"]').click();
  await expect(page.locator('#login-error')).toBeVisible();
  await expect(page.locator('#login-form')).toBeVisible();
});
